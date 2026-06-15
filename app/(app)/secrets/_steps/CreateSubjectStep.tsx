import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { WizardStepBlockCTA } from "@/components/onboarding/WizardStepBlockCTA";
import { useTranslation } from "react-i18next";
export type CreateSubjectStepProps = {
  subject: string;
  onChangeSubject: (v: string) => void;
  onContinue: () => void;
  onSkip: () => void;
};
export function CreateSubjectStep({
  subject,
  onChangeSubject,
  onContinue,
  onSkip,
}: CreateSubjectStepProps) {
  const { t } = useTranslation();
  return (
    <WizardStepBlockCTA
      question={t("secrets.createSubjectTitle")}
      subtitle={t("secrets.createSubjectSubtitle")}
      ctaLabel={t("common.continue")}
      ctaDisabled={!subject.trim()}
      onCtaPress={onContinue}
      secondaryAction={{
        label: t("secrets.createSubjectSkip"),
        onPress: onSkip,
        testID: "skip-button",
      }}
    >
      <ConversationalInput
        testID="subject-input"
        value={subject}
        onChangeText={onChangeSubject}
        placeholder={t("secrets.subjectPlaceholder")}
        maxLength={100}
        autoFocus
      />
    </WizardStepBlockCTA>
  );
}
