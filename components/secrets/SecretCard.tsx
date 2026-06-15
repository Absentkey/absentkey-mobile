import {
  ARCTIC_KIND_STROKE,
  KindIcon,
  resolveKind,
} from "@/components/secrets/kind-icon";
import { COLORS } from "@/constants/theme-colors";
import { formatShortDate } from "@/lib/date-utils";
import {
  getAvatarColorForEmail,
  getInitials,
  getShortName,
} from "@/lib/user-display";
import type { SecretListItem } from "@/types/secret-list-item";
import { Ionicons } from "@expo/vector-icons";
import { memo, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  View,
} from "react-native";
interface SecretCardProps {
  item: SecretListItem;
  isOffline?: boolean;
  recipients?: {
    email: string;
    name: string | null;
  }[];
  onPress: () => void;
}
function Avatar({
  email,
  name,
  size = 22,
}: {
  email: string | null;
  name?: string | null;
  size?: number;
}) {
  const initials =
    getInitials({
      name,
      email,
    }) || "?";
  const palette = getAvatarColorForEmail(email);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: palette.bg,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "rgba(255,255,255,0.5)",
      }}
    >
      <Text
        style={{
          color: palette.color,
          fontSize: Math.round(size * 0.36),
          fontWeight: "700",
          letterSpacing: -0.3,
        }}
      >
        {initials}
      </Text>
    </View>
  );
}
function AvatarStack({
  recipients,
  max = 5,
  size = 22,
}: {
  recipients: {
    email: string;
    name: string | null;
  }[];
  max?: number;
  size?: number;
}) {
  const shown = recipients.slice(0, max);
  if (shown.length === 0) return null;
  const overlapRatio =
    shown.length <= 3 ? 0.35 : shown.length === 4 ? 0.5 : 0.6;
  const overlap = -size * overlapRatio;
  return (
    <View
      style={{
        flexDirection: "row-reverse",
      }}
    >
      {shown.map((r, i) => (
        <View
          key={`${r.email}-${i}`}
          style={{
            marginLeft: i === shown.length - 1 ? 0 : overlap,
          }}
        >
          <Avatar email={r.email} name={r.name} size={size} />
        </View>
      ))}
    </View>
  );
}
function SecretCardInner({
  item,
  isOffline,
  recipients,
  onPress,
}: SecretCardProps) {
  const { t } = useTranslation();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isLocked = item.isLocked;
  const isSyncing = item.id.startsWith("temp-");
  const isDisabledOffline = item.needsDownload && isOffline;
  const muted = isLocked || isDisabledOffline;
  const isReceived = item.badge === "received" && !isLocked;
  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.985,
      useNativeDriver: true,
    }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };
  const statusLabel = (() => {
    if (isSyncing) return t("common.saving");
    if (isLocked) return t("secrets.locked");
    if (isDisabledOffline) return t("secrets.needsDownload");
    if (isReceived) {
      const ownerName = item.ownerEmail
        ? getShortName({
            name: item.ownerName,
            email: item.ownerEmail,
          })
        : "";
      return ownerName
        ? t("secrets.fromOwner", {
            name: ownerName,
          })
        : t("secrets.badgeReceived");
    }
    if (item.badge === "local") return t("secrets.badgeLocal");
    return t("secrets.badgeSynced");
  })();
  const statusColor = (() => {
    if (muted) return COLORS.textMuted;
    if (isSyncing) return COLORS.primary;
    return COLORS.textSecondary;
  })();
  const titleColor = isLocked ? COLORS.textMuted : COLORS.text;
  const kind = resolveKind(item.type, item.fileExtension);
  const kindColor = muted ? COLORS.textMuted : ARCTIC_KIND_STROKE[kind];
  const titleText = isLocked
    ? t("secrets.lockedSecret")
    : item.title ||
      (item.type === "file" && item.fileExtension
        ? t("secrets.fileTypeGeneric", {
            ext: item.fileExtension.toUpperCase(),
          })
        : t("secrets.untitled"));
  const topSlot = (() => {
    if (isLocked || isDisabledOffline) return null;
    if (isReceived)
      return <Avatar email={item.ownerEmail} name={item.ownerName} size={22} />;
    if (recipients && recipients.length > 0) {
      return <AvatarStack recipients={recipients} max={5} size={22} />;
    }
    return (
      <View
        style={{
          borderWidth: 1,
          borderColor: "rgba(15,23,42,0.08)",
          borderRadius: 4,
          paddingHorizontal: 5,
          paddingVertical: 2,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            color: COLORS.textMuted,
            letterSpacing: 0.4,
            textTransform: "uppercase",
            fontWeight: "600",
          }}
        >
          {t("secrets.privatePill")}
        </Text>
      </View>
    );
  })();
  return (
    <Animated.View
      style={{
        transform: [
          {
            scale: scaleAnim,
          },
        ],
      }}
    >
      <Pressable
        testID={`secret-card-${item.id}`}
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 11,
          paddingHorizontal: 20,
          borderBottomWidth: 1,
          borderBottomColor: "rgba(15,23,42,0.08)",
          opacity: isSyncing || isDisabledOffline ? 0.6 : 1,
        }}
        disabled={isSyncing || isDisabledOffline}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={
          isLocked
            ? t("secrets.lockedSecret")
            : item.title || t("secrets.untitled")
        }
      >
        {}
        {isLocked ? (
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="lock-closed-outline"
              size={22}
              color={COLORS.textMuted}
            />
          </View>
        ) : (
          <KindIcon kind={kind} color={kindColor} />
        )}

        {}
        <View
          style={{
            flex: 1,
            minWidth: 0,
            marginLeft: 13,
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              fontSize: 15.5,
              fontWeight: "600",
              color: titleColor,
              letterSpacing: -0.3,
              lineHeight: 19,
            }}
          >
            {titleText}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 3,
            }}
          >
            {isSyncing && (
              <ActivityIndicator
                size={10}
                color={COLORS.primary}
                style={{
                  marginRight: 4,
                }}
              />
            )}
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12.5,
                fontWeight: "500",
                color: statusColor,
              }}
            >
              {statusLabel}
            </Text>
          </View>
        </View>

        {}
        <View
          style={{
            alignItems: "flex-end",
            flexShrink: 0,
            marginLeft: 13,
          }}
        >
          {topSlot}
          <Text
            style={{
              fontSize: 11,
              color: COLORS.textMuted,
              letterSpacing: 0.3,
              textTransform: "uppercase",
              fontWeight: "600",
              marginTop: topSlot ? 5 : 0,
              fontVariant: ["tabular-nums"],
            }}
          >
            {formatShortDate(item.updatedAt ?? item.createdAt)}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}
export const SecretCard = memo(SecretCardInner);
