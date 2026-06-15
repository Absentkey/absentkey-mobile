import { EmptyState } from "@/components/ui/EmptyState";
import { COLORS } from "@/constants/theme-colors";
import { type Recipient } from "@/lib/api/core";
import { MAX_RECIPIENTS_PER_SECRET } from "@absentkey/shared/recipient";
import { Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
interface RecipientListProps {
  recipients: Recipient[];
  isLoading: boolean;
  isOwner: boolean;
  onCompleteSharing: (recipientId: string) => void;
  onRemoveRecipient: (recipient: Recipient) => void;
  onAddRecipient: () => void;
  addDisabled?: boolean;
  isOffline?: boolean;
}
export interface RecipientRowProps {
  recipient: Recipient;
  onCompleteSharing: (recipientId: string) => void;
  onRemoveRecipient: (recipient: Recipient) => void;
  isOffline?: boolean;
  showBorder?: boolean;
}
function getStatusBadge(
  recipientStatus: Recipient["status"],
  t: (key: string, options?: Record<string, unknown>) => string,
) {
  switch (recipientStatus) {
    case "ready":
      return {
        color: COLORS.success,
        icon: "checkmark-circle" as const,
        label: t("recipients.statusReady"),
      };
    case "owner_pending_escrow":
      return {
        color: COLORS.warning,
        icon: "key" as const,
        label: t("recipients.statusOwnerPendingEscrow"),
      };
    case "recipient_invited":
      return {
        color: COLORS.warning,
        icon: "mail" as const,
        label: t("recipients.statusRecipientInvited"),
      };
    case "recipient_pending_key":
      return {
        color: COLORS.textSecondary,
        icon: "time" as const,
        label: t("recipients.statusRecipientPendingKey"),
      };
    case "recipient_pending_accept":
      return {
        color: COLORS.textSecondary,
        icon: "hourglass" as const,
        label: t("recipients.statusRecipientPendingAccept"),
      };
    default:
      return {
        color: COLORS.destructive,
        icon: "help-circle" as const,
        label: t("common.error"),
      };
  }
}
export function RecipientRow({
  recipient,
  onCompleteSharing,
  onRemoveRecipient,
  isOffline,
  showBorder,
}: RecipientRowProps) {
  const { t } = useTranslation();
  const badge = getStatusBadge(recipient.status, t);
  return (
    <View
      className={`flex-row items-center p-4 ${showBorder ? "border-t border-gray-100" : ""}`}
    >
      <Pressable
        className="flex-1 flex-row items-center"
        onPress={() => {
          if (recipient.status === "owner_pending_escrow") {
            onCompleteSharing(recipient.id);
          }
        }}
      >
        <View className="flex-1">
          <Text
            className="text-text font-medium"
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {recipient.email}
          </Text>
          <Text className="text-text-muted text-xs mt-0.5">
            {recipient.timeoutDays === 0
              ? t("recipients.timeoutBadgeRightAway")
              : t("recipients.timeout", {
                  days: recipient.timeoutDays,
                })}
          </Text>
        </View>
        <View className="flex-row items-center px-2 py-1 rounded-full bg-surface-light">
          <Ionicons name={badge.icon} size={14} color={badge.color} />
          <Text
            className="text-xs font-medium ml-1"
            style={{
              color: badge.color,
            }}
          >
            {badge.label}
          </Text>
        </View>
        {recipient.status === "owner_pending_escrow" && (
          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.textMuted}
            style={{
              marginLeft: 8,
            }}
          />
        )}
      </Pressable>
      <Pressable
        className="ml-3 p-2"
        onPress={() => onRemoveRecipient(recipient)}
        disabled={isOffline}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t("recipients.remove")}
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={isOffline ? COLORS.track : COLORS.destructive}
        />
      </Pressable>
    </View>
  );
}
export function RecipientList({
  recipients,
  isLoading,
  isOwner,
  onCompleteSharing,
  onRemoveRecipient,
  onAddRecipient,
  addDisabled,
  isOffline,
}: RecipientListProps) {
  const { t } = useTranslation();
  if (!isOwner) return null;
  const isAtLimit = recipients.length >= MAX_RECIPIENTS_PER_SECRET;
  const isAddDisabled = isAtLimit || !!addDisabled;
  return (
    <View className="mt-8">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Text className="text-sm text-text-secondary">
            {t("recipients.title")}
          </Text>
          <Text className="text-xs text-text-muted ml-2">
            ({recipients.length}/{MAX_RECIPIENTS_PER_SECRET})
          </Text>
        </View>
        <Pressable
          testID="add-recipient-link"
          className={`flex-row items-center px-3 py-1.5 rounded-full ${isAddDisabled ? "bg-gray-100" : "bg-primary/10"}`}
          onPress={onAddRecipient}
          disabled={isAddDisabled}
          accessibilityRole="button"
          accessibilityLabel={t("recipients.add")}
        >
          <Ionicons
            name="person-add"
            size={16}
            color={isAddDisabled ? COLORS.textMuted : COLORS.primary}
          />
          <Text
            className={`text-sm font-medium ml-1 ${isAddDisabled ? "text-text-muted" : "text-primary"}`}
          >
            {t("recipients.add")}
          </Text>
        </Pressable>
      </View>
      {isAtLimit && (
        <Text className="text-xs text-text-muted mb-2">
          {t("recipients.limitReached", {
            max: MAX_RECIPIENTS_PER_SECRET,
          })}
        </Text>
      )}

      {isLoading ? (
        <View className="bg-white rounded-lg p-4 border border-gray-100 items-center">
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      ) : recipients.length === 0 ? (
        <View className="bg-white rounded-lg border border-gray-100 min-h-[120px]">
          <EmptyState
            icon="people-outline"
            title={t("recipients.empty")}
            subtitle={t("recipients.emptyHint")}
          />
        </View>
      ) : (
        <View className="bg-white rounded-lg border border-gray-100 overflow-hidden min-h-[120px]">
          {recipients.map((recipient, index) => (
            <RecipientRow
              key={recipient.id}
              recipient={recipient}
              onCompleteSharing={onCompleteSharing}
              onRemoveRecipient={onRemoveRecipient}
              isOffline={isOffline}
              showBorder={index > 0}
            />
          ))}
        </View>
      )}
    </View>
  );
}
