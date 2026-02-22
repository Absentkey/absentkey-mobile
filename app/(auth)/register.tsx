import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAuth } from '@/context';
import { sanitize, validate } from '@/lib/validation';
import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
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

export default function RegisterScreen() {
    const { t } = useTranslation();
    const { signUp } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const passwordStrength = getPasswordStrength(password, t);

    async function handleRegister() {
        setError('');

        const trimmedEmail = sanitize.email(email);

        if (!trimmedEmail || !password || !confirmPassword) {
            setError(t('errors.fillAllFields'));
            return;
        }

        if (!validate.email(trimmedEmail)) {
            setError(t('errors.invalidEmail'));
            return;
        }

        if (password !== confirmPassword) {
            setError(t('auth.passwordMismatch'));
            return;
        }

        if (!agreedToTerms) {
            setError(t('errors.terms'));
            return;
        }

        setIsLoading(true);
        try {
            await signUp(trimmedEmail, password);
            router.push({ pathname: '/(auth)/verify', params: { email: trimmedEmail } });
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }
    // ... (render content is largely unchanged, just updating function signature at bottom)

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
                {/* Header */}
                <View className="mb-8">
                    <Text className="text-2xl font-bold text-primary mb-2">
                        {t('auth.createYourVault')}
                    </Text>
                    <Text className="text-base text-text-secondary">
                        {t('auth.createYourVaultSubtitle')}
                    </Text>
                </View>

                <ErrorBanner error={error} />

                {/* Email */}
                <View className="mb-5">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('auth.email')}
                    </Text>
                    <TextInput
                        testID="email-input"
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="you@example.com"
                        placeholderTextColor="#8B9AAD"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>

                {/* Password */}
                <View className="mb-5">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('auth.password')}
                    </Text>
                    <TextInput
                        testID="password-input"
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={password}
                        onChangeText={setPassword}
                        placeholder={t('resetPassword.placeholder.newPassword')}
                        placeholderTextColor="#8B9AAD"
                        secureTextEntry
                    />
                    {password.length > 0 && (
                        <View className="mt-2">
                            <View className="h-1 bg-border rounded-full overflow-hidden">
                                <View
                                    className="h-1 rounded-full"
                                    style={{
                                        width: `${passwordStrength.percent}%`,
                                        backgroundColor: passwordStrength.color,
                                    }}
                                />
                            </View>
                            <Text
                                className="text-xs mt-1"
                                style={{ color: passwordStrength.color }}
                            >
                                {passwordStrength.label}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Confirm Password */}
                <View className="mb-5">
                    <Text className="text-sm font-medium text-text-secondary mb-2">
                        {t('auth.confirmPassword')}
                    </Text>
                    <TextInput
                        testID="confirm-password-input"
                        className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder={t('placeholder.reEnterPassword')}
                        placeholderTextColor="#8B9AAD"
                        secureTextEntry
                    />
                </View>

                {/* Terms Checkbox */}
                <Pressable
                    testID="terms-checkbox"
                    className="flex-row items-start gap-3 mb-6"
                    onPress={() => setAgreedToTerms(!agreedToTerms)}
                >
                    <View
                        className={`w-6 h-6 rounded border-2 items-center justify-center ${agreedToTerms
                            ? 'bg-primary border-primary'
                            : 'border-border'
                            }`}
                    >
                        {agreedToTerms && (
                            <Text className="text-white text-xs font-bold">✓</Text>
                        )}
                    </View>
                    <Text className="flex-1 text-sm text-text-secondary leading-5">
                        {t('auth.termsPrefix')}
                        <Text
                            className="text-primary"
                            onPress={() => openBrowserAsync('https://absentkey.com/terms-of-service')}
                        >
                            {t('auth.termsOfService')}
                        </Text>
                        {t('auth.termsComma')}
                        <Text
                            className="text-primary"
                            onPress={() => openBrowserAsync('https://absentkey.com/privacy-policy')}
                        >
                            {t('auth.privacyPolicy')}
                        </Text>
                        {t('auth.termsAnd')}
                        <Text
                            className="text-primary"
                            onPress={() => openBrowserAsync('https://absentkey.com/cookie-policy')}
                        >
                            {t('auth.cookiePolicy')}
                        </Text>
                        {t('auth.termsSuffix')}
                    </Text>
                </Pressable>

                {/* Submit Button */}
                <Pressable
                    testID="register-button"
                    className="bg-primary py-4 rounded-xl items-center mb-6"
                    onPress={handleRegister}
                    disabled={isLoading}
                    style={{ opacity: isLoading ? 0.7 : 1 }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white text-lg font-semibold">
                            {t('auth.register')}
                        </Text>
                    )}
                </Pressable>

                {/* Footer Link */}
                <Pressable
                    onPress={() => router.push('/(auth)/login')}
                    className="items-center"
                >
                    <Text className="text-text-secondary text-sm">
                        {t('auth.alreadyHaveAccount')}{' '}
                        <Text className="text-accent font-medium">{t('welcome.signIn')}</Text>
                    </Text>
                </Pressable>
        </KeyboardAwareScrollView>
    );
}

function getPasswordStrength(password: string, t: (key: string) => string) {
    // Count how many requirements are met
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    // Map score to strength levels
    if (score <= 1) return { percent: 20, color: '#C23B3B', label: t('passwordStrength.weak') };
    if (score <= 2) return { percent: 40, color: '#C23B3B', label: t('passwordStrength.weak') };
    if (score <= 3) return { percent: 60, color: '#C68B27', label: t('passwordStrength.fair') };
    if (score <= 4) return { percent: 80, color: '#2D7D46', label: t('passwordStrength.good') };
    return { percent: 100, color: '#2D7D46', label: t('passwordStrength.strong') };
}
