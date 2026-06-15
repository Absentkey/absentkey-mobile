import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  GestureResponderEvent,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FloatingShareButton } from "./FloatingShareButton";
interface VideoPreviewProps {
  fileUri: string;
  onError?: () => void;
  onExport?: () => void;
}
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
export function VideoPreview({
  fileUri,
  onError,
  onExport,
}: VideoPreviewProps) {
  const player = useVideoPlayer(fileUri, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.25;
  });
  const ref = useRef<VideoView>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const seekBarWidth = useRef(0);
  const scheduleHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (player.playing) setShowControls(false);
    }, 3000);
  }, [player]);
  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      player.release();
    };
  }, [player]);
  useEffect(() => {
    const sub = player.addListener("timeUpdate", (payload) => {
      setCurrentTime(payload.currentTime);
      if (player.duration > 0 && duration === 0) {
        setDuration(player.duration);
      }
    });
    return () => sub.remove();
  }, [player, duration]);
  useEffect(() => {
    const sub = player.addListener("playingChange", (payload) => {
      setPlaying(payload.isPlaying);
      if (payload.isPlaying) {
        setEnded(false);
        scheduleHide();
      } else {
        setShowControls(true);
        if (hideTimer.current) clearTimeout(hideTimer.current);
      }
    });
    return () => sub.remove();
  }, [player, scheduleHide]);
  useEffect(() => {
    const sub = player.addListener("sourceLoad", (payload) => {
      setDuration(payload.duration);
    });
    return () => sub.remove();
  }, [player]);
  useEffect(() => {
    const sub = player.addListener("statusChange", (payload) => {
      if (payload.status === "readyToPlay" && player.duration > 0) {
        setDuration(player.duration);
      }
      if (payload.status === "error") {
        onError?.();
      }
    });
    return () => sub.remove();
  }, [player, onError]);
  useEffect(() => {
    const sub = player.addListener("playToEnd", () => {
      setEnded(true);
      setPlaying(false);
      setShowControls(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    });
    return () => sub.remove();
  }, [player]);
  function handleCenterTap() {
    if (ended) {
      player.replay();
      player.play();
      setEnded(false);
      return;
    }
    if (showControls) {
      if (player.playing) {
        player.pause();
      } else {
        player.play();
      }
    } else {
      setShowControls(true);
      scheduleHide();
    }
  }
  function handleSeek(e: GestureResponderEvent) {
    if (seekBarWidth.current <= 0 || duration <= 0) return;
    const x = e.nativeEvent.locationX;
    const ratio = Math.max(0, Math.min(1, x / seekBarWidth.current));
    player.currentTime = ratio * duration;
    setCurrentTime(ratio * duration);
    if (ended) setEnded(false);
  }
  function handleSeekBarLayout(e: LayoutChangeEvent) {
    seekBarWidth.current = e.nativeEvent.layout.width;
  }
  const progress = duration > 0 ? currentTime / duration : 0;
  const centerIcon = ended ? "refresh" : playing ? "pause" : "play";
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: COLORS.background,
        },
      ]}
    >
      {}
      <Pressable style={styles.videoWrap} onPress={handleCenterTap}>
        <VideoView
          ref={ref}
          player={player}
          style={styles.video}
          contentFit="contain"
          nativeControls={false}
          allowsPictureInPicture={false}
        />
      </Pressable>

      {}
      {showControls && (
        <Pressable style={styles.centerOverlay} onPress={handleCenterTap}>
          <View style={styles.playButton}>
            <Ionicons
              name={centerIcon}
              size={32}
              color={COLORS.primary}
              style={
                centerIcon === "play"
                  ? {
                      marginLeft: 3,
                    }
                  : undefined
              }
            />
          </View>
        </Pressable>
      )}

      {}
      {onExport && <FloatingShareButton onPress={onExport} bottom={32} />}

      {}
      <Pressable
        onPress={() => ref.current?.enterFullscreen()}
        style={[
          styles.floater,
          {
            position: "absolute",
            bottom: 32,
            right: 16,
          },
        ]}
        hitSlop={12}
      >
        <Ionicons
          name="expand-outline"
          size={18}
          color={COLORS.textSecondary}
        />
      </Pressable>

      {}
      <View style={styles.bottomBar}>
        {}
        <Text style={styles.timeText}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </Text>
        {}
        <Pressable
          onPress={handleSeek}
          onLayout={handleSeekBarLayout}
          style={styles.seekBarTouch}
        >
          <View style={styles.seekTrack}>
            <View
              style={[
                styles.seekFill,
                {
                  width: `${progress * 100}%`,
                },
              ]}
            />
            <View
              style={[
                styles.seekThumb,
                {
                  left: `${progress * 100}%`,
                },
              ]}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  videoWrap: {
    flex: 1,
  },
  video: {
    width: "100%",
    height: "100%",
  },
  centerOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.85)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  floater: {
    backgroundColor: "rgba(255,255,255,0.75)",
    borderRadius: 20,
    padding: 10,
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    alignItems: "center",
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontFamily: "JetBrainsMono",
    marginBottom: 6,
  },
  seekBarTouch: {
    width: "100%",
    height: 20,
    justifyContent: "center",
  },
  seekTrack: {
    width: "100%",
    height: 3,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 1.5,
  },
  seekFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 1.5,
  },
  seekThumb: {
    position: "absolute",
    top: -4,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: COLORS.primary,
    marginLeft: -5.5,
  },
});
