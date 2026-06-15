import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet } from "react-native";
interface FloatingShareButtonProps {
  onPress: () => void;
  bottom?: number;
}
export function FloatingShareButton({
  onPress,
  bottom = 16,
}: FloatingShareButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        {
          bottom,
          left: 16,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel="Export secret"
    >
      <Ionicons name="share-outline" size={20} color={COLORS.primary} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    position: "absolute",
    borderRadius: 22,
    padding: 12,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.75)",
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});
