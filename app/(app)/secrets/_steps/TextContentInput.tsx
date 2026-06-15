import { COLORS } from "@/constants/theme-colors";
import { MAX_CONTENT_LENGTH } from "@/lib/validation";
import { Text, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
export type TextContentInputProps = {
  content: string;
  onChangeContent: (v: string) => void;
};
export function TextContentInput({
  content,
  onChangeContent,
}: TextContentInputProps) {
  const { t } = useTranslation();
  return (
    <>
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.surface,
          borderRadius: 12,
          padding: 16,
          minHeight: 240,
          borderWidth: 1,
          borderColor: COLORS.border,
        }}
      >
        <TextInput
          testID="content-input"
          value={content}
          onChangeText={onChangeContent}
          placeholder={t("secrets.contentPlaceholder")}
          placeholderTextColor={COLORS.textMuted}
          multiline
          textAlignVertical="top"
          maxLength={MAX_CONTENT_LENGTH}
          style={{
            flex: 1,
            fontSize: 15,
            color: COLORS.text,
            lineHeight: 22,
          }}
        />
      </View>
      <Text
        style={{
          fontSize: 12,
          color: COLORS.textSecondary,
          textAlign: "right",
          marginTop: 8,
        }}
      >
        {t("secrets.characterCount", {
          current: content.length,
          max: MAX_CONTENT_LENGTH,
        })}
      </Text>
    </>
  );
}
