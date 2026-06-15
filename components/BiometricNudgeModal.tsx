import { COLORS } from "@/constants/theme-colors";
import type { DeviceSecurityLevel } from "@/lib/biometric";
import { useTranslation } from "react-i18next";
import { ConfirmationModal } from "./ConfirmationModal";
interface Props {
  visible: boolean;
  deviceSecurityLevel: DeviceSecurityLevel;
  onConfirm: () => void;
  onSkip: () => void;
  testID?: string;
}
export function BiometricNudgeModal({
  visible,
  deviceSecurityLevel,
  onConfirm,
  onSkip,
  testID,
}: Props) {
  const { t } = useTranslation();
  const isBiometric = deviceSecurityLevel === "biometric";
  return (
    <ConfirmationModal
      visible={visible}
      onClose={onSkip}
      onConfirm={onConfirm}
      title={
        isBiometric
          ? t("welcomeBack.enableBiometricTitle")
          : t("welcomeBack.enableDeviceCredentialTitle")
      }
      message={
        isBiometric
          ? t("welcomeBack.enableBiometricMessage")
          : t("welcomeBack.enableDeviceCredentialMessage")
      }
      confirmText={t("welcomeBack.enableBiometricConfirm")}
      cancelText={t("welcomeBack.enableBiometricSkip")}
      icon={isBiometric ? "finger-print" : "keypad-outline"}
      iconColor={COLORS.illustration.info}
      testID={testID}
    />
  );
}
