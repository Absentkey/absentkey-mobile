import { COLORS } from "@/constants/theme-colors";
import { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WizardStepShell } from "./WizardStepShell";
export type WizardStepBlockCTAProps = {
  header?: ReactNode;
  stepLabel?: string;
  question: string;
  subtitle?: string;
  belowSubtitle?: ReactNode;
  children: ReactNode;
  ctaLabel: string;
  ctaDisabled?: boolean;
  ctaLoading?: boolean;
  onCtaPress: () => void;
  secondaryAction?: {
    label: string;
    onPress: () => void;
    testID?: string;
  };
  aboveCta?: ReactNode;
};
export function WizardStepBlockCTA({
  header,
  stepLabel,
  question,
  subtitle,
  belowSubtitle,
  children,
  ctaLabel,
  ctaDisabled,
  ctaLoading,
  onCtaPress,
  secondaryAction,
  aboveCta,
}: WizardStepBlockCTAProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{
        flex: 1,
      }}
    >
      <WizardStepShell
        header={header}
        stepLabel={stepLabel}
        question={question}
        subtitle={subtitle}
        belowSubtitle={belowSubtitle}
      >
        {children}
      </WizardStepShell>
      <View
        style={{
          paddingHorizontal: 24,
          paddingBottom: Math.max(insets.bottom, 16),
          paddingTop: 8,
          backgroundColor: COLORS.background,
          gap: 8,
        }}
      >
        {aboveCta}
        <Pressable
          testID="wizard-cta"
          onPress={onCtaPress}
          disabled={ctaDisabled || ctaLoading}
          style={{
            backgroundColor: ctaDisabled ? COLORS.track : COLORS.primary,
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {ctaLoading ? (
            <ActivityIndicator color={COLORS.onPrimary} />
          ) : (
            <Text
              style={{
                color: COLORS.onPrimary,
                fontWeight: "700",
                fontSize: 17,
              }}
            >
              {ctaLabel}
            </Text>
          )}
        </Pressable>
        {secondaryAction && (
          <Pressable
            testID={secondaryAction.testID ?? "wizard-cta-secondary"}
            onPress={secondaryAction.onPress}
            style={{
              alignItems: "center",
              paddingTop: 4,
            }}
            hitSlop={8}
          >
            <Text
              style={{
                color: COLORS.textSecondary,
                fontSize: 13,
              }}
            >
              {secondaryAction.label}
            </Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
