// Firebase backend module (shared initialization)
//
// What to do:
// 1) Create a Firebase project
// 2) Enable Firestore Database
// 3) Enable Firebase Storage
// 4) Create a Web app and copy the Firebase config
// 5) Paste config values here.
//
// Note:
// - This project uses Firebase v9+ modular SDK.
// - Since this is a client-side demo, credentials/config are public, but
//   you MUST secure Firestore/Storage with proper Firebase Security Rules.

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

// -------------------- Firebase config --------------------
// Replace these values with your project's Firebase config.
const firebaseConfig = {
  apiKey: "AIzaSyBvQVIktNHlzMp8_7yT_RKHfUTF6Gmp7p8",
  authDomain: "admission-form-32909.firebaseapp.com",
  projectId: "admission-form-32909",
  storageBucket: "https://admission-form-32909-default-rtdb.firebaseio.com/",
  messagingSenderId: "632886445141",
  appId: "1:632886445141:web:f0125aba1f49481eff80dc",
  measurementId: "G-MWXP86KH23"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);

