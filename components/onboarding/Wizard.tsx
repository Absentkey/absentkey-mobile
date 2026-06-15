import { COLORS } from "@/constants/theme-colors";
import { ReactNode, useEffect, useRef, useState } from "react";
import { BackHandler, Dimensions } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";
import { WizardChrome } from "./WizardChrome";
const SCREEN = Dimensions.get("window").width;
const COMMIT_RATIO = 0.4;
const COMMIT_VELOCITY = 800;
const SLIDE_DURATION = 280;
export type WizardStepDescriptor = {
  id: string;
  skippable?: boolean;
  blocksBack?: boolean;
  blocksForward?: boolean;
  render: () => ReactNode;
};
export type WizardProps = {
  steps: WizardStepDescriptor[];
  currentIndex: number;
  onAdvance: (next: number) => void;
  onBack: (prev: number) => void;
  onExit: () => void;
  totalForProgress?: number;
  renderChrome?: (ctx: {
    currentIndex: number;
    onBack: () => void;
    onExit: () => void;
  }) => {
    leftSlot?: ReactNode;
    rightSlot?: ReactNode;
  };
};
export function Wizard({
  steps,
  currentIndex,
  onAdvance,
  onBack,
  onExit,
  totalForProgress,
  renderChrome,
}: WizardProps) {
  const translateX = useSharedValue(0);
  const step = steps[currentIndex];
  const [displayedIndex, setDisplayedIndex] = useState(currentIndex);
  const transitioningRef = useRef(false);
  const onBackRef = useRef(onBack);
  const onExitRef = useRef(onExit);
  onBackRef.current = onBack;
  onExitRef.current = onExit;
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (step?.blocksBack) {
        shimmy();
        return true;
      }
      if (currentIndex === 0) {
        onExitRef.current();
        return true;
      }
      onBackRef.current(currentIndex - 1);
      return true;
    });
    return () => sub.remove();
  }, [currentIndex, step]);
  useEffect(() => {
    if (currentIndex === displayedIndex) return;
    if (currentIndex < 0 || displayedIndex < 0) {
      setDisplayedIndex(currentIndex);
      return;
    }
    if (transitioningRef.current) return;
    const direction = currentIndex > displayedIndex ? 1 : -1;
    transitioningRef.current = true;
    translateX.value = withTiming(
      direction * -SCREEN,
      {
        duration: SLIDE_DURATION,
      },
      () => {
        runOnJS(setDisplayedIndex)(currentIndex);
        translateX.value = direction * SCREEN;
        translateX.value = withTiming(
          0,
          {
            duration: SLIDE_DURATION,
          },
          () => {
            runOnJS(endTransition)();
          },
        );
      },
    );
  }, [currentIndex, displayedIndex, translateX]);
  function endTransition() {
    transitioningRef.current = false;
  }
  function shimmy() {
    translateX.value = withSpring(
      -12,
      {
        damping: 6,
      },
      () => {
        translateX.value = withSpring(0);
      },
    );
    Haptics.selectionAsync();
  }
  function commitForward() {
    transitioningRef.current = true;
    translateX.value = withTiming(
      -SCREEN,
      {
        duration: SLIDE_DURATION,
      },
      () => {
        runOnJS(onAdvance)(currentIndex + 1);
        runOnJS(setDisplayedIndex)(currentIndex + 1);
        translateX.value = SCREEN;
        translateX.value = withTiming(
          0,
          {
            duration: SLIDE_DURATION,
          },
          () => {
            runOnJS(endTransition)();
          },
        );
      },
    );
  }
  function commitBack() {
    transitioningRef.current = true;
    translateX.value = withTiming(
      SCREEN,
      {
        duration: SLIDE_DURATION,
      },
      () => {
        runOnJS(onBack)(currentIndex - 1);
        runOnJS(setDisplayedIndex)(currentIndex - 1);
        translateX.value = -SCREEN;
        translateX.value = withTiming(
          0,
          {
            duration: SLIDE_DURATION,
          },
          () => {
            runOnJS(endTransition)();
          },
        );
      },
    );
  }
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      const distance = e.translationX;
      const velocity = e.velocityX;
      const triggered =
        Math.abs(distance) > SCREEN * COMMIT_RATIO ||
        Math.abs(velocity) > COMMIT_VELOCITY;
      if (!triggered) {
        translateX.value = withSpring(0);
        return;
      }
      const wantsBack = distance > 0;
      const wantsForward = distance < 0;
      if (wantsBack) {
        if (step.blocksBack || currentIndex === 0) {
          runOnJS(shimmy)();
          translateX.value = withSpring(0);
          return;
        }
        runOnJS(commitBack)();
        return;
      }
      if (wantsForward) {
        if (currentIndex === steps.length - 1 || step.blocksForward) {
          runOnJS(shimmy)();
          translateX.value = withSpring(0);
          return;
        }
        runOnJS(commitForward)();
      }
    });
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: translateX.value,
      },
    ],
  }));
  const displayedStep = steps[displayedIndex];
  const chromeSlots = renderChrome
    ? renderChrome({
        currentIndex,
        onBack: () => onBack(currentIndex - 1),
        onExit,
      })
    : {
        leftSlot: undefined,
        rightSlot: undefined,
      };
  return (
    <GestureHandlerRootView
      style={{
        flex: 1,
        backgroundColor: COLORS.background,
      }}
    >
      <SafeAreaView
        edges={["top"]}
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
        }}
      >
        <WizardChrome
          totalSteps={totalForProgress}
          currentIndex={currentIndex}
          leftSlot={chromeSlots.leftSlot}
          rightSlot={chromeSlots.rightSlot}
        />
        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              {
                flex: 1,
              },
              animatedStyle,
            ]}
          >
            {displayedStep?.render()}
          </Animated.View>
        </GestureDetector>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}
