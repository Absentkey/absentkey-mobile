import {
  createSecret,
  deleteSecret,
  getSecret,
  getSecretBlob,
  updateSecret,
} from "@/lib/api/secrets";
import {
  encryptEscrowKey,
  fromBase64,
  toBase64,
  unsealContentKey,
} from "@/lib/crypto";
import {
  commitBlobTemp,
  readBlob,
  rollbackBlobTemp,
  writeBlobTemp,
} from "@/lib/db/blob-storage";
import { getDb } from "@/lib/db/client";
import { secrets } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
function isOfflineOrAbort(err: unknown): boolean {
  if (err instanceof Error && err.message === "offline") return true;
  return err instanceof DOMException && err.name === "AbortError";
}
function isRecipientSetMismatch(err: unknown): boolean {
  if (err && typeof err === "object") {
    const e = err as {
      code?: string;
    };
    return e.code === "RECIPIENT_SET_MISMATCH";
  }
  return false;
}
function buildRekeyPayload(
  contentKey: Uint8Array,
  ownerPrivateKey: Uint8Array,
  recipients: Array<{
    recipientId: string;
    publicKey: string;
  }>,
): Array<{
  recipientId: string;
  encryptedEscrowKey: string;
}> {
  return recipients.map((r) => {
    const recipientPk = fromBase64(r.publicKey);
    const wrapped = encryptEscrowKey(contentKey, recipientPk, ownerPrivateKey);
    return {
      recipientId: r.recipientId,
      encryptedEscrowKey: toBase64(wrapped),
    };
  });
}
export type SyncOutcome =
  | "downloaded"
  | "uploaded"
  | "match"
  | "offline"
  | "error";
