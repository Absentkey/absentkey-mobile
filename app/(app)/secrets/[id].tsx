import { ConfirmationModal } from '@/components/ConfirmationModal';
import { EncryptionInfoModal } from '@/components/EncryptionInfoModal';
import { FullScreenError } from '@/components/ui/FullScreenError';
import { SkeletonBox } from '@/components/ui/SkeletonBox';
import { RecipientList } from '@/components/secrets/RecipientList';
import { SecretContentPanel } from '@/components/secrets/SecretContentPanel';
import { useSubscription } from '@/context/subscription-context';
import { useSecretDetail } from '@/hooks/useSecretDetail';
import { useSecretActions } from '@/hooks/useSecretActions';
import { FileTypeBadge } from '@/components/ui/FileTypeBadge';
import { formatDate } from '@/lib/date-utils';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Skeleton loading component for secret detail
function SecretDetailSkeleton() {
    return (
        <View className="flex-1 bg-background p-4">
            {/* Header skeleton */}
            <View className="mb-6">
                <SkeletonBox className="h-4 rounded w-16 mb-1" />
                <SkeletonBox className="h-8 rounded w-3/4 mb-4" />
                <View className="flex-row gap-2">
                    <SkeletonBox className="h-8 rounded-full w-20" />
                    <SkeletonBox className="h-8 rounded-full w-28" />
                </View>
            </View>

            {/* Content label skeleton */}
            <View className="flex-row items-center mb-2">
                <SkeletonBox className="h-4 rounded w-20" />
                <SkeletonBox className="h-5 rounded w-32 ml-2" />
            </View>

            {/* Content box skeleton */}
            <SkeletonBox className="rounded-lg min-h-[150px]" />

            {/* Recipients section skeleton */}
            <View className="mt-8">
                <View className="flex-row items-center justify-between mb-3">
                    <SkeletonBox className="h-4 rounded w-24" />
                    <SkeletonBox className="h-8 rounded-full w-20" />
                </View>
                <SkeletonBox className="rounded-lg min-h-[120px]" />
            </View>

            {/* Edit button skeleton */}
            <SkeletonBox className="mt-8 rounded-xl h-14" />

            {/* Delete button skeleton */}
            <SkeletonBox className="mt-4 rounded-xl h-14" />
        </View>
    );
}

