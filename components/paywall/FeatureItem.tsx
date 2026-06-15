import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
interface FeatureItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}
export function FeatureItem({ icon, text }: FeatureItemProps) {
  return (
    <View className="flex-row items-center gap-3 mb-3">
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <Text className="text-text text-base flex-1">{text}</Text>
    </View>
  );
}
