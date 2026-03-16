import { useCreateSecret } from '@/hooks/useCreateSecret';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

export default function SecretsLayout() {
    const { t } = useTranslation();
    const { handleCreatePress } = useCreateSecret();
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
                    headerTitleAlign: 'center',
                    headerBackVisible: false,
                    headerLeft: () => (
                        <Pressable
                            testID="settings-icon"
                            onPress={() => router.push('/(app)/secrets/settings')}
                        >
                            <Ionicons name="settings-outline" size={30} className="m-1" color="#1E3A5F" />
                        </Pressable>
                    ),
                    headerRight: () => (
                        <Pressable
                            testID="create-secret-header-button"
                            onPress={handleCreatePress}
                        >
                            <Ionicons name="add" size={30} className="m-1" color="#1E3A5F" />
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
                    headerBackVisible: false,
                    gestureEnabled: false,
                }}
            />
            <Stack.Screen
                name="create-key"
                options={{
                    title: t('secrets.stepOf', { current: 1, total: 2 }),
                    headerBackVisible: false,
                    gestureEnabled: false,
                }}
            />
            <Stack.Screen
                name="confirm-key"
                options={{
                    title: t('secrets.stepOf', { current: 2, total: 2 }),
                    headerBackButtonDisplayMode: 'minimal',
                }}
            />
            <Stack.Screen
                name="edit"
                options={{
                    title: t('secrets.editTitle'),
                    presentation: 'modal',
                    headerLeft: () => (
                        <Pressable onPress={() => router.back()} hitSlop={10}>
                            <Ionicons name="close" size={30} className="m-1" color="#1E3A5F" />
                        </Pressable>
                    ),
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
                    title: t('settings.title')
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
