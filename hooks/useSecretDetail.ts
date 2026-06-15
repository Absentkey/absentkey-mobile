import { useAuth } from "@/context";
import { getRecipients } from "@/lib/api/recipients";
import { fromBase64 } from "@/lib/crypto";
import { cacheRecipients } from "@/lib/db/cache-recipients";
import { consumeFlashMessage } from "@/lib/flash-message";
import { getActiveKeyId } from "@/lib/key-identity";
import { getPrivateKey, getPublicKey } from "@/lib/secure-store";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";
import { useDecrypt } from "./useDecrypt";
import { useExport } from "./useExport";
import { useSecretMeta } from "./useSecretMeta";
import { syncCompareAndResolve, syncRecipientStale } from "./useSyncSecret";
export type SyncState = "idle" | "uploading" | "downloading" | "unsyncing";
export function useSecretDetail(id: string | undefined) {
  const { privateKeyHash, user } = useAuth();
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const syncInFlightRef = useRef(false);
  const metaResult = useSecretMeta(id);
  const decryptResult = useDecrypt({
    id,
    secretMetadata: metaResult.secretMetadata,
    isCachedRecipient: metaResult.isCachedRecipient,
    accessRequest: metaResult.accessRequest,
    isLocalSecret: metaResult.isLocalSecret,
    secretType: metaResult.secretType,
    fileExtension: metaResult.fileExtension,
    title: metaResult.title,
    setMeta: metaResult.setMeta,
    setError: metaResult.setError,
    keysRef: metaResult.keysRef,
    rowBlobUpdatedAtMs: metaResult.rowBlobUpdatedAtMs,
  });
  const exportResult = useExport({
    decryptedFileUri: decryptResult.decryptedFileUri,
    decryptedContent: decryptResult.decryptedContent,
    tempFilePaths: decryptResult.tempFilePaths,
  });
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const flash = consumeFlashMessage();
      let flashTimer: ReturnType<typeof setTimeout> | undefined;
      if (flash) {
        metaResult.setFlashMessageState(flash);
        flashTimer = setTimeout(
          () => metaResult.setFlashMessageState(null),
          4000,
        );
      }
      decryptResult.clearDecryptedState();
      metaResult.resetForFocus();
      syncInFlightRef.current = false;
      setSyncState("idle");
      metaResult
        .loadMetadata()
        .then(async (localRow) => {
          if (cancelled) return;
          if (!id || !privateKeyHash) return;
          if (!localRow || localRow.source !== "server") return;
          if (!localRow.isOwner) {
            if (syncInFlightRef.current) return;
            syncInFlightRef.current = true;
            setSyncState("downloading");
            try {
              const result = await syncRecipientStale(id, privateKeyHash);
              if (cancelled) return;
              if (result === "invalidated") {
                decryptResult.clearDecryptedState();
                metaResult.resetForFocus();
                await metaResult.loadMetadata();
              }
            } finally {
              syncInFlightRef.current = false;
              if (!cancelled) setSyncState("idle");
            }
            return;
          }
          if (syncInFlightRef.current) return;
          syncInFlightRef.current = true;
          if (cancelled) return;
          setSyncState("downloading");
          let ownerPrivateKey: Uint8Array | null = null;
          let ownerPublicKey: Uint8Array | null = null;
          try {
            const keyId = getActiveKeyId(user);
            const [privB64, pubB64] = await Promise.all([
              getPrivateKey(keyId),
              getPublicKey(keyId),
            ]);
            if (privB64 && pubB64) {
              ownerPrivateKey = fromBase64(privB64);
              ownerPublicKey = fromBase64(pubB64);
            }
            const syncResult = await syncCompareAndResolve(id, privateKeyHash, {
              ownerPrivateKey: ownerPrivateKey ?? undefined,
              ownerPublicKey: ownerPublicKey ?? undefined,
            });
            if (cancelled) return;
            if (syncResult.outcome === "downloaded") {
              decryptResult.clearDecryptedState();
              metaResult.resetForFocus();
              await metaResult.loadMetadata();
            }
            if (
              !cancelled &&
              syncResult.serverRecipientUpdatedAt !== undefined
            ) {
              const needsRefresh =
                syncResult.serverRecipientUpdatedAt !==
                syncResult.localRecipientUpdatedAt;
              if (needsRefresh) {
                try {
                  const recipientResult = await getRecipients(
                    id,
                    privateKeyHash,
                  );
                  if (cancelled) return;
                  metaResult.setRecipients(recipientResult.recipients);
                  cacheRecipients(
                    id,
                    recipientResult.recipients,
                    syncResult.serverRecipientUpdatedAt,
                  );
                  if (recipientResult.recipients.length > 0) {
                    metaResult.setBadge("shared");
                  }
                } catch {}
              }
            }
          } finally {
            ownerPrivateKey?.fill(0);
            ownerPublicKey?.fill(0);
            syncInFlightRef.current = false;
            if (!cancelled) setSyncState("idle");
          }
        })
        .catch(() => {
          syncInFlightRef.current = false;
          if (!cancelled) setSyncState("idle");
        });
      return () => {
        cancelled = true;
        if (flashTimer) clearTimeout(flashTimer);
      };
    }, [
      metaResult.loadMetadata,
      metaResult.resetForFocus,
      metaResult.setFlashMessageState,
      decryptResult.clearDecryptedState,
      id,
      privateKeyHash,
    ]),
  );
  return {
    title: metaResult.title,
    createdAt: metaResult.createdAt,
    updatedAt: metaResult.updatedAt,
    isOwner: metaResult.isOwner,
    ownerEmail: metaResult.ownerEmail,
    ownerName: metaResult.ownerName,
    secretType: metaResult.secretType,
    fileExtension: metaResult.fileExtension,
    secretMetadata: metaResult.secretMetadata,
    isLocalSecret: metaResult.isLocalSecret,
    badge: metaResult.badge,
    syncState,
    setSyncState,
    decryptedContent: decryptResult.decryptedContent,
    decryptedFileUri: decryptResult.decryptedFileUri,
    isRevealed: decryptResult.isRevealed,
    isDecrypting: decryptResult.isDecrypting,
    decryptStage: decryptResult.decryptStage,
    contentOpacity: decryptResult.contentOpacity,
    revealContent: decryptResult.revealContent,
    previewFailed: metaResult.previewFailed,
    setPreviewFailed: metaResult.setPreviewFailed,
    isLoading: metaResult.isLoading,
    error: metaResult.error,
    setError: metaResult.setError,
    accessRequest: metaResult.accessRequest,
    setAccessRequest: metaResult.setAccessRequest,
    recipientId: metaResult.recipientId,
    recipients: metaResult.recipients,
    setRecipients: metaResult.setRecipients,
    isLoadingRecipients: metaResult.isLoadingRecipients,
    flashMessage: metaResult.flashMessage,
    setFlashMessageState: metaResult.setFlashMessageState,
    resetForFocus: metaResult.resetForFocus,
    loadMetadata: metaResult.loadMetadata,
    clearDecryptedState: decryptResult.clearDecryptedState,
    decryptAndReveal: decryptResult.decryptAndReveal,
    handleExportFile: exportResult.handleExportFile,
    handleExportText: exportResult.handleExportText,
  };
}
