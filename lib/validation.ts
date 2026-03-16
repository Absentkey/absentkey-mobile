/**
 * Shared validation and sanitization utilities for form inputs
 */

/** Maximum secret content size in bytes (20MB) */
export const MAX_SECRET_SIZE_BYTES = 20 * 1024 * 1024;

/** Human-readable label for the maximum secret size */
export const MAX_SECRET_SIZE_LABEL = '20MB';

/** Maximum file size in bytes (20MB) */
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

/** Human-readable label for the maximum file size */
export const MAX_FILE_SIZE_LABEL = '20MB';

/** Maximum character count for text secret content */
export const MAX_CONTENT_LENGTH = 10000;

// Sanitization functions - clean input before use
export const sanitize = {
    /** Trim and lowercase email */
    email: (value: string): string => value.trim().toLowerCase(),

    /** Trim whitespace from text */
    text: (value: string): string => value.trim(),

    /** Lowercase and trim mnemonic words */
    mnemonic: (value: string): string => value.toLowerCase().trim(),
};

// Validation functions - return true if valid
export const validate = {
    /** Check if email has valid format */
    email: (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),

    /** Check if value is not empty after trimming */
    required: (value: string): boolean => value.trim().length > 0,

    /** Check if OTP code is exactly 6 digits */
    otpCode: (value: string): boolean => /^\d{6}$/.test(value),

    /** Check if secret content is within the size limit */
    secretSize: (value: string): boolean => new TextEncoder().encode(value).length <= MAX_SECRET_SIZE_BYTES,

    /** Check if file size is within the limit */
    fileSize: (sizeBytes: number): boolean => sizeBytes <= MAX_FILE_SIZE_BYTES,

    /** Validate password complexity (must match API passwordSchema).
     *  Returns the i18n error key for the first failing rule, or null if valid. */
    password: (value: string): string | null => {
        if (value.length < 8) return 'errors.PASSWORD_TOO_SHORT';
        if (!/[A-Z]/.test(value)) return 'errors.PASSWORD_NEEDS_UPPERCASE';
        if (!/[a-z]/.test(value)) return 'errors.PASSWORD_NEEDS_LOWERCASE';
        if (!/[0-9]/.test(value)) return 'errors.PASSWORD_NEEDS_NUMBER';
        if (!/[^A-Za-z0-9]/.test(value)) return 'errors.PASSWORD_NEEDS_SPECIAL';
        return null;
    },
};
