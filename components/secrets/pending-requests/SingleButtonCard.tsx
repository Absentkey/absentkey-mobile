import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { DecisionCardShell } from "./shell";
interface SingleButtonCardProps {
  id: string;
  cardWidth: number;
  isLast: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  title: string;
  body: string;
  ctaLabel: string;
  onPress: () => void;
}
export function SingleButtonCard({
  id,
  cardWidth,
  isLast,
  icon,
  iconColor,
  title,
  body,
  ctaLabel,
  onPress,
}: SingleButtonCardProps) {
  return (
    <DecisionCardShell id={id} cardWidth={cardWidth} isLast={isLast}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 11,
          marginBottom: 12,
        }}
      >
        <View
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <View
          style={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              fontSize: 14,
              fontWeight: "600",
              color: COLORS.text,
              letterSpacing: -0.2,
              lineHeight: 17,
            }}
          >
            {title}
          </Text>
          <Text
            numberOfLines={2}
            style={{
              fontSize: 13,
              color: COLORS.textSecondary,
              marginTop: 2,
            }}
          >
            {body}
          </Text>
        </View>
      </View>

      <Pressable
        testID={`approve-request-${id}`}
        style={{
          height: 40,
          borderRadius: 10,
          backgroundColor: COLORS.primary,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 6,
          marginTop: 12,
        }}
        onPress={onPress}
      >
        <Ionicons name="checkmark" size={14} color={COLORS.onPrimary} />
        <Text
          style={{
            color: COLORS.onPrimary,
            fontSize: 14,
            fontWeight: "600",
          }}
        >
          {ctaLabel}
        </Text>
      </Pressable>
    </DecisionCardShell>
  );
}
