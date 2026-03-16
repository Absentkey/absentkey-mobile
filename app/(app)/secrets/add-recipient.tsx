import { useAuth } from '@/context';
import { usePaywallGuard } from '@/hooks/usePaywallGuard';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { setFlashMessage } from '@/lib/flash-message';
import { addRecipient } from '@/lib/api/recipients';
import { getContacts } from '@/lib/api/contacts';
import { getSecret } from '@/lib/api/secrets';
import { getUserPublicKey } from '@/lib/api/users';
import {
    encryptEscrowKey,
    fromBase64,
    initCrypto,
    toBase64,
    unsealContentKey,
} from '@/lib/crypto';
import { getPrivateKey, getPublicKey } from '@/lib/secure-store';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function isValidEmail(email: string): boolean {
    return EMAIL_REGEX.test(email);
}

const TIMEOUT_PRESETS = [
    { days: 0, labelKey: 'recipients.timeoutAlwaysAvailable', descKey: 'recipients.timeoutAlwaysAvailableDesc' },
    { days: 1, labelKey: 'recipients.timeoutOneDay', descKey: 'recipients.timeoutOneDayDesc' },
    { days: 7, labelKey: 'recipients.timeoutOneWeek', descKey: 'recipients.timeoutOneWeekDesc' },
    { days: 30, labelKey: 'recipients.timeoutOneMonth', descKey: 'recipients.timeoutOneMonthDesc' },
];

