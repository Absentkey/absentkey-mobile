import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';

interface ConfirmationModalProps {
    visible: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
    confirmStyle?: 'destructive' | 'primary';
    isLoading?: boolean;
    icon?: keyof typeof Ionicons.glyphMap;
    iconColor?: string;
    iconBgColor?: string;
    testID?: string;
}

export function ConfirmationModal({
    visible,
    onClose,
    onConfirm,
    title,
    message,
    confirmText,
    cancelText,
    confirmStyle = 'primary',
    isLoading = false,
    icon = 'help-circle-outline',
    iconColor = '#1E3A5F',
    iconBgColor = 'bg-blue-100',
    testID,
}: ConfirmationModalProps) {
    const { t } = useTranslation();

    const confirmBgColor = confirmStyle === 'destructive' ? 'bg-red-500' : 'bg-primary';
    const confirmActiveBgColor = confirmStyle === 'destructive' ? 'active:bg-red-600' : 'active:bg-primary/90';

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
                    testID={testID}
                    className="bg-white rounded-2xl w-full p-6 shadow-xl"
                    onPress={(e) => e.stopPropagation()}
                >
                    <View className="items-center mb-4">
                        <View className={`w-12 h-12 ${iconBgColor} rounded-full items-center justify-center mb-4`}>
                            <Ionicons name={icon} size={24} color={iconColor} />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 text-center">
                            {title}
                        </Text>
                    </View>

                    <Text className="text-gray-600 text-center leading-6 mb-8">
                        {message}
                    </Text>

                    <View className="flex-row gap-3">
                        <Pressable
                            testID={testID ? `${testID}-cancel` : undefined}
                            className="flex-1 bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
                            onPress={onClose}
                            disabled={isLoading}
                        >
                            <Text className="text-gray-700 font-semibold text-base">
                                {cancelText || t('common.cancel')}
                            </Text>
                        </Pressable>

                        <Pressable
                            testID={testID ? `${testID}-confirm` : undefined}
                            className={`flex-1 ${confirmBgColor} rounded-xl p-4 items-center shadow-sm ${confirmActiveBgColor}`}
                            onPress={onConfirm}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color="white" />
                            ) : (
                                <Text className="text-white font-semibold text-base">
                                    {confirmText}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
