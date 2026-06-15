export const LOCAL_VAULT_ID = "local";
export function getActiveKeyId(
  user?: {
    id: string;
  } | null,
): string {
  return user?.id ?? LOCAL_VAULT_ID;
}
