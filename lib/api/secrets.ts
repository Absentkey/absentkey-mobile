/**
 * Secrets domain API — CRUD operations on secrets and keypair setup.
 */

import { apiRequest, downloadBlob } from './core';
import type { SecretMetadata, SecretDetail } from '@absentkey/shared/api-types';

// ============ Secrets API ============

/**
 * Get list of user's secrets (metadata only)
 * @param options.privateKeyHash - Client's privateKeyHash for lock detection (null = all locked)
 */
export async function getSecrets(options: {
    privateKeyHash?: string | null;
    limit?: number;
    cursor?: string;
    search?: string;
} = {}): Promise<{ secrets: SecretMetadata[]; nextCursor?: string }> {
    return apiRequest('/secrets/list', {
        method: 'POST',
        body: {
            privateKeyHash: options.privateKeyHash,
            limit: options.limit,
            cursor: options.cursor,
            search: options.search?.trim(),
        },
    });
}

/**
 * Get single secret with encryption metadata
 * @param privateKeyHash - Required for validation against owner or recipient hash
 */
export async function getSecret(id: string, privateKeyHash: string): Promise<SecretDetail> {
    return apiRequest(`/secrets/${id}/details`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Download encrypted blob for a secret (owner only)
 * @param privateKeyHash - Required for owner verification
 */
export async function getSecretBlob(id: string, privateKeyHash: string): Promise<Uint8Array> {
    const { data } = await downloadBlob(`/secrets/${id}/blob/download`, {
        method: 'POST',
        body: { privateKeyHash },
    });
    return data;
}

/**
 * Create a new secret
 */
export async function createSecret(data: {
    subject?: string;
    type?: 'text' | 'file';
    fileExtension?: string;
    encryptedBlob: string;
    contentNonce: string;
    encryptedContentKey: string;
}): Promise<{ id: string }> {
    return apiRequest('/secrets', {
        method: 'POST',
        body: data,
    });
}

/**
 * Delete a secret
 * @param privateKeyHash - Required for owner verification
 */
export async function deleteSecret(id: string, privateKeyHash: string): Promise<{ success: boolean }> {
    return apiRequest(`/secrets/${id}/delete`, {
        method: 'POST',
        body: { privateKeyHash },
    });
}

/**
 * Update an existing secret
 * @param privateKeyHash - Required for owner verification (sent via middleware)
 */
export async function updateSecret(id: string, privateKeyHash: string, data: {
    subject?: string;
    type?: 'text' | 'file';
    fileExtension?: string;
    encryptedBlob?: string;
    contentNonce?: string;
    encryptedContentKey?: string;
}): Promise<{ success: boolean }> {
    return apiRequest(`/secrets/${id}`, {
        method: 'PUT',
        body: { ...data, privateKeyHash },
    });
}

// ============ Keypair Setup API ============

/**
 * Set keypair on server (called once during setup)
 * Sends publicKey for encryption and privateKeyHash for locked detection
 */
export async function setKeyPair(params: {
    publicKey: string;
    privateKeyHash: string;
}): Promise<void> {
    await apiRequest('/auth/set-recovery-key', {
        method: 'POST',
        body: params,
    });
}
