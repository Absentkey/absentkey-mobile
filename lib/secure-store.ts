/**
 * SecureStore utilities for storing sensitive data
 * Private key and public key are stored here after mnemonic verification
 * All keys are namespaced with userId to prevent cross-user access on shared devices
 */

import * as SecureStore from 'expo-secure-store';
import { fromBase64 } from '@/lib/crypto';

// Storage key constants - these are base keys, will be prefixed with userId
const STORAGE_KEYS = {
    PRIVATE_KEY: 'private_key',         // X25519 private key for decryption
    PRIVATE_KEY_HASH: 'private_key_hash', // Hash of private key for API lock detection
    PUBLIC_KEY: 'public_key',           // X25519 public key (local cache)
    HAS_KEY_PAIR: 'has_key_pair',       // Flag indicating keypair setup complete
    BIOMETRIC_ENABLED: 'biometric_enabled', // User preference for biometric lock
} as const;

/**
 * Get a user-namespaced storage key
 */
function getUserKey(userId: string, key: string): string {
    return `user_${userId}_${key}`;
}

// ============ Private Key Storage ============

/**
 * Store the private key securely
 * This is called after user confirms their recovery mnemonic
 * @param useBiometricProtection - If true, key requires biometric auth to access
 */
export async function storePrivateKey(
    userId: string,
    privateKeyBase64: string
): Promise<void> {
    if (!userId) {
        console.error('[SecureStore] storePrivateKey: userId is required');
        throw new Error('userId is required for key storage');
    }
    if (!privateKeyBase64) {
        console.error('[SecureStore] storePrivateKey: privateKeyBase64 is null or empty');
        throw new Error('Cannot store empty private key');
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
        // Note: We don't use requireAuthentication: true because the app has its own
        // lock mechanism (10s background timeout + biometric unlock). OS-level biometric
        // protection would cause repeated prompts on every key read.
        await SecureStore.setItemAsync(key, privateKeyBase64);
        console.log(`[SecureStore] Stored private key for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to store private key:', error);
        throw new Error('Failed to securely store private key');
    }
}

/**
 * Retrieve the private key
 * Returns null if not set (user hasn't completed keypair setup)
 */
export async function getPrivateKey(userId: string): Promise<string | null> {
    if (!userId) {
        console.error('[SecureStore] getPrivateKey: userId is required');
        return null;
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
        const value = await SecureStore.getItemAsync(key);

        if (value === null) {
            console.log(`[SecureStore] getPrivateKey: No private key found for user: ${userId.substring(0, 8)}...`);
        }

        return value;
    } catch (error) {
        console.error('[SecureStore] Failed to get private key:', error);
        return null;
    }
}

/**
 * Delete the private key (for logout or account deletion)
 */
export async function deletePrivateKey(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
        await SecureStore.deleteItemAsync(key);
        console.log(`[SecureStore] Deleted private key for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to delete private key:', error);
    }
}

// ============ Private Key Hash Storage ============

/**
 * Store the private key hash (for API lock detection)
 * This is the hash sent to the server for identifying locked secrets
 */
export async function storePrivateKeyHash(userId: string, privateKeyHash: string): Promise<void> {
    if (!userId) {
        console.error('[SecureStore] storePrivateKeyHash: userId is required');
        throw new Error('userId is required for hash storage');
    }
    if (!privateKeyHash) {
        console.error('[SecureStore] storePrivateKeyHash: privateKeyHash is null or empty');
        throw new Error('Cannot store empty private key hash');
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
        await SecureStore.setItemAsync(key, privateKeyHash);
        console.log(`[SecureStore] Stored private key hash for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to store private key hash:', error);
        throw new Error('Failed to securely store private key hash');
    }
}

/**
 * Retrieve the private key hash
 * Returns null if not set (user hasn't completed keypair setup)
 */
export async function getPrivateKeyHash(userId: string): Promise<string | null> {
    if (!userId) {
        console.error('[SecureStore] getPrivateKeyHash: userId is required');
        return null;
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
        const value = await SecureStore.getItemAsync(key);

        if (value === null) {
            console.log(`[SecureStore] getPrivateKeyHash: No private key hash found for user: ${userId.substring(0, 8)}...`);
        }

        return value;
    } catch (error) {
        console.error('[SecureStore] Failed to get private key hash:', error);
        return null;
    }
}

/**
 * Delete the private key hash (for logout or account deletion)
 */
export async function deletePrivateKeyHash(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
        await SecureStore.deleteItemAsync(key);
        console.log(`[SecureStore] Deleted private key hash for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to delete private key hash:', error);
    }
}

// ============ Public Key Storage (Cache) ============

/**
 * Store the public key locally (cache to avoid server round-trips)
 */
export async function storePublicKey(userId: string, publicKeyBase64: string): Promise<void> {
    if (!userId) {
        console.error('[SecureStore] storePublicKey: userId is required');
        throw new Error('userId is required for key storage');
    }
    if (!publicKeyBase64) {
        console.error('[SecureStore] storePublicKey: publicKeyBase64 is null or empty');
        throw new Error('Cannot store empty public key');
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
        await SecureStore.setItemAsync(key, publicKeyBase64);
        console.log(`[SecureStore] Stored public key for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to store public key:', error);
        throw new Error('Failed to store public key');
    }
}

/**
 * Retrieve the public key
 */
export async function getPublicKey(userId: string): Promise<string | null> {
    if (!userId) {
        console.error('[SecureStore] getPublicKey: userId is required');
        return null;
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
        return await SecureStore.getItemAsync(key);
    } catch (error) {
        console.error('[SecureStore] Failed to get public key:', error);
        return null;
    }
}

/**
 * Delete the public key
 */
export async function deletePublicKey(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
        await SecureStore.deleteItemAsync(key);
        console.log(`[SecureStore] Deleted public key for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to delete public key:', error);
    }
}

// ============ Keypair Setup Status ============

/**
 * Check if user has completed keypair setup
 */
export async function hasKeyPairSetup(userId: string): Promise<boolean> {
    if (!userId) return false;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
        const value = await SecureStore.getItemAsync(key);
        return value === 'true';
    } catch (error) {
        console.error('[SecureStore] Failed to check keypair setup:', error);
        return false;
    }
}

/**
 * Mark that user has completed keypair setup
 */
export async function setKeyPairSetupComplete(userId: string): Promise<void> {
    if (!userId) {
        throw new Error('userId is required');
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
        await SecureStore.setItemAsync(key, 'true');
        console.log(`[SecureStore] Marked keypair setup complete for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to mark keypair setup:', error);
        throw new Error('Failed to save keypair status');
    }
}

/**
 * Clear keypair setup flag (for testing or account reset)
 */
export async function clearKeyPairSetup(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
        await SecureStore.deleteItemAsync(key);
    } catch (error) {
        console.error('[SecureStore] Failed to clear keypair setup:', error);
    }
}

// ============ Biometric Preference ============

/**
 * Check if user has enabled biometric lock
 */
export async function isBiometricEnabled(userId: string): Promise<boolean> {
    if (!userId) return false;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
        const value = await SecureStore.getItemAsync(key);
        return value === 'true';
    } catch (error) {
        console.error('[SecureStore] Failed to check biometric preference:', error);
        return false;
    }
}

/**
 * Set user's biometric lock preference
 */
export async function setBiometricEnabled(userId: string, enabled: boolean): Promise<void> {
    if (!userId) {
        throw new Error('userId is required');
    }

    try {
        const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
        await SecureStore.setItemAsync(key, enabled ? 'true' : 'false');
        console.log(`[SecureStore] Set biometric enabled: ${enabled} for user: ${userId.substring(0, 8)}...`);
    } catch (error) {
        console.error('[SecureStore] Failed to set biometric preference:', error);
        throw new Error('Failed to save biometric preference');
    }
}

/**
 * @deprecated No longer needed - biometric protection is handled at app level, not key storage level
 */
export async function updateKeyProtection(
    _userId: string,
    _useBiometricProtection: boolean
): Promise<void> {
    // No-op: We no longer use OS-level biometric protection on keys.
    // The app has its own lock mechanism (10s background timeout + biometric unlock).
    console.log('[SecureStore] updateKeyProtection called but is now a no-op');
}

/**
 * Clear biometric preference
 */
async function clearBiometricPreference(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
        await SecureStore.deleteItemAsync(key);
    } catch (error) {
        console.error('[SecureStore] Failed to clear biometric preference:', error);
    }
}

// ============ Cleanup ============

/**
 * Clear all secure storage for a specific user (for logout)
 */
export async function clearAllSecureStorage(userId: string): Promise<void> {
    if (!userId) return;

    console.log(`[SecureStore] Clearing all secure storage for user: ${userId.substring(0, 8)}...`);
    await deletePrivateKey(userId);
    await deletePrivateKeyHash(userId);
    await deletePublicKey(userId);
    await clearKeyPairSetup(userId);
    await clearBiometricPreference(userId);
}

/**
 * Fetch the public key from secure storage and decode from base64 to bytes.
 * Throws if the key is missing.
 */
export async function getPublicKeyBytes(userId: string): Promise<Uint8Array> {
    const publicKeyBase64 = await getPublicKey(userId);
    if (!publicKeyBase64) throw new Error('Public key not found');
    return fromBase64(publicKeyBase64);
}

