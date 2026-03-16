import { EmptyState } from '@/components/ui/EmptyState';
import { type Recipient } from '@/lib/api/core';
import { MAX_RECIPIENTS_PER_SECRET } from '@absentkey/shared/recipient';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

interface RecipientListProps {
    recipients: Recipient[];
    isLoading: boolean;
    isOwner: boolean;
    onCompleteSharing: (recipientId: string) => void;
    onRemoveRecipient: (recipient: Recipient) => void;
    onAddRecipient: () => void;
    t: (key: string, options?: Record<string, unknown>) => string;
}

/** Maps recipient status to badge styling (color, background, icon, label). */
function getStatusBadge(recipientStatus: Recipient['status'], t: RecipientListProps['t']) {
    switch (recipientStatus) {
        case 'ready':
            return { color: '#10B981', bgColor: '#D1FAE5', icon: 'checkmark-circle' as const, label: t('recipients.statusReady') };
        case 'owner_pending_escrow':
            return { color: '#3B82F6', bgColor: '#DBEAFE', icon: 'key' as const, label: t('recipients.statusOwnerPendingEscrow') };
        case 'recipient_pending_key':
            return { color: '#F59E0B', bgColor: '#FEF3C7', icon: 'time' as const, label: t('recipients.statusRecipientPendingKey') };
        case 'recipient_invited':
            return { color: '#F97316', bgColor: '#FFEDD5', icon: 'mail' as const, label: t('recipients.statusRecipientInvited') };
        case 'recipient_pending_accept':
            return { color: '#8B5CF6', bgColor: '#EDE9FE', icon: 'hourglass' as const, label: t('recipients.statusRecipientPendingAccept') };
        default:
            return { color: '#6B7280', bgColor: '#F3F4F6', icon: 'help-circle' as const, label: t('common.error') };
    }
}

/**
 * Renders the full recipients section: header with "Add" button,
 * loading spinner, empty state, or the list of recipient rows.
 */
export function RecipientList({
    recipients,
    isLoading,
    isOwner,
    onCompleteSharing,
    onRemoveRecipient,
    onAddRecipient,
    t,
}: RecipientListProps) {
    if (!isOwner) return null;

    const isAtLimit = recipients.length >= MAX_RECIPIENTS_PER_SECRET;

    return (
        <View className="mt-8">
            <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                    <Text className="text-sm text-text-secondary">
                        {t('recipients.title')}
                    </Text>
                    <Text className="text-xs text-text-muted ml-2">
                        ({recipients.length}/{MAX_RECIPIENTS_PER_SECRET})
                    </Text>
                </View>
                <Pressable
                    testID="add-recipient-link"
                    className={`flex-row items-center px-3 py-1.5 rounded-full ${isAtLimit ? 'bg-gray-100' : 'bg-primary/10'}`}
                    onPress={onAddRecipient}
                    disabled={isAtLimit}
                >
                    <Ionicons name="person-add" size={16} color={isAtLimit ? '#9CA3AF' : '#1E3A5F'} />
                    <Text className={`text-sm font-medium ml-1 ${isAtLimit ? 'text-text-muted' : 'text-primary'}`}>
                        {t('recipients.add')}
                    </Text>
                </Pressable>
            </View>
            {isAtLimit && (
                <Text className="text-xs text-text-muted mb-2">
                    {t('recipients.limitReached', { max: MAX_RECIPIENTS_PER_SECRET })}
                </Text>
            )}

            {isLoading ? (
                <View className="bg-white rounded-lg p-4 border border-gray-100 items-center">
                    <ActivityIndicator size="small" color="#1E3A5F" />
                </View>
            ) : recipients.length === 0 ? (
                <View className="bg-white rounded-lg border border-gray-100 min-h-[120px]">
                    <EmptyState
                        icon="people-outline"
                        title={t('recipients.empty')}
                        subtitle={t('recipients.emptyHint')}
                    />
                </View>
            ) : (
                <View className="bg-white rounded-lg border border-gray-100 overflow-hidden min-h-[120px]">
                    {recipients.map((recipient, index) => {
                        const badge = getStatusBadge(recipient.status, t);
                        return (
                            <View
                                key={recipient.id}
                                className={`flex-row items-center p-4 ${index > 0 ? 'border-t border-gray-100' : ''}`}
                            >
                                <Pressable
                                    className="flex-1 flex-row items-center"
                                    onPress={() => {
                                        if (recipient.status === 'owner_pending_escrow') {
                                            onCompleteSharing(recipient.id);
                                        }
                                    }}
                                >
                                    <View className="flex-1">
                                        <Text className="text-text font-medium">
                                            {recipient.email}
                                        </Text>
                                        <Text className="text-text-muted text-xs mt-0.5">
                                            {recipient.timeoutDays === 0
                                                ? t('recipients.timeoutAlwaysAvailable')
                                                : t('recipients.timeout', { days: recipient.timeoutDays })}
                                        </Text>
                                    </View>
                                    <View
                                        className="flex-row items-center px-2 py-1 rounded-full"
                                        style={{ backgroundColor: badge.bgColor }}
                                    >
                                        <Ionicons name={badge.icon} size={14} color={badge.color} />
                                        <Text
                                            className="text-xs font-medium ml-1"
                                            style={{ color: badge.color }}
                                        >
                                            {badge.label}
                                        </Text>
                                    </View>
                                    {recipient.status === 'owner_pending_escrow' && (
                                        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={{ marginLeft: 8 }} />
                                    )}
                                </Pressable>
                                <Pressable
                                    className="ml-3 p-2"
                                    onPress={() => onRemoveRecipient(recipient)}
                                    hitSlop={8}
                                >
                                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                </Pressable>
                            </View>
                        );
                    })}
                </View>
            )}
        </View>
    );
}
