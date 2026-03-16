import * as AppleAuthentication from 'expo-apple-authentication';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

/**
 * Configure Google Sign In. Call once on app startup.
 * On iOS, iosClientId is required since there's no GoogleService-Info.plist.
 */
export function configureSocialAuth(googleWebClientId: string, googleIosClientId: string) {
    GoogleSignin.configure({
        webClientId: googleWebClientId,
        iosClientId: googleIosClientId,
        offlineAccess: false,
    });
}

/**
 * Trigger Google Sign In and return the ID token.
 */
export async function getGoogleIdToken(): Promise<string> {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    const idToken = response.data?.idToken;

    if (!idToken) {
        throw new Error('Google Sign In did not return an ID token');
    }

    return idToken;
}

/**
 * Trigger Apple Sign In and return the ID token.
 * Only available on iOS.
 */
export async function getAppleIdToken(): Promise<string> {
    const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
            AppleAuthentication.AppleAuthenticationScope.EMAIL,
            AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        ],
    });

    if (!credential.identityToken) {
        throw new Error('Apple Sign In did not return an identity token');
    }

    return credential.identityToken;
}

/**
 * Check if Apple Sign In is available (iOS 13+ only).
 */
export async function isAppleSignInAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') return false;
    return AppleAuthentication.isAvailableAsync();
}
