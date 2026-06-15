import { OtpInput } from "@/components/OtpInput";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
export type OtpStepProps = {
  email: string;
  otp: string;
  onChangeOtp: (next: string) => void;
  error: string;
  isLoading: boolean;
  onSubmit: () => void;
  onResend: () => void;
  onNotYou: () => void;
};
export default function OtpStep({
  email,
  otp,
  onChangeOtp,
  error,
  isLoading,
  onSubmit,
  onResend,
  onNotYou,
}: OtpStepProps) {
  const { t } = useTranslation();
  const otpArray = Array.from(
    {
      length: 6,
    },
    (_, i) => otp[i] ?? "",
  );
  return (
    <WizardStep
      question={t("onboarding.otpQuestion")}
      subtitle={t("onboarding.otpSubtitle", {
        email,
      })}
      ctaLabel={t("onboarding.ctaVerify")}
      ctaDisabled={otp.length !== 6}
      ctaLoading={isLoading}
      onCtaPress={onSubmit}
    >
      <ErrorBanner error={error} />
      <OtpInput
        testID="otp-input"
        value={otpArray}
        onChange={(arr) => onChangeOtp(arr.join(""))}
        length={6}
        autoFocus
      />
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 24,
        }}
      >
        <Pressable onPress={onResend} hitSlop={8}>
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 13,
              fontWeight: "500",
            }}
          >
            {t("onboarding.otpResend")}
          </Text>
        </Pressable>
        <Pressable onPress={onNotYou} hitSlop={8} testID="otp-not-you">
          <Text
            style={{
              color: COLORS.primary,
              fontSize: 13,
              fontWeight: "500",
            }}
          >
            {t("onboarding.otpNotYou")}
          </Text>
        </Pressable>
      </View>
    </WizardStep>
  );
}
