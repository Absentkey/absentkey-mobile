import { setKeyPair } from "./api/secrets";
import { deriveKeyPair, hashPrivateKey, toBase64 } from "./crypto";
import { LOCAL_VAULT_ID } from "./key-identity";
import {
  clearKeyPairSetup,
  clearLocalVaultActive,
  deletePrivateKey,
  deletePrivateKeyHash,
  deletePublicKey,
  getPrivateKey,
  getPrivateKeyHash,
  getPublicKey,
  isBiometricEnabled,
  setBiometricEnabled,
  setKeyPairSetupComplete,
  setLocalVaultActive,
  storePrivateKey,
  storePrivateKeyHash,
  storePublicKey,
} from "./secure-store";
export class LocalVaultKeyMissingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalVaultKeyMissingError";
  }
}
export async function saveKeyPairFromMnemonic(
  userId: string,
  mnemonic: string,
): Promise<void> {
  const { publicKey, privateKey } = deriveKeyPair(mnemonic);
  try {
    const publicKeyBase64 = toBase64(publicKey);
    const privateKeyBase64 = toBase64(privateKey);
    const privateKeyHash = await hashPrivateKey(privateKey);
    await storePrivateKey(userId, privateKeyBase64);
    await storePublicKey(userId, publicKeyBase64);
    await storePrivateKeyHash(userId, privateKeyHash);
    await setKeyPairSetupComplete(userId);
    await setKeyPair({
      publicKey: publicKeyBase64,
      privateKeyHash,
    });
  } finally {
    privateKey.fill(0);
  }
}
export async function deriveAndStoreLocalKey(mnemonic: string): Promise<void> {
  const { publicKey, privateKey } = deriveKeyPair(mnemonic);
  try {
    const publicKeyBase64 = toBase64(publicKey);
    const privateKeyBase64 = toBase64(privateKey);
    const privateKeyHash = await hashPrivateKey(privateKey);
    await storePrivateKey(LOCAL_VAULT_ID, privateKeyBase64);
    await storePublicKey(LOCAL_VAULT_ID, publicKeyBase64);
    await storePrivateKeyHash(LOCAL_VAULT_ID, privateKeyHash);
    await setKeyPairSetupComplete(LOCAL_VAULT_ID);
    await setLocalVaultActive();
  } finally {
    privateKey.fill(0);
  }
}
export async function bindLocalKeyToAccount(userId: string): Promise<void> {
  const privateKeyBase64 = await getPrivateKey(LOCAL_VAULT_ID);
  const publicKeyBase64 = await getPublicKey(LOCAL_VAULT_ID);
  const privateKeyHash = await getPrivateKeyHash(LOCAL_VAULT_ID);
  if (!privateKeyBase64 || !publicKeyBase64 || !privateKeyHash) {
    throw new LocalVaultKeyMissingError(
      `No local vault key to bind (priv=${!!privateKeyBase64} pub=${!!publicKeyBase64} hash=${!!privateKeyHash})`,
    );
  }
  await storePrivateKey(userId, privateKeyBase64);
  await storePublicKey(userId, publicKeyBase64);
  await storePrivateKeyHash(userId, privateKeyHash);
  await setKeyPairSetupComplete(userId);
  await setKeyPair({
    publicKey: publicKeyBase64,
    privateKeyHash,
  });
  try {
    if (await isBiometricEnabled(LOCAL_VAULT_ID)) {
      await setBiometricEnabled(userId, true);
    }
  } catch (err) {
    console.error(
      "[bindLocalKeyToAccount] biometric carry-over failed (non-fatal):",
      err,
    );
  }
  await clearLocalVaultActive();
  await deletePrivateKey(LOCAL_VAULT_ID);
  await deletePrivateKeyHash(LOCAL_VAULT_ID);
  await deletePublicKey(LOCAL_VAULT_ID);
  await clearKeyPairSetup(LOCAL_VAULT_ID);
  try {
    await setBiometricEnabled(LOCAL_VAULT_ID, false);
  } catch (err) {
    console.error(
      "[bindLocalKeyToAccount] local flag tidy failed (non-fatal):",
      err,
    );
  }
}
