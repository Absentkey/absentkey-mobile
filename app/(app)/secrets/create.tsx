import { useAuth, useSecrets } from '@/context';
import { createSecret } from '@/lib/api/secrets';
import {
    encryptTextPayload,
    encryptFilePayload,
} from '@/lib/crypto';
import {
    getPrivateKey,
    getPublicKeyBytes,
} from '@/lib/secure-store';
import { validate, MAX_SECRET_SIZE_LABEL, MAX_CONTENT_LENGTH, MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_LABEL } from '@/lib/validation';
import { consumeShareIntentData } from '@/lib/share-intent-store';
import { usePaywallGuard } from '@/hooks/usePaywallGuard';
import { useFilePicker, type SelectedFile } from '@/hooks/useFilePicker';
import { FilePickerCard } from '@/components/secrets/FilePickerCard';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { Ionicons } from '@expo/vector-icons';
import { File as ExpoFile } from 'expo-file-system';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Pressable,
    Text,
    TextInput,
    View
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type SecretType } from '@/lib/api/core';

// ─── Step 1: Subject ────────────────────────────────────────────────
function CreateStep1({
    subject,
    setSubject,
    onContinue,
    onSkip,
}: {
    subject: string;
    setSubject: (v: string) => void;
    onContinue: () => void;
    onSkip: () => void;
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ flexGrow: 1, padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            {/* Hero Section */}
            <View className="items-center mb-8">
                <View className="w-16 h-16 rounded-full bg-amber-50 items-center justify-center mb-4">
                    <Ionicons name="document-text-outline" size={32} color="#F59E0B" />
                </View>
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('secrets.createStep1Title')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('secrets.createStep1Subtitle')}
                </Text>
            </View>

            {/* Subject Input */}
            <View className="mb-4">
                <Text className="text-text-secondary mb-2">{t('secrets.subject')}</Text>
                <TextInput
                    testID="subject-input"
                    className="bg-white border border-gray-200 rounded-lg p-4 text-text"
                    placeholder={t('secrets.subjectPlaceholder')}
                    value={subject}
                    onChangeText={setSubject}
                    maxLength={100}
                    autoFocus
                    returnKeyType="next"
                    onSubmitEditing={onContinue}
                />
            </View>

            {/* Warning Callout */}
            <View className="flex-row items-center bg-amber-50 p-3 rounded-lg mb-8">
                <Ionicons name="lock-open" size={18} color="#F59E0B" />
                <Text className="text-amber-700 text-sm ml-2 flex-1">
                    {t('secrets.createStep1Warning')}
                </Text>
            </View>

            {/* Spacer */}
            <View className="flex-1" />

            {/* Buttons */}
            <View className="mb-4" style={{ paddingBottom: insets.bottom }}>
                <Pressable
                    testID="continue-button"
                    className="bg-primary rounded-lg p-4 items-center mb-3"
                    onPress={onContinue}
                >
                    <Text className="text-white font-semibold text-lg">
                        {t('common.continue')}
                    </Text>
                </Pressable>

                <Pressable
                    testID="skip-button"
                    className="items-center p-2"
                    onPress={onSkip}
                >
                    <Text className="text-text-secondary">
                        {t('secrets.createStep1Skip')}
                    </Text>
                </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}

