import { COLORS } from "@/constants/theme-colors";
import { ActivityIndicator, Text, View } from "react-native";
interface FullScreenLoaderProps {
  label?: string;
}
export function FullScreenLoader({ label }: FullScreenLoaderProps) {
  return (
    <View className="flex-1  items-center justify-center">
      <ActivityIndicator size="large" color={COLORS.primary} />
      {label && <Text className="text-text-secondary mt-4">{label}</Text>}
    </View>
  );
}
