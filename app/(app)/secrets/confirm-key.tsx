import { useAuth } from '@/context';
import { setKeyPair } from '@/lib/api/secrets';
import { isBiometricAvailable } from '@/lib/biometric';
import {
    deriveKeyPair,
    hashPrivateKey,
    toBase64,
} from '@/lib/crypto';
import {
    isBiometricEnabled as checkBiometricEnabled,
    setBiometricEnabled,
    setKeyPairSetupComplete,
    storePrivateKey,
    storePrivateKeyHash,
    storePublicKey,
    updateKeyProtection,
} from '@/lib/secure-store';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ConfirmKeyScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, refreshUser } = useAuth();
    const { mnemonic, confirmIndices } = useLocalSearchParams<{
        mnemonic: string;
        confirmIndices: string;
    }>();

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userInputs, setUserInputs] = useState(['', '', '']);

    // Biometric setup modal state
    const [showBiometricModal, setShowBiometricModal] = useState(false);
    const [biometricAvailable, setBiometricAvailableState] = useState(false);
    const [isEnablingBiometric, setIsEnablingBiometric] = useState(false);

    // Check biometric availability on mount
    useEffect(() => {
        async function checkBiometric() {
            setBiometricAvailableState(await isBiometricAvailable() && !await checkBiometricEnabled(user!.id));
        }
        checkBiometric();
    }, [user?.id]);

    // Parse confirm indices from params
    const indices = (confirmIndices || '2,6,10').split(',').map(Number);
    const words = (mnemonic || '').split(' ');
    const confirmWords = indices.map((i) => ({ index: i, word: words[i] || '' }));

    async function handleConfirmAndSave() {
        setError(null);

        // Validate confirmation words
        for (let i = 0; i < confirmWords.length; i++) {
            if (userInputs[i].toLowerCase().trim() !== confirmWords[i].word.toLowerCase()) {
                setError(t('recovery.invalidWord'));
                return;
            }
        }

        setIsSaving(true);

        try {
            if (!user?.id) throw new Error(t('recovery.notAuthenticated'));
            if (!mnemonic) throw new Error(t('common.error'));

            // Derive X25519 keypair from mnemonic
            const { publicKey, privateKey } = deriveKeyPair(mnemonic);
            const publicKeyBase64 = toBase64(publicKey);
            const privateKeyBase64 = toBase64(privateKey);

            // Compute privateKeyHash (before storing)
            const privateKeyHash = await hashPrivateKey(privateKey);

            // Store keys and hash locally
            await storePrivateKey(user.id, privateKeyBase64);
            await storePublicKey(user.id, publicKeyBase64);
            await storePrivateKeyHash(user.id, privateKeyHash);

            // Send public key and hash to server
            await setKeyPair({
                publicKey: publicKeyBase64,
                privateKeyHash,
            });

            // Mark setup complete
            await setKeyPairSetupComplete(user.id);

            // Refresh user to get updated hasKeyPair from server
            await refreshUser();

            setIsSaving(false);

            // If biometric is available, show setup prompt
            if (biometricAvailable) {
                setShowBiometricModal(true);
            } else {
                // Navigate to secrets list
                router.replace('/(app)/secrets');
            }
        } catch (err) {
            console.error('Key creation failed:', err);
            setError(err instanceof Error ? err.message : t('common.error'));
            setIsSaving(false);
        }
    }

    async function handleEnableBiometric() {
        if (!user?.id) return;

        setIsEnablingBiometric(true);

        try {
            // Store preference first
            await setBiometricEnabled(user.id, true);

            // Update key protection - this will prompt for biometric once
            // because storePrivateKey with requireAuthentication: true triggers OS biometric
            await updateKeyProtection(user.id, true);

            // Navigate to secrets list
            router.replace('/(app)/secrets');
        } catch (err) {
            console.error('Failed to enable biometric:', err);
            // Reset preference if it failed
            await setBiometricEnabled(user.id, false);
            // Still navigate, user can try again in settings
            router.replace('/(app)/secrets');
        }
    }

    function handleSkipBiometric() {
        setShowBiometricModal(false);
        router.replace('/(app)/secrets');
    }

    if (isSaving) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <ActivityIndicator size="large" color="#1E3A5F" />
                <Text className="text-text-secondary mt-4">{t('secrets.encrypting')}</Text>
            </View>
        );
    }

    return (
        <KeyboardAwareScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 24, paddingBottom: Math.max(insets.bottom, 16) + 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} extraScrollHeight={20} enableOnAndroid={true}>
            <Text className="text-text-secondary mb-6">
                {t('recovery.confirmSubtitleCreate')}
            </Text>

            {error && (
                <View className="bg-red-50 p-3 rounded-lg mb-4">
                    <Text className="text-red-600">{error}</Text>
                </View>
            )}

            {confirmWords.map((cw, idx) => (
                <View key={cw.index} className="mb-4">
                    <Text className="text-text-secondary mb-1">
                        {t('recovery.wordNumber', { number: cw.index + 1 })}
                    </Text>
                    <TextInput
                        testID={`confirm-word-${idx}`}
                        className="bg-white border border-gray-200 rounded-xl p-4 text-text"
                        placeholder={t('recovery.enterWordPlaceholder', { number: cw.index + 1 })}
                        placeholderTextColor="#9CA3AF"
                        value={userInputs[idx]}
                        onChangeText={(text) => {
                            const newInputs = [...userInputs];
                            newInputs[idx] = text;
                            setUserInputs(newInputs);
                        }}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>
            ))}

            <Pressable
                testID="confirm-continue-button"
                className="bg-primary rounded-xl p-4 items-center mt-4"
                onPress={handleConfirmAndSave}
            >
                <Text className="text-white font-semibold text-lg">{t('recovery.confirm')}</Text>
            </Pressable>

            {/* Cancel - go back to home */}
            <Pressable
                className="mt-4 items-center"
                onPress={() => router.replace('/(app)/secrets')}
            >
                <Text className="text-text-secondary">{t('common.cancel')}</Text>
            </Pressable>

            {/* Biometric Setup Modal */}
            <Modal
                visible={showBiometricModal}
                animationType="slide"
                transparent
                statusBarTranslucent
            >
                <View className="flex-1 bg-black/50 justify-end">
                    <View
                        testID="biometric-setup-modal"
                        className="bg-white rounded-t-3xl px-6 pt-8 pb-12"
                    >
                        {/* Icon */}
                        <View className="items-center mb-6">
                            <View className="bg-primary/10 w-20 h-20 rounded-full items-center justify-center">
                                <Ionicons
                                    name='finger-print-outline'
                                    size={40}
                                    color="#1E3A5F"
                                />
                            </View>
                        </View>

                        {/* Title & Description */}
                        <Text className="text-2xl font-bold text-text text-center mb-2">
                            {t('biometric.setupTitle')}
                        </Text>
                        <Text className="text-text-secondary text-center mb-8">
                            {t('biometric.setupDesc', { type: t('biometric.biometric') })}
                        </Text>

                        {/* Enable Button */}
                        <Pressable
                            testID="enable-biometric-button"
                            onPress={handleEnableBiometric}
                            disabled={isEnablingBiometric}
                            className="bg-primary rounded-xl py-4 flex-row items-center justify-center mb-3 active:bg-primary/90"
                        >
                            {isEnablingBiometric ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <Ionicons
                                        name='finger-print-outline'
                                        size={24}
                                        color="#FFFFFF"
                                    />
                                    <Text className="text-white font-semibold ml-2">
                                        {t('biometric.enableButton', { type: t('biometric.biometric') })}
                                    </Text>
                                </>
                            )}
                        </Pressable>

                        {/* Skip Button */}
                        <Pressable
                            testID="skip-biometric-button"
                            onPress={handleSkipBiometric}
                            disabled={isEnablingBiometric}
                            className="py-3"
                        >
                            <Text className="text-text-secondary text-center">
                                {t('biometric.skipSetup')}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </KeyboardAwareScrollView>
    );
}
