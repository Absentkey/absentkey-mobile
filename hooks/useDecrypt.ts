import type { DecryptStage } from "@/components/ui/DecryptingAnimation";
import { useAuth } from "@/context";
import { type AccessRequest, type SecretType } from "@/lib/api/core";
import { getOutgoingRequests, getRequestSecret } from "@/lib/api/requests";
import { getSecret, getSecretBlob } from "@/lib/api/secrets";
import {
  decryptContent,
  decryptEscrowKey,
  decryptFileBytes,
  fromBase64,
  unsealContentKey,
} from "@/lib/crypto";
import {
  blobExists,
  commitBlobTemp,
  readBlob,
  rollbackBlobTemp,
  writeBlobTemp,
} from "@/lib/db/blob-storage";
import { updateCachedSecretCrypto } from "@/lib/db/cache-server-secrets";
import { generateDownloadFilename } from "@/lib/file-utils";
import { Directory, File as ExpoFile, Paths } from "expo-file-system";
import * as SecureStore from "expo-secure-store";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated } from "react-native";
import { useCaptureError } from "./useCaptureError";
import type { SecretMeta } from "./useSecretMeta";
interface UseDecryptParams {
  id: string | undefined;
  secretMetadata: Awaited<ReturnType<typeof getSecret>> | null;
  isCachedRecipient: boolean;
  accessRequest: AccessRequest | null;
  isLocalSecret: boolean;
  secretType: SecretType | null;
  fileExtension: string | null;
  title: string | null;
  setMeta: React.Dispatch<React.SetStateAction<SecretMeta>>;
  setError: (error: string | null) => void;
  keysRef: React.MutableRefObject<{
    privateKey: string;
    publicKey: string;
  } | null>;
  rowBlobUpdatedAtMs: number | null;
}
export interface DecryptResult {
  decryptedContent: string | null;
  decryptedFileUri: string | null;
  isRevealed: boolean;
  isDecrypting: boolean;
  decryptStage: DecryptStage | null;
  contentOpacity: Animated.Value;
  tempFilePaths: React.MutableRefObject<string[]>;
  decryptAndReveal: () => Promise<void>;
  revealContent: () => void;
  clearDecryptedState: () => void;
}
function cacheBlobLocally(
  id: string,
  encryptedBlob: Uint8Array,
  keyField: string,
  nonceField: string,
  blobUpdatedAtMs: number,
): void {
  writeBlobTemp(id, encryptedBlob);
  try {
    commitBlobTemp(id);
  } catch (err) {
    rollbackBlobTemp(id);
    throw err;
  }
  updateCachedSecretCrypto(id, keyField, nonceField, blobUpdatedAtMs);
}
export function useDecrypt({
  id,
  secretMetadata,
  isCachedRecipient,
  accessRequest,
  isLocalSecret,
  secretType,
  fileExtension,
  title,
  setMeta,
  setError,
  keysRef,
  rowBlobUpdatedAtMs,
}: UseDecryptParams): DecryptResult {
  const { t } = useTranslation();
  const { privateKeyHash } = useAuth();
  const captureError = useCaptureError("secret_detail");
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [decryptedFileUri, setDecryptedFileUri] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptStage, setDecryptStage] = useState<DecryptStage | null>(null);
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const tempFilePaths = useRef<string[]>([]);
  useEffect(() => {
    return () => {
      for (const uri of tempFilePaths.current) {
        try {
          new ExpoFile(uri).delete();
        } catch {}
      }
      try {
        const secretsDir = new Directory(Paths.cache, "secrets");
        secretsDir.delete();
      } catch {}
    };
  }, []);
  const revealContent = useCallback(() => {
    setDecryptStage(null);
    setIsRevealed(true);
    contentOpacity.setValue(0);
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [contentOpacity]);
  const clearDecryptedState = useCallback(() => {
    setDecryptedContent(null);
    setDecryptedFileUri(null);
    setIsRevealed(false);
    setDecryptStage(null);
    contentOpacity.setValue(0);
  }, [contentOpacity]);
  const decryptAndReveal = useCallback(async () => {
    if (!id || !secretMetadata) return;
    if (!isLocalSecret && !privateKeyHash) return;
    setIsDecrypting(true);
    try {
      if (!keysRef.current) {
        throw new Error("Keys not found");
      }
      const privateKey = fromBase64(keysRef.current.privateKey);
      const publicKey = fromBase64(keysRef.current.publicKey);
      let encryptedBlob!: Uint8Array;
      let contentKey!: Uint8Array;
      let contentNonce!: Uint8Array;
      let effectiveType = secretType;
      let effectiveExt = fileExtension;
      try {
        const stage1Start = Date.now();
        const rowMs = new Date(
          secretMetadata.updatedAt ?? secretMetadata.createdAt,
        ).getTime();
        const blobOnDisk = blobExists(id);
        const cacheFresh =
          blobOnDisk &&
          (rowBlobUpdatedAtMs === null || rowBlobUpdatedAtMs >= rowMs);
        setDecryptStage(cacheFresh ? "reading" : "downloading");
        if (cacheFresh) {
          if (
            !secretMetadata.encryptedContentKey ||
            !secretMetadata.contentNonce
          ) {
            throw new Error("Crypto fields not populated");
          }
          encryptedBlob = readBlob(id);
          contentNonce = fromBase64(secretMetadata.contentNonce);
          if (secretMetadata.isOwner) {
            const encryptedKey = fromBase64(secretMetadata.encryptedContentKey);
            contentKey = unsealContentKey(encryptedKey, publicKey, privateKey);
          } else {
            const cachedOwnerPubKey = await SecureStore.getItemAsync(
              `escrow_owner_pk_${id}`,
            );
            if (!cachedOwnerPubKey) {
              throw new Error("Cached owner public key not found");
            }
            const encryptedEscrow = fromBase64(
              secretMetadata.encryptedContentKey,
            );
            const ownerPublicKey = fromBase64(cachedOwnerPubKey);
            contentKey = decryptEscrowKey(
              encryptedEscrow,
              ownerPublicKey,
              privateKey,
            );
          }
        } else if (secretMetadata.isOwner) {
          if (isLocalSecret) {
            throw new Error("Encrypted blob not found");
          }
          encryptedBlob = await getSecretBlob(id, privateKeyHash!);
          try {
            cacheBlobLocally(
              id,
              encryptedBlob,
              secretMetadata.encryptedContentKey,
              secretMetadata.contentNonce,
              rowMs,
            );
          } catch (cacheErr) {
            console.warn("[decrypt] Failed to cache blob locally:", cacheErr);
          }
          const encryptedKey = fromBase64(secretMetadata.encryptedContentKey);
          contentKey = unsealContentKey(encryptedKey, publicKey, privateKey);
          contentNonce = fromBase64(secretMetadata.contentNonce);
        } else {
          let requestId: string;
          if (isCachedRecipient) {
            const outgoing = await getOutgoingRequests(privateKeyHash!);
            const real = outgoing.requests.find(
              (r) => r.secretId === id && r.status === "approved",
            );
            if (!real) {
              throw new Error("Access request required");
            }
            requestId = real.id;
          } else {
            if (!accessRequest || accessRequest.status !== "approved") {
              throw new Error("Access request required");
            }
            requestId = accessRequest.id;
          }
          let responseData: Awaited<
            ReturnType<typeof getRequestSecret>
          > | null = await getRequestSecret(requestId, privateKeyHash!);
          if (responseData.type) effectiveType = responseData.type;
          if (responseData.fileExtension)
            effectiveExt = responseData.fileExtension;
          if (responseData.type || responseData.fileExtension) {
            setMeta((prev) => ({
              ...prev,
              ...(responseData!.type && {
                secretType: effectiveType,
              }),
              ...(responseData!.fileExtension && {
                fileExtension: effectiveExt,
              }),
            }));
          }
          encryptedBlob = responseData.encryptedBlob;
          contentNonce = fromBase64(responseData.contentNonce);
          const encryptedEscrow = fromBase64(responseData.encryptedEscrowKey);
          const ownerPublicKey = fromBase64(responseData.ownerPublicKey);
          contentKey = decryptEscrowKey(
            encryptedEscrow,
            ownerPublicKey,
            privateKey,
          );
          try {
            await SecureStore.setItemAsync(
              `escrow_owner_pk_${id}`,
              responseData.ownerPublicKey,
            );
            cacheBlobLocally(
              id,
              encryptedBlob,
              responseData.encryptedEscrowKey,
              responseData.contentNonce,
              rowMs,
            );
          } catch (cacheErr) {
            console.warn("[decrypt] Failed to cache blob locally:", cacheErr);
          }
          responseData = null;
        }
        const stage1Elapsed = Date.now() - stage1Start;
        if (stage1Elapsed < 500) {
          await new Promise((resolve) =>
            setTimeout(resolve, 500 - stage1Elapsed),
          );
        }
        const stage2Start = Date.now();
        setDecryptStage("decrypting");
        if (effectiveType === "file") {
          let plainBytes: Uint8Array | null = decryptFileBytes(
            encryptedBlob,
            contentNonce,
            contentKey,
          );
          const ext = effectiveExt || "dat";
          const filename = generateDownloadFilename(title, ext);
          const dot = filename.lastIndexOf(".");
          const uniqueName =
            dot >= 0
              ? `${filename.slice(0, dot)}-${Date.now()}${filename.slice(dot)}`
              : `${filename}-${Date.now()}`;
          const secretsDir = new Directory(Paths.cache, "secrets");
          if (!secretsDir.exists) {
            secretsDir.create();
          }
          const tempFile = new ExpoFile(secretsDir, uniqueName);
          tempFile.write(plainBytes);
          plainBytes = null;
          tempFilePaths.current.push(tempFile.uri);
          setDecryptedFileUri(tempFile.uri);
        } else {
          const plaintext = decryptContent(
            encryptedBlob,
            contentNonce,
            contentKey,
          );
          setDecryptedContent(plaintext);
        }
        const stage2Elapsed = Date.now() - stage2Start;
        if (stage2Elapsed < 500) {
          await new Promise((resolve) =>
            setTimeout(resolve, 500 - stage2Elapsed),
          );
        }
        setDecryptStage("done");
      } finally {
        contentKey?.fill(0);
        privateKey?.fill(0);
        publicKey.fill(0);
      }
    } catch (err) {
      console.warn("[decrypt] Decryption failed:", err);
      captureError(err, (msg) => {
        if (msg.match(/decrypt|seal|box/i)) setError(t("secrets.decryptError"));
        else if (msg.includes("access request required"))
          setError(t("secrets.accessRequired"));
        else setError(t("common.error"));
      });
      setDecryptStage(null);
    } finally {
      setIsDecrypting(false);
    }
  }, [
    id,
    secretMetadata,
    isCachedRecipient,
    accessRequest,
    t,
    privateKeyHash,
    isLocalSecret,
    secretType,
    fileExtension,
    title,
    setMeta,
    setError,
    keysRef,
    rowBlobUpdatedAtMs,
    captureError,
  ]);
  return {
    decryptedContent,
    decryptedFileUri,
    isRevealed,
    isDecrypting,
    decryptStage,
    contentOpacity,
    tempFilePaths,
    decryptAndReveal,
    revealContent,
    clearDecryptedState,
  };
}
