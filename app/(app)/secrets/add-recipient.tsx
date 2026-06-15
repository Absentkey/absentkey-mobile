import {
  Wizard,
  type WizardStepDescriptor,
} from "@/components/onboarding/Wizard";
import { WizardChromeButton } from "@/components/onboarding/WizardChromeButton";
import { BrandMark } from "@/components/ui/BrandMark";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { SteppedProgressLoader } from "@/components/ui/SteppedProgressLoader";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { usePaywallGuard } from "@/hooks/usePaywallGuard";
import { syncUploadSecret } from "@/hooks/useSyncSecret";
import { getContacts } from "@/lib/api/contacts";
import { addRecipient } from "@/lib/api/recipients";
import { getSecret } from "@/lib/api/secrets";
import { getUserPublicKey } from "@/lib/api/users";
import {
  encryptEscrowKey,
  fromBase64,
  initCrypto,
  toBase64,
  unsealContentKey,
} from "@/lib/crypto";
import { getDb } from "@/lib/db/client";
import { secrets as secretsTable } from "@/lib/db/schema";
import { setFlashMessage } from "@/lib/flash-message";
import { getPrivateKey, getPublicKey } from "@/lib/secure-store";
import { validate } from "@/lib/validation";
import { eq } from "drizzle-orm";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AddRecipientEmailStep } from "./_steps/AddRecipientEmailStep";
import { AddRecipientTimeoutStep } from "./_steps/AddRecipientTimeoutStep";
export default function AddRecipientScreen() {
  const { t } = useTranslation();
  const { user, privateKeyHash } = useAuth();
  const { secretId } = useLocalSearchParams<{
    secretId: string;
  }>();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [timeoutDays, setTimeoutDays] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [contacts, setContacts] = useState<string[]>([]);
  const [progressStep, setProgressStep] = useState<number | null>(null);
  const posthog = usePostHog();
  const captureError = useCaptureError("add_recipient");
  const { showContent } = usePaywallGuard();
  useEffect(() => {
    let cancelled = false;
    getContacts()
      .then((result) => {
        if (!cancelled && Array.isArray(result?.contacts)) {
          setContacts(result.contacts);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  async function handleAddRecipient() {
    if (!email.trim() || !validate.email(email.trim())) {
      setError(t("recipients.invalidEmail"));
      return;
    }
    if (!secretId || !user?.id) {
      setError(t("common.error"));
      return;
    }
    setError(null);
    const db = getDb();
    const localRows = db
      .select()
      .from(secretsTable)
      .where(eq(secretsTable.id, secretId))
      .all();
    const needsSync = localRows[0]?.source === "local";
    setProgressStep(needsSync ? 0 : 1);
    try {
      if (needsSync) {
        const synced = await syncUploadSecret(secretId);
        if (!synced) {
          setProgressStep(null);
          setError(t("toast.syncFailed"));
          return;
        }
        setProgressStep(1);
      }
      await initCrypto();
      const recipientKeyResult = await getUserPublicKey(
        email.trim().toLowerCase(),
      );
      let encryptedEscrowKey: string | undefined;
      if (recipientKeyResult?.publicKey) {
        const secret = await getSecret(secretId, privateKeyHash || "");
        if (secret.isLocked) {
          throw new Error(t("secrets.lockedError"));
        }
        const privateKeyBase64 = await getPrivateKey(user.id);
        const publicKeyBase64 = await getPublicKey(user.id);
        if (!privateKeyBase64 || !publicKeyBase64) {
          throw new Error(t("errors.keysNotFound"));
        }
        const privateKey = fromBase64(privateKeyBase64);
        const publicKey = fromBase64(publicKeyBase64);
        const sealedContentKey = fromBase64(secret.encryptedContentKey);
        const contentKey = unsealContentKey(
          sealedContentKey,
          publicKey,
          privateKey,
        );
        const recipientPublicKey = fromBase64(recipientKeyResult.publicKey);
        const escrowKey = encryptEscrowKey(
          contentKey,
          recipientPublicKey,
          privateKey,
        );
        encryptedEscrowKey = toBase64(escrowKey);
        contentKey.fill(0);
        privateKey.fill(0);
      }
      const result = await addRecipient(secretId, {
        email: email.trim().toLowerCase(),
        timeoutDays,
        encryptedEscrowKey,
      });
      posthog.capture("recipient_added", {
        status: result.status,
      });
      if (result.status === "ready") {
        setFlashMessage("success", t("recipients.addedReady"));
      } else if (result.status === "recipient_pending_accept") {
        setFlashMessage("success", t("recipients.addedRecipientPendingAccept"));
      } else if (result.status === "recipient_pending_key") {
        setFlashMessage("success", t("recipients.addedRecipientPendingKey"));
      } else if (result.status === "recipient_invited") {
        setFlashMessage("success", t("recipients.addedRecipientInvited"));
      }
      setProgressStep(2);
    } catch (err) {
      console.warn("[AddRecipient]", err);
      setProgressStep(null);
      captureError(err, setError);
    }
  }
  if (!showContent) return <FullScreenLoader />;
  if (progressStep !== null) {
    return (
      <SteppedProgressLoader
        steps={[
          t("secrets.progressSyncing"),
          t("secrets.progressAddingRecipient"),
        ]}
        activeStep={progressStep}
        onAllDone={() => {
          setProgressStep(null);
          router.back();
        }}
      />
    );
  }
  const wizardSteps: WizardStepDescriptor[] = [
    {
      id: "email",
      render: () => (
        <AddRecipientEmailStep
          email={email}
          setEmail={(text) => {
            setEmail(text);
            setError(null);
          }}
          onContinue={() => setStep(2)}
          contacts={contacts}
        />
      ),
    },
    {
      id: "timeout",
      render: () => (
        <AddRecipientTimeoutStep
          timeoutDays={timeoutDays}
          setTimeoutDays={setTimeoutDays}
          onSubmit={handleAddRecipient}
          error={error}
        />
      ),
    },
  ];
  return (
    <Wizard
      steps={wizardSteps}
      currentIndex={step - 1}
      totalForProgress={2}
      onAdvance={(next) => setStep((next + 1) as 1 | 2)}
      onBack={(prev) => setStep((prev + 1) as 1 | 2)}
      onExit={() => router.back()}
      renderChrome={({ currentIndex, onBack, onExit }) => ({
        leftSlot:
          currentIndex === 0 ? (
            <BrandMark />
          ) : (
            <WizardChromeButton
              icon="chevron-back"
              accessibilityLabel={t("common.back")}
              onPress={onBack}
              testID="back-add-recipient"
            />
          ),
        rightSlot: (
          <WizardChromeButton
            icon="close"
            accessibilityLabel={t("common.close")}
            onPress={onExit}
            testID="close-add-recipient"
          />
        ),
      })}
    />
  );
}
