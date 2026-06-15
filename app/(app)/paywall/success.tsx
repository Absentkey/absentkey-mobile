import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
export default function PaywallSuccessScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const handleContinue = () => {
    router.replace("/(app)/secrets");
  };
  return (
    <SafeAreaView
      testID="paywall-success"
      className="flex-1  items-center justify-center px-6"
    >
      <View className="items-center">
        <Ionicons
          name="checkmark-circle"
          size={120}
          color={COLORS.illustration.success}
          style={{
            marginBottom: 24,
          }}
        />

        <Text className="text-2xl font-bold text-text text-center mb-2">
          {t("paywall.success.title")}
        </Text>

        <Text className="text-base text-text-secondary text-center mb-8">
          {t("paywall.success.message")}
        </Text>

        <Pressable
          testID="paywall-success-continue"
          onPress={handleContinue}
          accessibilityRole="button"
          accessibilityLabel={t("paywall.success.continue")}
          className="bg-primary px-8 py-4 rounded-xl w-full"
        >
          <Text className="text-white text-center font-semibold text-base">
            {t("paywall.success.continue")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
