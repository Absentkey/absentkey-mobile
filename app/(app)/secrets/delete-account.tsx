import { OtpInput } from '@/components/OtpInput';
import { useAuth } from '@/context';
import {
    cancelAccountDeletion,
    confirmAccountDeletion,
    requestAccountDeletion
} from '@/lib/api/users';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Step = 'info' | 'verify' | 'confirm' | 'scheduled';

export default function DeleteAccountScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, refreshUser } = useAuth();
    const [step, setStep] = useState<Step>(user?.deletionScheduledAt ? 'scheduled' : 'info');
    const [loading, setLoading] = useState(false);
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState<string | null>(null);
    const [showCancelModal, setShowCancelModal] = useState(false);

    const handleRequestCode = async () => {
        setLoading(true);
        setError(null);
        try {
            await requestAccountDeletion();
            setStep('confirm');
        } catch (err: unknown) {
            const errorCode = (err as { code?: string })?.code;
            if (errorCode === 'DELETION_ALREADY_SCHEDULED') {
                setError(t('deleteAccount.alreadyScheduled'));
            } else {
                setError(t('errors.requestFailed'));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmDeletion = async () => {
        const fullCode = code.join('');
        if (fullCode.length !== 6) {
            setError(t('errors.INVALID_CODE'));
            return;
        }

        setLoading(true);
        setError(null);
        Keyboard.dismiss();

        try {
            await confirmAccountDeletion(fullCode);
            await refreshUser();
            setStep('scheduled');
        } catch (err: unknown) {
            const errorCode = (err as { code?: string })?.code;
            if (errorCode === 'INVALID_CODE') {
                setError(t('errors.INVALID_CODE'));
            } else if (errorCode === 'CODE_EXPIRED') {
                setError(t('errors.CODE_EXPIRED'));
            } else {
                setError(t('errors.requestFailed'));
            }
        } finally {
            setLoading(false);
        }
    };

    const handleCancelDeletion = () => {
        setShowCancelModal(true);
    };

    const confirmCancelDeletion = async () => {
        setShowCancelModal(false);
        setLoading(true);
        setError(null);
        try {
            await cancelAccountDeletion();
            await refreshUser();
            router.back();
        } catch (err: unknown) {
            const errorCode = (err as { code?: string })?.code;
            if (errorCode === 'DELETION_NOT_SCHEDULED') {
                setError(t('deleteAccount.notScheduled'));
            } else {
                setError(t('errors.requestFailed'));
            }
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp * 1000).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getDaysRemaining = () => {
        if (!user?.deletionScheduledAt) return 0;
        const now = Date.now();
        const deletionDate = user.deletionScheduledAt * 1000;
        return Math.max(0, Math.ceil((deletionDate - now) / (1000 * 60 * 60 * 24)));
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1 bg-background"
            testID="delete-account-screen"
        >
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16) + 16 }}
                keyboardShouldPersistTaps="handled"
            >
                {/* Error Banner */}
                {error && (
                    <Pressable
                        className="bg-red-50 rounded-xl p-3 mb-4 flex-row items-center border border-red-100"
                        onPress={() => setError(null)}
                    >
                        <Ionicons name="alert-circle" size={18} color="#DC2626" />
                        <Text className="text-red-600 text-sm ml-2 flex-1">{error}</Text>
                        <Ionicons name="close" size={16} color="#DC2626" />
                    </Pressable>
                )}

                {/* Scheduled State - Account already scheduled for deletion */}
                {step === 'scheduled' && user?.deletionScheduledAt && (
                    <View>
                        <View className="bg-red-50 rounded-2xl p-6 mb-4 border border-red-200">
                            <View className="items-center mb-4">
                                <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-3">
                                    <Ionicons name="warning" size={32} color="#DC2626" />
                                </View>
                                <Text className="text-xl font-bold text-red-700 text-center">
                                    {t('deleteAccount.bannerTitle')}
                                </Text>
                            </View>

                            <View className="bg-white rounded-xl p-4 mb-4">
                                <Text className="text-text-secondary text-sm text-center mb-1">
                                    {t('deleteAccount.bannerDaysRemaining', { days: getDaysRemaining() })}
                                </Text>
                                <Text className="text-red-600 text-lg font-bold text-center">
                                    {formatDate(user.deletionScheduledAt)}
                                </Text>
                            </View>

                            <Text className="text-red-700 text-center mb-4">
                                {t('deleteAccount.scheduledMessage', { date: formatDate(user.deletionScheduledAt) })}
                            </Text>
                        </View>

                        <Pressable
                            testID="delete-cancel-button"
                            className="bg-primary rounded-xl p-4 items-center"
                            onPress={handleCancelDeletion}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text className="text-white font-semibold text-base">
                                    {t('deleteAccount.cancelButton')}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                )}

                {/* Step 1: Info */}
                {step === 'info' && (
                    <View>
                        <View className="items-center mb-6">
                            <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-3">
                                <Ionicons name="trash" size={32} color="#DC2626" />
                            </View>
                            <Text className="text-xl font-bold text-text text-center">
                                {t('deleteAccount.screenTitle')}
                            </Text>
                        </View>

                        {/* Warning Box */}
                        <View className="bg-red-50 rounded-xl p-4 mb-4 border border-red-200">
                            <View className="flex-row items-start mb-2">
                                <Ionicons name="warning" size={20} color="#DC2626" style={{ marginTop: 2 }} />
                                <Text className="text-red-700 font-semibold ml-2 flex-1">
                                    {t('deleteAccount.warning')}
                                </Text>
                            </View>
                            <Text className="text-red-600 text-sm leading-5">
                                {t('deleteAccount.warningItems')}
                            </Text>
                        </View>

                        {/* Grace Period Info */}
                        <View className="bg-amber-50 rounded-xl p-4 mb-6 border border-amber-200">
                            <View className="flex-row items-start mb-2">
                                <Ionicons name="time" size={20} color="#D97706" style={{ marginTop: 2 }} />
                                <Text className="text-amber-700 font-semibold ml-2 flex-1">
                                    {t('deleteAccount.gracePeriod')}
                                </Text>
                            </View>
                            <Text className="text-amber-600 text-sm leading-5">
                                {t('deleteAccount.gracePeriodInfo')}
                            </Text>
                        </View>

                        <Pressable
                            testID="delete-info-continue-button"
                            className="bg-red-500 rounded-xl p-4 items-center"
                            onPress={() => setStep('verify')}
                        >
                            <Text className="text-white font-semibold text-base">
                                {t('common.continue')}
                            </Text>
                        </Pressable>
                    </View>
                )}

                {/* Step 2: Verify Identity */}
                {step === 'verify' && (
                    <View>
                        <View className="items-center mb-6">
                            <View className="w-16 h-16 bg-primary/10 rounded-full items-center justify-center mb-3">
                                <Ionicons name="mail" size={32} color="#1E3A5F" />
                            </View>
                            <Text className="text-xl font-bold text-primary text-center px-4">
                                {t('deleteAccount.verifyTitle')}
                            </Text>
                            <Text className="text-text-secondary text-center mt-2">
                                {t('deleteAccount.verifySubtitle')}
                            </Text>
                        </View>

                        <View className="bg-white rounded-xl p-4 mb-4 border border-gray-100">
                            <Text className="text-text-secondary text-sm mb-1">{t('auth.email')}</Text>
                            <Text className="text-text font-medium">{user?.email}</Text>
                        </View>

                        <Pressable
                            testID="delete-send-code-button"
                            className="bg-red-500 rounded-xl p-4 items-center mb-3"
                            onPress={handleRequestCode}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text className="text-white font-semibold text-base">
                                    {t('deleteAccount.sendCode')}
                                </Text>
                            )}
                        </Pressable>

                        <Pressable
                            testID="delete-verify-back-button"
                            className="p-3 items-center"
                            onPress={() => setStep('info')}
                        >
                            <Text className="text-text-secondary">
                                {t('common.goBack')}
                            </Text>
                        </Pressable>
                    </View>
                )}

                {/* Step 3: Confirm with Code */}
                {step === 'confirm' && (
                    <View>
                        <View className="items-center mb-6">
                            <View className="w-16 h-16 bg-red-100 rounded-full items-center justify-center mb-3">
                                <Ionicons name="key" size={32} color="#DC2626" />
                            </View>
                            <Text className="text-xl font-bold text-text text-center">
                                {t('deleteAccount.confirmTitle')}
                            </Text>
                            <Text className="text-text-secondary text-center mt-2">
                                {t('deleteAccount.confirmSubtitle')}
                            </Text>
                        </View>

                        <View className="mb-4">
                            <Text className="text-text font-medium mb-2">
                                {t('deleteAccount.codeLabel')}
                            </Text>
                            <OtpInput
                                value={code}
                                onChange={setCode}
                                testID="delete-code-input"
                                autoFocus
                            />
                        </View>

                        <Pressable
                            testID="delete-confirm-button"
                            className="bg-red-500 rounded-xl p-4 items-center mb-3"
                            onPress={handleConfirmDeletion}
                            disabled={loading || code.join('').length !== 6}
                            style={{ opacity: code.join('').length !== 6 ? 0.5 : 1 }}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text className="text-white font-semibold text-base">
                                    {t('deleteAccount.confirmButton')}
                                </Text>
                            )}
                        </Pressable>

                        <Pressable
                            testID="delete-confirm-back-button"
                            className="p-3 items-center"
                            onPress={() => {
                                setCode(['', '', '', '', '', '']);
                                setStep('verify');
                            }}
                        >
                            <Text className="text-text-secondary">
                                {t('common.goBack')}
                            </Text>
                        </Pressable>
                    </View>
                )}
            </ScrollView>

            {/* Cancel Deletion Confirmation Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showCancelModal}
                onRequestClose={() => setShowCancelModal(false)}
            >
                <Pressable
                    className="flex-1 bg-black/50 justify-center items-center p-6"
                    onPress={() => setShowCancelModal(false)}
                >
                    <Pressable
                        testID="cancel-deletion-modal"
                        className="bg-white rounded-2xl w-full p-6 shadow-xl"
                        onPress={(e) => e.stopPropagation()}
                    >
                        <View className="items-center mb-4">
                            <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center mb-4">
                                <Ionicons name="shield-checkmark" size={24} color="#1E3A5F" />
                            </View>
                            <Text className="text-xl font-bold text-gray-900 text-center">
                                {t('deleteAccount.cancelTitle')}
                            </Text>
                        </View>

                        <Text className="text-gray-600 text-center leading-6 mb-6">
                            {t('deleteAccount.cancelMessage')}
                        </Text>

                        <View className="flex-row gap-3">
                            <Pressable
                                testID="cancel-deletion-modal-cancel"
                                className="flex-1 bg-gray-100 rounded-xl p-4 items-center active:bg-gray-200"
                                onPress={() => setShowCancelModal(false)}
                            >
                                <Text className="text-gray-700 font-semibold text-base">
                                    {t('common.cancel')}
                                </Text>
                            </Pressable>

                            <Pressable
                                testID="cancel-deletion-modal-confirm"
                                className="flex-1 bg-primary rounded-xl p-4 items-center shadow-sm active:bg-primary/90"
                                onPress={confirmCancelDeletion}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="white" />
                                ) : (
                                    <Text className="text-white font-semibold text-base">
                                        {t('deleteAccount.cancelButton')}
                                    </Text>
                                )}
                            </Pressable>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        </KeyboardAvoidingView>
    );
}
