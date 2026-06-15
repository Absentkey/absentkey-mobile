import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSubscription } from "../../../context/subscription-context";
export default function PaywallErrorScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { configError, offerings, packagesAvailable, refresh } =
    useSubscription();
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(app)/secrets");
    }
  };
  if (configError) {
    return (
      <View testID="paywall-config-error" className="flex-1">
        <ScreenHeader />
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons
            name="settings-outline"
            size={120}
            color={COLORS.illustration.warning}
            style={{
              marginBottom: 24,
            }}
          />

          <Text className="text-2xl font-bold text-text text-center mb-2">
            {t("paywall.error.configuration")}
          </Text>

          <Text className="text-text-secondary text-center mb-8">
            {configError}
          </Text>

          <Pressable
            className="bg-primary rounded-xl py-3 px-8"
            onPress={handleGoBack}
          >
            <Text className="text-white font-semibold text-lg">
              {t("common.goBack")}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (!offerings) {
    return (
      <View testID="paywall-error" className="flex-1">
        <ScreenHeader />
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons
            name="cloud-offline"
            size={120}
            color={COLORS.illustration.destructive}
            style={{
              marginBottom: 24,
            }}
          />

          <Text className="text-2xl font-bold text-text text-center mb-2">
            {t("paywall.error.loadFailed")}
          </Text>

          <Text className="text-text-secondary text-center mb-8">
            {t("paywall.error.loadFailedMessage")}
          </Text>

          <Pressable
            className="bg-primary rounded-xl py-3 px-8"
            onPress={refresh}
          >
            <Text className="text-white font-semibold text-lg">
              {t("paywall.retry")}
            </Text>
          </Pressable>

          <Pressable className="mt-4 py-2" onPress={handleGoBack}>
            <Text className="text-primary font-medium">
              {t("common.goBack")}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (!packagesAvailable) {
    return (
      <View testID="paywall-no-packages" className="flex-1">
        <ScreenHeader />
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons
            name="cube-outline"
            size={120}
            color={COLORS.illustration.warning}
            style={{
              marginBottom: 24,
            }}
          />

          <Text className="text-2xl font-bold text-text text-center mb-2">
            {t("paywall.error.noPackages")}
          </Text>

          <Text className="text-text-secondary text-center mb-8">
            {t("paywall.error.noPackagesMessage")}
          </Text>

          <Pressable
            className="bg-primary rounded-xl py-3 px-8"
            onPress={refresh}
          >
            <Text className="text-white font-semibold text-lg">
              {t("paywall.retry")}
            </Text>
          </Pressable>

          <Pressable className="mt-4 py-2" onPress={handleGoBack}>
            <Text className="text-primary font-medium">
              {t("common.goBack")}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }
  return null;
}
