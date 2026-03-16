/**
 * Crypto utilities for client-side E2E encryption
 * Uses libsodium for asymmetric (X25519) and symmetric encryption
 * Uses @noble/hashes for key derivation
 */

import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { mnemonicToEntropy } from 'bip39';

// Use require to handle interop issues
const sodiumPackage = require('react-native-libsodium');
const sodium = (sodiumPackage.default || sodiumPackage) as typeof import('libsodium-wrappers');

// Ensure sodium is initialized
let isInitialized = false;

/**
 * Initialize the crypto library (call once at app startup)
 */
export async function initCrypto(): Promise<void> {
    if (!isInitialized) {
        await sodium.ready;
        isInitialized = true;
    }
}

/**
 * Helper to concatenate two Uint8Arrays
 */
function concat(a: Uint8Array, b: Uint8Array): Uint8Array {
    const result = new Uint8Array(a.length + b.length);
    result.set(a, 0);
    result.set(b, a.length);
    return result;
}

/**
 * Derive X25519 keypair from 12-word mnemonic
 * This is deterministic - same mnemonic always produces same keypair
 * Returns { publicKey, privateKey } for asymmetric encryption
 */
export function deriveKeyPair(mnemonic: string): { publicKey: Uint8Array; privateKey: Uint8Array } {
    const entropy = mnemonicToEntropy(mnemonic);
    // Convert hex string to bytes
    const entropyBytes = new Uint8Array(
        entropy.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );
    // Derive 32-byte seed for X25519
    const salt = new TextEncoder().encode('absentkey-x25519');
    const seed = hkdf(sha256, entropyBytes, salt, new Uint8Array(), 32);

    // Generate X25519 keypair from seed
    const keyPair = sodium.crypto_box_seed_keypair(seed);
    return {
        publicKey: keyPair.publicKey as Uint8Array,
        privateKey: keyPair.privateKey as Uint8Array,
    };
}

/**
 * Hash the private key for server-side verification
 * This hash is stored on server to detect key changes (locked secrets)
 */
export async function hashPrivateKey(privateKey: Uint8Array): Promise<string> {
    await initCrypto();
    const hash = sodium.crypto_generichash(32, privateKey) as Uint8Array;
    return sodium.to_base64(hash);
}

/**
 * Seal (encrypt) a content key using owner's public key
 * Uses crypto_box_seal (anonymous sender, only recipient can decrypt)
 * The nonce is embedded in the sealed box output
 */
export function sealContentKey(contentKey: Uint8Array, publicKey: Uint8Array): Uint8Array {
    return sodium.crypto_box_seal(contentKey, publicKey) as Uint8Array;
}

/**
 * Unseal (decrypt) a content key using owner's keypair
 * Opens a sealed box that was encrypted with the public key
 */
export function unsealContentKey(
    sealedContentKey: Uint8Array,
    publicKey: Uint8Array,
    privateKey: Uint8Array
): Uint8Array {
    return sodium.crypto_box_seal_open(sealedContentKey, publicKey, privateKey) as Uint8Array;
}

/**
 * Encrypt content key for a recipient (escrow key)
 * Uses crypto_box (authenticated encryption between two parties)
 * Owner encrypts contentKey for recipient using recipient's publicKey
 */
export function encryptEscrowKey(
    contentKey: Uint8Array,
    recipientPublicKey: Uint8Array,
    ownerPrivateKey: Uint8Array
): Uint8Array {
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES) as Uint8Array;
    const ciphertext = sodium.crypto_box_easy(
        contentKey,
        nonce,
        recipientPublicKey,
        ownerPrivateKey
    ) as Uint8Array;
    // Prepend nonce to ciphertext
    return concat(nonce, ciphertext);
}

/**
 * Decrypt escrow key from owner
 * Recipient decrypts contentKey using owner's publicKey and their own privateKey
 */
