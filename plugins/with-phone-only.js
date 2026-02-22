const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Restricts Android distribution to phones only (no tablets).
 *
 * Adds <supports-screens> with android:largeScreens="false"
 * and android:xlargeScreens="false" to AndroidManifest.xml.
 * This tells Google Play the app is phone-only, removing
 * the tablet screenshot requirement.
 */
function withPhoneOnly(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    // Remove existing <supports-screens> if present
    delete manifest['supports-screens'];

    // Add phone-only screen support
    manifest['supports-screens'] = [
      {
        $: {
          'android:smallScreens': 'true',
          'android:normalScreens': 'true',
          'android:largeScreens': 'false',
          'android:xlargeScreens': 'false',
          'android:resizeable': 'false',
          'android:requiresSmallestWidthDp': '320',
        },
      },
    ];

    return config;
  });
}

module.exports = withPhoneOnly;
