import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

export default function PaywallLayout() {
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
                    title: t('paywall.headerTitle'),
                    headerBackTitle: t('common.back'),
                    headerLeft: () => (
                        <Pressable onPress={() => {
                            if (router.canGoBack()) {
                                router.back();
                            } else {
                                router.replace('/(app)/secrets');
                            }
                        }} hitSlop={10}>
                            <Ionicons name="close" size={30} className="m-1" color="#1E3A5F" />
                        </Pressable>
                    ),
                }}
            />
            <Stack.Screen
                name="success"
                options={{
                    headerShown: false,
                }}
            />
            <Stack.Screen
                name="error"
                options={{
                    title: t('paywall.error.loadFailedTitle'),
                    headerBackTitle: t('common.back'),
                }}
            />
        </Stack>
    );
}
