import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from 'react-native';

interface VerifyWordsProps {
    mnemonic: string;
    confirmIndices: number[];
    onVerified: () => void;
    isLoading: boolean;
    externalError?: string | null;
}

export function VerifyWords({
    mnemonic,
    confirmIndices,
    onVerified,
    isLoading,
    externalError,
}: VerifyWordsProps) {
    const { t } = useTranslation();
    const [userInputs, setUserInputs] = useState<string[]>(
        confirmIndices.map(() => ''),
    );
    const [validationError, setValidationError] = useState<string | null>(null);

    const words = mnemonic.split(' ');
    const confirmWords = confirmIndices.map((i) => ({
        index: i,
        word: words[i] || '',
    }));

    const error = validationError || externalError;

    function handleConfirm() {
        setValidationError(null);
        for (let i = 0; i < confirmWords.length; i++) {
            if (
                userInputs[i].toLowerCase().trim() !==
                confirmWords[i].word.toLowerCase()
            ) {
                setValidationError(t('recovery.invalidWord'));
                return;
            }
        }
        onVerified();
    }

    return (
        <>
            {error && (
                <View className="bg-red-50 p-3 rounded-lg mb-4">
                    <Text className="text-red-600">{error}</Text>
                </View>
            )}

            {confirmWords.map((cw, idx) => (
                <View key={cw.index} className="mb-4">
                    <Text className="text-text-secondary mb-1">
                        {t('recovery.wordNumber', { number: cw.index + 1 })}
                    </Text>
                    <TextInput
                        testID={`confirm-word-${idx}`}
                        className="bg-white border border-gray-200 rounded-xl p-4 text-text"
                        placeholder={t('recovery.enterWordPlaceholder', {
                            number: cw.index + 1,
                        })}
                        placeholderTextColor="#9CA3AF"
                        value={userInputs[idx]}
                        onChangeText={(text) => {
                            const newInputs = [...userInputs];
                            newInputs[idx] = text;
                            setUserInputs(newInputs);
                            setValidationError(null);
                        }}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>
            ))}

            <Pressable
                testID="confirm-continue-button"
                className={`rounded-xl p-4 items-center mt-4 ${isLoading ? 'bg-gray-300' : 'bg-primary'}`}
                onPress={handleConfirm}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text className="text-white font-semibold text-lg">
                        {t('recovery.confirm')}
                    </Text>
                )}
            </Pressable>
        </>
    );
}
