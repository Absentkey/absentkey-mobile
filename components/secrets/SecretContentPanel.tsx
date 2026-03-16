import { type AccessRequest, type SecretType } from '@/lib/api/core';
import { DecryptingAnimation } from '@/components/ui/DecryptingAnimation';
import { FileInfoDisplay } from '@/components/secrets/FileInfoDisplay';
import { ImagePreview } from '@/components/ui/ImagePreview';
import { PdfViewer } from '@/components/ui/PdfViewer';
import { TextFilePreview } from '@/components/ui/TextFilePreview';
import { TextSecretPreview } from '@/components/ui/TextSecretPreview';
import { getFilePreviewType } from '@/lib/file-utils';
import { formatTimeRemaining } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Animated, Pressable, Text, View } from 'react-native';

function ExportButton({ onPress, label, testID }: { onPress: () => void; label: string; testID?: string }) {
    return (
        <Pressable
            testID={testID}
            className="flex-row items-center justify-center bg-primary py-3 rounded-xl mt-4"
            onPress={onPress}
        >
            <Ionicons name="open-outline" size={18} color="white" />
            <Text className="text-white font-semibold ml-2">{label}</Text>
        </Pressable>
    );
}

interface SecretContentPanelProps {
    // Content state
    isRevealed: boolean;
    isDecrypting: boolean;
    isOwner: boolean;
    secretType: SecretType | null;
    fileExtension: string | null;
    decryptedContent: string | null;
    decryptedFileUri: string | null;
    contentOpacity: Animated.Value;
    // File preview error callbacks
    imageLoadFailed: boolean;
    pdfLoadFailed: boolean;
    textLoadFailed: boolean;
    onImageLoadFailed: () => void;
    onPdfLoadFailed: () => void;
    onTextLoadFailed: () => void;
    // Access request state (recipient only)
    accessRequest: AccessRequest | null;
    isRequestingAccess: boolean;
    // Actions
    onDecrypt: () => void;
    onRequestAccess: () => void;
    onExport: () => void;
    // Encryption info
    onShowEncryptionInfo: () => void;
}

