import i18n from '../i18n';

/**
 * Custom error class that preserves the API error code.
 * This allows checking for specific errors (e.g., USER_NOT_FOUND)
 * while still displaying localized messages to users.
 */
export class ApiError extends Error {
    public readonly code: string;

    constructor(code: string, message: string) {
        super(message);
        this.code = code;
        this.name = 'ApiError';
    }
}

/**
 * Error thrown when a paywall check fails.
 * This error indicates the user needs to upgrade to access the feature.
 */
export class PaywallError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'PaywallError';
    }
}

/**
 * Maps API error codes to localized messages.
 * Falls back to a generic error if the code isn't found.
 */
export function getErrorMessage(errorCode: string | undefined, params?: Record<string, any>): string {
    if (!errorCode) {
        return i18n.t('errors.UNKNOWN');
    }

    // Try to get localized message for this error code
    const key = `errors.${errorCode}`;
    const translation = i18n.t(key, params);

    // If i18next returns the key itself, it means no translation exists
    if (translation === key) {
        return i18n.t('errors.UNKNOWN');
    }

    return translation;
}

/**
 * Parses API response and creates an ApiError with code and localized message.
 */
export function parseApiError(data: unknown): ApiError {
    if (!data || typeof data !== 'object') {
        return new ApiError('UNKNOWN', i18n.t('errors.UNKNOWN'));
    }

    const response = data as Record<string, unknown>;

    // API returns { errorCode: "CODE", ...params }
    if (response.errorCode && typeof response.errorCode === 'string') {
        const params: Record<string, any> = { ...response };

        // Specific mapping for rate limit
        if (response.retryAfter) {
            params.seconds = response.retryAfter;
        }

        return new ApiError(response.errorCode, getErrorMessage(response.errorCode, params));
    }

    return new ApiError('UNKNOWN', i18n.t('errors.UNKNOWN'));
}
