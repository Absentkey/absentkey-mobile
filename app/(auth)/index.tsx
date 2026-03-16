import { DecryptText } from '@/components/ui/DecryptText';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAuth } from '@/context';
import { sanitize, validate } from '@/lib/validation';
import { Ionicons } from '@expo/vector-icons';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Image,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function WelcomeScreen() {
    const { t } = useTranslation();
    const { hasSession, pendingVerificationEmail, pendingLoginEmail, checkEmail, signInWithSocial } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [appleSignInAvailable, setAppleSignInAvailable] = useState(false);

    // Check if Apple Sign In is available (iOS 13+ only)
    useEffect(() => {
        if (Platform.OS === 'ios') {
            AppleAuthentication.isAvailableAsync().then(setAppleSignInAvailable);
        }
    }, []);

    // If user has a stored session, redirect to welcome-back
    if (hasSession) {
        return <Redirect href="/(auth)/welcome-back" />;
    }

    // If user was mid-login-verification (process killed during OTP wait), resume
    if (pendingLoginEmail) {
        return <Redirect href={{ pathname: '/(auth)/verify', params: { email: pendingLoginEmail, mode: 'login' } }} />;
    }

    // If user was mid-registration (process killed during OTP wait), resume verification
    if (pendingVerificationEmail) {
        return <Redirect href={{ pathname: '/(auth)/verify', params: { email: pendingVerificationEmail } }} />;
    }

    async function handleContinueWithEmail() {
        setError('');

        const trimmedEmail = sanitize.email(email);
        if (!trimmedEmail || !validate.email(trimmedEmail)) {
            setError(t('errors.invalidEmail'));
            return;
        }

        setIsLoading(true);
        try {
            const result = await checkEmail(trimmedEmail);
            if (result.exists) {
                if (result.provider) {
                    // Social account -- tell user to use that provider
                    setError(t('errors.ACCOUNT_EXISTS_SOCIAL', { provider: result.provider }));
                } else {
                    // Email/password account -- go to password screen
                    router.push({ pathname: '/(auth)/password', params: { email: trimmedEmail } });
                }
            } else {
                // New user -- go to create account screen
                router.push({ pathname: '/(auth)/create-account', params: { email: trimmedEmail } });
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }

    async function handleSocialLogin(provider: 'google' | 'apple') {
        setError('');
        setIsLoading(true);
        try {
            await signInWithSocial(provider);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ flexGrow: 1, padding: 24, paddingTop: 60 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            <StatusBar style="dark" />

            {/* Logo + Tagline */}
            <View className="items-center mb-8">
                <Image
                    source={require('@/assets/images/icon.png')}
                    className="w-[200px] h-[200px] mb-4"
                    resizeMode="contain"
                />
                <DecryptText
                    text="AbsentKey"
                    className="text-4xl font-bold text-primary mb-2"
                    duration={500}
                    delay={0}
                />
                <DecryptText
                    text={t('welcome.tagline')}
                    className="text-base text-text-secondary text-center px-4"
                    duration={1000}
                    delay={500}
                />
            </View>

            {/* Email Input */}
            <View className="mb-5">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                    {t('auth.emailLabel')}
                </Text>
                <TextInput
                    testID="email-input"
                    className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                    value={email}
                    onChangeText={(text) => {
                        setEmail(text);
                        if (error) setError('');
                    }}
                    placeholder="you@example.com"
                    placeholderTextColor="#8B9AAD"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                />
            </View>

            <ErrorBanner error={error} />

            {/* Continue Button */}
            <Pressable
                testID="continue-button"
                className="bg-primary py-4 rounded-xl items-center mb-6"
                onPress={handleContinueWithEmail}
                disabled={isLoading}
                style={{ opacity: isLoading ? 0.7 : 1 }}
            >
                {isLoading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text className="text-white text-lg font-semibold">
                        {t('auth.continueWithEmail')}
                    </Text>
                )}
            </Pressable>

            {/* Divider */}
            <View className="flex-row items-center mb-6">
                <View className="flex-1 h-px bg-border" />
                <Text className="mx-4 text-text-secondary text-sm">
                    {t('auth.orDivider')}
                </Text>
                <View className="flex-1 h-px bg-border" />
            </View>

            {/* Social Login Buttons */}
            <View className="gap-3">
                {/* Apple Sign In -- iOS only, uses official Apple button */}
                {appleSignInAvailable && (
                    <AppleAuthentication.AppleAuthenticationButton
                        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                        cornerRadius={12}
                        style={{ height: 52 }}
                        onPress={() => handleSocialLogin('apple')}
                    />
                )}

                {/* Google Sign In */}
                <Pressable
                    testID="google-sign-in-button"
                    className="border-2 border-border py-3.5 rounded-xl flex-row items-center justify-center"
                    onPress={() => handleSocialLogin('google')}
                    disabled={isLoading}
                    style={{ opacity: isLoading ? 0.7 : 1 }}
                >
                    <Ionicons name="logo-google" size={20} color="#4285F4" style={{ marginRight: 12 }} />
                    <Text className="text-text text-base font-semibold">
                        {t('auth.continueWithGoogle')}
                    </Text>
                </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}
