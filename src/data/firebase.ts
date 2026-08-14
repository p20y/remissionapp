import Constants from 'expo-constants';
import { type FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth';
import { type Firestore, connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { type FirebaseStorage, connectStorageEmulator, getStorage } from 'firebase/storage';
import { Platform } from 'react-native';

interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

const firebaseConfig = Constants.expoConfig?.extra?.firebase as FirebaseWebConfig | undefined;

if (!firebaseConfig) {
  throw new Error(
    'Firebase config is missing from app config `extra.firebase`. This should be set by ' +
      'app.config.ts (see .env.example) — if you see this, app.config.ts was not loaded, ' +
      'or extra.firebase was removed.'
  );
}

// Guards a fast-refresh / re-import from re-initializing the app, which
// Firebase throws on.
export const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

// NOTE: this is intentionally plain `getAuth`. React Native persistence
// (AsyncStorage-backed, so an anonymous session survives app restarts) is
// wired up in ST-004 alongside the Welcome screen that actually needs it —
// until then, auth state resets on every reload, which is expected here.
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export const storage: FirebaseStorage = getStorage(app);

// The Android emulator can't reach the host machine via `localhost` — it
// needs the special alias below. iOS simulator and web both use localhost.
const EMULATOR_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

let emulatorsConnected = false;

function connectEmulators(): void {
  if (emulatorsConnected) return;
  emulatorsConnected = true;

  try {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, EMULATOR_HOST, 8080);
    connectStorageEmulator(storage, EMULATOR_HOST, 9199);
  } catch (error) {
    // A second call to connect*Emulator on an already-connected instance
    // throws — this can happen on Fast Refresh of this specific file. Log
    // and move on rather than crashing the app.
    console.warn('[firebase] emulator connection skipped (already connected?):', error);
  }
}

if (__DEV__) {
  connectEmulators();
  console.log(`[firebase] dev mode — using local emulators at ${EMULATOR_HOST}`);
} else {
  console.log(`[firebase] production mode — project "${firebaseConfig.projectId}"`);
}
