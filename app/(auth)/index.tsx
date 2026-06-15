import { BrandMark } from "@/components/ui/BrandMark";
import { useAuth } from "@/context";
import { Redirect, router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function WelcomeScreen() {
  const { t } = useTranslation();
  const {
    hasSession,
    hasLocalVault,
    isAuthenticated,
    localVaultUnlocked,
    pendingVerificationEmail,
    pendingLoginEmail,
  } = useAuth();
  const posthog = usePostHog();
  const insets = useSafeAreaInsets();
  if (pendingVerificationEmail) return <Redirect href="/(auth)/register" />;
  if (pendingLoginEmail) return <Redirect href="/(auth)/login" />;
  const vaultExists = hasSession || hasLocalVault;
  if (vaultExists && !isAuthenticated && !localVaultUnlocked) {
    return <Redirect href="/(auth)/welcome-back" />;
  }
  function handleCreateVault() {
    posthog.capture("welcome_create_vault_tapped");
    router.push("/(auth)/create-vault");
  }
  function handleLogin() {
    posthog.capture("welcome_login_tapped");
    router.push("/(auth)/login");
  }
  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: insets.top + 8,
        paddingBottom: Math.max(insets.bottom, 16) + 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View className="items-center">
        <BrandMark />
      </View>

      <View
        className="flex-1 justify-center"
        style={{
          paddingVertical: 24,
        }}
      >
        <Text
          className="text-text font-sans-bold"
          style={{
            fontSize: 32,
            lineHeight: 38,
            letterSpacing: -0.8,
          }}
        >
          {t("welcome.headline")}
        </Text>
        <Text
          className="text-text-secondary font-sans"
          style={{
            fontSize: 17,
            lineHeight: 25,
            marginTop: 12,
          }}
        >
          {t("welcome.supporting")}
        </Text>

        {}
        <Pressable
          testID="welcome-create-vault"
          accessibilityRole="button"
          className="bg-primary rounded-lg flex-row items-center justify-center"
          style={{
            height: 56,
            marginTop: 40,
          }}
          onPress={handleCreateVault}
        >
          <Text className="text-white text-[17px] font-sans-bold">
            {t("welcome.createVault")}
          </Text>
        </Pressable>

        {}
        <Pressable
          testID="welcome-login"
          accessibilityRole="button"
          className="self-center"
          style={{
            marginTop: 20,
            paddingVertical: 8,
            paddingHorizontal: 8,
          }}
          hitSlop={8}
          onPress={handleLogin}
        >
          <Text
            className="text-text-secondary font-sans"
            style={{
              fontSize: 15,
              lineHeight: 22,
            }}
          >
            {t("welcome.loginPrompt")}{" "}
            <Text className="text-primary font-sans-bold">
              {t("welcome.loginCta")}
            </Text>
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
