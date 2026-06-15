import { type NotificationData } from "@absentkey/shared/notification";
import * as Notifications from "expo-notifications";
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
export function setupNotificationListeners(): () => void {
  const foregroundSubscription = Notifications.addNotificationReceivedListener(
    (notification) => {
      console.log(
        "[Notification] Received in foreground:",
        notification.request.content.title,
      );
    },
  );
  const responseSubscription =
    Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content
        .data as unknown as NotificationData;
      console.log("[Notification] Tapped:", data.type);
    });
  return () => {
    foregroundSubscription.remove();
    responseSubscription.remove();
  };
}
