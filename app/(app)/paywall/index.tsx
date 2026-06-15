import { CloseButton, ScreenHeader } from "@/components/ui/ScreenHeader";
import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FeatureItem, PlanCard } from "../../../components/paywall";
import {
  SubscriptionErrorType,
  useSubscription,
} from "../../../context/subscription-context";
type PlanType = "monthly" | "yearly";
export default function PaywallScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const {
    offerings,
    configError,
    packagesAvailable,
    trialAvailable,
    purchase,
    restore,
    parseError,
  } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<PlanType>("yearly");
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const monthlyPackage = offerings?.availablePackages.find(
    (pkg) => pkg.identifier === "$rc_monthly" || pkg.packageType === "MONTHLY",
  );
  const yearlyPackage = offerings?.availablePackages.find(
    (pkg) => pkg.identifier === "$rc_annual" || pkg.packageType === "ANNUAL",
  );
  const selectedPackage =
    selectedPlan === "yearly" ? yearlyPackage : monthlyPackage;
  const pricePeriod =
    selectedPlan === "yearly" ? t("paywall.perYear") : t("paywall.perMonth");
  const priceLineText = selectedPackage
    ? t(
        trialAvailable ? "paywall.priceLineTrial" : "paywall.priceLineNoTrial",
        {
          price: selectedPackage.product.priceString,
          period: pricePeriod,
        },
      )
    : "";
  const getErrorMessage = (errorType: SubscriptionErrorType): string => {
    if (errorType === "PURCHASE_CANCELLED_ERROR") return "";
    if (errorType === "PAYMENT_PENDING_ERROR")
      return t("paywall.error.purchasePending");
    if (
      [
        "NETWORK_ERROR",
        "OFFLINE_CONNECTION_ERROR",
        "API_ENDPOINT_BLOCKED",
        "PRODUCT_REQUEST_TIMED_OUT_ERROR",
      ].includes(errorType)
    )
      return t("paywall.error.network");
    if (
      [
        "STORE_PROBLEM_ERROR",
        "PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR",
        "INVALID_RECEIPT_ERROR",
        "MISSING_RECEIPT_FILE_ERROR",
        "UNEXPECTED_BACKEND_RESPONSE_ERROR",
        "UNKNOWN_BACKEND_ERROR",
        "UNSUPPORTED_ERROR",
      ].includes(errorType)
    )
      return t("paywall.error.storeProblem");
    if (
      [
        "PURCHASE_NOT_ALLOWED_ERROR",
        "PURCHASE_INVALID_ERROR",
        "PRODUCT_ALREADY_PURCHASED_ERROR",
        "RECEIPT_ALREADY_IN_USE_ERROR",
        "RECEIPT_IN_USE_BY_OTHER_SUBSCRIBER_ERROR",
        "INELIGIBLE_ERROR",
      ].includes(errorType)
    )
      return t("paywall.error.purchaseInvalid");
    if (
      [
        "CONFIGURATION_ERROR",
        "INVALID_CREDENTIALS_ERROR",
        "INVALID_APP_USER_ID_ERROR",
        "INSUFFICIENT_PERMISSIONS_ERROR",
        "INVALID_APPLE_SUBSCRIPTION_KEY_ERROR",
      ].includes(errorType)
    )
      return t("paywall.error.configuration");
    return t("paywall.error.purchase");
  };
  useEffect(() => {
    if (configError) {
      router.replace("/(app)/paywall/error");
    }
  }, [configError]);
  const handlePurchase = async () => {
    if (!selectedPackage || isPurchasing) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    posthog.capture("paywall_cta_tapped", {
      plan: selectedPlan,
      action: trialAvailable ? "trial" : "purchase",
    });
    setIsPurchasing(true);
    setErrorMessage(null);
    try {
      const success = await purchase(selectedPackage);
      if (success) {
        posthog.capture("paywall_purchase_succeeded", {
          plan: selectedPlan,
          action: trialAvailable ? "trial" : "purchase",
        });
        router.replace("/(app)/paywall/success");
      }
    } catch (error) {
      const subscriptionError = parseError(error);
      if (subscriptionError.type === "PURCHASE_CANCELLED_ERROR") {
        posthog.capture("paywall_purchase_cancelled", {
          plan: selectedPlan,
        });
      } else {
        posthog.capture("paywall_purchase_failed", {
          plan: selectedPlan,
          error_type: subscriptionError.type,
        });
        const message = getErrorMessage(subscriptionError.type);
        if (message) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setErrorMessage(message);
        }
      }
    } finally {
      setIsPurchasing(false);
    }
  };
  const handleRestore = async () => {
    if (isRestoring) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRestoring(true);
    setErrorMessage(null);
    try {
      const success = await restore();
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        posthog.capture("paywall_restore_succeeded");
        router.replace("/(app)/paywall/success");
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        posthog.capture("paywall_restore_no_purchases");
        setErrorMessage(t("paywall.error.noPurchases"));
      }
    } catch (error) {
      const subscriptionError = parseError(error);
      posthog.capture("paywall_restore_failed", {
        error_type: subscriptionError.type,
      });
      const message = getErrorMessage(subscriptionError.type);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMessage(message || t("paywall.error.restore"));
    } finally {
      setIsRestoring(false);
    }
  };
  const openTerms = () => {
    Linking.openURL("https://absentkey.com/en/terms-of-service");
  };
  const openPrivacy = () => {
    Linking.openURL("https://absentkey.com/en/privacy-policy");
  };
  const closeButton = (
    <CloseButton
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/(app)/secrets");
        }
      }}
    />
  );
  if (!offerings || !packagesAvailable) {
    return (
      <SafeAreaView className="flex-1 " edges={["bottom"]}>
        <ScreenHeader left={closeButton} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView
      testID="paywall-screen"
      className="flex-1 "
      edges={["bottom"]}
    >
      <ScreenHeader left={closeButton} />
      {}
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pt-4 pb-2"
        showsVerticalScrollIndicator={false}
      >
        {}
        <View className="items-center mb-6">
          <Image
            source={require("../../../assets/images/splash-icon.png")}
            className="w-[180px] h-[180px] mb-2"
            resizeMode="contain"
          />
          <Text className="text-4xl font-bold text-text text-center">
            {t(trialAvailable ? "paywall.titleTrial" : "paywall.titleNoTrial")}
          </Text>
          {!trialAvailable && (
            <Text className="text-text-secondary text-sm text-center mt-1">
              {t("paywall.subtitleNoTrial")}
            </Text>
          )}
        </View>

        {}
        {errorMessage && (
          <View
            testID="paywall-error-message"
            className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6"
          >
            <View className="flex-row items-center">
              <Ionicons
                name="alert-circle"
                size={20}
                color={COLORS.destructive}
              />
              <Text className="text-red-700 ml-2 flex-1">{errorMessage}</Text>
              <Pressable onPress={() => setErrorMessage(null)}>
                <Ionicons name="close" size={20} color={COLORS.destructive} />
              </Pressable>
            </View>
          </View>
        )}

        {}
        <View className="w-[322px] self-center mb-6">
          <FeatureItem
            icon="lock-closed"
            text={t("paywall.features.createSecrets")}
          />
          <FeatureItem
            icon="people"
            text={t("paywall.features.shareContacts")}
          />
          <FeatureItem
            icon="time"
            text={t("paywall.features.emergencyAccess")}
          />
        </View>

        {}
        <View testID="paywall-plans" className="flex-row gap-3 justify-center">
          <PlanCard
            testID="plan-monthly"
            title={t("paywall.monthly")}
            price={monthlyPackage?.product.priceString}
            period={t("paywall.perMonth")}
            selected={selectedPlan === "monthly"}
            onSelect={() => setSelectedPlan("monthly")}
          />
          <PlanCard
            testID="plan-yearly"
            title={t("paywall.yearly")}
            price={yearlyPackage?.product.priceString}
            period={t("paywall.perYear")}
            badge={t("paywall.save15")}
            selected={selectedPlan === "yearly"}
            onSelect={() => setSelectedPlan("yearly")}
          />
        </View>
      </ScrollView>

      {}
      <View className="px-6 pt-3 pb-4 border-t border-border">
        {}
        <View className="flex-row justify-center gap-3 mb-3">
          {trialAvailable ? (
            <>
              <View className="flex-row items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1">
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={COLORS.success}
                />
                <Text className="text-green-800 text-sm font-medium">
                  {t("paywall.noPaymentToday")}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5 bg-green-50 border border-green-200 rounded-full px-3 py-1">
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={COLORS.success}
                />
                <Text className="text-green-800 text-sm font-medium">
                  {t("paywall.cancelAnytime")}
                </Text>
              </View>
            </>
          ) : (
            <>
              <View className="flex-row items-center gap-1.5 bg-primary/5 border border-primary/15 rounded-full px-3 py-1">
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={COLORS.primary}
                />
                <Text className="text-primary text-sm font-medium">
                  {t("paywall.cancelAnytime")}
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5 bg-primary/5 border border-primary/15 rounded-full px-3 py-1">
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={COLORS.primary}
                />
                <Text className="text-primary text-sm font-medium">
                  {t("paywall.lessThanCoffee")}
                </Text>
              </View>
            </>
          )}
        </View>

        {}
        <Pressable
          testID="paywall-subscribe-button"
          onPress={handlePurchase}
          disabled={isPurchasing || !selectedPackage}
          className={`py-4 rounded-xl mb-2 ${isPurchasing || !selectedPackage ? "bg-primary/50" : "bg-primary active:bg-primary/90"}`}
        >
          {isPurchasing ? (
            <ActivityIndicator color={COLORS.onPrimary} />
          ) : (
            <Text className="text-white text-center font-semibold text-lg">
              {trialAvailable
                ? t("paywall.startTrial")
                : t("paywall.subscribe")}
            </Text>
          )}
        </Pressable>

        {}
        {priceLineText ? (
          <Text className="text-text-secondary text-center text-xs mb-3">
            {priceLineText}
          </Text>
        ) : null}

        {}
        <Pressable
          testID="paywall-restore-button"
          onPress={handleRestore}
          disabled={isRestoring}
          className="py-2 mb-1"
        >
          {isRestoring ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <Text className="text-primary text-center font-medium text-sm">
              {t("paywall.restorePurchases")}
            </Text>
          )}
        </Pressable>

        {}
        <View className="flex-row justify-center gap-4">
          <Pressable onPress={openTerms}>
            <Text className="text-primary text-xs underline">
              {t("paywall.terms")}
            </Text>
          </Pressable>
          <Pressable onPress={openPrivacy}>
            <Text className="text-primary text-xs underline">
              {t("paywall.privacy")}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
