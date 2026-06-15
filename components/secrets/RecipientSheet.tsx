import { EmptyState } from "@/components/ui/EmptyState";
import { COLORS } from "@/constants/theme-colors";
import { type Recipient } from "@/lib/api/core";
import { MAX_RECIPIENTS_PER_SECRET } from "@absentkey/shared/recipient";
import { Ionicons } from "@expo/vector-icons";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { forwardRef, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RecipientRow } from "./RecipientList";
const ROW_HEIGHT = 64;
const BODY_HEIGHT = ROW_HEIGHT * 5;
const HEADER_HEIGHT = 52;
const HANDLE_HEIGHT = 24;
interface RecipientSheetProps {
  recipients: Recipient[];
  isLoading: boolean;
  onCompleteSharing: (recipientId: string) => void;
  onRemoveRecipient: (recipient: Recipient) => void;
  onAddRecipient: () => void;
  addDisabled?: boolean;
  isOffline?: boolean;
  onSheetClose?: () => void;
}
export const RecipientSheet = forwardRef<BottomSheet, RecipientSheetProps>(
  function RecipientSheet(
    {
      recipients,
      isLoading,
      onCompleteSharing,
      onRemoveRecipient,
      onAddRecipient,
      addDisabled,
      isOffline,
      onSheetClose,
    },
    ref,
  ) {
    const { t } = useTranslation();
    const { bottom } = useSafeAreaInsets();
    const snapPoints = useMemo(
      () => [HEADER_HEIGHT + BODY_HEIGHT + HANDLE_HEIGHT + bottom],
      [bottom],
    );
    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      ),
      [],
    );
    return (
      <BottomSheet
        ref={ref}
        index={-1}
        enablePanDownToClose
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        backgroundStyle={{
          backgroundColor: COLORS.surface,
        }}
        handleIndicatorStyle={{
          backgroundColor: COLORS.track,
        }}
        onClose={onSheetClose}
      >
        <BottomSheetView>
          {}
          <View className="flex-row items-center justify-between px-4 pb-3 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">
              {t("secrets.recipientsTitle")} ({recipients.length}/
              {MAX_RECIPIENTS_PER_SECRET})
            </Text>
            <Pressable
              onPress={onAddRecipient}
              disabled={addDisabled}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t("recipients.add")}
              accessibilityState={{
                disabled: !!addDisabled,
              }}
              className={`flex-row items-center px-3 py-1.5 rounded-full bg-primary/10 ${addDisabled ? "opacity-40" : ""}`}
            >
              <Ionicons name="person-add" size={16} color={COLORS.primary} />
              <Text className="text-sm font-medium ml-1 text-primary">
                {t("recipients.add")}
              </Text>
            </Pressable>
          </View>

          {}
          <View
            style={{
              height: BODY_HEIGHT + bottom,
            }}
          >
            {isLoading ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="small" color={COLORS.primary} />
              </View>
            ) : recipients.length === 0 ? (
              <View
                style={{
                  opacity: addDisabled ? 0.6 : 1,
                }}
              >
                <EmptyState
                  icon="people-outline"
                  title={t("recipients.empty")}
                  subtitle={t("recipients.emptyHint")}
                  action={
                    addDisabled
                      ? undefined
                      : {
                          label: t("recipients.add"),
                          icon: "person-add",
                          onPress: onAddRecipient,
                        }
                  }
                />
              </View>
            ) : (
              <BottomSheetScrollView
                contentContainerStyle={{
                  paddingBottom: bottom || 16,
                }}
              >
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
              </BottomSheetScrollView>
            )}
          </View>
        </BottomSheetView>
      </BottomSheet>
    );
  },
);
