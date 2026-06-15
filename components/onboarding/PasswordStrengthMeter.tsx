import { COLORS } from "@/constants/theme-colors";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
const RULES = [
  {
    id: "len",
    i18nKey: "passwordRules.length" as const,
    test: (p: string) => p.length >= 8,
  },
  {
    id: "lower",
    i18nKey: "passwordRules.lowercase" as const,
    test: (p: string) => /[a-z]/.test(p),
  },
  {
    id: "upper",
    i18nKey: "passwordRules.uppercase" as const,
    test: (p: string) => /[A-Z]/.test(p),
  },
  {
    id: "digit",
    i18nKey: "passwordRules.number" as const,
    test: (p: string) => /[0-9]/.test(p),
  },
  {
    id: "symbol",
    i18nKey: "passwordRules.symbol" as const,
    test: (p: string) => /[^A-Za-z0-9]/.test(p),
  },
];
export type PasswordStrengthMeterProps = {
  password: string;
};
export function PasswordStrengthMeter({
  password,
}: PasswordStrengthMeterProps) {
  const { t } = useTranslation();
  const metCount = RULES.filter((r) => r.test(password)).length;
  const percent = password.length === 0 ? 0 : (metCount / RULES.length) * 100;
  const color =
    metCount <= 2
      ? COLORS.destructive
      : metCount <= 3
        ? COLORS.warning
        : COLORS.success;
  const nextUnmet = RULES.find((r) => !r.test(password));
  return (
    <View>
      <View
        style={{
          height: 2,
          backgroundColor: COLORS.border,
          borderRadius: 1,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${percent}%`,
            height: "100%",
            backgroundColor: color,
          }}
        />
      </View>
      {nextUnmet && (
        <Text
          style={{
            marginTop: 14,
            fontSize: 14,
            color: COLORS.textSecondary,
          }}
        >
          {t(nextUnmet.i18nKey)}
        </Text>
      )}
    </View>
  );
}
