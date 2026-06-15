import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
interface ErrorBannerProps {
  error: string | null;
}
export function ErrorBanner({ error }: ErrorBannerProps) {
  if (!error) return null;
  return (
    <View className="bg-destructive/10 p-3 rounded-lg mb-4">
      <Text className="text-destructive">{error}</Text>
    </View>
  );
}
interface DismissibleErrorBannerProps {
  error: string | null;
  onDismiss: () => void;
}
export function DismissibleErrorBanner({
  error,
  onDismiss,
}: DismissibleErrorBannerProps) {
  if (!error) return null;
  return (
    <View className="bg-destructive/10 rounded-xl p-3 mb-4 flex-row items-center">
      <Ionicons name="alert-circle" size={20} color={COLORS.destructive} />
      <Text className="text-destructive ml-2 flex-1">{error}</Text>
      <Pressable onPress={onDismiss} hitSlop={8}>
        <Ionicons name="close" size={18} color={COLORS.destructive} />
      </Pressable>
    </View>
  );
}
