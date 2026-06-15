import { FileInfoDisplay } from "@/components/secrets/FileInfoDisplay";
import { ConcentricRingLock } from "@/components/ui/ConcentricRingLock";
import { type DecryptStage } from "@/components/ui/DecryptingAnimation";
import { FloatingShareButton } from "@/components/ui/FloatingShareButton";
import { ImagePreview } from "@/components/ui/ImagePreview";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { TextFilePreview } from "@/components/ui/TextFilePreview";
import { TextSecretPreview } from "@/components/ui/TextSecretPreview";
import { VideoPreview } from "@/components/ui/VideoPreview";
import { COLORS } from "@/constants/theme-colors";
import { type AccessRequest, type SecretType } from "@/lib/api/core";
import { formatTimeRemaining } from "@/lib/date-utils";
import { getFilePreviewType } from "@/lib/file-utils";
import { glassStyle } from "@/lib/styles";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  View,
} from "react-native";
interface SecretContentPanelProps {
  isRevealed: boolean;
  isDecrypting: boolean;
  decryptStage: DecryptStage | null;
  isOwner: boolean;
  secretType: SecretType | null;
  fileExtension: string | null;
  decryptedContent: string | null;
  decryptedFileUri: string | null;
  contentOpacity: Animated.Value;
  previewFailed: boolean;
  onPreviewError: () => void;
  accessRequest: AccessRequest | null;
  isRequestingAccess: boolean;
  onDecrypt: () => void;
  onRequestAccess: () => void;
  onExport: () => void;
  onShowEncryptionInfo: () => void;
  onDialComplete?: () => void;
  isOffline?: boolean;
}
export function SecretContentPanel({
  isRevealed,
  isDecrypting,
  decryptStage,
  isOwner,
  secretType,
  fileExtension,
  decryptedContent,
  decryptedFileUri,
  contentOpacity,
  previewFailed,
  onPreviewError,
  accessRequest,
  isRequestingAccess,
  onDecrypt,
  onRequestAccess,
  onExport,
  onShowEncryptionInfo,
  onDialComplete,
  isOffline,
}: SecretContentPanelProps) {
  const { t } = useTranslation();
  const autoDecryptFired = useRef(false);
  useFocusEffect(
    useCallback(() => {
      autoDecryptFired.current = false;
    }, []),
  );
  useEffect(() => {
    if (
      autoDecryptFired.current ||
      isRevealed ||
      isDecrypting ||
      decryptStage !== null
    )
      return;
    const canDecrypt = isOwner || accessRequest?.status === "approved";
    if (canDecrypt) {
      autoDecryptFired.current = true;
      onDecrypt();
    }
  }, [isOwner, accessRequest?.status, isRevealed, isDecrypting, decryptStage]);
  return (
    <View className="flex-1">
      {isRevealed ? (
        <Animated.View
          testID="revealed-content"
          className="flex-1"
          style={{
            opacity: contentOpacity,
          }}
        >
          {(secretType === "file" && decryptedFileUri) || decryptedContent ? (
            <View className="w-full flex-1">
              {secretType === "file" && decryptedFileUri ? (
                (() => {
                  const previewType = getFilePreviewType(
                    fileExtension,
                    previewFailed,
                  );
                  switch (previewType) {
                    case "image":
                      return (
                        <ImagePreview
                          fileUri={decryptedFileUri}
                          onError={onPreviewError}
                          onExport={onExport}
                        />
                      );
                    case "video":
                      return (
                        <VideoPreview
                          fileUri={decryptedFileUri}
                          onError={onPreviewError}
                          onExport={onExport}
                        />
                      );
                    case "pdf":
                      return (
                        <PdfViewer
                          fileUri={decryptedFileUri}
                          onError={onPreviewError}
                          onExport={onExport}
                        />
                      );
                    case "text":
                      return (
                        <TextFilePreview
                          fileUri={decryptedFileUri}
                          onError={onPreviewError}
                          onExport={onExport}
                        />
                      );
                    case "fallback":
                      return (
                        <View className="flex-1">
                          <View className="py-8">
                            <FileInfoDisplay
                              extension={fileExtension}
                              label={
                                fileExtension
                                  ? `${fileExtension.toUpperCase()} ${t("secrets.fileLabel")}`
                                  : t("secrets.fileLabel")
                              }
                              showExtension={false}
                            />
                          </View>
                          <FloatingShareButton onPress={onExport} />
                        </View>
                      );
                  }
                })()
              ) : (
                <TextSecretPreview
                  content={decryptedContent!}
                  onExport={onExport}
                />
              )}
            </View>
          ) : null}
        </Animated.View>
      ) : isOwner || accessRequest?.status === "approved" ? (
        <View
          testID={
            isOwner
              ? "tap-to-reveal-owner-button"
              : "tap-to-reveal-recipient-button"
          }
          className="items-center flex-1 justify-center"
        >
          <ConcentricRingLock
            stage={decryptStage}
            onComplete={onDialComplete}
          />
        </View>
      ) : (
        <RecipientStateView
          accessRequest={accessRequest}
          isRequestingAccess={isRequestingAccess}
          isOffline={isOffline}
          onRequestAccess={onRequestAccess}
          t={t}
        />
      )}
    </View>
  );
}
interface RecipientStateViewProps {
  accessRequest: AccessRequest | null;
  isRequestingAccess: boolean;
  isOffline?: boolean;
  onRequestAccess: () => void;
  t: (key: string, opts?: Record<string, string>) => string;
}
function RecipientStateView({
  accessRequest,
  isRequestingAccess,
  isOffline,
  onRequestAccess,
  t,
}: RecipientStateViewProps) {
  const status =
    accessRequest?.status === "pending"
      ? "pending"
      : accessRequest?.status === "denied"
        ? "denied"
        : "request";
  const label = {
    request: t("secrets.accessRequired"),
    pending: t("secrets.waitingApproval"),
    denied: t("secrets.accessDenied"),
  }[status];
  const subtitle = {
    request: t("secrets.accessRequiredHint"),
    pending: accessRequest
      ? t("requests.autoApproveIn", {
          time: formatTimeRemaining(
            accessRequest.timeoutAt,
            t("common.expired"),
            t,
          ),
        })
      : null,
    denied: t("secrets.accessDeniedHint"),
  }[status];
  const disabled = isRequestingAccess || !!isOffline;
  return (
    <View
      testID={
        status === "request"
          ? "request-access-initial-button"
          : `${status}-request-view`
      }
      className={`items-center flex-1 justify-center ${isOffline ? "opacity-50" : ""}`}
    >
      {}
      <ConcentricRingLock stage={null} />

      {}
      <Text
        className={`font-semibold text-2xl mt-5 ${status === "denied" ? "text-red-600" : "text-primary"}`}
      >
        {label}
      </Text>

      {}
      {subtitle && (
        <Text
          testID={status === "pending" ? "auto-approve-countdown" : undefined}
          className="text-text-secondary text-sm mt-2"
        >
          {subtitle}
        </Text>
      )}

      {}
      {(status === "request" || status === "denied") && (
        <Pressable
          onPress={onRequestAccess}
          disabled={disabled}
          className={`flex-row items-center mt-5 px-6 py-3.5 rounded-full ${disabled ? "opacity-40" : ""}`}
          style={glassStyle}
        >
          {isRequestingAccess ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <>
              <Ionicons name="key-outline" size={18} color={COLORS.primary} />
              <Text className="font-semibold ml-2 text-primary">
                {t("requests.requestAccess")}
              </Text>
            </>
          )}
        </Pressable>
      )}

      {isOffline && (status === "request" || status === "denied") && (
        <Text className="text-xs text-gray-400 mt-2">
          {t("secrets.requiresConnection")}
        </Text>
      )}
    </View>
  );
}
