import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import i18n from '../i18n';
import { checkEmail, socialLogin } from '../lib/api/auth';
import {
    getBiometricType,
    isBiometricAvailable,
    type BiometricType,
} from '../lib/biometric';
import { env } from '../lib/env';
import { parseApiError } from '../lib/error-utils';
import { isShareIntentActive } from '../lib/share-intent-store';
import {
    getPrivateKeyHash,
    hasKeyPairSetup,
    isBiometricEnabled as checkBiometricEnabled,
    setBiometricEnabled as storeBiometricEnabled,
} from '../lib/secure-store';
import { getAppleIdToken, getGoogleIdToken } from '../lib/social-auth';
import { useSecrets } from './secrets-context';

const { API_URL } = env;

// Lock app after 10 seconds in background
const LOCK_TIMEOUT_MS = 10_000;

interface User {
    id: string;
    email: string;
    verifiedAt: string | null;
    hasKeyPair: boolean;
    deletionScheduledAt: number | null;
}

interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

interface AuthContextType {
    // User state
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean; // Independent boolean - false when locked
    hasSession: boolean;
    storedEmail: string | null;
    pendingVerificationEmail: string | null;
    pendingLoginEmail: string | null;
    needsRecovery: boolean;
    needsKeyCreation: boolean;
    privateKeyHash: string | null;
    authProvider: 'email' | 'google' | 'apple' | null;

    // Biometric state
    biometricAvailable: boolean;
    biometricEnabled: boolean;
    biometricType: BiometricType;

    // Auth actions
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<{ userId: string }>;
    verifyEmail: (email: string, code: string) => Promise<AuthTokens>;
    verifyLogin: (email: string, code: string) => Promise<void>;
    resendCode: (email: string) => Promise<void>;
    resendLoginCode: (email: string) => Promise<void>;
    cancelPendingVerification: () => Promise<void>;
    signOut: () => Promise<void>;
    refreshUser: () => Promise<void>;
    refreshKeyStatus: () => Promise<void>;
    checkEmail: (email: string) => Promise<{ exists: boolean; provider?: 'google' | 'apple' }>;
    signInWithSocial: (provider: 'google' | 'apple') => Promise<void>;

    // Unlock actions
    unlockWithPassword: (password: string) => Promise<void>;
    unlockWithBiometric: () => Promise<void>;
    unlockWithSocial: (provider: 'google' | 'apple') => Promise<{ needsBiometricNudge: boolean }>;
    lock: () => void;
    unlock: () => void;

    // Biometric settings
    setBiometricEnabled: (enabled: boolean) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

async function saveTokens(tokens: AuthTokens) {
    await SecureStore.setItemAsync('accessToken', tokens.accessToken);
    await SecureStore.setItemAsync('refreshToken', tokens.refreshToken);
}

async function clearTokens() {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
}

/** Clear pending verification/login state from SecureStore. Exported for testability. */
export async function clearPendingVerificationState() {
    await SecureStore.deleteItemAsync('pendingVerificationEmail');
    await SecureStore.deleteItemAsync('pendingLoginEmail');
}

async function getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync('accessToken');
}

async function getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync('refreshToken');
}

