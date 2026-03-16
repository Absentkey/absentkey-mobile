/**
 * Environment configuration for the mobile app
 * Centralizes all environment-dependent values
 *
 * Usage:
 *   import { env } from '@/lib/env';
 *   fetch(`${env.API_URL}/auth/login`, ...)
 *
 * Development: expo start / expo run:android (uses DEV_API_URL)
 * Production: expo run:android --variant release (uses PROD_API_URL)
 */

import Constants from 'expo-constants';

const PROD_API_URL = 'https://api.absentkey.com/api/v1';

// In dev, use the debuggerHost IP (same IP Expo uses for the QR code).
// This works on both emulators and physical devices on the same network.
// Falls back to the baked-in config value, then localhost.
const debuggerHost = Constants.expoGoConfig?.debuggerHost?.split(':')[0];
const DEV_API_URL = debuggerHost
    ? `http://${debuggerHost}:8787/api/v1`
    : (Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8787/api/v1');

export const env = {
    /** Whether running in development mode */
    isDev: __DEV__,

    /** Whether using production API */
    isProdApi: !__DEV__,

    /** API base URL - automatically selected based on environment */
    API_URL: __DEV__ ? DEV_API_URL : PROD_API_URL,

    /** Google Web Client ID for social login token verification */
    googleWebClientId: Constants.expoConfig?.extra?.googleWebClientId ?? '',

    /** Google iOS Client ID for Google Sign-In on iOS */
    googleIosClientId: Constants.expoConfig?.extra?.googleIosClientId ?? '',
} as const;
