import { ConversationalInput } from "@/components/onboarding/ConversationalInput";
import { WizardStepBlockCTA } from "@/components/onboarding/WizardStepBlockCTA";
import { COLORS } from "@/constants/theme-colors";
import { validate } from "@/lib/validation";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
type Props = {
  email: string;
  setEmail: (v: string) => void;
  onContinue: () => void;
  contacts: string[];
};
export function AddRecipientEmailStep({
  email,
  setEmail,
  onContinue,
  contacts,
}: Props) {
  const { t } = useTranslation();
  const filteredContacts = useMemo(
    () =>
      (contacts ?? [])
        .filter((c) => c.toLowerCase().includes(email.toLowerCase().trim()))
        .slice(0, 4),
    [contacts, email],
  );
  const showSuggestions =
    filteredContacts.length > 0 &&
    !(
      filteredContacts.length === 1 &&
      email.toLowerCase().trim() === filteredContacts[0].toLowerCase()
    );
  const trimmedEmail = email.trim();
  const isContinueDisabled = !trimmedEmail || !validate.email(trimmedEmail);
  return (
    <WizardStepBlockCTA
      question={t("recipients.step1Title")}
      subtitle={t("recipients.step1Subtitle")}
      ctaLabel={t("common.continue")}
      ctaDisabled={isContinueDisabled}
      onCtaPress={onContinue}
    >
      <ConversationalInput
        testID="recipient-email-input"
        value={email}
        onChangeText={setEmail}
        placeholder={t("recipients.emailPlaceholder")}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
      />
      {showSuggestions && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 16,
          }}
        >
          {filteredContacts.map((contact, index) => (
            <Pressable
              key={contact}
              testID={`contact-suggestion-${index}`}
              accessibilityRole="button"
              accessibilityLabel={contact}
              onPress={() => setEmail(contact)}
              style={{
                backgroundColor: COLORS.surface,
                borderWidth: 1,
                borderColor: COLORS.border,
                borderRadius: 12,
                paddingHorizontal: 14,
                paddingVertical: 10,
                minHeight: 44,
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                ellipsizeMode="middle"
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: COLORS.text,
                }}
              >
                {contact}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </WizardStepBlockCTA>
  );
}
