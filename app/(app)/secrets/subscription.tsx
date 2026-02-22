import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSubscription } from '../../../context/subscription-context';

export default function SubscriptionScreen() {
    const { t } = useTranslation();
    const { status, plan, expiresAt } = useSubscription();

    const handleManageSubscription = () => {
        // Open platform-specific subscription management
        if (Platform.OS === 'ios') {
            Linking.openURL('https://apps.apple.com/account/subscriptions');
        } else {
            Linking.openURL('https://play.google.com/store/account/subscriptions');
        }
    };

    const handleUpgrade = () => {
        router.push('/(app)/paywall' as Href);
    };

    const formatDate = (date: Date | null) => {
        if (!date) return '-';
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const planLabel = plan === 'yearly'
        ? t('subscription.yearly')
        : t('subscription.monthly');

    const isActive = status === 'active' || status === 'trial' || status === 'grace_period';

    return (
        <>
            <Stack.Screen
                options={{
                    title: t('settings.accountSection.subscription'),
                    headerBackTitle: t('common.back'),
                }}
            />
            <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
                <ScrollView
                    className="flex-1 px-4"
                    contentContainerStyle={{ paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Status Card */}
                    <View className="bg-white rounded-2xl p-5 mt-4 mb-6 border border-gray-100">
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-lg font-semibold text-text">
                                {t('subscription.currentPlan')}
                            </Text>
                            <StatusBadge status={status} />
                        </View>

                        {isActive ? (
                            <>
                                <DetailRow
                                    label={t('subscription.plan')}
                                    value={planLabel}
                                />
                                <DetailRow
                                    label={status === 'trial'
                                        ? t('subscription.trialEnds')
                                        : t('subscription.renewsOn')}
                                    value={formatDate(expiresAt)}
                                />
                                {status === 'grace_period' && (
                                    <View className="bg-yellow-50 rounded-xl p-4 mt-4 border border-yellow-100">
                                        <View className="flex-row items-start">
                                            <Ionicons name="warning" size={20} color="#a16207" />
                                            <Text className="text-yellow-700 text-sm ml-2 flex-1">
                                                {t('subscription.gracePeriodWarning')}
                                            </Text>
                                        </View>
                                    </View>
                                )}
                            </>
                        ) : (
                            <View className="py-2">
                                <Text className="text-text-secondary">
                                    {status === 'expired'
                                        ? t('subscription.expiredMessage')
                                        : t('subscription.freeMessage')}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Actions */}
                    {isActive ? (
                        <View className="gap-3">
                            <Pressable
                                testID="manage-subscription-button"
                                onPress={handleManageSubscription}
                                className="bg-white rounded-2xl p-4 flex-row items-center justify-between border border-gray-100 active:bg-gray-50"
                            >
                                <View className="flex-row items-center gap-3 flex-1">
                                    <View className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                                        <Ionicons name="settings-outline" size={20} color="#1E3A5F" />
                                    </View>
                                    <View className="flex-1">
                                        <Text className="text-text font-medium">
                                            {t('subscription.manageSubscription')}
                                        </Text>
                                        <Text className="text-text-secondary text-sm">
                                            {t('subscription.manageDescription')}
                                        </Text>
                                    </View>
                                </View>
                                <Ionicons name="open-outline" size={18} color="#9ca3af" />
                            </Pressable>

                            {status === 'trial' && (
                                <Pressable
                                    testID="upgrade-now-button"
                                    onPress={handleUpgrade}
                                    className="bg-primary rounded-2xl p-4 items-center active:opacity-90"
                                >
                                    <Text className="text-white font-semibold text-base">
                                        {t('subscription.upgradeNow')}
                                    </Text>
                                </Pressable>
                            )}
                        </View>
                    ) : (
                        <Pressable
                            testID="get-pro-button"
                            onPress={handleUpgrade}
                            className="bg-primary rounded-2xl p-4 items-center active:opacity-90"
                        >
                            <Text className="text-white font-semibold text-base">
                                {status === 'expired'
                                    ? t('subscription.resubscribe')
                                    : t('subscription.getPro')}
                            </Text>
                        </Pressable>
                    )}

                    {/* Info */}
                    <View className="mt-8 px-2">
                        <Text className="text-text-secondary text-sm text-center leading-5">
                            {t('subscription.subscriptionInfo')}
                        </Text>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
}

function StatusBadge({ status }: { status: string }) {
    const { t } = useTranslation();

    const config: Record<string, { label: string; bgColor: string; textColor: string }> = {
        active: { label: t('subscription.active'), bgColor: 'bg-green-500', textColor: 'text-white' },
        trial: { label: t('subscription.trial'), bgColor: 'bg-blue-500', textColor: 'text-white' },
        grace_period: { label: t('subscription.gracePeriod'), bgColor: 'bg-yellow-500', textColor: 'text-white' },
        expired: { label: t('subscription.expired'), bgColor: 'bg-red-500', textColor: 'text-white' },
        free: { label: t('subscription.free'), bgColor: 'bg-gray-400', textColor: 'text-white' },
    };

    const { label, bgColor, textColor } = config[status] || config.free;

    return (
        <View className={`px-3 py-1 rounded-full ${bgColor}`}>
            <Text className={`text-sm font-medium ${textColor}`}>{label}</Text>
        </View>
    );
}

function DetailRow({ label, value }: { label: string; value: string }) {
    return (
        <View className="flex-row justify-between py-3 border-b border-gray-100">
            <Text className="text-text-secondary">{label}</Text>
            <Text className="text-text font-medium">{value}</Text>
        </View>
    );
}
