const IS_EAS_BUILD = process.env.EAS_BUILD === 'true';

// For physical device dev: use REACT_NATIVE_PACKAGER_HOSTNAME if set,
// otherwise fall back to Android emulator alias (10.0.2.2)
const DEV_HOST = process.env.REACT_NATIVE_PACKAGER_HOSTNAME || '10.0.2.2';

const config = {
  expo: {
    name: "AbsentKey",
    slug: "AbsentKey",
    version: "1.0.1",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "absentkey",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    runtimeVersion: {
      policy: "appVersion"
    },
    updates: {
      url: "https://u.expo.dev/cc6789c5-3f28-4eb6-99a0-16afe6179110",
      checkAutomatically: "ON_ERROR_RECOVERY",
      fallbackToCacheTimeout: 0,
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "dokuzdev.absentkey",
      usesAppleSignIn: true,
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false
      },
      associatedDomains: ["applinks:absentkey.com"],
      icon: {
        light: "./assets/images/ios-light.png",
        dark: "./assets/images/ios-dark.png",
        tinted: "./assets/images/ios-tinted.png"
      }
    },
    android: {
      googleServicesFile: "./google-services.json",
      adaptiveIcon: {
        backgroundColor: "#FFFFFF",
        foregroundImage: "./assets/images/android-icon-foreground.png"
      },
      splash: {
        dark: {
          image: "./assets/images/splash-icon-dark.png",
          backgroundColor: "#1e3a5f"
        }
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "dokuzdev.absentkey",
      // TODO: Requires SHA256 fingerprint in assetlinks.json on absentkey.com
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
      ]
    },
    web: {
      output: "static",
      favicon: "./assets/images/favicon.png"
    },
    plugins: [
      "expo-updates",
      "./plugins/with-phone-only",
      "expo-router",
      "expo-local-authentication",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
          dark: {
            image: "./assets/images/splash-icon-dark.png",
            backgroundColor: "#1e3a5f"
          }
        }
      ],
      [
        "expo-notifications",
        {
          sounds: []
        }
      ],
      [
        "expo-image-picker",
        {
          cameraPermission: false,
          microphonePermission: false,
          // TODO: Add infoPlist locale overrides for Turkish (NSPhotoLibraryUsageDescription)
          photosPermission: "Allow AbsentKey to access your photos to attach them to secrets."
        }
      ],
      "@config-plugins/react-native-pdf",
      "@config-plugins/react-native-blob-util",
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme: "com.googleusercontent.apps.341664918510-kk01nesv70i73ctab0o1ns8oihotkfuh"
        }
      ],
      "./plugins/with-share-intent-fix",
      [
        "expo-share-intent",
        {
          // iOS: what types of content the share extension accepts
          iosActivationRules: {
            NSExtensionActivationSupportsImageWithMaxCount: 1,
            NSExtensionActivationSupportsMovieWithMaxCount: 1,
            NSExtensionActivationSupportsFileWithMaxCount: 1,
          },
          // Android: intent filters for receiving shared content
          androidIntentFilters: ["image/*", "video/*", "audio/*", "application/*"],
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },
    extra: {
      router: {},
      apiUrl: IS_EAS_BUILD
        ? "https://api.absentkey.com/api/v1"
        : `http://${DEV_HOST}:8787/api/v1`,
      googleWebClientId: "341664918510-ro9jpl963t18nefqs57gjoet2glus85k.apps.googleusercontent.com",
      googleIosClientId: "341664918510-kk01nesv70i73ctab0o1ns8oihotkfuh.apps.googleusercontent.com",
      eas: {
        projectId: "cc6789c5-3f28-4eb6-99a0-16afe6179110"
      }
    }
  }
};

module.exports = config;
