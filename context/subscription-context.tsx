import { apiRequest } from '@/lib/api/core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
  PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases';
import { useAuth } from './auth-context';

// Constants
const ENTITLEMENT_ID = 'AbsentKey Pro';
const SUCCESS_DISPLAY_DURATION_MS = 1500;
const SUBSCRIPTION_CACHE_KEY = 'subscription_state_cache';

interface CachedSubscriptionState {
  isSubscribed: boolean;
  status: SubscriptionState['status'];
  plan: SubscriptionState['plan'];
  expiresAt: string | null; // ISO string, not Date
  trialAvailable: boolean;
  packagesAvailable: boolean;
}

// Custom error types for better error handling
export type SubscriptionErrorType =
  | 'network'
  | 'store_problem'
  | 'purchase_cancelled'
  | 'purchase_pending'
  | 'purchase_invalid'
  | 'configuration'
  | 'unknown';

export interface SubscriptionError {
  type: SubscriptionErrorType;
  originalError?: Error;
}

interface SubscriptionState {
  isSubscribed: boolean;
  status: 'free' | 'trial' | 'active' | 'expired' | 'grace_period';
  plan: 'monthly' | 'yearly' | null;
  expiresAt: Date | null;
  trialAvailable: boolean;
  offerings: PurchasesOffering | null;
  customerInfo: CustomerInfo | null;
  configError: string | null;
  packagesAvailable: boolean;
}

interface SubscriptionContextValue extends SubscriptionState {
  purchase: (pkg: PurchasesPackage) => Promise<boolean>;
  restore: () => Promise<boolean>;
  refresh: () => Promise<void>;
  parseError: (error: unknown) => SubscriptionError;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

// Helper to parse RevenueCat errors into typed errors
// Returns error TYPE only - message should come from i18n in the component
function parseRevenueCatError(error: unknown): SubscriptionError {
  const purchaseError = error as { code?: PURCHASES_ERROR_CODE; message?: string; userCancelled?: boolean };
  const errorInstance = error instanceof Error ? error : undefined;

  if (purchaseError.code !== undefined) {
    const code = purchaseError.code;
    if (code === PURCHASES_ERROR_CODE.NETWORK_ERROR) {
      return { type: 'network', originalError: errorInstance };
    }
    if (code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
      return { type: 'purchase_cancelled', originalError: errorInstance };
    }
    if (code === PURCHASES_ERROR_CODE.PURCHASE_NOT_ALLOWED_ERROR || code === PURCHASES_ERROR_CODE.PURCHASE_INVALID_ERROR) {
      return { type: 'purchase_invalid', originalError: errorInstance };
    }
    if (code === PURCHASES_ERROR_CODE.PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR) {
      return { type: 'store_problem', originalError: errorInstance };
    }
    if (code === PURCHASES_ERROR_CODE.CONFIGURATION_ERROR) {
      return { type: 'configuration', originalError: errorInstance };
    }
    if (code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
      return { type: 'purchase_pending', originalError: errorInstance };
    }
    return { type: 'unknown', originalError: errorInstance };
  }

  return { type: 'unknown', originalError: errorInstance };
}

/** Pure function: parse CustomerInfo into subscription state fields */
function parseCustomerInfo(customerInfo: CustomerInfo) {
    const activeEntitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
    const allEntitlement = customerInfo.entitlements.all[ENTITLEMENT_ID];
    const isSubscribed = !!activeEntitlement;

    let status: SubscriptionState['status'] = 'free';
    let plan: SubscriptionState['plan'] = null;
    let expiresAt: Date | null = null;

    if (activeEntitlement) {
        if (activeEntitlement.periodType === 'TRIAL') {
            status = 'trial';
        } else if (activeEntitlement.billingIssueDetectedAt) {
            status = 'grace_period';
        } else {
            status = 'active';
        }
        const productId = activeEntitlement.productIdentifier.toLowerCase();
        plan = productId.includes('yearly') || productId.includes('annual') ? 'yearly' : 'monthly';
        expiresAt = activeEntitlement.expirationDate ? new Date(activeEntitlement.expirationDate) : null;
    } else if (allEntitlement) {
        status = 'expired';
        const productId = allEntitlement.productIdentifier.toLowerCase();
        plan = productId.includes('yearly') || productId.includes('annual') ? 'yearly' : 'monthly';
        expiresAt = allEntitlement.expirationDate ? new Date(allEntitlement.expirationDate) : null;
    }

    return {
        isSubscribed,
        status,
        plan,
        expiresAt,
        trialAvailable: !allEntitlement,
    };
}

const VALID_STATUSES: readonly string[] = ['free', 'trial', 'active', 'expired', 'grace_period'];
const VALID_PLANS: readonly (string | null)[] = ['monthly', 'yearly', null];

function isValidCachedState(value: unknown): value is CachedSubscriptionState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.isSubscribed === 'boolean' &&
    typeof v.status === 'string' &&
    VALID_STATUSES.includes(v.status) &&
    VALID_PLANS.includes(v.plan as string | null) &&
    (v.expiresAt === null || typeof v.expiresAt === 'string') &&
    typeof v.trialAvailable === 'boolean' &&
    typeof v.packagesAvailable === 'boolean'
  );
}

