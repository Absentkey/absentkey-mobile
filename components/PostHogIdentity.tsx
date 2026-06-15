import { useAuth } from "@/context";
import { getPostHog, setPostHogInstance } from "@/lib/posthog";
import { usePathname } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useRef } from "react";
declare const ErrorUtils: {
  getGlobalHandler(): (error: Error, isFatal?: boolean) => void;
  setGlobalHandler(handler: (error: Error, isFatal?: boolean) => void): void;
};
export function PostHogIdentity() {
  const { user, isAuthenticated } = useAuth();
  const posthog = usePostHog();
  const pathname = usePathname();
  const prevUserIdRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    setPostHogInstance(posthog);
  }, [posthog]);
  useEffect(() => {
    const userId = user?.id;
    if (isAuthenticated && userId) {
      posthog.identify(userId);
    } else if (!userId && prevUserIdRef.current) {
      posthog.reset();
    }
    prevUserIdRef.current = userId;
  }, [isAuthenticated, user?.id, posthog]);
  useEffect(() => {
    posthog.screen(pathname);
  }, [pathname, posthog]);
  useEffect(() => {
    const defaultHandler = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      getPostHog()?.capture("unhandled_error", {
        error_message: error?.message ?? String(error),
        is_fatal: isFatal ?? false,
        stack: error?.stack?.slice(0, 500) ?? null,
      });
      defaultHandler(error, isFatal);
    });
    return () => {
      ErrorUtils.setGlobalHandler(defaultHandler);
    };
  }, []);
  return null;
}
