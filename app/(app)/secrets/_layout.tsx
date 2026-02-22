import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

export default function SecretsLayout() {
    const { t } = useTranslation();
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: '#FFFFFF' },
                headerTintColor: '#1E3A5F',
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen
                name="index"
                options={{
                    title: t('secrets.title'),
                    headerLargeTitle: true,
                    headerBackVisible: false,
                    headerRight: () => (
                        <Pressable
                            testID="settings-icon"
                            onPress={() => router.push('/(app)/secrets/settings')}
                            className="mr-2"
                            hitSlop={10}
                        >
                            <Ionicons name="settings-outline" size={24} color="#1E3A5F" />
                        </Pressable>
                    ),
                }}
            />
            <Stack.Screen
                name="create"
                options={{
                    title: t('secrets.stepOf', { current: 1, total: 2 }),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="[id]"
                options={{
                    title: t('secrets.detailTitle'),
                }}
            />
            <Stack.Screen
                name="recover"
                options={{
                    title: t('recovery.recoverTitle'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="create-key"
                options={{
                    title: t('recovery.title'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="confirm-key"
                options={{
                    title: t('recovery.confirmTitle'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="edit"
                options={{
                    title: t('secrets.editTitle'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="add-recipient"
                options={{
                    title: t('recipients.screenTitle'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="complete-sharing"
                options={{
                    title: t('recipients.completeSharingTitle'),
                    presentation: 'modal',
                }}
            />
            <Stack.Screen
                name="pending-shares"
                options={{
                    title: t('pendingShares.title'),
                }}
            />
            <Stack.Screen
                name="settings"
                options={{
                    title: t('settings.title'),
                    headerLeft: () => (
                        <Pressable
                            testID="title-back-button"
                            onPress={() => router.back()}
                            className="mr-2"
                            hitSlop={10}
                        >
                            <Ionicons name="chevron-back" size={24} color="#1E3A5F" />
                        </Pressable>
                    ),
                }}
            />
            <Stack.Screen
                name="delete-account"
                options={{
                    title: t('deleteAccount.screenTitle'),
                }}
            />
        </Stack>
    );
}
