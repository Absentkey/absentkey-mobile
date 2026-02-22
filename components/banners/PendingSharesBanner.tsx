import { useSecrets } from '@/context';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

export function PendingSharesBanner() {
    const { t } = useTranslation();
    const { pendingSharesCount } = useSecrets();

    if (pendingSharesCount <= 0) return null;

    return (
        <Pressable
            testID="pending-shares-banner"
            className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-4 flex-row items-center"
            onPress={() => router.push('/(app)/secrets/pending-shares' as Href)}
        >
            <View className="bg-purple-100 rounded-full p-2 mr-3">
                <Ionicons name="mail-unread" size={20} color="#8B5CF6" />
            </View>
            <View className="flex-1">
                <Text className="text-purple-800 font-semibold">
                    {t('pendingShares.bannerTitle')}
                </Text>
                <Text className="text-purple-700 text-sm mt-0.5">
                    {t('pendingShares.bannerMessage', { count: pendingSharesCount })}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#8B5CF6" />
        </Pressable>
    );
}
