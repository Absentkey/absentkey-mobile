import { RegisterWizard } from "@/components/onboarding/RegisterWizard";
import { useAuth } from "@/context";
import { Redirect, useLocalSearchParams } from "expo-router";
export default function RegisterScreen() {
  const { entry } = useLocalSearchParams<{
    entry?: string;
  }>();
  const { hasSession, isAuthenticated, pendingVerificationEmail } = useAuth();
  if (hasSession && !isAuthenticated) {
    return <Redirect href="/(auth)/welcome-back" />;
  }
  const entryPoint = entry === "paywall" ? "paywall" : "final_page";
  return (
    <RegisterWizard
      entryPoint={entryPoint}
      resumeEmail={pendingVerificationEmail}
    />
  );
}
