import { COLORS } from "@/constants/theme-colors";
import { Ionicons } from "@expo/vector-icons";
import { router, useNavigation } from "expo-router";
import { isValidElement, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const BAR_HEIGHT = 44;
const GUTTER = 20;
const ICON_SIZE = 20;
const HIT_TARGET = 44;
type ScreenHeaderProps = {
  left?: ReactNode;
  title?: string | ReactNode;
  titleAlign?: "left" | "center";
  right?: ReactNode;
  testID?: string;
};
export function ScreenHeader({
  left,
  title,
  titleAlign,
  right,
  testID,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const canGoBack = navigation.canGoBack();
  const resolvedLeft =
    left ??
    (canGoBack ? (
      <BackButton testID={testID ? `${testID}-back` : undefined} />
    ) : null);
  const titleIsNode = isValidElement(title);
  const centered =
    titleAlign != null
      ? titleAlign === "center"
      : titleIsNode || (resolvedLeft != null && right != null);
  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          height: BAR_HEIGHT + insets.top,
        },
      ]}
    >
      <View style={styles.side}>{resolvedLeft}</View>

      {centered ? (
        <View pointerEvents="box-none" style={styles.centeredTitle}>
          {renderTitle(title)}
        </View>
      ) : (
        <View style={styles.leftTitle}>{renderTitle(title)}</View>
      )}

      <View style={[styles.side, styles.sideRight]}>{right}</View>
    </View>
  );
}
function renderTitle(title: string | ReactNode | undefined) {
  if (title == null) return null;
  if (typeof title === "string") {
    return (
      <Text style={styles.titleText} numberOfLines={1}>
        {title}
      </Text>
    );
  }
  return title;
}
export function BackButton({
  onPress,
  testID,
}: {
  onPress?: () => void;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? (() => router.back())}
      accessibilityRole="button"
      accessibilityLabel={t("common.goBack")}
      hitSlop={6}
      style={styles.iconButton}
    >
      <Ionicons name="arrow-back" size={ICON_SIZE} color={COLORS.primary} />
    </Pressable>
  );
}
export function CloseButton({
  onPress,
  testID,
}: {
  onPress?: () => void;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <Pressable
      testID={testID}
      onPress={onPress ?? (() => router.back())}
      accessibilityRole="button"
      accessibilityLabel={t("common.close")}
      hitSlop={6}
      style={styles.iconButton}
    >
      <Ionicons name="close" size={ICON_SIZE} color={COLORS.primary} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: GUTTER,
    backgroundColor: COLORS.background,
  },
  side: {
    height: BAR_HEIGHT,
    minWidth: HIT_TARGET,
    justifyContent: "center",
  },
  sideRight: {
    alignItems: "flex-end",
  },
  iconButton: {
    width: HIT_TARGET,
    height: HIT_TARGET,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: -((HIT_TARGET - ICON_SIZE) / 2),
  },
  leftTitle: {
    flex: 1,
    height: BAR_HEIGHT,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  centeredTitle: {
    position: "absolute",
    left: HIT_TARGET + GUTTER,
    right: HIT_TARGET + GUTTER,
    bottom: 0,
    height: BAR_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  titleText: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 22,
    color: COLORS.text,
  },
});
