import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";

const firebaseConfig = {
  apiKey: "AIzaSyDrW-3MBY4g5oIvz0sCjIsBlv7QTeuh4BI",
  authDomain: "portfolio-fotograficzne.firebaseapp.com",
  projectId: "portfolio-fotograficzne",
  storageBucket: "portfolio-fotograficzne.firebasestorage.app",
  messagingSenderId: "832090124438",
  appId: "1:832090124438:web:da3d26b91a92c46184d2b7",
  measurementId: "G-C35XHCFG9Q",
};

// Firebase
const app = initializeApp(firebaseConfig);

// App Check: proves requests to the forms' functions come from this site.
// Needs the reCAPTCHA Enterprise site key from the Firebase console
// (App Check > Apps). Without it the site still works; the functions only
// log the missing token until APP_CHECK_ENFORCE is turned on.
const appCheckKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_KEY;
if (appCheckKey) {
  // Local dev: prints a debug token in the console; register it in
  // App Check > Manage debug tokens so localhost passes too.
  if (import.meta.env.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(appCheckKey),
    isTokenAutoRefreshEnabled: true,
  });
}

// Serwisy
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app);

export { auth, db, storage, functions };
