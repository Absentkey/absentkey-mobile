/**
 * Access requests domain API — creating, listing, approving/denying requests.
 */

import { apiRequest, downloadBlob } from './core';
import type { ApiAccessRequest } from '@absentkey/shared/api-types';
import { BlobHeaders } from '@absentkey/shared/headers';
import type { SecretType } from '@absentkey/shared/secret';

// Local alias matching the original file
type AccessRequest = ApiAccessRequest;

// ============ Access Requests API ============

/**
 * Create an access request
 */
export async function createAccessRequest(secretRecipientId: string, reason?: string): Promise<AccessRequest> {
    return apiRequest('/requests', {
        method: 'POST',
        body: { secretRecipientId, reason },
    });
}

/**
 * Get incoming access requests (for secrets owned by user)
 * @param privateKeyHash - Client's privateKeyHash for lock detection (null = all locked)
 */
export async function getIncomingRequests(privateKeyHash?: string | null): Promise<{ requests: AccessRequest[] }> {
    return apiRequest('/requests/incoming', {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Get outgoing access requests (requests made by user)
 * @param privateKeyHash - Client's privateKeyHash for lock detection (null = all locked)
 */
export async function getOutgoingRequests(privateKeyHash?: string | null): Promise<{ requests: AccessRequest[] }> {
    return apiRequest('/requests/outgoing', {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Approve an access request (owner action)
 * @param privateKeyHash - Required for owner verification
 */
export async function approveRequest(requestId: string, privateKeyHash: string): Promise<{ id: string; status: string; resolvedAt: string; resolvedBy: string }> {
    return apiRequest(`/requests/${requestId}/approve`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Deny an access request (owner action)
 * @param privateKeyHash - Required for owner verification
 */
export async function denyRequest(requestId: string, privateKeyHash: string): Promise<{ id: string; status: string; resolvedAt: string; resolvedBy: string }> {
    return apiRequest(`/requests/${requestId}/deny`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Cancel an access request (recipient action)
 * @param privateKeyHash - Required if user has a keypair
 */
export async function cancelRequest(requestId: string, privateKeyHash?: string): Promise<{ id: string; status: string; resolvedAt: string; resolvedBy: string }> {
    return apiRequest(`/requests/${requestId}/cancel`, {
        method: 'POST',
        body: privateKeyHash ? { privateKeyHash } : undefined,
    });
}

/** Parsed response from recipient blob download (binary + headers) */
export interface RecipientSecretData {
    encryptedBlob: Uint8Array;
    encryptedEscrowKey: string;
    contentNonce: string;
    ownerPublicKey: string;
    type?: SecretType;
    fileExtension?: string;
}

/**
 * Get secret content after approval (binary download with metadata headers)
 * @param privateKeyHash - Required for recipient verification
 */
export async function getRequestSecret(requestId: string, privateKeyHash: string): Promise<RecipientSecretData> {
    const { data, headers } = await downloadBlob(
        `/requests/${requestId}/secret/download`,
        { method: 'POST', body: { privateKeyHash } },
        Object.values(BlobHeaders),
    );

    const escrowKey = headers[BlobHeaders.ENCRYPTED_ESCROW_KEY];
    const nonce = headers[BlobHeaders.CONTENT_NONCE];
    const ownerPubKey = headers[BlobHeaders.OWNER_PUBLIC_KEY];

    if (!escrowKey || !nonce || !ownerPubKey) {
        throw new Error('Incomplete secret response: missing required headers');
    }

    return {
        encryptedBlob: data,
        encryptedEscrowKey: escrowKey,
        contentNonce: nonce,
        ownerPublicKey: ownerPubKey,
        type: (headers[BlobHeaders.SECRET_TYPE] as SecretType) || undefined,
        fileExtension: headers[BlobHeaders.FILE_EXTENSION] || undefined,
    };
}
