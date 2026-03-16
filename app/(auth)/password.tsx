import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useAuth } from '@/context';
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

export default function PasswordScreen() {
    const { t } = useTranslation();
    const { signIn } = useAuth();
    const { email } = useLocalSearchParams<{ email: string }>();
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleLogin() {
        setError('');

        if (!password) {
            setError(t('errors.fillAllFields'));
            return;
        }

        setIsLoading(true);
        try {
            await signIn(email!, password);
        } catch (err) {
            setError(err instanceof Error ? err.message : t('errors.UNKNOWN'));
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24, paddingTop: 80 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            <View>
                    <Text className="text-2xl font-bold text-primary mb-2">
                        {t('common.welcomeBack')}
                    </Text>
                    <Text className="text-base text-text-secondary mb-6">
                        {t('auth.loginSubtitle')}
                    </Text>

                    <ErrorBanner error={error} />

                    <View className="mb-5">
                        <Text className="text-sm font-medium text-text-secondary mb-2">
                            {t('auth.emailLabel')}
                        </Text>
                        <View className="bg-surface border border-border rounded-xl p-4">
                            <Text className="text-text text-base">{email}</Text>
                        </View>
                    </View>

                    <View className="mb-4">
                        <Text className="text-sm font-medium text-text-secondary mb-2">
                            {t('auth.password')}
                        </Text>
                        <TextInput
                            testID="password-input"
                            className="bg-surface border border-border rounded-xl p-4 text-text text-base"
                            value={password}
                            onChangeText={setPassword}
                            placeholder={t('auth.enterYourPassword')}
                            placeholderTextColor="#8B9AAD"
                            secureTextEntry
                            autoFocus
                        />
                    </View>

                    <Pressable
                        className="self-end mb-6"
                        onPress={() => router.push('/(auth)/forgot-password')}
                    >
                        <Text className="text-accent text-sm font-medium">
                            {t('auth.forgotPassword')}
                        </Text>
                    </Pressable>

                    <Pressable
                        testID="login-button"
                        className="bg-primary py-4 rounded-xl items-center mb-6"
                        onPress={handleLogin}
                        disabled={isLoading}
                        style={{ opacity: isLoading ? 0.7 : 1 }}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text className="text-white text-lg font-semibold">
                                {t('auth.login')}
                            </Text>
                        )}
                    </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}
