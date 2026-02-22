/**
 * Biometric authentication utilities
 * Provides Face ID / Touch ID / Fingerprint authentication for app lock
 */

import * as LocalAuthentication from 'expo-local-authentication';

export type BiometricType = 'face' | 'fingerprint' | 'iris' | null;

/**
 * Check if device has biometric hardware and enrolled biometrics
 */
export async function isBiometricAvailable(): Promise<boolean> {
    try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        if (!hasHardware) return false;

        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        return isEnrolled;
    } catch (error) {
        console.error('[Biometric] Error checking availability:', error);
        return false;
    }
}

/**
 * Get the type of biometric available on device
 */
export async function getBiometricType(): Promise<BiometricType> {
    try {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            return 'face';
        }
        if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
            return 'fingerprint';
        }
        if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
            return 'iris';
        }

        return null;
    } catch (error) {
        console.error('[Biometric] Error getting type:', error);
        return null;
    }
}

export interface AuthenticateResult {
    success: boolean;
    error?: string;
    cancelled?: boolean;
}

/**
 * Prompt user for biometric authentication
 */
export async function authenticate(promptMessage: string): Promise<AuthenticateResult> {
    try {
        const result = await LocalAuthentication.authenticateAsync({
            promptMessage,
            fallbackLabel: '', // Hide "Use Passcode" fallback - we handle password fallback ourselves
            disableDeviceFallback: true, // Don't use device PIN/pattern as fallback
            cancelLabel: 'Cancel',
        });

        if (result.success) {
            return { success: true };
        }

        // Handle different error types
        if (result.error === 'user_cancel') {
            return { success: false, cancelled: true };
        }

        return {
            success: false,
            error: result.error,
        };
    } catch (error) {
        console.error('[Biometric] Authentication error:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        };
    }
}
