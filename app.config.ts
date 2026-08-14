import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Dynamic config layered on top of app.json. app.json still owns the static
 * fields (name, slug, icon, splash, ios/android/web blocks); this file's job
 * is to inject environment-specific values into `extra` — currently just the
 * Firebase web config, read by src/data/firebase.ts via `expo-constants`.
 *
 * Firebase's web config is not a secret (see ARCHITECTURE.md §1), so it's
 * fine for these values to end up in the built app manifest. The Claude API
 * key is the one real secret in this project, and it lives in Firebase
 * Secret Manager for Cloud Functions — it is never read here.
 *
 * Values come from a local .env file (see .env.example). Expo's CLI loads
 * .env automatically for both this config file and the JS bundle, so no
 * extra dotenv package is needed. When a var is unset, we fall back to
 * Firebase's "demo-" project convention, which the Local Emulator Suite
 * accepts with zero real credentials — so a fresh checkout with no .env
 * can still run against the emulators out of the box.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  // `config` is typed as `Partial<ExpoConfig>` (it's parsed from app.json,
  // which TS can't statically prove is complete), but ExpoConfig requires
  // `name`/`slug`. app.json always sets both — these fallbacks just satisfy
  // the type checker without duplicating the rest of app.json's fields here.
  name: config.name ?? 'Remission',
  slug: config.slug ?? 'remissionapp',
  extra: {
    ...config.extra,
    firebase: {
      apiKey: process.env.FIREBASE_API_KEY ?? 'demo-api-key',
      authDomain: process.env.FIREBASE_AUTH_DOMAIN ?? 'demo-remission.firebaseapp.com',
      projectId: process.env.FIREBASE_PROJECT_ID ?? 'demo-remission',
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? 'demo-remission.appspot.com',
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID ?? '000000000000',
      appId: process.env.FIREBASE_APP_ID ?? '1:000000000000:web:0000000000000000000000',
    },
  },
});
