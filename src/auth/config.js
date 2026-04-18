import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

export const AUTH_ENABLED = import.meta.env.VITE_AUTH_ENABLED === 'true';

let _auth = null;

if (AUTH_ENABLED) {
  const app = initializeApp({
    apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  });
  _auth = getAuth(app);
}

export { _auth as auth };
