import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { pickNameHelper } from "@/lib/name-helper";
import { Ionicons } from "@expo/vector-icons";
import { openBrowserAsync } from "expo-web-browser";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
export type NameStepProps = {
  name: string;
  onChangeName: (v: string) => void;
  agreedToTerms: boolean;
  onToggleTerms: () => void;
  error: string;
  isLoading: boolean;
  onSubmit: () => void;
};
export default function NameStep({
  name,
  onChangeName,
  agreedToTerms,
  onToggleTerms,
  error,
  isLoading,
  onSubmit,
}: NameStepProps) {
  const { t } = useTranslation();
  const valid =
    name.trim().length >= 1 && name.trim().length <= 50 && agreedToTerms;
  const helperState = pickNameHelper(name);
  const helper =
    helperState === "empty"
      ? t("onboarding.nameHelper")
      : helperState === "single"
        ? t("onboarding.nameNudgeAddLast")
        : undefined;
  return (
    <WizardStep
      question={t("onboarding.nameQuestion")}
      subtitle={t("onboarding.nameSubtitle")}
      ctaLabel={t("onboarding.ctaSendCode")}
      ctaDisabled={!valid}
      ctaLoading={isLoading}
      onCtaPress={onSubmit}
    >
      <ErrorBanner error={error} />
      <ConversationalInput
        testID="name-input"
        value={name}
        onChangeText={onChangeName}
        placeholder={t("onboarding.namePlaceholder")}
        maxLength={50}
        autoFocus
        helper={helper}
      />
      <Pressable
        testID="terms-checkbox"
        className="flex-row items-start gap-3"
        style={{
          marginTop: 28,
        }}
        onPress={onToggleTerms}
      >
        <View
          className={`w-6 h-6 rounded border-2 items-center justify-center ${agreedToTerms ? "bg-primary border-primary" : "border-border"}`}
        >
          {agreedToTerms && (
            <Ionicons name="checkmark" size={16} color={COLORS.onPrimary} />
          )}
        </View>
        <Text className="flex-1 text-sm text-text-secondary leading-5">
          {t("auth.termsPrefix")}
          <Text
            className="text-primary"
            onPress={() =>
              openBrowserAsync("https://absentkey.com/en/terms-of-service")
            }
          >
            {t("auth.termsOfService")}
          </Text>
          {t("auth.termsComma")}
          <Text
            className="text-primary"
            onPress={() =>
              openBrowserAsync("https://absentkey.com/en/privacy-policy")
            }
          >
            {t("auth.privacyPolicy")}
          </Text>
          {t("auth.termsAnd")}
          <Text
            className="text-primary"
            onPress={() =>
              openBrowserAsync("https://absentkey.com/en/cookie-policy")
            }
          >
            {t("auth.cookiePolicy")}
          </Text>
          {t("auth.termsSuffix")}
        </Text>
      </Pressable>
    </WizardStep>
  );
}
