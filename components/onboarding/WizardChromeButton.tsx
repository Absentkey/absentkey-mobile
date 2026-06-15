import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
export type WizardChromeButtonProps = {
  icon: IoniconName;
  accessibilityLabel: string;
  onPress: () => void;
  testID?: string;
};
export function WizardChromeButton({
  icon,
  accessibilityLabel,
  onPress,
  testID,
}: WizardChromeButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      hitSlop={10}
      style={{
        width: 32,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={24} color={COLORS.text} />
    </Pressable>
  );
}
