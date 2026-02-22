import { useEffect, useRef } from 'react';
import { Animated, type ViewStyle } from 'react-native';

interface SkeletonBoxProps {
    className?: string;
    style?: ViewStyle;
}

/**
 * Animated skeleton placeholder with pulse animation.
 * Use className for sizing (e.g., "h-8 w-3/4 rounded").
 * The pulse animation (opacity 0.3 <-> 0.7) is built-in.
 */
export function SkeletonBox({ className = '', style }: SkeletonBoxProps) {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.7,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[{ opacity }, style]}
            className={`bg-gray-200 ${className}`}
        />
    );
}
