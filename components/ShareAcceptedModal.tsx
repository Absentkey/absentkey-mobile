import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';

type AcceptedStatus = 'ready' | 'owner_pending_escrow';

interface ShareAcceptedModalProps {
    visible: boolean;
    onClose: () => void;
    status?: AcceptedStatus;
}

export function ShareAcceptedModal({ visible, onClose, status = 'ready' }: ShareAcceptedModalProps) {
    const { t } = useTranslation();

    const isPendingEscrow = status === 'owner_pending_escrow';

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
                    testID="share-accepted-modal"
                    className="bg-white rounded-2xl w-full p-6 shadow-xl"
                    onPress={(e) => e.stopPropagation()}
                >
                    <View className="items-center mb-4">
                        <View className={`w-16 h-16 ${isPendingEscrow ? 'bg-amber-100' : 'bg-green-100'} rounded-full items-center justify-center mb-4`}>
                            <Ionicons
                                name={isPendingEscrow ? 'time-outline' : 'checkmark-circle'}
                                size={40}
                                color={isPendingEscrow ? '#F59E0B' : '#10B981'}
                            />
                        </View>
                        <Text className="text-xl font-bold text-gray-900 text-center">
                            {isPendingEscrow
                                ? t('pendingShares.acceptedPendingEscrow')
                                : t('pendingShares.accepted')
                            }
                        </Text>
                    </View>

                    <Text className="text-gray-600 text-center leading-6 mb-8">
                        {isPendingEscrow
                            ? t('pendingShares.acceptedPendingEscrowDescription')
                            : t('pendingShares.acceptedDescription')
                        }
                    </Text>

                    <Pressable
                        testID="share-accepted-ok-button"
                        className="bg-primary rounded-xl p-4 items-center active:bg-primary/90"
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
