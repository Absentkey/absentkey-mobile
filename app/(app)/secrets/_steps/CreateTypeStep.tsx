import { WizardStepShell } from "@/components/onboarding/WizardStepShell";
import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
type SecretType = "text" | "file";
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
function TypeOptionRow({
  icon,
  title,
  description,
  onPress,
  testID,
}: {
  icon: IoniconName;
  title: string;
  description: string;
  onPress: () => void;
  testID?: string;
}) {
  return (
    <View
      style={{
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
      }}
    >
      <Pressable
        testID={testID}
        onPress={onPress}
        style={({ pressed }) => ({
          opacity: pressed ? 0.85 : 1,
          borderRadius: 12,
        })}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 20,
            paddingHorizontal: 20,
            gap: 12,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Ionicons name={icon} size={24} color={COLORS.primary} />
          </View>
          <View
            style={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Text
              style={{
                fontSize: 17,
                fontWeight: "700",
                color: COLORS.text,
              }}
            >
              {title}
            </Text>
            <Text
              style={{
                fontSize: 13,
                color: COLORS.textSecondary,
                marginTop: 2,
              }}
            >
              {description}
            </Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}
export type CreateTypeStepProps = {
  onSelectType: (type: SecretType) => void;
};
export function CreateTypeStep({ onSelectType }: CreateTypeStepProps) {
  const { t } = useTranslation();
  return (
    <WizardStepShell
      question={t("secrets.typeSelectTitle")}
      subtitle={t("secrets.typeSelectSubtitle")}
    >
      <View
        style={{
          gap: 12,
        }}
      >
        <TypeOptionRow
          testID="type-text-button"
          icon="document-text-outline"
          title={t("secrets.typeSelectText")}
          description={t("secrets.typeSelectTextDescription")}
          onPress={() => onSelectType("text")}
        />
        <TypeOptionRow
          testID="type-file-button"
          icon="folder-outline"
          title={t("secrets.typeSelectFile")}
          description={t("secrets.typeSelectFileDescription")}
          onPress={() => onSelectType("file")}
        />
      </View>
    </WizardStepShell>
  );
}
