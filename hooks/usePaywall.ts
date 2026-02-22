import { useCallback } from 'react';
import { useRouter, type Href } from 'expo-router';
import { useSubscription } from '../context/subscription-context';

/**
 * Hook to check subscription and redirect to paywall if needed.
 * Use this before paywalled actions.
 */
export function usePaywall() {
  const router = useRouter();
  const { status } = useSubscription();

  // Consistent access logic: trial, active, or grace_period have access
  const hasAccess = status === 'trial' || status === 'active' || status === 'grace_period';

  const checkAccess = useCallback((): boolean => {
    const canAccess = status === 'trial' || status === 'active' || status === 'grace_period';

    if (!canAccess) {
      router.push('/paywall' as Href);
      return false;
    }

    return true;
  }, [status, router]);

  return {
    hasAccess,
    checkAccess,
  };
}
