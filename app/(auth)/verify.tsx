import { OtpInput, type OtpInputRef } from '@/components/OtpInput';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAuth } from '@/context';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    Text,
    View,
} from 'react-native';

export default function VerifyScreen() {
    const { t } = useTranslation();
    const { email } = useLocalSearchParams<{ email: string }>();
    const { verifyEmail, resendCode } = useAuth();

    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [error, setError] = useState('');
    const [cooldown, setCooldown] = useState(0);

    const otpRef = useRef<OtpInputRef>(null);

    useEffect(() => {
        if (cooldown > 0) {
            const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [cooldown]);

    useEffect(() => {
        const fullCode = code.join('');
        if (fullCode.length === 6 && email) {
            handleVerify(fullCode);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [code]);

    async function handleVerify(fullCode: string) {
        if (!email) return;

        setError('');
        setIsLoading(true);

        try {
            await verifyEmail(email, fullCode);
            // After verification, root layout will detect isAuthenticated=true
            // and switch to (app) layout, which will redirect to create-key
            // if user hasn't created their keypair yet
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.verificationFailed'));
            setCode(['', '', '', '', '', '']);
            otpRef.current?.focusFirst();
        } finally {
            setIsLoading(false);
        }
    }

    async function handleResend() {
        if (!email || cooldown > 0) return;

        setIsResending(true);
        try {
            await resendCode(email);
            setCooldown(60);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.resendFailed'));
        } finally {
            setIsResending(false);
        }
    }

    return (
        <View testID="verify-email-screen" className="flex-1 bg-background p-6 justify-center">
            <Text className="text-2xl font-bold text-primary mb-2">
                {t('verify.title')}
            </Text>
            <Text className="text-base text-text-secondary mb-8 leading-6">
                {t('verify.subtitle', { email })}
            </Text>

            <ErrorBanner error={error} />

            <View className="mb-8">
                <OtpInput
                    ref={otpRef}
                    value={code}
                    onChange={setCode}
                    testID="otp-input"
                />
            </View>

            {isLoading && (
                <View className="items-center mb-6">
                    <ActivityIndicator color="#1E3A5F" size="large" />
                    <Text className="text-text-secondary mt-2">{t('common.loading')}</Text>
                </View>
            )}

            <Pressable
                className="items-center p-3"
                onPress={handleResend}
                disabled={cooldown > 0 || isResending}
            >
                {isResending ? (
                    <ActivityIndicator color="#1E3A5F" size="small" />
                ) : cooldown > 0 ? (
                    <Text className="text-text-muted text-base">
                        {t('verify.resendIn', { seconds: cooldown })}
                    </Text>
                ) : (
                    <Text className="text-accent text-base font-medium">
                        {t('verify.resend')}
                    </Text>
                )}
            </Pressable>
        </View>
    );
}