export function AuthProvider({ children }: { children: ReactNode }) {
    // User state
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false); // Independent boolean
    const [hasSession, setHasSession] = useState(false);
    const [storedEmail, setStoredEmail] = useState<string | null>(null);
    const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
    const [pendingLoginEmail, setPendingLoginEmail] = useState<string | null>(null);
    const [needsRecovery, setNeedsRecovery] = useState(false);
    const [needsKeyCreation, setNeedsKeyCreation] = useState(false);
    const [privateKeyHash, setPrivateKeyHash] = useState<string | null>(null);
    const [authProvider, setAuthProvider] = useState<'email' | 'google' | 'apple' | null>(null);

    // Biometric state
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricEnabled, setBiometricEnabledState] = useState(false);
    const [biometricType, setBiometricType] = useState<BiometricType>(null);

    const { clearSecrets } = useSecrets();

    // Refs for background timer
    const backgroundedAt = useRef<number>(0);
    const biometricEnabledRef = useRef(false);

    // Check biometric availability on mount
    useEffect(() => {
        async function checkBiometric() {
            const available = await isBiometricAvailable();
            setBiometricAvailable(available);

            if (available) {
                const type = await getBiometricType();
                setBiometricType(type);
            }
        }
        checkBiometric();
    }, []);

    // Load biometric preference when user changes
    useEffect(() => {
        async function loadBiometricPreference() {
            if (user?.id) {
                const enabled = await checkBiometricEnabled(user.id);
                setBiometricEnabledState(enabled);
                biometricEnabledRef.current = enabled;
            }
        }
        loadBiometricPreference();
    }, [user?.id]);

    // Background timer - lock after 10 seconds
    useEffect(() => {
        function handleAppStateChange(nextAppState: AppStateStatus) {
            if (nextAppState === 'background' || nextAppState === 'inactive') {
                backgroundedAt.current = Date.now();
            }

            if (nextAppState === 'active' && user && isAuthenticated) {
                const elapsed = Date.now() - backgroundedAt.current;
                if (elapsed > LOCK_TIMEOUT_MS && biometricEnabledRef.current) {
                    if (isShareIntentActive()) {
                        console.log('[Auth] Share intent active, skipping lock');
                    } else {
                        console.log('[Auth] App was in background for', elapsed, 'ms, locking...');
                        setIsAuthenticated(false);
                    }
                }
            }
        }

        const subscription = AppState.addEventListener('change', handleAppStateChange);
        return () => subscription.remove();
    }, [user, isAuthenticated]);

    // Resolve key status for a given user. Returns the hash directly.
    // Called imperatively inside auth flows BEFORE navigating.
    async function resolveKeyStatus(userData: User): Promise<string | null> {
        if (!userData.hasKeyPair) {
            setNeedsKeyCreation(true);
            setNeedsRecovery(false);
            setPrivateKeyHash(null);
            return null;
        }

        setNeedsKeyCreation(false);
        const hasLocalKey = await hasKeyPairSetup(userData.id);
        setNeedsRecovery(!hasLocalKey);
        const hash = await getPrivateKeyHash(userData.id);
        setPrivateKeyHash(hash);
        return hash;
    }

    // Also keep checkKeyStatus for use as refreshKeyStatus (called from secrets screen on focus)
    const checkKeyStatus = useCallback(async () => {
        if (!user?.id) {
            setNeedsKeyCreation(false);
            setNeedsRecovery(false);
            setPrivateKeyHash(null);
            return;
        }
        await resolveKeyStatus(user);
    }, [user?.id, user?.hasKeyPair]);

    // Run checkKeyStatus when user changes (fallback for edge cases)
    useEffect(() => {
        checkKeyStatus();
    }, [checkKeyStatus]);

    // Check for existing session on mount
    useEffect(() => {
        checkSession();
    }, []);

    async function checkSession() {
        console.log('[Auth] checkSession starting...');
        try {
            const token = await getAccessToken();
            const email = await SecureStore.getItemAsync('userEmail');

            console.log('[Auth] Tokens from SecureStore:', {
                accessToken: token ? `${token.substring(0, 20)}...` : 'NULL',
                storedEmail: email || 'NULL',
            });

            if (token && email) {
                console.log('[Auth] Session found, showing welcome-back screen');

                // Load biometric preference using lastUserId (before user is authenticated)
                const lastUserId = await SecureStore.getItemAsync('lastUserId');
                if (lastUserId) {
                    const enabled = await checkBiometricEnabled(lastUserId);
                    console.log('[Auth] Loaded biometric preference for lastUserId:', enabled);
                    setBiometricEnabledState(enabled);
                    biometricEnabledRef.current = enabled;
                }

                // Load auth provider preference
                const storedProvider = await SecureStore.getItemAsync('authProvider');
                if (storedProvider === 'google' || storedProvider === 'apple' || storedProvider === 'email') {
                    setAuthProvider(storedProvider);
                }

                setHasSession(true);
                setStoredEmail(email);
            } else {
                // Check if user was mid-registration (process killed during OTP wait)
                const pendingEmail = await SecureStore.getItemAsync('pendingVerificationEmail');
                if (pendingEmail) {
                    console.log('[Auth] Pending verification found for:', pendingEmail);
                    setPendingVerificationEmail(pendingEmail);
                }

                // Check if user was mid-login-verification (process killed during OTP wait)
                const pendingLogin = await SecureStore.getItemAsync('pendingLoginEmail');
                if (pendingLogin) {
                    console.log('[Auth] Pending login verification found for:', pendingLogin);
                    setPendingLoginEmail(pendingLogin);
                }

                console.log('[Auth] No session found, staying on welcome screen');
                setHasSession(false);
                setStoredEmail(null);
            }
        } catch (error) {
            console.log('[Auth] checkSession error:', error);
            setHasSession(false);
            setStoredEmail(null);
        } finally {
            setIsLoading(false);
        }
    }

    async function refreshUser() {
        const token = await getAccessToken();
        if (!token) return;

        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
            const data = await response.json();
            setUser(data.user);
        }
    }

    async function signIn(email: string, password: string) {
        // Every /login call requires OTP. The server validates the password
        // and sends a verification code to the user's email.
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
            const error = parseApiError(data);
            // LOGIN_VERIFICATION_REQUIRED = password correct, OTP sent
            if (error.code === 'LOGIN_VERIFICATION_REQUIRED') {
                await SecureStore.setItemAsync('pendingLoginEmail', email);
                setPendingLoginEmail(email);
                router.push({ pathname: '/(auth)/verify', params: { email, mode: 'login' } });
                return;
            }
            throw error;
        }

        // Server always returns 403 LOGIN_VERIFICATION_REQUIRED for valid credentials.
        // A 200 here means something unexpected happened.
        throw new Error('Unexpected response from login endpoint');
    }

    async function verifyLogin(email: string, code: string) {
        const response = await fetch(`${API_URL}/auth/verify-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, code }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw parseApiError(data);
        }

        // Clear pending login state
        await SecureStore.deleteItemAsync('pendingLoginEmail');
        setPendingLoginEmail(null);

        await saveTokens(data);
        await SecureStore.setItemAsync('userEmail', email);

        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${data.accessToken}` },
        });

        if (!meResponse.ok) {
            throw new Error('Failed to fetch user data');
        }

        const meData = await meResponse.json();
        setUser(meData.user);
        setHasSession(true);
        setStoredEmail(email);
        await SecureStore.setItemAsync('lastUserId', meData.user.id);
        await SecureStore.setItemAsync('authProvider', 'email');
        setAuthProvider('email');

        // Resolve key status BEFORE setting authenticated — share intent
        // hook triggers on isAuthenticated and needs needsKeyCreation /
        // needsRecovery to be resolved first.
        await resolveKeyStatus(meData.user);
        setIsAuthenticated(true);

        if (!isShareIntentActive()) router.replace('/(app)/secrets');
    }

    async function resendLoginCode(email: string) {
        const response = await fetch(`${API_URL}/auth/resend-login-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw parseApiError(data);
        }
    }

    async function signUp(email: string, password: string): Promise<{ userId: string }> {
        const language = i18n.language?.slice(0, 2) || 'en';

        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, language }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw parseApiError(data);
        }

        // Persist email so verify screen survives process kill
        await SecureStore.setItemAsync('pendingVerificationEmail', email);
        setPendingVerificationEmail(email);

        return { userId: data.userId };
    }

    async function verifyEmail(email: string, code: string): Promise<AuthTokens> {
        const response = await fetch(`${API_URL}/auth/verify-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, code }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw parseApiError(data);
        }

        // Clear pending verification state
        await SecureStore.deleteItemAsync('pendingVerificationEmail');
        setPendingVerificationEmail(null);

        await saveTokens(data);
        await SecureStore.setItemAsync('userEmail', email);

        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${data.accessToken}` },
        });
        if (meResponse.ok) {
            const meData = await meResponse.json();
            setUser(meData.user);
            setHasSession(true);
            setStoredEmail(email);
            await SecureStore.setItemAsync('lastUserId', meData.user.id);
            await SecureStore.setItemAsync('authProvider', 'email');
            setAuthProvider('email');

            // Resolve key status BEFORE setting authenticated — share intent
            // hook triggers on isAuthenticated and needs needsKeyCreation /
            // needsRecovery to be resolved first.
            await resolveKeyStatus(meData.user);
            setIsAuthenticated(true);
        }

        await new Promise((resolve) => setTimeout(resolve, 500));
        router.replace('/(app)/secrets/create-key');
        return data;
    }

    async function resendCode(email: string) {
        const response = await fetch(`${API_URL}/auth/resend-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw parseApiError(data);
        }
    }

    // Unlock with password (token refresh only -- same as biometric unlock).
    // The password field on welcome-back is a local gate; server auth is
    // handled entirely by the refresh token. No /login call = no OTP triggered.
    async function unlockWithPassword(_password: string) {
        // If user is already in memory (locked from background), just unlock.
        if (user) {
            console.log('[Auth] User in memory, unlocking without API call');
            setIsAuthenticated(true);
            if (!isShareIntentActive()) router.replace('/(app)/secrets');
            return;
        }

        // Cold start -- refresh tokens
        const refreshTokenValue = await getRefreshToken();
        if (!refreshTokenValue) {
            throw new Error('No refresh token');
        }

        const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: refreshTokenValue }),
        });

        if (!refreshResponse.ok) {
            throw new Error('Session expired');
        }

        const tokens = await refreshResponse.json();
        await saveTokens(tokens);

        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${tokens.accessToken}` },
        });

        if (!meResponse.ok) {
            throw new Error('Failed to fetch user data');
        }

        const meData = await meResponse.json();
        console.log('[Auth] User unlocked with password:', meData.user?.id);
        setUser(meData.user);
        await SecureStore.setItemAsync('lastUserId', meData.user.id);

        // Resolve key status BEFORE setting authenticated — share intent
        // hook triggers on isAuthenticated and needs needsKeyCreation /
        // needsRecovery to be resolved first.
        await resolveKeyStatus(meData.user);
        setIsAuthenticated(true);
        if (!isShareIntentActive()) router.replace('/(app)/secrets');
    }

    // Unlock with biometric (token refresh)
    async function unlockWithBiometric() {
        // If user is already in memory (locked from background), just unlock.
        // privateKeyHash is already set from the original login, no need to re-resolve.
        if (user) {
            console.log('[Auth] User in memory, unlocking without API call');
            setIsAuthenticated(true);
            if (!isShareIntentActive()) router.replace('/(app)/secrets');
            return;
        }

        // Cold start - need to refresh tokens
        const refreshTokenValue = await getRefreshToken();
        if (!refreshTokenValue) {
            throw new Error('No refresh token');
        }

        const response = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: refreshTokenValue }),
        });

        if (!response.ok) {
            throw new Error('Session expired');
        }

        const tokens = await response.json();
        await saveTokens(tokens);

        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${tokens.accessToken}` },
        });

        if (meResponse.ok) {
            const meData = await meResponse.json();
            console.log('[Auth] User unlocked with biometric:', meData.user?.id);
            setUser(meData.user);
            await SecureStore.setItemAsync('lastUserId', meData.user.id);

            // Resolve key status BEFORE setting authenticated — share intent
            // hook triggers on isAuthenticated and needs needsKeyCreation /
            // needsRecovery to be resolved first.
            await resolveKeyStatus(meData.user);
            setIsAuthenticated(true);
        } else {
            throw new Error('Failed to fetch user data');
        }
        if (!isShareIntentActive()) router.replace('/(app)/secrets');
    }

    // Check email existence and provider
    async function handleCheckEmail(email: string): Promise<{ exists: boolean; provider?: 'google' | 'apple' }> {
        return checkEmail(email);
    }

    // Sign in with social provider (Google or Apple)
    async function handleSignInWithSocial(provider: 'google' | 'apple') {
        // 1. Get ID token from native SDK
        const idToken = provider === 'google'
            ? await getGoogleIdToken()
            : await getAppleIdToken();

        // 2. Send to API
        const language = i18n.language?.slice(0, 2) || 'en';
        const result = await socialLogin(provider, idToken, language);

        // 3. Store tokens + auth provider
        await saveTokens(result);
        await SecureStore.setItemAsync('authProvider', provider);

        // 4. Fetch user info (same pattern as verifyLogin)
        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${result.accessToken}` },
        });

        if (!meResponse.ok) {
            throw new Error('Failed to fetch user data');
        }

        const meData = await meResponse.json();
        setUser(meData.user);
        setAuthProvider(provider);
        setHasSession(true);
        await SecureStore.setItemAsync('userEmail', meData.user.email);
        await SecureStore.setItemAsync('lastUserId', meData.user.id);

        // 5. Resolve key status BEFORE setting authenticated — share intent
        // hook triggers on isAuthenticated and needs needsKeyCreation /
        // needsRecovery to be resolved first.
        await resolveKeyStatus(meData.user);
        setIsAuthenticated(true);

        if (result.isNewUser) {
            // New user -> needs to create keypair
            router.replace('/(app)/secrets/create-key');
        } else if (!isShareIntentActive()) {
            // Existing user -> go to app (skip if share intent will navigate)
            router.replace('/(app)/secrets');
        }
    }

    // Unlock with social provider (welcome-back screen).
    // Returns { needsBiometricNudge } so the calling screen can show a modal before navigating.
    async function handleUnlockWithSocial(provider: 'google' | 'apple'): Promise<{ needsBiometricNudge: boolean }> {
        const shouldNudge = () => biometricAvailable && !biometricEnabledRef.current;

        // Fast path: if user is still in memory (just background-locked), skip the API call.
        // Same pattern as unlockWithPassword and unlockWithBiometric.
        if (user) {
            console.log('[Auth] User in memory, unlocking without social re-auth');
            setIsAuthenticated(true);
            return { needsBiometricNudge: shouldNudge() };
        }

        // Cold start: no user in memory, need to re-authenticate
        const idToken = provider === 'google'
            ? await getGoogleIdToken()
            : await getAppleIdToken();

        const language = i18n.language?.slice(0, 2) || 'en';
        const result = await socialLogin(provider, idToken, language);

        await saveTokens(result);

        // Fetch user info (same pattern as verifyLogin)
        const meResponse = await fetch(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${result.accessToken}` },
        });

        if (!meResponse.ok) {
            throw new Error('Failed to fetch user data');
        }

        const meData = await meResponse.json();
        console.log('[Auth] User unlocked with social:', meData.user?.id);
        setUser(meData.user);
        await SecureStore.setItemAsync('lastUserId', meData.user.id);

        // Resolve key status BEFORE setting authenticated — share intent
        // hook triggers on isAuthenticated and needs needsKeyCreation /
        // needsRecovery to be resolved first.
        await resolveKeyStatus(meData.user);
        setIsAuthenticated(true);

        return { needsBiometricNudge: shouldNudge() };
    }

    // Simple lock/unlock
    function lock() {
        console.log('[Auth] Locking app');
        setIsAuthenticated(false);
    }

    function unlock() {
        console.log('[Auth] Unlocking app');
        setIsAuthenticated(true);
    }

    // Toggle biometric setting
    async function handleSetBiometricEnabled(enabled: boolean): Promise<boolean> {
        if (!user?.id) return false;

        try {
            // If enabling, verify biometric works first
            if (enabled) {
                const { authenticate } = await import('../lib/biometric');
                const result = await authenticate(i18n.t('biometric.enablePrompt'));
                if (!result.success) {
                    console.log('[Auth] Biometric verification failed or cancelled');
                    return false;
                }
            }

            await storeBiometricEnabled(user.id, enabled);
            setBiometricEnabledState(enabled);
            biometricEnabledRef.current = enabled;
            console.log('[Auth] Biometric enabled set to:', enabled);
            return true;
        } catch (error) {
            console.error('[Auth] Failed to set biometric:', error);
            return false;
        }
    }

    async function cancelPendingVerification() {
        await clearPendingVerificationState();
        setPendingVerificationEmail(null);
        setPendingLoginEmail(null);
    }

    async function signOut() {
        const currentUserId = user?.id;
        try {
            const token = await getAccessToken();
            if (token) {
                await fetch(`${API_URL}/auth/logout`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                });
            }
        } finally {
            if (currentUserId) {
                const { clearAllSecureStorage } = await import('../lib/secure-store');
                await clearAllSecureStorage(currentUserId);
            }
            await clearTokens();
            await SecureStore.deleteItemAsync('userEmail');
            await SecureStore.deleteItemAsync('lastUserId');
            await SecureStore.deleteItemAsync('pendingVerificationEmail');
            await SecureStore.deleteItemAsync('pendingLoginEmail');
            await SecureStore.deleteItemAsync('authProvider');
            try { await GoogleSignin.signOut(); } catch { /* ignore if not signed in via Google */ }
            setUser(null);
            setIsAuthenticated(false);
            setHasSession(false);
            setStoredEmail(null);
            setAuthProvider(null);
            setBiometricEnabledState(false);
            biometricEnabledRef.current = false;
            clearSecrets();
            router.replace('/(auth)');
        }
    }

    return (
        <AuthContext.Provider
            value={{
                // User state
                user,
                isLoading,
                isAuthenticated,
                hasSession,
                storedEmail,
                pendingVerificationEmail,
                pendingLoginEmail,
                needsRecovery,
                needsKeyCreation,
                privateKeyHash,
                authProvider,

                // Biometric state
                biometricAvailable,
                biometricEnabled,
                biometricType,

                // Auth actions
                signIn,
                signUp,
                verifyEmail,
                verifyLogin,
                resendCode,
                resendLoginCode,
                cancelPendingVerification,
                signOut,
                refreshUser,
                refreshKeyStatus: checkKeyStatus,
                checkEmail: handleCheckEmail,
                signInWithSocial: handleSignInWithSocial,

                // Unlock actions
                unlockWithPassword,
                unlockWithBiometric,
                unlockWithSocial: handleUnlockWithSocial,
                lock,
                unlock,

                // Biometric settings
                setBiometricEnabled: handleSetBiometricEnabled,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
