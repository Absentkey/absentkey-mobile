import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Updates from "expo-updates";
import { useEffect } from "react";
import { BOOT_COUNT_KEY, BOOT_SUCCESS_KEY } from "./update-constants";
export async function markBootSuccess(): Promise<void> {
  try {
    await Promise.all([
      AsyncStorage.setItem(BOOT_SUCCESS_KEY, "true"),
      AsyncStorage.setItem(BOOT_COUNT_KEY, "0"),
    ]);
  } catch {}
}
export function useOTAUpdates(): void {
  useEffect(() => {
    if (__DEV__) return;
    (async () => {
      try {
        const checkResult = await Updates.checkForUpdateAsync();
        if (!checkResult.isAvailable) return;
        await Updates.fetchUpdateAsync();
      } catch (err) {
        console.warn("[OTA] Update check failed:", err);
      }
    })();
  }, []);
}
