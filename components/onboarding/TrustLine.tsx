import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
export type TrustLineProps = {
  icon: IoniconName;
  text: string;
  tone?: "muted" | "success";
};
export function TrustLine({ icon, text, tone = "muted" }: TrustLineProps) {
  const color = tone === "success" ? COLORS.success : COLORS.textSecondary;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Ionicons name={icon} size={14} color={color} />
      <Text
        style={{
          fontSize: 13,
          color,
          fontWeight: "500",
        }}
      >
        {text}
      </Text>
    </View>
  );
}
