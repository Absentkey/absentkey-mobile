import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Platform, TextInput, View, Text } from 'react-native';

interface OtpInputProps {
    value: string[];
    onChange: (value: string[]) => void;
    length?: number;
    autoFocus?: boolean;
    testID?: string;
}

export interface OtpInputRef {
    focusFirst: () => void;
}

/**
 * OTP input using a single hidden TextInput for reliable typing, deletion,
 * and paste handling. The visible digit boxes are purely visual.
 */
export const OtpInput = forwardRef<OtpInputRef, OtpInputProps>(function OtpInput(
    { value, onChange, length = 6, autoFocus = true, testID },
    ref,
) {
    const inputRef = useRef<TextInput>(null);
    const [focused, setFocused] = useState(false);

    useImperativeHandle(ref, () => ({
        focusFirst: () => {
            inputRef.current?.focus();
        },
    }));

    // Derive the flat string from the value array for the hidden input
    const text = value.join('');

    function handleChangeText(input: string) {
        const digits = input.replace(/[^0-9]/g, '').slice(0, length);
        const newValue = Array.from({ length }, (_, i) => digits[i] ?? '');
        onChange(newValue);
    }

    // The index of the next empty box (i.e. where the cursor logically is)
    const activeIndex = Math.min(text.replace(/\s/g, '').length, length - 1);

    return (
        <View className="relative">
            {/* Visual digit boxes (behind the input) */}
            <View className="flex-row justify-between" pointerEvents="none">
                {value.map((digit, index) => {
                    const isActive = focused && index === activeIndex;
                    return (
                        <View
                            key={index}
                            testID={testID ? `${testID}-${index}` : undefined}
                            className={`w-12 h-14 border-2 rounded-xl items-center justify-center bg-surface ${
                                isActive
                                    ? 'border-primary bg-background'
                                    : digit
                                      ? 'border-primary bg-background'
                                      : 'border-border'
                            }`}
                        >
                            <Text className="text-2xl font-bold text-text">
                                {digit}
                            </Text>
                            {isActive && !digit && (
                                <View className="absolute w-0.5 h-6 bg-primary rounded-full" />
                            )}
                        </View>
                    );
                })}
            </View>

            {/* Full-size transparent TextInput on top — receives all touch/long-press/paste */}
            <TextInput
                ref={inputRef}
                value={text}
                onChangeText={handleChangeText}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                keyboardType="number-pad"
                maxLength={length}
                autoFocus={autoFocus}
                caretHidden
                autoCorrect={false}
                spellCheck={false}
                contextMenuHidden={false}
                textContentType="oneTimeCode"
                autoComplete={Platform.select({
                    android: 'sms-otp' as const,
                    default: 'one-time-code' as const,
                })}
                testID={testID}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    opacity: 0.01,
                    fontSize: 1,
                }}
            />
        </View>
    );
});
