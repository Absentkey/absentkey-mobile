import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context';

/**
 * Hook that encapsulates the create-secret navigation logic.
 * Validates key creation and recovery before navigating.
 * Subscription is checked by the create screen itself on mount.
 */
export function useCreateSecret() {
  const router = useRouter();
  const { user, needsKeyCreation, needsRecovery } = useAuth();

  const handleCreatePress = useCallback(() => {
    if (!user?.id) return;

    if (needsKeyCreation) {
      router.push('/(app)/secrets/create-key');
      return;
    }

    if (needsRecovery) {
      router.push('/(app)/secrets/recover');
      return;
    }

    router.push('/(app)/secrets/create');
  }, [user?.id, needsKeyCreation, needsRecovery, router]);

  return { handleCreatePress };
}
