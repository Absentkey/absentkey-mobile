import { initLanguage } from '@/i18n';
import '@/polyfills';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { Outfit_400Regular, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import { ShareIntentProvider } from 'expo-share-intent';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { UpdateErrorFallback } from '@/components/UpdateErrorFallback';
import { AuthProvider, SecretsProvider, SubscriptionProvider, useAuth } from '@/context';
import { useShareIntentHandler } from '@/hooks/useShareIntentHandler';
import { initCrypto } from '@/lib/crypto';
import { env } from '@/lib/env';
import {
  configureNotificationHandler,
  setupNotificationListeners,
} from '@/lib/notification-handlers';
import { registerForPushNotifications } from '@/lib/push-notifications';
import { configureSocialAuth } from '@/lib/social-auth';
import { checkForPostUpdateCrash } from '@/lib/update-recovery';
import { markBootSuccess, useOTAUpdates } from '@/lib/updates';
import '../global.css';

try {
  SplashScreen.preventAutoHideAsync();
} catch (err) {
  console.warn('[SplashScreen] preventAutoHideAsync failed:', err);
}

// Initialize crypto library once at app startup
let cryptoInitPromise: Promise<void> | null = null;
function ensureCryptoInit() {
  if (!cryptoInitPromise) {
    cryptoInitPromise = initCrypto();
  }
  return cryptoInitPromise;
}

function RootLayoutNav() {
  const { isAuthenticated, isLoading: isAuthLoading, needsKeyCreation, needsRecovery } = useAuth();
  const [isCryptoReady, setIsCryptoReady] = useState(false);
  const [isLanguageReady, setIsLanguageReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  // Check for OTA crash loop on startup — must run before other init
  useEffect(() => {
    checkForPostUpdateCrash();
  }, []);

  // Initialize crypto once during app startup
  useEffect(() => {
    ensureCryptoInit()
      .then(() => setIsCryptoReady(true))
      .catch((err) => {
        console.error('[CryptoInit] Failed:', err);
        // Still mark ready so the app doesn't hang on splash forever.
        // Crypto operations will fail individually with clear errors.
        setIsCryptoReady(true);
      });
  }, []);

  // Load persisted language preference (gated on splash screen)
  useEffect(() => {
    initLanguage()
      .then(() => setIsLanguageReady(true))
      .catch((err) => {
        console.error('[LanguageInit] Failed:', err);
        // Fall back to default language — app is still usable.
        setIsLanguageReady(true);
      });
  }, []);

  // Configure push notifications
  useEffect(() => {
    configureNotificationHandler();
    const cleanup = setupNotificationListeners();
    return cleanup;
  }, []);

  // Configure Google Sign In
  useEffect(() => {
    try {
      configureSocialAuth(env.googleWebClientId, env.googleIosClientId);
    } catch (err) {
      console.error('[SocialAuth] Configuration failed:', err);
      // Social login will be unavailable but app won't crash.
    }
  }, []);

  // Register for push notifications when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);

  // Controlled OTA update lifecycle
  useOTAUpdates();

  // Mark boot as successful once splash is hidden (all init complete)
  useEffect(() => {
    if (fontsLoaded && isCryptoReady && isLanguageReady) {
      markBootSuccess();
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isCryptoReady, isLanguageReady]);

  // Share intent: collect from native/library, gate on auth, navigate
  useShareIntentHandler({ isAuthenticated, needsKeyCreation, needsRecovery });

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

export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  return <UpdateErrorFallback error={error} retry={retry} />;
}

export default function RootLayout() {
  return (
    <ShareIntentProvider>
      <SafeAreaProvider>
        <SecretsProvider>
          <AuthProvider>
            <SubscriptionProvider>
              <RootLayoutNav />
            </SubscriptionProvider>
          </AuthProvider>
        </SecretsProvider>
      </SafeAreaProvider>
    </ShareIntentProvider>
  );
}
