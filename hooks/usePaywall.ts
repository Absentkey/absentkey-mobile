import { useSubscription } from '../context/subscription-context';

/**
 * Hook to check subscription access status.
 * Returns hasAccess — whether the user has an active subscription.
 * Backend enforces subscription on submit; this is a UX convenience.
 */
export function usePaywall() {
  const { status } = useSubscription();

  const hasAccess = status === 'trial' || status === 'active' || status === 'grace_period';

  return { hasAccess };
}