// ─── Step 2: Type Selector ──────────────────────────────────────────
function CreateStep2TypeSelector({
    onSelectType,
}: {
    onSelectType: (type: SecretType) => void;
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    return (
        <View className="flex-1 bg-background" style={{ padding: 24 }}>
            {/* Hero Section */}
            <View className="items-center mb-8">
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('secrets.typeSelectTitle')}
                </Text>
            </View>

            {/* Type Cards */}
            <View className="flex-row gap-4">
                {/* Text Option */}
                <Pressable
                    testID="type-text-button"
                    className="flex-1 bg-white border-2 border-gray-200 rounded-2xl p-6 items-center"
                    onPress={() => onSelectType('text')}
                    style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                    <View className="w-16 h-16 rounded-full bg-green-50 items-center justify-center mb-4">
                        <Ionicons name="document-text-outline" size={32} color="#22C55E" />
                    </View>
                    <Text className="text-lg font-bold text-text mb-1">
                        {t('secrets.typeSelectText')}
                    </Text>
                    <Text className="text-text-secondary text-sm text-center">
                        {t('secrets.typeSelectTextDescription')}
                    </Text>
                </Pressable>

                {/* File Option */}
                <Pressable
                    testID="type-file-button"
                    className="flex-1 bg-white border-2 border-gray-200 rounded-2xl p-6 items-center"
                    onPress={() => onSelectType('file')}
                    style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                    <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
                        <Ionicons name="folder-outline" size={32} color="#3B82F6" />
                    </View>
                    <Text className="text-lg font-bold text-text mb-1">
                        {t('secrets.typeSelectFile')}
                    </Text>
                    <Text className="text-text-secondary text-sm text-center">
                        {t('secrets.typeSelectFileDescription')}
                    </Text>
                </Pressable>
            </View>

            {/* Spacer */}
            <View className="flex-1" />

            <View style={{ paddingBottom: insets.bottom }} />
        </View>
    );
}

// ─── Step 3a: Text Content ──────────────────────────────────────────
function CreateStep3Text({
    content,
    setContent,
    error,
    onSave,
}: {
    content: string;
    setContent: (v: string) => void;
    error: string | null;
    onSave: () => void;
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const hasContent = !!content.trim();

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ flexGrow: 1, padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            {/* Hero Section */}
            <View className="items-center mb-6">
                <View className="w-16 h-16 rounded-full bg-green-50 items-center justify-center mb-4">
                    <Ionicons name="lock-closed" size={32} color="#22C55E" />
                </View>
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('secrets.createStep2Title')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('secrets.createStep2Subtitle')}
                </Text>
            </View>

            {/* Encryption Info Card */}
            <View className="bg-green-50 rounded-lg p-4 mb-6">
                <View className="flex-row items-center mb-3">
                    <Ionicons name="shield-checkmark" size={20} color="#22C55E" />
                    <Text className="text-green-800 font-semibold ml-2">
                        {t('secrets.contentEncryptionTitle')}
                    </Text>
                </View>
                <View>
                    <View className="flex-row items-center">
                        <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                        <Text className="text-green-700 text-sm ml-2">
                            {t('secrets.createStep2EncryptedOnDevice')}
                        </Text>
                    </View>
                    <View className="flex-row items-center mt-2">
                        <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                        <Text className="text-green-700 text-sm ml-2">
                            {t('secrets.createStep2WeCannotRead')}
                        </Text>
                    </View>
                    <View className="flex-row items-center mt-2">
                        <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
                        <Text className="text-green-700 text-sm ml-2">
                            {t('secrets.createStep2OnlyYourKey')}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Error */}
            <ErrorBanner error={error} />

            {/* Content Input */}
            <View className="mb-4">
                <Text className="text-text-secondary mb-2">{t('secrets.content')}</Text>
                <TextInput
                    testID="content-input"
                    className="bg-white border border-gray-200 rounded-lg p-4 text-text min-h-[150]"
                    placeholder={t('secrets.contentPlaceholder')}
                    value={content}
                    onChangeText={setContent}
                    multiline
                    textAlignVertical="top"
                    maxLength={MAX_CONTENT_LENGTH}
                />
                <Text className="text-text-secondary text-xs text-right mt-1">
                    {t('secrets.characterCount', { current: content.length, max: MAX_CONTENT_LENGTH })}
                </Text>
            </View>

            {/* Spacer */}
            <View className="flex-1" />

            {/* Save Button */}
            <View className="mb-4" style={{ paddingBottom: insets.bottom }}>
                <Pressable
                    testID="save-secret-button"
                    className={`rounded-lg p-4 items-center ${!hasContent ? 'bg-gray-300' : 'bg-primary'}`}
                    disabled={!hasContent}
                    onPress={onSave}
                >
                    <Text className="text-white font-semibold text-lg">
                        {t('secrets.save')}
                    </Text>
                </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}

