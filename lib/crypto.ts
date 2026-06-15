import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { mnemonicToEntropy } from "bip39";
const sodiumPackage = require("react-native-libsodium");
const sodium = (sodiumPackage.default ||
  sodiumPackage) as typeof import("libsodium-wrappers");
let isInitialized = false;
export async function initCrypto(): Promise<void> {
  if (!isInitialized) {
    await sodium.ready;
    isInitialized = true;
  }
}
function concat(a: Uint8Array, b: Uint8Array): Uint8Array {
  const result = new Uint8Array(a.length + b.length);
  result.set(a, 0);
  result.set(b, a.length);
  return result;
}
export function deriveKeyPair(mnemonic: string): {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
} {
  const entropy = mnemonicToEntropy(mnemonic);
  const entropyBytes = new Uint8Array(
    entropy.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)),
  );
  const salt = new TextEncoder().encode("absentkey-x25519");
  const seed = hkdf(sha256, entropyBytes, salt, new Uint8Array(), 32);
  const keyPair = sodium.crypto_box_seed_keypair(seed);
  return {
    publicKey: keyPair.publicKey as Uint8Array,
    privateKey: keyPair.privateKey as Uint8Array,
  };
}
export async function hashPrivateKey(privateKey: Uint8Array): Promise<string> {
  await initCrypto();
  const hash = sodium.crypto_generichash(32, privateKey) as Uint8Array;
  return sodium.to_base64(hash);
}
export function sealContentKey(
  contentKey: Uint8Array,
  publicKey: Uint8Array,
): Uint8Array {
  return sodium.crypto_box_seal(contentKey, publicKey) as Uint8Array;
}
export function unsealContentKey(
  sealedContentKey: Uint8Array,
  publicKey: Uint8Array,
  privateKey: Uint8Array,
): Uint8Array {
  const raw = sodium.crypto_box_seal_open(
    sealedContentKey,
    publicKey,
    privateKey,
  );
  if (!raw || !(raw instanceof Uint8Array)) {
    throw new Error("crypto_box_seal_open: decryption failed");
  }
  return raw;
}
export function rewrapContentKey(
  sealedContentKeyB64: string,
  fromPublicKeyB64: string,
  fromPrivateKeyB64: string,
  toPublicKeyB64: string,
): string {
  const contentKey = unsealContentKey(
    fromBase64(sealedContentKeyB64),
    fromBase64(fromPublicKeyB64),
    fromBase64(fromPrivateKeyB64),
  );
  try {
    return toBase64(sealContentKey(contentKey, fromBase64(toPublicKeyB64)));
  } finally {
    contentKey.fill(0);
  }
}
export function encryptEscrowKey(
  contentKey: Uint8Array,
  recipientPublicKey: Uint8Array,
  ownerPrivateKey: Uint8Array,
): Uint8Array {
  const nonce = sodium.randombytes_buf(
    sodium.crypto_box_NONCEBYTES,
  ) as Uint8Array;
  const ciphertext = sodium.crypto_box_easy(
    contentKey,
    nonce,
    recipientPublicKey,
    ownerPrivateKey,
  ) as Uint8Array;
  return concat(nonce, ciphertext);
}
export function decryptEscrowKey(
  encryptedEscrow: Uint8Array,
  ownerPublicKey: Uint8Array,
  recipientPrivateKey: Uint8Array,
): Uint8Array {
  const nonce = encryptedEscrow.slice(0, sodium.crypto_box_NONCEBYTES);
  const ciphertext = encryptedEscrow.slice(sodium.crypto_box_NONCEBYTES);
  return sodium.crypto_box_open_easy(
    ciphertext,
    nonce,
    ownerPublicKey,
    recipientPrivateKey,
  ) as Uint8Array;
}
export function generateContentKey(): Uint8Array {
  return sodium.randombytes_buf(32) as Uint8Array;
}
export function encryptContent(
  plaintext: string,
  key: Uint8Array,
): {
  ciphertext: Uint8Array;
  nonce: Uint8Array;
} {
  return encryptFileContent(new TextEncoder().encode(plaintext), key);
}
export function encryptFileContent(
  data: Uint8Array,
  key: Uint8Array,
): {
  ciphertext: Uint8Array;
  nonce: Uint8Array;
} {
  const nonce = sodium.randombytes_buf(24) as Uint8Array;
  const ciphertext = sodium.crypto_secretbox_easy(
    data,
    nonce,
    key,
  ) as Uint8Array;
  return {
    ciphertext,
    nonce,
  };
}
export function decryptFileBytes(
  ciphertext: Uint8Array,
  nonce: Uint8Array,
  key: Uint8Array,
): Uint8Array {
  return sodium.crypto_secretbox_open_easy(
    ciphertext,
    nonce,
    key,
  ) as Uint8Array;
}
export function decryptContent(
  ciphertext: Uint8Array,
  nonce: Uint8Array,
  key: Uint8Array,
): string {
  const plaintext = sodium.crypto_secretbox_open_easy(
    ciphertext,
    nonce,
    key,
  ) as Uint8Array;
  return new TextDecoder().decode(plaintext);
}
export function generateId(): string {
  const bytes = sodium.randombytes_buf(16) as Uint8Array;
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
export function toBase64(data: Uint8Array): string {
  return sodium.to_base64(data);
}
export function fromBase64(base64: string): Uint8Array {
  return sodium.from_base64(base64) as Uint8Array;
}
export interface EncryptedPayload {
  encryptedBlob: Uint8Array;
  contentNonce: Uint8Array;
  encryptedContentKey: Uint8Array;
}
export function encryptTextPayload(
  plaintext: string,
  publicKey: Uint8Array,
): EncryptedPayload {
  const contentKey = generateContentKey();
  const { ciphertext, nonce } = encryptContent(plaintext, contentKey);
  const sealedKey = sealContentKey(contentKey, publicKey);
  contentKey.fill(0);
  return {
    encryptedBlob: ciphertext,
    contentNonce: nonce,
    encryptedContentKey: sealedKey,
  };
}
export function encryptFilePayload(
  fileBytes: Uint8Array,
  publicKey: Uint8Array,
): EncryptedPayload {
  const contentKey = generateContentKey();
  const { ciphertext, nonce } = encryptFileContent(fileBytes, contentKey);
  const sealedKey = sealContentKey(contentKey, publicKey);
  contentKey.fill(0);
  return {
    encryptedBlob: ciphertext,
    contentNonce: nonce,
    encryptedContentKey: sealedKey,
  };
}
