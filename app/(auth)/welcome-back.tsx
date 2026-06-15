import { ConfirmationModal } from "@/components/ConfirmationModal";
import { BrandMark } from "@/components/ui/BrandMark";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import {
  authenticateWithDeviceCredential,
  authenticate as biometricAuth,
} from "@/lib/biometric";
import { SocialAuthCancelled } from "@/lib/social-auth";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const PASSWORD_BLOCK_HEIGHT = 70;
const TRANSITION_MS = 220;
const SCREEN_HORIZONTAL_PADDING = 24;
const TAB_ROW_INNER_PADDING = 4;
type UnlockMethod = "biometric" | "pin" | "password";
type GreetingKey = "greetingMorning" | "greetingAfternoon" | "greetingEvening";
function pickGreetingKey(): GreetingKey {
  const hour = new Date().getHours();
  if (hour < 12) return "greetingMorning";
  if (hour < 18) return "greetingAfternoon";
  return "greetingEvening";
}
function firstNameOf(name: string | null | undefined): string {
  if (!name?.trim()) return "";
  return name.trim().split(/\s+/)[0];
}
export default function WelcomeBackScreen() {
  const { t } = useTranslation();
  const {
    user,
    storedName,
    unlockWithPassword,
    unlockWithDeviceSecurity,
    unlockWithSocial,
    unlockLocalVault,
    signOut,
    hasSession,
    hasLocalVault,
    biometricEnabled,
    biometricType,
    authProvider,
    deviceSecurityLevel,
  } = useAuth();
  const posthog = usePostHog();
  const captureError = useCaptureError("unlock");
  const insets = useSafeAreaInsets();
  const isLocalUnlock = hasLocalVault && !hasSession;
  const isEmailAuth = !authProvider || authProvider === "email";
  const biometricAvailable =
    biometricEnabled && deviceSecurityLevel === "biometric";
  const pinAvailable =
    biometricEnabled && deviceSecurityLevel === "device_credential";
  const isFaceId = biometricType === "face";
  const defaultMethod: UnlockMethod = biometricAvailable
    ? "biometric"
    : pinAvailable
      ? "pin"
      : "password";
  const [activeMethod, setActiveMethod] = useState<UnlockMethod>(defaultMethod);
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showStartOver, setShowStartOver] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  useEffect(() => {
    if (isLocalUnlock) return;
    if (activeMethod !== "biometric" && activeMethod !== "pin") return;
    const timer = setTimeout(() => {
      if (biometricEnabled && deviceSecurityLevel !== "none") {
        handleDeviceUnlock();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [deviceSecurityLevel, biometricEnabled, activeMethod, isLocalUnlock]);
  useEffect(() => {
    if (!isLocalUnlock) return;
    if (deviceSecurityLevel === "none") return;
    const timer = setTimeout(() => {
      handleLocalUnlock();
    }, 100);
    return () => clearTimeout(timer);
  }, [deviceSecurityLevel, isLocalUnlock]);
  async function handleDeviceUnlock() {
    setError("");
    try {
      const isBiometric = deviceSecurityLevel === "biometric";
      const result = isBiometric
        ? await biometricAuth(t("welcomeBack.unlockPrompt"))
        : await authenticateWithDeviceCredential(
            t("welcomeBack.deviceUnlockPrompt"),
          );
      if (result.success) {
        await unlockWithDeviceSecurity();
        posthog.capture("app_unlocked", {
          method: isBiometric ? "biometric" : "device_credential",
        });
      }
    } catch (err) {
      captureError(err, setError);
    }
  }
  async function handleLocalUnlock() {
    setError("");
    try {
      const isBiometric = deviceSecurityLevel === "biometric";
      const result = isBiometric
        ? await biometricAuth(t("welcomeBack.unlockPrompt"))
        : await authenticateWithDeviceCredential(
            t("welcomeBack.deviceUnlockPrompt"),
          );
      if (result.success) {
        await unlockLocalVault();
        posthog.capture("app_unlocked", {
          method: isBiometric ? "biometric" : "device_credential",
          vault: "local",
        });
      }
    } catch (err) {
      captureError(err, setError);
    }
  }
  async function handleLocalOpenNoLock() {
    setError("");
    try {
      await unlockLocalVault();
      posthog.capture("app_unlocked", {
        method: "no_lock",
        vault: "local",
      });
    } catch (err) {
      captureError(err, setError);
    }
  }
  async function handleStartOver() {
    setIsErasing(true);
    try {
      await signOut();
    } catch (err) {
      setIsErasing(false);
      captureError(err, setError);
    }
  }
  async function handlePasswordUnlock() {
    setError("");
    if (!password) {
      setError(t("errors.fillAllFields"));
      return;
    }
    setIsLoading(true);
    try {
      await unlockWithPassword(password);
      posthog.capture("app_unlocked", {
        method: "password",
      });
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleSocialUnlock(provider: "google" | "apple") {
    setError("");
    setIsLoading(true);
    try {
      await unlockWithSocial(provider);
      posthog.capture("app_unlocked", {
        method: provider,
      });
    } catch (err) {
      if (err instanceof SocialAuthCancelled) return;
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  async function handleNotYou() {
    await signOut();
    router.replace("/(auth)");
  }
  async function handlePrimaryAction() {
    if (activeMethod === "biometric" || activeMethod === "pin") {
      await handleDeviceUnlock();
      return;
    }
    if (isEmailAuth) {
      await handlePasswordUnlock();
    } else if (authProvider === "google" || authProvider === "apple") {
      await handleSocialUnlock(authProvider);
    }
  }
  const displayName = useMemo(
    () => firstNameOf(user?.name ?? storedName),
    [user?.name, storedName],
  );
  const biometricTabLabel = isFaceId
    ? t("welcomeBack.tabFaceId")
    : t("welcomeBack.tabFingerprint");
  const biometricTabIcon: keyof typeof Ionicons.glyphMap = isFaceId
    ? "scan-outline"
    : "finger-print-outline";
  const passwordTabLabel = isEmailAuth
    ? t("welcomeBack.tabPassword")
    : authProvider === "google"
      ? "Google"
      : "Apple";
  const passwordTabIcon: keyof typeof Ionicons.glyphMap = isEmailAuth
    ? "lock-closed-outline"
    : authProvider === "google"
      ? "logo-google"
      : "logo-apple";
  let primaryLabel: string;
  let primaryIcon: keyof typeof Ionicons.glyphMap;
  if (activeMethod === "biometric") {
    primaryLabel = isFaceId
      ? t("welcomeBack.unlockWithFaceId")
      : t("welcomeBack.unlockWithFingerprint");
    primaryIcon = isFaceId ? "scan-outline" : "finger-print";
  } else if (activeMethod === "pin") {
    primaryLabel = t("welcomeBack.unlockWithDevicePin");
    primaryIcon = "keypad-outline";
  } else if (isEmailAuth) {
    primaryLabel = t("welcomeBack.unlockWithPassword");
    primaryIcon = "lock-closed-outline";
  } else {
    primaryLabel = t("welcomeBack.signInWith", {
      provider: authProvider === "google" ? "Google" : "Apple",
    });
    primaryIcon = authProvider === "google" ? "logo-google" : "logo-apple";
  }
  const tabs: {
    key: UnlockMethod;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    enabled: boolean;
    testID: string;
  }[] = [
    {
      key: "biometric",
      label: biometricTabLabel,
      icon: biometricTabIcon,
      enabled: biometricAvailable,
      testID: "method-tab-biometric",
    },
    {
      key: "pin",
      label: t("welcomeBack.tabPin"),
      icon: "keypad-outline",
      enabled: pinAvailable,
      testID: "method-tab-pin",
    },
    {
      key: "password",
      label: passwordTabLabel,
      icon: passwordTabIcon,
      enabled: true,
      testID: "method-tab-password",
    },
  ];
  const isPasswordActive = activeMethod === "password" && isEmailAuth;
  const passwordRef = useRef<TextInput>(null);
  useEffect(() => {
    if (!isPasswordActive) return;
    const focusTimer = setTimeout(
      () => passwordRef.current?.focus(),
      TRANSITION_MS,
    );
    return () => clearTimeout(focusTimer);
  }, [isPasswordActive]);
  const tabWidth = useMemo(() => {
    const screenWidth = Dimensions.get("window").width;
    const tabRowInnerWidth =
      screenWidth - SCREEN_HORIZONTAL_PADDING * 2 - TAB_ROW_INNER_PADDING * 2;
    return tabRowInnerWidth / tabs.length;
  }, [tabs.length]);
  const activeTabIndex = tabs.findIndex((t) => t.key === activeMethod);
  const pillProgress = useSharedValue(activeTabIndex);
  useEffect(() => {
    pillProgress.value = withTiming(activeTabIndex, {
      duration: TRANSITION_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [activeTabIndex, pillProgress]);
  const pillStyle = useAnimatedStyle(() => ({
    width: tabWidth,
    transform: [
      {
        translateX: pillProgress.value * tabWidth,
      },
    ],
  }));
  if (isLocalUnlock) {
    const noDeviceLock = deviceSecurityLevel === "none";
    return (
      <>
        <KeyboardAwareScrollView
          className="flex-1 "
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: insets.top + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          enableOnAndroid={true}
        >
          <View className="flex-1">
            <View className="items-center">
              <BrandMark />
            </View>

            <View className="flex-1 items-center justify-center">
              <Image
                source={require("@/assets/images/splash-icon.png")}
                style={{
                  width: 168,
                  height: 168,
                  marginBottom: 28,
                }}
                resizeMode="contain"
              />
              <Text className="text-[22px] text-text-secondary font-sans-medium">
                {t(`welcomeBack.${pickGreetingKey()}`)}
              </Text>
              <Text
                className="text-text font-sans-bold mt-2"
                style={{
                  fontSize: 42,
                  letterSpacing: -0.8,
                  lineHeight: 48,
                }}
              >
                {t("welcomeBack.localTitle")}
              </Text>
            </View>

            <View>
              <ErrorBanner error={error} />

              {noDeviceLock && (
                <Text className="text-text-secondary text-[13px] font-sans text-center mb-3">
                  {t("welcomeBack.noLockNudge")}
                </Text>
              )}

              <Pressable
                testID="primary-unlock-button"
                className="bg-primary rounded-2xl flex-row items-center justify-center"
                onPress={
                  noDeviceLock ? handleLocalOpenNoLock : handleLocalUnlock
                }
                disabled={isErasing}
                style={{
                  opacity: isErasing ? 0.7 : 1,
                  height: 56,
                }}
              >
                <Ionicons
                  name={noDeviceLock ? "lock-open-outline" : primaryIcon}
                  size={20}
                  color={COLORS.onPrimary}
                />
                <Text className="text-white text-[17px] font-sans-bold ml-2">
                  {noDeviceLock
                    ? t("welcomeBack.openVault")
                    : t("welcomeBack.unlock")}
                </Text>
              </Pressable>

              <View className="mt-6 items-center">
                <Pressable
                  testID="local-start-over"
                  onPress={() => setShowStartOver(true)}
                >
                  <Text className="text-text-secondary text-[13px] font-sans">
                    {t("welcomeBack.startOver")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAwareScrollView>

        <ConfirmationModal
          visible={showStartOver}
          onClose={() => setShowStartOver(false)}
          onConfirm={handleStartOver}
          title={t("welcomeBack.startOverTitle")}
          message={t("welcomeBack.startOverBody")}
          confirmText={t("welcomeBack.startOverConfirm")}
          cancelText={t("common.cancel")}
          confirmStyle="destructive"
          isLoading={isErasing}
          icon="trash-outline"
          iconColor={COLORS.illustration.destructive}
          testID="local-start-over-confirm"
        />
      </>
    );
  }
  return (
    <KeyboardAwareScrollView
      className="flex-1 "
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: insets.top + 8,
        paddingBottom: Math.max(insets.bottom, 16) + 16,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      extraScrollHeight={20}
      enableOnAndroid={true}
    >
      <View className="flex-1">
        <View className="items-center">
          <BrandMark />
        </View>

        <View className="flex-1 items-center justify-center">
          <Image
            source={require("@/assets/images/splash-icon.png")}
            style={{
              width: 168,
              height: 168,
              marginBottom: 28,
            }}
            resizeMode="contain"
          />
          <Text className="text-[22px] text-text-secondary font-sans-medium">
            {t(`welcomeBack.${pickGreetingKey()}`)}
          </Text>
          {displayName ? (
            <Text
              className="text-text font-sans-bold mt-2"
              style={{
                fontSize: 42,
                letterSpacing: -0.8,
                lineHeight: 48,
              }}
            >
              {displayName}.
            </Text>
          ) : null}
        </View>

        <View>
          <ErrorBanner error={error} />

          {isPasswordActive && (
            <Animated.View
              entering={FadeIn.duration(TRANSITION_MS).easing(
                Easing.out(Easing.cubic),
              )}
              exiting={FadeOut.duration(TRANSITION_MS).easing(
                Easing.out(Easing.cubic),
              )}
              style={{
                height: PASSWORD_BLOCK_HEIGHT,
                marginBottom: 12,
                overflow: "hidden",
              }}
            >
              <TextInput
                ref={passwordRef}
                testID="password-input"
                className="bg-surface border border-border rounded-xl p-4 text-text text-base font-sans"
                value={password}
                onChangeText={setPassword}
                placeholder={t("common.yourPassword")}
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                editable={isPasswordActive}
                style={{
                  height: PASSWORD_BLOCK_HEIGHT - 12,
                }}
              />
            </Animated.View>
          )}

          <Pressable
            testID="primary-unlock-button"
            className="bg-primary rounded-2xl flex-row items-center justify-center"
            onPress={handlePrimaryAction}
            disabled={isLoading}
            style={{
              opacity: isLoading ? 0.7 : 1,
              height: 56,
            }}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.onPrimary} />
            ) : (
              <Animated.View
                key={`btn-${activeMethod}`}
                entering={FadeIn.duration(TRANSITION_MS).easing(
                  Easing.out(Easing.cubic),
                )}
                className="flex-row items-center"
              >
                <Ionicons
                  name={primaryIcon}
                  size={20}
                  color={COLORS.onPrimary}
                />
                <Text className="text-white text-[17px] font-sans-bold ml-2">
                  {primaryLabel}
                </Text>
              </Animated.View>
            )}
          </Pressable>

          <View className="flex-row mt-3 rounded-2xl p-1 bg-surface relative">
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: "absolute",
                  top: 4,
                  bottom: 4,
                  left: 4,
                  backgroundColor: "rgba(59, 91, 184, 0.1)",
                  borderRadius: 12,
                },
                pillStyle,
              ]}
            />
            {tabs.map((tab) => {
              const active = activeMethod === tab.key;
              const disabled = !tab.enabled;
              return (
                <Pressable
                  key={tab.key}
                  testID={tab.testID}
                  accessibilityRole="tab"
                  accessibilityState={{
                    selected: active,
                    disabled,
                  }}
                  className="flex-1 flex-row items-center justify-center"
                  style={{
                    paddingVertical: 10,
                    opacity: disabled ? 0.4 : 1,
                  }}
                  onPress={() => !disabled && setActiveMethod(tab.key)}
                  disabled={disabled}
                >
                  <Ionicons
                    name={tab.icon}
                    size={14}
                    color={active ? COLORS.primary : COLORS.textSecondary}
                  />
                  <Text
                    className="ml-1.5 text-[13px] font-sans"
                    style={{
                      color: active ? COLORS.primary : COLORS.textSecondary,
                      fontWeight: active ? "600" : "500",
                    }}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {isPasswordActive && (
            <Animated.View
              className="self-center mt-3"
              entering={FadeIn.duration(TRANSITION_MS)}
            >
              <Pressable onPress={() => router.push("/(auth)/forgot-password")}>
                <Text className="text-accent text-[13px] font-sans-medium">
                  {t("auth.forgotPassword")}
                </Text>
              </Pressable>
            </Animated.View>
          )}

          <View className="mt-6 items-center">
            <Pressable onPress={handleNotYou}>
              <Text className="text-text-secondary text-[13px] font-sans">
                {t("welcomeBack.notYou")}{" "}
                <Text className="text-accent font-sans-medium">
                  {t("welcomeBack.switchAccount")}
                </Text>
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}
