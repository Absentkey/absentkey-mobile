import { FileTypeBadge } from '@/components/ui/FileTypeBadge';
import { SecretCardBadges } from './SecretCardBadges';
import { SecretCardMeta } from './SecretCardMeta';
import type { SecretMetadata } from '@/lib/api/core';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

interface SecretCardProps {
    item: SecretMetadata;
    onPress: () => void;
    formatDate: (date: string) => string;
    t: (key: string, options?: Record<string, string | number>) => string;
}

export function SecretCard({ item, onPress, formatDate, t }: SecretCardProps) {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const isLocked = item.isLocked;
    const isSyncing = item.id.startsWith('temp-');
    const isShared = !item.isOwner;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.98,
            useNativeDriver: true,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
        }).start();
    };

    const accentColor = isLocked ? 'bg-gray-300' : isShared ? 'bg-green-500' : 'bg-primary';

    return (
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Pressable
                testID={`secret-card-${item.id}`}
                className={`bg-white rounded-lg mb-2 shadow-lg overflow-hidden ${isSyncing ? 'opacity-60' : ''}`}
                disabled={isSyncing}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                accessibilityRole="button"
                accessibilityLabel={isLocked ? t('secrets.lockedSecret') : (item.subject || t('secrets.untitled'))}
            >
                <View className={`absolute left-0 top-0 bottom-0 w-1 ${accentColor}`} />

                <View className="p-4 pl-5">
                    {/* Title row with badges */}
                    <View className="flex-row items-center">
                        <View className="flex-row items-center flex-1 mr-2">
                            {!isLocked && item.type === 'file' && item.fileExtension && (
                                <FileTypeBadge extension={item.fileExtension} variant="badge" />
                            )}
                            <Text className={`text-lg font-bold flex-1 ${isLocked ? 'text-gray-400' : 'text-text'}`} numberOfLines={1}>
                                {isLocked
                                    ? t('secrets.lockedSecret')
                                    : (item.subject || (item.type === 'file' && item.fileExtension
                                        ? t('secrets.fileTypeGeneric', { ext: item.fileExtension.toUpperCase() })
                                        : t('secrets.untitled')))}
                            </Text>
                        </View>
                        <SecretCardBadges
                            isSyncing={isSyncing}
                            isLocked={isLocked}
                            isShared={isShared}
                            t={t}
                        />
                    </View>

                    <SecretCardMeta
                        isLocked={isLocked}
                        isOwner={item.isOwner}
                        ownerEmail={item.ownerEmail}
                        createdAt={item.createdAt}
                        formatDate={formatDate}
                        t={t}
                    />
                </View>
            </Pressable>
        </Animated.View>
    );
}
