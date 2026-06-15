import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { useMemo } from "react";
import { getDb } from "@/lib/db/client";
import { secretRecipients } from "@/lib/db/schema";
export type RecipientsBySecret = Record<
  string,
  Array<{
    email: string;
    name: string | null;
  }>
>;
export function useRecipientsBySecret(): RecipientsBySecret {
  const db = getDb();
  const { data: rows = [] } = useLiveQuery(
    db
      .select({
        secretId: secretRecipients.secretId,
        email: secretRecipients.email,
        name: secretRecipients.name,
      })
      .from(secretRecipients),
  );
  return useMemo(() => {
    const out: RecipientsBySecret = {};
    for (const r of rows) {
      const list = out[r.secretId] ?? (out[r.secretId] = []);
      list.push({
        email: r.email,
        name: r.name,
      });
    }
    return out;
  }, [rows]);
}
