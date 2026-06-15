import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Updates from "expo-updates";
import {
  BOOT_COUNT_KEY,
  BOOT_SUCCESS_KEY,
  MAX_CRASH_COUNT,
} from "./update-constants";
let _checking = false;
export async function checkForPostUpdateCrash(): Promise<void> {
  if (_checking) return;
  _checking = true;
  try {
    if (__DEV__) return;
    if (Updates.isEmbeddedLaunch) return;
    const [bootSuccess, bootCountStr] = await Promise.all([
      AsyncStorage.getItem(BOOT_SUCCESS_KEY),
      AsyncStorage.getItem(BOOT_COUNT_KEY),
    ]);
    if (bootSuccess === "true" || bootSuccess === null) {
      await Promise.all([
        AsyncStorage.setItem(BOOT_SUCCESS_KEY, "false"),
        AsyncStorage.setItem(BOOT_COUNT_KEY, "0"),
      ]);
      return;
    }
    const crashCount = parseInt(bootCountStr || "0", 10) + 1;
    if (crashCount >= MAX_CRASH_COUNT) {
      console.warn(
        `[OTA Recovery] ${crashCount} consecutive crashes detected. ` +
          "Reloading  native error recovery will revert to embedded bundle.",
      );
      await Promise.all([
        AsyncStorage.setItem(BOOT_SUCCESS_KEY, "false"),
        AsyncStorage.setItem(BOOT_COUNT_KEY, "0"),
      ]);
      await Updates.reloadAsync();
    }
    await Promise.all([
      AsyncStorage.setItem(BOOT_SUCCESS_KEY, "false"),
      AsyncStorage.setItem(BOOT_COUNT_KEY, String(crashCount)),
    ]);
  } catch (err) {
    console.error("[OTA Recovery] Check failed:", err);
  } finally {
    _checking = false;
  }
}
