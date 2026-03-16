import { KeyCreationBanner, RecoveryBanner } from '@/components/banners';
import { ConfirmationModal } from '@/components/ConfirmationModal';
import { LockedSecretModal } from '@/components/LockedSecretModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { DismissibleErrorBanner } from '@/components/ui/ErrorBanner';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { ShareAcceptedModal } from '@/components/ShareAcceptedModal';
import { useAuth } from '@/context';
import { type AccessRequest, type PendingEscrow, type PendingShare } from '@/lib/api/core';
import { acceptShare, declineShare, getPendingShares } from '@/lib/api/recipients';
import { getIncomingRequests, getOutgoingRequests } from '@/lib/api/requests';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatTimeRemaining } from '@/lib/date-utils';

export default function PendingSharesScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { needsRecovery, needsKeyCreation, privateKeyHash, refreshKeyStatus } = useAuth();
    const [pendingShares, setPendingShares] = useState<PendingShare[]>([]);
    const [pendingEscrow, setPendingEscrow] = useState<PendingEscrow[]>([]);
    const [incomingRequests, setIncomingRequests] = useState<AccessRequest[]>([]);
    const [outgoingRequests, setOutgoingRequests] = useState<AccessRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [showAcceptedModal, setShowAcceptedModal] = useState(false);
    const [acceptedStatus, setAcceptedStatus] = useState<'ready' | 'owner_pending_escrow'>('ready');
    const [error, setError] = useState<string | null>(null);
    const [shareToDecline, setShareToDecline] = useState<PendingShare | null>(null);
    const [showLockedModal, setShowLockedModal] = useState(false);

    const loadPendingShares = useCallback(async (showRefresh = false) => {
        if (showRefresh) {
            setIsRefreshing(true);
        }
        try {
            // Load all data in parallel - pass privateKeyHash for lock detection
            const [sharesResult, incomingResult, outgoingResult] = await Promise.all([
                getPendingShares(privateKeyHash),
                getIncomingRequests(privateKeyHash).catch(() => ({ requests: [] })),
                getOutgoingRequests(privateKeyHash).catch(() => ({ requests: [] })),
            ]);

            setPendingShares(sharesResult.pending);
            setPendingEscrow(sharesResult.pendingEscrow || []);
            // Only show pending incoming requests (owners need to act on these)
            setIncomingRequests(incomingResult.requests.filter(r => r.status === 'pending'));
            // Show all outgoing requests (recipients want to see their request status)
            setOutgoingRequests(outgoingResult.requests);
        } catch (err) {
            console.warn('[PendingShares] Failed to load:', err);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [privateKeyHash]);

    useFocusEffect(
        useCallback(() => {
            refreshKeyStatus();
            loadPendingShares();
        }, [loadPendingShares, refreshKeyStatus])
    );

    const handleAccept = async (share: PendingShare) => {
        setProcessingId(share.id);
        setError(null);

        // Optimistic update: remove from list immediately
        setPendingShares(prev => prev.filter(s => s.id !== share.id));

        try {
            const result = await acceptShare(share.id, privateKeyHash || undefined);
            // Set the status for the modal (treat anything other than owner_pending_escrow as ready)
            setAcceptedStatus(result.status === 'owner_pending_escrow' ? 'owner_pending_escrow' : 'ready');
            // Show success modal
            setShowAcceptedModal(true);
        } catch (err) {
            console.warn('[PendingShares] Accept failed:', err);
            // Rollback: restore the item to the list
            setPendingShares(prev => [...prev, share]);
            setError(err instanceof Error ? err.message : t('common.error'));
        } finally {
            setProcessingId(null);
        }
    };

    const handleDecline = (share: PendingShare) => {
        setShareToDecline(share);
    };

    const performDecline = async () => {
        if (!shareToDecline) return;

        const share = shareToDecline;
        setShareToDecline(null);
        setProcessingId(share.id);
        setError(null);

        // Optimistic update: remove from list immediately
        setPendingShares(prev => prev.filter(s => s.id !== share.id));

        try {
            await declineShare(share.id, privateKeyHash || undefined);
            // No success alert needed - item is removed from list
        } catch (err) {
            console.warn('[PendingShares] Decline failed:', err);
            // Rollback: restore the item to the list
            setPendingShares(prev => [...prev, share]);
            setError(err instanceof Error ? err.message : t('common.error'));
        } finally {
            setProcessingId(null);
        }
    };

    if (isLoading) {
        return <FullScreenLoader />;
    }

    return (
        <>
            <ScrollView
                className="flex-1 bg-background"
                contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={() => loadPendingShares(true)}
                        colors={['#1E3A5F']}
                        tintColor="#1E3A5F"
                    />
                }
            >
                <View className="p-4">
                    {/* Error Banner */}
                    <DismissibleErrorBanner error={error} onDismiss={() => setError(null)} />

                    {/* Key Status Banners */}
                    {needsKeyCreation && <KeyCreationBanner />}
                    {needsRecovery && !needsKeyCreation && <RecoveryBanner />}

                    {pendingShares.length === 0 && pendingEscrow.length === 0 && incomingRequests.length === 0 && outgoingRequests.length === 0 ? (
                        <View testID="no-pending-shares">
                            <EmptyState
                                icon="mail-open-outline"
                                title={t('pendingShares.empty')}
                                subtitle={t('pendingShares.emptyHint')}
                                action={{
                                    label: t('common.goBack'),
                                    onPress: () => router.back(),
                                    testID: 'go-back-button',
                                }}
                            />
                        </View>
                    ) : (
                        <View className="gap-6">
                            {/* Pending Escrow Section (Owner needs to complete sharing) */}
                            {pendingEscrow.length > 0 && (
                                <View>
                                    <Text className="text-sm font-medium text-text-secondary mb-3 uppercase tracking-wide">
                                        {t('pendingShares.completeSharing')}
                                    </Text>
                                    <View className="gap-4">
                                        {pendingEscrow.map((escrow) => {
                                            // Use API's isLocked flag for per-item lock detection
                                            const escrowLocked = escrow.isLocked;
                                            return (
                                                <Pressable
                                                    key={escrow.id}
                                                    testID="escrow-card"
                                                    className={`rounded-xl border p-4 ${escrowLocked ? 'bg-gray-50 border-gray-200' : 'bg-amber-50 border-amber-200 active:bg-amber-100'}`}
                                                    onPress={() => {
                                                        if (escrowLocked) {
                                                            setShowLockedModal(true);
                                                            return;
                                                        }
                                                        router.push({
                                                            pathname: '/secrets/complete-sharing',
                                                            params: {
                                                                secretId: escrow.secretId,
                                                                recipientId: escrow.id,
                                                                recipientEmail: encodeURIComponent(escrow.recipientEmail || ''),
                                                            },
                                                        });
                                                    }}
                                                >
                                                    {/* Secret Subject */}
                                                    <View className="flex-row items-center mb-3">
                                                        <Ionicons name={escrowLocked ? 'lock-closed' : 'key-outline'} size={20} color={escrowLocked ? '#9CA3AF' : '#D97706'} />
                                                        <Text className={`text-lg font-semibold ml-2 flex-1 ${escrowLocked ? 'text-gray-400' : 'text-text'}`}>
                                                            {escrowLocked ? t('secrets.lockedSecret') : (escrow.secretSubject || t('secrets.untitled'))}
                                                        </Text>
                                                        {escrowLocked ? (
                                                            <View className="bg-amber-100 rounded-full px-2 py-1 flex-row items-center">
                                                                <Ionicons name="lock-closed" size={12} color="#F59E0B" />
                                                                <Text className="text-amber-600 text-xs ml-1 font-medium">
                                                                    {t('secrets.locked')}
                                                                </Text>
                                                            </View>
                                                        ) : (
                                                            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                                        )}
                                                    </View>

                                                    {/* Recipient */}
                                                    {!escrowLocked && (
                                                        <View className="flex-row items-center mb-2">
                                                            <Ionicons name="person-outline" size={16} color="#6B7280" />
                                                            <Text className="text-sm ml-2 text-text-secondary">
                                                                {t('pendingShares.to')}: {escrow.recipientEmail}
                                                            </Text>
                                                        </View>
                                                    )}

                                                    {/* Info */}
                                                    <View className={`flex-row items-center mt-2 rounded-lg p-2 ${escrowLocked ? 'bg-gray-100' : 'bg-amber-100'}`}>
                                                        <Ionicons name="information-circle" size={16} color={escrowLocked ? '#9CA3AF' : '#D97706'} />
                                                        <Text className={`text-xs ml-2 flex-1 ${escrowLocked ? 'text-gray-500' : 'text-amber-700'}`}>
                                                            {escrowLocked ? t('pendingShares.escrowLockedHint') : t('pendingShares.escrowHint')}
                                                        </Text>
                                                    </View>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                </View>
                            )}

                            {/* Pending Shares Section (Incoming shares for recipient) */}
                            {pendingShares.length > 0 && (
                                <View>
                                    {pendingEscrow.length > 0 && (
                                        <Text className="text-sm font-medium text-text-secondary mb-3 uppercase tracking-wide">
                                            {t('pendingShares.incomingShares')}
                                        </Text>
                                    )}
                                    <View className="gap-4">
                                        {pendingShares.map((share) => {
                                            const isProcessing = processingId === share.id;
                                            // Use API's isLocked flag for per-item lock detection
                                            const shareLocked = share.isLocked;
                                            return (
                                                <View
                                                    key={share.id}
                                                    className={`rounded-xl border p-4 ${shareLocked ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'}`}
                                                >
                                                    {/* Secret Subject */}
                                                    <View className="flex-row items-center mb-3">
                                                        <Ionicons name={shareLocked ? 'lock-closed' : 'document-lock-outline'} size={20} color={shareLocked ? '#9CA3AF' : '#1E3A5F'} />
                                                        <Text className={`text-lg font-semibold ml-2 flex-1 ${shareLocked ? 'text-gray-400' : 'text-text'}`}>
                                                            {shareLocked ? t('secrets.lockedShare') : (share.secretSubject || t('secrets.untitled'))}
                                                        </Text>
                                                        {shareLocked && (
                                                            <View className="bg-amber-100 rounded-full px-2 py-1 flex-row items-center">
                                                                <Ionicons name="lock-closed" size={12} color="#F59E0B" />
                                                                <Text className="text-amber-600 text-xs ml-1 font-medium">
                                                                    {t('secrets.locked')}
                                                                </Text>
                                                            </View>
                                                        )}
                                                    </View>

                                                    {/* Owner - hidden when locked */}
                                                    {!shareLocked && (
                                                        <View className="flex-row items-center mb-2">
                                                            <Ionicons name="person-outline" size={16} color="#6B7280" />
                                                            <Text className="text-sm text-text-secondary ml-2">
                                                                {t('pendingShares.from')}: {share.ownerEmail}
                                                            </Text>
                                                        </View>
                                                    )}

                                                    {/* Timeout */}
                                                    <View className="flex-row items-center mb-4">
                                                        <Ionicons name="time-outline" size={16} color={shareLocked ? '#D1D5DB' : '#6B7280'} />
                                                        <Text className={`text-sm ml-2 ${shareLocked ? 'text-gray-300' : 'text-text-secondary'}`}>
                                                            {t('pendingShares.timeout')}: {share.timeoutDays} {share.timeoutDays === 1 ? t('common.day') : t('common.days')}
                                                        </Text>
                                                    </View>

                                                    {/* Actions - disabled when locked */}
                                                    {shareLocked ? (
                                                        <View className="flex-row items-center bg-gray-100 rounded-lg p-2">
                                                            <Ionicons name="information-circle" size={16} color="#9CA3AF" />
                                                            <Text className="text-xs text-gray-500 ml-2 flex-1">
                                                                {t('secrets.lockedDescription')}
                                                            </Text>
                                                        </View>
                                                    ) : (
                                                        <View className="flex-row gap-3">
                                                            <Pressable
                                                                testID="decline-share-button"
                                                                className="flex-1 bg-gray-100 rounded-xl py-3 items-center active:bg-gray-200"
                                                                onPress={() => handleDecline(share)}
                                                                disabled={isProcessing}
                                                            >
                                                                {isProcessing ? (
                                                                    <ActivityIndicator size="small" color="#6B7280" />
                                                                ) : (
                                                                    <Text className="text-text-secondary font-semibold">
                                                                        {t('pendingShares.decline')}
                                                                    </Text>
                                                                )}
                                                            </Pressable>
                                                            <Pressable
                                                                testID="accept-share-button"
                                                                className="flex-1 bg-primary rounded-xl py-3 items-center active:bg-primary/90"
                                                                onPress={() => handleAccept(share)}
                                                                disabled={isProcessing}
                                                            >
                                                                {isProcessing ? (
                                                                    <ActivityIndicator size="small" color="white" />
                                                                ) : (
                                                                    <Text className="text-white font-semibold">
                                                                        {t('pendingShares.accept')}
                                                                    </Text>
                                                                )}
                                                            </Pressable>
                                                        </View>
                                                    )}
                                                </View>
                                            );
                                        })}
                                    </View>
                                </View>
                            )}

                            {/* Incoming Access Requests Section (Owner needs to approve/deny) */}
                            {incomingRequests.length > 0 && (
                                <View>
                                    <Text className="text-sm font-medium text-text-secondary mb-3 uppercase tracking-wide">
                                        {t('requests.accessRequestsTitle')}
                                    </Text>
                                    <View className="gap-4">
                                        {incomingRequests.map((request) => (
                                            <Pressable
                                                key={request.id}
                                                testID="incoming-request-card"
                                                className="bg-amber-50 rounded-xl border border-amber-200 p-4 active:bg-amber-100"
                                                onPress={() => router.push({
                                                    pathname: '/requests/[id]',
                                                    params: { id: request.id, type: 'incoming' },
                                                })}
                                            >
                                                {/* Secret Subject */}
                                                <View className="flex-row items-center mb-3">
                                                    <Ionicons name="time-outline" size={20} color="#D97706" />
                                                    <Text className="text-lg font-semibold text-text ml-2 flex-1">
                                                        {request.secretSubject || t('secrets.untitled')}
                                                    </Text>
                                                    <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                                </View>

                                                {/* Recipient */}
                                                <View className="flex-row items-center mb-2">
                                                    <Ionicons name="person-outline" size={16} color="#6B7280" />
                                                    <Text className="text-sm text-text-secondary ml-2">
                                                        {t('requests.requestedBy', { email: request.recipientEmail })}
                                                    </Text>
                                                </View>

                                                {/* Reason if provided */}
                                                {request.reason && (
                                                    <View className="flex-row items-start mb-2">
                                                        <Ionicons name="chatbubble-outline" size={16} color="#6B7280" style={{ marginTop: 2 }} />
                                                        <Text className="text-sm text-text-secondary ml-2 flex-1" numberOfLines={2}>
                                                            &quot;{request.reason}&quot;
                                                        </Text>
                                                    </View>
                                                )}

                                                {/* Timeout countdown */}
                                                <View className="flex-row items-center mt-2 bg-amber-100 rounded-lg p-2">
                                                    <Ionicons name="time-outline" size={16} color="#D97706" />
                                                    <Text className="text-xs text-amber-700 ml-2 flex-1 font-medium">
                                                        {t('requests.autoApproveIn', { time: formatTimeRemaining(request.timeoutAt, t('common.expired'), t) })}
                                                    </Text>
                                                </View>
                                            </Pressable>
                                        ))}
                                    </View>
                                </View>
                            )}

                            {/* Outgoing Access Requests Section (Recipient's own requests) */}
                            {outgoingRequests.length > 0 && (
                                <View>
                                    <Text className="text-sm font-medium text-text-secondary mb-3 uppercase tracking-wide">
                                        {t('requests.outgoing')}
                                    </Text>
                                    <View className="gap-4">
                                        {outgoingRequests.map((request) => {
                                            const statusColors = {
                                                pending: { bg: 'bg-amber-50', border: 'border-amber-200', icon: '#D97706', text: 'text-amber-700' },
                                                approved: { bg: 'bg-green-50', border: 'border-green-200', icon: '#16A34A', text: 'text-green-700' },
                                                denied: { bg: 'bg-red-50', border: 'border-red-200', icon: '#DC2626', text: 'text-red-700' },
                                                cancelled: { bg: 'bg-gray-50', border: 'border-gray-200', icon: '#6B7280', text: 'text-gray-700' },
                                            };
                                            const colors = statusColors[request.status];
                                            const statusIcon = {
                                                pending: 'time-outline',
                                                approved: 'checkmark-circle-outline',
                                                denied: 'close-circle-outline',
                                                cancelled: 'close-circle-outline',
                                            }[request.status] as 'time-outline' | 'checkmark-circle-outline' | 'close-circle-outline';

                                            return (
                                                <Pressable
                                                    key={request.id}
                                                    testID="outgoing-request-card"
                                                    className={`${colors.bg} rounded-xl border ${colors.border} p-4 active:opacity-80`}
                                                    onPress={() => router.push({
                                                        pathname: '/requests/[id]',
                                                        params: { id: request.id, type: 'outgoing' },
                                                    })}
                                                >
                                                    {/* Secret Subject */}
                                                    <View className="flex-row items-center mb-3">
                                                        <Ionicons name="document-lock-outline" size={20} color={colors.icon} />
                                                        <Text className="text-lg font-semibold text-text ml-2 flex-1">
                                                            {request.secretSubject || t('secrets.untitled')}
                                                        </Text>
                                                        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                                                    </View>

                                                    {/* Owner (masked) */}
                                                    <View className="flex-row items-center mb-2">
                                                        <Ionicons name="person-outline" size={16} color="#6B7280" />
                                                        <Text className="text-sm text-text-secondary ml-2">
                                                            {t('requests.ownerEmail')}: {request.ownerEmail}
                                                        </Text>
                                                    </View>

                                                    {/* Status */}
                                                    <View className="flex-row items-center mt-2">
                                                        <Ionicons name={statusIcon} size={16} color={colors.icon} />
                                                        <Text className={`text-sm ml-2 font-medium ${colors.text}`}>
                                                            {t(`requests.${request.status}`)}
                                                            {request.status === 'pending' && ` - ${formatTimeRemaining(request.timeoutAt, t('common.expired'), t)}`}
                                                        </Text>
                                                    </View>
                                                </Pressable>
                                            );
                                        })}
                                    </View>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </ScrollView>

            <ShareAcceptedModal
                visible={showAcceptedModal}
                onClose={() => setShowAcceptedModal(false)}
                status={acceptedStatus}
            />

            {/* Decline Confirmation Modal */}
            <ConfirmationModal
                visible={!!shareToDecline}
                onClose={() => setShareToDecline(null)}
                onConfirm={performDecline}
                title={t('pendingShares.decline')}
                message={t('pendingShares.declineConfirm')}
                confirmText={t('pendingShares.decline')}
                confirmStyle="destructive"
                icon="close-circle-outline"
                iconColor="#DC2626"
                iconBgColor="bg-red-100"
                testID="decline-confirm-modal"
            />

            <LockedSecretModal
                visible={showLockedModal}
                onClose={() => setShowLockedModal(false)}
            />
        </>
    );
}
