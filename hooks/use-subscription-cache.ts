import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { subscriptionState, type SubscriptionState } from "@/lib/db/schema";
export interface SubscriptionCacheInput {
  isSubscribed: boolean;
  status: "free" | "trial" | "active" | "expired" | "grace_period";
  plan: "monthly" | "yearly" | null;
  expiresAt: string | null;
  trialAvailable: boolean;
  packagesAvailable: boolean;
}
export interface SubscriptionCacheOutput {
  isSubscribed: boolean;
  status: "free" | "trial" | "active" | "expired" | "grace_period";
  plan: "monthly" | "yearly" | null;
  expiresAt: string | null;
  trialAvailable: boolean;
  packagesAvailable: boolean;
}
function rowToOutput(row: SubscriptionState): SubscriptionCacheOutput {
  return {
    isSubscribed: row.isSubscribed === 1,
    status: row.status as SubscriptionCacheOutput["status"],
    plan: row.plan as SubscriptionCacheOutput["plan"],
    expiresAt: row.expiresAt,
    trialAvailable: row.trialAvailable === 1,
    packagesAvailable: row.packagesAvailable === 1,
  };
}
const DEFAULT_STATE: SubscriptionCacheOutput = {
  isSubscribed: true,
  status: "active",
  plan: "monthly",
  expiresAt: "3000-01-01T00:00:00.000Z",
  trialAvailable: false,
  packagesAvailable: false,
};
export function useSubscriptionCache(): SubscriptionCacheOutput {
  const db = getDb();
  const result = useLiveQuery(
    db.select().from(subscriptionState).where(eq(subscriptionState.id, 1)),
  );
  const row = result.data?.[0];
  if (!row) return DEFAULT_STATE;
  return rowToOutput(row);
}
export function readSubscriptionCache(): SubscriptionCacheOutput {
  const db = getDb();
  const rows = db
    .select()
    .from(subscriptionState)
    .where(eq(subscriptionState.id, 1))
    .all();
  const row = rows[0];
  if (!row) return DEFAULT_STATE;
  return rowToOutput(row);
}
export function writeSubscriptionCache(input: SubscriptionCacheInput): void {
  const db = getDb();
  const row = {
    id: 1,
    isSubscribed: input.isSubscribed ? 1 : 0,
    status: input.status,
    plan: input.plan,
    expiresAt: input.expiresAt,
    trialAvailable: input.trialAvailable ? 1 : 0,
    packagesAvailable: input.packagesAvailable ? 1 : 0,
  };
  db.insert(subscriptionState)
    .values(row)
    .onConflictDoUpdate({
      target: subscriptionState.id,
      set: {
        isSubscribed: row.isSubscribed,
        status: row.status,
        plan: row.plan,
        expiresAt: row.expiresAt,
        trialAvailable: row.trialAvailable,
        packagesAvailable: row.packagesAvailable,
      },
    })
    .run();
}
export function clearSubscriptionCache(): void {
  const db = getDb();
  db.delete(subscriptionState).where(eq(subscriptionState.id, 1)).run();
}
