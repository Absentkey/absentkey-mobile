import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';

interface DecryptingAnimationProps {
    /** Text to show below animation */
    label?: string;
}

/**
 * A cool decrypting animation with a pulsing lock icon.
 * Used while secret content is being decrypted.
 */
export function DecryptingAnimation({
    label = 'Decrypting...',
}: DecryptingAnimationProps) {
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;

    // Pulse animation for the lock icon
    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.15,
                    duration: 400,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 400,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [pulseAnim]);

    // Rotate animation for visual effect
    useEffect(() => {
        const rotate = Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 1700,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        rotate.start();
        return () => rotate.stop();
    }, [rotateAnim]);

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View className="items-center py-8">
            {/* Animated lock with rotating ring */}
            <View className="relative items-center justify-center w-14 h-14">
                {/* Rotating ring */}
                <Animated.View
                    style={{
                        transform: [{ rotate: spin }],
                        position: 'absolute',
                    }}
                    className="w-14 h-14 rounded-full border-2 border-dashed border-primary"
                />
                {/* Pulsing lock icon */}
                <Animated.View
                    style={{ transform: [{ scale: pulseAnim }] }}
                >
                    <Ionicons name="lock-open-outline" size={32} color="#1E3A5F" />
                </Animated.View>
            </View>

            {/* Label */}
            <Text className="text-primary font-semibold mt-2">{label}</Text>
        </View>
    );
}
