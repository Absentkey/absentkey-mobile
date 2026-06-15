import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useAuth } from "../../context/auth-context";
import { useSubscription } from "../../context/subscription-context";
import { useSubscriptionStatus } from "../../hooks/useSubscriptionStatus";
export function AccountSection() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { status, plan, expiresAt } = useSubscription();
  const subscriptionStatus = useSubscriptionStatus();
  const handleSubscriptionPress = () => {
    if (
      status === "active" ||
      status === "grace_period" ||
      status === "trial"
    ) {
      router.push("/(app)/secrets/subscription" as Href);
    } else {
      router.push("/(app)/paywall" as Href);
    }
  };
  const handleDeleteAccount = () => {
    router.push("/(app)/secrets/delete-account" as Href);
  };
  if (!user) {
    return (
      <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
        <View className="px-5 py-4 border-b border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="person-circle" size={20} color={COLORS.primary} />
            <Text className="text-text font-semibold ml-2">
              {t("settings.accountSection.title")}
            </Text>
          </View>
        </View>

        <Pressable
          testID="create-account-row"
          onPress={() => router.push("/(app)/upgrade?entry=final_page" as Href)}
          className="px-5 py-4 flex-row items-center justify-between active:bg-gray-50"
        >
          <View className="flex-1 mr-3">
            <Text className="text-text font-medium">
              {t("settings.accountSection.createAccount")}
            </Text>
            <Text className="text-text-secondary text-sm mt-0.5">
              {t("settings.accountSection.createAccountDescription")}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
        </Pressable>
      </View>
    );
  }
  return (
    <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
      {}
      <View className="px-5 py-4 border-b border-gray-100">
        <View className="flex-row items-center">
          <Ionicons name="person-circle" size={20} color={COLORS.primary} />
          <Text className="text-text font-semibold ml-2">
            {t("settings.accountSection.title")}
          </Text>
        </View>
      </View>

      {}
      <Pressable
        testID="subscription-row"
        onPress={handleSubscriptionPress}
        className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50 active:bg-gray-50"
      >
        <View className="flex-1 mr-3">
          <Text className="text-text font-medium">
            {t("settings.accountSection.subscription")}
          </Text>
          <Text className="text-text-secondary text-sm mt-0.5">
            {subscriptionStatus.description}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <SubscriptionBadge
            status={status}
            plan={plan}
            expiresAt={expiresAt}
          />
          <Text className="text-primary font-medium text-sm">
            {subscriptionStatus.actionLabel}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
        </View>
      </Pressable>

      {}
      {user?.name && (
        <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
          <View className="flex-1 mr-3">
            <Text className="text-text font-medium">
              {t("settings.accountSection.name")}
            </Text>
            <Text className="text-text-secondary text-sm mt-0.5">
              {user.name}
            </Text>
          </View>
        </View>
      )}

      {}
      <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
        <View className="flex-1 mr-3">
          <Text className="text-text font-medium">
            {t("settings.accountSection.email")}
          </Text>
          <Text className="text-text-secondary text-sm mt-0.5">
            {user?.email}
          </Text>
        </View>
      </View>

      {}
      <Pressable
        testID="delete-account-row"
        onPress={handleDeleteAccount}
        className="px-5 py-4 flex-row items-center justify-between active:bg-red-50"
      >
        <Text className="text-red-600 font-medium">
          {t("settings.accountSection.deleteAccount")}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.destructive} />
      </Pressable>
    </View>
  );
}
function SubscriptionBadge({
  status,
  plan,
  expiresAt,
}: {
  status: string;
  plan: "monthly" | "yearly" | null;
  expiresAt: Date | null;
}) {
  const { t } = useTranslation();
  const getBadgeConfig = () => {
    switch (status) {
      case "active":
        return {
          text: "Pro",
          icon: "checkmark-circle" as const,
          bgColor: "bg-green-100",
          textColor: "text-green-700",
          iconColor: COLORS.success,
        };
      case "trial": {
        const daysLeft = expiresAt
          ? Math.ceil(
              (expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
            )
          : 7;
        return {
          text: t("settings.accountSection.trialDays", {
            days: daysLeft,
          }),
          icon: "time" as const,
          bgColor: "bg-blue-100",
          textColor: "text-blue-700",
          iconColor: COLORS.primary,
        };
      }
      case "grace_period":
        return {
          text: t("settings.accountSection.paymentIssue"),
          icon: "warning" as const,
          bgColor: "bg-yellow-100",
          textColor: "text-yellow-700",
          iconColor: COLORS.warning,
        };
      case "expired":
        return {
          text: t("settings.accountSection.expired"),
          icon: "close-circle" as const,
          bgColor: "bg-red-100",
          textColor: "text-red-700",
          iconColor: COLORS.destructive,
        };
      default:
        return {
          text: t("settings.accountSection.free"),
          icon: null,
          bgColor: "bg-gray-100",
          textColor: "text-gray-600",
          iconColor: null,
        };
    }
  };
  const config = getBadgeConfig();
  return (
    <View
      className={`flex-row items-center gap-1 px-2 py-1 rounded-full ${config.bgColor}`}
    >
      {config.icon && (
        <Ionicons name={config.icon} size={12} color={config.iconColor!} />
      )}
      <Text className={`text-xs font-medium ${config.textColor}`}>
        {config.text}
      </Text>
    </View>
  );
}
