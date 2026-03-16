import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Text, View } from 'react-native';

interface SecretCardBadgesProps {
    isSyncing: boolean;
    isLocked: boolean;
    isShared: boolean;
    t: (key: string) => string;
}

export function SecretCardBadges({ isSyncing, isLocked, isShared, t }: SecretCardBadgesProps) {
    return (
        <View className="flex-row items-center ml-2">
            {isSyncing && (
                <View testID="syncing-badge" className="bg-blue-100 rounded-full px-2 py-1 flex-row items-center">
                    <ActivityIndicator size={10} color="#3B82F6" />
                    <Text className="text-blue-600 text-xs ml-1 font-medium">
                        {t('common.saving')}
                    </Text>
                </View>
            )}
            {isLocked && !isSyncing && (
                <View testID="locked-badge" className="bg-amber-100 rounded-full px-2 py-1 flex-row items-center">
                    <Ionicons name="lock-closed" size={12} color="#F59E0B" />
                    <Text className="text-amber-600 text-xs ml-1 font-medium">
                        {t('secrets.locked')}
                    </Text>
                </View>
            )}
            {isShared && !isLocked && !isSyncing && (
                <View testID="shared-badge" className="bg-green-100 rounded-full px-2 py-1 flex-row items-center">
                    <Ionicons name="people" size={12} color="#059669" />
                    <Text className="text-green-700 text-xs ml-1 font-medium">
                        {t('secrets.shared')}
                    </Text>
                </View>
            )}
        </View>
    );
}