export default function SecretDetailScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { status } = useSubscription();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);

    const detail = useSecretDetail(id);
    const actions = useSecretActions({
        id,
        recipientId: detail.recipientId,
        recipients: detail.recipients,
        setRecipients: detail.setRecipients,
        setAccessRequest: detail.setAccessRequest,
        setError: detail.setError,
    });

    const formatDateLocal = (dateString: string) => formatDate(dateString, t('common.yesterday'));

    if (detail.isLoading) {
        return <SecretDetailSkeleton />;
    }

    if (actions.isDeleting || actions.isLeaving) {
        return (
            <View className="flex-1 bg-background items-center justify-center">
                <ActivityIndicator size="large" color="#1E3A5F" />
                {actions.isDeleting && <Text className="text-text-secondary mt-4">{t('secrets.delete')}...</Text>}
                {actions.isLeaving && <Text className="text-text-secondary mt-4">{t('pendingShares.leave')}...</Text>}
            </View>
        );
    }

    // Secret is locked (API determined based on privateKeyHash mismatch)
    if (detail.secretMetadata?.isLocked) {
        return (
            <View testID="secret-locked-screen" className="flex-1 bg-background items-center justify-center p-6">
                <View className="bg-amber-100 rounded-full p-4 mb-4">
                    <Ionicons name="lock-closed" size={48} color="#F59E0B" />
                </View>
                <Text className="text-xl font-bold text-text text-center mb-2">
                    {t('secrets.lockedTitle')}
                </Text>
                <Text className="text-text-secondary text-center mb-6">
                    {t('secrets.lockedMessage')}
                </Text>
                <Pressable
                    testID="secret-locked-recover-button"
                    className="bg-primary px-6 py-3 rounded-xl flex-row items-center mb-4"
                    onPress={() => router.push('/(app)/secrets/recover')}
                >
                    <Ionicons name="key" size={20} color="white" />
                    <Text className="text-white font-semibold ml-2">
                        {t('recovery.bannerButton')}
                    </Text>
                </Pressable>
                <Pressable
                    testID="secret-locked-cancel-button"
                    className="px-4 py-2"
                    onPress={() => router.back()}
                >
                    <Text className="text-text-secondary">
                        {t('common.cancel')}
                    </Text>
                </Pressable>
            </View>
        );
    }

    if (detail.error) {
        return <FullScreenError error={detail.error} onBack={() => router.back()} backLabel={t('common.goBack')} />;
    }

    // Determine the export handler based on secret type
    const handleExport = detail.secretType === 'file' ? detail.handleExportFile : detail.handleExportText;

    return (
        <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            <View className="p-4">
                {/* Flash message (e.g., recipient added successfully) */}
                {detail.flashMessage && (
                    <Pressable
                        className="bg-green-50 p-3 rounded-lg mb-4 flex-row items-center"
                        onPress={() => detail.setFlashMessageState(null)}
                    >
                        <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                        <Text className="text-green-600 ml-2 flex-1">{detail.flashMessage.text}</Text>
                        <Ionicons name="close" size={16} color="#10B981" />
                    </Pressable>
                )}

                {/* Header - no card, clean layout */}
                <View className="mb-6">
                    {/* Subject label */}
                    <Text className="text-sm text-text-secondary mb-1">{t('secrets.subject')}</Text>

                    {/* Title row with optional file badge inline */}
                    <View className="flex-row items-center mb-4">
                        {detail.secretType === 'file' && detail.fileExtension && (
                            <FileTypeBadge extension={detail.fileExtension} variant="badge" />
                        )}
                        <Text className="text-2xl font-bold text-text flex-1" numberOfLines={2}>
                            {detail.subject || (detail.secretType === 'file' && detail.fileExtension
                                ? t('secrets.fileTypeGeneric', { ext: detail.fileExtension.toUpperCase() })
                                : t('secrets.untitled'))}
                        </Text>
                    </View>

                    {/* Meta chips */}
                    <View className="flex-row flex-wrap gap-2">
                        {/* Owner chip */}
                        <View className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-full">
                            <Ionicons name="person" size={14} color="#6B7280" />
                            <Text className="text-sm ml-1.5 text-text-secondary">
                                {detail.isOwner ? t('secrets.ownerYou') : detail.ownerEmail}
                            </Text>
                        </View>

                        {/* Date chip - show modified if available, otherwise created */}
                        {(detail.updatedAt || detail.createdAt) && (
                            <View className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-full">
                                <Ionicons name={detail.updatedAt ? "create-outline" : "time-outline"} size={14} color="#6B7280" />
                                <Text className="text-sm ml-1.5 text-text-secondary">
                                    {detail.updatedAt ? t('secrets.modified', { date: formatDateLocal(detail.updatedAt) }) : formatDateLocal(detail.createdAt!)}
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* Content - encrypted section */}
                <SecretContentPanel
                    isRevealed={detail.isRevealed}
                    isDecrypting={detail.isDecrypting}
                    isOwner={detail.isOwner}
                    secretType={detail.secretType}
                    fileExtension={detail.fileExtension}
                    decryptedContent={detail.decryptedContent}
                    decryptedFileUri={detail.decryptedFileUri}
                    contentOpacity={detail.contentOpacity}
                    imageLoadFailed={detail.imageLoadFailed}
                    pdfLoadFailed={detail.pdfLoadFailed}
                    textLoadFailed={detail.textLoadFailed}
                    onImageLoadFailed={() => detail.setImageLoadFailed(true)}
                    onPdfLoadFailed={() => detail.setPdfLoadFailed(true)}
                    onTextLoadFailed={() => detail.setTextLoadFailed(true)}
                    accessRequest={detail.accessRequest}
                    isRequestingAccess={actions.isRequestingAccess}
                    onDecrypt={detail.decryptAndReveal}
                    onRequestAccess={actions.handleRequestAccess}
                    onExport={handleExport}
                    onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
                />

                {/* Recipients Section - Only visible to owner */}
                <RecipientList
                    recipients={detail.recipients}
                    isLoading={detail.isLoadingRecipients}
                    isOwner={detail.isOwner}
                    onCompleteSharing={(recipientId) => {
                        const recipient = detail.recipients.find(r => r.id === recipientId);
                        if (recipient) {
                            router.push(`/(app)/secrets/complete-sharing?secretId=${id}&recipientId=${recipient.id}&recipientEmail=${encodeURIComponent(recipient.email)}`);
                        }
                    }}
                    onRemoveRecipient={(recipient) => actions.handleRemoveRecipient(recipient)}
                    onAddRecipient={() => {
                        const hasAccess = status === 'trial' || status === 'active' || status === 'grace_period';
                        if (!hasAccess) {
                            router.push('/(app)/paywall');
                            return;
                        }
                        router.push(`/(app)/secrets/add-recipient?secretId=${id}`);
                    }}
                    t={t}
                />

                {/* Edit button */}
                {detail.isOwner && (
                    <Pressable
                        className="mt-8 bg-primary/10 rounded-xl p-4 flex-row items-center justify-center"
                        onPress={() => router.push(`/(app)/secrets/edit?id=${id}`)}
                    >
                        <Ionicons name="pencil" size={20} color="#1E3A5F" />
                        <Text className="text-primary font-semibold ml-2">{t('secrets.edit')}</Text>
                    </Pressable>
                )}

                {/* Delete button (owner) or Leave button (recipient) */}
                {detail.isOwner ? (
                    <Pressable
                        className="mt-4 bg-red-50 rounded-xl p-4 flex-row items-center justify-center mb-8"
                        onPress={() => actions.setShowDeleteConfirm(true)}
                    >
                        <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        <Text className="text-red-500 font-semibold ml-2">{t('secrets.delete')}</Text>
                    </Pressable>
                ) : (
                    <Pressable
                        testID="leave-secret-button"
                        className="mt-4 bg-red-50 rounded-xl p-4 flex-row items-center justify-center mb-8"
                        onPress={() => actions.setShowLeaveConfirm(true)}
                    >
                        <Ionicons name="exit-outline" size={20} color="#EF4444" />
                        <Text className="text-red-500 font-semibold ml-2">{t('pendingShares.leave')}</Text>
                    </Pressable>
                )}
            </View>

            <EncryptionInfoModal
                visible={showEncryptionInfo}
                onClose={() => setShowEncryptionInfo(false)}
            />

            <ConfirmationModal
                visible={actions.showDeleteConfirm}
                onClose={() => actions.setShowDeleteConfirm(false)}
                onConfirm={actions.performDelete}
                title={t('secrets.deleteConfirmTitle')}
                message={t('secrets.deleteConfirmMessage')}
                confirmText={t('secrets.deleteButton')}
                confirmStyle="destructive"
                isLoading={actions.isDeleting}
                icon="trash-outline"
                iconColor="#EF4444"
                iconBgColor="bg-red-100"
                testID="delete-confirm-modal"
            />

            <ConfirmationModal
                visible={!!actions.recipientToRemove}
                onClose={() => actions.setRecipientToRemove(null)}
                onConfirm={actions.performRemoveRecipient}
                title={t('recipients.removeTitle')}
                message={t('recipients.removeMessage', { email: actions.recipientToRemove?.email || '' })}
                confirmText={t('recipients.remove')}
                confirmStyle="destructive"
                isLoading={actions.isRemovingRecipient}
                icon="person-remove"
                iconColor="#EF4444"
                iconBgColor="bg-red-100"
                testID="remove-recipient-modal"
            />

            <ConfirmationModal
                visible={actions.showLeaveConfirm}
                onClose={() => actions.setShowLeaveConfirm(false)}
                onConfirm={actions.performLeave}
                title={t('pendingShares.leaveTitle')}
                message={t('pendingShares.leaveMessage')}
                confirmText={t('pendingShares.leaveConfirm')}
                confirmStyle="destructive"
                isLoading={actions.isLeaving}
                icon="exit-outline"
                iconColor="#EF4444"
                iconBgColor="bg-red-100"
                testID="leave-confirm-modal"
            />
        </ScrollView>
    );
}
