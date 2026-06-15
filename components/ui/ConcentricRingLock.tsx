import type { DecryptStage } from "@/components/ui/DecryptingAnimation";
import { COLORS } from "@/constants/theme-colors";
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Path,
  Image as SvgImage,
} from "react-native-svg";
const SIZE = 240;
const CENTER = SIZE / 2;
const DOT_R = 17;
const R1 = 38;
const R2 = 65;
const R3 = 98;
const LOGO_SIZE = R3 * 2;
const LOGO_XY = CENTER - R3;
const SPIN_MS = 2800;
const SNAP_MS = 500;
const logoImg = require("@/assets/images/splash-icon.png");
function donut(outer: number, inner: number) {
  const c = CENTER;
  return `M${c - outer},${c} a${outer},${outer} 0 1,0 ${outer * 2},0 a${outer},${outer} 0 1,0 ${-outer * 2},0 M${c - inner},${c} a${inner},${inner} 0 1,0 ${inner * 2},0 a${inner},${inner} 0 1,0 ${-inner * 2},0`;
}
const PATH_RING3 = donut(R3, R2 - 1);
const PATH_RING2 = donut(R2, R1 - 1);
const PATH_RING1 = donut(R1, DOT_R - 1);
const STAGE_KEY: Record<string, string> = {
  downloading: "secrets.decryptStageDownloading",
  reading: "secrets.decryptStageReading",
  decrypting: "secrets.decryptStageDecrypting",
  done: "secrets.decryptStageDone",
};
const DIRS = [-1, 1, -1] as const;
const styles = StyleSheet.create({
  ring: {
    position: "absolute",
    width: SIZE,
    height: SIZE,
  },
});
const ROT_INTERPOLATION = {
  inputRange: [-99999, 0, 99999],
  outputRange: ["-99999deg", "0deg", "99999deg"],
};
const PATHS = [PATH_RING3, PATH_RING2, PATH_RING1];
interface RingState {
  anim: Animated.Value;
  rot: number;
  loop: Animated.CompositeAnimation | null;
  locked: boolean;
}
function createRing(): RingState {
  return {
    anim: new Animated.Value(0),
    rot: 0,
    loop: null,
    locked: false,
  };
}
interface ConcentricRingLockProps {
  stage: DecryptStage | null;
  onComplete?: () => void;
}
export function ConcentricRingLock({
  stage,
  onComplete,
}: ConcentricRingLockProps) {
  const { t } = useTranslation();
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const unmounted = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rings = useRef([createRing(), createRing(), createRing()]).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const labelFade = useRef(new Animated.Value(1)).current;
  const [displayLabel, setDisplayLabel] = useState("");
  const clipPrefix = useRef(
    `ring-${Math.random().toString(36).slice(2, 8)}`,
  ).current;
  const rotations = useMemo(
    () => rings.map((r) => r.anim.interpolate(ROT_INTERPOLATION)),
    [rings],
  );
  const clipIds = useMemo(
    () => [`${clipPrefix}-r3`, `${clipPrefix}-r2`, `${clipPrefix}-r1`],
    [clipPrefix],
  );
  const dotId = useMemo(() => `${clipPrefix}-dot`, [clipPrefix]);
  function transitionLabel(text: string) {
    Animated.timing(labelFade, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      if (unmounted.current) return;
      setDisplayLabel(text);
      Animated.timing(labelFade, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  }
  function stopRing(i: number) {
    const ring = rings[i];
    ring.loop?.stop();
    ring.loop = null;
    ring.rot = (ring.anim as any).__getValue();
  }
  function spinRing(i: number) {
    const ring = rings[i];
    if (ring.locked) return;
    stopRing(i);
    const dir = DIRS[i];
    const once = () => {
      const target = ring.rot + dir * 360;
      const a = Animated.timing(ring.anim, {
        toValue: target,
        duration: SPIN_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      });
      ring.loop = a;
      a.start(({ finished }) => {
        if (finished) {
          ring.rot = target;
          once();
        }
      });
    };
    once();
  }
  function snapToZero(i: number, ms: number): Promise<boolean> {
    return new Promise((resolve) => {
      stopRing(i);
      const ring = rings[i];
      const cur = ring.rot;
      const rem = ((cur % 360) + 360) % 360;
      const target = rem < 1 ? cur : rem <= 180 ? cur - rem : cur + (360 - rem);
      const a = Animated.timing(ring.anim, {
        toValue: target,
        duration: ms,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      ring.loop = a;
      a.start(({ finished }) => {
        if (finished) {
          ring.rot = target;
          ring.locked = true;
        }
        resolve(!!finished);
      });
    });
  }
  function firstUnlocked(): number {
    return rings.findIndex((r) => !r.locked);
  }
  useEffect(() => {
    if (stage === null) return;
    if (stage === "done") {
      (async () => {
        transitionLabel(t(STAGE_KEY.done));
        let idx = firstUnlocked();
        while (idx !== -1) {
          if (unmounted.current) return;
          const finished = await snapToZero(idx, SNAP_MS);
          if (finished) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          idx = firstUnlocked();
        }
        if (unmounted.current) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        exitTimer.current = setTimeout(() => {
          if (unmounted.current) return;
          Animated.timing(scaleAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished && !unmounted.current) onCompleteRef.current?.();
          });
        }, 200);
      })();
      return;
    }
    transitionLabel(t(STAGE_KEY[stage] ?? stage));
    if (firstUnlocked() === 0 && !rings[0].loop) {
      for (let i = 0; i < 3; i++) spinRing(i);
    } else {
      const idx = firstUnlocked();
      if (idx >= 0) {
        snapToZero(idx, SNAP_MS).then((finished) => {
          if (finished) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        });
      }
    }
  }, [stage]);
  useEffect(
    () => () => {
      unmounted.current = true;
      if (exitTimer.current) clearTimeout(exitTimer.current);
      for (const ring of rings) ring.loop?.stop();
    },
    [rings],
  );
  return (
    <Animated.View
      className="items-center"
      style={{
        transform: [
          {
            scale: scaleAnim,
          },
        ],
      }}
    >
      <View
        style={{
          width: SIZE,
          height: SIZE,
          shadowColor: COLORS.text,
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        {rotations.map((rot, i) => (
          <Animated.View
            key={clipIds[i]}
            style={[
              styles.ring,
              {
                transform: [
                  {
                    rotate: rot,
                  },
                ],
              },
            ]}
          >
            <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
              <Defs>
                <ClipPath id={clipIds[i]}>
                  <Path d={PATHS[i]} fillRule="evenodd" />
                </ClipPath>
              </Defs>
              <SvgImage
                x={LOGO_XY}
                y={LOGO_XY}
                width={LOGO_SIZE}
                height={LOGO_SIZE}
                href={logoImg}
                clipPath={`url(#${clipIds[i]})`}
              />
            </Svg>
          </Animated.View>
        ))}

        {}
        <View style={styles.ring}>
          <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <Defs>
              <ClipPath id={dotId}>
                <Circle cx={CENTER} cy={CENTER} r={DOT_R} />
              </ClipPath>
            </Defs>
            <SvgImage
              x={LOGO_XY}
              y={LOGO_XY}
              width={LOGO_SIZE}
              height={LOGO_SIZE}
              href={logoImg}
              clipPath={`url(#${dotId})`}
            />
          </Svg>
        </View>
      </View>

      {displayLabel !== "" && (
        <Animated.View
          style={{
            opacity: labelFade,
          }}
        >
          <Text className="text-primary font-semibold text-3xl mt-5">
            {displayLabel}
          </Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}
