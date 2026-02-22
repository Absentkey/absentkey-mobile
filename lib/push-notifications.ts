/**
 * Push notification registration and management
 */

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { apiRequest } from './api/core';

// Store the current device ID for cleanup on logout
let currentDeviceId: string | null = null;

/**
 * Check if push notifications are supported on this device
 */
export function isPushSupported(): boolean {
    return Device.isDevice;
}

/**
 * Get current notification permission status
 */
export async function getNotificationPermissionStatus(): Promise<Notifications.PermissionStatus> {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
}

/**
 * Request notification permission from the user
 * Returns the final permission status
 */
export async function requestNotificationPermission(): Promise<Notifications.PermissionStatus> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();

    if (existingStatus === 'granted') {
        return existingStatus;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    return status;
}

/**
 * Register device for push notifications
 * - Requests permission if needed
 * - Gets Expo push token
 * - Registers with backend API
 *
 * Returns the push token on success, null if not available
 */
export async function registerForPushNotifications(): Promise<string | null> {
    // Push notifications only work on physical devices
    if (!Device.isDevice) {
        console.log('[Push] Notifications require a physical device');
        return null;
    }

    // Request permission
    const status = await requestNotificationPermission();
    if (status !== 'granted') {
        console.log('[Push] Permission denied');
        return null;
    }

    try {
        // Get Expo project ID
        const projectId = Constants.expoConfig?.extra?.eas?.projectId;
        if (!projectId) {
            console.error('[Push] No Expo project ID configured');
            return null;
        }

        // Get push token from Expo
        const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
        const token = tokenData.data;

        console.log('[Push] Got token:', token.substring(0, 30) + '...');

        // Register with backend
        const platform = Platform.OS === 'ios' ? 'ios' : 'android';
        const response = await apiRequest<{ id: string }>('/devices', {
            method: 'POST',
            body: { token, platform },
        });

        // Store device ID for logout cleanup
        currentDeviceId = response.id;

        console.log('[Push] Registered device:', currentDeviceId);
        return token;
    } catch (error) {
        console.error('[Push] Registration failed:', error);
        return null;
    }
}

/**
 * Unregister push token (call on logout)
 */
export async function unregisterPushToken(): Promise<void> {
    if (!currentDeviceId) {
        console.log('[Push] No device ID to unregister');
        return;
    }

    try {
        await apiRequest(`/devices/${currentDeviceId}`, {
            method: 'DELETE',
        });
        console.log('[Push] Unregistered device:', currentDeviceId);
        currentDeviceId = null;
    } catch (error) {
        console.error('[Push] Unregister failed:', error);
        // Clear local state even if API fails
        currentDeviceId = null;
    }
}

/**
 * Check if we have a registered device
 */
export function hasRegisteredDevice(): boolean {
    return currentDeviceId !== null;
}
