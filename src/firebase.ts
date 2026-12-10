import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC6Bl4Yje9ZKuvfobBmRya7ahSDUpkAIfY",
  authDomain: "sharpinven.firebaseapp.com",
  projectId: "sharpinven",
  storageBucket: "sharpinven.firebasestorage.app",
  messagingSenderId: "126473892107",
  appId: "1:126473892107:web:58c6b5b738c614c8fb720e",
  measurementId: "G-GKZQKSS4BY",
};

const app = initializeApp(firebaseConfig);

// ---------------------------------------------------------------------------
// Firestore WITH the offline cache turned on
//
// persistentLocalCache keeps a copy of the data you read in the browser's
// IndexedDB. That means:
//   - the page can show your dog right away on start-up (from the cache),
//     and then update it when the fresh data arrives from the server
//   - the app does not fall apart when the connection drops
// persistentMultipleTabManager lets several browser tabs share one cache.
//
// IMPORTANT: this REPLACES getFirestore(app). Use only one of the two.
// ---------------------------------------------------------------------------
function createDb() {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    // During development, Vite can reload this file while Firestore already exists.
    // Firestore does not allow being initialized twice, so we reuse the first one.
    return getFirestore(app);
  }
}

export const db = createDb();
export const auth = getAuth(app);

// Analytics only works in browsers that support it (ad blockers can break it),
// so check first and never let it crash the app.
isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {});