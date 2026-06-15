import { ConfirmationModal } from "@/components/ConfirmationModal";
import { EncryptionInfoModal } from "@/components/EncryptionInfoModal";
import { SecretContentPanel } from "@/components/secrets/SecretContentPanel";
import { SyncToggle } from "@/components/secrets/SyncToggle";
import { DismissibleErrorBanner } from "@/components/ui/ErrorBanner";
import { BackButton, ScreenHeader } from "@/components/ui/ScreenHeader";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { COLORS } from "@/constants/theme-colors";
import { useAuth, useConnectivity } from "@/context";
import { usePaywall } from "@/hooks/usePaywall";
import { useSecretActions } from "@/hooks/useSecretActions";
import { useSecretDetail } from "@/hooks/useSecretDetail";
import { syncUploadSecret, unsyncSecret } from "@/hooks/useSyncSecret";
import { formatDate } from "@/lib/date-utils";
import { glassStyle } from "@/lib/styles";
import { getShortName } from "@/lib/user-display";
import { MAX_RECIPIENTS_PER_SECRET } from "@absentkey/shared/recipient";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  ActionSheet,
  type ActionSheetAction,
} from "../../../components/secrets/ActionSheet";
import { RecipientSheet } from "../../../components/secrets/RecipientSheet";
function SecretDetailSkeleton() {
  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        left={<BackButton />}
        titleAlign="left"
        title={
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <SkeletonBox className="h-6 rounded w-32" />
          </View>
        }
      />

      {}
      <View className="flex-row items-center px-4 py-1 gap-2 flex-wrap">
        <SkeletonBox className="h-8 rounded-full w-24" />
        <SkeletonBox className="h-8 rounded-full w-32" />
      </View>

      {}
      <View className="flex-1">
        <View className="absolute top-2 left-4 right-4 z-10 flex-row items-center">
          <SkeletonBox className="h-8 rounded-full w-20" />
          <View className="flex-1" />
          <SkeletonBox className="h-10 w-10 rounded-full mr-2" />
          <SkeletonBox className="h-10 w-10 rounded-full" />
        </View>
        {}
        <View className="items-center flex-1 justify-center">
          <SkeletonBox
            style={{
              width: 180,
              height: 180,
            }}
            className="rounded-full"
          />
        </View>
      </View>
    </View>
  );
}
export default function SecretDetailScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const { id, syncFailed: syncFailedParam } = useLocalSearchParams<{
    id: string;
    syncFailed?: string;
  }>();
  const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);
  const [syncFailedBannerVisible, setSyncFailedBannerVisible] = useState(
    syncFailedParam === "true",
  );
  const recipientSheetRef = useRef<BottomSheet>(null);
  const pendingNavRef = useRef<(() => void) | null>(null);
  const { privateKeyHash, user } = useAuth();
  const { hasAccess } = usePaywall();
  const { isOffline } = useConnectivity();
  const isMountedRef = useRef(true);
  const actionSheetRef = useRef<BottomSheet>(null);
  useEffect(
    () => () => {
      isMountedRef.current = false;
    },
    [],
  );
  const detail = useSecretDetail(id);
  const actions = useSecretActions({
    id,
    isLocalSecret: detail.isLocalSecret,
    recipientId: detail.recipientId,
    recipients: detail.recipients,
    setRecipients: detail.setRecipients,
    setAccessRequest: detail.setAccessRequest,
    setError: detail.setError,
  });
  const formatDateLocal = (dateString: string) =>
    formatDate(dateString, t("common.yesterday"));
  const isSyncToggleHidden = detail.badge === "received" || !detail.isOwner;
  const isSyncEnabled = detail.badge === "synced" || detail.badge === "shared";
  async function handleSyncToggle(value: boolean) {
    if (!privateKeyHash) return;
    if (detail.syncState !== "idle") return;
    if (isOffline) return;
    try {
      if (value) {
        detail.setSyncState("uploading");
        const synced = await syncUploadSecret(id);
        if (!isMountedRef.current) return;
        detail.setSyncState("idle");
        if (synced) {
          detail.resetForFocus();
          await detail.loadMetadata();
        }
      } else {
        if (detail.recipients.length > 0) {
          detail.setError(t("toast.removeRecipientsFirst"));
          return;
        }
        detail.setSyncState("unsyncing");
        const success = await unsyncSecret(id, privateKeyHash);
        if (!isMountedRef.current) return;
        detail.setSyncState("idle");
        if (success) {
          detail.resetForFocus();
          await detail.loadMetadata();
        }
      }
    } catch {
      if (isMountedRef.current) detail.setSyncState("idle");
    }
  }
  const isLocked = !!detail.secretMetadata?.isLocked;
  const isSyncedOffline = isSyncEnabled && isOffline;
  const handleExport =
    detail.secretType === "file"
      ? detail.handleExportFile
      : detail.handleExportText;
  const sheetActions = useMemo<ActionSheetAction[]>(() => {
    if (!detail.secretMetadata) return [];
    if (detail.isOwner) {
      return [
        {
          key: "edit",
          label: isLocked ? t("recovery.bannerButton") : t("secrets.edit"),
          icon: isLocked ? "key" : "create-outline",
          disabled: isSyncedOffline,
          subtitle: isSyncedOffline
            ? t("secrets.requiresConnection")
            : undefined,
          onPress: () => {
            actionSheetRef.current?.close();
            if (isLocked) {
              router.push("/(app)/secrets/recover");
            } else {
              router.push(`/(app)/secrets/edit?id=${id}`);
            }
          },
        },
        {
          key: "delete",
          label: t("secrets.delete"),
          icon: "trash-outline",
          destructive: true,
          disabled: isSyncedOffline,
          subtitle: isSyncedOffline
            ? t("secrets.requiresConnection")
            : undefined,
          onPress: () => {
            actionSheetRef.current?.close();
            actions.setShowDeleteConfirm(true);
          },
        },
      ];
    }
    if (!detail.recipientId) return [];
    return [
      {
        key: "leave",
        label: t("pendingShares.leave"),
        icon: "exit-outline",
        destructive: true,
        disabled: isOffline,
        subtitle: isOffline ? t("secrets.requiresConnection") : undefined,
        onPress: () => {
          actionSheetRef.current?.close();
          actions.setShowLeaveConfirm(true);
        },
      },
    ];
  }, [
    detail.secretMetadata,
    detail.isOwner,
    detail.recipientId,
    isLocked,
    isSyncedOffline,
    isOffline,
    id,
    t,
    actions,
  ]);
  if (detail.isLoading) {
    return <SecretDetailSkeleton />;
  }
  if (actions.isDeleting || actions.isLeaving) {
    return (
      <View className="flex-1  items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
        {actions.isDeleting && (
          <Text className="text-text-secondary mt-4">
            {t("secrets.deleting")}
          </Text>
        )}
        {actions.isLeaving && (
          <Text className="text-text-secondary mt-4">
            {t("pendingShares.leaving")}
          </Text>
        )}
      </View>
    );
  }
  return (
    <GestureHandlerRootView
      style={{
        flex: 1,
      }}
    >
      <View className="flex-1 bg-background">
        <ScreenHeader
          left={
            <BackButton
              onPress={() => {
                detail.clearDecryptedState();
                router.back();
              }}
            />
          }
          titleAlign="left"
          title={
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                flex: 1,
              }}
            >
              <Text
                style={{
                  fontSize: 17,
                  fontWeight: "600",
                  color: COLORS.text,
                  flexShrink: 1,
                }}
                numberOfLines={1}
              >
                {detail.title || t("secrets.untitled")}
              </Text>
            </View>
          }
        />

        {}
        <View className="flex-row items-center px-4 py-1 gap-2 flex-wrap">
          {}
          <View className="flex-row items-center bg-surface px-3 h-10 rounded-full">
            <Ionicons name="person" size={16} color={COLORS.textSecondary} />
            <Text className="text-sm ml-1.5 text-text-secondary">
              {detail.isOwner
                ? t("secrets.ownerYou")
                : detail.ownerEmail
                  ? getShortName({
                      name: detail.ownerName,
                      email: detail.ownerEmail,
                    })
                  : ""}
            </Text>
          </View>

          {}
          {(detail.updatedAt || detail.createdAt) && (
            <View className="flex-row items-center bg-surface px-3 h-10 rounded-full">
              <Ionicons
                name={detail.updatedAt ? "create-outline" : "time-outline"}
                size={16}
                color={COLORS.textSecondary}
              />
              <Text className="text-sm ml-1.5 text-text-secondary">
                {detail.updatedAt
                  ? t("secrets.modified", {
                      date: formatDateLocal(detail.updatedAt),
                    })
                  : formatDateLocal(detail.createdAt!)}
              </Text>
            </View>
          )}

          {}
          {isLocked && (
            <View
              testID="detail-badge-locked"
              className="flex-row items-center bg-surface px-3 h-10 rounded-full"
            >
              <Ionicons
                name="lock-closed"
                size={16}
                color={COLORS.destructive}
              />
              <Text className="text-sm ml-1.5 font-bold text-destructive">
                {t("secrets.lockedBadge")}
              </Text>
            </View>
          )}

          {}
          <SyncToggle
            enabled={isSyncEnabled}
            onToggle={handleSyncToggle}
            hidden={isSyncToggleHidden}
            disabled={detail.syncState !== "idle" || isSyncedOffline}
            syncState={detail.syncState}
          />
        </View>

        {}
        {detail.flashMessage && (
          <Pressable
            className="bg-green-50 mx-4 p-3 rounded-lg mb-2 flex-row items-center"
            onPress={() => detail.setFlashMessageState(null)}
          >
            <Ionicons
              name="checkmark-circle"
              size={20}
              color={COLORS.success}
            />
            <Text className="text-green-600 ml-2 flex-1">
              {detail.flashMessage.text}
            </Text>
            <Ionicons name="close" size={16} color={COLORS.success} />
          </Pressable>
        )}

        {}
        <View className="px-4">
          <DismissibleErrorBanner
            error={detail.error}
            onDismiss={() => detail.setError(null)}
          />
          {syncFailedBannerVisible && (
            <DismissibleErrorBanner
              error={t("secrets.syncFailedBanner")}
              onDismiss={() => setSyncFailedBannerVisible(false)}
            />
          )}
        </View>

        {}
        <View className="flex-1">
          {}
          <View className="absolute top-2 left-4 right-4 z-10 flex-row items-center">
            {}
            <Pressable
              onPress={() => setShowEncryptionInfo(true)}
              hitSlop={8}
              className="flex-row items-center rounded-full px-3 py-2"
              style={glassStyle}
            >
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={COLORS.success}
              />
              <Text className="text-xs font-medium text-gray-700 ml-1.5">
                {t("secrets.e2eBadge")}
              </Text>
            </Pressable>
            <View className="flex-1" />
            {}
            {detail.isOwner && (
              <Pressable
                onPress={() => recipientSheetRef.current?.expand()}
                hitSlop={12}
                className="rounded-full p-2.5 mr-2"
                style={glassStyle}
              >
                <Ionicons
                  name="person-add-outline"
                  size={18}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            )}
            {}
            {sheetActions.length > 0 && (
              <Pressable
                onPress={() => actionSheetRef.current?.expand()}
                hitSlop={12}
                className="rounded-full p-2.5"
                style={glassStyle}
              >
                <Ionicons
                  name="ellipsis-vertical"
                  size={18}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            )}
          </View>
          <SecretContentPanel
            isRevealed={detail.isRevealed}
            isDecrypting={detail.isDecrypting}
            decryptStage={detail.decryptStage}
            isOwner={detail.isOwner}
            secretType={detail.secretType}
            fileExtension={detail.fileExtension}
            decryptedContent={detail.decryptedContent}
            decryptedFileUri={detail.decryptedFileUri}
            contentOpacity={detail.contentOpacity}
            previewFailed={detail.previewFailed}
            onPreviewError={() => detail.setPreviewFailed(true)}
            accessRequest={detail.accessRequest}
            isRequestingAccess={actions.isRequestingAccess}
            onDecrypt={async () => {
              if (isLocked) return;
              await detail.decryptAndReveal();
              posthog.capture("secret_deciphered", {
                type: detail.secretType,
              });
            }}
            onRequestAccess={actions.handleRequestAccess}
            onExport={handleExport}
            onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
            onDialComplete={detail.revealContent}
            isOffline={isOffline}
          />
        </View>

        {}
        <EncryptionInfoModal
          visible={showEncryptionInfo}
          onClose={() => setShowEncryptionInfo(false)}
        />

        <ConfirmationModal
          visible={actions.showDeleteConfirm}
          onClose={() => actions.setShowDeleteConfirm(false)}
          onConfirm={actions.performDelete}
          title={t("secrets.deleteConfirmTitle")}
          message={t("secrets.deleteConfirmMessage")}
          confirmText={t("secrets.deleteButton")}
          confirmStyle="destructive"
          isLoading={actions.isDeleting}
          icon="trash-outline"
          iconColor={COLORS.illustration.destructive}
          testID="delete-confirm-modal"
        />

        <ConfirmationModal
          visible={!!actions.recipientToRemove}
          onClose={() => actions.setRecipientToRemove(null)}
          onConfirm={actions.performRemoveRecipient}
          title={t("recipients.removeTitle")}
          message={t("recipients.removeMessage", {
            email: actions.recipientToRemove?.email || "",
          })}
          confirmText={t("recipients.remove")}
          confirmStyle="destructive"
          isLoading={actions.isRemovingRecipient}
          icon="person-remove"
          iconColor={COLORS.illustration.destructive}
          testID="remove-recipient-modal"
        />

        <ConfirmationModal
          visible={actions.showLeaveConfirm}
          onClose={() => actions.setShowLeaveConfirm(false)}
          onConfirm={actions.performLeave}
          title={t("pendingShares.leaveTitle")}
          message={t("pendingShares.leaveMessage")}
          confirmText={t("pendingShares.leaveConfirm")}
          confirmStyle="destructive"
          isLoading={actions.isLeaving}
          icon="exit-outline"
          iconColor={COLORS.illustration.destructive}
          testID="leave-confirm-modal"
        />

        <RecipientSheet
          ref={recipientSheetRef}
          recipients={detail.recipients}
          isLoading={detail.isLoadingRecipients}
          onSheetClose={() => {
            pendingNavRef.current?.();
            pendingNavRef.current = null;
          }}
          onCompleteSharing={(recipientId) => {
            const recipient = detail.recipients.find(
              (r) => r.id === recipientId,
            );
            if (recipient) {
              pendingNavRef.current = () =>
                router.push(
                  `/(app)/secrets/complete-sharing?secretId=${id}&recipientId=${recipient.id}&recipientEmail=${encodeURIComponent(recipient.email)}`,
                );
              recipientSheetRef.current?.close();
            }
          }}
          onRemoveRecipient={actions.handleRemoveRecipient}
          onAddRecipient={async () => {
            if (detail.syncState !== "idle" || isOffline) return;
            if (detail.badge === "local" && !hasAccess) {
              const paidEntry = user ? "/(app)/paywall" : "/(app)/upgrade";
              pendingNavRef.current = () => router.push(paidEntry);
              recipientSheetRef.current?.close();
              return;
            }
            pendingNavRef.current = () =>
              router.push(`/(app)/secrets/add-recipient?secretId=${id}`);
            recipientSheetRef.current?.close();
          }}
          addDisabled={
            detail.recipients.length >= MAX_RECIPIENTS_PER_SECRET ||
            isOffline ||
            detail.syncState !== "idle"
          }
          isOffline={isOffline}
        />

        <ActionSheet ref={actionSheetRef} actions={sheetActions} />
      </View>
    </GestureHandlerRootView>
  );
}
