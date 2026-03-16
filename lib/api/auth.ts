/**
 * Auth domain API — unauthenticated endpoints for social login and email checks.
 */

import { API_URL } from './core';
import { parseApiError } from '../error-utils';

// ============ Email Check ============

/**
 * Check if an email is already registered and which provider was used.
 * Unauthenticated — no Bearer token required.
 */
export async function checkEmail(
    email: string
): Promise<{ exists: boolean; provider?: 'google' | 'apple' }> {
    const response = await fetch(`${API_URL}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });

    if (!response.ok) {
        const data = await response.json();
        throw parseApiError(data);
    }

    return response.json();
}

// ============ Social Login ============

/**
 * Authenticate via social provider (Google or Apple).
 * Unauthenticated — no Bearer token required.
 */
export async function socialLogin(
    provider: 'google' | 'apple',
    idToken: string,
    language: string = 'en'
): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    isNewUser: boolean;
}> {
    const response = await fetch(`${API_URL}/auth/social`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, idToken, language }),
    });

    if (!response.ok) {
        const data = await response.json();
        throw parseApiError(data);
    }

    return response.json();
}
