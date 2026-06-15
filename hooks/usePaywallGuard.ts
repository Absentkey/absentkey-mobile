import { router } from "expo-router";
import { useEffect } from "react";
import { usePaywall } from "./usePaywall";
export function usePaywallGuard() {
  const { hasAccess } = usePaywall();
  useEffect(() => {
    if (!hasAccess) {
      router.replace("/(app)/paywall");
    }
  }, [hasAccess]);
  return {
    showContent: hasAccess,
  };
}
