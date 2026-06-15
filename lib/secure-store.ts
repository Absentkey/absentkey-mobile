import * as SecureStore from "expo-secure-store";
import { fromBase64 } from "@/lib/crypto";
const STORAGE_KEYS = {
  PRIVATE_KEY: "private_key",
  PRIVATE_KEY_HASH: "private_key_hash",
  PUBLIC_KEY: "public_key",
  HAS_KEY_PAIR: "has_key_pair",
  BIOMETRIC_ENABLED: "biometric_enabled",
} as const;
const LOCAL_VAULT_ACTIVE_KEY = "local_vault_active";
function getUserKey(userId: string, key: string): string {
  return `user_${userId}_${key}`;
}
export async function storePrivateKey(
  userId: string,
  privateKeyBase64: string,
): Promise<void> {
  if (!userId) {
    console.error("[SecureStore] storePrivateKey: userId is required");
    throw new Error("userId is required for key storage");
  }
  if (!privateKeyBase64) {
    console.error(
      "[SecureStore] storePrivateKey: privateKeyBase64 is null or empty",
    );
    throw new Error("Cannot store empty private key");
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
    await SecureStore.setItemAsync(key, privateKeyBase64);
    console.log(
      `[SecureStore] Stored private key for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to store private key:", error);
    throw new Error("Failed to securely store private key");
  }
}
export async function getPrivateKey(userId: string): Promise<string | null> {
  if (!userId) {
    console.error("[SecureStore] getPrivateKey: userId is required");
    return null;
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
    const value = await SecureStore.getItemAsync(key);
    if (value === null) {
      console.log(
        `[SecureStore] getPrivateKey: No private key found for user: ${userId.substring(0, 8)}...`,
      );
    }
    return value;
  } catch (error) {
    console.error("[SecureStore] Failed to get private key:", error);
    return null;
  }
}
export async function deletePrivateKey(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY);
    await SecureStore.deleteItemAsync(key);
    console.log(
      `[SecureStore] Deleted private key for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to delete private key:", error);
  }
}
export async function storePrivateKeyHash(
  userId: string,
  privateKeyHash: string,
): Promise<void> {
  if (!userId) {
    console.error("[SecureStore] storePrivateKeyHash: userId is required");
    throw new Error("userId is required for hash storage");
  }
  if (!privateKeyHash) {
    console.error(
      "[SecureStore] storePrivateKeyHash: privateKeyHash is null or empty",
    );
    throw new Error("Cannot store empty private key hash");
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
    await SecureStore.setItemAsync(key, privateKeyHash);
    console.log(
      `[SecureStore] Stored private key hash for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to store private key hash:", error);
    throw new Error("Failed to securely store private key hash");
  }
}
export async function getPrivateKeyHash(
  userId: string,
): Promise<string | null> {
  if (!userId) {
    console.error("[SecureStore] getPrivateKeyHash: userId is required");
    return null;
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
    const value = await SecureStore.getItemAsync(key);
    if (value === null) {
      console.log(
        `[SecureStore] getPrivateKeyHash: No private key hash found for user: ${userId.substring(0, 8)}...`,
      );
    }
    return value;
  } catch (error) {
    console.error("[SecureStore] Failed to get private key hash:", error);
    return null;
  }
}
export async function deletePrivateKeyHash(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PRIVATE_KEY_HASH);
    await SecureStore.deleteItemAsync(key);
    console.log(
      `[SecureStore] Deleted private key hash for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to delete private key hash:", error);
  }
}
export async function storePublicKey(
  userId: string,
  publicKeyBase64: string,
): Promise<void> {
  if (!userId) {
    console.error("[SecureStore] storePublicKey: userId is required");
    throw new Error("userId is required for key storage");
  }
  if (!publicKeyBase64) {
    console.error(
      "[SecureStore] storePublicKey: publicKeyBase64 is null or empty",
    );
    throw new Error("Cannot store empty public key");
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
    await SecureStore.setItemAsync(key, publicKeyBase64);
    console.log(
      `[SecureStore] Stored public key for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to store public key:", error);
    throw new Error("Failed to store public key");
  }
}
export async function getPublicKey(userId: string): Promise<string | null> {
  if (!userId) {
    console.error("[SecureStore] getPublicKey: userId is required");
    return null;
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error("[SecureStore] Failed to get public key:", error);
    return null;
  }
}
export async function deletePublicKey(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.PUBLIC_KEY);
    await SecureStore.deleteItemAsync(key);
    console.log(
      `[SecureStore] Deleted public key for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to delete public key:", error);
  }
}
export async function hasKeyPairSetup(userId: string): Promise<boolean> {
  if (!userId) return false;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
    const value = await SecureStore.getItemAsync(key);
    return value === "true";
  } catch (error) {
    console.error("[SecureStore] Failed to check keypair setup:", error);
    return false;
  }
}
export async function setKeyPairSetupComplete(userId: string): Promise<void> {
  if (!userId) {
    throw new Error("userId is required");
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
    await SecureStore.setItemAsync(key, "true");
    console.log(
      `[SecureStore] Marked keypair setup complete for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to mark keypair setup:", error);
    throw new Error("Failed to save keypair status");
  }
}
export async function clearKeyPairSetup(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.HAS_KEY_PAIR);
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error("[SecureStore] Failed to clear keypair setup:", error);
  }
}
export async function isBiometricEnabled(userId: string): Promise<boolean> {
  if (!userId) return false;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
    const value = await SecureStore.getItemAsync(key);
    return value === "true";
  } catch (error) {
    console.error("[SecureStore] Failed to check biometric preference:", error);
    return false;
  }
}
export async function setBiometricEnabled(
  userId: string,
  enabled: boolean,
): Promise<void> {
  if (!userId) {
    throw new Error("userId is required");
  }
  try {
    const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
    await SecureStore.setItemAsync(key, enabled ? "true" : "false");
    console.log(
      `[SecureStore] Set biometric enabled: ${enabled} for user: ${userId.substring(0, 8)}...`,
    );
  } catch (error) {
    console.error("[SecureStore] Failed to set biometric preference:", error);
    throw new Error("Failed to save biometric preference");
  }
}
export async function updateKeyProtection(
  _userId: string,
  _useBiometricProtection: boolean,
): Promise<void> {
  console.log("[SecureStore] updateKeyProtection called but is now a no-op");
}
async function clearBiometricPreference(userId: string): Promise<void> {
  if (!userId) return;
  try {
    const key = getUserKey(userId, STORAGE_KEYS.BIOMETRIC_ENABLED);
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error("[SecureStore] Failed to clear biometric preference:", error);
  }
}
export async function hasLocalVaultActive(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(LOCAL_VAULT_ACTIVE_KEY)) === "true";
  } catch (error) {
    console.error("[SecureStore] Failed to read local vault flag:", error);
    return false;
  }
}
export async function setLocalVaultActive(): Promise<void> {
  await SecureStore.setItemAsync(LOCAL_VAULT_ACTIVE_KEY, "true");
}
export async function clearLocalVaultActive(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(LOCAL_VAULT_ACTIVE_KEY);
  } catch (error) {
    console.error("[SecureStore] Failed to clear local vault flag:", error);
  }
}
export async function clearAllSecureStorage(userId: string): Promise<void> {
  if (!userId) return;
  console.log(
    `[SecureStore] Clearing all secure storage for user: ${userId.substring(0, 8)}...`,
  );
  await deletePrivateKey(userId);
  await deletePrivateKeyHash(userId);
  await deletePublicKey(userId);
  await clearKeyPairSetup(userId);
  await clearBiometricPreference(userId);
}
export async function getPublicKeyBytes(userId: string): Promise<Uint8Array> {
  const publicKeyBase64 = await getPublicKey(userId);
  if (!publicKeyBase64) throw new Error("Public key not found");
  return fromBase64(publicKeyBase64);
}
