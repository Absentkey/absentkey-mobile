import i18n from "../i18n";
export class ApiError extends Error {
  public readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "ApiError";
  }
}
export class PaywallError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PaywallError";
  }
}
export function getErrorMessage(
  errorCode: string | undefined,
  params?: Record<string, any>,
): string {
  if (!errorCode) {
    return i18n.t("errors.UNKNOWN");
  }
  const key = `errors.${errorCode}`;
  const translation = i18n.t(key, params);
  if (translation === key) {
    return i18n.t("errors.UNKNOWN");
  }
  return translation;
}
export function parseApiError(data: unknown): ApiError {
  if (!data || typeof data !== "object") {
    return new ApiError("UNKNOWN", i18n.t("errors.UNKNOWN"));
  }
  const response = data as Record<string, unknown>;
  if (response.errorCode && typeof response.errorCode === "string") {
    const params: Record<string, any> = {
      ...response,
    };
    if (response.retryAfter) {
      params.seconds = response.retryAfter;
    }
    return new ApiError(
      response.errorCode,
      getErrorMessage(response.errorCode, params),
    );
  }
  return new ApiError("UNKNOWN", i18n.t("errors.UNKNOWN"));
}
