import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Pdf, { type PdfRef } from "react-native-pdf";
import { FloatingShareButton } from "./FloatingShareButton";
const PRIMARY = COLORS.primary;
const MUTED = COLORS.track;
const FADE_MS = 120;
const MAX_DOTS = 10;
function Dot({ active, onPress }: { active: boolean; onPress: () => void }) {
  const anim = useRef(new Animated.Value(active ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(anim, {
      toValue: active ? 1 : 0,
      useNativeDriver: true,
      tension: 300,
      friction: 20,
    }).start();
  }, [active, anim]);
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Animated.View
        style={{
          width: 6,
          height: 6,
          borderRadius: 4,
          backgroundColor: PRIMARY,
          transform: [
            {
              scale: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.33],
              }),
            },
          ],
          opacity: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0.4, 1],
          }),
        }}
      />
    </Pressable>
  );
}
function Arrow({
  direction,
  enabled,
  onPress,
}: {
  direction: "back" | "forward";
  enabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} hitSlop={12} disabled={!enabled}>
      <Ionicons
        name={`chevron-${direction}`}
        size={16}
        color={enabled ? PRIMARY : MUTED}
      />
    </Pressable>
  );
}
interface PdfViewerProps {
  fileUri: string;
  onError?: () => void;
  onExport?: () => void;
}
export function PdfViewer({ fileUri, onError, onExport }: PdfViewerProps) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const pdfRef = useRef<PdfRef>(null);
  const fade = useRef(new Animated.Value(1)).current;
  const busy = useRef(false);
  const goTo = useCallback(
    (target: number) => {
      if (target < 1 || target > pages || target === page || busy.current)
        return;
      busy.current = true;
      Animated.timing(fade, {
        toValue: 0,
        duration: FADE_MS,
        useNativeDriver: true,
      }).start(() => {
        pdfRef.current?.setPage(target);
        Animated.timing(fade, {
          toValue: 1,
          duration: FADE_MS,
          useNativeDriver: true,
        }).start(() => {
          busy.current = false;
        });
      });
    },
    [pages, page, fade],
  );
  if (failed) return null;
  const useDots = pages <= MAX_DOTS;
  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: COLORS.background,
      }}
    >
      <Animated.View
        className="flex-1 overflow-hidden"
        style={{
          opacity: fade,
          backgroundColor: COLORS.background,
        }}
      >
        {loading && (
          <View className="absolute inset-0 items-center justify-center z-10">
            <ActivityIndicator size="small" color={PRIMARY} />
          </View>
        )}
        <Pdf
          ref={pdfRef}
          source={{
            uri: fileUri,
            cache: false,
          }}
          onLoadComplete={(n) => {
            setPages(n);
            setLoading(false);
          }}
          onPageChanged={(p) => setPage(p)}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
          horizontal
          enablePaging
          style={{
            flex: 1,
            backgroundColor: COLORS.background,
          }}
        />
      </Animated.View>

      {}
      {onExport && <FloatingShareButton onPress={onExport} />}

      {}
      {pages > 1 && (
        <View
          className="absolute bottom-4 right-4 rounded-full px-4 py-2.5 flex-row items-center gap-2.5"
          style={glassStyles.floater}
        >
          <Arrow
            direction="back"
            enabled={page > 1}
            onPress={() => goTo(page - 1)}
          />
          {useDots ? (
            Array.from(
              {
                length: pages,
              },
              (_, i) => (
                <Dot
                  key={i}
                  active={i + 1 === page}
                  onPress={() => goTo(i + 1)}
                />
              ),
            )
          ) : (
            <Text
              className="text-sm font-medium"
              style={{
                color: PRIMARY,
              }}
            >
              {t("secrets.pdfPage", {
                current: page,
                total: pages,
              })}
            </Text>
          )}
          <Arrow
            direction="forward"
            enabled={page < pages}
            onPress={() => goTo(page + 1)}
          />
        </View>
      )}
    </View>
  );
}
const glassStyles = StyleSheet.create({
  floater: {
    backgroundColor: "rgba(255,255,255,0.75)",
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});
