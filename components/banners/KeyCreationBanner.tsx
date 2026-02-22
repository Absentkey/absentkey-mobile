import { useAuth } from '@/context';
import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

export function KeyCreationBanner() {
    const { t } = useTranslation();
    const { needsKeyCreation } = useAuth();

    if (!needsKeyCreation) return null;

    return (
        <Pressable
            testID="key-creation-banner"
            className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 flex-row items-center"
            onPress={() => router.push('/(app)/secrets/create-key' as Href)}
        >
            <View className="bg-amber-100 rounded-full p-2 mr-3">
                <Ionicons name="key" size={20} color="#F59E0B" />
            </View>
            <View className="flex-1">
                <Text className="text-amber-800 font-semibold">
                    {t('recovery.createKeyBannerTitle')}
                </Text>
                <Text className="text-amber-700 text-sm mt-0.5">
                    {t('recovery.createKeyBannerMessage')}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#F59E0B" />
        </Pressable>
    );
}
