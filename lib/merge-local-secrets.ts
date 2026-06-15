import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { getDb } from "./db/client";
import { secrets } from "./db/schema";
import { rewrapContentKey } from "./crypto";
import { LOCAL_VAULT_ID } from "./key-identity";
import {
  clearKeyPairSetup,
  clearLocalVaultActive,
  deletePrivateKey,
  deletePrivateKeyHash,
  deletePublicKey,
  getPrivateKey,
  getPublicKey,
  setBiometricEnabled,
} from "./secure-store";
export async function mergeLocalSecretsIntoAccount(
  accountUserId: string,
): Promise<{
  merged: number;
  failed: number;
}> {
  const localPriv = await getPrivateKey(LOCAL_VAULT_ID);
  const localPub = await getPublicKey(LOCAL_VAULT_ID);
  const accountPub = await getPublicKey(accountUserId);
  if (!localPriv || !localPub || !accountPub)
    return {
      merged: 0,
      failed: 0,
    };
  const db = getDb();
  const rows = db
    .select()
    .from(secrets)
    .where(eq(secrets.source, "local"))
    .all();
  let merged = 0;
  let failed = 0;
  db.run(sql`BEGIN TRANSACTION`);
  try {
    for (const row of rows) {
      if (!row.encryptedContentKey) {
        console.error(
          "[merge] secret has no encryptedContentKey, skipping",
          row.id,
        );
        failed += 1;
        continue;
      }
      let reSealed: string;
      try {
        reSealed = rewrapContentKey(
          row.encryptedContentKey,
          localPub,
          localPriv,
          accountPub,
        );
      } catch (err) {
        console.error("[merge] failed to re-wrap secret", row.id, err);
        failed += 1;
        continue;
      }
      db.update(secrets)
        .set({
          encryptedContentKey: reSealed,
        })
        .where(eq(secrets.id, row.id))
        .run();
      merged += 1;
    }
    db.run(sql`COMMIT`);
  } catch (dbErr) {
    db.run(sql`ROLLBACK`);
    throw dbErr;
  }
  await deletePrivateKey(LOCAL_VAULT_ID);
  await deletePublicKey(LOCAL_VAULT_ID);
  await deletePrivateKeyHash(LOCAL_VAULT_ID);
  await clearKeyPairSetup(LOCAL_VAULT_ID);
  await clearLocalVaultActive();
  try {
    await setBiometricEnabled(LOCAL_VAULT_ID, false);
  } catch {}
  return {
    merged,
    failed,
  };
}
