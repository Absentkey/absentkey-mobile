import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SUPPORTED_LANGUAGES } from '@/i18n';

interface LanguagePickerModalProps {
    visible: boolean;
    onClose: () => void;
    currentLanguage: string;
    onSelect: (code: string) => void;
}


export function LanguagePickerModal({
    visible,
    onClose,
    currentLanguage,
    onSelect,
}: LanguagePickerModalProps) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    const handleSelect = (code: string) => {
        onSelect(code);
        onClose();
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View
                className="flex-1 bg-black/50 justify-end"
            >
                <Pressable
                    testID="language-picker-modal"
                    className="bg-white rounded-t-2xl max-h-[90%]"
                    onPress={() => {}}
                >
                    {/* Title Bar */}
                    <View className="flex-row items-center justify-between px-5 py-4 border-b border-gray-100">
                        <Text className="text-text text-lg font-semibold">
                            {t('settings.language')}
                        </Text>
                        <Pressable
                            testID="language-picker-close"
                            onPress={onClose}
                            className="w-8 h-8 items-center justify-center rounded-full active:bg-gray-100"
                        >
                            <Ionicons name="close" size={22} color="#6b7280" />
                        </Pressable>
                    </View>

                    {/* Language List */}
                    <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 60) }}>
                        {SUPPORTED_LANGUAGES.map((item) => {
                            const isSelected = item.code === currentLanguage;
                            const isSystem = item.code === 'system';

                            return (
                                <Pressable
                                    key={item.code}
                                    testID={`language-option-${item.code}`}
                                    onPress={() => handleSelect(item.code)}
                                    className="px-5 py-4 flex-row items-center justify-between border-b border-gray-50 active:bg-gray-50"
                                >
                                    <View className="flex-1 mr-3">
                                        <Text className="text-text font-medium">
                                            {isSystem ? t('settings.languageSystem') : item.native}
                                        </Text>
                                        {!isSystem && (
                                            <Text className="text-text-secondary text-sm mt-0.5">
                                                {item.english}
                                            </Text>
                                        )}
                                    </View>
                                    {isSelected && (
                                        <Ionicons name="checkmark" size={20} color="#1E3A5F" />
                                    )}
                                </Pressable>
                            );
                        })}
                    </ScrollView>
                </Pressable>
            </View>
        </Modal>
    );
}
