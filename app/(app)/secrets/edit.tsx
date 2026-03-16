import { EncryptionInfoModal } from '@/components/EncryptionInfoModal';
import { EncryptedContentHeader } from '@/components/secrets/EncryptedContentHeader';
import { DecryptingAnimation } from '@/components/ui/DecryptingAnimation';
import { DismissibleErrorBanner } from '@/components/ui/ErrorBanner';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { useAuth } from '@/context';
import { getSecret, getSecretBlob, updateSecret } from '@/lib/api/secrets';
import {
    decryptContent,
    decryptFileBytes,
    encryptTextPayload,
    encryptFilePayload,
    fromBase64,
    unsealContentKey,
} from '@/lib/crypto';
import { getPrivateKey, getPublicKey, getPublicKeyBytes } from '@/lib/secure-store';
import { validate, MAX_SECRET_SIZE_LABEL, MAX_CONTENT_LENGTH } from '@/lib/validation';
import { useFilePicker, type SelectedFile } from '@/hooks/useFilePicker';
import { FilePickerCard } from '@/components/secrets/FilePickerCard';
import { Ionicons } from '@expo/vector-icons';
import { File as ExpoFile } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { SecretType } from '@/lib/api/core';

export default function EditSecretScreen() {
    const { t } = useTranslation();
    const { user, privateKeyHash } = useAuth();
    const { id } = useLocalSearchParams<{ id: string }>();
    const insets = useSafeAreaInsets();

    // Common state
    const [subject, setSubject] = useState('');
    const [originalSubject, setOriginalSubject] = useState('');
    const [secretType, setSecretType] = useState<SecretType>('text');
    const [fileExtension, setFileExtension] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loaded, setLoaded] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);

    // Text secret state
    const [content, setContent] = useState('');
    const [originalContent, setOriginalContent] = useState('');

    // File secret state
    const [replacementFile, setReplacementFile] = useState<SelectedFile | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadAndDecrypt() {
            if (!id || !user?.id) {
                if (!cancelled) setError(t('common.error'));
                if (!cancelled) setIsLoading(false);
                return;
            }

            try {
                const secret = await getSecret(id, privateKeyHash || '');

                if (secret.isLocked) {
                    if (!cancelled) setError(t('secrets.lockedError'));
                    return;
                }

                const privateKeyBase64 = await getPrivateKey(user.id);
                const publicKeyBase64 = await getPublicKey(user.id);
                if (!privateKeyBase64 || !publicKeyBase64) {
                    if (!cancelled) setError(t('errors.keysNotFound'));
                    return;
                }
                const privateKey = fromBase64(privateKeyBase64);
                const publicKey = fromBase64(publicKeyBase64);

                if (!cancelled) {
                    setSubject(secret.subject || '');
                    setOriginalSubject(secret.subject || '');
                }

                const effectiveType = secret.type || 'text';
                if (!cancelled) {
                    setSecretType(effectiveType);
                    setFileExtension(secret.fileExtension || null);
                }

                // Fetch and decrypt blob
                const encryptedBlob = await getSecretBlob(id, privateKeyHash || '');
                const sealedContentKey = fromBase64(secret.encryptedContentKey);
                const contentKey = unsealContentKey(sealedContentKey, publicKey, privateKey);
                const contentNonce = fromBase64(secret.contentNonce);

                try {
                    if (effectiveType === 'file') {
                        // File secrets: decrypt as bytes but don't store content in state
                        // (binary data can't be displayed as text -- user can only replace the file)
                        decryptFileBytes(encryptedBlob, contentNonce, contentKey);
                        // Successful decryption validates the secret is accessible
                    } else {
                        // Text secrets: decrypt as string for editing
                        const plaintext = decryptContent(encryptedBlob, contentNonce, contentKey);
                        if (!cancelled) {
                            setContent(plaintext);
                            setOriginalContent(plaintext);
                        }
                    }
                } finally {
                    contentKey.fill(0);
                    privateKey.fill(0);
                }

                if (!cancelled) setLoaded(true);
            } catch (err) {
                console.error('Failed to load secret for editing:', err);
                const errorMessage = err instanceof Error ? err.message : '';

                if (!cancelled) {
                    if (errorMessage.includes('SECRET_LOCKED')) {
                        setError(t('secrets.lockedError'));
                    } else {
                        setError(t('secrets.decryptError'));
                    }
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        }

        loadAndDecrypt();
        return () => { cancelled = true; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const { pickFile: pickFileFromPicker } = useFilePicker({
        onError: (msg) => setError(msg),
    });

    async function handlePickFile() {
        const file = await pickFileFromPicker();
        if (file) {
            setReplacementFile(file);
            setError(null);
        }
    }

    async function saveChanges() {
        if (isSaving) return;
        if (!id || !user?.id) return;

        if (secretType === 'text' && !content.trim()) {
            setError(t('secrets.contentPlaceholder'));
            return;
        }

        if (secretType === 'text' && !validate.secretSize(content)) {
            setError(t('secrets.secretTooLarge', { maxSize: MAX_SECRET_SIZE_LABEL }));
            return;
        }

        setIsSaving(true);
        setError(null);

        try {
            const publicKey = await getPublicKeyBytes(user.id);

            const updateData: Parameters<typeof updateSecret>[2] = {};

            // Check if subject changed
            const subjectChanged = subject.trim() !== originalSubject;
            if (subjectChanged) {
                updateData.subject = subject.trim() || undefined;
            }

            if (secretType === 'file') {
                // File secret: re-encrypt only if a replacement file was picked
                if (replacementFile) {
                    const file = new ExpoFile(replacementFile.uri);
                    const arrayBuffer = await file.arrayBuffer();
                    const fileBytes = new Uint8Array(arrayBuffer);

                    const payload = encryptFilePayload(fileBytes, publicKey);
                    updateData.encryptedBlob = payload.encryptedBlob;
                    updateData.contentNonce = payload.contentNonce;
                    updateData.encryptedContentKey = payload.encryptedContentKey;
                    updateData.type = 'file';
                    updateData.fileExtension = replacementFile.extension || undefined;
                }
            } else {
                // Text secret: re-encrypt if content changed
                if (content !== originalContent) {
                    const payload = encryptTextPayload(content, publicKey);
                    updateData.encryptedBlob = payload.encryptedBlob;
                    updateData.contentNonce = payload.contentNonce;
                    updateData.encryptedContentKey = payload.encryptedContentKey;
                }
            }

            // Only call API if something changed
            if (Object.keys(updateData).length > 0) {
                await updateSecret(id, privateKeyHash || '', updateData);
            }

            setIsSaving(false);
            router.back();
        } catch (err) {
            console.error('Failed to update secret:', err);
            const errorMessage = err instanceof Error ? err.message : '';
            setError(errorMessage.includes('SECRET_LOCKED') ? t('secrets.lockedError') : t('common.error'));
            setIsSaving(false);
        }
    }

    const hasChanges = secretType === 'file'
        ? subject.trim() !== originalSubject || replacementFile !== null
        : subject.trim() !== originalSubject || content !== originalContent;

    // ─── Loading / Saving / Error states ────────────────────────────

    if (isLoading) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <DecryptingAnimation label={t('secrets.decrypting')} />
            </View>
        );
    }

    if (isSaving) return <FullScreenLoader label={t('secrets.updating')} />;

    if (error && !loaded) {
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

    // ─── Render ─────────────────────────────────────────────────────

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
                <DismissibleErrorBanner error={error} onDismiss={() => setError(null)} />

                {/* Subject (shared for both types) */}
                <View className="flex-row items-center mb-2">
                    <Text className="text-text-secondary mr-2">
                        {t('secrets.subject')} ({t('secrets.subjectOptional')})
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

                {/* Content section -- branched by type */}
                {secretType === 'file' ? (
                    <FileEditSection
                        fileExtension={fileExtension}
                        replacementFile={replacementFile}
                        onPickFile={handlePickFile}
                        onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
                    />
                ) : (
                    <TextEditSection
                        content={content}
                        setContent={setContent}
                        onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
                    />
                )}

                {/* Save button */}
                <View
                    className="pt-4 border-t border-gray-100 bg-background"
                    style={{ paddingBottom: Math.max(insets.bottom, 16) }}
                >
                    <Pressable
                        className={`rounded-xl p-4 items-center ${
                            (secretType === 'text' && !content.trim()) || !hasChanges || isSaving
                                ? 'bg-gray-300'
                                : 'bg-primary'
                        }`}
                        disabled={(secretType === 'text' && !content.trim()) || !hasChanges || isSaving}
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

// ─── Text edit section ──────────────────────────────────────────────

function TextEditSection({
    content,
    setContent,
    onShowEncryptionInfo,
}: {
    content: string;
    setContent: (text: string) => void;
    onShowEncryptionInfo: () => void;
}) {
    const { t } = useTranslation();
    return (
        <>
            <EncryptedContentHeader onShowEncryptionInfo={onShowEncryptionInfo} />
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
        </>
    );
}

// ─── File edit section ──────────────────────────────────────────────

function FileEditSection({
    fileExtension,
    replacementFile,
    onPickFile,
    onShowEncryptionInfo,
}: {
    fileExtension: string | null;
    replacementFile: SelectedFile | null;
    onPickFile: () => void;
    onShowEncryptionInfo: () => void;
}) {
    const { t } = useTranslation();

    // Synthetic SelectedFile for the current file -- uri/name/size are unused by
    // FileInfoDisplay (it only reads extension). This avoids showing the empty "Choose File"
    // state for an already-existing file secret.
    const displayFile: SelectedFile | null = replacementFile
        ?? { uri: '', name: '', size: 0, extension: fileExtension ?? '' };

    const statusLabel = replacementFile
        ? t('secrets.newFileSelected')
        : t('secrets.currentFile');

    const changeLabel = replacementFile
        ? t('secrets.filePickerChange')
        : t('secrets.replaceFile');

    return (
        <>
            <EncryptedContentHeader onShowEncryptionInfo={onShowEncryptionInfo} />

            <FilePickerCard
                selectedFile={displayFile}
                onPickFile={onPickFile}
                statusLabel={statusLabel}
                changeLabel={changeLabel}
            />
        </>
    );
}
