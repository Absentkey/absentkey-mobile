import { WizardStepBlockCTA } from "@/components/onboarding/WizardStepBlockCTA";
import { COLORS } from "@/constants/theme-colors";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, View } from "react-native";
const TIMEOUT_BADGES: {
  days: number;
  labelKey: string;
}[] = [
  {
    days: 0,
    labelKey: "recipients.timeoutBadgeRightAway",
  },
  {
    days: 7,
    labelKey: "recipients.timeoutBadgeWeek",
  },
  {
    days: 30,
    labelKey: "recipients.timeoutBadgeMonth",
  },
  {
    days: 365,
    labelKey: "recipients.timeoutBadgeYear",
  },
];
export type AddRecipientTimeoutStepProps = {
  timeoutDays: number;
  setTimeoutDays: (v: number) => void;
  onSubmit: () => void;
  error: string | null;
};
export function AddRecipientTimeoutStep({
  timeoutDays,
  setTimeoutDays,
  onSubmit,
  error,
}: AddRecipientTimeoutStepProps) {
  const { t } = useTranslation();
  return (
    <WizardStepBlockCTA
      question={t("recipients.step2Title")}
      subtitle={t("recipients.step2Subtitle")}
      ctaLabel={t("recipients.addButton")}
      onCtaPress={onSubmit}
    >
      {error && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            backgroundColor: `${COLORS.destructive}15`,
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 10,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: COLORS.destructive,
              fontSize: 14,
            }}
          >
            {error}
          </Text>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 12,
          borderBottomWidth: 2,
          borderBottomColor: COLORS.textSecondary,
        }}
      >
        <TextInput
          testID="timeout-days-input"
          keyboardType="number-pad"
          value={String(timeoutDays)}
          onChangeText={(text) => {
            if (text === "") {
              setTimeoutDays(0);
              return;
            }
            const num = parseInt(text, 10);
            if (Number.isNaN(num)) return;
            setTimeoutDays(Math.max(0, Math.min(365, num)));
          }}
          selectTextOnFocus
          accessibilityLabel={t("recipients.step2Title")}
          style={{
            flex: 1,
            fontSize: 22,
            fontWeight: "600",
            color: COLORS.text,
            padding: 0,
          }}
        />
        <Text
          style={{
            fontSize: 18,
            fontWeight: "600",
            color: COLORS.textSecondary,
            marginLeft: 8,
          }}
        >
          {t("recipients.timeoutDaysSuffix")}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          marginTop: 16,
        }}
      >
        {TIMEOUT_BADGES.map((badge) => {
          const selected = timeoutDays === badge.days;
          const label = t(badge.labelKey);
          return (
            <Pressable
              key={badge.days}
              testID={`timeout-badge-${badge.days}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{
                selected,
              }}
              onPress={() => setTimeoutDays(badge.days)}
              style={{
                backgroundColor: selected
                  ? `${COLORS.primary}15`
                  : COLORS.surface,
                borderWidth: 1,
                borderColor: selected ? COLORS.primary : COLORS.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                minHeight: 44,
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: selected ? COLORS.primary : COLORS.text,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </WizardStepBlockCTA>
  );
}
