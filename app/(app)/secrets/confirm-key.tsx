import { ConfirmationModal } from '@/components/ConfirmationModal';
import { VerifyWords } from '@/components/key-setup/VerifyWords';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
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
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    BackHandler,
    Modal,
    Pressable,
    Text,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ConfirmKeyScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { user, refreshUser } = useAuth();
    const { mnemonic, confirmIndices } = useLocalSearchParams<{
        mnemonic: string;
        confirmIndices: string;
    }>();

    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showExitModal, setShowExitModal] = useState(false);

    // Biometric setup modal state
    const [showBiometricModal, setShowBiometricModal] = useState(false);
    const [biometricAvailable, setBiometricAvailableState] = useState(false);
    const [isEnablingBiometric, setIsEnablingBiometric] = useState(false);

    const indices = (confirmIndices || '2,6,10').split(',').map(Number);

    // Set header X close button — hidden while saving to prevent partial state
    useLayoutEffect(() => {
        navigation.setOptions({
            gestureEnabled: !isSaving,
            headerBackVisible: !isSaving,
            headerRight: () =>
                isSaving ? null : (
                    <Pressable
                        testID="exit-key-setup"
                        onPress={() => setShowExitModal(true)}
                        hitSlop={10}
                    >
                        <Ionicons name="close" size={28} color="#1E3A5F" />
                    </Pressable>
                ),
        });
    }, [navigation, isSaving]);

    // Block Android hardware back while saving
    useEffect(() => {
        if (!isSaving) return;
        const handler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => true,
        );
        return () => handler.remove();
    }, [isSaving]);

    // Check biometric availability
    useEffect(() => {
        if (!user?.id) return;
        async function check() {
            setBiometricAvailableState(
                (await isBiometricAvailable()) &&
                    !(await checkBiometricEnabled(user!.id)),
            );
        }
        check();
    }, [user?.id]);

    function navigateHome() {
        navigation.reset({
            index: 0,
            routes: [{ name: 'index' as never }],
        });
    }

    async function handleVerified() {
        setError(null);
        setIsSaving(true);

        try {
            if (!user?.id) throw new Error(t('recovery.notAuthenticated'));
            if (!mnemonic) throw new Error(t('common.error'));

            // Derive X25519 keypair from mnemonic
            const { publicKey, privateKey } = deriveKeyPair(mnemonic);
            const publicKeyBase64 = toBase64(publicKey);
            const privateKeyBase64 = toBase64(privateKey);
            const privateKeyHash = await hashPrivateKey(privateKey);

            // Zero raw key bytes after encoding
            privateKey.fill(0);

            // Store keys and hash locally
            await storePrivateKey(user.id, privateKeyBase64);
            await storePublicKey(user.id, publicKeyBase64);
            await storePrivateKeyHash(user.id, privateKeyHash);

            // Send public key and hash to server
            await setKeyPair({ publicKey: publicKeyBase64, privateKeyHash });

            // Mark setup complete
            await setKeyPairSetupComplete(user.id);

            // Refresh user to get updated hasKeyPair from server
            await refreshUser();

            setIsSaving(false);

            if (biometricAvailable) {
                setShowBiometricModal(true);
            } else {
                navigateHome();
            }
        } catch (err) {
            console.error('Key save failed:', err);
            setError(err instanceof Error ? err.message : t('common.error'));
            setIsSaving(false);
        }
    }

    async function handleEnableBiometric() {
        if (!user?.id) return;
        setIsEnablingBiometric(true);
        try {
            await setBiometricEnabled(user.id, true);
            await updateKeyProtection(user.id, true);
            navigateHome();
        } catch (err) {
            console.error('Failed to enable biometric:', err);
            await setBiometricEnabled(user.id, false);
            navigateHome();
        }
    }

    function handleSkipBiometric() {
        setShowBiometricModal(false);
        navigateHome();
    }

    function handleConfirmExit() {
        setShowExitModal(false);
        navigateHome();
    }

    if (isSaving) {
        return <FullScreenLoader label={t('secrets.encrypting')} />;
    }

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{
                padding: 24,
                paddingBottom: Math.max(insets.bottom, 16) + 8,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            <Text className="text-text-secondary mb-6">
                {t('recovery.confirmSubtitleCreate')}
            </Text>

            <VerifyWords
                mnemonic={mnemonic || ''}
                confirmIndices={indices}
                onVerified={handleVerified}
                isLoading={isSaving}
                externalError={error}
            />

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
                        <View className="items-center mb-6">
                            <View className="bg-primary/10 w-20 h-20 rounded-full items-center justify-center">
                                <Ionicons
                                    name="finger-print-outline"
                                    size={40}
                                    color="#1E3A5F"
                                />
                            </View>
                        </View>

                        <Text className="text-2xl font-bold text-text text-center mb-2">
                            {t('biometric.setupTitle')}
                        </Text>
                        <Text className="text-text-secondary text-center mb-8">
                            {t('biometric.setupDesc', {
                                type: t('biometric.biometric'),
                            })}
                        </Text>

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
                                        name="finger-print-outline"
                                        size={24}
                                        color="#FFFFFF"
                                    />
                                    <Text className="text-white font-semibold ml-2">
                                        {t('biometric.enableButton', {
                                            type: t('biometric.biometric'),
                                        })}
                                    </Text>
                                </>
                            )}
                        </Pressable>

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

            {/* Exit Confirmation Modal */}
            <ConfirmationModal
                visible={showExitModal}
                onClose={() => setShowExitModal(false)}
                onConfirm={handleConfirmExit}
                title={t('recovery.exitTitle')}
                message={t('recovery.exitMessage')}
                confirmText={t('recovery.exitConfirm')}
                icon="warning"
                iconColor="#F59E0B"
                iconBgColor="bg-amber-100"
                testID="exit-key-setup-modal"
            />
        </KeyboardAwareScrollView>
    );
}
