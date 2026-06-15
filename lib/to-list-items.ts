import type { Secret } from "@/lib/db/schema";
import type { SecretListItem } from "@/types/secret-list-item";
export function toListItem(s: Secret): SecretListItem {
  const isServer = s.source === "server";
  const isOwner = s.isOwner === 1;
  const isLocked = s.isLocked === 1;
  const needsDownload = isServer && !isLocked && s.encryptedContentKey === "";
  return {
    id: s.id,
    title: s.title,
    type: s.type as "text" | "file",
    fileExtension: s.fileExtension,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    isOwner,
    ownerEmail: s.ownerEmail,
    ownerName: s.ownerName,
    isLocked,
    needsDownload,
    badge: isServer ? (isOwner ? "synced" : "received") : "local",
    source: isServer ? "server" : "local",
  };
}
export function toListItems(secrets: Secret[]): SecretListItem[] {
  return secrets.map(toListItem);
}
