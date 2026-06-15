import { MnemonicCreateStep } from "@/components/onboarding/MnemonicCreateStep";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { LOCAL_VAULT_ID } from "@/lib/key-identity";
import {
  bindLocalKeyToAccount,
  saveKeyPairFromMnemonic,
} from "@/lib/save-keypair";
import { getPrivateKey } from "@/lib/secure-store";
import * as bip39 from "bip39";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
export default function CreateKeyScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const captureError = useCaptureError("create_key");
  const {
    user,
    refreshUser,
    refreshKeyStatus,
    queueBiometricNudge,
    setNeedsKeyConflict,
  } = useAuth();
  const { onboarding } = useLocalSearchParams<{
    onboarding?: string;
  }>();
  const isOnboarding = onboarding === "1";
  const [mnemonic, setMnemonic] = useState(() => bip39.generateMnemonic(128));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      const localKey = await getPrivateKey(LOCAL_VAULT_ID);
      if (!localKey || !user?.id) return;
      setIsSaving(true);
      try {
        await bindLocalKeyToAccount(user.id);
        setNeedsKeyConflict(false);
        await refreshUser();
        await refreshKeyStatus();
      } catch {}
      router.replace("/(app)/secrets");
    })();
  }, []);
  const words = mnemonic.split(" ");
  if (isSaving) return <FullScreenLoader label={t("secrets.encrypting")} />;
  async function handleSaveKey() {
    setError(null);
    setIsSaving(true);
    try {
      if (!user?.id) throw new Error(t("recovery.notAuthenticated"));
      await saveKeyPairFromMnemonic(user.id, mnemonic);
      await refreshUser();
      setMnemonic("");
      posthog.capture("key_created");
      setIsSaving(false);
      router.replace("/(app)/secrets");
      queueBiometricNudge();
    } catch (err) {
      captureError(err, (m) => setError(m as string));
      setIsSaving(false);
    }
  }
  const wordsStep: WizardStepDescriptor = {
    id: "words",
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
      currentIndex={isOnboarding ? 1 : 0}
      onAdvance={() => {}}
      onBack={() => {}}
      onExit={() => {}}
      totalForProgress={isOnboarding ? 2 : undefined}
    />
  );
}
