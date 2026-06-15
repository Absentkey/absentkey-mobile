import type { PostHog } from "posthog-react-native";
let instance: PostHog | null = null;
export function setPostHogInstance(ph: PostHog): void {
  instance = ph;
}
export function getPostHog(): PostHog | null {
  return instance;
}
