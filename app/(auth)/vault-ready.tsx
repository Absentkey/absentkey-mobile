import { BrandMark } from "@/components/ui/BrandMark";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import {
  authenticateWithDeviceCredential,
  authenticate as biometricAuth,
  getDeviceSecurityLevel,
} from "@/lib/biometric";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AppState,
  type AppStateStatus,
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function VaultReadyScreen() {
  const { t } = useTranslation();
  const { deviceSecurityLevel, setBiometricEnabled, unlockLocalVault } =
    useAuth();
  const posthog = usePostHog();
  const captureError = useCaptureError("vault_ready");
  const insets = useSafeAreaInsets();
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const armedRef = useRef(false);
  armedRef.current = armed;
  const [securityLevel, setSecurityLevel] = useState(deviceSecurityLevel);
  const securityLevelRef = useRef(deviceSecurityLevel);
  securityLevelRef.current = securityLevel;
  const armDetectedDeviceLock = useCallback(
    async (source: "mount" | "settings") => {
      if (armedRef.current) return;
      const stored = await setBiometricEnabled(true);
      if (!stored) {
        setError(t("common.error"));
        return;
      }
      setArmed(true);
      posthog.capture("device_lock_armed", {
        source,
      });
    },
    [posthog, setBiometricEnabled, t],
  );
  useEffect(() => {
    let cancelled = false;
    getDeviceSecurityLevel()
      .then(async (level) => {
        if (cancelled) return;
        setSecurityLevel(level);
        if (level !== "none") await armDetectedDeviceLock("mount");
      })
      .catch((err) => {
        if (!cancelled) captureError(err, setError);
      });
    return () => {
      cancelled = true;
    };
  }, [armDetectedDeviceLock, captureError]);
  useEffect(() => {
    if (deviceSecurityLevel !== "none") setSecurityLevel(deviceSecurityLevel);
  }, [deviceSecurityLevel]);
  useEffect(() => {
    posthog.capture("device_lock_gate_shown");
  }, []);
  useEffect(() => {
    function handleAppStateChange(next: AppStateStatus) {
      if (next !== "active") return;
      if (securityLevelRef.current !== "none") return;
      getDeviceSecurityLevel()
        .then(async (level) => {
          if (level === "none") return;
          setSecurityLevel(level);
          await armDetectedDeviceLock("settings");
        })
        .catch((err) => captureError(err, setError));
    }
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [armDetectedDeviceLock, captureError]);
  function handleCreateAccount() {
    posthog.capture("final_page_create_account_tapped");
    router.push("/(auth)/register");
  }
  async function handleTurnOnDeviceLock() {
    setError(null);
    if (securityLevel === "none") {
      posthog.capture("device_lock_settings_opened");
      try {
        await Linking.openSettings();
      } catch (err) {
        captureError(err, setError);
      }
      return;
    }
    try {
      const result =
        securityLevel === "biometric"
          ? await biometricAuth(t("vaultReady.armPrompt"))
          : await authenticateWithDeviceCredential(t("vaultReady.armPrompt"));
      if (!result.success) {
        if (!result.cancelled && result.error) {
          setError(t("common.error"));
        }
        return;
      }
      const stored = await setBiometricEnabled(true);
      if (!stored) {
        setError(t("common.error"));
        return;
      }
      setArmed(true);
      posthog.capture("device_lock_armed", {
        source: "prompt",
      });
    } catch (err) {
      captureError(err, setError);
    }
  }
  async function handleContinueLocal() {
    if (!armed) return;
    posthog.capture("final_page_continue_local_tapped");
    try {
      await unlockLocalVault();
    } catch (err) {
      captureError(err, setError);
    }
  }
  const showSettingsLabel = securityLevel === "none" && !armed;
  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: insets.top + 8,
        paddingBottom: Math.max(insets.bottom, 16) + 16,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View className="items-center">
        <BrandMark />
      </View>

      <View
        className="flex-1 justify-center"
        style={{
          paddingVertical: 24,
        }}
      >
        <ErrorBanner error={error} />

        <Text
          className="text-text font-sans-bold"
          style={{
            fontSize: 24,
            lineHeight: 31,
          }}
        >
          {t("vaultReady.headline")}
        </Text>
        <Text
          className="text-text-secondary font-sans"
          style={{
            fontSize: 15,
            lineHeight: 22,
            marginTop: 8,
          }}
        >
          {t("vaultReady.supporting")}
        </Text>

        {}
        <Pressable
          testID="vault-ready-create-account"
          accessibilityRole="button"
          className="bg-primary rounded-lg flex-row items-center justify-center"
          style={{
            height: 56,
            marginTop: 32,
          }}
          onPress={handleCreateAccount}
        >
          <Text className="text-white text-[17px] font-sans-bold">
            {t("vaultReady.createAccount")}
          </Text>
        </Pressable>
        <Text
          className="text-text-secondary font-sans self-center"
          style={{
            fontSize: 13,
            marginTop: 8,
          }}
        >
          {t("vaultReady.createAccountSub")}
        </Text>

        {}
        <View
          className="flex-row items-center"
          style={{
            marginVertical: 24,
          }}
        >
          <View className="flex-1 h-px bg-border" />
          <Text
            className="text-text-muted font-sans"
            style={{
              fontSize: 13,
              marginHorizontal: 12,
            }}
          >
            {t("vaultReady.divider")}
          </Text>
          <View className="flex-1 h-px bg-border" />
        </View>

        {}
        <Text
          className="text-text font-sans-medium"
          style={{
            fontSize: 18,
            lineHeight: 23,
          }}
        >
          {t("vaultReady.keepLocalTitle")}
        </Text>
        <Text
          className="text-text-secondary font-sans"
          style={{
            fontSize: 15,
            lineHeight: 22,
            marginTop: 8,
          }}
        >
          {t("vaultReady.keepLocalBody")}
        </Text>

        {}
        <Pressable
          testID="vault-ready-turn-on-device-lock"
          accessibilityRole="button"
          accessibilityState={{
            disabled: armed,
          }}
          className="rounded-lg flex-row items-center justify-center border border-border bg-surface"
          style={{
            height: 52,
            marginTop: 20,
            opacity: armed ? 0.6 : 1,
          }}
          onPress={handleTurnOnDeviceLock}
          disabled={armed}
        >
          <Ionicons
            name={armed ? "checkmark-circle" : "lock-closed-outline"}
            size={18}
            color={armed ? COLORS.success : COLORS.text}
          />
          <Text
            className="text-text text-[15px] font-sans-medium"
            style={{
              marginLeft: 8,
            }}
          >
            {armed
              ? t("vaultReady.deviceLockArmed")
              : showSettingsLabel
                ? t("vaultReady.openSettings")
                : t("vaultReady.turnOnDeviceLock")}
          </Text>
        </Pressable>

        {showSettingsLabel ? (
          <Text
            className="text-text-secondary font-sans"
            style={{
              fontSize: 13,
              lineHeight: 19,
              marginTop: 8,
            }}
          >
            {t("vaultReady.noDeviceSecurityHint")}
          </Text>
        ) : null}

        <Pressable
          testID="vault-ready-continue-local"
          accessibilityRole="button"
          accessibilityState={{
            disabled: !armed,
          }}
          className="bg-primary rounded-lg flex-row items-center justify-center"
          style={{
            height: 56,
            marginTop: 16,
            opacity: armed ? 1 : 0.4,
          }}
          onPress={handleContinueLocal}
          disabled={!armed}
        >
          <Text className="text-white text-[17px] font-sans-bold">
            {t("vaultReady.continueLocal")}
          </Text>
        </Pressable>

        {!armed ? (
          <Text
            className="text-text-secondary font-sans self-center"
            style={{
              fontSize: 13,
              lineHeight: 19,
              marginTop: 8,
            }}
          >
            {t("vaultReady.continueDisabledReason")}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
