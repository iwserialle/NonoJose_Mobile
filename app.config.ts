/// <reference types="node" />
import type { ExpoConfig } from 'expo/config';

// APP_VARIANT is set per build profile in eas.json. Each variant installs as a
// separate app with its own bundle ID and name, so the Test app sits next to
// the real one on the same phone. Switching environments never means editing code.
type Variant = 'development' | 'test' | 'production';

const variant = (process.env.APP_VARIANT ?? 'development') as Variant;

// App IDs are named for Nono José (not Serialle) so the app can be transferred
// to their own Apple and Google accounts later without changing its identity.
const variants: Record<Variant, { name: string; id: string }> = {
  development: { name: 'Nono José Dev', id: 'com.nonojose.wholesale.dev' },
  test: { name: 'Nono José Test', id: 'com.nonojose.wholesale.test' },
  production: { name: 'Nono José', id: 'com.nonojose.wholesale' },
};

const { name, id } = variants[variant];

// The Expo project ID (not a secret). Paste it here once the Expo project exists
// (README, "First-time setup"): EAS reads this file on its own build servers too,
// where environment variables from GitHub or PowerShell don't reach. Until then an
// EAS_PROJECT_ID environment variable can supply it, and without either the app
// runs without over-the-air updates.
const PROJECT_ID = 'e6f4a1a8-3b35-4525-a502-ed806e91b829';
const EAS_PROJECT_ID = process.env.EAS_PROJECT_ID || PROJECT_ID;

const config: ExpoConfig = {
  name,
  slug: 'nono-jose',
  owner: 'nono-jose',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'nonojose',
  // Dark is the default look; the Account screen lets people switch to Light.
  userInterfaceStyle: 'automatic',
  backgroundColor: '#090909',
  runtimeVersion: { policy: 'fingerprint' },
  // The app reads `variant` to hide test-only things (like the test logins) in production.
  extra: { variant, ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}) },
  ...(EAS_PROJECT_ID ? { updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` } } : {}),
  ios: {
    bundleIdentifier: id,
    supportsTablet: true,
    // Only standard HTTPS, which is exempt, so TestFlight skips the export compliance question.
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: id,
    adaptiveIcon: { backgroundColor: '#090909', foregroundImage: './assets/images/icon.png' },
  },
  web: {
    output: 'single',
    favicon: './assets/images/favicon.png',
    name: 'Nono José Wholesale',
    themeColor: '#090909',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        backgroundColor: '#090909',
      },
    ],
    'expo-font',
    [
      'expo-image-picker',
      {
        cameraPermission:
          "Nono José uses the camera so your rep can photograph a store's seller's permit and the owner's driver's license.",
        photosPermission:
          "Nono José opens your photos so you can choose a picture of a seller's permit or driver's license.",
        microphonePermission: false,
      },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