export interface SyncResult {
  outcome: SyncOutcome;
  serverRecipientUpdatedAt?: string | null;
  localRecipientUpdatedAt?: string | null;
}
export async function syncUploadSecret(id: string): Promise<string | null> {
  const db = getDb();
  try {
    const rows = db.select().from(secrets).where(eq(secrets.id, id)).all();
    const row = rows[0];
    if (!row) return null;
    const blobBytes = readBlob(id);
    const blobBase64 = toBase64(blobBytes);
    const result = await createSecret({
      id,
      subject: row.title ?? undefined,
      type: row.type as "text" | "file",
      fileExtension: row.fileExtension ?? undefined,
      encryptedBlob: blobBase64,
      contentNonce: row.contentNonce,
      encryptedContentKey: row.encryptedContentKey,
    });
    const serverCreatedMs = new Date(result.createdAt).getTime();
    db.update(secrets)
      .set({
        source: "server",
        createdAt: result.createdAt,
        blobUpdatedAt: serverCreatedMs,
      })
      .where(eq(secrets.id, id))
      .run();
    return id;
  } catch (err) {
    if (isOfflineOrAbort(err)) return null;
    console.warn("[sync] failed:", err);
    return null;
  }
}
export async function syncReUploadSecret(
  id: string,
  privateKeyHash: string,
  opts?: {
    contentKey?: Uint8Array;
    recipients?: Array<{
      recipientId: string;
      publicKey: string;
    }>;
    ownerPrivateKey?: Uint8Array;
  },
): Promise<boolean> {
  const db = getDb();
  try {
    const rows = db.select().from(secrets).where(eq(secrets.id, id)).all();
    const row = rows[0];
    if (!row || row.source !== "server") return false;
    const blobBytes = readBlob(id);
    const blobBase64 = toBase64(blobBytes);
    const basePayload = {
      subject: row.title ?? undefined,
      type: row.type as "text" | "file",
      fileExtension: row.fileExtension ?? undefined,
      encryptedBlob: blobBase64,
      contentNonce: row.contentNonce,
      encryptedContentKey: row.encryptedContentKey,
    };
    const buildRecipients = (
      recipientSet: Array<{
        recipientId: string;
        publicKey: string;
      }>,
    ) => {
      if (recipientSet.length === 0) return undefined;
      if (!opts?.contentKey || !opts?.ownerPrivateKey) return undefined;
      return buildRekeyPayload(
        opts.contentKey,
        opts.ownerPrivateKey,
        recipientSet,
      );
    };
    const initialRecipients = opts?.recipients ?? [];
    const recipientsPayload = buildRecipients(initialRecipients);
    const applyServerUpdatedAt = (serverUpdatedAt: string) => {
      const ms = new Date(serverUpdatedAt).getTime();
      db.update(secrets)
        .set({
          updatedAt: serverUpdatedAt,
          blobUpdatedAt: ms,
        })
        .where(eq(secrets.id, id))
        .run();
    };
    try {
      const result = await updateSecret(id, privateKeyHash, {
        ...basePayload,
        recipients: recipientsPayload,
      });
      applyServerUpdatedAt(result.updatedAt);
      return true;
    } catch (err) {
      if (!isRecipientSetMismatch(err)) throw err;
      if (!opts?.contentKey || !opts?.ownerPrivateKey) {
        console.warn(
          "[sync] cannot retry RECIPIENT_SET_MISMATCH missing content key or owner private key",
        );
        return false;
      }
      const freshDetail = await getSecret(id, privateKeyHash);
      const fresh = freshDetail.activeRecipients ?? [];
      const freshPayload = buildRecipients(fresh);
      const result = await updateSecret(id, privateKeyHash, {
        ...basePayload,
        recipients: freshPayload,
      });
      applyServerUpdatedAt(result.updatedAt);
      return true;
    }
  } catch (err) {
    if (isOfflineOrAbort(err)) return false;
    if (isRecipientSetMismatch(err)) throw err;
    console.warn("[sync] failed:", err);
    return false;
  }
}
export async function syncCompareAndResolve(
  id: string,
  privateKeyHash: string,
  opts?: {
    ownerPrivateKey?: Uint8Array;
    ownerPublicKey?: Uint8Array;
  },
): Promise<SyncResult> {
  const db = getDb();
  try {
    const rows = db.select().from(secrets).where(eq(secrets.id, id)).all();
    const row = rows[0];
    if (!row)
      return {
        outcome: "error",
      };
    const serverDetail = await getSecret(id, privateKeyHash);
    const localTime = row.updatedAt ?? row.createdAt;
    const serverTime = serverDetail.updatedAt ?? serverDetail.createdAt;
    const recipientTimestamps = {
      serverRecipientUpdatedAt: serverDetail.recipientUpdatedAt,
      localRecipientUpdatedAt: row.recipientUpdatedAt ?? null,
    };
    const localMs = new Date(localTime).getTime();
    const serverMs = new Date(serverTime).getTime();
    if (serverMs > localMs) {
      const blobBytes = await getSecretBlob(id, privateKeyHash);
      const blobTsMs = new Date(
        serverDetail.updatedAt ?? serverDetail.createdAt,
      ).getTime();
      writeBlobTemp(id, blobBytes);
      try {
        commitBlobTemp(id);
      } catch (err) {
        rollbackBlobTemp(id);
        throw err;
      }
      db.update(secrets)
        .set({
          title: serverDetail.subject,
          type: serverDetail.type ?? row.type,
          fileExtension: serverDetail.fileExtension,
          encryptedContentKey: serverDetail.encryptedContentKey,
          contentNonce: serverDetail.contentNonce,
          createdAt: serverDetail.createdAt,
          updatedAt: serverDetail.updatedAt,
          blobUpdatedAt: blobTsMs,
        })
        .where(eq(secrets.id, id))
        .run();
      return {
        outcome: "downloaded",
        ...recipientTimestamps,
      };
    } else if (localMs > serverMs) {
      const activeRecipients = serverDetail.activeRecipients ?? [];
      if (activeRecipients.length === 0) {
        const uploaded = await syncReUploadSecret(id, privateKeyHash);
        return {
          outcome: uploaded ? "uploaded" : "error",
          ...recipientTimestamps,
        };
      }
      if (!opts?.ownerPrivateKey || !opts?.ownerPublicKey) {
        console.warn(
          "[sync] cannot upload shared secret without owner keypair opts",
        );
        return {
          outcome: "error",
          ...recipientTimestamps,
        };
      }
      let contentKey: Uint8Array;
      try {
        const sealed = fromBase64(row.encryptedContentKey);
        contentKey = unsealContentKey(
          sealed,
          opts.ownerPublicKey,
          opts.ownerPrivateKey,
        );
      } catch (err) {
        console.warn("[sync] unseal owner content key failed", err);
        return {
          outcome: "error",
          ...recipientTimestamps,
        };
      }
      try {
        const uploaded = await syncReUploadSecret(id, privateKeyHash, {
          contentKey,
          ownerPrivateKey: opts.ownerPrivateKey,
          recipients: activeRecipients,
        });
        return {
          outcome: uploaded ? "uploaded" : "error",
          ...recipientTimestamps,
        };
      } finally {
        contentKey.fill(0);
      }
    }
    return {
      outcome: "match",
      ...recipientTimestamps,
    };
  } catch (err) {
    if (isOfflineOrAbort(err)) {
      return {
        outcome: "offline",
      };
    }
    return {
      outcome: "error",
    };
  }
}
export async function syncRecipientStale(
  id: string,
  privateKeyHash: string,
): Promise<"invalidated" | "fresh" | "offline" | "error"> {
  const db = getDb();
  try {
    const rows = db.select().from(secrets).where(eq(secrets.id, id)).all();
    const row = rows[0];
    if (!row) return "error";
    if (row.isOwner !== 0) return "fresh";
    if (row.source !== "server") return "fresh";
    const serverDetail = await getSecret(id, privateKeyHash);
    const localTime = row.updatedAt ?? row.createdAt;
    const serverTime = serverDetail.updatedAt ?? serverDetail.createdAt;
    const localMs = new Date(localTime).getTime();
    const serverMs = new Date(serverTime).getTime();
    if (serverMs <= localMs) return "fresh";
    db.update(secrets)
      .set({
        updatedAt: serverDetail.updatedAt,
        title: serverDetail.subject,
        type: serverDetail.type ?? row.type,
        fileExtension: serverDetail.fileExtension,
      })
      .where(eq(secrets.id, id))
      .run();
    return "invalidated";
  } catch (err) {
    if (isOfflineOrAbort(err)) return "offline";
    console.warn("[sync] recipient stale check failed:", err);
    return "error";
  }
}
export async function unsyncSecret(
  id: string,
  privateKeyHash: string,
): Promise<boolean> {
  const db = getDb();
  db.update(secrets)
    .set({
      source: "local",
    })
    .where(eq(secrets.id, id))
    .run();
  try {
    await deleteSecret(id, privateKeyHash);
    return true;
  } catch (err) {
    db.update(secrets)
      .set({
        source: "server",
      })
      .where(eq(secrets.id, id))
      .run();
    if (isOfflineOrAbort(err)) return false;
    console.warn("[sync] failed:", err);
    return false;
  }
}
