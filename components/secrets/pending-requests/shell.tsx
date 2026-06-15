import { COLORS } from "@/constants/theme-colors";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
export const CARD_GAP = 12;
export const CARD_FADE_MS = 140;
interface DecisionCardShellProps {
  id: string;
  cardWidth: number;
  isLast: boolean;
  children: React.ReactNode;
}
export function DecisionCardShell({
  id,
  cardWidth,
  isLast,
  children,
}: DecisionCardShellProps) {
  return (
    <Animated.View
      testID={`pending-request-card-${id}`}
      exiting={FadeOut.duration(CARD_FADE_MS)}
      layout={LinearTransition.duration(260)}
      style={{
        width: cardWidth,
        marginRight: isLast ? 0 : CARD_GAP,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: "rgba(15,23,42,0.08)",
        borderRadius: 16,
        paddingTop: 14,
        paddingHorizontal: 16,
        paddingBottom: 13,
        shadowColor: COLORS.text,
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 1,
      }}
    >
      {children}
    </Animated.View>
  );
}
