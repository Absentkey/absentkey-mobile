import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { env } from '@/lib/env';
import { parseApiError } from '@/lib/error-utils';
import { sanitize, validate } from '@/lib/validation';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const { API_URL } = env;

export default function ForgotPasswordScreen() {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    async function handleSubmit() {
        setError('');

        const trimmedEmail = sanitize.email(email);

        if (!trimmedEmail) {
            setError(t('errors.fillAllFields'));
            return;
        }

        if (!validate.email(trimmedEmail)) {
            setError(t('errors.invalidEmail'));
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: trimmedEmail }),
            });

            const data = await response.json();

            if (!response.ok && response.status !== 429) {
                throw parseApiError(data);
            }

            if (response.status === 429) {
                throw new Error(t('errors.RATE_LIMITED', { seconds: data.retryAfter }));
            }

            setSuccess(true);
            setTimeout(() => {
                router.push({ pathname: '/(auth)/reset-password', params: { email: trimmedEmail } });
            }, 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.requestFailed'));
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
                <Text className="text-2xl font-bold text-primary mb-2">
                    {t('forgotPassword.title')}
                </Text>
                <Text className="text-base text-text-secondary mb-8 leading-6">
                    {t('forgotPassword.subtitle')}
                </Text>

                <ErrorBanner error={error} />

                {success ? (
                    <View className="bg-success/10 p-3 rounded-lg mb-4">
                        <Text className="text-success">{t('forgotPassword.codeSent')}</Text>
                    </View>
                ) : null}

                <View className="mb-6">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('auth.email')}
                    </Text>
                    <TextInput
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="you@example.com"
                        placeholderTextColor="#8B9AAD"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        editable={!success}
                    />
                </View>

                <Pressable
                    className="bg-primary py-4 rounded-xl items-center"
                    onPress={handleSubmit}
                    disabled={isLoading || success}
                    style={{ opacity: isLoading || success ? 0.7 : 1 }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white text-lg font-semibold">
                            {t('forgotPassword.sendCode')}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    onPress={() => router.back()}
                    className="mt-6 items-center"
                >
                    <Text className="text-accent text-sm font-medium">
                        ← {t('auth.backToLogin')}
                    </Text>
                </Pressable>
        </KeyboardAwareScrollView>
    );
}
