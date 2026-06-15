import { COLORS } from "@/constants/theme-colors";
import { File as ExpoFile } from "expo-file-system";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { FloatingShareButton } from "./FloatingShareButton";
const MAX_PREVIEW_CHARS = 50_000;
interface TextFilePreviewProps {
  fileUri: string;
  onError?: () => void;
  onExport?: () => void;
}
export function TextFilePreview({
  fileUri,
  onError,
  onExport,
}: TextFilePreviewProps) {
  const { t } = useTranslation();
  const [content, setContent] = useState<string | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [error, setError] = useState(false);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  useEffect(() => {
    let cancelled = false;
    async function readFile() {
      try {
        const file = new ExpoFile(fileUri);
        const text = await file.text();
        if (cancelled) return;
        if (text.length > MAX_PREVIEW_CHARS) {
          setContent(text.slice(0, MAX_PREVIEW_CHARS));
          setTruncated(true);
        } else {
          setContent(text);
        }
      } catch {
        if (!cancelled) {
          setError(true);
          onErrorRef.current?.();
        }
      }
    }
    readFile();
    return () => {
      cancelled = true;
    };
  }, [fileUri]);
  if (error) {
    return null;
  }
  if (content === null) {
    return (
      <View className="items-center py-8">
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  }
  return (
    <View className="flex-1">
      <ScrollView
        className="flex-1 bg-background rounded-lg p-3"
        nestedScrollEnabled
      >
        <Text
          className="text-sm text-text leading-5"
          style={{
            fontFamily: "JetBrainsMono_400Regular",
          }}
          selectable
        >
          {content}
        </Text>
      </ScrollView>
      {truncated && (
        <Text className="text-xs text-text-muted mt-2 text-center">
          {t("secrets.filePreviewTruncated")}
        </Text>
      )}
      {onExport && <FloatingShareButton onPress={onExport} />}
    </View>
  );
}
