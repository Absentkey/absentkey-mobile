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
const DEV_API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8787/api/v1';

export const env = {
    /** Whether running in development mode */
    isDev: __DEV__,

    /** Whether using production API */
    isProdApi: !__DEV__,

    /** API base URL - automatically selected based on environment */
    API_URL: __DEV__ ? DEV_API_URL : PROD_API_URL,
} as const;
