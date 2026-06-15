import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Animated, Text, View } from "react-native";
const MIN_STEP_MS = 500;
interface SteppedProgressLoaderProps {
  steps: string[];
  activeStep?: number;
  skippedSteps?: Set<number>;
  onAllDone?: () => void;
}
type StepStatus = "completed" | "active" | "pending" | "skipped";
function StepRow({ label, status }: { label: string; status: StepStatus }) {
  const scale = useRef(
    new Animated.Value(status === "completed" ? 1 : 0),
  ).current;
  const prevStatus = useRef(status);
  useEffect(() => {
    if (status === "completed" && prevStatus.current !== "completed") {
      scale.setValue(0);
      Animated.spring(scale, {
        toValue: 1,
        tension: 200,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
    prevStatus.current = status;
  }, [status, scale]);
  return (
    <View className="flex-row items-center py-2.5">
      {}
      <View className="w-7 items-center">
        {status === "completed" ? (
          <Animated.View
            style={{
              transform: [
                {
                  scale,
                },
              ],
            }}
          >
            <Ionicons
              name="checkmark-circle"
              size={22}
              color={COLORS.success}
            />
          </Animated.View>
        ) : status === "active" ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <View className="w-[22px] h-[22px] rounded-full border-2 border-gray-300" />
        )}
      </View>
      {}
      <Text
        className={`ml-3 text-base ${status === "completed" ? "text-green-600 font-medium" : status === "active" ? "text-text font-semibold" : "text-gray-400"}`}
      >
        {label}
      </Text>
    </View>
  );
}
export function SteppedProgressLoader({
  steps,
  activeStep = 0,
  skippedSteps,
  onAllDone,
}: SteppedProgressLoaderProps) {
  const { t } = useTranslation();
  const allSteps = [...steps, t("secrets.progressDone")];
  const doneIndex = allSteps.length - 1;
  const [visualActive, setVisualActive] = useState(0);
  const onAllDoneRef = useRef(onAllDone);
  onAllDoneRef.current = onAllDone;
  useEffect(() => {
    const allWorkDone = activeStep >= steps.length;
    const target = allWorkDone ? doneIndex + 1 : activeStep;
    if (visualActive >= target) return;
    const nextStep = visualActive + 1;
    const isNextSkipped = skippedSteps?.has(nextStep) ?? false;
    const timer = setTimeout(
      () => {
        setVisualActive((prev) => prev + 1);
      },
      isNextSkipped ? 0 : MIN_STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [visualActive, activeStep, steps.length, doneIndex, skippedSteps]);
  useEffect(() => {
    if (visualActive > doneIndex) {
      onAllDoneRef.current?.();
    }
  }, [visualActive, doneIndex]);
  return (
    <View className="flex-1  items-center justify-center px-6">
      <View className="w-full max-w-[260px]">
        {allSteps.map((label, index) => {
          if (skippedSteps?.has(index)) {
            return <StepRow key={index} label={label} status="skipped" />;
          }
          let status: StepStatus;
          if (index < visualActive) {
            status = "completed";
          } else if (index === visualActive) {
            status = index === doneIndex ? "completed" : "active";
          } else {
            status = "pending";
          }
          return <StepRow key={index} label={label} status={status} />;
        })}
      </View>
    </View>
  );
}
