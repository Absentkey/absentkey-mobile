import { LoginWizard } from "@/components/onboarding/LoginWizard";
import { useAuth } from "@/context";
import { Redirect, useLocalSearchParams } from "expo-router";
export default function LoginScreen() {
  const { hasSession, isAuthenticated, pendingLoginEmail } = useAuth();
  const { email, verified } = useLocalSearchParams<{
    email?: string;
    verified?: string;
  }>();
  if (hasSession && !isAuthenticated) {
    return <Redirect href="/(auth)/welcome-back" />;
  }
  return (
    <LoginWizard
      initialEmail={email}
      resumeEmail={pendingLoginEmail}
      verifiedAccount={verified === "1"}
    />
  );
}
