import { COLORS } from "@/constants/theme-colors";
import type { SecretBadge } from "@/types/secret-list-item";
import type { Ionicons } from "@expo/vector-icons";
export interface BadgeStyle {
  bg: string;
  textColor: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  labelKey: string;
}
export const BADGE_CONFIG: Record<SecretBadge, BadgeStyle> = {
  local: {
    bg: "bg-gray-100",
    textColor: "text-gray-600",
    icon: "phone-portrait-outline",
    iconColor: COLORS.textSecondary,
    labelKey: "secrets.badgeLocal",
  },
  synced: {
    bg: "bg-green-100",
    textColor: "text-green-700",
    icon: "cloud-done-outline",
    iconColor: COLORS.success,
    labelKey: "secrets.badgeSynced",
  },
  shared: {
    bg: "bg-blue-100",
    textColor: "text-blue-700",
    icon: "people-outline",
    iconColor: COLORS.primary,
    labelKey: "secrets.badgeShared",
  },
  received: {
    bg: "bg-orange-50",
    textColor: "text-orange-700",
    icon: "arrow-down-circle-outline",
    iconColor: COLORS.warning,
    labelKey: "secrets.badgeReceived",
  },
};
