/**
 * "Content" label row with lock icon and E2E encryption info button.
 * Shared between TextEditSection and FileEditSection on the edit screen.
 */

import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';

interface EncryptedContentHeaderProps {
    onShowEncryptionInfo: () => void;
}

export function EncryptedContentHeader({ onShowEncryptionInfo }: EncryptedContentHeaderProps) {
    const { t } = useTranslation();

    return (
        <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
                <Text className="text-text-secondary mr-2">{t('secrets.content')}</Text>
                <Ionicons name="lock-closed" size={16} color="#22C55E" />
            </View>
            <Pressable
                className="flex-row items-center"
                onPress={onShowEncryptionInfo}
                accessibilityLabel={t('secrets.contentEncryptionTitle')}
                accessibilityRole="button"
                style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
                <Text className="text-primary text-sm mr-1">E2E</Text>
                <Ionicons name="information-circle-outline" size={18} color="#1E3A5F" />
            </Pressable>
        </View>
    );
}
