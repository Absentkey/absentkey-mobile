import * as Updates from "expo-updates";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "@/constants/theme-colors";
export function UpdateErrorFallback({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  const handleResetToBuiltIn = async () => {
    try {
      await Updates.reloadAsync();
    } catch {
      retry();
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>
        {__DEV__
          ? error.message
          : "An unexpected error occurred. Please try again."}
      </Text>

      <Pressable style={styles.primaryButton} onPress={retry}>
        <Text style={styles.primaryButtonText}>Try Again</Text>
      </Pressable>

      <Pressable style={styles.secondaryButton} onPress={handleResetToBuiltIn}>
        <Text style={styles.secondaryButtonText}>
          Reset to Built-in Version
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    width: "100%",
    alignItems: "center",
  },
  primaryButtonText: {
    color: COLORS.onPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
});
