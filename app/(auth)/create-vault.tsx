import { MnemonicCreateStep } from "@/components/onboarding/MnemonicCreateStep";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { useCaptureError } from "@/hooks/useCaptureError";
import { deriveAndStoreLocalKey } from "@/lib/save-keypair";
import * as bip39 from "bip39";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
export default function CreateVaultScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const captureError = useCaptureError("create_vault");
  const [mnemonic] = useState(() => bip39.generateMnemonic(128));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const words = mnemonic.split(" ");
  if (isSaving) return <FullScreenLoader label={t("secrets.encrypting")} />;
  async function handleSaveKey() {
    setError(null);
    setIsSaving(true);
    try {
      await deriveAndStoreLocalKey(mnemonic);
      posthog.capture("key_created");
      posthog.capture("local_vault_created");
      setIsSaving(false);
      router.replace("/(auth)/vault-ready");
    } catch (err) {
      captureError(err, (m) => setError(m as string));
      setIsSaving(false);
    }
  }
  const wordsStep: WizardStepDescriptor = {
    id: "words",
    blocksBack: true,
    blocksForward: true,
    render: () => (
      <MnemonicCreateStep
        words={words}
        ctaLoading={isSaving}
        error={error}
        onCtaPress={handleSaveKey}
      />
    ),
  };
  return (
    <Wizard
      steps={[wordsStep]}
      currentIndex={0}
      onAdvance={() => {}}
      onBack={() => {}}
      onExit={() => {}}
    />
  );
}
