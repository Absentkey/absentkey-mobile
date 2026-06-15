const IS_EAS_BUILD = process.env.EAS_BUILD === "true";
const DEV_HOST = process.env.REACT_NATIVE_PACKAGER_HOSTNAME || "10.0.2.2";
const config = {
  expo: {
    name: "AbsentKey",
    slug: "AbsentKey",
    version: "1.1.2",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "absentkey",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    runtimeVersion: {
      policy: "appVersion",
    },
    updates: {
      url: "https://u.expo.dev/YOUR_EAS_PROJECT_ID",
      checkAutomatically: "ON_ERROR_RECOVERY",
      fallbackToCacheTimeout: 0,
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "dokuzdev.absentkey",
      usesAppleSignIn: true,
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
      associatedDomains: ["applinks:absentkey.com"],
      icon: {
        light: "./assets/images/ios-light.png",
        dark: "./assets/images/ios-dark.png",
        tinted: "./assets/images/ios-tinted.png",
      },
    },
    android: {
      googleServicesFile: "./google-services.json",
      adaptiveIcon: {
        backgroundColor: "#FFFFFF",
        foregroundImage: "./assets/images/android-icon-foreground.png",
      },
      splash: {
        dark: {
          image: "./assets/images/splash-icon.png",
          backgroundColor: "#FFFFFF",
        },
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "dokuzdev.absentkey",
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: [
            {
              scheme: "https",
              host: "absentkey.com",
              pathPrefix: "/open",
            },
            {
              scheme: "https",
              host: "absentkey.com",
              pathPrefix: "/download",
            },
          ],
          category: ["BROWSABLE", "DEFAULT"],
        },
      ],
    },
    web: {
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      "expo-updates",
      "./plugins/with-phone-only",
      "expo-router",
      "expo-local-authentication",
      "expo-sqlite",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            image: "./assets/images/splash-icon.png",
            backgroundColor: "#FFFFFF",
          },
        },
      ],
      [
        "expo-notifications",
        {
          sounds: [],
        },
      ],
      [
        "expo-image-picker",
        {
          cameraPermission: false,
          microphonePermission: false,
          photosPermission:
            "Allow AbsentKey to access your photos to attach them to secrets.",
        },
      ],
      "@config-plugins/react-native-pdf",
      "expo-video",
      "@config-plugins/react-native-blob-util",
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme:
            "com.googleusercontent.apps.YOUR_GOOGLE_IOS_CLIENT_ID",
        },
      ],
      "./plugins/with-share-intent-fix",
      [
        "expo-share-intent",
        {
          iosActivationRules: {
            NSExtensionActivationSupportsImageWithMaxCount: 1,
            NSExtensionActivationSupportsMovieWithMaxCount: 1,
            NSExtensionActivationSupportsFileWithMaxCount: 1,
          },
          androidIntentFilters: [
            "image/*",
            "video/*",
            "audio/*",
            "application/*",
          ],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      apiUrl: IS_EAS_BUILD
        ? "https://api.absentkey.com/api/v1"
        : `http://${DEV_HOST}:8787/api/v1`,
      googleWebClientId:
        "YOUR_GOOGLE_WEB_CLIENT_ID.apps.googleusercontent.com",
      googleIosClientId:
        "YOUR_GOOGLE_IOS_CLIENT_ID.apps.googleusercontent.com",
      eas: {
        projectId: "YOUR_EAS_PROJECT_ID",
      },
    },
  },
};
module.exports = config;
