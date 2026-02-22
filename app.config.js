const IS_EAS_BUILD = process.env.EAS_BUILD === 'true';

const config = {
  expo: {
    name: "AbsentKey",
    slug: "AbsentKey",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "absentkey",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    runtimeVersion: {
      policy: "appVersion"
    },
    updates: {
      url: "https://u.expo.dev/cc6789c5-3f28-4eb6-99a0-16afe6179110"
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "dokuzdev.absentkey",
      // TODO: Requires Apple Team ID in apple-app-site-association on absentkey.com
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
          image: "./assets/images/ios-dark.png",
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
            image: "./assets/images/ios-dark.png",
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
      "@config-plugins/react-native-pdf",
      "@config-plugins/react-native-blob-util",
    ],
    experiments: {
      typedRoutes: true,
      reactCompiler: true
    },
    extra: {
      router: {},
      apiUrl: IS_EAS_BUILD 
        ? "https://api.absentkey.com/api/v1"
        : "http://10.0.2.2:8787/api/v1",
      eas: {
        projectId: "cc6789c5-3f28-4eb6-99a0-16afe6179110"
      }
    }
  }
};

module.exports = config;
