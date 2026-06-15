import type { CustomerInfo } from "react-native-purchases";
const ENTITLEMENT_ID = "AbsentKey Pro";
type SubscriptionStatus =
  | "free"
  | "trial"
  | "active"
  | "expired"
  | "grace_period";
type Plan = "monthly" | "yearly" | null;
export interface ParsedSubscriptionState {
  isSubscribed: boolean;
  status: SubscriptionStatus;
  plan: Plan;
  expiresAt: Date | null;
  trialAvailable: boolean;
}
export function parseCustomerInfo(
  customerInfo: CustomerInfo,
): ParsedSubscriptionState {
  const activeEntitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];
  const allEntitlement = customerInfo.entitlements.all[ENTITLEMENT_ID];
  const isSubscribed = !!activeEntitlement;
  let status: SubscriptionStatus = "free";
  let plan: Plan = null;
  let expiresAt: Date | null = null;
  if (activeEntitlement) {
    if (activeEntitlement.periodType === "TRIAL") {
      status = "trial";
    } else if (activeEntitlement.billingIssueDetectedAt) {
      status = "grace_period";
    } else {
      status = "active";
    }
    const productId = activeEntitlement.productIdentifier.toLowerCase();
    plan =
      productId.includes("yearly") || productId.includes("annual")
        ? "yearly"
        : "monthly";
    expiresAt = activeEntitlement.expirationDate
      ? new Date(activeEntitlement.expirationDate)
      : null;
  } else if (allEntitlement) {
    status = "expired";
    const productId = allEntitlement.productIdentifier.toLowerCase();
    plan =
      productId.includes("yearly") || productId.includes("annual")
        ? "yearly"
        : "monthly";
    expiresAt = allEntitlement.expirationDate
      ? new Date(allEntitlement.expirationDate)
      : null;
  }
  return {
    isSubscribed,
    status,
    plan,
    expiresAt,
    trialAvailable: !allEntitlement,
  };
}
