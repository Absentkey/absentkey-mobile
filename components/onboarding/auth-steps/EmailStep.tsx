import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { sanitize, validate } from "@/lib/validation";
import { Ionicons } from "@expo/vector-icons";
import * as AppleAuthentication from "expo-apple-authentication";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
export type EmailStepProps = {
  email: string;
  onChangeEmail: (v: string) => void;
  error: string;
  isLoading: boolean;
  appleAvailable: boolean;
  onSubmit: () => void;
  onSocial: (provider: "google" | "apple") => void;
};
export default function EmailStep({
  email,
  onChangeEmail,
  error,
  isLoading,
  appleAvailable,
  onSubmit,
  onSocial,
}: EmailStepProps) {
  const { t } = useTranslation();
  const trimmed = sanitize.email(email);
  return (
    <WizardStep
      question={t("onboarding.emailQuestion")}
      subtitle={t("onboarding.emailSubtitle")}
      ctaLabel={t("onboarding.ctaContinue")}
      ctaDisabled={!validate.email(trimmed)}
      ctaLoading={isLoading}
      onCtaPress={onSubmit}
    >
      <ErrorBanner error={error} />
      <ConversationalInput
        testID="email-input"
        value={email}
        onChangeText={onChangeEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoFocus
      />
      <View
        style={{
          marginTop: 32,
        }}
      >
        <View
          className="flex-row items-center"
          style={{
            marginBottom: 16,
          }}
        >
          <View className="flex-1 h-px bg-border" />
          <Text className="mx-4 text-text-secondary text-sm">
            {t("onboarding.orDivider")}
          </Text>
          <View className="flex-1 h-px bg-border" />
        </View>
        {appleAvailable && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={
              AppleAuthentication.AppleAuthenticationButtonType.CONTINUE
            }
            buttonStyle={
              AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={12}
            style={{
              height: 52,
              marginBottom: 12,
            }}
            onPress={() => onSocial("apple")}
          />
        )}
        <Pressable
          testID="google-sign-in-button"
          className="border-2 border-border py-3.5 rounded-xl flex-row items-center justify-center"
          onPress={() => onSocial("google")}
          disabled={isLoading}
        >
          <Ionicons
            name="logo-google"
            size={20}
            color="#4285F4"
            style={{
              marginRight: 12,
            }}
          />
          <Text className="text-text text-base font-semibold">
            {t("auth.continueWithGoogle")}
          </Text>
        </Pressable>
      </View>
    </WizardStep>
  );
}
