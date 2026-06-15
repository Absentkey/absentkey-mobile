import { COLORS } from "@/constants/theme-colors";
import { formatTimeRemainingShort } from "@/lib/date-utils";
import { getAvatarColorForEmail, getInitials } from "@/lib/user-display";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { DecisionCardShell } from "./shell";
const TOTAL_HOURS = 168;
interface DecisionCardProps {
  id: string;
  cardWidth: number;
  isLast: boolean;
  isProcessing: boolean;
  avatar: {
    email: string | null;
    name: string | null;
  };
  titleText: string;
  subject: string;
  approveLabel: string;
  denyLabel: string;
  timer?: {
    timeoutAt: string;
  };
  onApprove: () => void;
  onDeny: () => void;
}
export function DecisionCard({
  id,
  cardWidth,
  isLast,
  isProcessing,
  avatar,
  titleText,
  subject,
  approveLabel,
  denyLabel,
  timer,
  onApprove,
  onDeny,
}: DecisionCardProps) {
  const { t } = useTranslation();
  const expiredLabel = t("common.expired");
  const remainingLabel = timer
    ? formatTimeRemainingShort(timer.timeoutAt, expiredLabel)
    : null;
  const isExpired = remainingLabel === expiredLabel;
  const remainingHours = timer ? hoursUntil(timer.timeoutAt) : 0;
  return (
    <DecisionCardShell id={id} cardWidth={cardWidth} isLast={isLast}>
      {}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 11,
          marginBottom: 12,
        }}
      >
        <CardAvatar email={avatar.email} name={avatar.name} />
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
            {titleText}
          </Text>
          <Text
            numberOfLines={1}
            style={{
              fontSize: 13,
              color: COLORS.textSecondary,
              marginTop: 2,
            }}
          >
            {t("secrets.requestedTo")}{" "}
            <Text
              style={{
                color: COLORS.text,
                fontWeight: "600",
              }}
            >
              {subject}
            </Text>
          </Text>
        </View>
        {remainingLabel ? (
          <View
            style={{
              alignItems: "flex-end",
              flexShrink: 0,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontWeight: "700",
                color: isExpired ? COLORS.destructive : COLORS.text,
                letterSpacing: -0.6,
                lineHeight: 20,
                fontVariant: ["tabular-nums"],
              }}
              numberOfLines={1}
            >
              {remainingLabel}
            </Text>
            {!isExpired && (
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: COLORS.textSecondary,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                  marginTop: 3,
                }}
              >
                {t("secrets.left")}
              </Text>
            )}
          </View>
        ) : null}
      </View>

      {timer && (
        <CountdownBar
          remainingHours={remainingHours}
          totalHours={TOTAL_HOURS}
        />
      )}

      {}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginTop: 12,
        }}
      >
        <Pressable
          testID={`approve-request-${id}`}
          style={{
            flex: 1,
            height: 40,
            borderRadius: 10,
            backgroundColor: COLORS.primary,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 6,
          }}
          disabled={isProcessing}
          onPress={onApprove}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color={COLORS.onPrimary} />
          ) : (
            <>
              <Ionicons name="checkmark" size={14} color={COLORS.onPrimary} />
              <Text
                style={{
                  color: COLORS.onPrimary,
                  fontSize: 14,
                  fontWeight: "600",
                }}
              >
                {approveLabel}
              </Text>
            </>
          )}
        </Pressable>
        <Pressable
          testID={`deny-request-${id}`}
          style={{
            width: 80,
            height: 40,
            borderRadius: 10,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 5,
          }}
          disabled={isProcessing}
          onPress={onDeny}
        >
          <Ionicons name="close" size={13} color={COLORS.textSecondary} />
          <Text
            style={{
              color: COLORS.textSecondary,
              fontSize: 14,
              fontWeight: "500",
            }}
          >
            {denyLabel}
          </Text>
        </Pressable>
      </View>
    </DecisionCardShell>
  );
}
function CardAvatar({
  email,
  name,
}: {
  email: string | null;
  name: string | null;
}) {
  const initials =
    getInitials({
      name,
      email,
    }) || "?";
  const palette = getAvatarColorForEmail(email);
  return (
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: palette.bg,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "rgba(255,255,255,0.5)",
      }}
    >
      <Text
        style={{
          color: palette.color,
          fontSize: 12,
          fontWeight: "700",
          letterSpacing: -0.3,
        }}
      >
        {initials}
      </Text>
    </View>
  );
}
function CountdownBar({
  remainingHours,
  totalHours,
}: {
  remainingHours: number;
  totalHours: number;
}) {
  const remaining = Math.max(0, Math.min(1, remainingHours / totalHours));
  return (
    <View
      style={{
        width: "100%",
        height: 3,
        borderRadius: 2,
        backgroundColor: "rgba(37,99,235,0.08)",
        overflow: "hidden",
      }}
    >
      <View
        style={{
          height: "100%",
          width: `${remaining * 100}%`,
          backgroundColor: COLORS.primary,
          borderRadius: 2,
        }}
      />
    </View>
  );
}
function hoursUntil(timeoutAt: string): number {
  const ms = new Date(timeoutAt).getTime() - Date.now();
  return Math.max(0, ms / (1000 * 60 * 60));
}
