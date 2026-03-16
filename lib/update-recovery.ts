import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';

import { BOOT_SUCCESS_KEY, BOOT_COUNT_KEY, MAX_CRASH_COUNT } from './update-constants';

/**
 * Check if the app is in a post-update crash loop.
 *
 * Logic:
 * 1. Read BOOT_SUCCESS from last run. If 'true' or null (fresh install), reset counter and continue.
 * 2. If 'false', the app crashed before markBootSuccess() ran → increment crash counter.
 * 3. If crash counter >= MAX_CRASH_COUNT, the OTA update is probably bad.
 *    Reload the app — the native ON_ERROR_RECOVERY mechanism handles fallback to embedded.
 *
 * Call this as early as possible in the root layout.
 * Runs concurrently with other init (useEffect cannot be awaited).
 */
let _checking = false;

export async function checkForPostUpdateCrash(): Promise<void> {
  // Prevent concurrent invocations (e.g., from fast remount)
  if (_checking) return;
  _checking = true;

  try {
    // Skip in dev mode — no OTA updates in dev
    if (__DEV__) return;

    // Skip if already running the embedded bundle — nothing to roll back to
    if (Updates.isEmbeddedLaunch) return;

    const [bootSuccess, bootCountStr] = await Promise.all([
      AsyncStorage.getItem(BOOT_SUCCESS_KEY),
      AsyncStorage.getItem(BOOT_COUNT_KEY),
    ]);

    // 'true' = last boot succeeded, null = fresh install / cleared storage
    // In both cases, reset for this boot and continue normally.
    if (bootSuccess === 'true' || bootSuccess === null) {
      await Promise.all([
        AsyncStorage.setItem(BOOT_SUCCESS_KEY, 'false'),
        AsyncStorage.setItem(BOOT_COUNT_KEY, '0'),
      ]);
      return;
    }

    // Last boot did NOT complete successfully (bootSuccess === 'false')
    const crashCount = parseInt(bootCountStr || '0', 10) + 1;

    if (crashCount >= MAX_CRASH_COUNT) {
      console.warn(
        `[OTA Recovery] ${crashCount} consecutive crashes detected. ` +
          'Reloading — native error recovery will revert to embedded bundle.'
      );
      // Reset counter before reloading, so we don't loop if embedded also fails
      await Promise.all([
        AsyncStorage.setItem(BOOT_SUCCESS_KEY, 'false'),
        AsyncStorage.setItem(BOOT_COUNT_KEY, '0'),
      ]);
      // ON_ERROR_RECOVERY config tells the native layer to fall back to embedded
      // when the app crashes before rendering content.
      await Updates.reloadAsync();
      // reloadAsync() terminates the JS context — code below never runs
    }

    // Under threshold — increment and continue booting
    await Promise.all([
      AsyncStorage.setItem(BOOT_SUCCESS_KEY, 'false'),
      AsyncStorage.setItem(BOOT_COUNT_KEY, String(crashCount)),
    ]);
  } catch (err) {
    // If AsyncStorage itself fails, don't block the app
    console.error('[OTA Recovery] Check failed:', err);
  } finally {
    _checking = false;
  }
}
