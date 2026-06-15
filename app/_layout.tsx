import { initLanguage } from "@/i18n";
import "@/polyfills";
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from "@expo-google-fonts/jetbrains-mono";
import {
  Outfit_400Regular,
  Outfit_600SemiBold,
  Outfit_700Bold,
  useFonts,
} from "@expo-google-fonts/outfit";
import { Directory, Paths } from "expo-file-system";
import { Stack } from "expo-router";
import { ShareIntentProvider } from "expo-share-intent";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { PostHogProvider, usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BiometricNudgeModal } from "@/components/BiometricNudgeModal";
import { PostHogIdentity } from "@/components/PostHogIdentity";
import { UpdateErrorFallback } from "@/components/UpdateErrorFallback";
import { COLORS } from "@/constants/theme-colors";
import {
  AuthProvider,
  ConnectivityProvider,
  SecretsProvider,
  SubscriptionProvider,
  useAuth,
} from "@/context";
import { useShareIntentHandler } from "@/hooks/useShareIntentHandler";
import { initCrypto } from "@/lib/crypto";
import { reconcileOrphanTempBlobs } from "@/lib/db/blob-storage";
import { runMigrations } from "@/lib/db/client";
import { env } from "@/lib/env";
import {
  configureNotificationHandler,
  setupNotificationListeners,
} from "@/lib/notification-handlers";
import { registerForPushNotifications } from "@/lib/push-notifications";
import { configureSocialAuth } from "@/lib/social-auth";
import { checkForPostUpdateCrash } from "@/lib/update-recovery";
import { markBootSuccess, useOTAUpdates } from "@/lib/updates";
import "../global.css";
try {
  SplashScreen.preventAutoHideAsync();
} catch (err) {
  console.warn("[SplashScreen] preventAutoHideAsync failed:", err);
}
let cryptoInitPromise: Promise<void> | null = null;
function ensureCryptoInit() {
  if (!cryptoInitPromise) {
    cryptoInitPromise = initCrypto();
  }
  return cryptoInitPromise;
}
function GlobalPostAuthNudges() {
  const {
    isAuthenticated,
    pendingBiometricNudge,
    deviceSecurityLevel,
    dismissBiometricNudge,
    setBiometricEnabled,
    needsKeyCreation,
    needsKeyConflict,
    needsRecovery,
    user,
  } = useAuth();
  const posthog = usePostHog();
  const ready =
    isAuthenticated &&
    pendingBiometricNudge &&
    !needsKeyCreation &&
    !needsKeyConflict &&
    !needsRecovery &&
    user?.name != null;
  useEffect(() => {
    if (ready) {
      posthog.capture("device_security_nudge_shown", {
        type:
          deviceSecurityLevel === "biometric"
            ? "biometric"
            : "device_credential",
      });
    }
  }, [ready]);
  async function handleConfirm() {
    const ok = await setBiometricEnabled(true);
    if (!ok) {
      posthog.capture("biometric_setup_failed", {
        source: "post_auth_nudge",
      });
    } else {
      posthog.capture("device_security_nudge_confirmed", {
        type:
          deviceSecurityLevel === "biometric"
            ? "biometric"
            : "device_credential",
      });
    }
    dismissBiometricNudge();
  }
  function handleSkip() {
    posthog.capture("device_security_nudge_skipped", {
      type:
        deviceSecurityLevel === "biometric" ? "biometric" : "device_credential",
    });
    dismissBiometricNudge();
  }
  return (
    <BiometricNudgeModal
      visible={ready}
      deviceSecurityLevel={deviceSecurityLevel}
      onConfirm={handleConfirm}
      onSkip={handleSkip}
      testID="biometric-nudge-modal"
    />
  );
}
function RootLayoutNav() {
  const {
    isAuthenticated,
    localVaultUnlocked,
    isLoading: isAuthLoading,
    needsKeyCreation,
    needsRecovery,
  } = useAuth();
  const [isCryptoReady, setIsCryptoReady] = useState(false);
  const [isDbReady, setIsDbReady] = useState(false);
  const [isLanguageReady, setIsLanguageReady] = useState(false);
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_600SemiBold,
    Outfit_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });
  useEffect(() => {
    checkForPostUpdateCrash();
  }, []);
  useEffect(() => {
    try {
      const secretsCache = new Directory(Paths.cache, "secrets");
      if (secretsCache.exists) secretsCache.delete();
      const exportsCache = new Directory(Paths.cache, "exports");
      if (exportsCache.exists) exportsCache.delete();
    } catch {}
  }, []);
  useEffect(() => {
    ensureCryptoInit()
      .then(() => setIsCryptoReady(true))
      .catch((err) => {
        console.error("[CryptoInit] Failed:", err);
        setIsCryptoReady(true);
      });
  }, []);
  useEffect(() => {
    runMigrations()
      .then(() => {
        try {
          reconcileOrphanTempBlobs();
        } catch (err) {
          console.warn("[BlobReconcile] Failed:", err);
        }
        setIsDbReady(true);
      })
      .catch((err) => {
        console.error("[DbMigrations] Failed:", err);
        setIsDbReady(true);
      });
  }, []);
  useEffect(() => {
    initLanguage()
      .then(() => setIsLanguageReady(true))
      .catch((err) => {
        console.error("[LanguageInit] Failed:", err);
        setIsLanguageReady(true);
      });
  }, []);
  useEffect(() => {
    configureNotificationHandler();
    const cleanup = setupNotificationListeners();
    return cleanup;
  }, []);
  useEffect(() => {
    try {
      configureSocialAuth(env.googleWebClientId, env.googleIosClientId);
    } catch (err) {
      console.error("[SocialAuth] Configuration failed:", err);
    }
  }, []);
  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications();
    }
  }, [isAuthenticated]);
  useOTAUpdates();
  useEffect(() => {
    if (fontsLoaded && isCryptoReady && isDbReady && isLanguageReady) {
      markBootSuccess();
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isCryptoReady, isDbReady, isLanguageReady]);
  useShareIntentHandler({
    isAuthenticated,
    needsKeyCreation,
    needsRecovery,
  });
  if (
    !fontsLoaded ||
    isAuthLoading ||
    !isCryptoReady ||
    !isDbReady ||
    !isLanguageReady
  ) {
    return (
      <View className="flex-1 items-center justify-center ">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }
  const showApp = isAuthenticated || localVaultUnlocked;
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      >
        {showApp ? (
          <Stack.Screen name="(app)" />
        ) : (
          <Stack.Screen name="(auth)" />
        )}
      </Stack>
      <GlobalPostAuthNudges />
    </>
  );
}
export function ErrorBoundary({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return <UpdateErrorFallback error={error} retry={retry} />;
}
export default function RootLayout() {
  return (
    <PostHogProvider
      apiKey="phc_MNVWQc2XCnKNFHplrKiSnTJEj2nKgGGVdWOQajzGEhX"
      options={{
        host: "https://t.absentkey.com",
      }}
    >
      <ShareIntentProvider>
        <SafeAreaProvider>
          <ConnectivityProvider>
            <SecretsProvider>
              <AuthProvider>
                <PostHogIdentity />
                <SubscriptionProvider>
                  <RootLayoutNav />
                </SubscriptionProvider>
              </AuthProvider>
            </SecretsProvider>
          </ConnectivityProvider>
        </SafeAreaProvider>
      </ShareIntentProvider>
    </PostHogProvider>
  );
}
