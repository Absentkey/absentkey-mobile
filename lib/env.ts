import Constants from "expo-constants";
const PROD_API_URL = "https://api.absentkey.com/api/v1";
const debuggerHost = Constants.expoGoConfig?.debuggerHost?.split(":")[0];
const DEV_API_URL = debuggerHost
  ? `http://${debuggerHost}:8787/api/v1`
  : Constants.expoConfig?.extra?.apiUrl || "http://localhost:8787/api/v1";
export const env = {
  isDev: __DEV__,
  isProdApi: !__DEV__,
  API_URL: __DEV__ ? DEV_API_URL : PROD_API_URL,
  googleWebClientId: Constants.expoConfig?.extra?.googleWebClientId ?? "",
  googleIosClientId: Constants.expoConfig?.extra?.googleIosClientId ?? "",
} as const;
