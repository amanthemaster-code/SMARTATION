import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import { getDatabase, type Database } from "firebase/database";

export type FirebaseParts = {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Database | null;
  isConfigured: boolean;
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredKeys = [
  "apiKey",
  "authDomain",
  "databaseURL",
  "projectId",
  "appId",
] as const;

function hasAllConfig(cfg: Record<string, unknown>) {
  return requiredKeys.every((k) => typeof cfg[k] === "string" && !!cfg[k]);
}

export const googleProvider = new GoogleAuthProvider();

export function getFirebase(): FirebaseParts {
  console.log("Firebase Config:", firebaseConfig);
  console.log("Environment variables:", {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  });
  console.log("Required keys check:", requiredKeys.map(key => ({
    key,
    value: firebaseConfig[key],
    type: typeof firebaseConfig[key],
    isValid: typeof firebaseConfig[key] === "string" && !!firebaseConfig[key]
  })));
  const isConfigured = hasAllConfig(firebaseConfig);
  console.log("Is configured:", isConfigured);
  if (!isConfigured) {
    return { app: null, auth: null, db: null, isConfigured };
  }
  const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getDatabase(app);
  return { app, auth, db, isConfigured };
}
