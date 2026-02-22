import { RecoverySuccessModal } from '@/components/RecoverySuccessModal';
import { useAuth } from '@/context/auth-context';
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
import { router } from 'expo-router';
import { useState } from 'react';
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

export default function RecoverKeyScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, refreshUser } = useAuth();
    const [words, setWords] = useState<string[]>(Array(12).fill(''));
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [showNewKeyModal, setShowNewKeyModal] = useState(false);

    const updateWord = (index: number, value: string) => {
        const newWords = [...words];
        newWords[index] = value.toLowerCase().trim();
        setWords(newWords);
    };

    const getMnemonic = () => words.join(' ').trim();

    const handleRecover = async () => {
        if (!user?.id) {
            setError(t('recovery.notAuthenticated'));
            return;
        }

        const mnemonic = getMnemonic();
        const filledWords = words.filter(w => w.length > 0);

        if (filledWords.length !== 12) {
            setError(t('recovery.invalidWordCount'));
            return;
        }

        if (!validateMnemonic(mnemonic)) {
            setError(t('recovery.invalidMnemonic'));
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Derive X25519 keypair from mnemonic
            const { publicKey, privateKey } = deriveKeyPair(mnemonic);
            const publicKeyBase64 = toBase64(publicKey);
            const privateKeyBase64 = toBase64(privateKey);

            // Store keys locally
            await storePrivateKey(user.id, privateKeyBase64);
            await storePublicKey(user.id, publicKeyBase64);

            // Update server with new publicKey and privateKeyHash
            // This ensures secrets created with old key are marked as locked
            const privateKeyHash = await hashPrivateKey(privateKey);
            await setKeyPair({
                publicKey: publicKeyBase64,
                privateKeyHash,
            });

            // Store privateKeyHash locally for API lock detection
            await storePrivateKeyHash(user.id, privateKeyHash);

            await setKeyPairSetupComplete(user.id);

            // Refresh user to get updated state from server
            await refreshUser();

            // Show success modal
            setShowSuccess(true);
        } catch (err) {
            console.warn('Recovery failed:', err);
            // Provide specific error messages
            if (err instanceof Error) {
                const msg = err.message.toLowerCase();
                if (msg.includes('invalid') || msg.includes('mnemonic') || msg.includes('checksum')) {
                    setError(t('recovery.invalidMnemonic'));
                } else if (msg.includes('crypto') || msg.includes('sodium')) {
                    setError(t('recovery.cryptoError'));
                } else {
                    setError(err.message);
                }
            } else {
                setError(t('common.error'));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSuccessClose = () => {
        setShowSuccess(false);
        // Navigate to home screen
        router.replace('/(app)/secrets');
    };

    const allWordsFilled = words.every(w => w.length > 0);

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24, paddingBottom: Math.max(insets.bottom, 16) + 8 }}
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
                    <Ionicons name="information-circle" size={24} color="#3B82F6" />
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
                                    <Text className="text-text-secondary text-xs mb-1">{index + 1}</Text>
                                    <TextInput
                                        testID={`recovery-word-${index}`}
                                        className="text-text font-semibold h-6 p-0"
                                        value={word}
                                        onChangeText={(text) => updateWord(index, text)}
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
                    className={`rounded-xl p-4 flex-row items-center justify-center ${isLoading || !allWordsFilled
                        ? 'bg-gray-300'
                        : 'bg-primary'
                        }`}
                    onPress={handleRecover}
                    disabled={isLoading || !allWordsFilled}
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle" size={20} color="white" />
                            <Text className="text-white font-semibold ml-2">
                                {t('recovery.recoverButton')}
                            </Text>
                        </>
                    )}
                </Pressable>

                {/* Cancel */}
                <Pressable
                    className="mt-4 items-center"
                    onPress={() => router.back()}
                    disabled={isLoading}
                >
                    <Text className="text-text-secondary">
                        {t('common.cancel')}
                    </Text>
                </Pressable>

                {/* Create New Key Option */}
                <View className="mt-8 pt-6 border-t border-gray-200">
                    <Pressable
                        className="items-center"
                        onPress={() => setShowNewKeyModal(true)}
                        disabled={isLoading}
                    >
                        <Text className="text-text-secondary text-base">
                            {t('recovery.forgotKeyQuestion')}{' '}
                            <Text className="text-amber-600 font-bold">
                                {t('recovery.createNewKey')}
                            </Text>
                        </Text>
                    </Pressable>
                </View>

            {/* New Key Warning Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showNewKeyModal}
                onRequestClose={() => setShowNewKeyModal(false)}
            >
                <Pressable
                    className="flex-1 bg-black/50 justify-center items-center p-6"
                    onPress={() => setShowNewKeyModal(false)}
                >
                    <Pressable
                        className="bg-white rounded-2xl w-full p-6 shadow-xl"
                        onPress={(e) => e.stopPropagation()}
                    >
                        <View className="items-center mb-4">
                            <View className="w-12 h-12 bg-amber-100 rounded-full items-center justify-center mb-4">
                                <Ionicons name="warning" size={24} color="#F59E0B" />
                            </View>
                            <Text className="text-xl font-bold text-primary text-center">
                                {t('recovery.newKeyModalTitle')}
                            </Text>
                        </View>

                        <Text className="text-text-secondary text-center leading-6 mb-6">
                            {t('recovery.newKeyModalMessage')}
                        </Text>

                        <View className="flex-row gap-3">
                            <Pressable
                                className="flex-1 bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
                                onPress={() => setShowNewKeyModal(false)}
                            >
                                <Text className="text-gray-700 font-semibold text-base">
                                    {t('common.cancel')}
                                </Text>
                            </Pressable>

                            <Pressable
                                className="flex-1 bg-amber-500 rounded-xl p-4 items-center shadow-sm active:bg-amber-600"
                                onPress={() => {
                                    setShowNewKeyModal(false);
                                    router.replace('/(app)/secrets/create-key');
                                }}
                            >
                                <Text className="text-white font-semibold text-base">
                                    {t('recovery.newKeyModalConfirm')}
                                </Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
            {/* Success Modal */}
            <RecoverySuccessModal
                visible={showSuccess}
                onClose={handleSuccessClose}
            />
        </KeyboardAwareScrollView>
    );
}
