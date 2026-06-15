import { ReactNode } from "react";
import { View } from "react-native";
import { COLORS } from "@/constants/theme-colors";
export type WizardChromeProps = {
  totalSteps?: number;
  currentIndex: number;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
};
export function WizardChrome({
  totalSteps,
  currentIndex,
  leftSlot,
  rightSlot,
}: WizardChromeProps) {
  return (
    <View
      className="flex-row items-center justify-between"
      style={{
        paddingHorizontal: 20,
        paddingVertical: 12,
      }}
    >
      <View
        style={{
          minWidth: 32,
        }}
      >
        {leftSlot}
      </View>

      <View
        className="flex-row items-center"
        style={{
          gap: 6,
        }}
      >
        {totalSteps != null &&
          Array.from({
            length: totalSteps,
          }).map((_, i) => {
            const isActive = i === currentIndex;
            const isPast = i < currentIndex;
            return (
              <View
                key={i}
                testID="wizard-dot"
                style={{
                  width: isActive ? 22 : 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor:
                    isActive || isPast ? COLORS.primary : COLORS.track,
                }}
              />
            );
          })}
      </View>

      <View
        style={{
          minWidth: 32,
          alignItems: "flex-end",
        }}
      >
        {rightSlot}
      </View>
    </View>
  );
}
