import { useCallback } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "@/context";
import { getActiveKeyId } from "@/lib/key-identity";
export function useCreateSecret() {
  const router = useRouter();
  const { user, needsKeyCreation, needsRecovery } = useAuth();
  const handleCreatePress = useCallback(() => {
    if (!getActiveKeyId(user)) return;
    if (needsKeyCreation) {
      router.push("/(app)/secrets/create-key");
      return;
    }
    if (needsRecovery) {
      router.push("/(app)/secrets/recover");
      return;
    }
    router.push("/(app)/secrets/create");
  }, [user, needsKeyCreation, needsRecovery, router]);
  return {
    handleCreatePress,
  };
}
