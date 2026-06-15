import { useAuth, useConnectivity, useSecrets } from "@/context";
import { type AccessRequest, type Recipient } from "@/lib/api/core";
import { leaveSecret, removeRecipient } from "@/lib/api/recipients";
import { createAccessRequest } from "@/lib/api/requests";
import { deleteSecret } from "@/lib/api/secrets";
import { deleteBlob } from "@/lib/db/blob-storage";
import { cacheRecipients } from "@/lib/db/cache-recipients";
import { getDb } from "@/lib/db/client";
import { secrets as secretsTable } from "@/lib/db/schema";
import { ApiError } from "@/lib/error-utils";
import { eq } from "drizzle-orm";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCaptureError } from "./useCaptureError";
interface UseSecretActionsParams {
  id: string | undefined;
  isLocalSecret: boolean;
  recipientId: string | null;
  recipients: Recipient[];
  setRecipients: React.Dispatch<React.SetStateAction<Recipient[]>>;
  setAccessRequest: React.Dispatch<React.SetStateAction<AccessRequest | null>>;
  setError: (error: string | null) => void;
}
export function useSecretActions({
  id,
  isLocalSecret,
  recipientId,
  recipients,
  setRecipients,
  setAccessRequest,
  setError,
}: UseSecretActionsParams) {
  const { t } = useTranslation();
  const { privateKeyHash } = useAuth();
  const { isOffline } = useConnectivity();
  const { markNeedsRefresh } = useSecrets();
  const captureError = useCaptureError("secret_action");
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [recipientToRemove, setRecipientToRemove] = useState<Recipient | null>(
    null,
  );
  const [isRemovingRecipient, setIsRemovingRecipient] = useState(false);
  const [isRequestingAccess, setIsRequestingAccess] = useState(false);
  const performDelete = async () => {
    if (!id) return;
    if (recipients.length > 0) {
      setError(t("toast.removeRecipientsFirst"));
      return;
    }
    if (!isLocalSecret && !privateKeyHash) {
      setError(t("errors.keysNotFound"));
      setIsDeleting(false);
      return;
    }
    setIsDeleting(true);
    setShowDeleteConfirm(false);
    const db = getDb();
    const [savedRow] = db
      .select()
      .from(secretsTable)
      .where(eq(secretsTable.id, id))
      .all();
    db.delete(secretsTable).where(eq(secretsTable.id, id)).run();
    try {
      if (!isLocalSecret) {
        await deleteSecret(id, privateKeyHash!);
      }
      deleteBlob(id);
      markNeedsRefresh();
      router.back();
    } catch (err) {
      console.error("Failed to delete secret:", err);
      if (savedRow) {
        try {
          db.insert(secretsTable).values(savedRow).run();
        } catch (rollbackErr) {
          console.error(
            "[deleteSecret] Rollback failed secret may be lost from local DB:",
            rollbackErr,
          );
          captureError(rollbackErr, () => {});
        }
      }
      captureError(err, (msg) => {
        const code = err instanceof ApiError ? err.code : "";
        if (code === "SECRET_LOCKED") setError(t("secrets.lockedError"));
        else setError(msg);
      });
    } finally {
      setIsDeleting(false);
    }
  };
  const performLeave = async () => {
    if (isOffline) return;
    if (!recipientId || !id) {
      console.error("[performLeave] recipientId is null, cannot leave");
      setError(t("common.error"));
      setShowLeaveConfirm(false);
      return;
    }
    if (!privateKeyHash) {
      setError(t("errors.keysNotFound"));
      setIsLeaving(false);
      return;
    }
    setIsLeaving(true);
    setShowLeaveConfirm(false);
    const db = getDb();
    const [savedRow] = db
      .select()
      .from(secretsTable)
      .where(eq(secretsTable.id, id))
      .all();
    db.delete(secretsTable).where(eq(secretsTable.id, id)).run();
    try {
      await leaveSecret(recipientId, privateKeyHash!);
      deleteBlob(id);
      await SecureStore.deleteItemAsync(`escrow_owner_pk_${id}`);
      markNeedsRefresh();
      router.back();
    } catch (err) {
      console.error("Failed to leave secret:", err);
      if (savedRow) {
        try {
          db.insert(secretsTable).values(savedRow).run();
        } catch (rollbackErr) {
          console.error(
            "[leaveSecret] Rollback failed secret may be lost from local DB:",
            rollbackErr,
          );
          captureError(rollbackErr, () => {});
        }
      }
      captureError(err, (msg) => {
        const code = err instanceof ApiError ? err.code : "";
        if (code === "SECRET_LOCKED") setError(t("secrets.lockedError"));
        else setError(t("common.error"));
      });
    } finally {
      setIsLeaving(false);
    }
  };
  const handleRemoveRecipient = (recipient: Recipient) => {
    setRecipientToRemove(recipient);
  };
  const performRemoveRecipient = async () => {
    if (isOffline) return;
    if (!recipientToRemove || !id) return;
    if (!privateKeyHash) {
      captureError(new Error("Keys not found"), () =>
        setError(t("common.error")),
      );
      setIsRemovingRecipient(false);
      return;
    }
    setIsRemovingRecipient(true);
    const removedRecipient = recipientToRemove;
    setRecipients((prev) => prev.filter((r) => r.id !== removedRecipient.id));
    setRecipientToRemove(null);
    try {
      await removeRecipient(id, removedRecipient.id, privateKeyHash!);
    } catch (err) {
      const isAlreadyGone =
        err instanceof ApiError && err.code === "RECIPIENT_NOT_FOUND";
      if (!isAlreadyGone) {
        console.error("[RemoveRecipient]", err);
        setRecipients((prev) => [...prev, removedRecipient]);
        captureError(err, () => setError(t("common.error")));
        setIsRemovingRecipient(false);
        return;
      }
    }
    const updatedRecipients = recipients.filter(
      (r) => r.id !== removedRecipient.id,
    );
    cacheRecipients(id, updatedRecipients, null);
    setIsRemovingRecipient(false);
  };
  const handleRequestAccess = async () => {
    if (!recipientId) {
      console.warn(
        "[RequestAccess] recipientId is null cannot create access request",
      );
      return;
    }
    if (isOffline) return;
    setIsRequestingAccess(true);
    try {
      const request = await createAccessRequest(recipientId);
      setAccessRequest(request);
    } catch (err) {
      console.error("[RequestAccess]", err);
      captureError(err, (msg) => {
        if (msg.includes("REQUEST_ALREADY_EXISTS")) {
          setError(t("requests.alreadyExists"));
        } else {
          setError(t("common.error"));
        }
      });
    } finally {
      setIsRequestingAccess(false);
    }
  };
  return {
    isDeleting,
    showDeleteConfirm,
    setShowDeleteConfirm,
    performDelete,
    isLeaving,
    showLeaveConfirm,
    setShowLeaveConfirm,
    performLeave,
    recipientToRemove,
    setRecipientToRemove,
    isRemovingRecipient,
    handleRemoveRecipient,
    performRemoveRecipient,
    isRequestingAccess,
    handleRequestAccess,
  };
}
