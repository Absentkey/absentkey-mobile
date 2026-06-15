import { ConfirmationModal } from "@/components/ConfirmationModal";
import { LockedSecretModal } from "@/components/LockedSecretModal";
import {
  PendingRequestsCarousel,
  type DecisionItem,
} from "@/components/secrets/pending-requests";
import { SecretCard } from "@/components/secrets/SecretCard";
import { BrandMark } from "@/components/ui/BrandMark";
import { EmptyState } from "@/components/ui/EmptyState";
import { FullScreenError } from "@/components/ui/FullScreenError";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth, useConnectivity, useSecrets } from "@/context";
import { useLocalSecrets } from "@/hooks/use-local-secrets";
import { useRecipientsBySecret } from "@/hooks/use-recipients-by-secret";
import { useCaptureError } from "@/hooks/useCaptureError";
import { useCreateSecret } from "@/hooks/useCreateSecret";
import {
  acceptShare,
  declineShare,
  getPendingShares,
} from "@/lib/api/recipients";
import {
  approveRequest,
  denyRequest,
  getIncomingRequests,
} from "@/lib/api/requests";
import { getSecrets } from "@/lib/api/secrets";
import { backfillMissingRecipientCaches } from "@/lib/db/cache-recipients";
import { consumePendingPaywall } from "@/lib/paywall-intent";
import { reconcileLocalSecretLocks } from "@/lib/db/reconcile-local-locks";
import { getActiveKeyId } from "@/lib/key-identity";
import {
  cacheServerSecrets,
  pruneStaleServerSecrets,
} from "@/lib/db/cache-server-secrets";
import { toListItems } from "@/lib/to-list-items";
import type { SecretBadge, SecretListItem } from "@/types/secret-list-item";
import { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { router, useFocusEffect } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
type TabKey = "all" | "shared" | "received" | "local";
const TAB_ORDER: readonly TabKey[] = [
  "all",
  "shared",
  "received",
  "local",
] as const;
const TAB_LABEL_KEYS: Record<
  TabKey,
  | "secrets.tabAll"
  | "secrets.tabShared"
  | "secrets.tabReceived"
  | "secrets.tabLocal"
> = {
  all: "secrets.tabAll",
  shared: "secrets.tabShared",
  received: "secrets.tabReceived",
  local: "secrets.tabLocal",
};
function SearchBar({ onSearch }: { onSearch: (text: string) => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: COLORS.surface,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: "rgba(15,23,42,0.08)",
        shadowColor: COLORS.text,
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.06,
        shadowRadius: 3,
      }}
    >
      <Ionicons name="search" size={15} color={COLORS.primary} />
      <TextInput
        style={{
          flex: 1,
          fontSize: 13.5,
          color: COLORS.text,
          padding: 0,
        }}
        placeholder={t("secrets.searchPlaceholder")}
        placeholderTextColor={COLORS.textMuted}
        value={text}
        onChangeText={(val) => {
          setText(val);
          onSearch(val);
        }}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {text.length > 0 && (
        <Pressable
          onPress={() => {
            setText("");
            onSearch("");
          }}
          hitSlop={10}
        >
          <Ionicons name="close-circle" size={15} color={COLORS.textMuted} />
        </Pressable>
      )}
    </View>
  );
}
interface TabFilterProps {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
  testID: string;
  onLayout?: (e: LayoutChangeEvent) => void;
}
function TabFilter({
  label,
  count,
  active,
  onPress,
  testID,
  onLayout,
}: TabFilterProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      onLayout={onLayout}
      style={{
        paddingBottom: 6,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
          gap: 4,
        }}
      >
        <Text
          style={{
            fontSize: 13.5,
            fontWeight: active ? "700" : "500",
            color: active ? COLORS.text : COLORS.textSecondary,
            letterSpacing: -0.2,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontSize: 11,
            color: COLORS.textMuted,
            fontWeight: "500",
            fontVariant: ["tabular-nums"],
          }}
        >
          {count}
        </Text>
      </View>
    </Pressable>
  );
}
export default function SecretsListScreen() {
  const { t } = useTranslation();
  const {
    user,
    privateKeyHash,
    refreshKeyStatus,
    needsKeyCreation,
    needsRecovery,
  } = useAuth();
  const { setPendingSharesCount, needsRefresh, clearNeedsRefresh } =
    useSecrets();
  const { isOffline } = useConnectivity();
  const { handleCreatePress } = useCreateSecret();
  const captureError = useCaptureError("secrets_list");
  const posthog = usePostHog();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [decisionItems, setDecisionItems] = useState<DecisionItem[]>([]);
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(
    null,
  );
  const [itemToDeny, setItemToDeny] = useState<DecisionItem | null>(null);
  const { data: localSecrets = [] } = useLocalSecrets();
  const recipientsBySecret = useRecipientsBySecret();
  const allItems = useMemo(() => toListItems(localSecrets), [localSecrets]);
  const tabCounts = useMemo(() => {
    const counts = {
      all: allItems.length,
      shared: 0,
      received: 0,
      local: 0,
    };
    for (const item of allItems) {
      if (
        item.badge === "shared" ||
        item.badge === "received" ||
        item.badge === "local"
      ) {
        counts[item.badge]++;
      }
    }
    return counts;
  }, [allItems]);
  const sharedCount = tabCounts.shared;
  const allDecisionItems = useMemo<DecisionItem[]>(() => {
    const items: DecisionItem[] = [];
    if (user?.deletionScheduledAt) {
      items.push({
        kind: "account-deletion",
        id: "system-deletion",
        deletionScheduledAt: user.deletionScheduledAt,
      });
    }
    if (needsKeyCreation) {
      items.push({
        kind: "key-creation",
        id: "system-key",
      });
    } else if (needsRecovery) {
      items.push({
        kind: "recovery",
        id: "system-recovery",
      });
    }
    items.push(...decisionItems);
    return items;
  }, [
    user?.deletionScheduledAt,
    needsKeyCreation,
    needsRecovery,
    decisionItems,
  ]);
  const secretsByTab = useMemo(() => {
    const trimmed = searchFilter.trim().toLowerCase();
    const searched = trimmed
      ? allItems.filter((s) => s.title?.toLowerCase().includes(trimmed))
      : allItems;
    const buckets: Record<TabKey, SecretListItem[]> = {
      all: searched,
      shared: [],
      received: [],
      local: [],
    };
    for (const item of searched) {
      if (item.isLocked) continue;
      const badge = item.badge as SecretBadge;
      if (badge === "shared" || badge === "received" || badge === "local") {
        buckets[badge].push(item);
      }
    }
    return buckets;
  }, [allItems, searchFilter]);
  const activeSecretsCount = secretsByTab[activeTab].length;
  const refreshFromServer = useCallback(
    async (showSpinner = false) => {
      if (!privateKeyHash) return;
      if (showSpinner) setIsRefreshing(true);
      setError(null);
      const refreshTimestamp = new Date().toISOString();
      try {
        const data = await getSecrets({
          privateKeyHash,
        });
        if (data.secrets.length > 0) {
          try {
            cacheServerSecrets(data.secrets);
          } catch (e) {
            captureError(e, () => {});
          }
        }
        try {
          pruneStaleServerSecrets(refreshTimestamp);
        } catch (e) {
          captureError(e, () => {});
        }
        backfillMissingRecipientCaches(data.secrets, privateKeyHash).catch(
          (e) => captureError(e, () => {}),
        );
      } catch {
      } finally {
        setIsRefreshing(false);
      }
    },
    [privateKeyHash, captureError],
  );
  const loadPending = useCallback(async () => {
    try {
      const [sharesResult, incomingResult] = await Promise.all([
        getPendingShares(privateKeyHash),
        getIncomingRequests(privateKeyHash).catch(() => ({
          requests: [],
        })),
      ]);
      const pendingIncoming = incomingResult.requests.filter(
        (r) => r.status === "pending",
      );
      const shareItems: DecisionItem[] = sharesResult.pending.map((s) => ({
        kind: "pending-share" as const,
        id: s.id,
        subject: s.secretSubject,
        ownerEmail: s.ownerEmail,
        ownerName: s.ownerName,
      }));
      const requestItems: DecisionItem[] = pendingIncoming.map((r) => ({
        kind: "access-request" as const,
        id: r.id,
        subject: r.secretSubject ?? null,
        requesterEmail: r.recipientEmail ?? null,
        requesterName: r.recipientName ?? null,
        timeoutAt: r.timeoutAt,
        raw: r,
      }));
      setDecisionItems([...shareItems, ...requestItems]);
      const totalPending =
        sharesResult.pending.length +
        (sharesResult.pendingEscrow?.length || 0) +
        pendingIncoming.length;
      setPendingSharesCount(totalPending);
    } catch {}
  }, [privateKeyHash, setPendingSharesCount]);
  useFocusEffect(
    useCallback(() => {
      refreshKeyStatus();
      refreshFromServer();
      loadPending();
      reconcileLocalSecretLocks(getActiveKeyId(user)).catch((e) =>
        captureError(e, () => {}),
      );
      if (needsRefresh) clearNeedsRefresh();
    }, [
      refreshFromServer,
      refreshKeyStatus,
      loadPending,
      needsRefresh,
      clearNeedsRefresh,
      user,
      captureError,
    ]),
  );
  useFocusEffect(
    useCallback(() => {
      if (consumePendingPaywall()) router.push("/(app)/paywall");
    }, []),
  );
  const handleApprove = useCallback(
    async (item: DecisionItem) => {
      if (item.kind === "account-deletion") {
        router.push("/(app)/secrets/delete-account" as Href);
        return;
      }
      if (item.kind === "key-creation") {
        router.push("/(app)/secrets/create-key" as Href);
        return;
      }
      if (item.kind === "recovery") {
        router.push("/(app)/secrets/recover" as Href);
        return;
      }
      if (!privateKeyHash) return;
      setProcessingRequestId(item.id);
      setDecisionItems((prev) => prev.filter((i) => i.id !== item.id));
      try {
        if (item.kind === "access-request") {
          await approveRequest(item.id, privateKeyHash);
          posthog.capture("access_request_approved");
        } else {
          await acceptShare(item.id, privateKeyHash);
          posthog.capture("pending_share_accepted");
          refreshFromServer();
        }
      } catch (err) {
        setDecisionItems((prev) => [item, ...prev]);
        captureError(err, setError);
      } finally {
        setProcessingRequestId(null);
      }
    },
    [privateKeyHash, posthog, captureError, refreshFromServer],
  );
  const handleDeny = useCallback((item: DecisionItem) => {
    setItemToDeny(item);
  }, []);
  const performDeny = useCallback(async () => {
    const item = itemToDeny;
    if (!item || !privateKeyHash) return;
    setItemToDeny(null);
    setProcessingRequestId(item.id);
    setDecisionItems((prev) => prev.filter((i) => i.id !== item.id));
    try {
      if (item.kind === "access-request") {
        await denyRequest(item.id, privateKeyHash);
        posthog.capture("access_request_denied");
      } else {
        await declineShare(item.id, privateKeyHash);
        posthog.capture("pending_share_declined");
      }
    } catch (err) {
      setDecisionItems((prev) => [item, ...prev]);
      captureError(err, setError);
    } finally {
      setProcessingRequestId(null);
    }
  }, [itemToDeny, privateKeyHash, posthog, captureError]);
  const renderItem = useCallback(
    ({ item }: { item: SecretListItem }) => (
      <SecretCard
        item={item}
        isOffline={isOffline}
        recipients={recipientsBySecret[item.id]}
        onPress={() => {
          if (item.id.startsWith("temp-")) return;
          if (item.isLocked) {
            setShowLockedModal(true);
            return;
          }
          router.push(`/(app)/secrets/${item.id}` as Href);
        }}
      />
    ),
    [isOffline, recipientsBySecret],
  );
  const noResultsEmpty = useMemo(
    () => <EmptyState icon="search-outline" title={t("secrets.noResults")} />,
    [t],
  );
  const firstSecretEmpty = useMemo(
    () => (
      <View className="flex-1 items-center justify-center px-6 py-12">
        <Ionicons name="lock-closed-outline" size={40} color={COLORS.primary} />
        <Text
          style={{
            fontSize: 26,
            fontWeight: "700",
            letterSpacing: -0.5,
            color: COLORS.text,
            lineHeight: 32,
            marginTop: 20,
            textAlign: "center",
          }}
        >
          {t("secrets.noSecrets")}
        </Text>
        <Text
          className="text-text-secondary"
          style={{
            marginTop: 8,
            fontSize: 15,
            lineHeight: 22,
            textAlign: "center",
          }}
        >
          {t("secrets.noSecretsDesc")}
        </Text>
        <Pressable
          testID="create-secret-button"
          onPress={handleCreatePress}
          style={{
            backgroundColor: COLORS.primary,
            paddingHorizontal: 18,
            paddingVertical: 10,
            borderRadius: 10,
            marginTop: 24,
          }}
        >
          <Text
            style={{
              color: COLORS.onPrimary,
              fontWeight: "600",
              fontSize: 14,
            }}
          >
            {t("secrets.createButton")}
          </Text>
        </Pressable>
      </View>
    ),
    [t, handleCreatePress],
  );
  const emptyForTab = (tab: TabKey) =>
    searchFilter || tab !== "all" ? noResultsEmpty : firstSecretEmpty;
  const [pageWidth, setPageWidth] = useState(0);
  const translateX = useSharedValue(0);
  const [tabLayouts, setTabLayouts] = useState<
    Record<
      TabKey,
      | {
          x: number;
          width: number;
        }
      | undefined
    >
  >({
    all: undefined,
    shared: undefined,
    received: undefined,
    local: undefined,
  });
  const handleTabLayout = useCallback(
    (tab: TabKey) => (e: LayoutChangeEvent) => {
      const { x, width } = e.nativeEvent.layout;
      setTabLayouts((prev) => {
        const cur = prev[tab];
        if (cur && cur.x === x && cur.width === width) return prev;
        return {
          ...prev,
          [tab]: {
            x,
            width,
          },
        };
      });
    },
    [],
  );
  const setActiveTabAndAnimate = useCallback(
    (tab: TabKey) => {
      setActiveTab(tab);
      const idx = TAB_ORDER.indexOf(tab);
      translateX.value = withSpring(-idx * pageWidth, {
        damping: 22,
        stiffness: 220,
        mass: 0.6,
      });
    },
    [pageWidth, translateX],
  );
  const handleTrackLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const w = e.nativeEvent.layout.width;
      if (w === pageWidth) return;
      setPageWidth(w);
      const idx = TAB_ORDER.indexOf(activeTab);
      translateX.value = -idx * w;
    },
    [activeTab, pageWidth, translateX],
  );
  const swipeGesture = useMemo(() => {
    const activeIndex = TAB_ORDER.indexOf(activeTab);
    const EDGE_RESISTANCE = 0.3;
    return Gesture.Pan()
      .enabled(allItems.length > 0)
      .activeOffsetX([-12, 12])
      .failOffsetY([-10, 10])
      .onUpdate((e) => {
        "worklet";

        if (pageWidth === 0) return;
        let next = -activeIndex * pageWidth + e.translationX;
        const min = -(TAB_ORDER.length - 1) * pageWidth;
        const max = 0;
        if (next > max) next = max + (next - max) * EDGE_RESISTANCE;
        if (next < min) next = min + (next - min) * EDGE_RESISTANCE;
        translateX.value = next;
      })
      .onEnd((e) => {
        "worklet";

        if (pageWidth === 0) return;
        const SWIPE_THRESHOLD = pageWidth / 4;
        const VELOCITY_THRESHOLD = 500;
        let nextIndex = activeIndex;
        if (
          e.translationX < -SWIPE_THRESHOLD ||
          e.velocityX < -VELOCITY_THRESHOLD
        ) {
          nextIndex = Math.min(TAB_ORDER.length - 1, activeIndex + 1);
        } else if (
          e.translationX > SWIPE_THRESHOLD ||
          e.velocityX > VELOCITY_THRESHOLD
        ) {
          nextIndex = Math.max(0, activeIndex - 1);
        }
        translateX.value = withSpring(-nextIndex * pageWidth, {
          damping: 22,
          stiffness: 220,
          mass: 0.6,
        });
        if (nextIndex !== activeIndex) {
          runOnJS(setActiveTab)(TAB_ORDER[nextIndex]);
        }
      });
  }, [activeTab, pageWidth, translateX, allItems.length]);
  const trackStyle = useAnimatedStyle(() => ({
    flexDirection: "row",
    width: pageWidth * TAB_ORDER.length,
    flex: 1,
    transform: [
      {
        translateX: translateX.value,
      },
    ],
  }));
  const underlineStyle = useAnimatedStyle(() => {
    if (pageWidth === 0)
      return {
        left: 0,
        width: 0,
      };
    const rawProgress = -translateX.value / pageWidth;
    const lastIdx = TAB_ORDER.length - 1;
    const progress = Math.max(0, Math.min(lastIdx, rawProgress));
    const lower = Math.floor(progress);
    const upper = Math.min(lastIdx, lower + 1);
    const t = progress - lower;
    const a = tabLayouts[TAB_ORDER[lower]];
    const b = tabLayouts[TAB_ORDER[upper]];
    if (!a || !b)
      return {
        left: 0,
        width: 0,
      };
    return {
      left: a.x + (b.x - a.x) * t,
      width: a.width + (b.width - a.width) * t,
    };
  });
  if (error && activeSecretsCount === 0) {
    return (
      <FullScreenError
        error={error}
        onBack={() => refreshFromServer()}
        backLabel={t("common.retry")}
      />
    );
  }
  return (
    <View testID="secrets-home-screen" className="flex-1 ">
      <ScreenHeader
        left={
          <Pressable
            testID="settings-icon"
            onPress={() => router.push("/(app)/secrets/settings")}
            hitSlop={10}
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
              marginLeft: -12,
            }}
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={COLORS.textSecondary}
            />
          </Pressable>
        }
        title={<BrandMark />}
        right={
          <Pressable
            testID="create-secret-header-button"
            onPress={handleCreatePress}
            style={{
              height: 30,
              paddingLeft: 8,
              paddingRight: 11,
              borderRadius: 999,
              backgroundColor: COLORS.primary,
              flexDirection: "row",
              alignItems: "center",
              shadowColor: COLORS.primary,
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.16,
              shadowRadius: 8,
              elevation: 2,
            }}
            hitSlop={6}
          >
            <Ionicons name="add" size={13} color={COLORS.onPrimary} />
            <Text
              style={{
                color: COLORS.onPrimary,
                fontSize: 12.5,
                fontWeight: "600",
                letterSpacing: -0.1,
                marginLeft: 4,
              }}
            >
              {t("secrets.addButton")}
            </Text>
          </Pressable>
        }
      />
      {}
      <View
        style={{
          paddingHorizontal: 20,
        }}
      >
        {}
        <View
          style={{
            paddingTop: 10,
          }}
        >
          <Text
            style={{
              fontSize: 36,
              fontWeight: "700",
              color: COLORS.text,
              letterSpacing: -1.2,
              lineHeight: 36,
            }}
          >
            {t("secrets.heroTitle")}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: COLORS.textSecondary,
              marginTop: 8,
            }}
          >
            {t(
              allItems.length === 1
                ? "secrets.heroSubtitleOne"
                : "secrets.heroSubtitleOther",
              {
                count: allItems.length,
                sharedCount,
              },
            )}
            {isOffline ? (
              <>
                {" · "}
                <Text
                  style={{
                    fontWeight: "600",
                    color: COLORS.destructive,
                  }}
                >
                  {t("common.offline")}
                </Text>
              </>
            ) : null}
          </Text>
        </View>

        {}
        <View
          style={{
            paddingTop: 8,
          }}
        >
          <PendingRequestsCarousel
            items={allDecisionItems}
            processingId={processingRequestId}
            onPrimaryAction={handleApprove}
            onDeny={handleDeny}
          />
        </View>

        {allItems.length > 0 && (
          <View
            style={{
              paddingTop: 10,
            }}
          >
            <SearchBar onSearch={setSearchFilter} />
          </View>
        )}

        {}
        {allItems.length > 0 && (
          <View
            style={{
              position: "relative",
              flexDirection: "row",
              paddingTop: 12,
              gap: 18,
              borderBottomWidth: 1,
              borderBottomColor: "rgba(15,23,42,0.08)",
            }}
          >
            {TAB_ORDER.map((tab) => (
              <TabFilter
                key={tab}
                testID={`tab-${tab}`}
                label={t(TAB_LABEL_KEYS[tab])}
                count={tabCounts[tab]}
                active={activeTab === tab}
                onPress={() => setActiveTabAndAnimate(tab)}
                onLayout={handleTabLayout(tab)}
              />
            ))}
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: "absolute",
                  bottom: -1,
                  height: 2,
                  backgroundColor: COLORS.primary,
                },
                underlineStyle,
              ]}
            />
          </View>
        )}
      </View>

      <GestureHandlerRootView
        style={{
          flex: 1,
        }}
        onLayout={handleTrackLayout}
      >
        <GestureDetector gesture={swipeGesture}>
          <Animated.View style={trackStyle}>
            {TAB_ORDER.map((tab) => {
              const data = secretsByTab[tab];
              return (
                <View
                  key={tab}
                  style={{
                    width: pageWidth,
                  }}
                >
                  <FlatList
                    data={data}
                    keyExtractor={(item) => item.id}
                    contentInsetAdjustmentBehavior="automatic"
                    refreshControl={
                      tab === activeTab ? (
                        <RefreshControl
                          refreshing={isRefreshing}
                          onRefresh={() => {
                            refreshFromServer(true);
                            loadPending();
                          }}
                        />
                      ) : undefined
                    }
                    contentContainerStyle={
                      data.length === 0
                        ? {
                            flexGrow: 1,
                            padding: 16,
                          }
                        : {
                            paddingTop: 0,
                            paddingBottom: 40,
                          }
                    }
                    ListHeaderComponent={
                      data.length > 0 ? (
                        <View
                          style={{
                            paddingHorizontal: 20,
                            paddingTop: 12,
                            paddingBottom: 3,
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 10.5,
                              fontWeight: "700",
                              color: COLORS.textMuted,
                              letterSpacing: 1.2,
                              textTransform: "uppercase",
                            }}
                          >
                            {tab === "all"
                              ? t("secrets.sectionAllSecrets")
                              : t(TAB_LABEL_KEYS[tab])}
                          </Text>
                        </View>
                      ) : null
                    }
                    ListEmptyComponent={emptyForTab(tab)}
                    renderItem={renderItem}
                  />
                </View>
              );
            })}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>

      <LockedSecretModal
        visible={showLockedModal}
        onClose={() => setShowLockedModal(false)}
      />

      <ConfirmationModal
        visible={!!itemToDeny}
        onClose={() => setItemToDeny(null)}
        onConfirm={performDeny}
        title={
          itemToDeny?.kind === "pending-share"
            ? t("pendingShares.declineTitle")
            : t("requests.denyTitle")
        }
        message={
          itemToDeny?.kind === "pending-share"
            ? t("pendingShares.declineMessage")
            : t("requests.denyMessage")
        }
        confirmText={
          itemToDeny?.kind === "pending-share"
            ? t("pendingShares.declineConfirm")
            : t("requests.denyConfirm")
        }
        confirmStyle="destructive"
        icon="close-circle-outline"
        iconColor={COLORS.illustration.destructive}
        testID="deny-request-confirm-modal"
      />
    </View>
  );
}
