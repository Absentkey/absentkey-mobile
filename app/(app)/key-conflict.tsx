import { ConfirmationModal } from "@/components/ConfirmationModal";
import { Wizard, WizardStepDescriptor } from "@/components/onboarding/Wizard";
import { WizardStepShell } from "@/components/onboarding/WizardStepShell";
import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { bindLocalKeyToAccount } from "@/lib/save-keypair";
import { router } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export default function KeyConflictScreen() {
  const { t } = useTranslation();
  const { user, refreshUser, refreshKeyStatus, setNeedsKeyConflict } =
    useAuth();
  const posthog = usePostHog();
  const captureError = useCaptureError("key_conflict");
  const insets = useSafeAreaInsets();
  const [showRebindConfirm, setShowRebindConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  function handleImport() {
    posthog.capture("key_conflict_resolved", {
      choice: "import_account",
    });
    router.push("/(app)/secrets/recover");
  }
  async function handleKeepLocal() {
    if (!user?.id) return;
    setShowRebindConfirm(false);
    setBusy(true);
    try {
      await bindLocalKeyToAccount(user.id);
    } catch (err) {
      captureError(err, () => {});
      setBusy(false);
      return;
    }
    setNeedsKeyConflict(false);
    posthog.capture("key_conflict_resolved", {
      choice: "keep_local",
    });
    try {
      await refreshUser();
      await refreshKeyStatus();
    } catch {}
    router.replace("/(app)/secrets");
  }
  const step: WizardStepDescriptor = {
    id: "conflict",
    blocksBack: true,
    render: () => (
      <View
        style={{
          flex: 1,
        }}
      >
        <WizardStepShell
          question={t("keyConflict.title")}
          subtitle={t("keyConflict.body")}
        >
          <View />
        </WizardStepShell>
        <View
          style={{
            paddingHorizontal: 24,
            paddingTop: 8,
            paddingBottom: Math.max(insets.bottom, 16),
            backgroundColor: COLORS.background,
            gap: 12,
          }}
        >
          <Pressable
            testID="key-conflict-import"
            onPress={handleImport}
            disabled={busy}
            style={{
              backgroundColor: busy ? COLORS.track : COLORS.primary,
              paddingVertical: 16,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: COLORS.onPrimary,
                fontWeight: "700",
                fontSize: 17,
              }}
            >
              {t("keyConflict.importCta")}
            </Text>
          </Pressable>
          <Pressable
            testID="key-conflict-keep-local"
            onPress={() => setShowRebindConfirm(true)}
            disabled={busy}
            style={{
              borderWidth: 1.5,
              borderColor: COLORS.track,
              paddingVertical: 16,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: COLORS.text,
                fontWeight: "600",
                fontSize: 17,
              }}
            >
              {t("keyConflict.keepLocalCta")}
            </Text>
          </Pressable>
        </View>
      </View>
    ),
  };
  return (
    <>
      <Wizard
        steps={[step]}
        currentIndex={0}
        onAdvance={() => {}}
        onBack={() => {}}
        onExit={() => {}}
      />
      <ConfirmationModal
        visible={showRebindConfirm}
        onClose={() => setShowRebindConfirm(false)}
        onConfirm={handleKeepLocal}
        title={t("keyConflict.rebindConfirmTitle")}
        message={t("keyConflict.rebindConfirmBody")}
        confirmText={t("keyConflict.rebindConfirmAction")}
        confirmStyle="destructive"
        icon="warning"
        iconColor={COLORS.warning}
        testID="key-conflict-rebind-modal"
      />
      {busy && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: COLORS.background,
            },
          ]}
        >
          <FullScreenLoader label={t("secrets.encrypting")} />
        </View>
      )}
    </>
  );
}
