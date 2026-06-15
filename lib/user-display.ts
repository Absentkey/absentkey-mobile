import { COLORS } from "@/constants/theme-colors";
import {
  getInitials,
  getShortName,
  type ShortNameInput,
} from "@absentkey/shared/display-name";
export type UserDisplayInput = ShortNameInput;
export { getInitials, getShortName };
const AVATAR_PALETTE = COLORS.avatar;
function fnv1a(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}
export function getAvatarColorForEmail(email: string | null | undefined): {
  bg: string;
  color: string;
} {
  if (!email) return AVATAR_PALETTE[10]!;
  const key = email.trim().toLowerCase();
  if (!key) return AVATAR_PALETTE[10]!;
  const idx = fnv1a(key) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[idx]!;
}
