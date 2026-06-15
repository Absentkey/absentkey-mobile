import { COLORS } from "@/constants/theme-colors";
import { getFileTypeInfo } from "@/lib/file-utils";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
interface FileTypeBadgeProps {
  extension: string | null;
  variant: "badge" | "icon";
  size?: "sm" | "lg";
}
export function FileTypeBadge({
  extension,
  variant,
  size = "sm",
}: FileTypeBadgeProps) {
  const { icon } = getFileTypeInfo(extension);
  if (variant === "badge") {
    if (!extension) return null;
    return (
      <View className="rounded-md px-2 py-0.5 mr-2 bg-surface-light">
        <Text className="text-xs font-black tracking-wide text-text-secondary">
          {extension.toUpperCase()}
        </Text>
      </View>
    );
  }
  const isLarge = size === "lg";
  const containerClass = isLarge
    ? "w-20 h-20 rounded-2xl items-center justify-center bg-surface-light"
    : "w-10 h-10 rounded-lg items-center justify-center bg-surface-light";
  const iconSize = isLarge ? 40 : 22;
  return (
    <View className={containerClass}>
      <Ionicons name={icon} size={iconSize} color={COLORS.textSecondary} />
    </View>
  );
}
