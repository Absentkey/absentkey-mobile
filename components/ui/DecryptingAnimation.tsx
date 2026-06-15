import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, Easing, Text, View } from "react-native";
export type DecryptStage = "downloading" | "reading" | "decrypting" | "done";
const STAGE_ICONS: Record<DecryptStage, keyof typeof Ionicons.glyphMap> = {
  downloading: "cloud-download-outline",
  reading: "folder-open-outline",
  decrypting: "lock-open-outline",
  done: "checkmark-circle-outline",
};
interface DecryptingAnimationProps {
  stage?: DecryptStage;
  label?: string;
}
export function DecryptingAnimation({
  stage = "decrypting",
  label = "Decrypting...",
}: DecryptingAnimationProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const currentOpacity = useRef(new Animated.Value(1)).current;
  const outgoingOpacity = useRef(new Animated.Value(0)).current;
  const prevStageRef = useRef(stage);
  const outgoingIconRef = useRef(STAGE_ICONS[stage]);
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
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);
  useEffect(() => {
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1700,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    rotate.start();
    return () => rotate.stop();
  }, [rotateAnim]);
  useEffect(() => {
    if (stage !== prevStageRef.current) {
      outgoingIconRef.current = STAGE_ICONS[prevStageRef.current];
      prevStageRef.current = stage;
      outgoingOpacity.setValue(1);
      currentOpacity.setValue(0);
      Animated.parallel([
        Animated.timing(outgoingOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(currentOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [stage, outgoingOpacity, currentOpacity]);
  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });
  const currentIcon = STAGE_ICONS[stage];
  return (
    <View className="items-center py-8">
      {}
      <View className="relative items-center justify-center w-14 h-14">
        {}
        <Animated.View
          style={{
            transform: [
              {
                rotate: spin,
              },
            ],
            position: "absolute",
          }}
          className="w-14 h-14 rounded-full border-2 border-dashed border-primary"
        />
        {}
        <Animated.View
          style={{
            transform: [
              {
                scale: pulseAnim,
              },
            ],
          }}
        >
          {}
          <Animated.View
            style={{
              opacity: outgoingOpacity,
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={outgoingIconRef.current}
              size={32}
              color={COLORS.primary}
            />
          </Animated.View>
          {}
          <Animated.View
            style={{
              opacity: currentOpacity,
            }}
          >
            <Ionicons name={currentIcon} size={32} color={COLORS.primary} />
          </Animated.View>
        </Animated.View>
      </View>

      {}
      <Text className="text-primary font-semibold mt-2">{label}</Text>
    </View>
  );
}
