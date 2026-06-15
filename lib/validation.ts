export const MAX_SECRET_SIZE_BYTES = 110 * 1024 * 1024;
export const MAX_SECRET_SIZE_LABEL = "110MB";
export const MAX_FILE_SIZE_BYTES = 110 * 1024 * 1024;
export const MAX_FILE_SIZE_LABEL = "110MB";
export const MAX_CONTENT_LENGTH = 10000;
export const sanitize = {
  email: (value: string): string => value.trim().toLowerCase(),
  text: (value: string): string => value.trim(),
  mnemonic: (value: string): string => value.toLowerCase().trim(),
};
export const validate = {
  email: (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
  required: (value: string): boolean => value.trim().length > 0,
  otpCode: (value: string): boolean => /^\d{6}$/.test(value),
  secretSize: (value: string): boolean =>
    new TextEncoder().encode(value).length <= MAX_SECRET_SIZE_BYTES,
  fileSize: (sizeBytes: number): boolean => sizeBytes <= MAX_FILE_SIZE_BYTES,
  password: (value: string): string | null => {
    if (value.length < 8) return "errors.PASSWORD_TOO_SHORT";
    if (!/[A-Z]/.test(value)) return "errors.PASSWORD_NEEDS_UPPERCASE";
    if (!/[a-z]/.test(value)) return "errors.PASSWORD_NEEDS_LOWERCASE";
    if (!/[0-9]/.test(value)) return "errors.PASSWORD_NEEDS_NUMBER";
    if (!/[^A-Za-z0-9]/.test(value)) return "errors.PASSWORD_NEEDS_SPECIAL";
    return null;
  },
};