export function decryptEscrowKey(
    encryptedEscrow: Uint8Array,
    ownerPublicKey: Uint8Array,
    recipientPrivateKey: Uint8Array
): Uint8Array {
    // Extract nonce (first 24 bytes) and ciphertext
    const nonce = encryptedEscrow.slice(0, sodium.crypto_box_NONCEBYTES);
    const ciphertext = encryptedEscrow.slice(sodium.crypto_box_NONCEBYTES);
    return sodium.crypto_box_open_easy(
        ciphertext,
        nonce,
        ownerPublicKey,
        recipientPrivateKey
    ) as Uint8Array;
}

/**
 * Generate a random content key for encrypting a secret
 */
export function generateContentKey(): Uint8Array {
    return sodium.randombytes_buf(32) as Uint8Array;
}

/**
 * Encrypt content with a symmetric key
 */
export function encryptContent(
    plaintext: string,
    key: Uint8Array
): { ciphertext: Uint8Array; nonce: Uint8Array } {
    const nonce = sodium.randombytes_buf(24) as Uint8Array;
    const ciphertext = sodium.crypto_secretbox_easy(
        new TextEncoder().encode(plaintext),
        nonce,
        key
    ) as Uint8Array;
    return { ciphertext, nonce };
}

/**
 * Encrypt binary file content with a symmetric key
 * Same as encryptContent but takes Uint8Array instead of string
 */
export function encryptFileContent(
    data: Uint8Array,
    key: Uint8Array
): { ciphertext: Uint8Array; nonce: Uint8Array } {
    const nonce = sodium.randombytes_buf(24) as Uint8Array;
    const ciphertext = sodium.crypto_secretbox_easy(
        data,
        nonce,
        key
    ) as Uint8Array;
    return { ciphertext, nonce };
}

/**
 * Decrypt binary content with a symmetric key — returns raw bytes (not text)
 * Use for file secrets where TextDecoder would corrupt binary data.
 */
export function decryptFileBytes(
    ciphertext: Uint8Array,
    nonce: Uint8Array,
    key: Uint8Array
): Uint8Array {
    return sodium.crypto_secretbox_open_easy(ciphertext, nonce, key) as Uint8Array;
}

/**
 * Decrypt content with a symmetric key
 */
export function decryptContent(
    ciphertext: Uint8Array,
    nonce: Uint8Array,
    key: Uint8Array
): string {
    const plaintext = sodium.crypto_secretbox_open_easy(ciphertext, nonce, key) as Uint8Array;
    return new TextDecoder().decode(plaintext);
}

// Base64 encoding utilities
export function toBase64(data: Uint8Array): string {
    return sodium.to_base64(data);
}

export function fromBase64(base64: string): Uint8Array {
    return sodium.from_base64(base64) as Uint8Array;
}

/** Encrypted payload ready for API submission (all fields base64-encoded) */
export interface EncryptedPayload {
    encryptedBlob: string;
    contentNonce: string;
    encryptedContentKey: string;
}

/**
 * Encrypt text content for storage. Generates a fresh content key,
 * encrypts the text, and seals the content key with the owner's public key.
 */
export function encryptTextPayload(
    plaintext: string,
    publicKey: Uint8Array,
): EncryptedPayload {
    const contentKey = generateContentKey();
    const { ciphertext, nonce } = encryptContent(plaintext, contentKey);
    const sealedKey = sealContentKey(contentKey, publicKey);
    contentKey.fill(0);
    return {
        encryptedBlob: toBase64(ciphertext),
        contentNonce: toBase64(nonce),
        encryptedContentKey: toBase64(sealedKey),
    };
}

/**
 * Encrypt binary file content for storage. Generates a fresh content key,
 * encrypts the raw bytes, and seals the content key with the owner's public key.
 */
export function encryptFilePayload(
    fileBytes: Uint8Array,
    publicKey: Uint8Array,
): EncryptedPayload {
    const contentKey = generateContentKey();
    const { ciphertext, nonce } = encryptFileContent(fileBytes, contentKey);
    const sealedKey = sealContentKey(contentKey, publicKey);
    contentKey.fill(0);
    return {
        encryptedBlob: toBase64(ciphertext),
        contentNonce: toBase64(nonce),
        encryptedContentKey: toBase64(sealedKey),
    };
}
