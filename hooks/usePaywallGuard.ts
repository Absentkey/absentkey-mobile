import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { usePaywall } from './usePaywall';

/**
 * One-shot paywall guard for paywalled screens.
 *
 * Checks subscription access on mount. If the user lacks access, redirects
 * to the paywall. After the initial check, subsequent status changes don't
 * re-trigger the redirect — the server-side check (HTTP 403) handles
 * enforcement on actual operations.
 *
 * Returns `showContent` — true once the check has passed.
 */
export function usePaywallGuard() {
  const { hasAccess } = usePaywall();
  const paywallResolved = useRef(false);

  useEffect(() => {
    if (paywallResolved.current) return;
    paywallResolved.current = true;
    if (!hasAccess) {
      router.replace('/(app)/paywall');
    }
  }, [hasAccess]);

  return { showContent: hasAccess || paywallResolved.current };
}