// ─── Step 3b: File Picker ───────────────────────────────────────────
function CreateStep3File({
    selectedFile,
    error,
    onPickFile,
    onSave,
}: {
    selectedFile: SelectedFile | null;
    error: string | null;
    onPickFile: () => void;
    onSave: () => void;
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    return (
        <View className="flex-1 bg-background" style={{ padding: 24 }}>
            {/* Hero Section */}
            <View className="items-center mb-6">
                <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
                    <Ionicons name="lock-closed" size={32} color="#3B82F6" />
                </View>
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('secrets.createStep2Title')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('secrets.createStep2Subtitle')}
                </Text>
            </View>

            {/* Error */}
            <ErrorBanner error={error} />

            {/* File Picker Area */}
            <FilePickerCard
                selectedFile={selectedFile}
                onPickFile={onPickFile}
                statusLabel={t('secrets.filePickerSelected')}
                pickTestID="file-picker-button"
                changeTestID="file-change-button"
            />

            {/* Spacer */}
            <View className="flex-1" />

            {/* Save Button */}
            <View className="mb-4" style={{ paddingBottom: insets.bottom }}>
                <Pressable
                    testID="save-file-button"
                    className={`rounded-lg p-4 items-center ${!selectedFile ? 'bg-gray-300' : 'bg-primary'}`}
                    disabled={!selectedFile}
                    onPress={onSave}
                >
                    <Text className="text-white font-semibold text-lg">
                        {t('secrets.save')}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

// ─── Main Screen ────────────────────────────────────────────────────
export default function CreateSecretScreen() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { optimisticAdd } = useSecrets();
    const navigation = useNavigation();

    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [secretType, setSecretType] = useState<SecretType>('text');
    const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { showContent } = usePaywallGuard();

    // Share intent data (from module-level store, not URL params)
    const fromShare = useLocalSearchParams<{ fromShare?: string }>().fromShare === 'true';
    const [shareData] = useState(() => fromShare ? consumeShareIntentData() : null);
    const isFromShare = !!shareData;

    // Pre-fill from share intent
    useEffect(() => {
        if (!shareData) return;

        if (shareData.type === 'file' && shareData.file) {
            if (shareData.file.size > MAX_FILE_SIZE_BYTES) {
                setError(t('secrets.fileTooLargeMessage', { maxSize: MAX_FILE_SIZE_LABEL }));
                return;
            }
            setSecretType('file');
            setSubject(shareData.file.name || '');
            setSelectedFile(shareData.file);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Dynamic header title + back button based on step
    useLayoutEffect(() => {
        navigation.setOptions({
            title: t('secrets.stepOf', { current: isFromShare ? Math.min(step, 2) : step, total: isFromShare ? 2 : 3 }),
            // On step 2+, override back to go to previous step instead of dismissing modal
            ...(step > 1 && {
                headerLeft: () => (
                    <Pressable
                        onPress={() => setStep(isFromShare ? 1 : (step - 1) as 1 | 2)}
                        hitSlop={10}
                    >
                        <Ionicons name="arrow-back" size={30} className="m-1" color="#1E3A5F" />
                    </Pressable>
                ),
            }),
            // On step 1, custom close button with same spacing
            ...(step === 1 && {
                headerLeft: () => (
                    <Pressable onPress={() => router.back()} hitSlop={10} testID="close-create-secret">
                        <Ionicons name="close" size={30} className="m-1" color="#1E3A5F" />
                    </Pressable>
                ),
            }),
        });
    }, [step, navigation, t, isFromShare]);

    useEffect(() => {
        checkRecoveryKeyStatus();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function checkRecoveryKeyStatus() {
        if (!user?.id) {
            setIsLoading(false);
            return;
        }
        try {
            const privateKey = await getPrivateKey(user.id);
            if (!privateKey) {
                router.replace('/(app)/secrets');
                return;
            }
        } catch {
            router.replace('/(app)/secrets');
            return;
        } finally {
            setIsLoading(false);
        }
    }

    function handleSelectType(type: SecretType) {
        setSecretType(type);
        setError(null);
        setStep(3);
    }

    const { pickFile: pickFileFromPicker } = useFilePicker({
        onError: (msg) => setError(msg),
    });

    async function handlePickFile() {
        const file = await pickFileFromPicker();
        if (file) {
            setSelectedFile(file);
            setError(null);
        }
    }

    async function handleSaveText() {
        if (isSaving) return;
        if (!content.trim()) {
            setError(t('common.error'));
            return;
        }
        if (!user?.id) {
            setError(t('common.error'));
            return;
        }

        if (!validate.secretSize(content)) {
            setError(t('secrets.secretTooLarge', { maxSize: MAX_SECRET_SIZE_LABEL }));
            return;
        }

        setIsSaving(true);
        setError(null);

        const tempId = `temp-${Date.now()}`;
        const now = new Date().toISOString();
        const optimisticSecret = {
            id: tempId,
            subject: subject.trim() || null,
            type: 'text' as const,
            fileExtension: null,
            createdAt: now,
            updatedAt: now,
            isOwner: true,
            ownerEmail: user.email || '',
            isLocked: false,
        };

        try {
            const publicKey = await getPublicKeyBytes(user.id);

            const payload = encryptTextPayload(content, publicKey);

            const result = await createSecret({
                subject: subject.trim() || undefined,
                type: 'text',
                encryptedBlob: payload.encryptedBlob,
                contentNonce: payload.contentNonce,
                encryptedContentKey: payload.encryptedContentKey,
            });

            optimisticAdd({ ...optimisticSecret, id: result.id });
            router.replace('/(app)/secrets');
        } catch {
            setError(t('common.error'));
        } finally {
            setIsSaving(false);
        }
    }

    async function handleSaveFile() {
        if (isSaving) return;
        if (!selectedFile) {
            setError(t('common.error'));
            return;
        }
        if (!user?.id) {
            setError(t('common.error'));
            return;
        }

        setIsSaving(true);
        setError(null);

        const extension = selectedFile.extension;
        const finalSubject = subject.trim() || t('secrets.fileTypeGeneric', { ext: extension.toUpperCase() });

        const tempId = `temp-${Date.now()}`;
        const now = new Date().toISOString();
        const optimisticSecret = {
            id: tempId,
            subject: finalSubject,
            type: 'file' as const,
            fileExtension: extension || null,
            createdAt: now,
            updatedAt: now,
            isOwner: true,
            ownerEmail: user.email || '',
            isLocked: false,
        };

        try {
            const publicKey = await getPublicKeyBytes(user.id);

            // Read file as binary
            const file = new ExpoFile(selectedFile.uri);
            const arrayBuffer = await file.arrayBuffer();
            const fileBytes = new Uint8Array(arrayBuffer);

            // Encrypt file content
            const payload = encryptFilePayload(fileBytes, publicKey);

            const result = await createSecret({
                subject: finalSubject,
                type: 'file',
                fileExtension: extension || undefined,
                encryptedBlob: payload.encryptedBlob,
                contentNonce: payload.contentNonce,
                encryptedContentKey: payload.encryptedContentKey,
            });

            optimisticAdd({ ...optimisticSecret, id: result.id });
            router.replace('/(app)/secrets');
        } catch {
            setError(t('common.error'));
        } finally {
            setIsSaving(false);
        }
    }

    if (!showContent) return <FullScreenLoader />;

    // Loading
    if (isLoading) return <FullScreenLoader />;

    // Saving
    if (isSaving) return <FullScreenLoader label={t('secrets.encrypting')} />;

    // Step 1: Subject
    if (step === 1) {
        return (
            <CreateStep1
                subject={subject}
                setSubject={setSubject}
                onContinue={() => setStep(isFromShare ? 3 : 2)}
                onSkip={() => {
                    setSubject('');
                    setStep(isFromShare ? 3 : 2);
                }}
            />
        );
    }

    // Step 2: Type Selector
    if (step === 2) {
        return (
            <CreateStep2TypeSelector
                onSelectType={handleSelectType}
            />
        );
    }

    // Step 3: Content (Text or File)
    if (secretType === 'file') {
        return (
            <CreateStep3File
                selectedFile={selectedFile}
                error={error}
                onPickFile={handlePickFile}
                onSave={handleSaveFile}
            />
        );
    }

    return (
        <CreateStep3Text
            content={content}
            setContent={setContent}
            error={error}
            onSave={handleSaveText}
        />
    );
}
