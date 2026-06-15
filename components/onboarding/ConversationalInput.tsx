import { COLORS } from "@/constants/theme-colors";
import { forwardRef } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
export type ConversationalInputProps = TextInputProps & {
  helper?: string;
  error?: string;
};
export const ConversationalInput = forwardRef<
  TextInput,
  ConversationalInputProps
>(({ helper, error, style, ...props }, ref) => {
  return (
    <View>
      <TextInput
        ref={ref}
        placeholderTextColor={COLORS.textMuted}
        autoCorrect={false}
        {...props}
        style={[
          {
            paddingVertical: 12,
            fontSize: 22,
            fontWeight: "600",
            color: COLORS.text,
            borderBottomWidth: 2,
            borderBottomColor: error
              ? COLORS.destructive
              : COLORS.textSecondary,
          },
          style,
        ]}
      />
      {helper && !error && (
        <Text className="text-xs mt-2 text-text-secondary">{helper}</Text>
      )}
      {error && (
        <Text
          className="text-xs mt-2"
          style={{
            color: COLORS.destructive,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  );
});
ConversationalInput.displayName = "ConversationalInput";
