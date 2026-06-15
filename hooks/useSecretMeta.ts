import { useAuth } from "@/context";
import {
  type AccessRequest,
  type Recipient,
  type SecretType,
} from "@/lib/api/core";
import { getRecipients } from "@/lib/api/recipients";
import { getOutgoingRequests } from "@/lib/api/requests";
import { getSecret } from "@/lib/api/secrets";
import { blobExists } from "@/lib/db/blob-storage";
import { getCachedRecipients } from "@/lib/db/cache-recipients";
import { getDb } from "@/lib/db/client";
import { secrets as secretsTable } from "@/lib/db/schema";
import { ApiError } from "@/lib/error-utils";
import { type FlashMessage } from "@/lib/flash-message";
import { getActiveKeyId } from "@/lib/key-identity";
import { getPrivateKey, getPublicKey } from "@/lib/secure-store";
import type { SecretBadge } from "@/types/secret-list-item";
import { eq } from "drizzle-orm";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCaptureError } from "./useCaptureError";
export interface SecretMeta {
  title: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  isOwner: boolean;
  ownerEmail: string | null;
  ownerName: string | null;
  secretType: SecretType | null;
  fileExtension: string | null;
}
export const INITIAL_META: SecretMeta = {
  title: null,
  createdAt: null,
  updatedAt: null,
  isOwner: false,
  ownerEmail: null,
  ownerName: null,
  secretType: null,
  fileExtension: null,
};
export interface SecretMetaResult {
  title: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  isOwner: boolean;
  ownerEmail: string | null;
  ownerName: string | null;
  secretType: SecretType | null;
  fileExtension: string | null;
  secretMetadata: Awaited<ReturnType<typeof getSecret>> | null;
  isLocalSecret: boolean;
  badge: SecretBadge;
  setBadge: React.Dispatch<React.SetStateAction<SecretBadge>>;
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  accessRequest: AccessRequest | null;
  setAccessRequest: React.Dispatch<React.SetStateAction<AccessRequest | null>>;
  recipientId: string | null;
  recipients: Recipient[];
  setRecipients: React.Dispatch<React.SetStateAction<Recipient[]>>;
  isLoadingRecipients: boolean;
  flashMessage: FlashMessage | null;
  setFlashMessageState: React.Dispatch<
    React.SetStateAction<FlashMessage | null>
  >;
  previewFailed: boolean;
  setPreviewFailed: React.Dispatch<React.SetStateAction<boolean>>;
  keysRef: React.MutableRefObject<{
    privateKey: string;
    publicKey: string;
  } | null>;
  setMeta: React.Dispatch<React.SetStateAction<SecretMeta>>;
  isCachedRecipient: boolean;
  rowBlobUpdatedAtMs: number | null;
  resetForFocus: () => void;
  loadMetadata: () => Promise<
    | {
        source: string;
        isOwner: number;
        recipientUpdatedAt: string | null;
      }
    | undefined
  >;
}
export function useSecretMeta(id: string | undefined): SecretMetaResult {
  const { t } = useTranslation();
  const { user, privateKeyHash } = useAuth();
  const captureError = useCaptureError("secret_detail");
  const [meta, setMeta] = useState<SecretMeta>(INITIAL_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [isLoadingRecipients, setIsLoadingRecipients] = useState(false);
  const [recipientId, setRecipientId] = useState<string | null>(null);
  const [flashMessage, setFlashMessageState] = useState<FlashMessage | null>(
    null,
  );
  const [secretMetadata, setSecretMetadata] = useState<Awaited<
    ReturnType<typeof getSecret>
  > | null>(null);
  const [accessRequest, setAccessRequest] = useState<AccessRequest | null>(
    null,
  );
  const [previewFailed, setPreviewFailed] = useState(false);
  const [isLocalSecret, setIsLocalSecret] = useState(false);
  const [badge, setBadge] = useState<SecretBadge>("local");
  const [isCachedRecipient, setIsCachedRecipient] = useState(false);
  const [rowBlobUpdatedAtMs, setRowBlobUpdatedAtMs] = useState<number | null>(
    null,
  );
  const keysRef = useRef<{
    privateKey: string;
    publicKey: string;
  } | null>(null);
  const resetForFocus = useCallback(() => {
    setIsLoading(true);
    setMeta(INITIAL_META);
    setPreviewFailed(false);
    setSecretMetadata(null);
    setIsLocalSecret(false);
    setBadge("local");
    setError(null);
    setRecipients([]);
    setRecipientId(null);
    setAccessRequest(null);
    setIsCachedRecipient(false);
    setRowBlobUpdatedAtMs(null);
    keysRef.current = null;
  }, []);
  const loadMetadata = useCallback(async (): Promise<
    | {
        source: string;
        isOwner: number;
        recipientUpdatedAt: string | null;
      }
    | undefined
  > => {
    if (!id) {
      setError(t("common.error"));
      setIsLoading(false);
      return undefined;
    }
    if (id.startsWith("temp-")) {
      setError(t("common.saving"));
      setIsLoading(false);
      return undefined;
    }
    try {
      if (!keysRef.current) {
        const keyId = getActiveKeyId(user);
        const privateKeyBase64 = await getPrivateKey(keyId);
        const publicKeyBase64 = await getPublicKey(keyId);
        if (privateKeyBase64 && publicKeyBase64) {
          keysRef.current = {
            privateKey: privateKeyBase64,
            publicKey: publicKeyBase64,
          };
        }
      }
      const db = getDb();
      const localRows = db
        .select()
        .from(secretsTable)
        .where(eq(secretsTable.id, id))
        .all();
      const localRow = localRows[0];
      if (localRow && localRow.encryptedContentKey !== "" && blobExists(id)) {
        const isServer = localRow.source === "server";
        setIsLocalSecret(!isServer);
        setBadge(
          isServer ? (localRow.isOwner === 1 ? "synced" : "received") : "local",
        );
        setMeta({
          title: localRow.title,
          createdAt: localRow.createdAt,
          updatedAt: localRow.updatedAt ?? null,
          isOwner: !!localRow.isOwner,
          ownerEmail: localRow.ownerEmail,
          ownerName: localRow.ownerName,
          secretType: localRow.type || "text",
          fileExtension: localRow.fileExtension || null,
        });
        setSecretMetadata({
          id: localRow.id,
          subject: localRow.title,
          type: localRow.type,
          fileExtension: localRow.fileExtension,
          createdAt: localRow.createdAt,
          updatedAt: localRow.updatedAt ?? null,
          recipientUpdatedAt: localRow.recipientUpdatedAt ?? null,
          isOwner: !!localRow.isOwner,
          ownerEmail: localRow.ownerEmail,
          ownerName: localRow.ownerName,
          isLocked: localRow.isLocked === 1,
          encryptedContentKey: localRow.encryptedContentKey,
          contentNonce: localRow.contentNonce,
        });
        if (localRow.isOwner === 0) {
          setIsCachedRecipient(true);
          try {
            const outgoing = await getOutgoingRequests(privateKeyHash);
            const forThisSecret = outgoing.requests.filter(
              (r) => r.secretId === id,
            );
            const approved = forThisSecret.find((r) => r.status === "approved");
            const request = approved ?? forThisSecret[0];
            if (request) {
              setAccessRequest(request);
              if (request.secretRecipientId) {
                setRecipientId(request.secretRecipientId);
              }
            }
          } catch (err) {
            setAccessRequest({
              id: "cached",
              secretId: id,
              status: "approved",
              timeoutAt: localRow.createdAt,
              createdAt: localRow.createdAt,
              isLocked: false,
            } as AccessRequest);
            captureError(err, () => {});
            console.warn(
              "[loadMetadata] Failed to resolve cached-recipient access request, using cached fallback:",
              err,
            );
          }
        }
        setRowBlobUpdatedAtMs(localRow.blobUpdatedAt ?? null);
        if (localRow.source === "server" && localRow.isOwner === 1) {
          const cached = getCachedRecipients(id);
          if (cached.length > 0) {
            setRecipients(cached);
            setBadge("shared");
          }
        }
        return localRow;
      } else {
        if (!user?.id || !privateKeyHash) {
          setError(
            t(!user?.id ? "errors.UNAUTHORIZED" : "errors.keysNotFound"),
          );
          setIsLoading(false);
          return undefined;
        }
        setIsLocalSecret(false);
        const secret = await getSecret(id, privateKeyHash);
        setBadge(secret.isOwner ? "synced" : "received");
        setMeta({
          title: secret.subject,
          createdAt: secret.createdAt,
          updatedAt: secret.updatedAt,
          isOwner: secret.isOwner,
          ownerEmail: secret.ownerEmail,
          ownerName: secret.ownerName,
          secretType: secret.type || "text",
          fileExtension: secret.fileExtension || null,
        });
        setSecretMetadata(secret);
        setRowBlobUpdatedAtMs(localRow?.blobUpdatedAt ?? null);
        if (secret.recipientId) {
          setRecipientId(secret.recipientId);
          try {
            const outgoing = await getOutgoingRequests(privateKeyHash);
            const request = outgoing.requests.find(
              (r) => r.secretRecipientId === secret.recipientId,
            );
            if (request) {
              setAccessRequest(request);
            }
          } catch (err) {
            captureError(err, () => {});
            console.warn("[loadMetadata] Failed to load access requests:", err);
          }
        }
        if (secret.isOwner) {
          setIsLoadingRecipients(true);
          try {
            const result = await getRecipients(id, privateKeyHash);
            setRecipients(result.recipients);
            if (result.recipients.length > 0) {
              setBadge("shared");
            }
          } catch (recipientErr) {
            captureError(recipientErr, () => {});
            console.error("Failed to load recipients:", recipientErr);
          } finally {
            setIsLoadingRecipients(false);
          }
        }
        return undefined;
      }
    } catch (err) {
      console.error("Failed to load secret metadata:", err);
      captureError(err, (msg) => {
        if (
          msg.includes("SECRET_LOCKED") ||
          (err instanceof ApiError && err.code === "SECRET_LOCKED")
        ) {
          setError(t("secrets.lockedError"));
        } else {
          setError(t("common.error"));
        }
      });
      setBadge("local");
    } finally {
      setIsLoading(false);
    }
  }, [id, user?.id, t, privateKeyHash, captureError]);
  return {
    ...meta,
    secretMetadata,
    isLocalSecret,
    badge,
    setBadge,
    isLoading,
    error,
    setError,
    accessRequest,
    setAccessRequest,
    recipientId,
    recipients,
    setRecipients,
    isLoadingRecipients,
    flashMessage,
    setFlashMessageState,
    previewFailed,
    setPreviewFailed,
    keysRef,
    setMeta,
    isCachedRecipient,
    rowBlobUpdatedAtMs,
    resetForFocus,
    loadMetadata,
  };
}
