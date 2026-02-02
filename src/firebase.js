import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

//Firebase Console -> Project Settings
const firebaseConfig = {

  apiKey: "AIzaSyAojUZrWHkZMyiiMUjujmVGs4vQ3IzOwbI",

  authDomain: "cosplay-event-system.firebaseapp.com",

  projectId: "cosplay-event-system",

  storageBucket: "cosplay-event-system.firebasestorage.app",

  messagingSenderId: "302242740049",

  appId: "1:302242740049:web:482d1e46c47de897c10570",

  measurementId: "G-RFC4CSNTV9"

};


// Initialize Firebase

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);