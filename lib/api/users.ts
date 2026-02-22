/**
 * Users domain API — public keys, notification preferences, account deletion.
 */

import { apiRequest, ApiError } from './core';
import type { NotificationPreferences } from '@absentkey/shared/notification-preferences';

// ============ Users API ============

/**
 * Get a user's public key by email (for encrypting escrow keys)
 * Returns null if user doesn't exist or has no publicKey
 */
export async function getUserPublicKey(email: string): Promise<{ publicKey: string } | null> {
    try {
        return await apiRequest(`/users/public-key/${encodeURIComponent(email)}`);
    } catch (error) {
        // 404 means user not found or no public key
        if (error instanceof ApiError && error.code === 'USER_NOT_FOUND') {
            return null;
        }
        throw error;
    }
}

// ============ Notification Preferences API ============

/**
 * Get current user's notification preferences
 */
export async function getNotificationPreferences(): Promise<NotificationPreferences> {
    const response = await apiRequest<{ preferences: NotificationPreferences }>('/users/me/preferences');
    return response.preferences;
}

/**
 * Update notification preferences
 * At least one channel (email or push) must be enabled
 */
export async function updateNotificationPreferences(
    prefs: Partial<NotificationPreferences>
): Promise<NotificationPreferences> {
    const response = await apiRequest<{ preferences: NotificationPreferences }>('/users/me/preferences', {
        method: 'PUT',
        body: prefs,
    });
    return response.preferences;
}

// ==================== ACCOUNT DELETION ====================

/**
 * Request account deletion - sends verification code to email
 */
export async function requestAccountDeletion(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/users/me/delete/request', {
        method: 'POST',
    });
}

/**
 * Confirm account deletion with verification code
 * Schedules deletion for 30 days from now
 */
export async function confirmAccountDeletion(code: string): Promise<{
    deletionScheduledAt: number;
    message: string;
}> {
    return apiRequest<{ deletionScheduledAt: number; message: string }>('/users/me/delete', {
        method: 'POST',
        body: { code },
    });
}

/**
 * Cancel scheduled account deletion
 */
export async function cancelAccountDeletion(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/users/me/cancel-deletion', {
        method: 'POST',
    });
}
