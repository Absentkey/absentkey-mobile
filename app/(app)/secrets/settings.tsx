import { useAuth } from '@/context';
import { getStoredLanguage, setLanguage, SUPPORTED_LANGUAGES } from '@/i18n';
import { type NotificationPreferences } from '@/lib/api/core';
import {
    getNotificationPreferences,
    updateNotificationPreferences,
} from '@/lib/api/users';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Modal, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountSection } from '../../../components/settings/AccountSection';
import { LanguagePickerModal } from '../../../components/settings/LanguagePickerModal';

export default function SettingsScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const {
        user,
        signOut,
        biometricAvailable,
        biometricType,
        biometricEnabled,
        setBiometricEnabled,
    } = useAuth();
    const [showSignOutModal, setShowSignOutModal] = useState(false);
    const [biometricSaving, setBiometricSaving] = useState(false);
    const [currentLanguage, setCurrentLanguage] = useState<string>('system');
    const [languageModalVisible, setLanguageModalVisible] = useState(false);

    // Notification preferences state
    const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
    const [prefsLoading, setPrefsLoading] = useState(true);
    const [prefsSaving, setPrefsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadPreferences();
        getStoredLanguage().then(setCurrentLanguage);
    }, []);

    const loadPreferences = async () => {
        try {
            const data = await getNotificationPreferences();
            setPrefs(data);
        } catch (err) {
            console.error('Failed to load prefs:', err);
        } finally {
            setPrefsLoading(false);
        }
    };

    const toggleBiometric = async () => {
        if (!user?.id || biometricSaving) return;

        setBiometricSaving(true);
        setError(null);

        try {
            const success = await setBiometricEnabled(!biometricEnabled);
            if (!success && !biometricEnabled) {
                // Failed to enable - likely user cancelled biometric prompt
                setError(t('biometric.authFailed'));
            }
        } catch (err) {
            console.error('Failed to toggle biometric:', err);
            setError(t('biometric.authFailed'));
        } finally {
            setBiometricSaving(false);
        }
    };

    const getBiometricLabel = (): string => {
        switch (biometricType) {
            case 'face':
                return t('biometric.faceId');
            case 'fingerprint':
                return t('biometric.fingerprint');
            case 'iris':
                return t('biometric.iris');
            default:
                return t('biometric.useBiometric');
        }
    };

    const togglePreference = async (key: 'emailEnabled' | 'pushEnabled' | 'marketingEnabled') => {
        if (!prefs || prefsSaving) return;

        const newValue = !prefs[key];

        // Validation: Email veya Push en az biri açık olmalı
        if (!newValue && (key === 'emailEnabled' || key === 'pushEnabled')) {
            const otherKey = key === 'emailEnabled' ? 'pushEnabled' : 'emailEnabled';
            if (!prefs[otherKey]) {
                setError(t('settings.atLeastOneChannel'));
                return;
            }
        }

        // Clear any previous error
        setError(null);

        // Optimistic update
        setPrefs({ ...prefs, [key]: newValue });
        setPrefsSaving(true);

        try {
            const updated = await updateNotificationPreferences({ [key]: newValue });
            setPrefs(updated);
        } catch (err) {
            // Revert on error
            setPrefs(prefs);
            console.error('Failed to update preference:', err);
        } finally {
            setPrefsSaving(false);
        }
    };

    const handleLanguageSelect = async (code: string) => {
        const success = await setLanguage(code);
        if (success) {
            setCurrentLanguage(code);
        } else {
            setError(t('settings.loadError'));
        }
    };

    const getLanguageDisplayName = (): string => {
        if (currentLanguage === 'system') return t('settings.languageSystem');
        const lang = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage);
        return lang?.native ?? currentLanguage;
    };

    return (
        <View testID="settings-screen" className="flex-1 bg-background">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16) + 24 }}
                showsVerticalScrollIndicator={false}
            >
            {/* Account Section */}
            <AccountSection />

            {/* Error Banner - at top for visibility */}
            {error && (
                <Pressable
                    className="bg-red-50 rounded-xl p-3 mb-4 flex-row items-center border border-red-100"
                    onPress={() => setError(null)}
                >
                    <Ionicons name="alert-circle" size={18} color="#DC2626" />
                    <Text className="text-red-600 text-sm ml-2 flex-1">{error}</Text>
                    <Ionicons name="close" size={16} color="#DC2626" />
                </Pressable>
            )}

            {/* Security Section */}
            {biometricAvailable && (
                <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
                    <View className="px-5 py-4 border-b border-gray-100">
                        <View className="flex-row items-center">
                            <Ionicons name="shield-checkmark" size={20} color="#1E3A5F" />
                            <Text className="text-text font-semibold ml-2">
                                {t('biometric.security')}
                            </Text>
                        </View>
                    </View>

                    {/* Biometric Toggle */}
                    <View className="px-5 py-4 flex-row items-center justify-between">
                        <View className="flex-1 mr-3">
                            <Text className="text-text font-medium">
                                {t('biometric.useBiometric')}
                            </Text>
                            <Text className="text-text-secondary text-sm">
                                {t('biometric.useBiometricDesc')}
                            </Text>
                        </View>
                        <Switch
                            testID="biometric-toggle"
                            value={biometricEnabled}
                            onValueChange={toggleBiometric}
                            disabled={biometricSaving}
                            trackColor={{ false: '#D1D5DB', true: '#1E3A5F' }}
                            thumbColor="#FFFFFF"
                        />
                    </View>
                </View>
            )}

            {/* Preferences Section */}
            <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
                <View className="px-5 py-4 border-b border-gray-100">
                    <View className="flex-row items-center">
                        <Ionicons name="globe-outline" size={20} color="#1E3A5F" />
                        <Text className="text-text font-semibold ml-2">
                            {t('settings.preferences')}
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
                            {t('settings.language')}
                        </Text>
                        <Text className="text-text-secondary text-sm mt-0.5">
                            {t('settings.languageDesc')}
                        </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                        <Text className="text-text-secondary text-sm">
                            {getLanguageDisplayName()}
                        </Text>
                        <Ionicons name="chevron-forward" size={16} color="#9ca3af" />
                    </View>
                </Pressable>
            </View>

            {/* Notification Preferences */}
            <View className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden">
                <View className="px-5 py-4 border-b border-gray-100">
                    <View className="flex-row items-center">
                        <Ionicons name="notifications" size={20} color="#1E3A5F" />
                        <Text className="text-text font-semibold ml-2">
                            {t('settings.notifications')}
                        </Text>
                    </View>
                </View>

                {prefsLoading ? (
                    <View className="py-6">
                        <ActivityIndicator color="#1E3A5F" />
                    </View>
                ) : prefs ? (
                    <>
                        {/* Email Notifications Toggle */}
                        <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
                            <View className="flex-1 mr-3">
                                <Text className="text-text font-medium">
                                    {t('settings.emailNotifications')}
                                </Text>
                                <Text className="text-text-secondary text-sm">
                                    {t('settings.emailNotificationsDesc')}
                                </Text>
                            </View>
                            <Switch
                                value={prefs.emailEnabled}
                                onValueChange={() => togglePreference('emailEnabled')}
                                disabled={prefsSaving}
                                trackColor={{ false: '#D1D5DB', true: '#1E3A5F' }}
                                thumbColor="#FFFFFF"
                            />
                        </View>

                        {/* Push Notifications Toggle */}
                        <View className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50">
                            <View className="flex-1 mr-3">
                                <Text className="text-text font-medium">
                                    {t('settings.pushNotifications')}
                                </Text>
                                <Text className="text-text-secondary text-sm">
                                    {t('settings.pushNotificationsDesc')}
                                </Text>
                            </View>
                            <Switch
                                value={prefs.pushEnabled}
                                onValueChange={() => togglePreference('pushEnabled')}
                                disabled={prefsSaving}
                                trackColor={{ false: '#D1D5DB', true: '#1E3A5F' }}
                                thumbColor="#FFFFFF"
                            />
                        </View>

                        {/* Marketing Emails Toggle */}
                        <View className="px-5 py-4 flex-row items-center justify-between">
                            <View className="flex-1 mr-3">
                                <Text className="text-text font-medium">
                                    {t('settings.marketingEmails')}
                                </Text>
                                <Text className="text-text-secondary text-sm">
                                    {t('settings.marketingEmailsDesc')}
                                </Text>
                            </View>
                            <Switch
                                value={prefs.marketingEnabled}
                                onValueChange={() => togglePreference('marketingEnabled')}
                                disabled={prefsSaving}
                                trackColor={{ false: '#D1D5DB', true: '#1E3A5F' }}
                                thumbColor="#FFFFFF"
                            />
                        </View>
                    </>
                ) : (
                    <Text className="text-text-secondary p-5">{t('settings.loadError')}</Text>
                )}
            </View>

            {/* Sign Out Button */}
            <Pressable
                testID="sign-out-button"
                className="bg-red-50 px-6 py-4 rounded-xl flex-row items-center justify-center border border-red-100"
                onPress={() => setShowSignOutModal(true)}
            >
                <Ionicons name="log-out-outline" size={20} color="#DC2626" />
                <Text className="text-red-600 font-semibold ml-2">{t('settings.signOut')}</Text>
            </Pressable>
            </ScrollView>

            {/* Language Picker Modal */}
            <LanguagePickerModal
                visible={languageModalVisible}
                onClose={() => setLanguageModalVisible(false)}
                currentLanguage={currentLanguage}
                onSelect={handleLanguageSelect}
            />

            {/* Sign Out Confirmation Modal */}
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
                            <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mb-4">
                                <Ionicons name="log-out-outline" size={24} color="#EF4444" />
                            </View>
                            <Text className="text-xl font-bold text-gray-900 text-center">
                                {t('settings.signOutTitle')}
                            </Text>
                        </View>

                        <Text className="text-gray-600 text-center leading-6 mb-6">
                            {t('settings.signOutWarning')}
                        </Text>

                        <View className="flex-row gap-3">
                            <Pressable
                                className="flex-1 bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
                                onPress={() => setShowSignOutModal(false)}
                            >
                                <Text className="text-gray-700 font-semibold text-base">
                                    {t('common.cancel')}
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
                                    {t('settings.signOut')}
                                </Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
