import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function AuthLayout() {
    const { t } = useTranslation();

    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: '#FFFFFF',
                },
                headerTintColor: '#1E3A5F',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen name="index" options={{ title: t('welcome.title'), headerShown: false }} />
            <Stack.Screen name="welcome-back" options={{ title: t('welcomeBack.title'), headerShown: false }} />
            <Stack.Screen name="login" options={{ title: t('welcome.signIn') }} />
            <Stack.Screen name="register" options={{ title: t('auth.registerTitle') }} />
            <Stack.Screen name="verify" options={{ title: t('verify.title') }} />
            <Stack.Screen name="forgot-password" options={{ title: t('forgotPassword.title') }} />
            <Stack.Screen name="reset-password" options={{ title: t('resetPassword.title') }} />
        </Stack>
    );
}
