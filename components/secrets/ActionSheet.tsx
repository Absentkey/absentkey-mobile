import { COLORS } from "@/constants/theme-colors";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { Ionicons } from "@expo/vector-icons";
import { forwardRef, useCallback } from "react";
import { Pressable, Text, View } from "react-native";
export interface ActionSheetAction {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
  subtitle?: string;
}
interface ActionSheetProps {
  actions: ActionSheetAction[];
}
export const ActionSheet = forwardRef<BottomSheet, ActionSheetProps>(
  function ActionSheet({ actions }, ref) {
    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      ),
      [],
    );
    return (
      <BottomSheet
        ref={ref}
        index={-1}
        enablePanDownToClose
        enableDynamicSizing
        backdropComponent={renderBackdrop}
        backgroundStyle={{
          backgroundColor: COLORS.surface,
        }}
        handleIndicatorStyle={{
          backgroundColor: COLORS.track,
        }}
      >
        <BottomSheetView
          style={{
            paddingHorizontal: 16,
            paddingBottom: 48,
          }}
        >
          {actions.map((action) => {
            const isDisabled = action.disabled;
            return (
              <Pressable
                key={action.key}
                onPress={() => {
                  if (!isDisabled) action.onPress();
                }}
                disabled={isDisabled}
                className={`flex-row items-center py-3 px-2 ${isDisabled ? "opacity-40" : ""}`}
              >
                <Ionicons
                  name={action.icon}
                  size={22}
                  color={
                    action.destructive
                      ? COLORS.destructive
                      : COLORS.textSecondary
                  }
                />
                <View className="ml-3 flex-1">
                  <Text
                    className={`text-base ${action.destructive ? "text-red-600" : "text-gray-800"}`}
                  >
                    {action.label}
                  </Text>
                  {action.subtitle && isDisabled && (
                    <Text className="text-xs text-gray-400 mt-0.5">
                      {action.subtitle}
                    </Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </BottomSheetView>
      </BottomSheet>
    );
  },
);
