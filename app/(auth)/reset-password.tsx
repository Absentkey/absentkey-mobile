import { OtpInput } from '@/components/OtpInput';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { env } from '@/lib/env';
import { parseApiError } from '@/lib/error-utils';
import { validate } from '@/lib/validation';
import { router, useLocalSearchParams } from 'expo-router';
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

export default function ResetPasswordScreen() {
    const { t } = useTranslation();
    const { email } = useLocalSearchParams<{ email: string }>();
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit() {
        setError('');

        const fullCode = code.join('');
        if (fullCode.length !== 6) {
            setError(t('resetPassword.error.codeLength'));
            return;
        }

        const passwordError = validate.password(newPassword);
        if (passwordError) {
            setError(t(passwordError));
            return;
        }

        if (newPassword !== confirmPassword) {
            setError(t('auth.passwordMismatch'));
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: fullCode, newPassword }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw parseApiError(data);
            }

            router.replace('/(auth)');
        } catch (err) {
            setError(err instanceof Error ? err.message : t('resetPassword.error.failed'));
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
                    {t('resetPassword.title')}
                </Text>
                <Text className="text-base text-text-secondary mb-8 leading-6">
                    {t('resetPassword.subtitle')}
                </Text>

                <ErrorBanner error={error} />

                {/* 6-digit OTP input boxes */}
                <Text className="text-sm font-medium text-text-secondary mb-2">
                    {t('resetPassword.code')}
                </Text>
                <View className="mb-6">
                    <OtpInput
                        value={code}
                        onChange={setCode}
                        testID="reset-code-input"
                    />
                </View>

                <View className="mb-5">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('resetPassword.newPassword')}
                    </Text>
                    <TextInput
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        placeholder={t('resetPassword.placeholder.newPassword')}
                        placeholderTextColor="#8B9AAD"
                        secureTextEntry
                    />
                </View>

                <View className="mb-6">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('auth.confirmPassword')}
                    </Text>
                    <TextInput
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder={t('resetPassword.placeholder.confirmPassword')}
                        placeholderTextColor="#8B9AAD"
                        secureTextEntry
                    />
                </View>

                <Pressable
                    className="bg-primary py-4 rounded-xl items-center"
                    onPress={handleSubmit}
                    disabled={isLoading}
                    style={{ opacity: isLoading ? 0.7 : 1 }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white text-lg font-semibold">
                            {t('resetPassword.submit')}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    onPress={() => router.push('/(auth)/forgot-password')}
                    className="mt-6 items-center"
                >
                    <Text className="text-text-secondary text-sm">
                        {t('resetPassword.didntReceiveCode')}{' '}
                        <Text className="text-accent font-medium">{t('resetPassword.sendAgain')}</Text>
                    </Text>
                </Pressable>
        </KeyboardAwareScrollView>
    );
}
