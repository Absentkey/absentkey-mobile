import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Updates from 'expo-updates';

/**
 * Shared fallback UI for ErrorBoundary exports.
 * Uses inline StyleSheet (NOT NativeWind) so it renders even if
 * NativeWind or global.css fails to load.
 *
 * NOTE: Strings are intentionally hardcoded in English.
 * This component renders when i18n may have failed to initialize,
 * so we cannot rely on translations.
 */
export function UpdateErrorFallback({
  error,
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  const handleResetToBuiltIn = async () => {
    try {
      // Reload the app — the native ON_ERROR_RECOVERY mechanism
      // handles falling back to the embedded bundle when updates crash.
      await Updates.reloadAsync();
    } catch {
      // If even this fails, just retry
      retry();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>
        {__DEV__ ? error.message : 'An unexpected error occurred. Please try again.'}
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E3A5F',
    marginBottom: 12,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: '#1E3A5F',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  secondaryButtonText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '500',
  },
});