async function loadSubscriptionCache(): Promise<CachedSubscriptionState | null> {
  try {
    const raw = await AsyncStorage.getItem(SUBSCRIPTION_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidCachedState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeSubscriptionCache(state: Pick<SubscriptionState, 'isSubscribed' | 'status' | 'plan' | 'expiresAt' | 'trialAvailable' | 'packagesAvailable'>): void {
  const cached: CachedSubscriptionState = {
    isSubscribed: state.isSubscribed,
    status: state.status,
    plan: state.plan,
    expiresAt: state.expiresAt?.toISOString() ?? null,
    trialAvailable: state.trialAvailable,
    packagesAvailable: state.packagesAvailable,
  };
  AsyncStorage.setItem(SUBSCRIPTION_CACHE_KEY, JSON.stringify(cached)).catch(() => {});
}

function clearSubscriptionCache(): void {
  AsyncStorage.removeItem(SUBSCRIPTION_CACHE_KEY).catch(() => {});
}

// Export constants for use in other components
export { SUCCESS_DISPLAY_DURATION_MS };

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);
  const [state, setState] = useState<SubscriptionState>({
    isSubscribed: false,
    status: 'free',
    plan: null,
    expiresAt: null,
    trialAvailable: true,
    offerings: null,
    customerInfo: null,
    configError: null,
    packagesAvailable: false,
  });

  // Ref to track if component is mounted (for async cleanup)
  const isMountedRef = useRef(true);
  // Listener is only registered after identify completes to prevent stale
  // anonymous data from configure() overwriting real subscription status.
  const [isIdentified, setIsIdentified] = useState(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Hydrate from cache so returning subscribers see correct status immediately.
  useEffect(() => {
    loadSubscriptionCache().then((cached) => {
      if (!cached || !isMountedRef.current) return;
      setState((prev) => ({
        ...prev,
        isSubscribed: cached.isSubscribed,
        status: cached.status,
        plan: cached.plan,
        expiresAt: cached.expiresAt ? new Date(cached.expiresAt) : null,
        trialAvailable: cached.trialAvailable,
        packagesAvailable: cached.packagesAvailable,
      }));
    });
  }, []);

  const updateStateFromCustomerInfo = useCallback((customerInfo: CustomerInfo) => {
    if (!isMountedRef.current) return;

    console.log('[Subscription] updateStateFromCustomerInfo called', {
      entitlements: Object.keys(customerInfo.entitlements.active),
      allEntitlements: Object.keys(customerInfo.entitlements.all),
    });

    const parsed = parseCustomerInfo(customerInfo);

    setState((prev) => {
      const next = { ...prev, ...parsed, customerInfo };
      writeSubscriptionCache(next);
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    if (!isConfigured || !isMountedRef.current) return;

    try {
      // Fetch offerings
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;

      // Check if packages are available (products attached to packages)
      const hasPackages = !!(currentOffering?.availablePackages && currentOffering.availablePackages.length > 0);

      // Fetch customer info
      const customerInfo = await Purchases.getCustomerInfo();

      if (!isMountedRef.current) return;

      const parsed = parseCustomerInfo(customerInfo);
      setState((prev) => {
        const next = {
          ...prev,
          ...parsed,
          customerInfo,
          offerings: currentOffering,
          packagesAvailable: hasPackages,
        };
        writeSubscriptionCache(next);
        return next;
      });
    } catch (error) {
      console.error('Failed to refresh subscription:', error);
    }
  }, [isConfigured, updateStateFromCustomerInfo]);

  // Initialize RevenueCat
  useEffect(() => {
    const init = async () => {
      if (!isMountedRef.current) return;

      try {
        // Set log level (use VERBOSE for debugging in dev, ERROR in production)
        if (__DEV__) {
          Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
        } else {
          Purchases.setLogLevel(LOG_LEVEL.ERROR);
        }

        // Always use platform-specific keys (set via EAS Secrets for production)
        const apiKey = Platform.OS === 'ios'
          ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
          : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;

        console.log(`[RevenueCat] Using ${Platform.OS === 'ios' ? 'App Store' : 'Play Store'} key`);

        if (apiKey) {
          await Purchases.configure({ apiKey });
          if (isMountedRef.current) setIsConfigured(true);
        } else {
          const store = Platform.OS === 'ios' ? 'App Store' : 'Play Store';
          console.warn(`RevenueCat ${store} API key not configured`);
          if (isMountedRef.current) {
            setState((prev) => ({
              ...prev,
              configError: `RevenueCat not configured (${store}). Subscriptions unavailable.`
            }));
          }
        }
      } catch (error) {
        console.error('RevenueCat init error:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            configError: 'Failed to initialize subscription service.'
          }));
        }
      }
    };

    init();
  }, []);

  // Identify user with RevenueCat when authenticated
  // Note: refresh is NOT in dependencies to avoid infinite loops - we call it manually inside
  useEffect(() => {
    let cancelled = false;

    const identify = async () => {
      if (!isConfigured || cancelled) return;

      if (isAuthenticated && user?.id) {
        try {
          await Purchases.logIn(user.id);
          if (!cancelled && isMountedRef.current) {
            // Manually refresh after login (not using refresh from deps)
            const offerings = await Purchases.getOfferings();
            const customerInfo = await Purchases.getCustomerInfo();

            if (!cancelled && isMountedRef.current) {
              const currentOffering = offerings.current;
              const parsed = parseCustomerInfo(customerInfo);

              setState((prev) => {
                const next = {
                  ...prev,
                  ...parsed,
                  customerInfo,
                  offerings: currentOffering,
                  packagesAvailable: !!(currentOffering?.availablePackages && currentOffering.availablePackages.length > 0),
                };
                writeSubscriptionCache(next);
                return next;
              });
              // Signal that identify is done — triggers listener registration on
              // the next render. Both setState and setIsIdentified are batched into
              // a single render (React 18+), so the listener effect fires only after
              // the correct subscription state is already in place.
              setIsIdentified(true);
            }
          }
        } catch (error) {
          console.error('RevenueCat identify error:', error);
          if (!cancelled && isMountedRef.current) {
            setIsIdentified(true);
          }
        }
      } else {
        // Don't call Purchases.logOut() — it creates an anonymous ID which
        // orphans any active subscription. When the user logs back in,
        // Purchases.logIn(newId) will switch directly without losing purchases.
        setIsIdentified(false);
        // Only clear cache on actual logout (no user), not on background lock
        // (isAuthenticated=false but user?.id still set).
        if (!user?.id) {
          clearSubscriptionCache();
        }
        if (!cancelled && isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            isSubscribed: false,
            status: 'free',
            plan: null,
            expiresAt: null,
            customerInfo: null,
          }));
        }
      }
    };

    identify();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id, isConfigured]); // Removed refresh from deps

  // Listen for customer info updates — only after identify completes.
  // Registering before identify causes stale anonymous data from configure()
  // to overwrite the real subscription status (the SDK server fetch started
  // at configure-time can arrive seconds later and fire the listener).
  useEffect(() => {
    if (!isConfigured || !isIdentified) return;

    const listener = (customerInfo: CustomerInfo) => {
      updateStateFromCustomerInfo(customerInfo);
    };

    Purchases.addCustomerInfoUpdateListener(listener);
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [isConfigured, isIdentified, updateStateFromCustomerInfo]);

  const purchase = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updateStateFromCustomerInfo(customerInfo);

      const hasAccess = !!customerInfo.entitlements.active[ENTITLEMENT_ID];

      // Fire-and-forget sync to backend. Local state is already updated
      // from RevenueCat SDK above — this just ensures the DB matches.
      // Don't await: the RC API lookup can take 200ms-5s and we don't
      // want to block the purchase success UI.
      if (hasAccess) {
        apiRequest('/subscription/sync', { method: 'POST' }).catch((syncError) => {
          console.warn('[Subscription] Backend sync error:', syncError);
        });
      }

      return hasAccess;
    } catch (error: unknown) {
      // Check for user cancellation or pending purchase
      const purchaseError = error as { code?: PURCHASES_ERROR_CODE; userCancelled?: boolean };

      if (purchaseError.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR || purchaseError.userCancelled) {
        // User cancelled, not an error
        return false;
      }

      // Handle pending purchases (e.g., "Ask to Buy" on iOS)
      if (purchaseError.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) {
        throw parseRevenueCatError(error);
      }

      // Log as warn to avoid Expo LogBox popup blocking UI
      console.warn('Purchase error:', error);
      throw parseRevenueCatError(error);
    }
  }, [updateStateFromCustomerInfo]);

  const restore = useCallback(async (): Promise<boolean> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      updateStateFromCustomerInfo(customerInfo);
      const hasAccess = !!customerInfo.entitlements.active[ENTITLEMENT_ID];

      // Fire-and-forget sync — same reasoning as purchase
      if (hasAccess) {
        apiRequest('/subscription/sync', { method: 'POST' }).catch(() => {
          console.warn('[Subscription] Backend sync after restore failed');
        });
      }

      return hasAccess;
    } catch (error) {
      // Log as warn to avoid Expo LogBox popup blocking UI
      console.warn('Restore error:', error);
      throw parseRevenueCatError(error);
    }
  }, [updateStateFromCustomerInfo]);

  // Expose error parser for components to use
  const parseError = useCallback((error: unknown): SubscriptionError => {
    return parseRevenueCatError(error);
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        ...state,
        purchase,
        restore,
        refresh,
        parseError,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
}
