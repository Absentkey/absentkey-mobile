import { apiRequest } from "@/lib/api/core";
import {
  clearSubscriptionCache,
  readSubscriptionCache,
  useSubscriptionCache,
  writeSubscriptionCache,
} from "@/hooks/use-subscription-cache";
import { usePostHog } from "posthog-react-native";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";
import { parseCustomerInfo } from "../lib/subscription-utils";
import { useAuth } from "./auth-context";
const ENTITLEMENT_ID = "AbsentKey Pro";
const SUCCESS_DISPLAY_DURATION_MS = 1500;
export type SubscriptionErrorType =
  | keyof typeof PURCHASES_ERROR_CODE
  | "unknown";
export interface SubscriptionError {
  type: SubscriptionErrorType;
  originalError?: Error;
}
interface SubscriptionState {
  isSubscribed: boolean;
  status: "free" | "trial" | "active" | "expired" | "grace_period";
  plan: "monthly" | "yearly" | null;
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
const SubscriptionContext = createContext<SubscriptionContextValue | null>(
  null,
);
function parseRevenueCatError(error: unknown): SubscriptionError {
  const purchaseError = error as {
    code?: PURCHASES_ERROR_CODE;
  };
  const errorInstance = error instanceof Error ? error : undefined;
  if (purchaseError.code !== undefined) {
    const name = (
      Object.keys(PURCHASES_ERROR_CODE) as (keyof typeof PURCHASES_ERROR_CODE)[]
    ).find((k) => PURCHASES_ERROR_CODE[k] === purchaseError.code);
    return {
      type: name ?? "unknown",
      originalError: errorInstance,
    };
  }
  return {
    type: "unknown",
    originalError: errorInstance,
  };
}
export { SUCCESS_DISPLAY_DURATION_MS };
function persistSubscriptionFromCustomerInfo(
  parsed: ReturnType<typeof parseCustomerInfo>,
): void {
  const current = readSubscriptionCache();
  writeSubscriptionCache({
    isSubscribed: parsed.isSubscribed,
    status: parsed.status,
    plan: parsed.plan,
    expiresAt: parsed.expiresAt?.toISOString() ?? null,
    trialAvailable: parsed.trialAvailable,
    packagesAvailable: current.packagesAvailable,
  });
}
export function SubscriptionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const posthog = usePostHog();
  const { user, isAuthenticated } = useAuth();
  const [isConfigured, setIsConfigured] = useState(false);
  const cache = useSubscriptionCache();
  const [ephemeral, setEphemeral] = useState<{
    offerings: PurchasesOffering | null;
    customerInfo: CustomerInfo | null;
    configError: string | null;
  }>({
    offerings: null,
    customerInfo: null,
    configError: null,
  });
  const isMountedRef = useRef(true);
  const [isIdentified, setIsIdentified] = useState(false);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  const updateStateFromCustomerInfo = useCallback(
    (customerInfo: CustomerInfo) => {
      if (!isMountedRef.current) return;
      console.log("[Subscription] updateStateFromCustomerInfo called", {
        entitlements: Object.keys(customerInfo.entitlements.active),
        allEntitlements: Object.keys(customerInfo.entitlements.all),
      });
      const parsed = parseCustomerInfo(customerInfo);
      persistSubscriptionFromCustomerInfo(parsed);
      setEphemeral((prev) => ({
        ...prev,
        customerInfo,
      }));
    },
    [],
  );
  const refresh = useCallback(async () => {
    if (!isConfigured || !isMountedRef.current) return;
    try {
      const offerings = await Purchases.getOfferings();
      const currentOffering = offerings.current;
      const hasPackages = !!(
        currentOffering?.availablePackages &&
        currentOffering.availablePackages.length > 0
      );
      const customerInfo = await Purchases.getCustomerInfo();
      if (!isMountedRef.current) return;
      const parsed = parseCustomerInfo(customerInfo);
      writeSubscriptionCache({
        isSubscribed: parsed.isSubscribed,
        status: parsed.status,
        plan: parsed.plan,
        expiresAt: parsed.expiresAt?.toISOString() ?? null,
        trialAvailable: parsed.trialAvailable,
        packagesAvailable: hasPackages,
      });
      setEphemeral((prev) => ({
        ...prev,
        offerings: currentOffering,
        customerInfo,
      }));
    } catch (error) {
      console.error("Failed to refresh subscription:", error);
    }
  }, [isConfigured]);
  useEffect(() => {
    const init = async () => {
      if (!isMountedRef.current) return;
      try {
        if (__DEV__) {
          Purchases.setLogLevel(LOG_LEVEL.VERBOSE);
        } else {
          Purchases.setLogLevel(LOG_LEVEL.ERROR);
        }
        const apiKey =
          Platform.OS === "ios"
            ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
            : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
        console.log(
          `[RevenueCat] Using ${Platform.OS === "ios" ? "App Store" : "Play Store"} key`,
        );
        if (apiKey) {
          await Purchases.configure({
            apiKey,
          });
          if (isMountedRef.current) setIsConfigured(true);
        } else {
          const store = Platform.OS === "ios" ? "App Store" : "Play Store";
          console.warn(`RevenueCat ${store} API key not configured`);
          if (isMountedRef.current) {
            setEphemeral((prev) => ({
              ...prev,
              configError: `RevenueCat not configured (${store}). Subscriptions unavailable.`,
            }));
          }
        }
      } catch (error) {
        console.error("RevenueCat init error:", error);
        if (isMountedRef.current) {
          setEphemeral((prev) => ({
            ...prev,
            configError: "Failed to initialize subscription service.",
          }));
        }
      }
    };
    init();
  }, []);
  useEffect(() => {
    let cancelled = false;
    const identify = async () => {
      if (!isConfigured || cancelled) return;
      if (isAuthenticated && user?.id) {
        try {
          await Purchases.logIn(user.id);
          if (!cancelled && isMountedRef.current) {
            const offerings = await Purchases.getOfferings();
            const customerInfo = await Purchases.getCustomerInfo();
            if (!cancelled && isMountedRef.current) {
              const currentOffering = offerings.current;
              const parsed = parseCustomerInfo(customerInfo);
              writeSubscriptionCache({
                isSubscribed: parsed.isSubscribed,
                status: parsed.status,
                plan: parsed.plan,
                expiresAt: parsed.expiresAt?.toISOString() ?? null,
                trialAvailable: parsed.trialAvailable,
                packagesAvailable: !!(
                  currentOffering?.availablePackages &&
                  currentOffering.availablePackages.length > 0
                ),
              });
              setEphemeral((prev) => ({
                ...prev,
                offerings: currentOffering,
                customerInfo,
              }));
              setIsIdentified(true);
            }
          }
        } catch (error) {
          console.error("RevenueCat identify error:", error);
          if (!cancelled && isMountedRef.current) {
            setIsIdentified(true);
          }
        }
      } else {
        setIsIdentified(false);
        if (!user?.id) {
          clearSubscriptionCache();
          if (!cancelled && isMountedRef.current) {
            setEphemeral({
              offerings: null,
              customerInfo: null,
              configError: null,
            });
          }
        }
      }
    };
    identify();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id, isConfigured]);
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
  const purchase = useCallback(
    async (pkg: PurchasesPackage): Promise<boolean> => {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      updateStateFromCustomerInfo(customerInfo);
      const hasAccess = !!customerInfo.entitlements.active[ENTITLEMENT_ID];
      if (hasAccess) {
        apiRequest("/subscription/sync", {
          method: "POST",
        }).catch((syncError) => {
          console.warn("[Subscription] Backend sync error:", syncError);
        });
      }
      return hasAccess;
    },
    [updateStateFromCustomerInfo, posthog],
  );
  const restore = useCallback(async (): Promise<boolean> => {
    const customerInfo = await Purchases.restorePurchases();
    updateStateFromCustomerInfo(customerInfo);
    const hasAccess = !!customerInfo.entitlements.active[ENTITLEMENT_ID];
    if (hasAccess) {
      apiRequest("/subscription/sync", {
        method: "POST",
      }).catch(() => {
        console.warn("[Subscription] Backend sync after restore failed");
      });
    }
    return hasAccess;
  }, [updateStateFromCustomerInfo]);
  const parseError = useCallback((error: unknown): SubscriptionError => {
    return parseRevenueCatError(error);
  }, []);
  const state: SubscriptionState = useMemo(
    () => ({
      isSubscribed: cache.isSubscribed,
      status: cache.status,
      plan: cache.plan,
      expiresAt: cache.expiresAt ? new Date(cache.expiresAt) : null,
      trialAvailable: cache.trialAvailable,
      packagesAvailable: cache.packagesAvailable,
      offerings: ephemeral.offerings,
      customerInfo: ephemeral.customerInfo,
      configError: ephemeral.configError,
    }),
    [
      cache.isSubscribed,
      cache.status,
      cache.plan,
      cache.expiresAt,
      cache.trialAvailable,
      cache.packagesAvailable,
      ephemeral.offerings,
      ephemeral.customerInfo,
      ephemeral.configError,
    ],
  );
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
    throw new Error("useSubscription must be used within SubscriptionProvider");
  }
  return context;
}
