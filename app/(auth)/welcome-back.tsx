import { ConfirmationModal } from '@/components/ConfirmationModal';
import { DecryptText } from '@/components/ui/DecryptText';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAuth } from '@/context';
import { authenticate as biometricAuth } from '@/lib/biometric';
import { isShareIntentActive } from '@/lib/share-intent-store';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Image,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function WelcomeBackScreen() {
    const { t } = useTranslation();
    const {
        storedEmail,
        user,
        unlockWithPassword,
        unlockWithBiometric,
        unlockWithSocial,
        signOut,
        biometricAvailable,
        biometricEnabled,
        setBiometricEnabled,
        authProvider,
    } = useAuth();

    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showBiometricNudge, setShowBiometricNudge] = useState(false);

    const isSocialUser = authProvider === 'google' || authProvider === 'apple';

    // Auto-prompt biometric on mount
    useEffect(() => {
        // Wait a tick for biometric state to be ready
        const timer = setTimeout(() => {
            if (biometricAvailable && biometricEnabled) {
                handleBiometricUnlock();
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [biometricAvailable, biometricEnabled]);

    async function handleBiometricUnlock() {
        setError('');

        try {
            const result = await biometricAuth(t('welcomeBack.unlockPrompt'));

            if (result.success) {
                await unlockWithBiometric();
            }
        } catch (err) {
            console.error('[WelcomeBack] Biometric error:', err);
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        }
    }

    async function handlePasswordUnlock() {
        setError('');

        if (!password) {
            setError(t('errors.fillAllFields'));
            return;
        }

        setIsLoading(true);
        try {
            await unlockWithPassword(password);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }

    async function handleSocialUnlock(provider: 'google' | 'apple') {
        setError('');
        setIsLoading(true);
        try {
            const { needsBiometricNudge } = await unlockWithSocial(provider);
            if (needsBiometricNudge) {
                setShowBiometricNudge(true);
            } else if (!isShareIntentActive()) {
                router.replace('/(app)/secrets');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }

    async function handleBiometricNudgeConfirm() {
        await setBiometricEnabled(true);
        setShowBiometricNudge(false);
        if (!isShareIntentActive()) router.replace('/(app)/secrets');
    }

    function handleBiometricNudgeSkip() {
        setShowBiometricNudge(false);
        if (!isShareIntentActive()) router.replace('/(app)/secrets');
    }

    async function handleNotYou() {
        await signOut();
        router.replace('/(auth)');
    }

    // Show email from user object if available (locked from background), otherwise use storedEmail
    const displayEmail = user?.email || storedEmail;

    // Determine the provider display name and icon for social buttons
    const socialProviderName = authProvider === 'google' ? 'Google' : 'Apple';
    const socialIconName = authProvider === 'google' ? 'logo-google' : 'logo-apple';

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            <View className="flex-1 pt-20">
                {/* App Logo */}
                <View className="items-center mb-6">
                    <Image
                        source={require('@/assets/images/icon.png')}
                        className="w-[250px] h-[250px] mb-4"
                        resizeMode="contain"
                    />
                    <DecryptText
                        text="AbsentKey"
                        className="text-4xl font-bold text-primary mb-2"
                        duration={600}
                        delay={100}
                    />
                    <DecryptText
                        text={displayEmail || ''}
                        className="text-base text-text-secondary"
                        duration={600}
                        delay={400}
                    />
                </View>

                <ErrorBanner error={error} />

                {isSocialUser ? (
                    <>
                        {/* Social re-auth button */}
                        <Pressable
                            testID="social-unlock-button"
                            className="bg-primary py-4 rounded-xl flex-row items-center justify-center mb-4"
                            onPress={() => handleSocialUnlock(authProvider as 'google' | 'apple')}
                            disabled={isLoading}
                            style={{ opacity: isLoading ? 0.7 : 1 }}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Ionicons
                                        name={socialIconName as keyof typeof Ionicons.glyphMap}
                                        size={20}
                                        color="#fff"
                                    />
                                    <Text className="text-white text-lg font-semibold ml-2">
                                        {t('welcomeBack.signInWith', { provider: socialProviderName })}
                                    </Text>
                                </>
                            )}
                        </Pressable>

                        {/* Show biometric option if available */}
                        {biometricAvailable && biometricEnabled && (
                            <Pressable
                                className="items-center mb-4"
                                onPress={handleBiometricUnlock}
                            >
                                <View className="flex-row items-center">
                                    <Ionicons name="finger-print" size={20} color="#1E3A5F" />
                                    <Text className="text-accent text-sm font-medium ml-2">
                                        {t('welcomeBack.useBiometricInstead')}
                                    </Text>
                                </View>
                            </Pressable>
                        )}
                    </>
                ) : (
                    <>
                        {/* Password Field (email users) */}
                        <View className="mb-4">
                            <Text className="text-sm font-medium text-text-secondary mb-2">
                                {t('auth.password')}
                            </Text>
                            <TextInput
                                testID="password-input"
                                className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                                value={password}
                                onChangeText={setPassword}
                                placeholder={t('common.yourPassword')}
                                placeholderTextColor="#8B9AAD"
                                secureTextEntry
                                autoFocus
                            />
                        </View>

                        <Pressable
                            testID="unlock-button"
                            className="bg-primary py-4 rounded-xl items-center mb-4"
                            onPress={handlePasswordUnlock}
                            disabled={isLoading}
                            style={{ opacity: isLoading ? 0.7 : 1 }}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text className="text-white text-lg font-semibold">
                                    {t('welcomeBack.unlock')}
                                </Text>
                            )}
                        </Pressable>

                        {/* Show biometric option if available */}
                        {biometricAvailable && biometricEnabled && (
                            <Pressable
                                className="items-center mb-4"
                                onPress={handleBiometricUnlock}
                            >
                                <View className="flex-row items-center">
                                    <Ionicons name="finger-print" size={20} color="#1E3A5F" />
                                    <Text className="text-accent text-sm font-medium ml-2">
                                        {t('welcomeBack.useBiometricInstead')}
                                    </Text>
                                </View>
                            </Pressable>
                        )}

                        <Pressable
                            className="self-center"
                            onPress={() => router.push('/(auth)/forgot-password')}
                        >
                            <Text className="text-accent text-sm font-medium">
                                {t('auth.forgotPassword')}
                            </Text>
                        </Pressable>
                    </>
                )}

                {/* Not you? Sign out */}
                <View className="mt-8 items-center">
                    <Pressable onPress={handleNotYou}>
                        <Text className="text-text-secondary text-sm">
                            {t('welcomeBack.notYou')}{' '}
                            <Text className="text-accent font-medium">{t('welcomeBack.switchAccount')}</Text>
                        </Text>
                    </Pressable>
                </View>
            </View>

            <ConfirmationModal
                visible={showBiometricNudge}
                onClose={handleBiometricNudgeSkip}
                onConfirm={handleBiometricNudgeConfirm}
                title={t('welcomeBack.enableBiometricTitle')}
                message={t('welcomeBack.enableBiometricMessage')}
                confirmText={t('welcomeBack.enableBiometricConfirm')}
                cancelText={t('welcomeBack.enableBiometricSkip')}
                icon="finger-print"
                iconColor="#1E3A5F"
                iconBgColor="bg-blue-100"
                testID="biometric-nudge-modal"
            />
        </KeyboardAwareScrollView>
    );
}
