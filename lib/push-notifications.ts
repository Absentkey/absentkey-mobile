import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { apiRequest } from "./api/core";
let currentDeviceId: string | null = null;
export function isPushSupported(): boolean {
  return Device.isDevice;
}
export async function getNotificationPermissionStatus(): Promise<Notifications.PermissionStatus> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}
export async function requestNotificationPermission(): Promise<Notifications.PermissionStatus> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === "granted") {
    return existingStatus;
  }
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}
export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log("[Push] Notifications require a physical device");
    return null;
  }
  const status = await requestNotificationPermission();
  if (status !== "granted") {
    console.log("[Push] Permission denied");
    return null;
  }
  try {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.error("[Push] No Expo project ID configured");
      return null;
    }
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    const token = tokenData.data;
    console.log("[Push] Got token:", token.substring(0, 30) + "...");
    const platform = Platform.OS === "ios" ? "ios" : "android";
    const response = await apiRequest<{
      id: string;
    }>("/devices", {
      method: "POST",
      body: {
        token,
        platform,
      },
    });
    currentDeviceId = response.id;
    console.log("[Push] Registered device:", currentDeviceId);
    return token;
  } catch (error) {
    console.error("[Push] Registration failed:", error);
    return null;
  }
}
export async function unregisterPushToken(): Promise<void> {
  if (!currentDeviceId) {
    console.log("[Push] No device ID to unregister");
    return;
  }
  try {
    await apiRequest(`/devices/${currentDeviceId}`, {
      method: "DELETE",
    });
    console.log("[Push] Unregistered device:", currentDeviceId);
    currentDeviceId = null;
  } catch (error) {
    console.error("[Push] Unregister failed:", error);
    currentDeviceId = null;
  }
}
export function hasRegisteredDevice(): boolean {
  return currentDeviceId !== null;
}
