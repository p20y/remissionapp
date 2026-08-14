import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { type FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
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

/**
 * `getReactNativePersistence` lives on the React Native Auth bundle. The
 * default TypeScript types for `firebase/auth` are the web entry and omit it,
 * so we read it off the runtime module rather than remapping Metro/tsconfig
 * (which would break the web types or the RN bundle resolution).
 */
type AuthRnExports = typeof firebaseAuth & {
  getReactNativePersistence: (storage: typeof AsyncStorage) => firebaseAuth.Persistence;
};

function createAuth(firebaseApp: FirebaseApp): firebaseAuth.Auth {
  try {
    const rnAuth = firebaseAuth as AuthRnExports;
    if (typeof rnAuth.getReactNativePersistence !== 'function') {
      return firebaseAuth.getAuth(firebaseApp);
    }
    return rnAuth.initializeAuth(firebaseApp, {
      persistence: rnAuth.getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Fast Refresh re-imports this module; Auth may already be initialized.
    return firebaseAuth.getAuth(firebaseApp);
  }
}

export const auth: firebaseAuth.Auth = createAuth(app);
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
    firebaseAuth.connectAuthEmulator(auth, `http://${EMULATOR_HOST}:9099`, { disableWarnings: true });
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
