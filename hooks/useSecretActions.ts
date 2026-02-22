import { type AccessRequest, type Recipient } from '@/lib/api/core';
import { leaveSecret, removeRecipient } from '@/lib/api/recipients';
import { createAccessRequest } from '@/lib/api/requests';
import { deleteSecret } from '@/lib/api/secrets';
import { useAuth, useSecrets } from '@/context';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface UseSecretActionsParams {
    id: string | undefined;
    recipientId: string | null;
    recipients: Recipient[];
    setRecipients: React.Dispatch<React.SetStateAction<Recipient[]>>;
    setAccessRequest: React.Dispatch<React.SetStateAction<AccessRequest | null>>;
    setError: (error: string | null) => void;
}

export function useSecretActions({
    id,
    recipientId,
    recipients,
    setRecipients,
    setAccessRequest,
    setError,
}: UseSecretActionsParams) {
    const { t } = useTranslation();
    const { privateKeyHash } = useAuth();
    const { optimisticDelete, rollbackDelete, clearPendingDelete } = useSecrets();

    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
    const [recipientToRemove, setRecipientToRemove] = useState<Recipient | null>(null);
    const [isRemovingRecipient, setIsRemovingRecipient] = useState(false);
    const [isRequestingAccess, setIsRequestingAccess] = useState(false);

    const performDelete = async () => {
        if (!id) return;
        setIsDeleting(true);
        setShowDeleteConfirm(false);

        // Optimistic update: remove from list immediately and navigate back
        const removed = optimisticDelete(id);
        router.back();

        try {
            await deleteSecret(id, privateKeyHash || '');
            // Clear from pending deletes after successful API call
            clearPendingDelete(id);
        } catch (err) {
            console.error('Failed to delete secret:', err);
            // Rollback: restore the item if API call failed
            if (removed) {
                rollbackDelete(removed);
            }
            const errorMessage = err instanceof Error ? err.message : t('common.error');
            setError(errorMessage.includes('SECRET_LOCKED') ? t('secrets.lockedError') : errorMessage);
        } finally {
            setIsDeleting(false);
        }
    };

    const performLeave = async () => {
        console.log('[performLeave] recipientId:', recipientId);
        if (!recipientId || !id) {
            console.error('[performLeave] recipientId is null, cannot leave');
            setError(t('common.error'));
            setShowLeaveConfirm(false);
            return;
        }
        setIsLeaving(true);
        setShowLeaveConfirm(false);

        // Optimistic update: remove from list immediately and navigate back
        const removed = optimisticDelete(id);
        router.back();

        try {
            await leaveSecret(recipientId, privateKeyHash || '');
            // Clear from pending deletes after successful API call
            clearPendingDelete(id);
        } catch (err) {
            console.error('Failed to leave secret:', err);
            // Rollback: restore the item if API call failed
            if (removed) {
                rollbackDelete(removed);
            }
            const errorMessage = err instanceof Error ? err.message : t('common.error');
            setError(errorMessage);
        } finally {
            setIsLeaving(false);
        }
    };

    const handleRemoveRecipient = (recipient: Recipient) => {
        setRecipientToRemove(recipient);
    };

    const performRemoveRecipient = async () => {
        if (!recipientToRemove || !id) return;
        setIsRemovingRecipient(true);

        // Optimistic update: remove from local list immediately
        const removedRecipient = recipientToRemove;
        setRecipients(prev => prev.filter(r => r.id !== removedRecipient.id));
        setRecipientToRemove(null);

        try {
            await removeRecipient(id, removedRecipient.id, privateKeyHash || '');
        } catch (err) {
            console.error('[RemoveRecipient]', err);
            // Rollback: restore the recipient if API call failed
            setRecipients(prev => [...prev, removedRecipient]);
            setError(err instanceof Error ? err.message : t('common.error'));
        } finally {
            setIsRemovingRecipient(false);
        }
    };

    const handleRequestAccess = async () => {
        if (!recipientId) return;

        setIsRequestingAccess(true);
        try {
            const request = await createAccessRequest(recipientId);
            setAccessRequest(request);
            // For immediate access (timeout=0), UI will show "Tap to reveal"
            // For pending requests, UI will show waiting state
        } catch (err) {
            console.error('[RequestAccess]', err);
            const message = err instanceof Error ? err.message : t('common.error');
            if (message.includes('REQUEST_ALREADY_EXISTS')) {
                setError(t('requests.alreadyPending'));
            } else {
                setError(message);
            }
        } finally {
            setIsRequestingAccess(false);
        }
    };

    return {
        // Delete state & actions
        isDeleting,
        showDeleteConfirm,
        setShowDeleteConfirm,
        performDelete,

        // Leave state & actions
        isLeaving,
        showLeaveConfirm,
        setShowLeaveConfirm,
        performLeave,

        // Remove recipient state & actions
        recipientToRemove,
        setRecipientToRemove,
        isRemovingRecipient,
        handleRemoveRecipient,
        performRemoveRecipient,

        // Request access state & actions
        isRequestingAccess,
        handleRequestAccess,
    };
}
