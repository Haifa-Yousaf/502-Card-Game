import { getApp, getApps, initializeApp } from 'firebase/app';
import { Firestore, getFirestore, initializeFirestore } from 'firebase/firestore';

/**
 * Firebase configuration is read from EXPO_PUBLIC_FIREBASE_* variables (see .env.example).
 * Expo only inlines variables that are referenced literally, so each one is spelled out here.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);

export class FirebaseNotConfiguredError extends Error {
  constructor() {
    super('Firebase is not configured. Copy .env.example to .env and fill in your Firebase project values.');
    this.name = 'FirebaseNotConfiguredError';
  }
}

let db: Firestore | null = null;

/** Lazily creates the Firestore instance (so the app still opens when Firebase isn't configured yet). */
export function getDb(): Firestore {
  if (!isFirebaseConfigured) throw new FirebaseNotConfiguredError();
  if (!db) {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    try {
      // Long-polling auto-detection makes Firestore reliable on React Native networks.
      db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    } catch {
      db = getFirestore(app); // already initialised (e.g. fast refresh)
    }
  }
  return db;
}
