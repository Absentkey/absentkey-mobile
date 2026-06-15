import { TrustLine } from "@/components/onboarding/TrustLine";
import { WizardStepBlockCTA } from "@/components/onboarding/WizardStepBlockCTA";
import { SyncToggle } from "@/components/secrets/SyncToggle";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
export type CreateContentStepProps = {
  error: string | null;
  onSave: () => void;
  saveDisabled: boolean;
  syncEnabled: boolean;
  onSyncToggle: (value: boolean) => void;
  body: ReactNode;
};
export function CreateContentStep({
  error,
  onSave,
  saveDisabled,
  syncEnabled,
  onSyncToggle,
  body,
}: CreateContentStepProps) {
  const { t } = useTranslation();
  return (
    <WizardStepBlockCTA
      question={t("secrets.createContentTitle")}
      belowSubtitle={
        <TrustLine
          icon="shield-checkmark-outline"
          text={t("secrets.endToEndEncrypted")}
          tone="success"
        />
      }
      ctaLabel={t("secrets.save")}
      ctaDisabled={saveDisabled}
      onCtaPress={onSave}
      aboveCta={
        <SyncToggle
          enabled={syncEnabled}
          onToggle={onSyncToggle}
          variant="row"
        />
      }
    >
      <ErrorBanner error={error} />
      {body}
    </WizardStepBlockCTA>
  );
}
