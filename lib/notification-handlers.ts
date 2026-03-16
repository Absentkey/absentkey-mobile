/**
 * Notification handlers for foreground display
 */

import { type NotificationData } from '@absentkey/shared/notification';
import * as Notifications from 'expo-notifications';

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
 * Set up notification listeners
 * Call this in app root layout
 * Returns cleanup function
 */
export function setupNotificationListeners(): () => void {
    // Handle notification received while app is foregrounded
    const foregroundSubscription = Notifications.addNotificationReceivedListener((notification) => {
        console.log('[Notification] Received in foreground:', notification.request.content.title);
    });

    // Handle notification tap — just opens the app, no internal routing
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as unknown as NotificationData;
        console.log('[Notification] Tapped:', data.type);
    });

    // Return cleanup function
    return () => {
        foregroundSubscription.remove();
        responseSubscription.remove();
    };
}
