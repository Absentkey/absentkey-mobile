import { initLanguage } from '@/i18n';
import '@/polyfills';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, SecretsProvider, SubscriptionProvider, useAuth } from '@/context';
import { initCrypto } from '@/lib/crypto';
import {
  configureNotificationHandler,
  handleInitialNotification,
  setupNotificationListeners,
} from '@/lib/notification-handlers';
import { registerForPushNotifications } from '@/lib/push-notifications';
import '../global.css';

SplashScreen.preventAutoHideAsync();

// Initialize crypto library once at app startup
let cryptoInitPromise: Promise<void> | null = null;
function ensureCryptoInit() {
  if (!cryptoInitPromise) {
    cryptoInitPromise = initCrypto();
  }
  return cryptoInitPromise;
}

function RootLayoutNav() {
  const { isAuthenticated, isLoading: isAuthLoading, hasSession } = useAuth();
  const [isCryptoReady, setIsCryptoReady] = useState(false);
  const [isLanguageReady, setIsLanguageReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  // Initialize crypto once during app startup
  useEffect(() => {
    ensureCryptoInit().then(() => setIsCryptoReady(true));
  }, []);

  // Load persisted language preference (gated on splash screen)
  useEffect(() => {
    initLanguage().then(() => setIsLanguageReady(true));
  }, []);

  // Configure push notifications
  useEffect(() => {
    configureNotificationHandler();
    const cleanup = setupNotificationListeners();
    handleInitialNotification();
    return cleanup;
  }, []);

  // Register for push notifications when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (fontsLoaded && isCryptoReady && isLanguageReady) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isCryptoReady, isLanguageReady]);

  if (!fontsLoaded || isAuthLoading || !isCryptoReady || !isLanguageReady) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" color="#1E3A5F" />
      </View>
    );
  }

  // Routing logic:
  // - isAuthenticated: user has valid session and is unlocked → show app
  // - hasSession but !isAuthenticated: user has stored tokens but needs to unlock → show welcome-back
  // - !hasSession: no stored session → show auth (login/register)
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="(app)" />
        ) : (
          <Stack.Screen name="(auth)" />
        )}
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SecretsProvider>
        <AuthProvider>
          <SubscriptionProvider>
            <RootLayoutNav />
          </SubscriptionProvider>
        </AuthProvider>
      </SecretsProvider>
    </SafeAreaProvider>
  );
}
