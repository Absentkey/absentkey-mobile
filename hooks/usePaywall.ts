import { useAuth } from "../context/auth-context";
import { useSubscription } from "../context/subscription-context";
export function usePaywall() {
  const { status } = useSubscription();
  const { user } = useAuth();
  const hasAccess =
    !!user &&
    (status === "trial" || status === "active" || status === "grace_period");
  return {
    hasAccess,
  };
}
