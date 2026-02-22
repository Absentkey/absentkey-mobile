import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';

interface EncryptionInfoModalProps {
    visible: boolean;
    onClose: () => void;
}

export function EncryptionInfoModal({ visible, onClose }: EncryptionInfoModalProps) {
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
                    className="bg-white rounded-2xl w-full p-6 shadow-xl"
                    onPress={(e) => e.stopPropagation()}
                >
                    <View className="items-center mb-4">
                        <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mb-4">
                            <Ionicons name="shield-checkmark" size={24} color="#10B981" />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 text-center">
                            {t('secrets.contentEncryptionTitle')}
                        </Text>
                    </View>

                    <Text className="text-gray-600 text-center leading-6 mb-6">
                        {t('secrets.contentEncryptionInfo')}
                    </Text>

                    <Pressable
                        className="bg-primary rounded-xl p-4 items-center shadow-sm active:bg-primary/90"
                        onPress={onClose}
                    >
                        <Text className="text-white font-semibold text-base">
                            {t('common.continue')}
                        </Text>
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
