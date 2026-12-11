import { getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

function cleanEnvValue(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function readFirebaseConfig() {
  return {
    apiKey: cleanEnvValue(import.meta.env?.VITE_FIREBASE_API_KEY),
    authDomain: cleanEnvValue(import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN),
    projectId: cleanEnvValue(import.meta.env?.VITE_FIREBASE_PROJECT_ID),
    storageBucket: cleanEnvValue(import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: cleanEnvValue(import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID),
    appId: cleanEnvValue(import.meta.env?.VITE_FIREBASE_APP_ID),
  };
}

/**
 * Return true only when required Firebase Web App credentials are non-empty.
 */
export function isFirebaseConfigured() {
  const config = readFirebaseConfig();
  return Boolean(config.apiKey && config.projectId && config.appId);
}

/**
 * Default Firestore notebook ID from env, falling back to 'default'.
 */
export function getDefaultBookId() {
  return (import.meta.env?.VITE_FIREBASE_BOOK_ID || 'default').trim() || 'default';
}

/**
 * Lazily initialize or reuse the Firebase App instance when configured.
 */
export function getFirebaseApp() {
  if (!isFirebaseConfigured()) return null;
  try {
    const existing = getApps();
    if (existing.length > 0) {
      return existing[0];
    }
    return initializeApp(readFirebaseConfig());
  } catch (e) {
    return null;
  }
}

/**
 * Lazily obtain Firestore instance when Firebase is configured, else null.
 */
export function getFirestoreDb() {
  const app = getFirebaseApp();
  if (!app) return null;
  try {
    return getFirestore(app);
  } catch (e) {
    return null;
  }
}

/**
 * Lazily obtain Firebase Storage instance when Firebase is configured, else null.
 */
export function getFirebaseStorage() {
  const app = getFirebaseApp();
  if (!app) return null;
  try {
    return getStorage(app);
  } catch (e) {
    return null;
  }
}
