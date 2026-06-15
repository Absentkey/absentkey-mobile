import { ConfirmationModal } from "@/components/ConfirmationModal";
import { RecoverySuccessModal } from "@/components/RecoverySuccessModal";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { setKeyPair } from "@/lib/api/secrets";
import { deriveKeyPair, hashPrivateKey, toBase64 } from "@/lib/crypto";
import { mergeLocalSecretsIntoAccount } from "@/lib/merge-local-secrets";
import {
  setKeyPairSetupComplete,
  storePrivateKey,
  storePrivateKeyHash,
  storePublicKey,
} from "@/lib/secure-store";
import { validateMnemonic } from "bip39";
import { router, useNavigation } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
import { usePostHog } from "posthog-react-native";
export default function RecoverKeyScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const posthog = usePostHog();
  const captureError = useCaptureError("key_recovery");
  const { user, refreshUser, refreshKeyStatus, setNeedsKeyConflict } =
    useAuth();
  const [words, setWords] = useState<string[]>(Array(12).fill(""));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  if (isSaving) return <FullScreenLoader label={t("secrets.encrypting")} />;
  const allFilled = words.every((w) => w.length > 0);
  async function handleRecover() {
    setError(null);
    const mnemonic = words.join(" ").trim();
    if (!validateMnemonic(mnemonic)) {
      setError(t("recovery.invalidMnemonic"));
      return;
    }
    setIsSaving(true);
    try {
      if (!user?.id) throw new Error(t("recovery.notAuthenticated"));
      const { publicKey, privateKey } = deriveKeyPair(mnemonic);
      const publicKeyBase64 = toBase64(publicKey);
      const privateKeyBase64 = toBase64(privateKey);
      const privateKeyHash = await hashPrivateKey(privateKey);
      privateKey.fill(0);
      await storePrivateKey(user.id, privateKeyBase64);
      await storePublicKey(user.id, publicKeyBase64);
      await storePrivateKeyHash(user.id, privateKeyHash);
      await setKeyPairSetupComplete(user.id);
      await setKeyPair({
        publicKey: publicKeyBase64,
        privateKeyHash,
      });
      const { merged, failed } = await mergeLocalSecretsIntoAccount(user.id);
      if (merged > 0)
        posthog.capture("local_vault_merged_on_import", {
          count: merged,
        });
      if (failed > 0)
        posthog.capture("local_vault_merge_partial_failure", {
          count: failed,
        });
      setNeedsKeyConflict(false);
      await refreshUser();
      await refreshKeyStatus();
      setWords(Array(12).fill(""));
      posthog.capture("key_recovered");
      setIsSaving(false);
      setShowSuccess(true);
    } catch (err) {
      captureError(err, (m) => setError(m as string));
      setIsSaving(false);
    }
  }
  const grid: WizardStepDescriptor = {
    id: "grid",
    render: () => (
      <WizardStep
        question={t("onboarding.recoverGridQuestion")}
        subtitle={t("onboarding.recoverGridSubtitle")}
        ctaLabel={t("onboarding.recoverGridCta")}
        ctaDisabled={!allFilled}
        onCtaPress={handleRecover}
      >
        <View
          className="bg-white rounded-xl p-4"
          style={{
            marginTop: 8,
          }}
        >
          <View className="flex-row flex-wrap">
            {words.map((word, index) => (
              <View key={index} className="w-1/3 p-1">
                <View className="bg-primary/5 rounded-lg p-2">
                  <Text className="text-primary text-xs font-semibold mb-1">
                    {index + 1}
                  </Text>
                  <TextInput
                    testID={`recovery-word-${index}`}
                    className="text-text font-semibold h-6 p-0"
                    value={word}
                    onChangeText={(text) => {
                      const lower = text.toLowerCase();
                      const next = [...words];
                      if (/\s/.test(lower)) {
                        const parts = lower.trim().split(/\s+/);
                        for (
                          let i = 0;
                          i < parts.length && index + i < 12;
                          i++
                        ) {
                          next[index + i] = parts[i];
                        }
                      } else {
                        next[index] = lower.trim();
                      }
                      setWords(next);
                    }}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                  />
                </View>
              </View>
            ))}
          </View>
        </View>
        {error && (
          <Text
            style={{
              color: COLORS.destructive,
              marginTop: 16,
            }}
          >
            {error}
          </Text>
        )}
        <Pressable
          onPress={() => setShowNewKeyModal(true)}
          style={{
            marginTop: 24,
          }}
        >
          <Text
            style={{
              fontSize: 13,
              textAlign: "center",
            }}
          >
            <Text
              style={{
                color: COLORS.textSecondary,
                fontWeight: "500",
              }}
            >
              {t("onboarding.recoverGridForgotPrompt")}
            </Text>{" "}
            <Text
              style={{
                color: COLORS.primary,
                fontWeight: "700",
              }}
            >
              {t("onboarding.recoverGridForgotAction")}
            </Text>
          </Text>
        </Pressable>
      </WizardStep>
    ),
  };
  return (
    <>
      <Wizard
        steps={[grid]}
        currentIndex={0}
        onAdvance={() => {}}
        onBack={() => {}}
        onExit={() =>
          navigation.reset({
            index: 0,
            routes: [
              {
                name: "index" as never,
              },
            ],
          })
        }
      />
      <RecoverySuccessModal
        visible={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          if (router.canDismiss()) router.dismissAll();
          router.replace("/(app)/secrets");
        }}
      />
      <ConfirmationModal
        visible={showNewKeyModal}
        onClose={() => setShowNewKeyModal(false)}
        onConfirm={() => {
          setShowNewKeyModal(false);
          setNeedsKeyConflict(false);
          router.replace("/(app)/secrets/create-key");
        }}
        title={t("recovery.newKeyModalTitle")}
        message={t("recovery.newKeyModalMessage")}
        confirmText={t("recovery.newKeyModalConfirm")}
        icon="warning"
        iconColor={COLORS.warning}
        testID="new-key-warning-modal"
      />
    </>
  );
}
