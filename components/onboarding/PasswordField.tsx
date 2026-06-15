import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { COLORS } from "@/constants/theme-colors";
import { Pressable, StyleProp, Text, TextStyle, View } from "react-native";
import { useTranslation } from "react-i18next";
export type PasswordFieldProps = {
  value: string;
  onChangeText: (v: string) => void;
  showPassword: boolean;
  onToggleShow: () => void;
  autoComplete: "password" | "password-new";
  testID?: string;
  inputStyle?: StyleProp<TextStyle>;
  belowInput?: React.ReactNode;
  startAdornment?: React.ReactNode;
};
export function PasswordField({
  value,
  onChangeText,
  showPassword,
  onToggleShow,
  autoComplete,
  testID = "password-input",
  inputStyle,
  belowInput,
  startAdornment,
}: PasswordFieldProps) {
  const { t } = useTranslation();
  return (
    <View>
      <ConversationalInput
        key={showPassword ? "pw-visible" : "pw-hidden"}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete={showPassword ? "off" : autoComplete}
        style={inputStyle}
        autoFocus
      />
      {belowInput}
      <View
        style={{
          marginTop: 16,
          flexDirection: "row",
          justifyContent: startAdornment ? "space-between" : "flex-end",
          alignItems: "center",
        }}
      >
        {startAdornment}
        <Pressable onPress={onToggleShow}>
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 13,
              fontWeight: "500",
            }}
          >
            {showPassword
              ? t("onboarding.hidePassword")
              : t("onboarding.showPassword")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
export default PasswordField;
