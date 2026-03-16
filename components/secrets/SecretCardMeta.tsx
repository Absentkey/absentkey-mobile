import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

interface SecretCardMetaProps {
    isLocked: boolean;
    isOwner: boolean;
    ownerEmail: string | null;
    createdAt: string;
    formatDate: (date: string) => string;
    t: (key: string) => string;
}

export function SecretCardMeta({ isLocked, isOwner, ownerEmail, createdAt, formatDate, t }: SecretCardMetaProps) {
    return (
        <View className="flex-row items-center justify-between mt-3">
            <View className="flex-row items-center">
                {isLocked ? (
                    <Text className="text-sm text-gray-400">
                        {t('secrets.lockedDescription')}
                    </Text>
                ) : (
                    <>
                        <Ionicons name="person" size={14} color="#6B7280" />
                        <Text className="text-sm ml-1 text-text-secondary">
                            {isOwner ? t('secrets.ownerYou') : ownerEmail}
                        </Text>
                    </>
                )}
            </View>
            <View className="flex-row items-center">
                <Ionicons name="time-outline" size={14} color={isLocked ? '#D1D5DB' : '#9CA3AF'} />
                <Text className={`text-sm ml-1 ${isLocked ? 'text-gray-300' : 'text-text-secondary'}`}>
                    {formatDate(createdAt)}
                </Text>
            </View>
        </View>
    );
}
