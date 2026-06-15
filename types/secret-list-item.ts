export type SecretBadge = "local" | "synced" | "shared" | "received";
export interface SecretListItem {
  id: string;
  title: string | null;
  type: "text" | "file" | null;
  fileExtension: string | null;
  createdAt: string;
  updatedAt: string | null;
  isOwner: boolean;
  ownerEmail: string | null;
  ownerName: string | null;
  isLocked: boolean;
  needsDownload: boolean;
  badge: SecretBadge;
  source: "local" | "server";
}