// ─── Step 1: Add a Trusted Contact ──────────────────────────────────
function AddRecipientStep1({
    email,
    setEmail,
    onContinue,
    contacts,
}: {
    email: string;
    setEmail: (v: string) => void;
    onContinue: () => void;
    contacts: string[];
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    const [isFocused, setIsFocused] = useState(false);

    const filteredContacts = useMemo(
        () => (contacts ?? []).filter((c) =>
            c.toLowerCase().includes(email.toLowerCase().trim())
        ),
        [contacts, email]
    );

    const showDropdown = isFocused
        && filteredContacts.length > 0
        && !(filteredContacts.length === 1 && email.toLowerCase().trim() === filteredContacts[0].toLowerCase());

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ flexGrow: 1, padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            {/* Hero Section */}
            <View className="items-center mb-8">
                <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
                    <Ionicons name="people" size={32} color="#3B82F6" />
                </View>
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('recipients.step1Title')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('recipients.step1Subtitle')}
                </Text>
            </View>

            {/* Email Input with Contacts Dropdown */}
            <View className="mb-4">
                <Text className="text-text-secondary mb-2">{t('recipients.emailLabel')}</Text>
                <View className="relative">
                    <TextInput
                        testID="recipient-email-input"
                        className="bg-white border border-gray-200 rounded-lg p-4 pr-10 text-text"
                        placeholder={t('recipients.emailPlaceholder')}
                        value={email}
                        onChangeText={setEmail}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => {
                            // Delay to allow tap on suggestion to register
                            setTimeout(() => setIsFocused(false), 200);
                        }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoFocus
                    />
                    {email.length > 0 && (
                        <Pressable
                            testID="email-clear-button"
                            className="absolute right-3 top-4"
                            hitSlop={12}
                            onPress={() => setEmail('')}
                        >
                            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
                        </Pressable>
                    )}
                </View>
                {showDropdown && (
                    <View className="bg-white border border-gray-200 rounded-lg mt-1 max-h-48">
                        <ScrollView keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                            {filteredContacts.map((contact, index) => (
                                <Pressable
                                    key={contact}
                                    testID={`contact-suggestion-${index}`}
                                    className="p-3 border-b border-gray-100"
                                    onPress={() => {
                                        setEmail(contact);
                                        setIsFocused(false);
                                    }}
                                >
                                    <Text className="text-text" numberOfLines={1} ellipsizeMode="middle">{contact}</Text>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                )}
            </View>

            {/* Education Card */}
            <View className="bg-blue-50 rounded-lg p-4 mb-6">
                <View className="flex-row items-center mb-3">
                    <Ionicons name="information-circle" size={20} color="#3B82F6" />
                    <Text className="text-blue-800 font-semibold ml-2">
                        {t('recipients.whatHappensNext')}
                    </Text>
                </View>
                <View>
                    <View className="flex-row items-center">
                        <Ionicons name="mail-outline" size={16} color="#3B82F6" />
                        <Text className="text-blue-700 text-sm ml-2">{t('recipients.whatHappensInvite')}</Text>
                    </View>
                    <View className="flex-row items-center mt-2">
                        <Ionicons name="shield-checkmark-outline" size={16} color="#3B82F6" />
                        <Text className="text-blue-700 text-sm ml-2">{t('recipients.whatHappensEncrypted')}</Text>
                    </View>
                    <View className="flex-row items-center mt-2">
                        <Ionicons name="hand-right-outline" size={16} color="#3B82F6" />
                        <Text className="text-blue-700 text-sm ml-2">{t('recipients.whatHappensDecide')}</Text>
                    </View>
                </View>
            </View>

            {/* Spacer */}
            <View className="flex-1" />

            {/* Continue Button */}
            <View className="mb-4" style={{ paddingBottom: insets.bottom }}>
                <Pressable
                    testID="continue-button"
                    className={`rounded-lg p-4 items-center ${!email.trim() || !isValidEmail(email.trim()) ? 'bg-gray-300' : 'bg-primary'}`}
                    disabled={!email.trim() || !isValidEmail(email.trim())}
                    onPress={onContinue}
                >
                    <Text className="text-white font-semibold text-lg">{t('common.continue')}</Text>
                </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}

// ─── Step 2: Set Your Response Window ────────────────────────────────
function AddRecipientStep2({
    timeoutDays,
    setTimeoutDays,
    customDays,
    setCustomDays,
    onSubmit,
    isLoading,
    error,
}: {
    timeoutDays: number;
    setTimeoutDays: (v: number) => void;
    customDays: number | null;
    setCustomDays: (v: number | null) => void;
    onSubmit: () => void;
    isLoading: boolean;
    error: string | null;
}) {
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    return (
        <KeyboardAwareScrollView
            className="flex-1 bg-background"
            contentContainerStyle={{ flexGrow: 1, padding: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            extraScrollHeight={20}
            enableOnAndroid={true}
        >
            {/* Hero Section */}
            <View className="items-center mb-8">
                <View className="w-16 h-16 rounded-full bg-amber-50 items-center justify-center mb-4">
                    <Ionicons name="time" size={32} color="#F59E0B" />
                </View>
                <Text className="text-2xl font-bold text-text text-center mb-2">
                    {t('recipients.step2Title')}
                </Text>
                <Text className="text-text-secondary text-center">
                    {t('recipients.step2Subtitle')}
                </Text>
            </View>

            {/* Safety Net Education Card */}
            <View className="bg-amber-50 rounded-lg p-4 mb-6">
                <View className="flex-row items-center mb-3">
                    <Ionicons name="shield-checkmark" size={20} color="#F59E0B" />
                    <Text className="text-amber-800 font-semibold ml-2">{t('recipients.safetyNet')}</Text>
                </View>
                <Text className="text-amber-700 text-sm">{t('recipients.safetyNetDescription')}</Text>
            </View>

            {/* Error Banner */}
            {error && (
                <View className="bg-red-50 p-3 rounded-lg mb-4 flex-row items-center">
                    <Ionicons name="alert-circle" size={20} color="#EF4444" />
                    <Text className="text-red-600 ml-2 flex-1">{error}</Text>
                </View>
            )}

            {/* Timeout Preset Cards */}
            {TIMEOUT_PRESETS.map((preset) => (
                <Pressable
                    key={preset.days}
                    testID={`timeout-${preset.days}-days`}
                    className={`border rounded-lg p-4 mb-3 ${
                        timeoutDays === preset.days && customDays === null
                            ? 'border-primary bg-primary/5'
                            : 'border-gray-200 bg-white'
                    }`}
                    onPress={() => { setTimeoutDays(preset.days); setCustomDays(null); }}
                    disabled={isLoading}
                >
                    <Text className={`font-semibold ${timeoutDays === preset.days && customDays === null ? 'text-primary' : 'text-text'}`}>
                        {t(preset.labelKey)}
                    </Text>
                    <Text className="text-text-secondary text-sm mt-1">{t(preset.descKey)}</Text>
                </Pressable>
            ))}

            {/* Custom Card */}
            <Pressable
                testID="timeout-custom"
                className={`border rounded-lg p-4 mb-3 ${
                    customDays !== null ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'
                }`}
                onPress={() => { setCustomDays(customDays ?? 14); setTimeoutDays(customDays ?? 14); }}
                disabled={isLoading}
            >
                <Text className={`font-semibold ${customDays !== null ? 'text-primary' : 'text-text'}`}>
                    {t('recipients.timeoutCustom')}
                </Text>
                <Text className="text-text-secondary text-sm mt-1">{t('recipients.timeoutCustomDesc')}</Text>
                {customDays !== null && (
                    <View className="mt-3">
                        <Text className="text-text-secondary text-sm mb-1">{t('recipients.timeoutCustomDays')}</Text>
                        <TextInput
                            testID="custom-days-input"
                            className="bg-white border border-gray-200 rounded-lg p-3 text-text"
                            keyboardType="number-pad"
                            value={String(customDays)}
                            onChangeText={(text) => {
                                const num = parseInt(text, 10);
                                if (!isNaN(num) && num >= 0 && num <= 365) {
                                    setCustomDays(num);
                                    setTimeoutDays(num);
                                } else if (text === '') {
                                    setCustomDays(0);
                                    setTimeoutDays(0);
                                }
                            }}
                        />
                    </View>
                )}
            </Pressable>

            {/* Spacer */}
            <View className="flex-1" />

            {/* Submit Button */}
            <View className="mb-4" style={{ paddingBottom: insets.bottom }}>
                <Pressable
                    testID="add-recipient-button"
                    className={`rounded-lg p-4 items-center flex-row justify-center ${
                        isLoading ? 'bg-gray-300' : 'bg-primary'
                    }`}
                    disabled={isLoading}
                    onPress={onSubmit}
                >
                    {isLoading ? (
                        <>
                            <ActivityIndicator size="small" color="white" />
                            <Text className="text-white font-semibold text-lg ml-2">{t('common.loading')}</Text>
                        </>
                    ) : (
                        <>
                            <Ionicons name="person-add" size={20} color="white" />
                            <Text className="text-white font-semibold text-lg ml-2">{t('recipients.addButton')}</Text>
                        </>
                    )}
                </Pressable>
            </View>
        </KeyboardAwareScrollView>
    );
}

// ─── Main Screen ─────────────────────────────────────────────────────
export default function AddRecipientScreen() {
    const { t } = useTranslation();
    const { user, privateKeyHash } = useAuth();
    const { secretId } = useLocalSearchParams<{ secretId: string }>();
    const navigation = useNavigation();

    const [step, setStep] = useState<1 | 2>(1);
    const [email, setEmail] = useState('');
    const [timeoutDays, setTimeoutDays] = useState(7);
    const [customDays, setCustomDays] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [contacts, setContacts] = useState<string[]>([]);

    const { showContent } = usePaywallGuard();

    useEffect(() => {
        let cancelled = false;
        getContacts()
            .then((result) => {
                if (!cancelled && Array.isArray(result?.contacts)) {
                    setContacts(result.contacts);
                }
            })
            .catch(() => {
                // Silently fail — dropdown just won't show suggestions
            });
        return () => { cancelled = true; };
    }, []);

    // Dynamic header title + back button based on step
    useLayoutEffect(() => {
        navigation.setOptions({
            title: t('secrets.stepOf', { current: step, total: 2 }),
            ...(step === 1 && {
                headerLeft: () => (
                    <Pressable onPress={() => router.back()} hitSlop={10}>
                        <Ionicons name="close" size={30} className="m-1" color="#1E3A5F" />
                    </Pressable>
                ),
            }),
            ...(step === 2 && {
                headerLeft: () => (
                    <Pressable onPress={() => setStep(1)} hitSlop={10}>
                        <Ionicons name="arrow-back" size={30} className="m-1" color="#1E3A5F" />
                    </Pressable>
                ),
            }),
        });
    }, [step, navigation, t]);

    async function handleAddRecipient() {
        if (!email.trim() || !isValidEmail(email.trim())) {
            setError(t('recipients.invalidEmail'));
            return;
        }

        if (!secretId || !user?.id) {
            setError(t('common.error'));
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            await initCrypto();

            // Get recipient's public key (may not exist)
            const recipientKeyResult = await getUserPublicKey(email.trim().toLowerCase());

            let encryptedEscrowKey: string | undefined;

            if (recipientKeyResult?.publicKey) {
                // Recipient has a keypair - encrypt escrow key now
                // 1. Get secret first to check if locked
                const secret = await getSecret(secretId, privateKeyHash || '');

                // Check if secret is locked (API determines this)
                if (secret.isLocked) {
                    throw new Error(t('secrets.lockedError'));
                }

                // 2. Get our keys
                const privateKeyBase64 = await getPrivateKey(user.id);
                const publicKeyBase64 = await getPublicKey(user.id);
                if (!privateKeyBase64 || !publicKeyBase64) {
                    throw new Error(t('errors.keysNotFound'));
                }

                const privateKey = fromBase64(privateKeyBase64);
                const publicKey = fromBase64(publicKeyBase64);

                // 3. Decrypt content key
                const sealedContentKey = fromBase64(secret.encryptedContentKey);
                const contentKey = unsealContentKey(sealedContentKey, publicKey, privateKey);

                // 4. Encrypt content key for recipient
                const recipientPublicKey = fromBase64(recipientKeyResult.publicKey);
                const escrowKey = encryptEscrowKey(contentKey, recipientPublicKey, privateKey);
                encryptedEscrowKey = toBase64(escrowKey);

                // Wipe key material
                contentKey.fill(0);
                privateKey.fill(0);
            }

            // Add recipient (with or without escrow key)
            const result = await addRecipient(secretId, {
                email: email.trim().toLowerCase(),
                timeoutDays,
                encryptedEscrowKey,
            });

            // Set flash message for secret detail page to display
            if (result.status === 'ready') {
                setFlashMessage('success', t('recipients.addedReady'));
            } else if (result.status === 'recipient_pending_accept') {
                setFlashMessage('success', t('recipients.addedRecipientPendingAccept'));
            } else if (result.status === 'recipient_pending_key') {
                setFlashMessage('success', t('recipients.addedRecipientPendingKey'));
            } else if (result.status === 'recipient_invited') {
                setFlashMessage('success', t('recipients.addedRecipientInvited'));
            }

            // Navigate back immediately — secret detail shows the success banner
            router.back();

        } catch (err) {
            console.warn('[AddRecipient]', err);
            setError(err instanceof Error ? err.message : t('common.error'));
        } finally {
            setIsLoading(false);
        }
    }

    if (!showContent) return <FullScreenLoader />;

    // Step 1: Add a Trusted Contact
    if (step === 1) {
        return (
            <AddRecipientStep1
                email={email}
                setEmail={(text) => {
                    setEmail(text);
                    setError(null);
                }}
                onContinue={() => setStep(2)}
                contacts={contacts}
            />
        );
    }

    // Step 2: Set Your Response Window
    return (
        <AddRecipientStep2
            timeoutDays={timeoutDays}
            setTimeoutDays={setTimeoutDays}
            customDays={customDays}
            setCustomDays={setCustomDays}
            onSubmit={handleAddRecipient}
            isLoading={isLoading}
            error={error}
        />
    );
}
