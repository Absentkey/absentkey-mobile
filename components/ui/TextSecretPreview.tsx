import { ScrollView, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/theme-colors";
import { FloatingShareButton } from "./FloatingShareButton";
const MAX_PREVIEW_CHARS = 50_000;
interface TextSecretPreviewProps {
  content: string;
  onExport?: () => void;
}
export function TextSecretPreview({
  content,
  onExport,
}: TextSecretPreviewProps) {
  const displayContent =
    content.length > MAX_PREVIEW_CHARS
      ? content.slice(0, MAX_PREVIEW_CHARS)
      : content;
  return (
    <View
      className="flex-1 bg-background"
      style={{
        paddingTop: 46,
        paddingBottom: 11,
        paddingHorizontal: 11,
      }}
    >
      <View
        style={styles.card}
        className="flex-1 rounded-xl border border-border"
      >
        <ScrollView className="flex-1 px-4 py-5">
          <Text
            className="text-text text-base leading-7"
            style={{
              fontFamily: "JetBrainsMono_400Regular",
            }}
            selectable
          >
            {displayContent}
          </Text>
        </ScrollView>
      </View>
      {onExport && <FloatingShareButton onPress={onExport} />}
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
});
