import { EncryptionInfoModal } from "@/components/EncryptionInfoModal";
import { EncryptedContentHeader } from "@/components/secrets/EncryptedContentHeader";
import { FilePickerCard } from "@/components/secrets/FilePickerCard";
import { DecryptingAnimation } from "@/components/ui/DecryptingAnimation";
import { DismissibleErrorBanner } from "@/components/ui/ErrorBanner";
import { CloseButton, ScreenHeader } from "@/components/ui/ScreenHeader";
import { SteppedProgressLoader } from "@/components/ui/SteppedProgressLoader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { updateLocalSecret, useLocalSecret } from "@/hooks/use-local-secrets";
import { useCaptureError } from "@/hooks/useCaptureError";
import { useFilePicker, type SelectedFile } from "@/hooks/useFilePicker";
import { syncReUploadSecret } from "@/hooks/useSyncSecret";
import type { SecretType } from "@/lib/api/core";
import { getSecret } from "@/lib/api/secrets";
import {
  decryptContent,
  decryptFileBytes,
  fromBase64,
  unsealContentKey,
} from "@/lib/crypto";
import { blobExists, readBlob } from "@/lib/db/blob-storage";
import { getDb } from "@/lib/db/client";
import { secrets } from "@/lib/db/schema";
import { getActiveKeyId } from "@/lib/key-identity";
import { getPrivateKey, getPublicKey } from "@/lib/secure-store";
import {
  MAX_CONTENT_LENGTH,
  MAX_SECRET_SIZE_LABEL,
  validate,
} from "@/lib/validation";
import { Ionicons } from "@expo/vector-icons";
import { eq } from "drizzle-orm";
import { File as ExpoFile } from "expo-file-system";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function EditSecretScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const { user, privateKeyHash } = useAuth();
  const { id } = useLocalSearchParams<{
    id: string;
  }>();
  const insets = useSafeAreaInsets();
  const captureError = useCaptureError("edit_secret");
  const [subject, setSubject] = useState("");
  const [originalSubject, setOriginalSubject] = useState("");
  const [secretType, setSecretType] = useState<SecretType>("text");
  const [fileExtension, setFileExtension] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStep, setSaveStep] = useState(0);
  const [saveComplete, setSaveComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEncryptionInfo, setShowEncryptionInfo] = useState(false);
  const [content, setContent] = useState("");
  const [originalContent, setOriginalContent] = useState("");
  const [replacementFile, setReplacementFile] = useState<SelectedFile | null>(
    null,
  );
  const activeRecipientsRef = useRef<
    {
      recipientId: string;
      publicKey: string;
    }[]
  >([]);
  const activeRecipientsFetchFailedRef = useRef(false);
  const { data: localSecret, updatedAt } = useLocalSecret(id);
  const queryReady = updatedAt !== undefined;
  useEffect(() => {
    if (!queryReady) return;
    let cancelled = false;
    async function loadAndDecrypt() {
      if (!id || !localSecret) {
        if (!cancelled) setError(t("common.error"));
        if (!cancelled) setIsLoading(false);
        return;
      }
      try {
        const keyId = getActiveKeyId(user);
        const privateKeyBase64 = await getPrivateKey(keyId);
        const publicKeyBase64 = await getPublicKey(keyId);
        if (!privateKeyBase64 || !publicKeyBase64) {
          if (!cancelled) {
            setError(t("errors.keysNotFound"));
            setIsLoading(false);
            setTimeout(() => {
              if (!cancelled) router.replace("/(app)/secrets");
            }, 1500);
          }
          return;
        }
        const privateKey = fromBase64(privateKeyBase64);
        const publicKey = fromBase64(publicKeyBase64);
        if (!cancelled) {
          setSubject(localSecret.title || "");
          setOriginalSubject(localSecret.title || "");
        }
        const effectiveType = localSecret.type || "text";
        if (!cancelled) {
          setSecretType(effectiveType);
          setFileExtension(localSecret.fileExtension || null);
        }
        if (!blobExists(id)) {
          if (!cancelled) setError(t("secrets.decryptError"));
          return;
        }
        const encryptedBlob = readBlob(id);
        const sealedContentKey = fromBase64(localSecret.encryptedContentKey);
        const contentKey = unsealContentKey(
          sealedContentKey,
          publicKey,
          privateKey,
        );
        const contentNonce = fromBase64(localSecret.contentNonce);
        try {
          if (effectiveType === "file") {
            decryptFileBytes(encryptedBlob, contentNonce, contentKey);
          } else {
            const plaintext = decryptContent(
              encryptedBlob,
              contentNonce,
              contentKey,
            );
            if (!cancelled) {
              setContent(plaintext);
              setOriginalContent(plaintext);
            }
          }
        } finally {
          contentKey.fill(0);
          privateKey.fill(0);
          publicKey.fill(0);
        }
        if (!cancelled) setLoaded(true);
        if (localSecret.source === "server" && privateKeyHash) {
          try {
            const detail = await getSecret(id, privateKeyHash);
            if (!cancelled) {
              activeRecipientsRef.current = detail.activeRecipients ?? [];
            }
          } catch (err) {
            console.warn("[edit] failed to fetch activeRecipients", err);
            if (!cancelled) {
              activeRecipientsRef.current = [];
              activeRecipientsFetchFailedRef.current = true;
            }
          }
        }
      } catch (err) {
        console.error("Failed to load secret for editing:", err);
        if (!cancelled) {
          captureError(err, () => setError(t("secrets.decryptError")));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadAndDecrypt();
    return () => {
      cancelled = true;
    };
  }, [id, queryReady]);
  const { pickFile: pickFileFromPicker } = useFilePicker({
    onError: (msg) => setError(msg),
  });
  async function handlePickFile() {
    const file = await pickFileFromPicker();
    if (file) {
      setReplacementFile(file);
      setError(null);
    }
  }
  async function saveChanges() {
    if (isSaving) return;
    if (!id) return;
    if (secretType === "text" && !content.trim()) {
      setError(t("secrets.contentRequired"));
      return;
    }
    if (secretType === "text" && !validate.secretSize(content)) {
      setError(
        t("secrets.secretTooLarge", {
          maxSize: MAX_SECRET_SIZE_LABEL,
        }),
      );
      return;
    }
    setIsSaving(true);
    setSaveStep(0);
    setError(null);
    const isServerSecret = localSecret?.source === "server";
    if (isServerSecret && activeRecipientsFetchFailedRef.current) {
      setError(t("toast.syncFailed"));
      setIsSaving(false);
      setSaveStep(0);
      return;
    }
    try {
      const contentChanged =
        secretType === "file"
          ? replacementFile !== null
          : content !== originalContent;
      const titleChanged = subject.trim() !== originalSubject;
      if (contentChanged || titleChanged) {
        let updateContent: string | Uint8Array | undefined;
        if (secretType === "file" && replacementFile) {
          const file = new ExpoFile(replacementFile.uri);
          const arrayBuffer = await file.arrayBuffer();
          updateContent = new Uint8Array(arrayBuffer);
        } else if (secretType === "text" && content !== originalContent) {
          updateContent = content;
        }
        setSaveStep(1);
        await updateLocalSecret({
          id,
          title: titleChanged ? subject.trim() || null : undefined,
          content: updateContent,
          type: secretType,
          fileExtension:
            secretType === "file" && replacementFile
              ? replacementFile.extension
              : undefined,
          userId: getActiveKeyId(user),
        });
        posthog.capture("secret_edited", {
          type: secretType,
        });
      }
      if (isServerSecret && privateKeyHash && id) {
        setSaveStep(2);
        const activeRecipients = activeRecipientsRef.current;
        let uploaded = false;
        let attempted = false;
        if (activeRecipients.length === 0) {
          attempted = true;
          uploaded = await syncReUploadSecret(id, privateKeyHash);
        } else {
          const keyId = getActiveKeyId(user);
          const privateKeyBase64 = await getPrivateKey(keyId);
          const publicKeyBase64 = await getPublicKey(keyId);
          if (!privateKeyBase64 || !publicKeyBase64) {
            setError(t("errors.keysNotFound"));
            setIsSaving(false);
            setSaveStep(0);
            setTimeout(() => {
              router.replace("/(app)/secrets");
            }, 1500);
            return;
          } else {
            attempted = true;
            const privateKey = fromBase64(privateKeyBase64);
            const publicKey = fromBase64(publicKeyBase64);
            let contentKey: Uint8Array | null = null;
            try {
              const db = getDb();
              const freshRow = db
                .select()
                .from(secrets)
                .where(eq(secrets.id, id))
                .all()[0];
              const sealed = fromBase64(freshRow.encryptedContentKey);
              contentKey = unsealContentKey(sealed, publicKey, privateKey);
              uploaded = await syncReUploadSecret(id, privateKeyHash, {
                contentKey,
                ownerPrivateKey: privateKey,
                recipients: activeRecipients,
              });
            } catch (err) {
              console.warn("[edit] rekey failed", err);
              uploaded = false;
            } finally {
              if (contentKey) contentKey.fill(0);
              privateKey.fill(0);
              publicKey.fill(0);
            }
          }
        }
        if (attempted && !uploaded) {
          setError(t("toast.syncFailed"));
        }
      }
      setSaveStep(3);
      setSaveComplete(true);
    } catch (err) {
      console.error("Failed to update secret:", err);
      captureError(err, () => setError(t("common.error")));
      setIsSaving(false);
    }
  }
  const hasChanges =
    secretType === "file"
      ? subject.trim() !== originalSubject || replacementFile !== null
      : subject.trim() !== originalSubject || content !== originalContent;
  if (isLoading) {
    return (
      <View className="flex-1 bg-background">
        <ScreenHeader left={<CloseButton testID="close-edit-secret" />} />
        <View className="flex-1 items-center justify-center">
          <DecryptingAnimation label={t("secrets.decrypting")} />
        </View>
      </View>
    );
  }
  if (isSaving || saveComplete) {
    const isServerSecret = localSecret?.source === "server";
    const steps = [
      t("secrets.progressEncrypting"),
      t("secrets.progressSaving"),
      t("secrets.progressBackingUp"),
    ];
    const skipped = isServerSecret ? undefined : new Set([2]);
    return (
      <SteppedProgressLoader
        steps={steps}
        activeStep={saveStep}
        skippedSteps={skipped}
        onAllDone={() => {
          setIsSaving(false);
          setSaveComplete(false);
          router.back();
        }}
      />
    );
  }
  if (error && !loaded) {
    return (
      <View className="flex-1">
        <ScreenHeader left={<CloseButton testID="close-edit-secret" />} />
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons
            name="warning-outline"
            size={120}
            color={COLORS.illustration.destructive}
          />
          <Text className="text-red-500 text-center mt-4 mb-4">{error}</Text>
          <Pressable
            className="bg-primary px-6 py-3 rounded-xl"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">{t("common.back")}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  return (
    <View className="flex-1">
      <ScreenHeader left={<CloseButton testID="close-edit-secret" />} />
      <KeyboardAwareScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 24,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        extraScrollHeight={20}
        enableOnAndroid={true}
      >
        <DismissibleErrorBanner
          error={error}
          onDismiss={() => setError(null)}
        />

        {}
        <View className="flex-row items-center mb-2">
          <Text className="text-text-secondary mr-2">
            {t("secrets.subject")} ({t("secrets.subjectOptional")})
          </Text>
          <Ionicons name="lock-open" size={16} color={COLORS.warning} />
        </View>
        <TextInput
          className="bg-white border border-gray-200 rounded-xl p-4 text-text mb-2"
          placeholder={t("secrets.subjectPlaceholder")}
          value={subject}
          onChangeText={setSubject}
          maxLength={100}
        />
        <View className="flex-row items-center mb-6">
          <Ionicons
            name="information-circle-outline"
            size={16}
            color={COLORS.warning}
          />
          <Text className="text-orange-500 text-xs ml-1 flex-1">
            {t("secrets.subjectWarning")}
          </Text>
        </View>

        {}
        {secretType === "file" ? (
          <FileEditSection
            fileExtension={fileExtension}
            replacementFile={replacementFile}
            onPickFile={handlePickFile}
            onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
          />
        ) : (
          <TextEditSection
            content={content}
            setContent={setContent}
            onShowEncryptionInfo={() => setShowEncryptionInfo(true)}
          />
        )}

        {}
        <View
          className="pt-4 border-t border-gray-100 "
          style={{
            paddingBottom: Math.max(insets.bottom, 16),
          }}
        >
          <Pressable
            className={`rounded-xl p-4 items-center ${(secretType === "text" && !content.trim()) || !hasChanges || isSaving ? "bg-gray-300" : "bg-primary"}`}
            disabled={
              (secretType === "text" && !content.trim()) ||
              !hasChanges ||
              isSaving
            }
            onPress={saveChanges}
          >
            <Text className="text-white font-semibold text-lg">
              {t("secrets.update")}
            </Text>
          </Pressable>
        </View>

        <EncryptionInfoModal
          visible={showEncryptionInfo}
          onClose={() => setShowEncryptionInfo(false)}
        />
      </KeyboardAwareScrollView>
    </View>
  );
}
function TextEditSection({
  content,
  setContent,
  onShowEncryptionInfo,
}: {
  content: string;
  setContent: (text: string) => void;
  onShowEncryptionInfo: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <EncryptedContentHeader onShowEncryptionInfo={onShowEncryptionInfo} />
      <View className="bg-white border border-gray-200 rounded-xl min-h-[150px] max-h-[300px] mb-2">
        <ScrollView
          className="p-4"
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            className="text-text min-h-[120px]"
            placeholder={t("secrets.contentPlaceholder")}
            value={content}
            onChangeText={(text) => {
              if (text.length <= MAX_CONTENT_LENGTH) {
                setContent(text);
              }
            }}
            multiline
            textAlignVertical="top"
            maxLength={MAX_CONTENT_LENGTH}
            scrollEnabled={false}
          />
        </ScrollView>
      </View>
      <Text className="text-text-secondary text-xs text-right mb-4">
        {t("secrets.characterCount", {
          current: content.length,
          max: MAX_CONTENT_LENGTH,
        })}
      </Text>
    </>
  );
}
function FileEditSection({
  fileExtension,
  replacementFile,
  onPickFile,
  onShowEncryptionInfo,
}: {
  fileExtension: string | null;
  replacementFile: SelectedFile | null;
  onPickFile: () => void;
  onShowEncryptionInfo: () => void;
}) {
  const { t } = useTranslation();
  const displayFile: SelectedFile | null = replacementFile ?? {
    uri: "",
    name: "",
    size: 0,
    extension: fileExtension ?? "",
  };
  const statusLabel = replacementFile
    ? t("secrets.newFileSelected")
    : t("secrets.currentFile");
  const changeLabel = replacementFile
    ? t("secrets.filePickerChange")
    : t("secrets.replaceFile");
  return (
    <>
      <EncryptedContentHeader onShowEncryptionInfo={onShowEncryptionInfo} />

      <FilePickerCard
        selectedFile={displayFile}
        onPickFile={onPickFile}
        statusLabel={statusLabel}
        changeLabel={changeLabel}
      />
    </>
  );
}
