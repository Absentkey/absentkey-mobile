import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Import typed locale wrappers - these will error at compile time if any keys are missing
import en from './locales/en';
import tr from './locales/tr';

const resources = {
    en: { translation: en },
    tr: { translation: tr },
};

/** Locales that use region variants (e.g. pt-BR, zh-CN) */
const REGION_LOCALES = new Set<string>();

/** Valid language codes derived from resources + 'system' sentinel */
const VALID_LANGUAGE_CODES = new Set([...Object.keys(resources), 'system']);

export const LANGUAGE_STORAGE_KEY = 'absentkey_language';

/** Supported languages with display names. Single source of truth for the language picker. */
export const SUPPORTED_LANGUAGES: { code: string; native: string; english: string }[] = [
    { code: 'system', native: '', english: '' },
    { code: 'en', native: 'English', english: 'English' },
    { code: 'tr', native: 'Türkçe', english: 'Turkish' },
];

/**
 * Get the device's preferred language, handling region variants.
 * Returns a language code that matches our resource keys.
 */
export function getDeviceLanguage(): string {
    try {
        const locales = Localization.getLocales();
        if (locales && locales.length > 0) {
            const locale = locales[0];
            const langWithRegion = `${locale.languageCode}-${locale.regionCode}`;
            if (REGION_LOCALES.has(langWithRegion)) {
                return langWithRegion;
            }
            return locale.languageCode ?? 'en';
        }
    } catch {
        // Silent fallback
    }
    return 'en';
}

// Synchronous init with device locale for instant first render
i18n.use(initReactI18next).init({
    resources,
    lng: getDeviceLanguage(),
    fallbackLng: "en",
    interpolation: {
        escapeValue: false,
    },
});

/**
 * Load persisted language preference and apply it.
 * Call once on app startup (e.g. in root layout useEffect).
 * If stored value is 'system', absent, or invalid, keeps the device locale.
 */
export async function initLanguage(): Promise<void> {
    try {
        const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored && stored !== 'system' && VALID_LANGUAGE_CODES.has(stored)) {
            await i18n.changeLanguage(stored);
        }
    } catch {
        // Silent fallback — keep device locale
    }
}

/**
 * Change the app language and persist the choice.
 * Pass 'system' to revert to the device locale.
 * Returns true if the language was changed and persisted successfully.
 */
export async function setLanguage(lang: string): Promise<boolean> {
    if (!VALID_LANGUAGE_CODES.has(lang)) {
        return false;
    }
    try {
        await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
        const effectiveLang = lang === 'system' ? getDeviceLanguage() : lang;
        await i18n.changeLanguage(effectiveLang);
        return true;
    } catch {
        return false;
    }
}

/**
 * Read the stored language preference.
 * Returns 'system' if no preference has been saved.
 */
export async function getStoredLanguage(): Promise<string> {
    try {
        const stored = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
        return stored ?? 'system';
    } catch {
        return 'system';
    }
}

export default i18n;
