import { COLORS } from "@/constants/theme-colors";
import type { SecretListItem } from "@/types/secret-list-item";
import { View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
export type Kind = "note" | "photo" | "video" | "document";
export function resolveKind(
  type: SecretListItem["type"],
  extension: string | null,
): Kind {
  if (type === "file" && extension) {
    const ext = extension.toLowerCase();
    if (["png", "jpg", "jpeg", "gif", "webp", "heic"].includes(ext))
      return "photo";
    if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) return "video";
    return "document";
  }
  return "note";
}
export function resolveKindFromExtension(
  extension: string | null | undefined,
): Kind {
  if (!extension) return "document";
  const ext = extension.toLowerCase();
  if (["png", "jpg", "jpeg", "gif", "webp", "heic"].includes(ext))
    return "photo";
  if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) return "video";
  return "document";
}
export const ARCTIC_KIND_STROKE = COLORS.kind;
export function KindGlyph({
  kind,
  color,
  size,
}: {
  kind: Kind;
  color: string;
  size: number;
}) {
  const sw = 1.7;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {kind === "note" && (
        <Path
          d="M4 6h16M4 10h16M4 14h13M4 18h8"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {kind === "photo" && (
        <>
          <Rect
            x={3}
            y={5}
            width={18}
            height={14}
            rx={2}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx={8.5}
            cy={10.5}
            r={1.5}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="m3 17 5-5 4 4 3-3 6 6"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === "video" && (
        <>
          <Rect
            x={3}
            y={6}
            width={13}
            height={12}
            rx={2}
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="m21 8-5 4 5 4z"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {kind === "document" && (
        <>
          <Path
            d="M6 3h8l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M14 3v4h4"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M8 13h8M8 17h5"
            stroke={color}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </Svg>
  );
}
export function KindIcon({
  kind,
  color,
  frameSize = 40,
}: {
  kind: Kind;
  color: string;
  frameSize?: number;
}) {
  const glyphSize = Math.round(frameSize * 0.62);
  return (
    <View
      style={{
        width: frameSize,
        height: frameSize,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <KindGlyph kind={kind} color={color} size={glyphSize} />
    </View>
  );
}
