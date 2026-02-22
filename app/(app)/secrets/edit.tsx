import { EncryptionInfoModal } from '@/components/EncryptionInfoModal';
import { DecryptingAnimation } from '@/components/ui/DecryptingAnimation';
import { useAuth } from '@/context';
import { getSecret, getSecretBlob, updateSecret } from '@/lib/api/secrets';
import {
    decryptContent,
    encryptContent,
    fromBase64,
    generateContentKey,
    sealContentKey,
    toBase64,
    unsealContentKey,
} from '@/lib/crypto';
import { getPrivateKey, getPublicKey } from '@/lib/secure-store';
import { validate, MAX_SECRET_SIZE_LABEL } from '@/lib/validation';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAX_CONTENT_LENGTH = 10000;

export default function EditSecretScreen() {
    const { t } = useTranslation();
    const { user, privateKeyHash } = useAuth();
    const { id } = useLocalSearchParams<{ id: string }>();
    const insets = useSafeAreaInsets();

    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [originalSubject, setOriginalSubject] = useState('');
    const [originalContent, setOriginalContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);

    useEffect(() => {
        loadAndDecrypt();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    async function loadAndDecrypt() {
        if (!id || !user?.id) {
            setError('Invalid parameters');
            setIsLoading(false);
            return;
        }

        try {
            // Fetch secret metadata first to check if locked
            const secret = await getSecret(id, privateKeyHash || '');

            // Check if secret is locked (API determines this)
            if (secret.isLocked) {
                setError(t('secrets.lockedError'));
                return;
            }

            // Now get local keys for decryption
            const privateKeyBase64 = await getPrivateKey(user.id);
            const publicKeyBase64 = await getPublicKey(user.id);
            if (!privateKeyBase64 || !publicKeyBase64) {
                setError(t('errors.keysNotFound'));
                return;
            }
            const privateKey = fromBase64(privateKeyBase64);
            const publicKey = fromBase64(publicKeyBase64);

            setSubject(secret.subject || '');
            setOriginalSubject(secret.subject || '');

            // Fetch and decrypt blob
            const encryptedBlob = await getSecretBlob(id, privateKeyHash || '');
            const sealedContentKey = fromBase64(secret.encryptedContentKey);
            const contentKey = unsealContentKey(sealedContentKey, publicKey, privateKey);
            const contentNonce = fromBase64(secret.contentNonce);
            const plaintext = decryptContent(encryptedBlob, contentNonce, contentKey);

            setContent(plaintext);
            setOriginalContent(plaintext);
        } catch (err) {
            console.error('Failed to load secret for editing:', err);
            const errorMessage = err instanceof Error ? err.message : t('common.error');

            if (errorMessage.includes('SECRET_LOCKED')) {
                setError(t('secrets.lockedError'));
            } else {
                setError(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    }

    async function saveChanges() {
        if (!content.trim()) {
            setError(t('secrets.contentPlaceholder'));
            return;
        }

        if (!id || !user?.id) return;

        if (!validate.secretSize(content)) {
            setError(t('secrets.secretTooLarge', { maxSize: MAX_SECRET_SIZE_LABEL }));
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const publicKeyBase64 = await getPublicKey(user.id);
            if (!publicKeyBase64) throw new Error('Public key not found');
            const publicKey = fromBase64(publicKeyBase64);

            const updateData: Parameters<typeof updateSecret>[2] = {};

            // Check if subject changed
            const subjectChanged = subject.trim() !== originalSubject;
            if (subjectChanged) {
                updateData.subject = subject.trim() || undefined;
            }

            // Check if content changed - re-encrypt with new contentKey
            if (content !== originalContent) {
                const contentKey = generateContentKey();
                const { ciphertext, nonce: contentNonce } = encryptContent(content, contentKey);
                const sealedKey = sealContentKey(contentKey, publicKey);

                updateData.encryptedBlob = toBase64(ciphertext);
                updateData.contentNonce = toBase64(contentNonce);
                updateData.encryptedContentKey = toBase64(sealedKey);
            }

            // Only call API if something changed
            if (Object.keys(updateData).length > 0) {
                await updateSecret(id, privateKeyHash || '', updateData);
            }

            // Navigate back only after successful save
            router.back();
        } catch (err) {
            console.error('Failed to update secret:', err);
            const errorMessage = err instanceof Error ? err.message : t('common.error');
            setError(errorMessage.includes('SECRET_LOCKED') ? t('secrets.lockedError') : errorMessage);
            setIsSaving(false);
        }
    }

    const hasChanges = subject.trim() !== originalSubject || content !== originalContent;

    if (isLoading) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <DecryptingAnimation label={t('secrets.decrypting')} />
            </View>
        );
    }

    if (isSaving) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <ActivityIndicator size="large" color="#1E3A5F" />
                <Text className="text-text-secondary mt-4">{t('secrets.updating')}</Text>
            </View>
        );
    }

    if (error && !content) {
        return (
            <View className="flex-1 bg-background items-center justify-center p-6">
                <Ionicons name="warning-outline" size={48} color="#EF4444" />
                <Text className="text-red-500 text-center mt-4 mb-4">{error}</Text>
                <Pressable
                    className="bg-primary px-6 py-3 rounded-xl"
                    onPress={() => router.back()}
                >
                    <Text className="text-white font-semibold">{t('common.back')}</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
                {error && (
                    <View className="bg-red-50 p-3 rounded-lg mb-4">
                        <Text className="text-red-600">{error}</Text>
                    </View>
                )}

                <View className="flex-row items-center mb-2">
                    <Text className="text-text-secondary mr-2">
                        {t('secrets.subject')} ({t('secrets.subject') === 'Subject' ? 'optional' : 'opsiyonel'})
                    </Text>
                    <Ionicons name="lock-open" size={16} color="#F59E0B" />
                </View>
                <TextInput
                    className="bg-white border border-gray-200 rounded-xl p-4 text-text mb-2"
                    placeholder={t('secrets.subjectPlaceholder')}
                    value={subject}
                    onChangeText={setSubject}
                    maxLength={100}
                />
                <View className="flex-row items-center mb-6">
                    <Ionicons name="information-circle-outline" size={16} color="#F59E0B" />
                    <Text className="text-orange-500 text-xs ml-1 flex-1">
                        {t('secrets.subjectWarning')}
                    </Text>
                </View>

                <View className="flex-row items-center justify-between mb-2">
                    <View className="flex-row items-center">
                        <Text className="text-text-secondary mr-2">{t('secrets.content')}</Text>
                        <Ionicons name="lock-closed" size={16} color="#22C55E" />
                    </View>
                    <Pressable
                        className="flex-row items-center"
                        onPress={() => setShowEncryptionInfo(true)}
                    >
                        <Text className="text-primary text-sm mr-1">E2E</Text>
                        <Ionicons name="information-circle-outline" size={18} color="#1E3A5F" />
                    </Pressable>
                </View>
                <View className="bg-white border border-gray-200 rounded-xl min-h-[150px] max-h-[300px] mb-2">
                    <ScrollView 
                        className="p-4" 
                        nestedScrollEnabled
                        keyboardShouldPersistTaps="handled"
                    >
                        <TextInput
                            className="text-text min-h-[120px]"
                            placeholder={t('secrets.contentPlaceholder')}
                            value={content}
                            onChangeText={(text) => {
                                if (text.length <= MAX_CONTENT_LENGTH) {
                                    setContent(text);
                                }
                            }}
                            multiline
                            textAlignVertical="top"
                            maxLength={MAX_CONTENT_LENGTH}
                            scrollEnabled={false}
                        />
                    </ScrollView>
                </View>
                <Text className="text-text-secondary text-xs text-right mb-4">
                    {t('secrets.characterCount', { current: content.length, max: MAX_CONTENT_LENGTH })}
                </Text>

                <View
                    className="pt-4 border-t border-gray-100 bg-background"
                    style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                >
                    <Pressable
                        className={`rounded-xl p-4 items-center ${!content.trim() || !hasChanges ? 'bg-gray-300' : 'bg-primary'}`}
                        disabled={!content.trim() || !hasChanges}
                        onPress={saveChanges}
                    >
                        <Text className="text-white font-semibold text-lg">
                            {t('secrets.update')}
                        </Text>
                    </Pressable>
                </View>

                <EncryptionInfoModal
                    visible={showEncryptionInfo}
                    onClose={() => setShowEncryptionInfo(false)}
                />
        </KeyboardAwareScrollView>
    );
}
