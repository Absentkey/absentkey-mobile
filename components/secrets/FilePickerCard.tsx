import {
  KindGlyph,
  resolveKindFromExtension,
} from "@/components/secrets/kind-icon";
import { COLORS } from "@/constants/theme-colors";
import type { SelectedFile } from "@/hooks/useFilePicker";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
interface FilePickerCardProps {
  selectedFile: SelectedFile | null;
  onPickFile: () => void;
  statusLabel: string;
  changeLabel?: string;
  pickTestID?: string;
  changeTestID?: string;
}
export function FilePickerCard({
  selectedFile,
  onPickFile,
  statusLabel,
  changeLabel,
  pickTestID,
  changeTestID,
}: FilePickerCardProps) {
  const { t } = useTranslation();
  const changeLabelFinal = changeLabel ?? t("secrets.filePickerChange");
  if (!selectedFile) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.surface,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: COLORS.border,
          minHeight: 240,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
        }}
      >
        <Pressable
          testID={pickTestID}
          onPress={onPickFile}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
          })}
          accessibilityLabel={t("secrets.filePickerChoose")}
          accessibilityRole="button"
        >
          <View
            style={{
              alignItems: "center",
            }}
          >
            <Ionicons
              name="arrow-up-circle-outline"
              size={32}
              color={COLORS.textMuted}
            />
            <Text
              style={{
                marginTop: 12,
                fontSize: 15,
                fontWeight: "600",
                color: COLORS.text,
              }}
            >
              {t("secrets.filePickerChoose")}
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontSize: 13,
                color: COLORS.textSecondary,
              }}
            >
              {t("secrets.filePickerEmptyHelper")}
            </Text>
          </View>
        </Pressable>
      </View>
    );
  }
  const kind = resolveKindFromExtension(selectedFile.extension);
  const kindColor = COLORS.kind[kind];
  const sizeMb = selectedFile.size
    ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`
    : null;
  const extLabel = selectedFile.extension
    ? selectedFile.extension.toUpperCase()
    : "";
  const sublineParts = [extLabel, sizeMb].filter(Boolean) as string[];
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        minHeight: 240,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
      }}
    >
      <KindGlyph kind={kind} color={kindColor} size={48} />
      <Text
        numberOfLines={1}
        style={{
          marginTop: 12,
          fontSize: 15,
          fontWeight: "600",
          color: COLORS.text,
          maxWidth: "80%",
          textAlign: "center",
        }}
      >
        {selectedFile.name || statusLabel}
      </Text>
      {sublineParts.length > 0 && (
        <Text
          style={{
            marginTop: 4,
            fontSize: 13,
            color: COLORS.textSecondary,
          }}
        >
          {sublineParts.join(" · ")}
        </Text>
      )}
      <View
        style={{
          marginTop: 16,
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: COLORS.border,
        }}
      >
        <Pressable
          testID={changeTestID}
          onPress={onPickFile}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
          })}
          accessibilityLabel={changeLabelFinal}
          accessibilityRole="button"
        >
          <Text
            style={{
              color: COLORS.text,
              fontWeight: "600",
              fontSize: 13,
            }}
          >
            {changeLabelFinal}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
