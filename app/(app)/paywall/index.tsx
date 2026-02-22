import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Linking,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FeatureItem, PlanCard } from '../../../components/paywall';
import {
    SubscriptionErrorType,
    useSubscription,
} from '../../../context/subscription-context';

type PlanType = 'monthly' | 'yearly';

export default function PaywallScreen() {
    const { t } = useTranslation();
    const {
        isLoading,
        offerings,
        configError,
        packagesAvailable,
        trialAvailable,
        purchase,
        restore,
        parseError,
    } = useSubscription();

    const [selectedPlan, setSelectedPlan] = useState<PlanType>('yearly');
    const [isPurchasing, setIsPurchasing] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Find packages
    const monthlyPackage = offerings?.availablePackages.find(
        (pkg) => pkg.identifier === '$rc_monthly' || pkg.packageType === 'MONTHLY'
    );
    const yearlyPackage = offerings?.availablePackages.find(
        (pkg) => pkg.identifier === '$rc_annual' || pkg.packageType === 'ANNUAL'
    );

    const selectedPackage = selectedPlan === 'yearly' ? yearlyPackage : monthlyPackage;

    // Helper to map error types to i18n keys
    const getErrorMessage = (errorType: SubscriptionErrorType): string => {
        switch (errorType) {
            case 'network':
                return t('paywall.error.network');
            case 'store_problem':
                return t('paywall.error.storeProblem');
            case 'purchase_pending':
                return t('paywall.error.purchasePending');
            case 'purchase_invalid':
                return t('paywall.error.purchaseInvalid');
            case 'configuration':
                return t('paywall.error.configuration');
            case 'purchase_cancelled':
                // User cancelled, no message needed
                return '';
            default:
                return t('paywall.error.purchase');
        }
    };

    // Redirect to error screen if config error or no offerings/packages
    useEffect(() => {
        if (!isLoading && (configError || !offerings || !packagesAvailable)) {
            router.replace('/(app)/paywall/error');
        }
    }, [isLoading, configError, offerings, packagesAvailable]);

    const handlePurchase = async () => {
        if (!selectedPackage || isPurchasing) return;

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setIsPurchasing(true);
        setErrorMessage(null);

        try {
            const success = await purchase(selectedPackage);
            if (success) {
                router.replace('/(app)/paywall/success');
            }
        } catch (error) {
            const subscriptionError = parseError(error);
            const message = getErrorMessage(subscriptionError.type);
            if (message) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                setErrorMessage(message);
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
                router.replace('/(app)/paywall/success');
            } else {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                setErrorMessage(t('paywall.error.noPurchases'));
            }
        } catch (error) {
            const subscriptionError = parseError(error);
            const message = getErrorMessage(subscriptionError.type);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setErrorMessage(message || t('paywall.error.restore'));
        } finally {
            setIsRestoring(false);
        }
    };

    const openTerms = () => {
        Linking.openURL('https://absentkey.com/en/terms-of-service');
    };

    const openPrivacy = () => {
        Linking.openURL('https://absentkey.com/en/privacy-policy');
    };

    // Loading state
    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#1E3A5F" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView testID="paywall-screen" className="flex-1 bg-background" edges={['bottom']}>
            <ScrollView
                className="flex-1"
                contentContainerClassName="px-6 py-4"
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Icon */}
                <View className="items-center mb-6">
                    <View className="w-20 h-20 rounded-full bg-primary/10 items-center justify-center mb-4">
                        <Ionicons name="shield-checkmark" size={40} color="#1E3A5F" />
                    </View>
                    <Text className="text-2xl font-bold text-text text-center">
                        {t('paywall.title')}
                    </Text>
                </View>

                {/* Error Message */}
                {errorMessage && (
                    <View
                        testID="paywall-error-message"
                        className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6"
                    >
                        <View className="flex-row items-center">
                            <Ionicons name="alert-circle" size={20} color="#ef4444" />
                            <Text className="text-red-700 ml-2 flex-1">{errorMessage}</Text>
                            <Pressable onPress={() => setErrorMessage(null)}>
                                <Ionicons name="close" size={20} color="#ef4444" />
                            </Pressable>
                        </View>
                    </View>
                )}

                {/* Features */}
                <View className="mb-8">
                    <FeatureItem
                        icon="lock-closed"
                        text={t('paywall.features.createSecrets')}
                    />
                    <FeatureItem
                        icon="people"
                        text={t('paywall.features.shareContacts')}
                    />
                    <FeatureItem
                        icon="time"
                        text={t('paywall.features.emergencyAccess')}
                    />
                </View>

                {/* Plan Selection */}
                <View testID="paywall-plans" className="flex-row gap-3 mb-6">
                    <PlanCard
                        testID="plan-monthly"
                        title={t('paywall.monthly')}
                        price={monthlyPackage?.product.priceString}
                        period={t('paywall.perMonth')}
                        selected={selectedPlan === 'monthly'}
                        onSelect={() => setSelectedPlan('monthly')}
                    />
                    <PlanCard
                        testID="plan-yearly"
                        title={t('paywall.yearly')}
                        price={yearlyPackage?.product.priceString}
                        period={t('paywall.perYear')}
                        badge={t('paywall.save15')}
                        selected={selectedPlan === 'yearly'}
                        onSelect={() => setSelectedPlan('yearly')}
                    />
                </View>

                {/* CTA Button */}
                <Pressable
                    testID="paywall-subscribe-button"
                    onPress={handlePurchase}
                    disabled={isPurchasing || !selectedPackage}
                    className={`py-4 rounded-xl mb-3 ${
                        isPurchasing || !selectedPackage
                            ? 'bg-primary/50'
                            : 'bg-primary active:bg-primary/90'
                    }`}
                >
                    {isPurchasing ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text className="text-white text-center font-semibold text-lg">
                            {trialAvailable ? t('paywall.startTrial') : t('paywall.subscribe')}
                        </Text>
                    )}
                </Pressable>

                {/* Purchase Hint */}
                <Text className="text-text-secondary text-center text-sm mb-4">
                    {t('paywall.purchaseHint')}
                </Text>

                {/* Trial Info */}
                {trialAvailable && (
                    <Text className="text-text-secondary text-center text-sm mb-6">
                        {t('paywall.trialInfo')}
                    </Text>
                )}

                {/* Restore Purchases */}
                <Pressable
                    testID="paywall-restore-button"
                    onPress={handleRestore}
                    disabled={isRestoring}
                    className="py-3 mb-2"
                >
                    {isRestoring ? (
                        <ActivityIndicator color="#1E3A5F" />
                    ) : (
                        <Text className="text-primary text-center font-medium">
                            {t('paywall.restorePurchases')}
                        </Text>
                    )}
                </Pressable>

                {/* Restore Hint */}
                <Text className="text-text-secondary text-center text-xs mb-6">
                    {t('paywall.restoreHint')}
                </Text>

                {/* Legal Links */}
                <View className="flex-row justify-center gap-4 mb-4">
                    <Pressable onPress={openTerms}>
                        <Text className="text-primary text-sm underline">
                            {t('paywall.terms')}
                        </Text>
                    </Pressable>
                    <Pressable onPress={openPrivacy}>
                        <Text className="text-primary text-sm underline">
                            {t('paywall.privacy')}
                        </Text>
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
