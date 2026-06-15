import { PasswordField } from "@/components/onboarding/PasswordField";
import { PasswordStrengthMeter } from "@/components/onboarding/PasswordStrengthMeter";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { validate } from "@/lib/validation";
import { router } from "expo-router";
import { Pressable, Text } from "react-native";
import { useTranslation } from "react-i18next";
export type PasswordStepProps = {
  mode: "login" | "register";
  password: string;
  onChangePassword: (v: string) => void;
  showPassword: boolean;
  onToggleShow: () => void;
  error: string;
  isLoading: boolean;
  onCtaPress: () => void;
};
export default function PasswordStep({
  mode,
  password,
  onChangePassword,
  showPassword,
  onToggleShow,
  error,
  isLoading,
  onCtaPress,
}: PasswordStepProps) {
  const { t } = useTranslation();
  if (mode === "login") {
    return (
      <WizardStep
        question={t("onboarding.passwordLoginQuestion")}
        subtitle={t("onboarding.passwordLoginSubtitle")}
        ctaLabel={t("onboarding.ctaSignIn")}
        ctaDisabled={password.length === 0}
        ctaLoading={isLoading}
        onCtaPress={onCtaPress}
      >
        <ErrorBanner error={error} />
        <PasswordField
          value={password}
          onChangeText={onChangePassword}
          showPassword={showPassword}
          onToggleShow={onToggleShow}
          autoComplete="password"
          startAdornment={
            <Pressable onPress={() => router.push("/(auth)/forgot-password")}>
              <Text
                style={{
                  color: COLORS.primary,
                  fontSize: 13,
                  fontWeight: "500",
                }}
              >
                {t("auth.forgotPassword")}
              </Text>
            </Pressable>
          }
        />
      </WizardStep>
    );
  }
  const passwordValid = !validate.password(password);
  return (
    <WizardStep
      question={t("onboarding.passwordRegisterQuestion")}
      subtitle={t("onboarding.passwordRegisterSubtitle")}
      ctaLabel={t("onboarding.ctaContinue")}
      ctaDisabled={!passwordValid}
      ctaLoading={isLoading}
      onCtaPress={onCtaPress}
    >
      <ErrorBanner error={error} />
      <PasswordField
        value={password}
        onChangeText={onChangePassword}
        showPassword={showPassword}
        onToggleShow={onToggleShow}
        autoComplete="password-new"
        inputStyle={{
          borderBottomWidth: 0,
        }}
        belowInput={<PasswordStrengthMeter password={password} />}
      />
    </WizardStep>
  );
}
