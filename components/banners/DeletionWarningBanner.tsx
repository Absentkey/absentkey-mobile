import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { useAuth } from '../../context/auth-context';

export function DeletionWarningBanner() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();

    if (!user?.deletionScheduledAt) {
        return null;
    }

    const deletionDate = new Date(user.deletionScheduledAt * 1000);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((deletionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    const formattedDate = deletionDate.toLocaleDateString(i18n.language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <Pressable
            testID="deletion-warning-banner"
            className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4"
            onPress={() => router.push('/(app)/secrets/delete-account' as Href)}
        >
            <View className="flex-row items-center">
                <View className="bg-red-100 rounded-full p-2 mr-3">
                    <Ionicons name="warning" size={20} color="#DC2626" />
                </View>
                <View className="flex-1">
                    <Text className="text-red-800 font-semibold">
                        {t('deleteAccount.bannerTitle')}
                    </Text>
                    <Text className="text-red-700 text-sm mt-0.5">
                        {t('deleteAccount.bannerMessage', { date: formattedDate })}
                    </Text>
                    <Text className="text-red-600 text-xs mt-1 font-medium">
                        {t('deleteAccount.bannerDaysRemaining', { days: daysRemaining })}
                    </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#DC2626" />
            </View>
        </Pressable>
    );
}
