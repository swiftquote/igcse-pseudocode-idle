import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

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

// Only initialize Firebase in a browser runtime so `npm run test:engine` (Node) stays 100% offline/fast
if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app, FIRESTORE_DATABASE_ID);
  } catch (err) {
    console.warn('[Firebase] Initialization skipped; falling back to localStorage:', err);
    app = null;
    db = null;
  }
}

export { app, db };
export const isFirestoreEnabled = () => Boolean(db);
