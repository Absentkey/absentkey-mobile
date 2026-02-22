import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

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