export function SecretContentPanel({
    isRevealed,
    isDecrypting,
    isOwner,
    secretType,
    fileExtension,
    decryptedContent,
    decryptedFileUri,
    contentOpacity,
    imageLoadFailed,
    pdfLoadFailed,
    textLoadFailed,
    onImageLoadFailed,
    onPdfLoadFailed,
    onTextLoadFailed,
    accessRequest,
    isRequestingAccess,
    onDecrypt,
    onRequestAccess,
    onExport,
    onShowEncryptionInfo,
}: SecretContentPanelProps) {
    const { t } = useTranslation();

    return (
        <>
            {/* Content label row with encryption badge and info button */}
            <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center">
                    <Text className="text-sm text-text-secondary mr-2">{t('secrets.content')}</Text>
                    <View className="flex-row items-center bg-green-50 px-2 py-0.5 rounded">
                        <Ionicons name="shield-checkmark" size={12} color="#10B981" />
                        <Text className="text-xs text-green-600 ml-1">{t('secrets.contentEncryptionTitle')}</Text>
                    </View>
                </View>
                <Pressable
                    onPress={onShowEncryptionInfo}
                    hitSlop={10}
                    accessibilityLabel={t('secrets.contentEncryptionTitle')}
                    accessibilityRole="button"
                >
                    <Ionicons name="help-circle-outline" size={18} color="#6B7280" />
                </Pressable>
            </View>

            {/* Content box */}
            <View className="bg-white rounded-lg min-h-[150px] border border-gray-100">
                <View className={`p-4 flex-1 ${isRevealed ? '' : 'justify-center'}`}>
                    {isRevealed ? (
                        // Content is revealed - show decrypted content with fade animation
                        <Animated.View testID="revealed-content" className="flex-1" style={{ opacity: contentOpacity }}>
                            {(secretType === 'file' && decryptedFileUri) || decryptedContent ? (
                                <View className="w-full flex-1 justify-between">
                                    {secretType === 'file' && decryptedFileUri ? (() => {
                                        const previewType = getFilePreviewType(fileExtension, {
                                            image: imageLoadFailed,
                                            pdf: pdfLoadFailed,
                                            text: textLoadFailed,
                                        });
                                        switch (previewType) {
                                            case 'image':
                                                return <ImagePreview fileUri={decryptedFileUri} onError={onImageLoadFailed} />;
                                            case 'pdf':
                                                return <PdfViewer fileUri={decryptedFileUri} onError={onPdfLoadFailed} />;
                                            case 'text':
                                                return <TextFilePreview fileUri={decryptedFileUri} onError={onTextLoadFailed} />;
                                            case 'fallback':
                                                return (
                                                    <View className="py-8">
                                                        <FileInfoDisplay
                                                            extension={fileExtension}
                                                            label={fileExtension
                                                                ? `${fileExtension.toUpperCase()} ${t('secrets.fileLabel')}`
                                                                : t('secrets.fileLabel')}
                                                            showExtension={false}
                                                        />
                                                    </View>
                                                );
                                        }
                                    })() : (
                                        <TextSecretPreview content={decryptedContent!} />
                                    )}
                                    <ExportButton
                                        testID={secretType === 'file' ? 'export-file-button' : 'export-text-button'}
                                        onPress={onExport}
                                        label={t('secrets.export')}
                                    />
                                </View>
                            ) : null}
                        </Animated.View>
                    ) : isOwner ? (
                        // Owner: Can always tap to decrypt
                        <Pressable
                            testID="tap-to-reveal-button"
                            className="items-center"
                            onPress={onDecrypt}
                            disabled={isDecrypting}
                        >
                            {isDecrypting ? (
                                <DecryptingAnimation label={t('secrets.decrypting')} />
                            ) : (
                                <View className="items-center py-8">
                                    <View className="relative items-center justify-center w-14 h-14">
                                        <View className="absolute w-14 h-14 rounded-full border-2 border-primary" />
                                        <Ionicons name="lock-closed-outline" size={32} color="#1E3A5F" />
                                    </View>
                                    <Text className="text-primary font-semibold mt-2">
                                        {t('secrets.tapToDecrypt')}
                                    </Text>
                                </View>
                            )}
                        </Pressable>
                    ) : !accessRequest ? (
                        // Recipient: No request yet - show locked state with request button
                        <Pressable
                            testID="request-access-button"
                            className="items-center py-8"
                            onPress={onRequestAccess}
                            disabled={isRequestingAccess}
                        >
                            {isRequestingAccess ? (
                                <>
                                    <ActivityIndicator size="small" color="#1E3A5F" />
                                    <Text className="text-primary font-semibold mt-2">
                                        {t('common.loading')}
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <View className="bg-amber-100 rounded-full p-3 mb-2">
                                        <Ionicons name="lock-closed" size={28} color="#D97706" />
                                    </View>
                                    <Text className="text-amber-700 font-semibold mt-2">
                                        {t('secrets.accessRequired')}
                                    </Text>
                                    <Text className="text-text-secondary text-sm mt-1">
                                        {t('secrets.accessRequiredHint')}
                                    </Text>
                                    <View className="flex-row items-center mt-4 bg-primary px-4 py-2 rounded-xl">
                                        <Ionicons name="key-outline" size={18} color="white" />
                                        <Text className="text-white font-semibold ml-2">
                                            {t('requests.requestAccess')}
                                        </Text>
                                    </View>
                                </>
                            )}
                        </Pressable>
                    ) : accessRequest.status === 'pending' ? (
                        // Recipient: Request pending - show waiting state
                        <View testID="pending-request-view" className="items-center py-8">
                            <View className="bg-amber-100 rounded-full p-3 mb-2">
                                <Ionicons name="time-outline" size={28} color="#D97706" />
                            </View>
                            <Text testID="waiting-approval-text" className="text-amber-700 font-semibold mt-2">
                                {t('secrets.waitingApproval')}
                            </Text>
                            <Text testID="auto-approve-countdown" className="text-amber-600 text-sm mt-1">
                                {t('requests.autoApproveIn', { time: formatTimeRemaining(accessRequest.timeoutAt, t('common.expired'), t) })}
                            </Text>
                        </View>
                    ) : accessRequest.status === 'approved' ? (
                        // Recipient: Request approved - can tap to decrypt
                        <Pressable
                            testID="tap-to-reveal-button"
                            className="items-center"
                            onPress={onDecrypt}
                            disabled={isDecrypting}
                        >
                            {isDecrypting ? (
                                <DecryptingAnimation label={t('secrets.decrypting')} />
                            ) : (
                                <View className="items-center py-8">
                                    <View className="bg-green-100 rounded-full p-3 mb-2">
                                        <Ionicons name="checkmark-circle" size={28} color="#16A34A" />
                                    </View>
                                    <Text className="text-green-700 font-semibold mt-2">
                                        {t('requests.approved')}
                                    </Text>
                                    <View className="flex-row items-center mt-4 bg-primary px-4 py-2 rounded-xl">
                                        <Ionicons name="lock-open-outline" size={18} color="white" />
                                        <Text className="text-white font-semibold ml-2">
                                            {t('secrets.tapToDecrypt')}
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </Pressable>
                    ) : accessRequest.status === 'denied' ? (
                        // Recipient: Request denied
                        <View className="items-center py-8">
                            <View className="bg-red-100 rounded-full p-3 mb-2">
                                <Ionicons name="close-circle" size={28} color="#DC2626" />
                            </View>
                            <Text className="text-red-700 font-semibold mt-2">
                                {t('secrets.accessDenied')}
                            </Text>
                            <Text className="text-red-600 text-sm mt-1">
                                {t('secrets.accessDeniedHint')}
                            </Text>
                        </View>
                    ) : (
                        // Recipient: Request cancelled or other status - allow new request
                        <Pressable
                            testID="request-access-button"
                            className="items-center py-8"
                            onPress={onRequestAccess}
                            disabled={isRequestingAccess}
                        >
                            {isRequestingAccess ? (
                                <>
                                    <ActivityIndicator size="small" color="#1E3A5F" />
                                    <Text className="text-primary font-semibold mt-2">
                                        {t('common.loading')}
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <View className="bg-gray-100 rounded-full p-3 mb-2">
                                        <Ionicons name="lock-closed" size={28} color="#6B7280" />
                                    </View>
                                    <Text className="text-text-secondary font-semibold mt-2">
                                        {t('secrets.accessRequired')}
                                    </Text>
                                    <View className="flex-row items-center mt-4 bg-primary px-4 py-2 rounded-xl">
                                        <Ionicons name="key-outline" size={18} color="white" />
                                        <Text className="text-white font-semibold ml-2">
                                            {t('requests.requestAccess')}
                                        </Text>
                                    </View>
                                </>
                            )}
                        </Pressable>
                    )}
                </View>
            </View>
        </>
    );
}
