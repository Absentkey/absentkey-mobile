import { COLORS } from "@/constants/theme-colors";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { MnemonicWordsGrid } from "./MnemonicWordsGrid";
import { WizardStep } from "./WizardStep";
export type MnemonicCreateStepProps = {
  words: string[];
  ctaLoading: boolean;
  error: string | null;
  onCtaPress: () => void;
};
export function MnemonicCreateStep({
  words,
  ctaLoading,
  error,
  onCtaPress,
}: MnemonicCreateStepProps) {
  const { t } = useTranslation();
  return (
    <WizardStep
      question={t("onboarding.mnemonicWordsQuestion")}
      subtitle={t("onboarding.mnemonicIntroSubtitle")}
      ctaLabel={t("onboarding.mnemonicWordsCta")}
      ctaLoading={ctaLoading}
      onCtaPress={onCtaPress}
    >
      <MnemonicWordsGrid words={words} />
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
    </WizardStep>
  );
}
