import { useEffect, useState } from 'react';
import { Text, TextProps, View } from 'react-native';

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

interface CharState {
    char: string;
    revealed: boolean;
}

interface DecryptTextProps extends Omit<TextProps, 'children'> {
    /** The final text to reveal */
    text: string;
    /** Animation duration in ms (default: 1500) */
    duration?: number;
    /** Delay before starting animation in ms (default: 0) */
    delay?: number;
    /** Whether to start the animation (default: true) */
    animate?: boolean;
    /** Class for scrambled/encrypted characters */
    scrambledClassName?: string;
}

/**
 * A text component that animates like it's being decrypted.
 * Characters start as random symbols and gradually reveal the actual text.
 */
export function DecryptText({
    text,
    duration = 1500,
    delay = 0,
    animate = true,
    className,
    scrambledClassName = 'text-primary/40',
    ...props
}: DecryptTextProps) {
    const [chars, setChars] = useState<CharState[]>(() =>
        text.split('').map((char) => ({
            char: char === ' ' ? ' ' : (animate ? getRandomChar() : char),
            revealed: !animate || char === ' ',
        }))
    );
    const [hasStarted, setHasStarted] = useState(false);

    useEffect(() => {
        if (!animate) {
            setChars(text.split('').map((char) => ({ char, revealed: true })));
            return;
        }

        // Delay before starting
        const delayTimer = setTimeout(() => {
            setHasStarted(true);
        }, delay);

        return () => clearTimeout(delayTimer);
    }, [animate, delay, text]);

    useEffect(() => {
        if (!hasStarted || !animate) return;

        const intervalTime = 50; // Update every 50ms
        const totalIterations = duration / intervalTime;
        const revealPerIteration = text.length / totalIterations;

        let currentIteration = 0;
        let revealedCount = 0;

        const interval = setInterval(() => {
            currentIteration++;
            revealedCount = Math.min(
                text.length,
                Math.floor(currentIteration * revealPerIteration)
            );

            setChars(
                text.split('').map((char, index) => {
                    if (char === ' ') return { char: ' ', revealed: true };
                    if (index < revealedCount) return { char, revealed: true };
                    return { char: getRandomChar(), revealed: false };
                })
            );

            if (revealedCount >= text.length) {
                clearInterval(interval);
                setChars(text.split('').map((char) => ({ char, revealed: true })));
            }
        }, intervalTime);

        return () => clearInterval(interval);
    }, [hasStarted, animate, text, duration]);

    return (
        <View className="flex-row flex-wrap">
            <Text className={className} {...props}>
                {chars.map((charState, index) => (
                    <Text
                        key={index}
                        className={charState.revealed ? undefined : scrambledClassName}
                        style={!charState.revealed ? { fontWeight: '800' } : undefined}
                    >
                        {charState.char}
                    </Text>
                ))}
            </Text>
        </View>
    );
}

function getRandomChar(): string {
    return CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
}
