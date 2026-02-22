import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { useAuth } from '@/context/auth-context';
import { getUserPublicKey } from '@/lib/api/users';
import { setRecipientEscrow } from '@/lib/api/recipients';
import { getSecret } from '@/lib/api/secrets';
import {
    encryptEscrowKey,
    fromBase64,
    initCrypto,
    toBase64,
    unsealContentKey,
} from '@/lib/crypto';
import { getPrivateKey, getPublicKey } from '@/lib/secure-store';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Status = 'loading' | 'ready' | 'encrypting' | 'success' | 'error';

export default function CompleteSharingScreen() {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const { user, privateKeyHash } = useAuth();
    const { secretId, recipientId, recipientEmail } = useLocalSearchParams<{
        secretId: string;
        recipientId: string;
        recipientEmail: string;
    }>();

    const [status, setStatus] = useState<Status>('loading');
    const [error, setError] = useState<string | null>(null);

    const decodedEmail = recipientEmail ? decodeURIComponent(recipientEmail) : '';

    useEffect(() => {
        // Validate params
        if (!secretId || !recipientId || !recipientEmail) {
            setError(t('common.error'));
            setStatus('error');
            return;
        }
        setStatus('ready');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [secretId, recipientId, recipientEmail]);

    async function handleCompleteSharing() {
        if (!secretId || !recipientId || !user?.id) {
            setError(t('common.error'));
            setStatus('error');
            return;
        }

        setStatus('encrypting');
        setError(null);

        try {
            await initCrypto();

            // 1. Get secret first to check if locked
            const secret = await getSecret(secretId, privateKeyHash || '');

            // Check if secret is locked (API determines this)
            if (secret.isLocked) {
                throw new Error(t('secrets.lockedError'));
            }

            // 2. Get recipient's public key
            const recipientKeyResult = await getUserPublicKey(decodedEmail);
            if (!recipientKeyResult?.publicKey) {
                throw new Error(t('recipients.recipientNotReady'));
            }

            // 3. Get our keys
            const privateKeyBase64 = await getPrivateKey(user.id);
            const publicKeyBase64 = await getPublicKey(user.id);
            if (!privateKeyBase64 || !publicKeyBase64) {
                throw new Error(t('errors.keysNotFound'));
            }

            const privateKey = fromBase64(privateKeyBase64);
            const publicKey = fromBase64(publicKeyBase64);

            // 4. Decrypt content key
            const sealedContentKey = fromBase64(secret.encryptedContentKey);
            const contentKey = unsealContentKey(sealedContentKey, publicKey, privateKey);

            // 5. Encrypt content key for recipient
            const recipientPublicKey = fromBase64(recipientKeyResult.publicKey);
            const escrowKey = encryptEscrowKey(contentKey, recipientPublicKey, privateKey);
            const encryptedEscrowKey = toBase64(escrowKey);

            // 6. Send to server
            await setRecipientEscrow(secretId, recipientId, encryptedEscrowKey);

            setStatus('success');

            // Go back after a short delay
            setTimeout(() => {
                router.back();
            }, 1500);

        } catch (err) {
            console.error('[CompleteSharing]', err);
            setError(err instanceof Error ? err.message : t('common.error'));
            setStatus('error');
        }
    }

    // Loading state
    if (status === 'loading') {
        return <FullScreenLoader />;
    }

    // Success state
    if (status === 'success') {
        return (
            <View testID="sharing-complete-screen" className="flex-1 bg-background items-center justify-center p-6">
                <View className="bg-green-100 rounded-full p-6 mb-4">
                    <Ionicons name="checkmark-circle" size={64} color="#10B981" />
                </View>
                <Text testID="sharing-complete-text" className="text-2xl font-bold text-text text-center mb-2">
                    {t('recipients.sharingComplete')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('recipients.sharingCompleteDescription', { email: decodedEmail })}
                </Text>
            </View>
        );
    }

    // Encrypting state
    if (status === 'encrypting') {
        return (
            <View className="flex-1 bg-background items-center justify-center p-6">
                <ActivityIndicator size="large" color="#1E3A5F" />
                <Text className="text-text-secondary mt-4">
                    {t('recipients.encryptingEscrow')}
                </Text>
            </View>
        );
    }

    // Ready state or Error state with retry
    return (
        <View className="flex-1 bg-background p-6" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            {/* Header */}
            <View className="items-center mt-8 mb-8">
                <View className="bg-blue-100 rounded-full p-4 mb-4">
                    <Ionicons name="key" size={48} color="#3B82F6" />
                </View>
                <Text className="text-text-secondary text-center">
                    {t('recipients.completeSharingDescription', { email: decodedEmail })}
                </Text>
            </View>

            {/* Error message */}
            {error && (
                <View className="bg-red-50 p-4 rounded-xl mb-6 flex-row items-start">
                    <Ionicons name="alert-circle" size={20} color="#EF4444" />
                    <Text className="text-red-600 ml-2 flex-1">{error}</Text>
                </View>
            )}

            {/* Info box */}
            <View className="bg-blue-50 p-4 rounded-xl mb-8">
                <View className="flex-row items-start">
                    <Ionicons name="shield-checkmark" size={20} color="#3B82F6" />
                    <View className="ml-3 flex-1">
                        <Text className="text-blue-800 font-medium mb-1">
                            {t('recipients.e2eInfo')}
                        </Text>
                        <Text className="text-blue-700 text-sm">
                            {t('recipients.e2eInfoDescription')}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Action buttons */}
            <View className="flex-1 justify-end">
                <Pressable
                    testID="complete-sharing-button"
                    className="bg-primary rounded-xl p-4 items-center flex-row justify-center mb-4"
                    onPress={handleCompleteSharing}
                >
                    <Ionicons name="lock-closed" size={20} color="white" />
                    <Text className="text-white font-semibold text-lg ml-2">
                        {t('recipients.completeSharing')}
                    </Text>
                </Pressable>

                <Pressable
                    className="rounded-xl p-4 items-center"
                    onPress={() => router.back()}
                >
                    <Text className="text-text-secondary font-medium">
                        {t('common.cancel')}
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}
