// ============================================
// FIREBASE INITIALIZATION
// ============================================
// NOTE: Fill in your values from Firebase Console:
// Project Settings → General → Your apps → Web app → Config

import { initializeApp } from 'firebase/app';
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Only initialize if config is present
const isFirebaseConfigured = Object.values(firebaseConfig).every(
  v => v && v !== 'your_api_key_here' && !v.startsWith('your_')
);

// Initialize Firebase app
export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

// Auth instance
export const auth = app ? getAuth(app) : null;

// Firestore instance
export const db = app ? getFirestore(app) : null;

// Set persistence to LOCAL (survives browser restarts)
if (auth) {
  setPersistence(auth, browserLocalPersistence).catch(console.error);
}

export { isFirebaseConfigured };
