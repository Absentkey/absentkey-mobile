import {
  encryptFilePayload,
  encryptTextPayload,
  generateId,
  toBase64,
  type EncryptedPayload,
} from "@/lib/crypto";
import {
  commitBlobTemp,
  deleteBlob,
  rollbackBlobTemp,
  writeBlob,
  writeBlobTemp,
} from "@/lib/db/blob-storage";
import { getDb } from "@/lib/db/client";
import { secrets, type Secret } from "@/lib/db/schema";
import { getPublicKeyBytes } from "@/lib/secure-store";
import { desc, eq } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
export function useLocalSecrets() {
  const db = getDb();
  return useLiveQuery(
    db.select().from(secrets).orderBy(desc(secrets.createdAt)),
  );
}
export function useLocalSecret(id: string | undefined) {
  const db = getDb();
  const result = useLiveQuery(
    db
      .select()
      .from(secrets)
      .where(eq(secrets.id, id ?? "")),
    [id],
  );
  return {
    ...result,
    data: result.data?.[0] ?? null,
  };
}
export interface CreateLocalSecretInput {
  title: string | null;
  type: "text" | "file";
  content: string | Uint8Array;
  fileExtension?: string;
  userId: string;
}
export interface UpdateLocalSecretInput {
  id: string;
  title?: string | null;
  content?: string | Uint8Array;
  type: "text" | "file";
  fileExtension?: string | null;
  userId: string;
}
export async function createLocalSecret(
  input: CreateLocalSecretInput,
): Promise<Secret> {
  const publicKey = await getPublicKeyBytes(input.userId);
  let payload: EncryptedPayload;
  if (input.type === "text") {
    payload = encryptTextPayload(input.content as string, publicKey);
  } else {
    const bytes =
      input.content instanceof Uint8Array
        ? input.content
        : new TextEncoder().encode(input.content as string);
    payload = encryptFilePayload(bytes, publicKey);
  }
  const id = generateId();
  const now = new Date().toISOString();
  const createdAtMs = new Date(now).getTime();
  const db = getDb();
  const row: typeof secrets.$inferInsert = {
    id,
    title: input.title,
    type: input.type,
    fileExtension: input.fileExtension ?? null,
    encryptedContentKey: toBase64(payload.encryptedContentKey),
    contentNonce: toBase64(payload.contentNonce),
    createdAt: now,
    updatedAt: null,
    blobUpdatedAt: createdAtMs,
    isOwner: 1,
    ownerEmail: null,
  };
  db.insert(secrets).values(row).run();
  try {
    writeBlob(id, payload.encryptedBlob);
  } catch (blobErr) {
    db.delete(secrets).where(eq(secrets.id, id)).run();
    throw blobErr;
  }
  return {
    ...row,
    updatedAt: null,
  } as Secret;
}
export async function updateLocalSecret(
  input: UpdateLocalSecretInput,
): Promise<void> {
  const db = getDb();
  const existing = db
    .select()
    .from(secrets)
    .where(eq(secrets.id, input.id))
    .all();
  if (!existing[0]) {
    throw new Error(`Secret not found: ${input.id}`);
  }
  const now = new Date().toISOString();
  const blobTsMs = new Date(now).getTime();
  let updates: Partial<typeof secrets.$inferInsert> = {
    updatedAt: now,
    blobUpdatedAt: blobTsMs,
  };
  if (input.title !== undefined) {
    updates.title = input.title;
  }
  let hasNewBlob = false;
  if (input.content !== undefined) {
    const publicKey = await getPublicKeyBytes(input.userId);
    let payload: EncryptedPayload;
    if (input.type === "text") {
      payload = encryptTextPayload(input.content as string, publicKey);
    } else {
      const bytes =
        input.content instanceof Uint8Array
          ? input.content
          : new TextEncoder().encode(input.content as string);
      payload = encryptFilePayload(bytes, publicKey);
    }
    writeBlobTemp(input.id, payload.encryptedBlob);
    hasNewBlob = true;
    updates = {
      ...updates,
      type: input.type,
      encryptedContentKey: toBase64(payload.encryptedContentKey),
      contentNonce: toBase64(payload.contentNonce),
      blobUpdatedAt: blobTsMs,
    };
    if (input.fileExtension !== undefined) {
      updates.fileExtension =
        input.type === "file" ? input.fileExtension : null;
    } else if (input.type === "text") {
      updates.fileExtension = null;
    }
  }
  try {
    db.update(secrets).set(updates).where(eq(secrets.id, input.id)).run();
  } catch (dbErr) {
    if (hasNewBlob) rollbackBlobTemp(input.id);
    throw dbErr;
  }
  if (hasNewBlob) commitBlobTemp(input.id);
}
export function deleteLocalSecret(id: string): void {
  const db = getDb();
  db.delete(secrets).where(eq(secrets.id, id)).run();
  try {
    deleteBlob(id);
  } catch {}
}
