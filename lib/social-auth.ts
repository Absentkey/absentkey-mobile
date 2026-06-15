import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as AppleAuthentication from "expo-apple-authentication";
import { Platform } from "react-native";
export class SocialAuthCancelled extends Error {
  constructor() {
    super("Social auth cancelled");
    this.name = "SocialAuthCancelled";
  }
}
export function configureSocialAuth(
  googleWebClientId: string,
  googleIosClientId: string,
) {
  GoogleSignin.configure({
    webClientId: googleWebClientId,
    iosClientId: googleIosClientId,
    offlineAccess: false,
  });
}
export async function getGoogleIdToken(): Promise<string> {
  await GoogleSignin.hasPlayServices();
  const response = await GoogleSignin.signIn();
  if (response.type !== "success") {
    throw new SocialAuthCancelled();
  }
  let idToken = response.data.idToken;
  if (!idToken) {
    console.warn(
      "[social-auth] signIn returned success with null idToken; falling back to getTokens()",
    );
    ({ idToken } = await GoogleSignin.getTokens());
  }
  if (!idToken) {
    throw new Error("Google Sign In did not return an ID token");
  }
  return idToken;
}
export async function getAppleIdToken(): Promise<string> {
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      ],
    });
  } catch (err) {
    if (
      err instanceof Error &&
      "code" in err &&
      err.code === "ERR_REQUEST_CANCELED"
    ) {
      throw new SocialAuthCancelled();
    }
    throw err;
  }
  if (!credential.identityToken) {
    throw new Error("Apple Sign In did not return an identity token");
  }
  return credential.identityToken;
}
export async function isAppleSignInAvailable(): Promise<boolean> {
  if (Platform.OS !== "ios") return false;
  return AppleAuthentication.isAvailableAsync();
}
