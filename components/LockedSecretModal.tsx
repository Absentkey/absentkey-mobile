import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, Text, View } from "react-native";
interface LockedSecretModalProps {
  visible: boolean;
  onClose: () => void;
}
export function LockedSecretModal({
  visible,
  onClose,
}: LockedSecretModalProps) {
  const { t } = useTranslation();
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50 justify-center items-center p-6"
        onPress={onClose}
      >
        <Pressable
          testID="secret-locked-screen"
          className="bg-white rounded-2xl w-full p-6 shadow-xl"
          onPress={(e) => e.stopPropagation()}
        >
          <View className="items-center mb-4">
            <Ionicons
              name="lock-closed"
              size={60}
              color={COLORS.illustration.warning}
              style={{
                marginBottom: 16,
              }}
            />
            <Text className="text-xl font-bold text-gray-900 text-center">
              {t("secrets.lockedTitle")}
            </Text>
          </View>

          <Text className="text-gray-600 text-center leading-6 mb-6">
            {t("secrets.lockedMessage")}
          </Text>

          <View className="gap-3">
            <Pressable
              testID="secret-locked-recover-button"
              className="bg-primary rounded-xl p-4 items-center flex-row justify-center"
              onPress={() => {
                onClose();
                router.push("/(app)/secrets/recover");
              }}
            >
              <Ionicons name="key" size={20} color={COLORS.onPrimary} />
              <Text className="text-white font-semibold text-base ml-2">
                {t("recovery.bannerButton")}
              </Text>
            </Pressable>

            <Pressable
              testID="secret-locked-cancel-button"
              className="bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
              onPress={onClose}
            >
              <Text className="text-gray-700 font-semibold text-base">
                {t("common.close")}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
