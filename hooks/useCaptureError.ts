import i18n from "@/i18n";
import { ApiError, PaywallError } from "@/lib/error-utils";
import { usePathname } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useCallback } from "react";
type SetError = (message: string) => void;
export function useCaptureError(prefix: string) {
  const posthog = usePostHog();
  const screen = usePathname();
  return useCallback(
    (err: unknown, setError: SetError) => {
      const isApi = err instanceof ApiError;
      const isPaywall = err instanceof PaywallError;
      const isError = err instanceof Error;
      const errorCode = isApi
        ? err.code
        : isPaywall
          ? "PAYWALL"
          : isError
            ? err.name
            : "UNKNOWN";
      const rawMessage = isError ? err.message : String(err);
      let source: "api" | "crypto" | "client" = "client";
      if (isApi || isPaywall) {
        source = "api";
      } else if (
        rawMessage.match(/decrypt|seal|box|encrypt|keypair|mnemonic/i)
      ) {
        source = "crypto";
      }
      const stack =
        !isApi && isError && err.stack
          ? err.stack.split("\n").slice(0, 4).join("\n")
          : undefined;
      posthog.capture(`${prefix}_error`, {
        error_code: errorCode,
        error_message: rawMessage,
        source,
        screen,
        ...(stack && {
          stack,
        }),
      });
      if (isApi) {
        setError(rawMessage);
      } else {
        setError(i18n.t("common.error"));
      }
    },
    [posthog, prefix, screen],
  );
}
