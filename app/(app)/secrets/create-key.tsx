import { Ionicons } from '@expo/vector-icons';
import * as bip39 from 'bip39';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function CreateKeyScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const [mnemonic] = useState(() => bip39.generateMnemonic(128));
    const [hasAcknowledged, setHasAcknowledged] = useState(false);

    const words = mnemonic.split(' ');

    // Select 3 words to confirm (indices 2, 6, 10)
    const confirmIndices = [2, 6, 10];

    function handleContinue() {
        router.replace({
            pathname: '/(app)/secrets/confirm-key',
            params: {
                mnemonic: mnemonic,
                confirmIndices: confirmIndices.join(','),
            },
        });
    }

    return (
        <ScrollView testID="create-key-screen" className="flex-1 bg-background p-4" contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <View className="items-center mb-6">
                <View className="bg-primary/10 rounded-full p-4 mb-4">
                    <Ionicons name="key-outline" size={48} color="#1E3A5F" />
                </View>
                <Text className="text-text-secondary text-center mt-2">
                    {t('recovery.saveWarning')}
                </Text>
            </View>

            <View className="bg-white rounded-xl p-4 mb-6">
                <View className="flex-row flex-wrap">
                    {words.map((word, index) => (
                        <View key={index} className="w-1/3 p-2">
                            <View className="bg-gray-50 rounded-lg p-3">
                                <Text className="text-text-secondary text-xs">{index + 1}</Text>
                                <Text testID={`word-${index}`} className="text-text font-semibold">{word}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>

            <View className="bg-yellow-50 p-4 rounded-lg mb-6">
                <View className="flex-row items-center">
                    <Ionicons name="warning" size={20} color="#92400E" />
                    <Text className="text-yellow-800 font-semibold ml-2">{t('recovery.importantTitle')}</Text>
                </View>
                <Text className="text-yellow-700 mt-1">
                    {t('recovery.importantMessage')}
                </Text>
            </View>

            {/* Acknowledgment Checkbox */}
            <Pressable
                testID="acknowledge-checkbox"
                className="flex-row items-start gap-3 mb-6"
                onPress={() => setHasAcknowledged(!hasAcknowledged)}
            >
                <View
                    className={`w-6 h-6 rounded border-2 items-center justify-center ${hasAcknowledged ? 'bg-primary border-primary' : 'border-gray-300'
                        }`}
                >
                    {hasAcknowledged && (
                        <Ionicons name="checkmark" size={16} color="white" />
                    )}
                </View>
                <Text className="flex-1 text-sm text-text-secondary leading-5">
                    {t('recovery.iHaveSaved')}
                </Text>
            </Pressable>

            <Pressable
                testID="continue-button"
                className={`rounded-xl p-4 items-center ${hasAcknowledged ? 'bg-primary' : 'bg-gray-300'}`}
                onPress={handleContinue}
                disabled={!hasAcknowledged}
            >
                <Text className="text-white font-semibold text-lg">{t('common.continue')}</Text>
            </Pressable>

            {/* Cancel */}
            <Pressable
                className="mt-4 items-center"
                onPress={() => router.back()}
            >
                <Text className="text-text-secondary">{t('common.cancel')}</Text>
            </Pressable>
        </ScrollView>
    );
}
