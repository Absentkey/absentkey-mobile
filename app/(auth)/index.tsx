import { DecryptText } from '@/components/ui/DecryptText';
import { useAuth } from '@/context';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, Text, View } from 'react-native';

export default function WelcomeScreen() {
    const { t } = useTranslation();
    const { hasSession } = useAuth();

    // If user has a stored session, redirect to welcome-back
    if (hasSession) {
        return <Redirect href="/(auth)/welcome-back" />;
    }

    return (
        <View className="flex-1 bg-background justify-between py-20 px-6">
            <StatusBar style="dark" />

            <View className="flex-1 items-center justify-center">
                <Image
                    source={require('@/assets/images/icon.png')}
                    className="w-[250px] h-[250px] mb-4"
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

            <View className="gap-3">
                <Pressable
                    testID="create-account-button"
                    className="bg-primary py-4 rounded-xl items-center"
                    onPress={() => router.push('/(auth)/register')}
                >
                    <Text className="text-white text-lg font-semibold">
                        {t('welcome.createAccount')}
                    </Text>
                </Pressable>

                <Pressable
                    testID="sign-in-button"
                    className="border-2 border-primary py-4 rounded-xl items-center"
                    onPress={() => router.push('/(auth)/login')}
                >
                    <Text className="text-primary text-lg font-semibold">
                        {t('welcome.signIn')}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}
