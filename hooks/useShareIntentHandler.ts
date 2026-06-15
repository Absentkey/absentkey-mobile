import { File as ExpoFile, Paths } from "expo-file-system";
import { router } from "expo-router";
import { useShareIntentContext } from "expo-share-intent";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { getFileExtension } from "@/lib/file-utils";
import {
  consumeShareIntentData,
  setShareIntentActive,
  setShareIntentData,
} from "@/lib/share-intent-store";
interface ShareIntentHandlerOptions {
  isAuthenticated: boolean;
  needsKeyCreation: boolean;
  needsRecovery: boolean;
}
export function useShareIntentHandler({
  isAuthenticated,
  needsKeyCreation,
  needsRecovery,
}: ShareIntentHandlerOptions) {
  const { t } = useTranslation();
  const { hasShareIntent, shareIntent, resetShareIntent } =
    useShareIntentContext();
  const [pendingShare, setPendingShare] = useState<typeof shareIntent | null>(
    null,
  );
  useEffect(() => {
    if (Platform.OS !== "android") return;
    (async () => {
      try {
        const metadataFile = new ExpoFile(
          Paths.cache,
          "share_intent_cache",
          "metadata.json",
        );
        if (!metadataFile.exists) return;
        const raw = await metadataFile.text();
        const meta = JSON.parse(raw) as {
          filePath: string;
          fileName: string;
          fileSize: number;
          mimeType: string;
          timestamp?: number;
        };
        metadataFile.delete();
        if (meta.timestamp && Date.now() - meta.timestamp > 60_000) {
          console.warn("[ShareIntent] Stale metadata, ignoring");
          return;
        }
        setShareIntentActive(true);
        setPendingShare({
          files: [
            {
              path: meta.filePath,
              fileName: meta.fileName,
              size: meta.fileSize,
              mimeType: meta.mimeType,
              width: null,
              height: null,
              duration: null,
            },
          ],
          text: null,
          webUrl: null,
          type: "file",
        });
      } catch (err) {
        console.warn("[ShareIntent] Android cache read failed:", err);
      }
    })();
  }, []);
  useEffect(() => {
    if (!hasShareIntent || !shareIntent) return;
    setShareIntentActive(true);
    setPendingShare(shareIntent);
    resetShareIntent();
  }, [hasShareIntent, shareIntent, resetShareIntent]);
  useEffect(() => {
    if (!isAuthenticated || !pendingShare) return;
    const share = pendingShare;
    const navigate = () => {
      setPendingShare(null);
      if (needsKeyCreation) {
        console.log("[ShareIntent] Navigating to create-key");
        consumeShareIntentData();
        router.push("/(app)/secrets/create-key");
        return;
      }
      if (needsRecovery) {
        console.log("[ShareIntent] Navigating to recover");
        consumeShareIntentData();
        router.push("/(app)/secrets/recover");
        return;
      }
      const hasFiles = share.files && share.files.length > 0;
      if (!hasFiles) {
        console.warn("[ShareIntent] No files in share intent, ignoring");
        consumeShareIntentData();
        return;
      }
      const file = share.files![0];
      const fileName =
        file.fileName ||
        file.path?.split("/").pop() ||
        t("secrets.shareFileFallbackName");
      const extension = getFileExtension(fileName);
      console.log("[ShareIntent] Navigating to create with file:", fileName);
      setShareIntentData({
        type: "file",
        file: {
          uri: file.path,
          name: fileName,
          size: file.size || 0,
          extension,
        },
      });
      router.push("/(app)/secrets/create?fromShare=true");
    };
    const timer = setTimeout(navigate, 500);
    return () => clearTimeout(timer);
  }, [isAuthenticated, pendingShare, needsKeyCreation, needsRecovery, t]);
}
