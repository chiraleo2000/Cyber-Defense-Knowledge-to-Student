const { withAndroidManifest } = require('expo/config-plugins');

// v1.0 Play Store build requests only minimal, actively used permissions.
// Overlay/call-screening permissions (SYSTEM_ALERT_WINDOW, READ_PHONE_STATE,
// READ_CONTACTS) are reserved for a future dedicated native build with
// prominent in-app disclosure so v1.0 avoids Sensitive Permissions rejection.
const GUARD_PERMISSIONS = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.VIBRATE',
];

/**
 * Expo Config Plugin for Check Before Transfer (เช็คก่อนโอน).
 * Configures privacy-hardened Android manifest flags, Guard permissions,
 * and `tel:` queries during `expo prebuild` / EAS Build while keeping Expo Go compatible.
 */
module.exports = function withAndroidGuard(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;

    if (!Array.isArray(manifest['uses-permission'])) {
      manifest['uses-permission'] = [];
    }

    for (const perm of GUARD_PERMISSIONS) {
      const exists = manifest['uses-permission'].some(
        (entry) => entry.$?.['android:name'] === perm
      );
      if (!exists) {
        manifest['uses-permission'].push({
          $: { 'android:name': perm },
        });
      }
    }

    const app = manifest.application?.[0];
    if (app?.$) {
      app.$['android:allowBackup'] = 'false';
      app.$['android:usesCleartextTraffic'] = 'false';
    }

    if (!Array.isArray(manifest.queries)) {
      manifest.queries = [];
    }

    const hasTelQuery = manifest.queries.some((q) =>
      Array.isArray(q.intent)
        ? q.intent.some(
            (intent) =>
              Array.isArray(intent.data) &&
              intent.data.some((d) => d.$?.['android:scheme'] === 'tel')
          )
        : false
    );

    if (!hasTelQuery) {
      manifest.queries.push({
        intent: [
          {
            action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
            data: [{ $: { 'android:scheme': 'tel' } }],
          },
        ],
      });
    }

    return cfg;
  });
};
