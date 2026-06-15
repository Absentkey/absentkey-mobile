import type { Href } from "expo-router";
import { isShareIntentActive } from "./share-intent-store";
export type PostAuthRouteInput = {
  needsKeyConflict?: boolean;
  needsKeyCreation: boolean;
  needsRecovery: boolean;
  needsName: boolean;
  respectShareIntent?: boolean;
};
export function routePostAuth({
  needsKeyConflict = false,
  needsKeyCreation,
  needsRecovery,
  needsName,
  respectShareIntent = false,
}: PostAuthRouteInput): Href | null {
  if (respectShareIntent && isShareIntentActive()) return null;
  if (needsKeyConflict) return "/(app)/key-conflict" as Href;
  if (needsName) return "/(app)/name";
  if (needsKeyCreation) return "/(app)/secrets/create-key";
  if (needsRecovery) return "/(app)/secrets/recover";
  return "/(app)/secrets";
}
