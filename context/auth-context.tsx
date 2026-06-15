import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import i18n from "../i18n";
import { checkEmail, socialLogin } from "../lib/api/auth";
import { updateName as apiUpdateName } from "../lib/api/users";
import {
  getBiometricType,
  getDeviceSecurityLevel,
  type BiometricType,
  type DeviceSecurityLevel,
} from "../lib/biometric";
import { clearAllLocalData } from "../lib/db/cleanup";
import { env } from "../lib/env";
import { parseApiError } from "../lib/error-utils";
import { getActiveKeyId, LOCAL_VAULT_ID } from "../lib/key-identity";
import { routePostAuth } from "../lib/post-auth-routing";
import {
  isBiometricEnabled as checkBiometricEnabled,
  getPrivateKey,
  getPrivateKeyHash,
  hasKeyPairSetup,
  hasLocalVaultActive,
  setBiometricEnabled as storeBiometricEnabled,
} from "../lib/secure-store";
import { isShareIntentActive } from "../lib/share-intent-store";
import { clearPendingPaywall } from "../lib/paywall-intent";
import { getAppleIdToken, getGoogleIdToken } from "../lib/social-auth";
import { useSecrets } from "./secrets-context";
const { API_URL } = env;
const LOCK_TIMEOUT_MS = 10_000;
interface User {
  id: string;
  email: string;
  name: string | null;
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
  user: User | null;
  userRefreshed: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasSession: boolean;
  hasLocalVault: boolean;
  localVaultUnlocked: boolean;
  storedEmail: string | null;
  storedName: string | null;
  pendingVerificationEmail: string | null;
  pendingLoginEmail: string | null;
  needsRecovery: boolean;
  needsKeyCreation: boolean;
  needsKeyConflict: boolean;
  setNeedsKeyConflict: (value: boolean) => void;
  privateKeyHash: string | null;
  authProvider: "email" | "google" | "apple" | null;
  biometricEnabled: boolean;
  biometricType: BiometricType;
  deviceSecurityLevel: DeviceSecurityLevel;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  setName: (name: string | null) => Promise<void>;
  verifyEmail: (
    email: string,
    code: string,
  ) => Promise<
    AuthTokens & {
      userId: string;
    }
  >;
  verifyLogin: (
    email: string,
    code: string,
  ) => Promise<{
    userId: string;
  }>;
  completePasswordReset: (
    email: string,
    code: string,
    newPassword: string,
  ) => Promise<{
    userId: string;
  }>;
  resendCode: (email: string) => Promise<void>;
  resendLoginCode: (email: string) => Promise<void>;
  cancelPendingVerification: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshKeyStatus: () => Promise<void>;
  checkEmail: (email: string) => Promise<{
    exists: boolean;
    provider?: "google" | "apple";
    unverified?: boolean;
  }>;
  signInWithSocial: (provider: "google" | "apple") => Promise<{
    isNewUser: boolean;
    userId: string;
  }>;
  unlockWithPassword: (password: string) => Promise<void>;
  unlockWithDeviceSecurity: () => Promise<void>;
  unlockWithSocial: (provider: "google" | "apple") => Promise<void>;
  unlockLocalVault: () => Promise<void>;
  lock: () => void;
  unlock: () => void;
  setBiometricEnabled: (enabled: boolean) => Promise<boolean>;
  pendingBiometricNudge: boolean;
  queueBiometricNudge: () => void;
  dismissBiometricNudge: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
async function saveTokens(tokens: AuthTokens) {
  await SecureStore.setItemAsync("accessToken", tokens.accessToken);
  await SecureStore.setItemAsync("refreshToken", tokens.refreshToken);
}
async function clearTokens() {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
}
export async function clearPendingVerificationState() {
  await SecureStore.deleteItemAsync("pendingVerificationEmail");
  await SecureStore.deleteItemAsync("pendingLoginEmail");
}
async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync("accessToken");
}
async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync("refreshToken");
}
async function setOrDelete(key: string, value: string | null) {
  if (value !== null && value.length > 0)
    await SecureStore.setItemAsync(key, value);
  else await SecureStore.deleteItemAsync(key);
}
async function cacheUserSnapshot(user: User) {
  await SecureStore.setItemAsync("lastUserId", user.id);
  await SecureStore.setItemAsync(
    "lastUserHasKeyPair",
    user.hasKeyPair ? "true" : "false",
  );
  await setOrDelete("lastUserName", user.name);
  await setOrDelete(
    "lastDeletionScheduledAt",
    user.deletionScheduledAt != null ? String(user.deletionScheduledAt) : null,
  );
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userRefreshed, setUserRefreshed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [hasLocalVault, setHasLocalVault] = useState(false);
  const [localVaultUnlocked, setLocalVaultUnlocked] = useState(false);
  const [storedEmail, setStoredEmail] = useState<string | null>(null);
  const [storedName, setStoredName] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<
    string | null
  >(null);
  const [pendingLoginEmail, setPendingLoginEmail] = useState<string | null>(
    null,
  );
  const [needsRecovery, setNeedsRecovery] = useState(false);
  const [needsKeyCreation, setNeedsKeyCreation] = useState(false);
  const [needsKeyConflict, setNeedsKeyConflict] = useState(false);
  const [privateKeyHash, setPrivateKeyHash] = useState<string | null>(null);
  const [authProvider, setAuthProvider] = useState<
    "email" | "google" | "apple" | null
  >(null);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType>(null);
  const [deviceSecurityLevel, setDeviceSecurityLevel] =
    useState<DeviceSecurityLevel>("none");
  const [pendingBiometricNudge, setPendingBiometricNudge] = useState(false);
  const { clearSecrets } = useSecrets();
  const backgroundedAt = useRef<number>(0);
  const biometricEnabledRef = useRef(false);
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
  useEffect(() => {
    function handleAppStateChange(nextAppState: AppStateStatus) {
      if (nextAppState === "background" || nextAppState === "inactive") {
        backgroundedAt.current = Date.now();
      }
      if (
        nextAppState === "active" &&
        ((user && isAuthenticated) || localVaultUnlocked)
      ) {
        const elapsed = Date.now() - backgroundedAt.current;
        const shouldLock = localVaultUnlocked
          ? true
          : biometricEnabledRef.current;
        if (elapsed > LOCK_TIMEOUT_MS && shouldLock) {
          if (isShareIntentActive()) {
            console.log("[Auth] Share intent active, skipping lock");
          } else {
            console.log(
              "[Auth] App was in background for",
              elapsed,
              "ms, locking...",
            );
            lock();
          }
        }
      }
    }
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [user, isAuthenticated, localVaultUnlocked]);
  async function resolveKeyStatus(userData: User): Promise<{
    needsKeyCreation: boolean;
    needsRecovery: boolean;
  }> {
    if (!userData.hasKeyPair) {
      setNeedsKeyCreation(true);
      setNeedsRecovery(false);
      setPrivateKeyHash(null);
      return {
        needsKeyCreation: true,
        needsRecovery: false,
      };
    }
    setNeedsKeyCreation(false);
    const hasLocalKey = await hasKeyPairSetup(userData.id);
    setNeedsRecovery(!hasLocalKey);
    const hash = await getPrivateKeyHash(userData.id);
    setPrivateKeyHash(hash);
    return {
      needsKeyCreation: false,
      needsRecovery: !hasLocalKey,
    };
  }
  async function detectKeyConflict(u: User): Promise<boolean> {
    if (!u.hasKeyPair) return false;
    const conflict = (await getPrivateKey(LOCAL_VAULT_ID)) !== null;
    setNeedsKeyConflict(conflict);
    return conflict;
  }
  async function loadUserFromMe(token: string): Promise<User> {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(i18n.t("errors.fetchUserFailed"));
    }
    const data = await response.json();
    setUser(data.user);
    setUserRefreshed(true);
    setStoredName(data.user.name);
    await cacheUserSnapshot(data.user);
    return data.user;
  }
  function clearSessionFlags() {
    setHasSession(false);
    setIsAuthenticated(false);
    setPendingBiometricNudge(false);
    setNeedsKeyConflict(false);
    clearPendingPaywall();
  }
  async function activateAndRoute(
    userData: User,
    options?: {
      respectShareIntent?: boolean;
      onboarding?: boolean;
    },
  ): Promise<void> {
    if (!userData.hasKeyPair) {
      const localKeyPresent = (await getPrivateKey(LOCAL_VAULT_ID)) !== null;
      if (localKeyPresent) {
        const { bindLocalKeyToAccount } = await import("../lib/save-keypair");
        try {
          await bindLocalKeyToAccount(userData.id);
          userData = {
            ...userData,
            hasKeyPair: true,
          };
          setUser(userData);
          await cacheUserSnapshot(userData);
          setHasLocalVault(false);
        } catch (bindErr) {
          console.error(
            "[Auth] local key bind failed during activation; continuing:",
            bindErr,
          );
        }
      } else if (await hasLocalVaultActive()) {
        console.error(
          "[Auth] local-vault-active flag set but no local key present; clearing stale flag",
        );
        const { clearLocalVaultActive } = await import("../lib/secure-store");
        await clearLocalVaultActive();
        setHasLocalVault(false);
      }
    }
    const needsKeyConflict = await detectKeyConflict(userData);
    const keyStatus = await resolveKeyStatus(userData);
    setHasSession(true);
    setIsAuthenticated(true);
    const target = routePostAuth({
      ...keyStatus,
      needsKeyConflict,
      needsName: userData.name == null,
      respectShareIntent: options?.respectShareIntent ?? true,
    });
    if (target) {
      const href =
        options?.onboarding &&
        (target === "/(app)/name" || target === "/(app)/secrets/create-key")
          ? (`${target}?onboarding=1` as typeof target)
          : target;
      router.replace(href);
    }
  }
  const checkKeyStatus = useCallback(async () => {
    if (!user?.id) {
      setNeedsKeyCreation(false);
      setNeedsRecovery(false);
      setPrivateKeyHash(null);
      return;
    }
    await resolveKeyStatus(user);
  }, [user?.id, user?.hasKeyPair]);
  useEffect(() => {
    checkKeyStatus();
  }, [checkKeyStatus]);
  useEffect(() => {
    checkSession();
  }, []);
  async function checkSession() {
    console.log("[Auth] checkSession starting...");
    try {
      const token = await getAccessToken();
      const email = await SecureStore.getItemAsync("userEmail");
      console.log("[Auth] Tokens from SecureStore:", {
        accessToken: token ? `${token.substring(0, 20)}...` : "NULL",
        storedEmail: email || "NULL",
      });
      if (token && email) {
        console.log("[Auth] Session found, showing welcome-back screen");
        const [securityLevel, type] = await Promise.all([
          getDeviceSecurityLevel(),
          getBiometricType(),
        ]);
        setDeviceSecurityLevel(securityLevel);
        setBiometricType(type);
        const lastUserId = await SecureStore.getItemAsync("lastUserId");
        if (lastUserId) {
          const enabled = await checkBiometricEnabled(lastUserId);
          console.log(
            "[Auth] Loaded biometric preference for lastUserId:",
            enabled,
          );
          setBiometricEnabledState(enabled);
          biometricEnabledRef.current = enabled;
        }
        const storedProvider = await SecureStore.getItemAsync("authProvider");
        if (
          storedProvider === "google" ||
          storedProvider === "apple" ||
          storedProvider === "email"
        ) {
          setAuthProvider(storedProvider);
        }
        const cachedName = await SecureStore.getItemAsync("lastUserName");
        setStoredName(cachedName);
        setHasSession(true);
        setStoredEmail(email);
      } else {
        const pendingEmail = await SecureStore.getItemAsync(
          "pendingVerificationEmail",
        );
        if (pendingEmail) {
          console.log("[Auth] Pending verification found for:", pendingEmail);
          setPendingVerificationEmail(pendingEmail);
        }
        const pendingLogin =
          await SecureStore.getItemAsync("pendingLoginEmail");
        if (pendingLogin) {
          console.log(
            "[Auth] Pending login verification found for:",
            pendingLogin,
          );
          setPendingLoginEmail(pendingLogin);
        }
        const localActive = await hasLocalVaultActive();
        setHasLocalVault(localActive);
        if (localActive) {
          const [securityLevel, type] = await Promise.all([
            getDeviceSecurityLevel(),
            getBiometricType(),
          ]);
          setDeviceSecurityLevel(securityLevel);
          setBiometricType(type);
          const biometricOn = await checkBiometricEnabled(LOCAL_VAULT_ID);
          setBiometricEnabledState(biometricOn);
          biometricEnabledRef.current = biometricOn;
        }
        console.log("[Auth] No session found, staying on welcome screen");
        setHasSession(false);
        setStoredEmail(null);
        setStoredName(null);
      }
    } catch (error) {
      console.log("[Auth] checkSession error:", error);
      setHasSession(false);
      setStoredEmail(null);
      setStoredName(null);
    } finally {
      setIsLoading(false);
    }
  }
  async function refreshUser() {
    const token = await getAccessToken();
    if (!token) return;
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.ok) {
      const data = await response.json();
      setUser(data.user);
      setUserRefreshed(true);
      await cacheUserSnapshot(data.user);
    }
  }
  async function signIn(email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const error = parseApiError(data);
      if (error.code === "LOGIN_VERIFICATION_REQUIRED") {
        await SecureStore.setItemAsync("pendingLoginEmail", email);
        setPendingLoginEmail(email);
        return;
      }
      throw error;
    }
    throw new Error("Unexpected response from login endpoint");
  }
  async function verifyLogin(
    email: string,
    code: string,
  ): Promise<{
    userId: string;
  }> {
    const response = await fetch(`${API_URL}/auth/verify-login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        code,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw parseApiError(data);
    }
    await SecureStore.deleteItemAsync("pendingLoginEmail");
    setPendingLoginEmail(null);
    await saveTokens(data);
    await SecureStore.setItemAsync("userEmail", email);
    setStoredEmail(email);
    await SecureStore.setItemAsync("authProvider", "email");
    setAuthProvider("email");
    const userData = await loadUserFromMe(data.accessToken);
    await activateAndRoute(userData);
    return {
      userId: userData.id,
    };
  }
  async function completePasswordReset(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<{
    userId: string;
  }> {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        code,
        newPassword,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw parseApiError(data);
    }
    await saveTokens(data);
    await SecureStore.setItemAsync("userEmail", email);
    setStoredEmail(email);
    await SecureStore.setItemAsync("authProvider", "email");
    setAuthProvider("email");
    const userData = await loadUserFromMe(data.accessToken);
    await activateAndRoute(userData);
    return {
      userId: userData.id,
    };
  }
  async function resendLoginCode(email: string) {
    const response = await fetch(`${API_URL}/auth/resend-login-code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
      }),
    });
    if (!response.ok) {
      const data = await response.json();
      throw parseApiError(data);
    }
  }
  async function signUp(
    email: string,
    password: string,
    name?: string,
  ): Promise<void> {
    const language = i18n.language?.slice(0, 2) || "en";
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        name,
        language,
      }),
    });
    if (!response.ok) {
      const data = await response.json();
      throw parseApiError(data);
    }
    await SecureStore.setItemAsync("pendingVerificationEmail", email);
    setPendingVerificationEmail(email);
  }
  async function setName(name: string | null) {
    const updated = await apiUpdateName(name);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            name: updated.name,
          }
        : prev,
    );
    setUserRefreshed(true);
    setStoredName(updated.name);
    await setOrDelete("lastUserName", updated.name);
  }
  async function verifyEmail(
    email: string,
    code: string,
  ): Promise<
    AuthTokens & {
      userId: string;
    }
  > {
    const response = await fetch(`${API_URL}/auth/verify-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        code,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw parseApiError(data);
    }
    await SecureStore.deleteItemAsync("pendingVerificationEmail");
    setPendingVerificationEmail(null);
    await saveTokens(data);
    await SecureStore.setItemAsync("userEmail", email);
    setStoredEmail(email);
    await SecureStore.setItemAsync("authProvider", "email");
    setAuthProvider("email");
    const userData = await loadUserFromMe(data.accessToken);
    await activateAndRoute(userData);
    return {
      ...data,
      userId: userData.id,
    };
  }
  async function resendCode(email: string) {
    const response = await fetch(`${API_URL}/auth/resend-code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
      }),
    });
    if (!response.ok) {
      const data = await response.json();
      throw parseApiError(data);
    }
  }
  async function backgroundRefresh() {
    try {
      const refreshTokenValue = await getRefreshToken();
      if (!refreshTokenValue) return;
      const response = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken: refreshTokenValue,
        }),
      });
      if (response.status === 401 || response.status === 403) {
        console.log(
          "[Auth] Background refresh got auth rejection, clearing session",
        );
        await clearTokens();
        clearSessionFlags();
        router.replace("/(auth)");
        return;
      }
      if (!response.ok) return;
      const tokens = await response.json();
      await saveTokens(tokens);
      const meResponse = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      });
      if (meResponse.status === 401 || meResponse.status === 403) {
        console.log(
          "[Auth] Background refresh /auth/me got auth rejection, clearing session",
        );
        await clearTokens();
        clearSessionFlags();
        router.replace("/(auth)");
        return;
      }
      if (meResponse.ok) {
        const currentToken = await getAccessToken();
        if (!currentToken) return;
        const meData = await meResponse.json();
        console.log("[Auth] Background refresh succeeded, updating user");
        setUser(meData.user);
        setUserRefreshed(true);
        setStoredName(meData.user.name);
        await cacheUserSnapshot(meData.user);
        await resolveKeyStatus(meData.user);
      }
    } catch {
      console.log(
        "[Auth] Background refresh failed (offline), continuing with cached data",
      );
    }
  }
  async function offlineUnlock(method: string) {
    const lastUserId = await SecureStore.getItemAsync("lastUserId");
    const email = await SecureStore.getItemAsync("userEmail");
    if (!lastUserId || !email) {
      throw new Error(i18n.t("errors.noCachedUserData"));
    }
    const cachedHasKeyPair =
      await SecureStore.getItemAsync("lastUserHasKeyPair");
    const hasKeyPair = cachedHasKeyPair !== "false";
    const cachedDeletion = await SecureStore.getItemAsync(
      "lastDeletionScheduledAt",
    );
    const cachedName = await SecureStore.getItemAsync("lastUserName");
    const cachedUser: User = {
      id: lastUserId,
      email,
      name: cachedName,
      verifiedAt: null,
      hasKeyPair,
      deletionScheduledAt: cachedDeletion ? Number(cachedDeletion) : null,
    };
    console.log(
      `[Auth] Offline unlock with ${method}, cached user:`,
      lastUserId.substring(0, 8),
    );
    setUser(cachedUser);
    setUserRefreshed(true);
    const keyStatus = await resolveKeyStatus(cachedUser);
    const needsKeyConflict = await detectKeyConflict(cachedUser);
    setIsAuthenticated(true);
    const target = routePostAuth({
      ...keyStatus,
      needsKeyConflict,
      needsName: cachedUser.name == null,
      respectShareIntent: true,
    });
    if (target) router.replace(target);
    backgroundRefresh();
  }
  async function unlockWithPassword(_password: string) {
    if (user) {
      console.log("[Auth] User in memory, unlocking without API call");
      setIsAuthenticated(true);
      const target = routePostAuth({
        needsKeyCreation,
        needsRecovery,
        needsKeyConflict,
        needsName: user.name == null,
        respectShareIntent: true,
      });
      if (target) router.replace(target);
      return;
    }
    const refreshTokenValue = await getRefreshToken();
    if (!refreshTokenValue) {
      throw new Error(i18n.t("errors.noRefreshToken"));
    }
    const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refreshToken: refreshTokenValue,
      }),
    });
    if (!refreshResponse.ok) {
      throw new Error(i18n.t("errors.sessionExpired"));
    }
    const tokens = await refreshResponse.json();
    await saveTokens(tokens);
    const meResponse = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${tokens.accessToken}`,
      },
    });
    if (!meResponse.ok) {
      throw new Error(i18n.t("errors.fetchUserFailed"));
    }
    const meData = await meResponse.json();
    console.log("[Auth] User unlocked with password:", meData.user?.id);
    setUser(meData.user);
    setUserRefreshed(true);
    setStoredName(meData.user.name);
    await cacheUserSnapshot(meData.user);
    const keyStatus = await resolveKeyStatus(meData.user);
    const detectedConflict = await detectKeyConflict(meData.user);
    setIsAuthenticated(true);
    const target = routePostAuth({
      ...keyStatus,
      needsKeyConflict: detectedConflict,
      needsName: meData.user.name == null,
      respectShareIntent: true,
    });
    if (target) router.replace(target);
  }
  async function unlockWithDeviceSecurity() {
    if (user) {
      console.log("[Auth] User in memory, unlocking without API call");
      setIsAuthenticated(true);
      const target = routePostAuth({
        needsKeyCreation,
        needsRecovery,
        needsKeyConflict,
        needsName: user.name == null,
        respectShareIntent: true,
      });
      if (target) router.replace(target);
      return;
    }
    await offlineUnlock("device_security");
  }
  async function unlockLocalVault() {
    const hash = await getPrivateKeyHash(LOCAL_VAULT_ID);
    setPrivateKeyHash(hash);
    setLocalVaultUnlocked(true);
    router.replace("/(app)/secrets");
  }
  async function handleCheckEmail(email: string): Promise<{
    exists: boolean;
    provider?: "google" | "apple";
    unverified?: boolean;
  }> {
    return checkEmail(email);
  }
  async function handleSignInWithSocial(provider: "google" | "apple"): Promise<{
    isNewUser: boolean;
    userId: string;
  }> {
    const idToken =
      provider === "google"
        ? await getGoogleIdToken()
        : await getAppleIdToken();
    const language = i18n.language?.slice(0, 2) || "en";
    const result = await socialLogin(provider, idToken, language);
    await saveTokens(result);
    await SecureStore.setItemAsync("authProvider", provider);
    setAuthProvider(provider);
    await detectDeviceSecurity();
    const userData = await loadUserFromMe(result.accessToken);
    await SecureStore.setItemAsync("userEmail", userData.email);
    await activateAndRoute(userData, {
      respectShareIntent: true,
      onboarding: result.isNewUser,
    });
    return {
      isNewUser: result.isNewUser,
      userId: userData.id,
    };
  }
  function queueBiometricNudge() {
    if (deviceSecurityLevel === "none" || biometricEnabledRef.current) return;
    if (isShareIntentActive()) return;
    requestAnimationFrame(() => setPendingBiometricNudge(true));
  }
  function dismissBiometricNudge() {
    setPendingBiometricNudge(false);
  }
  async function detectDeviceSecurity() {
    const [level, type] = await Promise.all([
      getDeviceSecurityLevel(),
      getBiometricType(),
    ]);
    setDeviceSecurityLevel(level);
    setBiometricType(type);
  }
  async function handleUnlockWithSocial(
    provider: "google" | "apple",
  ): Promise<void> {
    if (user) {
      console.log("[Auth] User in memory, unlocking without social re-auth");
      setIsAuthenticated(true);
      const target = routePostAuth({
        needsKeyCreation,
        needsRecovery,
        needsKeyConflict,
        needsName: user.name == null,
        respectShareIntent: true,
      });
      if (target) router.replace(target);
      queueBiometricNudge();
      return;
    }
    const idToken =
      provider === "google"
        ? await getGoogleIdToken()
        : await getAppleIdToken();
    const language = i18n.language?.slice(0, 2) || "en";
    const result = await socialLogin(provider, idToken, language);
    await saveTokens(result);
    await SecureStore.setItemAsync("authProvider", provider);
    setAuthProvider(provider);
    const meResponse = await fetch(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${result.accessToken}`,
      },
    });
    if (!meResponse.ok) {
      if (meResponse.status === 401 || meResponse.status === 403) {
        await clearTokens();
        throw new Error(i18n.t("errors.fetchUserFailed"));
      }
      const lastUserId = await SecureStore.getItemAsync("lastUserId");
      if (lastUserId) {
        console.warn(
          "[Auth] /auth/me failed during social unlock, falling back to offline path",
        );
        await offlineUnlock("social");
        queueBiometricNudge();
        return;
      }
      throw new Error(i18n.t("errors.fetchUserFailed"));
    }
    const meData = await meResponse.json();
    console.log("[Auth] User unlocked with social:", meData.user?.id);
    setUser(meData.user);
    setUserRefreshed(true);
    setStoredName(meData.user.name);
    await cacheUserSnapshot(meData.user);
    const keyStatus = await resolveKeyStatus(meData.user);
    const detectedConflict = await detectKeyConflict(meData.user);
    setIsAuthenticated(true);
    const target = routePostAuth({
      ...keyStatus,
      needsKeyConflict: detectedConflict,
      needsName: meData.user.name == null,
      respectShareIntent: true,
    });
    if (target) router.replace(target);
    queueBiometricNudge();
  }
  function lock() {
    console.log("[Auth] Locking app");
    setIsAuthenticated(false);
    setLocalVaultUnlocked(false);
    setPendingBiometricNudge(false);
  }
  function unlock() {
    console.log("[Auth] Unlocking app");
    setIsAuthenticated(true);
  }
  async function handleSetBiometricEnabled(enabled: boolean): Promise<boolean> {
    const previous = biometricEnabledRef.current;
    setBiometricEnabledState(enabled);
    biometricEnabledRef.current = enabled;
    try {
      await storeBiometricEnabled(getActiveKeyId(user), enabled);
      console.log("[Auth] Device security enabled set to:", enabled);
      return true;
    } catch (error) {
      setBiometricEnabledState(previous);
      biometricEnabledRef.current = previous;
      console.error("[Auth] Failed to set device security:", error);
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
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } finally {
      clearAllLocalData();
      const { clearAllSecureStorage, clearLocalVaultActive } =
        await import("../lib/secure-store");
      if (currentUserId) await clearAllSecureStorage(currentUserId);
      await clearAllSecureStorage(LOCAL_VAULT_ID);
      await clearLocalVaultActive();
      await clearTokens();
      await SecureStore.deleteItemAsync("userEmail");
      await SecureStore.deleteItemAsync("lastUserId");
      await SecureStore.deleteItemAsync("lastUserHasKeyPair");
      await SecureStore.deleteItemAsync("lastUserName");
      await SecureStore.deleteItemAsync("lastDeletionScheduledAt");
      await SecureStore.deleteItemAsync("pendingVerificationEmail");
      await SecureStore.deleteItemAsync("pendingLoginEmail");
      await SecureStore.deleteItemAsync("authProvider");
      try {
        await GoogleSignin.signOut();
      } catch {}
      setUser(null);
      setUserRefreshed(false);
      clearSessionFlags();
      setHasLocalVault(false);
      setLocalVaultUnlocked(false);
      setStoredEmail(null);
      setStoredName(null);
      setAuthProvider(null);
      setPendingVerificationEmail(null);
      setPendingLoginEmail(null);
      setBiometricEnabledState(false);
      biometricEnabledRef.current = false;
      clearSecrets();
    }
    requestAnimationFrame(() => {
      router.replace("/(auth)");
    });
  }
  return (
    <AuthContext.Provider
      value={{
        user,
        userRefreshed,
        isLoading,
        isAuthenticated,
        hasSession,
        hasLocalVault,
        localVaultUnlocked,
        storedEmail,
        storedName,
        pendingVerificationEmail,
        pendingLoginEmail,
        needsRecovery,
        needsKeyCreation,
        needsKeyConflict,
        setNeedsKeyConflict,
        privateKeyHash,
        authProvider,
        biometricEnabled,
        biometricType,
        deviceSecurityLevel,
        signIn,
        signUp,
        setName,
        verifyEmail,
        verifyLogin,
        completePasswordReset,
        resendCode,
        resendLoginCode,
        cancelPendingVerification,
        signOut,
        refreshUser,
        refreshKeyStatus: checkKeyStatus,
        checkEmail: handleCheckEmail,
        signInWithSocial: handleSignInWithSocial,
        unlockWithPassword,
        unlockWithDeviceSecurity,
        unlockWithSocial: handleUnlockWithSocial,
        unlockLocalVault,
        lock,
        unlock,
        setBiometricEnabled: handleSetBiometricEnabled,
        pendingBiometricNudge,
        queueBiometricNudge,
        dismissBiometricNudge,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
