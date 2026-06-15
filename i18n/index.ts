import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en";
import tr from "./locales/tr";
const resources = {
  en: {
    translation: en,
  },
  tr: {
    translation: tr,
  },
};
const REGION_LOCALES = new Set<string>();
const VALID_LANGUAGE_CODES = new Set([...Object.keys(resources), "system"]);
export const LANGUAGE_STORAGE_KEY = "absentkey_language";
export const SUPPORTED_LANGUAGES: {
  code: string;
  native: string;
  english: string;
}[] = [
  {
    code: "system",
    native: "",
    english: "",
  },
  {
    code: "en",
    native: "English",
    english: "English",
  },
  {
    code: "tr",
    native: "Türkçe",
    english: "Turkish",
  },
];
export function getDeviceLanguage(): string {
  try {
    const locales = Localization.getLocales();
    if (locales && locales.length > 0) {
      const locale = locales[0];
      const langWithRegion = `${locale.languageCode}-${locale.regionCode}`;
      if (REGION_LOCALES.has(langWithRegion)) {
        return langWithRegion;
      }
      return locale.languageCode ?? "en";
    }
  } catch {}
  return "en";
}
i18n.use(initReactI18next).init({
  resources,
  lng: getDeviceLanguage(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});
export async function initLanguage(): Promise<void> {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && stored !== "system" && VALID_LANGUAGE_CODES.has(stored)) {
      await i18n.changeLanguage(stored);
    }
  } catch {}
}
export async function setLanguage(lang: string): Promise<boolean> {
  if (!VALID_LANGUAGE_CODES.has(lang)) {
    return false;
  }
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    const effectiveLang = lang === "system" ? getDeviceLanguage() : lang;
    await i18n.changeLanguage(effectiveLang);
    return true;
  } catch {
    return false;
  }
}
export async function getStoredLanguage(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    return stored ?? "system";
  } catch {
    return "system";
  }
}
export default i18n;
