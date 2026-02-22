/**
 * Shared validation and sanitization utilities for form inputs
 */

/** Maximum secret content size in bytes (10MB) */
export const MAX_SECRET_SIZE_BYTES = 10 * 1024 * 1024;

/** Human-readable label for the maximum secret size */
export const MAX_SECRET_SIZE_LABEL = '10MB';

/** Maximum file size in bytes (10MB) */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

/** Human-readable label for the maximum file size */
export const MAX_FILE_SIZE_LABEL = '10MB';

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
};
