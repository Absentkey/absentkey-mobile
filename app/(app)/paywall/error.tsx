import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSubscription } from '../../../context/subscription-context';

export default function PaywallErrorScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { configError, offerings, packagesAvailable, refresh } = useSubscription();

  const handleGoBack = () => {
    router.back();
  };

  // Configuration error
  if (configError) {
    return (
      <SafeAreaView
        testID="paywall-config-error"
        className="flex-1 bg-background items-center justify-center px-6"
      >
        <View className="w-24 h-24 bg-amber-100 rounded-full items-center justify-center mb-6">
          <Ionicons name="settings-outline" size={48} color="#f59e0b" />
        </View>

        <Text className="text-2xl font-bold text-text text-center mb-2">
          {t('paywall.error.configuration')}
        </Text>

        <Text className="text-text-secondary text-center mb-8">{configError}</Text>

        <Pressable className="bg-primary rounded-xl py-3 px-8" onPress={handleGoBack}>
          <Text className="text-white font-semibold text-lg">{t('common.goBack')}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // Failed to load offerings
  if (!offerings) {
    return (
      <SafeAreaView
        testID="paywall-error"
        className="flex-1 bg-background items-center justify-center px-6"
      >
        <View className="w-24 h-24 bg-red-100 rounded-full items-center justify-center mb-6">
          <Ionicons name="cloud-offline" size={48} color="#ef4444" />
        </View>

        <Text className="text-2xl font-bold text-text text-center mb-2">
          {t('paywall.error.loadFailed')}
        </Text>

        <Text className="text-text-secondary text-center mb-8">
          {t('paywall.error.loadFailedMessage')}
        </Text>

        <Pressable className="bg-primary rounded-xl py-3 px-8" onPress={refresh}>
          <Text className="text-white font-semibold text-lg">{t('paywall.retry')}</Text>
        </Pressable>

        <Pressable className="mt-4 py-2" onPress={handleGoBack}>
          <Text className="text-primary font-medium">{t('common.goBack')}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // No packages available
  if (!packagesAvailable) {
    return (
      <SafeAreaView
        testID="paywall-no-packages"
        className="flex-1 bg-background items-center justify-center px-6"
      >
        <View className="w-24 h-24 bg-amber-100 rounded-full items-center justify-center mb-6">
          <Ionicons name="cube-outline" size={48} color="#f59e0b" />
        </View>

        <Text className="text-2xl font-bold text-text text-center mb-2">
          {t('paywall.error.noPackages')}
        </Text>

        <Text className="text-text-secondary text-center mb-8">
          {t('paywall.error.noPackagesMessage')}
        </Text>

        <Pressable className="bg-primary rounded-xl py-3 px-8" onPress={refresh}>
          <Text className="text-white font-semibold text-lg">{t('paywall.retry')}</Text>
        </Pressable>

        <Pressable className="mt-4 py-2" onPress={handleGoBack}>
          <Text className="text-primary font-medium">{t('common.goBack')}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  // Fallback (shouldn't reach here normally)
  return null;
}
