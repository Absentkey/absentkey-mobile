/**
 * Core HTTP infrastructure for the API client.
 * Token management, authenticated requests, blob upload/download.
 */

import { router, type Href } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { env } from '../env';
import { ApiError, PaywallError, parseApiError } from '../error-utils';

// Re-export errors for consumers who need to check error types
export { ApiError, PaywallError } from '../error-utils';

// Re-export shared types so existing mobile imports from '@/lib/api-client' keep working
export type {
    AccessRequestStatus,
    AccessRequestResolvedBy,
    SecretType,
    SecretMetadata,
    SecretDetail,
    Recipient,
    PendingShare,
    PendingEscrow,
} from '@absentkey/shared/api-types';
export type { NotificationPreferences } from '@absentkey/shared/notification-preferences';
// Mobile uses "AccessRequest" but shared calls it "ApiAccessRequest" — re-export with alias
export type { ApiAccessRequest as AccessRequest } from '@absentkey/shared/api-types';

export const API_URL = env.API_URL;

console.log('API_URL', API_URL, env.isProdApi ? '(prod)' : '(dev)');

// Token refresh state to prevent concurrent refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

export async function getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync('accessToken');
}

export async function getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync('refreshToken');
}

export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await SecureStore.setItemAsync('accessToken', accessToken);
    await SecureStore.setItemAsync('refreshToken', refreshToken);
}

export async function clearTokens(): Promise<void> {
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
}

/**
 * Attempt to refresh the access token using refresh token
 * Returns true if successful, false otherwise
 */
async function refreshAccessToken(): Promise<boolean> {
    // If already refreshing, wait for the existing refresh to complete
    if (isRefreshing && refreshPromise) {
        return refreshPromise;
    }

    isRefreshing = true;
    refreshPromise = (async () => {
        try {
            const refreshToken = await getRefreshToken();
            if (!refreshToken) {
                return false;
            }

            const response = await fetch(`${API_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (!response.ok) {
                // Refresh failed - tokens are invalid
                await clearTokens();
                return false;
            }

            const data = await response.json();
            await saveTokens(data.accessToken, data.refreshToken);
            return true;
        } catch {
            await clearTokens();
            return false;
        } finally {
            isRefreshing = false;
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

/**
 * Handle session expiration - clear tokens and redirect to auth
 */
function handleSessionExpired(): void {
    // Navigate to auth screen
    router.replace('/(auth)');
}

export interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    _isRetry?: boolean; // Internal flag to prevent infinite retry loops
}

/**
 * Make an authenticated API request
 * Automatically handles 401 errors by refreshing token and retrying
 */
export async function apiRequest<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    const token = await getAccessToken();

    if (!token) {
        throw new Error('Not authenticated');
    }

    const { method = 'GET', body, headers = {}, _isRetry = false } = options;

    const start = Date.now();
    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const duration = Date.now() - start;

    // Handle 401 Unauthorized - attempt token refresh
    if (response.status === 401 && !_isRetry) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            // Retry the original request with new token
            return apiRequest<T>(endpoint, { ...options, _isRetry: true });
        } else {
            // Refresh failed - session expired
            handleSessionExpired();
            throw new Error('Session expired');
        }
    }

    const data = await response.json();

    // Handle 403 with PAYWALL code - redirect to paywall
    if (response.status === 403 && data?.errorCode === 'PAYWALL') {
        router.push('/paywall' as Href);
        throw new PaywallError(data.message || 'Subscription required');
    }

    // Log request result
    if (response.ok) {
        console.log(`[API] ${method} ${endpoint} ${response.status} (${duration}ms)`);
    } else {
        console.warn(`[API] ${method} ${endpoint} ${response.status} (${duration}ms)`, JSON.stringify(data));
    }

    if (!response.ok) {
        throw parseApiError(data);
    }

    return data;
}

/**
 * Upload binary data (for encrypted blobs)
 * Automatically handles 401 errors by refreshing token and retrying
 */
export async function uploadBlob(
    endpoint: string,
    blob: Uint8Array,
    additionalData: Record<string, string>,
    _isRetry = false
): Promise<{ id: string }> {
    const token = await getAccessToken();

    if (!token) {
        throw new Error('Not authenticated');
    }

    // Create form data with blob and metadata
    const formData = new FormData();
    formData.append('encryptedBlob', new Blob([blob.buffer as ArrayBuffer]), 'blob');

    for (const [key, value] of Object.entries(additionalData)) {
        formData.append(key, value);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: formData,
    });

    // Handle 401 Unauthorized - attempt token refresh
    if (response.status === 401 && !_isRetry) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            return uploadBlob(endpoint, blob, additionalData, true);
        } else {
            handleSessionExpired();
            throw new Error('Session expired');
        }
    }

    const data = await response.json();

    // Handle 403 with PAYWALL code - redirect to paywall
    if (response.status === 403 && data?.errorCode === 'PAYWALL') {
        router.push('/paywall' as Href);
        throw new PaywallError(data.message || 'Subscription required');
    }

    if (!response.ok) {
        throw parseApiError(data);
    }

    return data;
}

/**
 * Internal: authenticated binary fetch with 401 retry, paywall redirect, and error handling.
 */
async function fetchBinary(
    endpoint: string,
    options?: { method?: string; body?: Record<string, unknown> },
    _isRetry = false
): Promise<{ data: Uint8Array; response: Response }> {
    const token = await getAccessToken();

    if (!token) {
        throw new Error('Not authenticated');
    }

    const method = options?.method || 'GET';
    const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
    };

    const fetchOptions: RequestInit = { method, headers };

    if (options?.body) {
        headers['Content-Type'] = 'application/json';
        fetchOptions.body = JSON.stringify(options.body);
    }

    const start = Date.now();
    const response = await fetch(`${API_URL}${endpoint}`, fetchOptions);
    const duration = Date.now() - start;

    // Handle 401 Unauthorized - attempt token refresh
    if (response.status === 401 && !_isRetry) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            return fetchBinary(endpoint, options, true);
        } else {
            handleSessionExpired();
            throw new Error('Session expired');
        }
    }

    if (!response.ok) {
        let data: Record<string, unknown> | undefined;
        try {
            data = await response.json();
        } catch {
            // Non-JSON error body (e.g. HTML 502 from upstream proxy)
            throw new ApiError('UNKNOWN_ERROR', `HTTP ${response.status}`);
        }
        console.warn(`[API] ${method} ${endpoint} ${response.status} (${duration}ms)`, JSON.stringify(data));

        // Handle 403 with PAYWALL code - redirect to paywall
        if (response.status === 403 && data?.errorCode === 'PAYWALL') {
            router.push('/paywall' as Href);
            throw new PaywallError((data.message as string) || 'Subscription required');
        }

        throw parseApiError(data);
    }

    const arrayBuffer = await response.arrayBuffer();
    console.log(`[API] ${method} ${endpoint} ${response.status} (${duration}ms) [${arrayBuffer.byteLength} bytes]`);

    return { data: new Uint8Array(arrayBuffer), response };
}

/**
 * Download binary data with response headers.
 * Automatically handles 401 errors by refreshing token and retrying.
 */
export async function downloadBlob(
    endpoint: string,
    options?: { method?: string; body?: Record<string, unknown> },
    headerKeys: string[] = [],
): Promise<{ data: Uint8Array; headers: Record<string, string> }> {
    const { data, response } = await fetchBinary(endpoint, options);

    const headers: Record<string, string> = {};
    for (const key of headerKeys) {
        const value = response.headers.get(key);
        if (value) headers[key] = value;
    }

    return { data, headers };
}
