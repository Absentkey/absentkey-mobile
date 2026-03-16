/**
 * Recipients domain API — managing secret recipients, pending shares, and escrow.
 */

import { apiRequest } from './core';
import type { Recipient, PendingShare, PendingEscrow } from '@absentkey/shared/api-types';

// ============ Recipients API ============

/**
 * Add a recipient to a secret
 * encryptedEscrowKey is optional - only provided if recipient has a publicKey
 */
export async function addRecipient(secretId: string, data: {
    email: string;
    timeoutDays: number;
    encryptedEscrowKey?: string; // Optional - only if recipient has publicKey
}): Promise<Recipient> {
    return apiRequest(`/secrets/${secretId}/recipients`, {
        method: 'POST',
        body: data,
    });
}

/**
 * Get all recipients for a secret
 * @param privateKeyHash - Required for owner verification
 */
export async function getRecipients(secretId: string, privateKeyHash: string): Promise<{ recipients: Recipient[] }> {
    return apiRequest(`/secrets/${secretId}/recipients/list`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Remove a recipient from a secret
 * @param privateKeyHash - Required for owner verification
 */
export async function removeRecipient(secretId: string, recipientId: string, privateKeyHash: string): Promise<{ success: boolean }> {
    return apiRequest(`/secrets/${secretId}/recipients/${recipientId}/remove`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Complete sharing by setting the escrow key for a pending_escrow recipient
 * Called when owner provides escrow key after recipient creates their keypair
 */
export async function setRecipientEscrow(
    secretId: string,
    recipientId: string,
    encryptedEscrowKey: string
): Promise<{ id: string; status: string }> {
    return apiRequest(`/secrets/${secretId}/recipients/${recipientId}/escrow`, {
        method: 'PUT',
        body: { encryptedEscrowKey },
    });
}

// ============ Pending Shares API ============

/**
 * Get pending share requests for recipient
 * @param privateKeyHash - Client's privateKeyHash for lock detection (null = all locked)
 */
export async function getPendingShares(privateKeyHash?: string | null): Promise<{ pending: PendingShare[]; pendingEscrow: PendingEscrow[] }> {
    return apiRequest('/recipients/pending', {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Accept a pending share request
 * @param privateKeyHash - Required if user has a keypair
 */
export async function acceptShare(recipientId: string, privateKeyHash?: string): Promise<{ status: string }> {
    return apiRequest(`/recipients/${recipientId}/accept`, {
        method: 'POST',
        body: privateKeyHash ? { privateKeyHash } : undefined,
    });
}

/**
 * Decline a pending share request
 * @param privateKeyHash - Required if user has a keypair
 */
export async function declineShare(recipientId: string, privateKeyHash?: string): Promise<{ success: boolean }> {
    return apiRequest(`/recipients/${recipientId}/decline`, {
        method: 'POST',
        body: privateKeyHash ? { privateKeyHash } : undefined,
    });
}

/**
 * Leave a secret (recipient removes themselves)
 * @param privateKeyHash - Required for privateKeyHash validation
 */
export async function leaveSecret(recipientId: string, privateKeyHash: string): Promise<{ success: boolean }> {
    return apiRequest(`/recipients/${recipientId}/leave`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

