import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { getStoredLanguage, setLanguage, SUPPORTED_LANGUAGES } from "@/i18n";
import { type NotificationPreferences } from "@/lib/api/core";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/lib/api/users";
import { Ionicons } from "@expo/vector-icons";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AccountSection } from "../../../components/settings/AccountSection";
import { LanguagePickerModal } from "../../../components/settings/LanguagePickerModal";
export default function SettingsScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    user,
    signOut,
    deviceSecurityLevel,
    biometricEnabled,
    setBiometricEnabled,
  } = useAuth();
  const isLocalVault = !user;
  const signOutLabel = isLocalVault
    ? t("settings.accountSection.eraseDevice")
    : t("settings.signOut");
  const posthog = usePostHog();
  const captureError = useCaptureError("settings");
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [biometricSaving, setBiometricSaving] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<string>("system");
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (user == null) {
      setPrefsLoading(false);
    } else {
      (async () => {
        try {
          const data = await getNotificationPreferences();
          setPrefs(data);
        } catch (err) {
          console.error("Failed to load prefs:", err);
          captureError(err, () => {});
        } finally {
          setPrefsLoading(false);
        }
      })();
    }
    getStoredLanguage().then(setCurrentLanguage);
  }, []);
  const toggleBiometric = async () => {
    if (biometricSaving) return;
    const newValue = !biometricEnabled;
    setBiometricSaving(true);
    setError(null);
    try {
      await setBiometricEnabled(newValue);
      posthog.capture("device_security_toggled", {
        enabled: newValue,
        type:
          deviceSecurityLevel === "biometric"
            ? "biometric"
            : "device_credential",
      });
    } catch (err) {
      console.error("Failed to toggle biometric:", err);
      captureError(err, () => setError(t("biometric.authFailed")));
    } finally {
      setBiometricSaving(false);
    }
  };
  const togglePreference = async (
    key: "emailEnabled" | "pushEnabled" | "marketingEnabled",
  ) => {
    if (!prefs || prefsSaving) return;
    const newValue = !prefs[key];
    if (!newValue && (key === "emailEnabled" || key === "pushEnabled")) {
      const otherKey = key === "emailEnabled" ? "pushEnabled" : "emailEnabled";
      if (!prefs[otherKey]) {
        setError(t("settings.atLeastOneChannel"));
        return;
      }
    }
    setError(null);
    setPrefs({
      ...prefs,
      [key]: newValue,
    });
    setPrefsSaving(true);
    try {
      const updated = await updateNotificationPreferences({
        [key]: newValue,
      });
      setPrefs(updated);
    } catch (err) {
      setPrefs(prefs);
      console.error("Failed to update preference:", err);
      captureError(err, () => {});
    } finally {
      setPrefsSaving(false);
    }
  };
  const handleLanguageSelect = async (code: string) => {
    const success = await setLanguage(code);
    if (success) {
      setCurrentLanguage(code);
    } else {
      setError(t("settings.loadError"));
    }
  };
  const getLanguageDisplayName = (): string => {
    if (currentLanguage === "system") return t("settings.languageSystem");
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage);
    return lang?.native ?? currentLanguage;
  };
  return (
    <View testID="settings-screen" className="flex-1">
      <ScreenHeader title={t("settings.title")} />
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: Math.max(insets.bottom, 16) + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {}
        <AccountSection />

        {}
        {error && (
          <Pressable
            className="bg-red-50 rounded-xl p-3 mb-4 flex-row items-center border border-red-100"
            onPress={() => setError(null)}
          >
            <Ionicons
              name="alert-circle"
              size={18}
              color={COLORS.destructive}
            />
            <Text className="text-red-600 text-sm ml-2 flex-1">{error}</Text>
            <Ionicons name="close" size={16} color={COLORS.destructive} />
          </Pressable>
        )}

        {}
        {deviceSecurityLevel !== "none" && (
          <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
            <View className="px-5 py-4 border-b border-gray-100">
              <View className="flex-row items-center">
                <Ionicons
                  name="shield-checkmark"
                  size={20}
                  color={COLORS.primary}
                />
                <Text className="text-text font-semibold ml-2">
                  {t("biometric.security")}
                </Text>
              </View>
            </View>

            {}
            <View className="px-5 py-4 flex-row items-center justify-between">
              <View className="flex-1 mr-3">
                <Text className="text-text font-medium">
                  {deviceSecurityLevel === "biometric"
                    ? t("biometric.useBiometric")
                    : t("biometric.useDeviceCredentials")}
                </Text>
                <Text className="text-text-secondary text-sm">
                  {t("biometric.useDeviceSecurity")}
                </Text>
              </View>
              <Switch
                testID="biometric-toggle"
                value={biometricEnabled}
                onValueChange={toggleBiometric}
                disabled={biometricSaving}
                trackColor={{
                  false: COLORS.track,
                  true: COLORS.primary,
                }}
                thumbColor={COLORS.onPrimary}
              />
            </View>
          </View>
        )}

        {}
        <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
          <View className="px-5 py-4 border-b border-gray-100">
            <View className="flex-row items-center">
              <Ionicons name="globe-outline" size={20} color={COLORS.primary} />
              <Text className="text-text font-semibold ml-2">
                {t("settings.preferences")}
              </Text>
            </View>
          </View>

          <Pressable
            testID="language-row"
            onPress={() => setLanguageModalVisible(true)}
            className="px-5 py-4 flex-row items-center justify-between active:bg-gray-50"
          >
            <View className="flex-1 mr-3">
              <Text className="text-text font-medium">
                {t("settings.language")}
              </Text>
              <Text className="text-text-secondary text-sm mt-0.5">
                {t("settings.languageDesc")}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Text className="text-text-secondary text-sm">
                {getLanguageDisplayName()}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.textMuted}
              />
            </View>
          </Pressable>
        </View>

        {}
        {user != null && (
          <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
            <View className="px-5 py-4 border-b border-gray-100">
              <View className="flex-row items-center">
                <Ionicons
                  name="notifications"
                  size={20}
                  color={COLORS.primary}
                />
                <Text className="text-text font-semibold ml-2">
                  {t("settings.notifications")}
                </Text>
              </View>
            </View>

            {prefsLoading ? (
              <View className="py-6">
                <ActivityIndicator color={COLORS.primary} />
              </View>
            ) : prefs ? (
              <>
                {}
                <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
                  <View className="flex-1 mr-3">
                    <Text className="text-text font-medium">
                      {t("settings.emailNotifications")}
                    </Text>
                    <Text className="text-text-secondary text-sm">
                      {t("settings.emailNotificationsDesc")}
                    </Text>
                  </View>
                  <Switch
                    value={prefs.emailEnabled}
                    onValueChange={() => togglePreference("emailEnabled")}
                    disabled={prefsSaving}
                    trackColor={{
                      false: COLORS.track,
                      true: COLORS.primary,
                    }}
                    thumbColor={COLORS.onPrimary}
                  />
                </View>

                {}
                <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
                  <View className="flex-1 mr-3">
                    <Text className="text-text font-medium">
                      {t("settings.pushNotifications")}
                    </Text>
                    <Text className="text-text-secondary text-sm">
                      {t("settings.pushNotificationsDesc")}
                    </Text>
                  </View>
                  <Switch
                    value={prefs.pushEnabled}
                    onValueChange={() => togglePreference("pushEnabled")}
                    disabled={prefsSaving}
                    trackColor={{
                      false: COLORS.track,
                      true: COLORS.primary,
                    }}
                    thumbColor={COLORS.onPrimary}
                  />
                </View>

                {}
                <View className="px-5 py-4 flex-row items-center justify-between">
                  <View className="flex-1 mr-3">
                    <Text className="text-text font-medium">
                      {t("settings.marketingEmails")}
                    </Text>
                    <Text className="text-text-secondary text-sm">
                      {t("settings.marketingEmailsDesc")}
                    </Text>
                  </View>
                  <Switch
                    value={prefs.marketingEnabled}
                    onValueChange={() => togglePreference("marketingEnabled")}
                    disabled={prefsSaving}
                    trackColor={{
                      false: COLORS.track,
                      true: COLORS.primary,
                    }}
                    thumbColor={COLORS.onPrimary}
                  />
                </View>
              </>
            ) : (
              <Text className="text-text-secondary p-5">
                {t("settings.loadError")}
              </Text>
            )}
          </View>
        )}

        {}
        <Pressable
          testID="sign-out-button"
          className="bg-surface px-6 py-4 rounded-xl flex-row items-center justify-center"
          onPress={() => setShowSignOutModal(true)}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={COLORS.destructive}
          />
          <Text className="text-destructive font-semibold ml-2">
            {signOutLabel}
          </Text>
        </Pressable>
      </ScrollView>

      {}
      <LanguagePickerModal
        visible={languageModalVisible}
        onClose={() => setLanguageModalVisible(false)}
        currentLanguage={currentLanguage}
        onSelect={handleLanguageSelect}
      />

      {}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showSignOutModal}
        onRequestClose={() => setShowSignOutModal(false)}
      >
        <Pressable
          className="flex-1 bg-black/50 justify-center items-center p-6"
          onPress={() => setShowSignOutModal(false)}
        >
          <Pressable
            className="bg-white rounded-2xl w-full p-6 shadow-xl"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="items-center mb-4">
              <Ionicons
                name="log-out-outline"
                size={60}
                color={COLORS.illustration.destructive}
                style={{
                  marginBottom: 16,
                }}
              />
              <Text className="text-xl font-bold text-gray-900 text-center">
                {signOutLabel}
              </Text>
            </View>

            <Text className="text-gray-600 text-center leading-6 mb-6">
              {}
              {isLocalVault
                ? t("welcomeBack.startOverBody")
                : t("settings.signOutWarning")}
            </Text>

            <View className="flex-row gap-3">
              <Pressable
                className="flex-1 bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
                onPress={() => setShowSignOutModal(false)}
              >
                <Text className="text-gray-700 font-semibold text-base">
                  {t("common.cancel")}
                </Text>
              </Pressable>

              <Pressable
                testID="confirm-sign-out-button"
                className="flex-1 bg-red-500 rounded-xl p-4 items-center shadow-sm active:bg-red-600"
                onPress={() => {
                  setShowSignOutModal(false);
                  signOut();
                }}
              >
                <Text className="text-white font-semibold text-base">
                  {signOutLabel}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
