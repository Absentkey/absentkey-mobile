import {
  Wizard,
  type WizardStepDescriptor,
} from "@/components/onboarding/Wizard";
import { WizardChromeButton } from "@/components/onboarding/WizardChromeButton";
import { FilePickerCard } from "@/components/secrets/FilePickerCard";
import { BrandMark } from "@/components/ui/BrandMark";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { SteppedProgressLoader } from "@/components/ui/SteppedProgressLoader";
import { useAuth } from "@/context";
import { createLocalSecret } from "@/hooks/use-local-secrets";
import { useCaptureError } from "@/hooks/useCaptureError";
import { useFilePicker, type SelectedFile } from "@/hooks/useFilePicker";
import { syncUploadSecret } from "@/hooks/useSyncSecret";
import { getActiveKeyId } from "@/lib/key-identity";
import { getPrivateKey } from "@/lib/secure-store";
import { consumeShareIntentData } from "@/lib/share-intent-store";
import {
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_LABEL,
  MAX_SECRET_SIZE_LABEL,
  validate,
} from "@/lib/validation";
import { File as ExpoFile } from "expo-file-system";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { CreateContentStep } from "./_steps/CreateContentStep";
import { CreateSubjectStep } from "./_steps/CreateSubjectStep";
import { CreateTypeStep } from "./_steps/CreateTypeStep";
import { TextContentInput } from "./_steps/TextContentInput";
type SecretType = "text" | "file";
export default function CreateSecretScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const posthog = usePostHog();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [secretType, setSecretType] = useState<SecretType>("text");
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [saveStep, setSaveStep] = useState(0);
  const [saveCompleteRoute, setSaveCompleteRoute] = useState<string | null>(
    null,
  );
  const captureError = useCaptureError("create_secret");
  const fromShare =
    useLocalSearchParams<{
      fromShare?: string;
    }>().fromShare === "true";
  const [shareData] = useState(() =>
    fromShare ? consumeShareIntentData() : null,
  );
  const isFromShare = !!shareData;
  useEffect(() => {
    if (!shareData) return;
    if (shareData.type === "file" && shareData.file) {
      if (shareData.file.size > MAX_FILE_SIZE_BYTES) {
        setError(
          t("secrets.fileTooLargeMessage", {
            maxSize: MAX_FILE_SIZE_LABEL,
          }),
        );
        return;
      }
      setSecretType("file");
      setSubject(shareData.file.name || "");
      setSelectedFile(shareData.file);
    }
  }, []);
  useEffect(() => {
    checkRecoveryKeyStatus();
  }, []);
  async function checkRecoveryKeyStatus() {
    try {
      const privateKey = await getPrivateKey(getActiveKeyId(user));
      if (!privateKey) {
        router.replace("/(app)/secrets");
        return;
      }
    } catch {
      router.replace("/(app)/secrets");
      return;
    } finally {
      setIsLoading(false);
    }
  }
  function handleSelectType(type: SecretType) {
    posthog.capture("secret_type_selected", {
      type,
    });
    setSecretType(type);
    setError(null);
    setStep(3);
  }
  const { pickFile: pickFileFromPicker } = useFilePicker({
    onError: (msg) => setError(msg),
  });
  async function handlePickFile() {
    const file = await pickFileFromPicker();
    if (file) {
      setSelectedFile(file);
      setError(null);
    }
  }
  async function syncAndNavigate(localId: string, type: SecretType) {
    let syncFailed = false;
    if (syncEnabled) {
      setSaveStep(2);
      const uploadedId = await syncUploadSecret(localId);
      if (uploadedId === null) syncFailed = true;
    }
    posthog.capture("secret_created", {
      type,
      synced: syncEnabled,
      syncFailed,
    });
    setSaveStep(3);
    const route = syncFailed
      ? `/(app)/secrets/${localId}?syncFailed=true`
      : `/(app)/secrets/${localId}`;
    setSaveCompleteRoute(route);
  }
  async function handleSaveText() {
    if (isSaving) return;
    if (!content.trim()) {
      setError(t("common.error"));
      return;
    }
    if (!validate.secretSize(content)) {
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
    try {
      setSaveStep(1);
      const result = await createLocalSecret({
        title: subject.trim() || null,
        type: "text",
        content: content,
        userId: getActiveKeyId(user),
      });
      await syncAndNavigate(result.id, "text");
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsSaving(false);
    }
  }
  async function handleSaveFile() {
    if (isSaving) return;
    if (!selectedFile) {
      setError(t("common.error"));
      return;
    }
    setIsSaving(true);
    setSaveStep(0);
    setError(null);
    const extension = selectedFile.extension;
    const finalSubject =
      subject.trim() ||
      t("secrets.fileTypeGeneric", {
        ext: extension.toUpperCase(),
      });
    try {
      const file = new ExpoFile(selectedFile.uri);
      const arrayBuffer = await file.arrayBuffer();
      const fileBytes = new Uint8Array(arrayBuffer);
      setSaveStep(1);
      const result = await createLocalSecret({
        title: finalSubject,
        type: "file",
        content: fileBytes,
        fileExtension: extension || undefined,
        userId: getActiveKeyId(user),
      });
      await syncAndNavigate(result.id, "file");
    } catch (err) {
      captureError(err, setError);
    } finally {
      setIsSaving(false);
    }
  }
  if (isLoading) return <FullScreenLoader />;
  if (isSaving || saveCompleteRoute) {
    const steps = [
      t("secrets.progressEncrypting"),
      t("secrets.progressSaving"),
      t("secrets.progressBackingUp"),
    ];
    const skipped = syncEnabled ? undefined : new Set([2]);
    return (
      <SteppedProgressLoader
        steps={steps}
        activeStep={saveStep}
        skippedSteps={skipped}
        onAllDone={() => {
          if (saveCompleteRoute) {
            router.replace(saveCompleteRoute as "/(app)/secrets/${string}");
          }
        }}
      />
    );
  }
  const stepIndex = step - 1;
  const wizardSteps: WizardStepDescriptor[] = [
    {
      id: "subject",
      skippable: true,
      render: () => (
        <CreateSubjectStep
          subject={subject}
          onChangeSubject={setSubject}
          onContinue={() => setStep(isFromShare ? 3 : 2)}
          onSkip={() => {
            setSubject("");
            setStep(isFromShare ? 3 : 2);
          }}
        />
      ),
    },
    {
      id: "type",
      render: () => <CreateTypeStep onSelectType={handleSelectType} />,
    },
    {
      id: "content",
      render: () => (
        <CreateContentStep
          error={error}
          onSave={secretType === "file" ? handleSaveFile : handleSaveText}
          saveDisabled={secretType === "file" ? !selectedFile : !content.trim()}
          syncEnabled={syncEnabled}
          onSyncToggle={setSyncEnabled}
          body={
            secretType === "file" ? (
              <FilePickerCard
                selectedFile={selectedFile}
                onPickFile={handlePickFile}
                statusLabel={t("secrets.filePickerSelected")}
                pickTestID="file-picker-button"
                changeTestID="file-change-button"
              />
            ) : (
              <TextContentInput
                content={content}
                onChangeContent={setContent}
              />
            )
          }
        />
      ),
    },
  ];
  return (
    <Wizard
      steps={wizardSteps}
      currentIndex={stepIndex}
      totalForProgress={3}
      onAdvance={(next) => setStep((next + 1) as 1 | 2 | 3)}
      onBack={(prev) => {
        if (isFromShare && prev === 1) {
          router.back();
          return;
        }
        setStep((prev + 1) as 1 | 2 | 3);
      }}
      onExit={() => router.back()}
      renderChrome={({ currentIndex, onBack, onExit }) => ({
        leftSlot:
          currentIndex === 0 ? (
            <BrandMark />
          ) : (
            <WizardChromeButton
              icon="chevron-back"
              accessibilityLabel={t("common.back")}
              onPress={onBack}
              testID="back-create-secret"
            />
          ),
        rightSlot: (
          <WizardChromeButton
            icon="close"
            accessibilityLabel={t("common.close")}
            onPress={onExit}
            testID="close-create-secret"
          />
        ),
      })}
    />
  );
}
