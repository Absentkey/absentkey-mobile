import { COLORS } from "@/constants/theme-colors";
import { getShortName } from "@/lib/user-display";
import { Ionicons } from "@expo/vector-icons";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeOut } from "react-native-reanimated";
import { DecisionCard } from "./DecisionCard";
import { SingleButtonCard } from "./SingleButtonCard";
import { CARD_GAP } from "./shell";
import { type DecisionItem } from "./types";
export { type DecisionItem } from "./types";
interface PendingRequestsCarouselProps {
  items: DecisionItem[];
  processingId: string | null;
  onPrimaryAction: (item: DecisionItem) => void;
  onDeny: (item: DecisionItem) => void;
}
const HORIZONTAL_PADDING = 20;
const PEEK = 28;
const SCROLL_BACK_MS = 260;
const SECTION_FADE_MS = 180;
function PendingRequestsCarouselInner({
  items,
  processingId,
  onPrimaryAction,
  onDeny,
}: PendingRequestsCarouselProps) {
  const { t } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const sidePeek = PEEK;
  const cardWidth = screenWidth - sidePeek * 2;
  const snapInterval = cardWidth + CARD_GAP;
  const scrollRef = useRef<ScrollView>(null);
  const scrollXRef = useRef(0);
  const [renderedItems, setRenderedItems] = useState(items);
  const prevLengthRef = useRef(items.length);
  const pendingSyncRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (pendingSyncRef.current) {
      clearTimeout(pendingSyncRef.current);
      pendingSyncRef.current = null;
    }
    const oldLength = prevLengthRef.current;
    prevLengthRef.current = items.length;
    if (items.length > 0 && items.length < oldLength) {
      const newMaxScrollX = (items.length - 1) * snapInterval;
      if (scrollXRef.current > newMaxScrollX + 1) {
        scrollRef.current?.scrollTo({
          x: newMaxScrollX,
          animated: true,
        });
        pendingSyncRef.current = setTimeout(() => {
          setRenderedItems(items);
          pendingSyncRef.current = null;
        }, SCROLL_BACK_MS);
        return;
      }
    }
    setRenderedItems(items);
  }, [items, snapInterval]);
  useEffect(
    () => () => {
      if (pendingSyncRef.current) clearTimeout(pendingSyncRef.current);
    },
    [],
  );
  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollXRef.current = e.nativeEvent.contentOffset.x;
    },
    [],
  );
  if (renderedItems.length === 0) return null;
  return (
    <Animated.View
      testID="pending-requests-carousel"
      exiting={FadeOut.duration(SECTION_FADE_MS)}
    >
      {}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 7,
          marginBottom: 8,
        }}
      >
        <Ionicons name="hourglass-outline" size={14} color={COLORS.primary} />
        <Text
          style={{
            fontSize: 12.5,
            fontWeight: "700",
            color: COLORS.text,
            letterSpacing: -0.1,
          }}
        >
          {t("secrets.awaitingAttention")}
        </Text>
        {renderedItems.length > 1 && (
          <Text
            style={{
              fontSize: 11,
              color: COLORS.textMuted,
              marginLeft: 2,
            }}
          >
            {renderedItems.length}
          </Text>
        )}
      </View>

      <ScrollView
        ref={scrollRef}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={snapInterval}
        decelerationRate="fast"
        snapToAlignment="start"
        style={{
          marginHorizontal: -HORIZONTAL_PADDING,
        }}
        contentContainerStyle={{
          paddingHorizontal: sidePeek,
        }}
      >
        {renderedItems.map((item, idx) => {
          const isLast = idx === renderedItems.length - 1;
          return renderCard({
            item,
            cardWidth,
            isLast,
            processingId,
            onPrimaryAction,
            onDeny,
            t,
          });
        })}
      </ScrollView>
    </Animated.View>
  );
}
interface RenderCardArgs {
  item: DecisionItem;
  cardWidth: number;
  isLast: boolean;
  processingId: string | null;
  onPrimaryAction: (item: DecisionItem) => void;
  onDeny: (item: DecisionItem) => void;
  t: ReturnType<typeof useTranslation>["t"];
}
function renderCard({
  item,
  cardWidth,
  isLast,
  processingId,
  onPrimaryAction,
  onDeny,
  t,
}: RenderCardArgs) {
  const isProcessing = processingId === item.id;
  switch (item.kind) {
    case "access-request": {
      const personEmail = item.requesterEmail || "";
      const personName = item.requesterName;
      const name = getShortName({
        name: personName,
        email: personEmail,
      });
      return (
        <DecisionCard
          key={item.id}
          id={item.id}
          cardWidth={cardWidth}
          isLast={isLast}
          isProcessing={isProcessing}
          avatar={{
            email: personEmail,
            name: personName,
          }}
          titleText={t("secrets.requestedAccess", {
            name,
          })}
          subject={item.subject || t("secrets.untitled")}
          approveLabel={t("requests.approve")}
          denyLabel={t("requests.deny")}
          timer={{
            timeoutAt: item.timeoutAt,
          }}
          onApprove={() => onPrimaryAction(item)}
          onDeny={() => onDeny(item)}
        />
      );
    }
    case "pending-share": {
      const personEmail = item.ownerEmail || "";
      const personName = item.ownerName;
      const name = getShortName({
        name: personName,
        email: personEmail,
      });
      return (
        <DecisionCard
          key={item.id}
          id={item.id}
          cardWidth={cardWidth}
          isLast={isLast}
          isProcessing={isProcessing}
          avatar={{
            email: personEmail,
            name: personName,
          }}
          titleText={t("secrets.shareReceived", {
            name,
          })}
          subject={item.subject || t("secrets.untitled")}
          approveLabel={t("pendingShares.accept")}
          denyLabel={t("pendingShares.decline")}
          onApprove={() => onPrimaryAction(item)}
          onDeny={() => onDeny(item)}
        />
      );
    }
    case "account-deletion": {
      const days = Math.max(
        0,
        Math.ceil((item.deletionScheduledAt * 1000 - Date.now()) / 86_400_000),
      );
      return (
        <SingleButtonCard
          key={item.id}
          id={item.id}
          cardWidth={cardWidth}
          isLast={isLast}
          icon="warning-outline"
          iconColor={COLORS.destructive}
          title={t("deleteAccount.bannerTitle")}
          body={t("deleteAccount.bannerDaysRemaining", {
            days,
          })}
          ctaLabel={t("deleteAccount.bannerCta")}
          onPress={() => onPrimaryAction(item)}
        />
      );
    }
    case "key-creation":
      return (
        <SingleButtonCard
          key={item.id}
          id={item.id}
          cardWidth={cardWidth}
          isLast={isLast}
          icon="key-outline"
          iconColor={COLORS.warning}
          title={t("recovery.createKeyBannerTitle")}
          body={t("recovery.createKeyBannerMessage")}
          ctaLabel={t("recovery.createKeyBannerCta")}
          onPress={() => onPrimaryAction(item)}
        />
      );
    case "recovery":
      return (
        <SingleButtonCard
          key={item.id}
          id={item.id}
          cardWidth={cardWidth}
          isLast={isLast}
          icon="key-outline"
          iconColor={COLORS.warning}
          title={t("recovery.bannerTitle")}
          body={t("recovery.bannerMessage")}
          ctaLabel={t("recovery.bannerCta")}
          onPress={() => onPrimaryAction(item)}
        />
      );
  }
}
export const PendingRequestsCarousel = memo(PendingRequestsCarouselInner);
