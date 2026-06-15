import * as LocalAuthentication from "expo-local-authentication";
export type BiometricType = "face" | "fingerprint" | "iris" | null;
export type DeviceSecurityLevel = "biometric" | "device_credential" | "none";
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return isEnrolled;
  } catch (error) {
    console.error("[Biometric] Error checking availability:", error);
    return false;
  }
}
export async function getBiometricType(): Promise<BiometricType> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (
      types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
    ) {
      return "face";
    }
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return "fingerprint";
    }
    if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      return "iris";
    }
    return null;
  } catch (error) {
    console.error("[Biometric] Error getting type:", error);
    return null;
  }
}
export async function getDeviceSecurityLevel(): Promise<DeviceSecurityLevel> {
  try {
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (
      level === LocalAuthentication.SecurityLevel.BIOMETRIC_STRONG ||
      level === LocalAuthentication.SecurityLevel.BIOMETRIC_WEAK
    ) {
      return "biometric";
    }
    if (level === LocalAuthentication.SecurityLevel.SECRET) {
      return "device_credential";
    }
    return "none";
  } catch (error) {
    console.error("[Biometric] Error getting device security level:", error);
    return "none";
  }
}
export async function authenticateWithDeviceCredential(
  promptMessage: string,
): Promise<AuthenticateResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      disableDeviceFallback: false,
      cancelLabel: "Cancel",
    });
    if (result.success) {
      return {
        success: true,
      };
    }
    if (result.error === "user_cancel") {
      return {
        success: false,
        cancelled: true,
      };
    }
    return {
      success: false,
      error: result.error,
    };
  } catch (error) {
    console.error("[Biometric] Device credential authentication error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
export interface AuthenticateResult {
  success: boolean;
  error?: string;
  cancelled?: boolean;
}
export async function authenticate(
  promptMessage: string,
): Promise<AuthenticateResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel: "",
      disableDeviceFallback: true,
      cancelLabel: "Cancel",
    });
    if (result.success) {
      return {
        success: true,
      };
    }
    if (result.error === "user_cancel") {
      return {
        success: false,
        cancelled: true,
      };
    }
    return {
      success: false,
      error: result.error,
    };
  } catch (error) {
    console.error("[Biometric] Authentication error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
