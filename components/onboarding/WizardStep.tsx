import { COLORS } from "@/constants/theme-colors";
import { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { WizardStepShell } from "./WizardStepShell";
export type WizardStepProps = {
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
};
export function WizardStep({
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
}: WizardStepProps) {
  return (
    <View className="flex-1">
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
        className="absolute bottom-0 right-0"
        style={{
          paddingRight: 24,
          paddingBottom: 32,
        }}
      >
        <Pressable
          testID="wizard-cta"
          onPress={onCtaPress}
          disabled={ctaDisabled || ctaLoading}
          style={{
            backgroundColor: ctaDisabled ? COLORS.track : COLORS.primary,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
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
      </View>
    </View>
  );
}
