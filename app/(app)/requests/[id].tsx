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
            // Load from appropriate endpoint based on type - pass privateKeyHash for lock detection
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

        // Check if request is locked (API determines this based on privateKeyHash)
        if (request?.isLocked) {
            setError(t('secrets.lockedError'));
            return;
        }

        setIsRevealing(true);
        setError(null);
        try {
            // Get the private key from secure store
            const privateKey = await getPrivateKey(user.id);
            if (!privateKey) {
                setError(t('errors.keysNotFound'));
                return;
            }

            const secretData = await getRequestSecret(id, privateKeyHash || '');

            // Decrypt the escrow key to get the content key
            const encryptedEscrow = fromBase64(secretData.encryptedEscrowKey);
            const ownerPubKey = fromBase64(secretData.ownerPublicKey);
            const privKey = fromBase64(privateKey);

            const contentKey = decryptEscrowKey(encryptedEscrow, ownerPubKey, privKey);

            // Decrypt the content with the content key
            const encryptedBlob = fromBase64(secretData.encryptedBlob);
            const nonce = fromBase64(secretData.contentNonce);

            const decrypted = decryptContent(encryptedBlob, nonce, contentKey);

            setDecryptedContent(decrypted);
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
        pending: { color: '#D97706', bg: 'bg-amber-100', text: 'text-amber-700', icon: 'time-outline' as const },
        approved: { color: '#16A34A', bg: 'bg-green-100', text: 'text-green-700', icon: 'checkmark-circle-outline' as const },
        denied: { color: '#DC2626', bg: 'bg-red-100', text: 'text-red-700', icon: 'close-circle-outline' as const },
        cancelled: { color: '#6B7280', bg: 'bg-gray-100', text: 'text-gray-700', icon: 'close-circle-outline' as const },
    };
    const status = statusConfig[request.status];

    return (
        <>
            <Stack.Screen options={{ title: t('requests.title') }} />
            <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}>
                <View className="p-4 gap-4">
                    {/* Error Banner */}
                    <DismissibleErrorBanner error={error} onDismiss={() => setError(null)} />

                    {/* Secret Info Card */}
                    <View className="bg-white rounded-xl border border-gray-200 p-4">
                        <View className="flex-row items-center mb-4">
                            <Ionicons name="document-lock-outline" size={24} color="#1E3A5F" />
                            <Text className="text-xl font-bold text-text ml-3 flex-1">
                                {request.secretSubject || t('secrets.untitled')}
                            </Text>
                        </View>

                        {/* Status Badge */}
                        <View className={`flex-row items-center ${status.bg} rounded-lg p-3 mb-4`}>
                            <Ionicons name={status.icon} size={20} color={status.color} />
                            <Text className={`ml-2 font-semibold ${status.text}`}>
                                {t(`requests.${request.status}`)}
                            </Text>
                            {request.resolvedBy && request.status !== 'pending' && (
                                <Text className={`ml-2 ${status.text}`}>
                                    ({t(`requests.resolvedBy${request.resolvedBy.charAt(0).toUpperCase() + request.resolvedBy.slice(1)}`)})
                                </Text>
                            )}
                        </View>

                        {/* Details */}
                        <View className="gap-3">
                            {isIncoming ? (
                                // Owner sees recipient info
                                <View className="flex-row items-center">
                                    <Ionicons name="person-outline" size={18} color="#6B7280" />
                                    <Text className="text-text-secondary ml-2">{t('requests.recipientEmail')}:</Text>
                                    <Text className="text-text font-medium ml-2">{request.recipientEmail}</Text>
                                </View>
                            ) : (
                                // Recipient sees owner info (masked)
                                <View className="flex-row items-center">
                                    <Ionicons name="person-outline" size={18} color="#6B7280" />
                                    <Text className="text-text-secondary ml-2">{t('requests.ownerEmail')}:</Text>
                                    <Text className="text-text font-medium ml-2">{request.ownerEmail}</Text>
                                </View>
                            )}

                            {/* Reason if provided */}
                            {request.reason && (
                                <View>
                                    <View className="flex-row items-center">
                                        <Ionicons name="chatbubble-outline" size={18} color="#6B7280" />
                                        <Text className="text-text-secondary ml-2">{t('requests.reason')}:</Text>
                                    </View>
                                    <Text className="text-text mt-1 ml-7 italic">&quot;{request.reason}&quot;</Text>
                                </View>
                            )}

                            {/* Created date */}
                            <View className="flex-row items-center">
                                <Ionicons name="calendar-outline" size={18} color="#6B7280" />
                                <Text className="text-text-secondary ml-2">
                                    {new Date(request.createdAt).toLocaleDateString()}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Timeout Warning (for pending requests) */}
                    {isPending && (
                        <View className="bg-red-50 rounded-xl border border-red-200 p-4">
                            <View className="flex-row items-center mb-2">
                                <Ionicons name="warning-outline" size={24} color="#DC2626" />
                                <Text className="text-lg font-semibold text-red-700 ml-2">
                                    {t('requests.autoApproveIn', { time: formatTimeRemaining(request.timeoutAt, t('common.expired')) })}
                                </Text>
                            </View>
                            <Text className="text-red-600 text-sm">
                                {isIncoming
                                    ? t('requests.timeoutWarningOwner')
                                    : t('requests.timeoutWarningRecipient')}
                            </Text>
                        </View>
                    )}

                    {/* Decrypted Secret Content (if revealed) */}
                    {decryptedContent && (
                        <View className="bg-green-50 rounded-xl border border-green-200 p-4">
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

                    {/* Actions */}
                    <View className="gap-3 mt-4">
                        {/* Owner actions: Approve/Deny (only for pending incoming requests) */}
                        {isIncoming && isPending && (
                            <>
                                <Pressable
                                    testID="approve-button"
                                    className="bg-green-600 rounded-xl py-4 items-center active:bg-green-700"
                                    onPress={handleApprove}
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? (
                                        <ActivityIndicator size="small" color="white" />
                                    ) : (
                                        <View className="flex-row items-center">
                                            <Ionicons name="checkmark-circle-outline" size={20} color="white" />
                                            <Text className="text-white font-semibold text-lg ml-2">
                                                {t('requests.approve')}
                                            </Text>
                                        </View>
                                    )}
                                </Pressable>

                                <Pressable
                                    testID="deny-button"
                                    className="bg-red-600 rounded-xl py-4 items-center active:bg-red-700"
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

                        {/* Go Back button */}
                        <Pressable
                            className="py-4 items-center"
                            onPress={() => router.back()}
                        >
                            <Text className="text-primary font-medium">
                                {t('common.goBack')}
                            </Text>
                        </Pressable>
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
        </>
    );
}
