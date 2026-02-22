/**
 * Notification handlers for deep linking and foreground display
 */

import { NE, type NotificationData } from '@absentkey/shared/notification';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

/**
 * Configure how notifications are displayed when app is in foreground
 */
export function configureNotificationHandler(): void {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
}

/**
 * Handle notification tap - navigate to appropriate screen
 */
function handleNotificationTap(data: NotificationData): void {
    switch (data.type) {
        case NE.NEW_ACCESS_REQUEST:
        case NE.TIMEOUT_WARNING_HALF:
        case NE.TIMEOUT_WARNING_FINAL:
            // Owner needs to respond to request - navigate to request detail if available
            if (data.requestId) {
                router.push(`/(app)/requests/${data.requestId}` as const);
            } else {
                router.push('/(app)/secrets' as const);
            }
            break;

        case NE.REQUEST_APPROVED:
        case NE.TIMEOUT_TRIGGERED:
            // Recipient can now view the secret
            if (data.secretId) {
                router.push(`/(app)/secrets/${data.secretId}` as const);
            } else {
                router.push('/(app)/secrets' as const);
            }
            break;

        case NE.SHARE_ACCEPTED:
        case NE.KEYPAIR_READY:
            // Owner can complete escrow setup
            if (data.secretId) {
                router.push(`/(app)/secrets/${data.secretId}` as const);
            } else {
                router.push('/(app)/secrets' as const);
            }
            break;

        case NE.SHARING_READY:
            // Recipient can now see the secret
            if (data.secretId) {
                router.push(`/(app)/secrets/${data.secretId}` as const);
            } else {
                router.push('/(app)/secrets' as const);
            }
            break;

        case NE.RECIPIENT_REMOVED:
        case NE.SECRET_DELETED:
            // Navigate to secrets list (the secret may no longer exist for them)
            router.push('/(app)/secrets' as const);
            break;

        case NE.RECIPIENT_LEFT:
        case NE.REQUEST_CANCELLED:
        case NE.IMMEDIATE_ACCESS:
            // Owner navigates to secret detail
            if (data.secretId) {
                router.push(`/(app)/secrets/${data.secretId}` as const);
            } else {
                router.push('/(app)/secrets' as const);
            }
            break;

        default:
            // Unknown type - go to secrets list
            router.push('/(app)/secrets' as const);
    }
}

/**
 * Set up notification listeners
 * Call this in app root layout
 * Returns cleanup function
 */
export function setupNotificationListeners(): () => void {
    // Handle notification received while app is foregrounded
    const foregroundSubscription = Notifications.addNotificationReceivedListener((notification) => {
        console.log('[Notification] Received in foreground:', notification.request.content.title);
    });

    // Handle notification tap (from background or killed state)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as unknown as NotificationData;
        console.log('[Notification] Tapped:', data.type);
        handleNotificationTap(data);
    });

    // Return cleanup function
    return () => {
        foregroundSubscription.remove();
        responseSubscription.remove();
    };
}

/**
 * Check if app was opened from a notification
 * Call this on app startup to handle initial notification
 */
export async function handleInitialNotification(): Promise<void> {
    const response = await Notifications.getLastNotificationResponseAsync();

    if (response) {
        const data = response.notification.request.content.data as unknown as NotificationData;
        console.log('[Notification] App opened from notification:', data.type);
        handleNotificationTap(data);
    }
}
