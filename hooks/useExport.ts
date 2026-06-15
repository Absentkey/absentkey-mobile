import { File as ExpoFile, Directory, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";
import { useCaptureError } from "./useCaptureError";
interface UseExportParams {
  decryptedFileUri: string | null;
  decryptedContent: string | null;
  tempFilePaths: React.MutableRefObject<string[]>;
}
export interface ExportResult {
  handleExportFile: () => Promise<void>;
  handleExportText: () => Promise<void>;
}
export function useExport({
  decryptedFileUri,
  decryptedContent,
  tempFilePaths,
}: UseExportParams): ExportResult {
  const { t } = useTranslation();
  const captureError = useCaptureError("secret_detail");
  const handleExportFile = useCallback(async () => {
    if (!decryptedFileUri) return;
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(t("common.error"));
        return;
      }
      await Sharing.shareAsync(decryptedFileUri);
    } catch (err) {
      captureError(err, () => {});
      Alert.alert(t("common.error"));
    }
  }, [decryptedFileUri, t, captureError]);
  const handleExportText = useCallback(async () => {
    if (!decryptedContent) return;
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(t("common.error"));
        return;
      }
      const exportDir = new Directory(Paths.cache, "exports");
      if (!exportDir.exists) {
        exportDir.create();
      }
      const tempFile = new ExpoFile(exportDir, `export-${Date.now()}.txt`);
      tempFile.write(new TextEncoder().encode(decryptedContent));
      tempFilePaths.current.push(tempFile.uri);
      await Sharing.shareAsync(tempFile.uri);
      try {
        tempFile.delete();
      } catch {}
      tempFilePaths.current = tempFilePaths.current.filter(
        (p) => p !== tempFile.uri,
      );
    } catch (err) {
      captureError(err, () => {});
      Alert.alert(t("common.error"));
    }
  }, [decryptedContent, t, captureError]);
  return {
    handleExportFile,
    handleExportText,
  };
}
