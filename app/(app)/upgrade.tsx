import { RegisterWizard } from "@/components/onboarding/RegisterWizard";
import { useAuth } from "@/context";
import { useLocalSearchParams } from "expo-router";
export default function UpgradeScreen() {
  const { pendingVerificationEmail } = useAuth();
  const { entry } = useLocalSearchParams<{
    entry?: string;
  }>();
  const entryPoint = entry === "final_page" ? "final_page" : "paywall";
  return (
    <RegisterWizard
      entryPoint={entryPoint}
      resumeEmail={pendingVerificationEmail}
    />
  );
}
