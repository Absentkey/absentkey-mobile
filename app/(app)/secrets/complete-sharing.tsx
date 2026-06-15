import { FullScreenLoader } from "@/components/ui/FullScreenLoader";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { COLORS } from "@/constants/theme-colors";
import { useAuth } from "@/context/auth-context";
import { useCaptureError } from "@/hooks/useCaptureError";
import { setRecipientEscrow } from "@/lib/api/recipients";
import { getSecret } from "@/lib/api/secrets";
import { getUserPublicKey } from "@/lib/api/users";
import {
  encryptEscrowKey,
  fromBase64,
  initCrypto,
  toBase64,
  unsealContentKey,
} from "@/lib/crypto";
import { getPrivateKey, getPublicKey } from "@/lib/secure-store";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
type Status = "loading" | "ready" | "encrypting" | "success" | "error";
export default function CompleteSharingScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const posthog = usePostHog();
  const captureError = useCaptureError("complete_sharing");
  const { user, privateKeyHash } = useAuth();
  const { secretId, recipientId, recipientEmail } = useLocalSearchParams<{
    secretId: string;
    recipientId: string;
    recipientEmail: string;
  }>();
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const decodedEmail = recipientEmail ? decodeURIComponent(recipientEmail) : "";
  useEffect(() => {
    if (!secretId || !recipientId || !recipientEmail) {
      setError(t("common.error"));
      setStatus("error");
      return;
    }
    setStatus("ready");
  }, [secretId, recipientId, recipientEmail]);
  async function handleCompleteSharing() {
    if (!secretId || !recipientId || !user?.id) {
      setError(t("common.error"));
      setStatus("error");
      return;
    }
    setStatus("encrypting");
    setError(null);
    try {
      await initCrypto();
      const secret = await getSecret(secretId, privateKeyHash || "");
      if (secret.isLocked) {
        throw new Error(t("secrets.lockedError"));
      }
      const recipientKeyResult = await getUserPublicKey(decodedEmail);
      if (!recipientKeyResult?.publicKey) {
        throw new Error(t("recipients.recipientNotReady"));
      }
      const privateKeyBase64 = await getPrivateKey(user.id);
      const publicKeyBase64 = await getPublicKey(user.id);
      if (!privateKeyBase64 || !publicKeyBase64) {
        throw new Error(t("errors.keysNotFound"));
      }
      const privateKey = fromBase64(privateKeyBase64);
      const publicKey = fromBase64(publicKeyBase64);
      const sealedContentKey = fromBase64(secret.encryptedContentKey);
      const contentKey = unsealContentKey(
        sealedContentKey,
        publicKey,
        privateKey,
      );
      const recipientPublicKey = fromBase64(recipientKeyResult.publicKey);
      const escrowKey = encryptEscrowKey(
        contentKey,
        recipientPublicKey,
        privateKey,
      );
      const encryptedEscrowKey = toBase64(escrowKey);
      contentKey.fill(0);
      privateKey.fill(0);
      await setRecipientEscrow(secretId, recipientId, encryptedEscrowKey);
      posthog.capture("sharing_completed");
      setStatus("success");
      setTimeout(() => {
        router.back();
      }, 1500);
    } catch (err) {
      console.error("[CompleteSharing]", err);
      captureError(err, setError);
      setStatus("error");
    }
  }
  if (status === "loading") {
    return <FullScreenLoader />;
  }
  if (status === "success") {
    return (
      <View testID="sharing-complete-screen" className="flex-1">
        <ScreenHeader />
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons
            name="checkmark-circle"
            size={120}
            color={COLORS.illustration.success}
            style={{
              marginBottom: 20,
            }}
          />
          <Text
            testID="sharing-complete-text"
            className="text-2xl font-bold text-text text-center mb-2"
          >
            {t("recipients.sharingComplete")}
          </Text>
          <Text className="text-text-secondary text-center">
            {t("recipients.sharingCompleteDescription", {
              email: decodedEmail,
            })}
          </Text>
        </View>
      </View>
    );
  }
  if (status === "encrypting") {
    return (
      <View className="flex-1 bg-background">
        <ScreenHeader />
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="text-text-secondary mt-4">
            {t("recipients.encryptingEscrow")}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View
      className="flex-1 "
      style={{
        paddingBottom: Math.max(insets.bottom, 16),
      }}
    >
      <ScreenHeader />
      <View className="p-4 flex-1">
        {}
        {error && (
          <View className="bg-red-50 rounded-xl border border-red-200 p-4 mb-4 flex-row items-start">
            <Ionicons
              name="alert-circle"
              size={20}
              color={COLORS.destructive}
            />
            <Text className="text-red-700 ml-2 flex-1">{error}</Text>
          </View>
        )}

        {}
        <View className="items-center mt-6 mb-8">
          <Ionicons
            name="key"
            size={120}
            color={COLORS.illustration.info}
            style={{
              marginBottom: 20,
            }}
          />

          <Text className="text-lg text-text-secondary text-center leading-7 px-2">
            {t("recipients.completeSharingDescription", {
              email: decodedEmail,
            })}
          </Text>
        </View>

        {}
        <View className="bg-amber-50 rounded-xl border border-amber-200 p-4 mb-4">
          <View className="flex-row items-center">
            <Ionicons
              name="shield-checkmark"
              size={20}
              color={COLORS.warning}
            />
            <Text className="ml-2 font-semibold text-amber-700">
              {t("recipients.e2eInfo")}
            </Text>
          </View>
          <Text className="text-amber-600 text-sm mt-2">
            {t("recipients.e2eInfoDescription")}
          </Text>
        </View>

        {}
        <View className="flex-1 min-h-[40px]" />

        {}
        <View className="gap-3">
          <Pressable
            testID="complete-sharing-button"
            className="bg-primary rounded-xl py-4 items-center flex-row justify-center"
            onPress={handleCompleteSharing}
          >
            <Ionicons name="lock-closed" size={20} color={COLORS.onPrimary} />
            <Text className="text-white font-semibold text-lg ml-2">
              {t("recipients.completeSharing")}
            </Text>
          </Pressable>

          <Pressable
            className="rounded-xl py-4 items-center"
            onPress={() => router.back()}
          >
            <Text className="text-text-secondary font-medium">
              {t("common.cancel")}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
