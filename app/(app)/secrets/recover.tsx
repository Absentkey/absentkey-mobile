import { ConfirmationModal } from '@/components/ConfirmationModal';
import { RecoverySuccessModal } from '@/components/RecoverySuccessModal';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { useAuth } from '@/context';
import { setKeyPair } from '@/lib/api/secrets';
import {
    deriveKeyPair,
    hashPrivateKey,
    toBase64,
} from '@/lib/crypto';
import {
    setKeyPairSetupComplete,
    storePrivateKey,
    storePrivateKeyHash,
    storePublicKey,
} from '@/lib/secure-store';
import { Ionicons } from '@expo/vector-icons';
import { validateMnemonic } from 'bip39';
import { router, useNavigation } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    BackHandler,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function RecoverKeyScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { user, refreshUser } = useAuth();
    const [words, setWords] = useState<string[]>(Array(12).fill(''));
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showExitModal, setShowExitModal] = useState(false);
    const [showNewKeyModal, setShowNewKeyModal] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    // Set header X close button — hidden while saving to prevent partial state
    useLayoutEffect(() => {
        navigation.setOptions({
            gestureEnabled: !isSaving,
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

    // Intercept Android hardware back button
    useEffect(() => {
        const handler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                if (isSaving) return true;
                setShowExitModal(true);
                return true;
            },
        );
        return () => handler.remove();
    }, [isSaving]);

    const updateWord = (index: number, value: string) => {
        const newWords = [...words];
        newWords[index] = value.toLowerCase().trim();
        setWords(newWords);
    };

    const allWordsFilled = words.every((w) => w.length > 0);

    function navigateHome() {
        navigation.reset({
            index: 0,
            routes: [{ name: 'index' as never }],
        });
    }

    async function handleRecover() {
        setError(null);
        const mnemonic = words.join(' ').trim();
        const filledWords = words.filter((w) => w.length > 0);

        if (filledWords.length !== 12) {
            setError(t('recovery.invalidWordCount'));
            return;
        }

        if (!validateMnemonic(mnemonic)) {
            setError(t('recovery.invalidMnemonic'));
            return;
        }

        setIsSaving(true);

        try {
            if (!user?.id) throw new Error(t('recovery.notAuthenticated'));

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
            setShowSuccess(true);
        } catch (err) {
            console.error('Key recovery failed:', err);
            setError(err instanceof Error ? err.message : t('common.error'));
            setIsSaving(false);
        }
    }

    function handleSuccessClose() {
        setShowSuccess(false);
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
            {/* Header */}
            <View className="items-center mb-6">
                <View className="bg-amber-100 rounded-full p-4 mb-4">
                    <Ionicons name="key" size={40} color="#F59E0B" />
                </View>
                <Text className="text-text-secondary text-center">
                    {t('recovery.description')}
                </Text>
            </View>

            {/* Info Card */}
            <View className="bg-blue-50 rounded-xl p-4 mb-6 flex-row">
                <Ionicons
                    name="information-circle"
                    size={24}
                    color="#3B82F6"
                />
                <Text className="text-blue-800 flex-1 ml-3 text-sm">
                    {t('recovery.infoText')}
                </Text>
            </View>

            {/* 12 Word Input Grid */}
            <View className="bg-white rounded-xl p-4 mb-4">
                <Text className="text-sm font-medium text-text mb-3">
                    {t('recovery.inputLabel')}
                </Text>
                <View className="flex-row flex-wrap">
                    {words.map((word, index) => (
                        <View key={index} className="w-1/3 p-1">
                            <View className="bg-gray-50 rounded-lg p-2">
                                <Text className="text-text-secondary text-xs mb-1">
                                    {index + 1}
                                </Text>
                                <TextInput
                                    testID={`recovery-word-${index}`}
                                    className="text-text font-semibold h-6 p-0"
                                    value={word}
                                    onChangeText={(text) =>
                                        updateWord(index, text)
                                    }
                                    placeholder=""
                                    placeholderTextColor="#9CA3AF"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="off"
                                />
                            </View>
                        </View>
                    ))}
                </View>
            </View>

            {/* Error */}
            {error && (
                <View className="bg-red-50 rounded-xl p-3 mb-4 flex-row items-center">
                    <Ionicons name="alert-circle" size={20} color="#EF4444" />
                    <Text className="text-red-600 flex-1 ml-2">{error}</Text>
                </View>
            )}

            {/* Recover Button */}
            <Pressable
                testID="recover-button"
                className={`rounded-xl p-4 items-center ${
                    !allWordsFilled ? 'bg-gray-300' : 'bg-primary'
                }`}
                onPress={handleRecover}
                disabled={!allWordsFilled}
            >
                <Text className="text-white font-semibold text-lg">
                    {t('recovery.recoverButton')}
                </Text>
            </Pressable>

            {/* Create New Key Option */}
            <View className="mt-8 pt-6 border-t border-gray-200">
                <Pressable
                    className="items-center"
                    onPress={() => setShowNewKeyModal(true)}
                >
                    <Text className="text-text-secondary text-base">
                        {t('recovery.forgotKeyQuestion')}{' '}
                        <Text className="text-amber-600 font-bold">
                            {t('recovery.createNewKey')}
                        </Text>
                    </Text>
                </Pressable>
            </View>

            {/* Recovery Success Modal */}
            <RecoverySuccessModal
                visible={showSuccess}
                onClose={handleSuccessClose}
            />

            {/* New Key Warning Modal */}
            <ConfirmationModal
                visible={showNewKeyModal}
                onClose={() => setShowNewKeyModal(false)}
                onConfirm={() => {
                    setShowNewKeyModal(false);
                    router.replace('/(app)/secrets/create-key');
                }}
                title={t('recovery.newKeyModalTitle')}
                message={t('recovery.newKeyModalMessage')}
                confirmText={t('recovery.newKeyModalConfirm')}
                icon="warning"
                iconColor="#F59E0B"
                iconBgColor="bg-amber-100"
                testID="new-key-warning-modal"
            />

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
