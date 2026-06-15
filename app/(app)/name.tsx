import { ConfirmationModal } from "@/components/ConfirmationModal";
import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { WizardStep } from "@/components/onboarding/WizardStep";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { pickNameHelper } from "@/lib/name-helper";
import { routePostAuth } from "@/lib/post-auth-routing";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
export default function NamePromptScreen() {
  const { t } = useTranslation();
  const { setName, needsKeyCreation, needsRecovery, signOut } = useAuth();
  const captureError = useCaptureError("name_prompt");
  const { onboarding } = useLocalSearchParams<{
    onboarding?: string;
  }>();
  const isOnboarding = onboarding === "1";
  const [name, setLocalName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const trimmed = name.trim();
  const valid = trimmed.length >= 1 && trimmed.length <= 50;
  const helperState = pickNameHelper(name);
  const helper =
    helperState === "empty"
      ? t("onboarding.nameHelper")
      : helperState === "single"
        ? t("onboarding.nameNudgeAddLast")
        : undefined;
  async function handleSave() {
    setError("");
    setIsLoading(true);
    try {
      await setName(trimmed);
      const target = routePostAuth({
        needsKeyCreation,
        needsRecovery,
        needsName: false,
      });
      if (target) {
        const href =
          isOnboarding && needsKeyCreation
            ? (`${target}?onboarding=1` as typeof target)
            : target;
        router.replace(href);
      }
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsLoading(false);
    }
  }
  const nameStep: WizardStepDescriptor = {
    id: "name",
    render: () => (
      <WizardStep
        question={t("onboarding.nameQuestion")}
        subtitle={t("onboarding.nameSubtitle")}
        ctaLabel={t("onboarding.ctaSave")}
        ctaDisabled={!valid}
        ctaLoading={isLoading}
        onCtaPress={handleSave}
      >
        <ErrorBanner error={error} />
        <ConversationalInput
          testID="name-input"
          value={name}
          onChangeText={setLocalName}
          placeholder={t("onboarding.namePlaceholder")}
          maxLength={50}
          autoFocus
          helper={helper}
        />
      </WizardStep>
    ),
  };
  return (
    <>
      <Wizard
        steps={[nameStep]}
        currentIndex={0}
        onAdvance={() => {}}
        onBack={() => {}}
        onExit={() => {
          setShowSignOutConfirm(true);
        }}
        totalForProgress={isOnboarding ? 2 : undefined}
      />
      <ConfirmationModal
        visible={showSignOutConfirm}
        onClose={() => setShowSignOutConfirm(false)}
        onConfirm={() => {
          setShowSignOutConfirm(false);
          signOut();
        }}
        title={t("settings.accountSection.signOutTitle")}
        message={t("settings.accountSection.signOutWarning")}
        confirmText={t("settings.accountSection.signOut")}
        cancelText={t("common.cancel")}
        icon="log-out-outline"
        iconColor={COLORS.warning}
        testID="name-prompt-signout-confirm"
      />
    </>
  );
}
