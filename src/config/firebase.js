import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, signOut } from 'firebase/auth';

export const FIRESTORE_DATABASE_ID = 'ai-studio-58581619-1dba-4172-8c5a-59bd156a4a7b';

export const firebaseConfig = {
  projectId: 'ai-studio-applet-webapp-62b5a',
  appId: '1:420670070535:web:8153546a596214092d6fa2',
  storageBucket: 'ai-studio-applet-webapp-62b5a.firebasestorage.app',
  apiKey: 'AIzaSyDDnAT4t4p6TrvkdLOVsoG0qO6dWAsHkZQ',
  authDomain: 'ai-studio-applet-webapp-62b5a.firebaseapp.com',
  messagingSenderId: '420670070535',
};

let app = null;
let db = null;
let auth = null;

// Only initialize Firebase in a browser runtime so `npm run test:engine` (Node) stays 100% offline/fast
if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app, FIRESTORE_DATABASE_ID);
    auth = getAuth(app);
  } catch (err) {
    console.warn('[Firebase] Initialization skipped; falling back to localStorage:', err);
    app = null;
    db = null;
    auth = null;
  }
}

/**
 * Signs in anonymously ONLY for verified Teacher sessions so Firestore Security Rules
 * can permit `delete` exclusively when `request.auth != null`.
 */
export async function ensureTeacherFirebaseAuth() {
  if (!auth) return null;
  try {
    if (auth.currentUser) return auth.currentUser;
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err) {
    console.warn('[Firebase] Anonymous teacher auth failed:', err?.message || err);
    return null;
  }
}

/**
 * Signs out any Firebase Auth session (called on teacher logout or student login).
 */
export async function signOutFirebaseAuth() {
  if (!auth || !auth.currentUser) return;
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('[Firebase] Sign-out warning:', err?.message || err);
  }
}

export { app, db, auth };
export const isFirestoreEnabled = () => Boolean(db);
