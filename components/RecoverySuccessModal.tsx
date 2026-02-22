import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';

interface RecoverySuccessModalProps {
    visible: boolean;
    onClose: () => void;
}

export function RecoverySuccessModal({ visible, onClose }: RecoverySuccessModalProps) {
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
                    testID="recovery-success-modal"
                    className="bg-white rounded-2xl w-full p-6 shadow-xl"
                    onPress={(e) => e.stopPropagation()}
                >
                    <View className="items-center mb-4">
                        <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
                            <Ionicons name="checkmark-circle" size={36} color="#10B981" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 text-center">
                            {t('recovery.successTitle')}
                        </Text>
                    </View>

                    <Text className="text-gray-600 text-center leading-6 mb-8">
                        {t('recovery.successMessage')}
                    </Text>

                    <Pressable
                        testID="recovery-success-ok-button"
                        className="bg-primary rounded-xl p-4 items-center active:opacity-80"
                        onPress={onClose}
                    >
                        <Text className="text-white font-semibold text-base">
                            {t('common.ok')}
                        </Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
