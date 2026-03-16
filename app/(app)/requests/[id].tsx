import { ConfirmationModal } from '@/components/ConfirmationModal';
import { DismissibleErrorBanner } from '@/components/ui/ErrorBanner';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { useAuth } from '@/context';
import { type AccessRequest } from '@/lib/api/core';
import { approveRequest, cancelRequest, denyRequest, getIncomingRequests, getOutgoingRequests, getRequestSecret } from '@/lib/api/requests';
import { decryptContent, decryptEscrowKey, fromBase64 } from '@/lib/crypto';
import { getPrivateKey } from '@/lib/secure-store';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatTimeRemaining } from '@/lib/date-utils';

type ConfirmationType = 'approve' | 'deny' | 'cancel' | null;

export default function RequestDetailScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, privateKeyHash } = useAuth();
    const { id, type } = useLocalSearchParams<{ id: string; type: 'incoming' | 'outgoing' }>();
    const [request, setRequest] = useState<AccessRequest | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmationType, setConfirmationType] = useState<ConfirmationType>(null);

    const loadRequest = useCallback(async () => {
        if (!id) return;

        try {
            setIsLoading(true);
            setError(null);
            const result = type === 'incoming'
                ? await getIncomingRequests(privateKeyHash)
                : await getOutgoingRequests(privateKeyHash);

            const found = result.requests.find(r => r.id === id);
            setRequest(found || null);
        } catch (err) {
            console.warn('[RequestDetail] Failed to load:', err);
        } finally {
            setIsLoading(false);
        }
    }, [id, type, privateKeyHash]);

    useFocusEffect(
        useCallback(() => {
            loadRequest();
        }, [loadRequest])
    );

    const handleApprove = () => {
        setConfirmationType('approve');
    };

    const handleDeny = () => {
        setConfirmationType('deny');
    };

    const handleCancel = () => {
        setConfirmationType('cancel');
    };

    const handleConfirm = async () => {
        if (!confirmationType) return;

        setIsProcessing(true);
        setError(null);

        try {
            switch (confirmationType) {
                case 'approve':
                    await approveRequest(id, privateKeyHash || '');
                    break;
                case 'deny':
                    await denyRequest(id, privateKeyHash || '');
                    break;
                case 'cancel':
                    await cancelRequest(id, privateKeyHash || '');
                    break;
            }
            setConfirmationType(null);
            router.back();
        } catch (err) {
            setConfirmationType(null);
            setError(err instanceof Error ? err.message : t('common.error'));
        } finally {
            setIsProcessing(false);
        }
    };

    const handleViewSecret = async () => {
        if (!user) {
            setError(t('errors.UNAUTHORIZED'));
            return;
        }

        if (request?.isLocked) {
            setError(t('secrets.lockedError'));
            return;
        }

        setIsRevealing(true);
        setError(null);
        try {
            const privateKey = await getPrivateKey(user.id);
            if (!privateKey) {
                setError(t('errors.keysNotFound'));
                return;
            }

            const secretData = await getRequestSecret(id, privateKeyHash || '');

            const encryptedEscrow = fromBase64(secretData.encryptedEscrowKey);
            const ownerPubKey = fromBase64(secretData.ownerPublicKey);
            const privKey = fromBase64(privateKey);

            const contentKey = decryptEscrowKey(encryptedEscrow, ownerPubKey, privKey);

            // Blob is already Uint8Array (binary download)
            const nonce = fromBase64(secretData.contentNonce);

            const decrypted = decryptContent(secretData.encryptedBlob, nonce, contentKey);

            setDecryptedContent(decrypted);

            // Wipe key material
            contentKey.fill(0);
            privKey.fill(0);
        } catch (err) {
            console.error('[RequestDetail] Decrypt error:', err);
            setError(t('secrets.decryptError'));
        } finally {
            setIsRevealing(false);
        }
    };

    const getConfirmationConfig = () => {
        switch (confirmationType) {
            case 'approve':
                return {
                    title: t('requests.approveTitle'),
                    message: t('requests.approveMessage'),
                    confirmText: t('requests.approveConfirm'),
                    confirmStyle: 'primary' as const,
                    icon: 'checkmark-circle-outline' as const,
                    iconColor: '#16A34A',
                    iconBgColor: 'bg-green-100',
                    testID: 'approve-confirm-modal',
                };
            case 'deny':
                return {
                    title: t('requests.denyTitle'),
                    message: t('requests.denyMessage'),
                    confirmText: t('requests.denyConfirm'),
                    confirmStyle: 'destructive' as const,
                    icon: 'close-circle-outline' as const,
                    iconColor: '#DC2626',
                    iconBgColor: 'bg-red-100',
                    testID: 'deny-confirm-modal',
                };
            case 'cancel':
                return {
                    title: t('requests.cancelTitle'),
                    message: t('requests.cancelMessage'),
                    confirmText: t('requests.cancelConfirm'),
                    confirmStyle: 'destructive' as const,
                    icon: 'close-circle-outline' as const,
                    iconColor: '#6B7280',
                    iconBgColor: 'bg-gray-100',
                    testID: 'cancel-confirm-modal',
                };
            default:
                return null;
        }
    };

    const confirmConfig = getConfirmationConfig();

    if (isLoading) {
        return (
            <>
                <Stack.Screen options={{ title: t('requests.title') }} />
                <FullScreenLoader />
            </>
        );
    }

    if (!request) {
        return (
            <>
                <Stack.Screen options={{ title: t('requests.title') }} />
                <View className="flex-1 bg-background items-center justify-center p-4">
                    <Ionicons name="alert-circle-outline" size={48} color="#9CA3AF" />
                    <Text className="text-lg text-text-secondary mt-4">
                        {t('requests.notFound')}
                    </Text>
                    <Pressable
                        className="mt-6 px-6 py-3"
                        onPress={() => router.back()}
                    >
                        <Text className="text-primary font-medium">{t('common.goBack')}</Text>
                    </Pressable>
                </View>
            </>
        );
    }

    const isIncoming = type === 'incoming';
    const isPending = request.status === 'pending';
    const isApproved = request.status === 'approved';

    // Status colors and icons
    const statusConfig = {
        pending: { color: '#D97706', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', secondaryText: 'text-amber-600', icon: 'time-outline' as const },
        approved: { color: '#16A34A', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', secondaryText: 'text-green-600', icon: 'checkmark-circle-outline' as const },
        denied: { color: '#DC2626', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', secondaryText: 'text-red-600', icon: 'close-circle-outline' as const },
        cancelled: { color: '#6B7280', bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', secondaryText: 'text-gray-500', icon: 'close-circle-outline' as const },
    };
    const status = statusConfig[request.status];

    const contactEmail = isIncoming ? request.recipientEmail : request.ownerEmail;

    return (
        <>
            <Stack.Screen options={{ title: t('requests.title') }} />
            <View className="flex-1 bg-background">
                <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 16) }}>
                    <View className="p-4 flex-1">
                        {/* Error Banner */}
                        <DismissibleErrorBanner error={error} onDismiss={() => setError(null)} />

                        {/* Hero -- lock icon + sentence + date */}
                        <View className="items-center mt-6 mb-8">
                            {/* Lock icon */}
                            <View className="bg-primary/10 rounded-full p-4 mb-5">
                                <Ionicons name="lock-closed" size={32} color="#1E3A5F" />
                            </View>

                            {/* Sentence */}
                            {isIncoming ? (
                                <Text className="text-lg text-text-secondary text-center leading-7 px-2">
                                    <Text className="text-primary font-semibold">{contactEmail}</Text>
                                    {' '}{t('requests.requestsAccessTo')}{'\n'}
                                    <Text className="text-xl text-text font-bold">{request.secretSubject || t('secrets.untitled')}</Text>
                                </Text>
                            ) : (
                                <Text className="text-lg text-text-secondary text-center leading-7 px-2">
                                    {t('requests.youRequestedAccessTo')}{'\n'}
                                    <Text className="text-xl text-text font-bold">{request.secretSubject || t('secrets.untitled')}</Text>
                                </Text>
                            )}

                        </View>

                        {/* Status + timer banner */}
                        <View className={`${status.bg} rounded-xl border ${status.border} p-4 mb-4`}>
                            <View className="flex-row items-center">
                                <Ionicons name={status.icon} size={20} color={status.color} />
                                <Text className={`ml-2 font-semibold ${status.text}`}>
                                    {t(`requests.${request.status}`)}
                                    {isPending && request.timeoutAt && (
                                        ` · ${t('requests.autoApproveIn', { time: formatTimeRemaining(request.timeoutAt, t('common.expired'), t) })}`
                                    )}
                                </Text>
                            </View>
                            {isPending && (
                                <Text className={`${status.secondaryText} text-sm mt-2`}>
                                    {isIncoming
                                        ? t('requests.timeoutWarningOwner')
                                        : t('requests.timeoutWarningRecipient')}
                                </Text>
                            )}
                            {request.resolvedBy && request.status !== 'pending' && (
                                <Text className={`${status.secondaryText} text-sm mt-1`}>
                                    {t(`requests.resolvedBy${request.resolvedBy.charAt(0).toUpperCase() + request.resolvedBy.slice(1)}`)}
                                </Text>
                            )}
                        </View>

                        {/* Decrypted Secret Content (if revealed) */}
                        {decryptedContent && (
                            <View className="bg-green-50 rounded-xl border border-green-200 p-4 mb-4">
                                <View className="flex-row items-center mb-3">
                                    <Ionicons name="lock-open-outline" size={20} color="#16A34A" />
                                    <Text className="text-lg font-semibold text-green-700 ml-2">
                                        {t('requests.secretContent')}
                                    </Text>
                                </View>
                                <View className="bg-white rounded-lg p-3 border border-green-100">
                                    <Text className="text-text font-mono" selectable>
                                        {decryptedContent}
                                    </Text>
                                </View>
                                <Pressable
                                    className="mt-3 items-center"
                                    onPress={() => setDecryptedContent(null)}
                                >
                                    <Text className="text-green-600 font-medium">
                                        {t('secrets.hideContent')}
                                    </Text>
                                </Pressable>
                            </View>
                        )}

                        {/* Spacer -- less aggressive, just enough to push buttons down */}
                        <View className="flex-1 min-h-[40px]" />

                        {/* Actions */}
                        <View className="gap-3">
                            {/* Owner actions: Approve/Deny (only for pending incoming requests) */}
                            {isIncoming && isPending && (
                                <>
                                    <Pressable
                                        testID="approve-button"
                                        className="rounded-xl py-4 items-center border-2 border-emerald-400 active:bg-emerald-50"
                                        onPress={handleApprove}
                                        disabled={isProcessing}
                                    >
                                        {isProcessing ? (
                                            <ActivityIndicator size="small" color="#34D399" />
                                        ) : (
                                            <View className="flex-row items-center">
                                                <Ionicons name="checkmark-circle-outline" size={20} color="#34D399" />
                                                <Text className="text-emerald-400 font-semibold text-lg ml-2">
                                                    {t('requests.approve')}
                                                </Text>
                                            </View>
                                        )}
                                    </Pressable>

                                    <Pressable
                                        testID="deny-button"
                                        className="bg-red-400 rounded-xl py-4 items-center active:bg-red-500"
                                        onPress={handleDeny}
                                        disabled={isProcessing}
                                    >
                                        {isProcessing ? (
                                            <ActivityIndicator size="small" color="white" />
                                        ) : (
                                            <View className="flex-row items-center">
                                                <Ionicons name="close-circle-outline" size={20} color="white" />
                                                <Text className="text-white font-semibold text-lg ml-2">
                                                    {t('requests.deny')}
                                                </Text>
                                            </View>
                                        )}
                                    </Pressable>
                                </>
                            )}

                            {/* Recipient actions: Cancel (only for pending outgoing requests) */}
                            {!isIncoming && isPending && (
                                <Pressable
                                    testID="cancel-request-button"
                                    className="bg-gray-200 rounded-xl py-4 items-center active:bg-gray-300"
                                    onPress={handleCancel}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? (
                                        <ActivityIndicator size="small" color="#6B7280" />
                                    ) : (
                                        <Text className="text-text-secondary font-semibold text-lg">
                                            {t('requests.cancel')}
                                        </Text>
                                    )}
                                </Pressable>
                            )}

                            {/* Recipient actions: View Secret (only for approved outgoing requests) */}
                            {!isIncoming && isApproved && !decryptedContent && (
                                <Pressable
                                    testID="view-secret-button"
                                    className="bg-primary rounded-xl py-4 items-center active:bg-primary/90"
                                    onPress={handleViewSecret}
                                    disabled={isRevealing}
                                >
                                    {isRevealing ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <View className="flex-row items-center">
                                            <Ionicons name="eye-outline" size={20} color="white" />
                                            <Text className="text-white font-semibold text-lg ml-2">
                                                {t('requests.viewSecret')}
                                            </Text>
                                        </View>
                                    )}
                                </Pressable>
                            )}

                        </View>
                    </View>
                </ScrollView>

                {/* Confirmation Modal */}
                {confirmConfig && (
                    <ConfirmationModal
                        visible={!!confirmationType}
                        onClose={() => setConfirmationType(null)}
                        onConfirm={handleConfirm}
                        title={confirmConfig.title}
                        message={confirmConfig.message}
                        confirmText={confirmConfig.confirmText}
                        confirmStyle={confirmConfig.confirmStyle}
                        isLoading={isProcessing}
                        icon={confirmConfig.icon}
                        iconColor={confirmConfig.iconColor}
                        iconBgColor={confirmConfig.iconBgColor}
                        testID={confirmConfig.testID}
                    />
                )}
            </View>
        </>
    );
}
