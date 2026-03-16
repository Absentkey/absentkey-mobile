import { useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BOOT_SUCCESS_KEY, BOOT_COUNT_KEY } from './update-constants';

/**
 * Mark the current boot as successful.
 * Call this AFTER the app has fully rendered (splash hidden, providers loaded).
 * This is the "all clear" signal — if we crash before this runs,
 * the crash recovery knows the update is bad.
 */
export async function markBootSuccess(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.setItem(BOOT_SUCCESS_KEY, 'true'),
      AsyncStorage.setItem(BOOT_COUNT_KEY, '0'),
    ]);
  } catch {
    // Non-critical — best effort
  }
}

/**
 * Controlled OTA update hook.
 *
 * Behavior:
 * 1. On mount, checks for available updates (no auto-download).
 * 2. If an update is available, downloads it in the background.
 * 3. On next app foreground (AppState), reloads to apply the update.
 *    This avoids interrupting the user mid-task.
 *
 * Does NOT run in __DEV__ mode (Expo Go / dev client).
 */
export function useOTAUpdates(): void {
  const updateDownloaded = useRef(false);

  const checkAndDownload = useCallback(async () => {
    if (__DEV__) return;

    try {
      const checkResult = await Updates.checkForUpdateAsync();
      if (!checkResult.isAvailable) return;

      const fetchResult = await Updates.fetchUpdateAsync();
      if (fetchResult.isNew) {
        updateDownloaded.current = true;
      }
    } catch (err) {
      // Silent failure — user keeps using current bundle.
      // Will retry on next launch.
      console.warn('[OTA] Update check failed:', err);
    }
  }, []);

  useEffect(() => {
    checkAndDownload();
  }, [checkAndDownload]);

  // Reload on next foreground if an update was downloaded
  useEffect(() => {
    if (__DEV__) return;

    const subscription = AppState.addEventListener(
      'change',
      (nextState: string) => {
        if (nextState === 'active' && updateDownloaded.current) {
          // Prevent duplicate reload calls from rapid foreground cycling
          updateDownloaded.current = false;
          Updates.reloadAsync().catch(() => {
            // Reload failed — restore flag so we retry on next foreground
            updateDownloaded.current = true;
          });
        }
      }
    );

    return () => subscription.remove();
  }, []);
}
