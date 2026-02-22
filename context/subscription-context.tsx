import { env } from '@/lib/env';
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
  isLoading: boolean;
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

// Export constants for use in other components
export { SUCCESS_DISPLAY_DURATION_MS };

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);
  const [state, setState] = useState<SubscriptionState>({
    isLoading: true,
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

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const updateStateFromCustomerInfo = useCallback((customerInfo: CustomerInfo) => {
    if (!isMountedRef.current) return;

    console.log('[Subscription] updateStateFromCustomerInfo called', {
      entitlements: Object.keys(customerInfo.entitlements.active),
      allEntitlements: Object.keys(customerInfo.entitlements.all),
    });

    const parsed = parseCustomerInfo(customerInfo);

    setState((prev) => ({
      ...prev,
      isLoading: false,
      ...parsed,
      customerInfo,
    }));
  }, []);

  const refresh = useCallback(async () => {
    if (!isConfigured || !isMountedRef.current) return;

    try {
      setState((prev) => ({ ...prev, isLoading: true }));

      // Fetch offerings
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;

      // Check if packages are available (products attached to packages)
      const hasPackages = !!(currentOffering?.availablePackages && currentOffering.availablePackages.length > 0);

      // Fetch customer info
      const customerInfo = await Purchases.getCustomerInfo();

      if (!isMountedRef.current) return;

      updateStateFromCustomerInfo(customerInfo);
      setState((prev) => ({
        ...prev,
        offerings: currentOffering,
        isLoading: false,
        packagesAvailable: hasPackages,
      }));
    } catch (error) {
      console.error('Failed to refresh subscription:', error);
      if (isMountedRef.current) {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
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
              isLoading: false,
              configError: `RevenueCat not configured (${store}). Subscriptions unavailable.`
            }));
          }
        }
      } catch (error) {
        console.error('RevenueCat init error:', error);
        if (isMountedRef.current) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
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

              setState((prev) => ({
                ...prev,
                isLoading: false,
                ...parsed,
                customerInfo,
                offerings: currentOffering,
                packagesAvailable: !!(currentOffering?.availablePackages && currentOffering.availablePackages.length > 0),
              }));
            }
          }
        } catch (error) {
          console.error('RevenueCat identify error:', error);
        }
      } else {
        // Log out of RevenueCat when user logs out
        // Only call logOut if we're not already anonymous
        try {
          const customerInfo = await Purchases.getCustomerInfo();
          const isAnonymous = customerInfo.originalAppUserId.startsWith('$RCAnonymousID');
          if (!isAnonymous) {
            await Purchases.logOut();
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
        } catch {
          // Ignore logout errors
        }
      }
    };

    identify();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id, isConfigured]); // Removed refresh from deps

  // Listen for customer info updates
  useEffect(() => {
    if (!isConfigured) return;

    const listener = (customerInfo: CustomerInfo) => {
      updateStateFromCustomerInfo(customerInfo);
    };

    Purchases.addCustomerInfoUpdateListener(listener);
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [isConfigured, updateStateFromCustomerInfo]);

  const purchase = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updateStateFromCustomerInfo(customerInfo);

      const hasAccess = !!customerInfo.entitlements.active[ENTITLEMENT_ID];

      // In dev mode, sync subscription to backend (webhooks can't reach localhost)
      // This calls the test endpoint to update the user's subscription status in the DB
      if (hasAccess && env.isDev && user?.email) {
        try {
          const activeEntitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
          const productId = activeEntitlement?.productIdentifier?.toLowerCase() || '';
          const plan = productId.includes('yearly') || productId.includes('annual') ? 'yearly' : 'monthly';
          const status = activeEntitlement?.periodType === 'TRIAL' ? 'trial' : 'active';

          console.log('[Subscription] Syncing to backend (dev mode):', { email: user.email, status, plan });

          const response = await fetch(`${env.API_URL}/test/set-subscription`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email, status, plan }),
          });

          if (!response.ok) {
            console.warn('[Subscription] Failed to sync to backend:', await response.text());
          } else {
            console.log('[Subscription] Synced to backend successfully');
          }
        } catch (syncError) {
          // Don't fail the purchase if sync fails, just log it
          console.warn('[Subscription] Backend sync error:', syncError);
        }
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
  }, [updateStateFromCustomerInfo, user?.email]);

  const restore = useCallback(async (): Promise<boolean> => {
    try {
      const customerInfo = await Purchases.restorePurchases();
      updateStateFromCustomerInfo(customerInfo);
      return !!customerInfo.entitlements.active[ENTITLEMENT_ID];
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
