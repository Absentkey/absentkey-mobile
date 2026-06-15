import { COLORS } from "@/constants/theme-colors";
import { ReactNode } from "react";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
export type WizardStepShellProps = {
  header?: ReactNode;
  stepLabel?: string;
  question: string;
  subtitle?: string;
  belowSubtitle?: ReactNode;
  children: ReactNode;
};
export function WizardStepShell({
  header,
  stepLabel,
  question,
  subtitle,
  belowSubtitle,
  children,
}: WizardStepShellProps) {
  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 32,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      extraScrollHeight={20}
      enableOnAndroid
    >
      {header}
      {stepLabel && (
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            letterSpacing: 2,
            color: COLORS.warning,
            marginBottom: 12,
          }}
        >
          {stepLabel}
        </Text>
      )}
      <Text
        style={{
          fontSize: 36,
          fontWeight: "700",
          letterSpacing: -1,
          color: COLORS.text,
          lineHeight: 42,
        }}
      >
        {question}
      </Text>
      {subtitle && (
        <Text
          className="text-text-secondary"
          textBreakStrategy="simple"
          style={{
            marginTop: 14,
            fontSize: 18,
            lineHeight: 26,
          }}
        >
          {subtitle}
        </Text>
      )}
      {belowSubtitle && (
        <View
          style={{
            marginTop: 12,
          }}
        >
          {belowSubtitle}
        </View>
      )}
      <View
        style={{
          marginTop: belowSubtitle ? 16 : 28,
          flex: 1,
        }}
      >
        {children}
      </View>
    </KeyboardAwareScrollView>
  );
}
