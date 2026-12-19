// src/services/firebase.js - Firebase SDK Initialization
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCrvlvcrHw1vq1zrY_oNPHNAvGQIZkhy7E",
  authDomain: "thevillaspa-14b57.firebaseapp.com",
  projectId: "thevillaspa-14b57",
  storageBucket: "thevillaspa-14b57.firebasestorage.app",
  messagingSenderId: "266753549058",
  appId: "1:266753549058:web:8e3034294b8515f2f5581b",
  measurementId: "G-M974GYF35G"
};

let app;
let analytics;
let db;
let auth;

try {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);
  
  // Initialize Firestore (pointing to the custom 'unity' database)
  db = getFirestore(app, "unity");
  
  // Initialize Auth
  auth = getAuth(app);
  
  // Analytics can only run in supported browser environments
  if (typeof window !== "undefined") {
    analytics = getAnalytics(app);
  }
} catch (error) {
  console.error("Firebase failed to initialize:", error);
}

export { app, analytics, db, auth };
