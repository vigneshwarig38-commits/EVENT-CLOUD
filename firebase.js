
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCsqaB4eeHsOFzAzAJmy1lPOE7-e4c6jzM",
  authDomain: "event-cloud-6245a.firebaseapp.com",
  projectId: "event-cloud-6245a",
  storageBucket: "event-cloud-6245a.firebasestorage.app",
  messagingSenderId: "674059714276",
  appId: "1:674059714276:web:adbad1e9ceff967246f6f1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
const auth = getAuth(app);

// Initialize Firestore Database
const db = getFirestore(app);

console.log("EVENT CLOUD Firebase Connected Successfully!");

export { app, auth, db };
