import { useEffect, useRef } from "react";
import { Animated, type ViewStyle } from "react-native";
interface SkeletonBoxProps {
  className?: string;
  style?: ViewStyle;
}
export function SkeletonBox({ className = "", style }: SkeletonBoxProps) {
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
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);
  return (
    <Animated.View
      style={[
        {
          opacity,
        },
        style,
      ]}
      className={`bg-gray-200 ${className}`}
    />
  );
}
