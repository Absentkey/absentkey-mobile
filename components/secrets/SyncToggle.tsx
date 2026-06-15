import { COLORS } from "@/constants/theme-colors";
import { useAuth, useConnectivity } from "@/context";
import { usePaywall } from "@/hooks/usePaywall";
import type { SyncState } from "@/hooks/useSecretDetail";
import { BADGE_CONFIG } from "@/lib/badge-config";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Switch, Text, View } from "react-native";
interface SyncToggleProps {
  enabled: boolean;
  onToggle: (value: boolean) => void;
  hidden?: boolean;
  disabled?: boolean;
  syncState?: SyncState;
  variant?: "badge" | "row";
}
export function SyncToggle({
  enabled,
  onToggle,
  hidden,
  disabled,
  syncState = "idle",
  variant = "badge",
}: SyncToggleProps) {
  const { t } = useTranslation();
  const { hasAccess } = usePaywall();
  const { isOffline } = useConnectivity();
  const { user } = useAuth();
  useEffect(() => {
    if (isOffline && enabled) onToggle(false);
  }, [isOffline]);
  const isDisabled = disabled || isOffline;
  if (hidden) return null;
  const localStyle = BADGE_CONFIG.local;
  const syncedStyle = BADGE_CONFIG.synced;
  function handleToggle(value: boolean) {
    if (value && !hasAccess) {
      router.push(user ? "/(app)/paywall" : "/(app)/upgrade");
      return;
    }
    onToggle(value);
  }
  if (syncState === "uploading") {
    return (
      <View
        testID="sync-badge-uploading"
        className="flex-row items-center bg-surface px-3 h-10 rounded-full"
      >
        <Ionicons
          name="cloud-upload-outline"
          size={16}
          color={syncedStyle.iconColor}
        />
        <Text className="text-sm ml-1.5 font-bold text-success">
          {t("secrets.badgeSyncing")}
        </Text>
      </View>
    );
  }
  if (syncState === "downloading") {
    return (
      <View
        testID="sync-badge-downloading"
        className="flex-row items-center bg-surface px-3 h-10 rounded-full"
      >
        <Ionicons
          name="cloud-download-outline"
          size={16}
          color={syncedStyle.iconColor}
        />
        <Text className="text-sm ml-1.5 font-bold text-success">
          {t("secrets.badgeUpdating")}
        </Text>
      </View>
    );
  }
  if (syncState === "unsyncing") {
    return (
      <View
        testID="sync-badge-unsyncing"
        className="flex-row items-center bg-surface px-3 h-10 rounded-full"
      >
        <Ionicons
          name="cloud-offline-outline"
          size={16}
          color={localStyle.iconColor}
        />
        <Text className="text-sm ml-1.5 font-medium text-text-secondary">
          {t("secrets.badgeRemoving")}
        </Text>
      </View>
    );
  }
  const style = enabled ? syncedStyle : localStyle;
  const trackOn = syncedStyle.iconColor;
  const trackOff = COLORS.track;
  if (variant === "row") {
    const label = enabled
      ? t("secrets.syncRowEnabled")
      : t("secrets.syncRowDisabled");
    return (
      <View
        testID="sync-row"
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
            minWidth: 0,
          }}
        >
          <Ionicons
            name={style.icon}
            size={18}
            color={isDisabled ? COLORS.textMuted : style.iconColor}
          />
          <Text
            numberOfLines={1}
            className={`ml-2 font-medium ${isDisabled ? "text-gray-400" : style.textColor}`}
            style={{
              fontSize: 15,
            }}
          >
            {label}
          </Text>
        </View>
        <Switch
          testID="sync-toggle"
          value={enabled}
          onValueChange={handleToggle}
          disabled={isDisabled}
          trackColor={{
            false: trackOff,
            true: trackOn,
          }}
          thumbColor={COLORS.onPrimary}
          style={{
            transform: [
              {
                scaleX: 0.7,
              },
              {
                scaleY: 0.7,
              },
            ],
          }}
        />
      </View>
    );
  }
  const label = enabled ? t("secrets.badgeSynced") : t("secrets.badgeLocal");
  const labelClass = isDisabled
    ? "text-text-muted"
    : enabled
      ? "font-bold text-success"
      : "text-text-secondary";
  return (
    <View
      testID="sync-badge"
      className="flex-row items-center bg-surface px-3 h-10 rounded-full"
    >
      <Ionicons
        name={style.icon}
        size={16}
        color={isDisabled ? COLORS.textMuted : style.iconColor}
      />
      <Text className={`text-sm ml-1.5 font-medium ${labelClass}`}>
        {label}
      </Text>
      <Switch
        testID="sync-toggle"
        value={enabled}
        onValueChange={handleToggle}
        disabled={isDisabled}
        trackColor={{
          false: trackOff,
          true: trackOn,
        }}
        thumbColor={COLORS.onPrimary}
        style={{
          marginLeft: 4,
          ...Platform.select({
            ios: {
              marginTop: 4,
            },
            default: {},
          }),
          transform: [
            {
              scaleX: 0.8,
            },
            {
              scaleY: 0.8,
            },
          ],
        }}
      />
    </View>
  );
}
