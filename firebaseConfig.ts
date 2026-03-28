import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAyJaRorGUbxhSwv41rGfo0Qi_Tl1MBgIA",
  authDomain: "ai-diagnosis-23a2f.firebaseapp.com",
  projectId: "ai-diagnosis-23a2f",
  storageBucket: "ai-diagnosis-23a2f.firebasestorage.app",
  messagingSenderId: "736633200875",
  appId: "1:736633200875:web:5e3dc8cbe9388f26179eae",
  measurementId: "G-X3Z4XPBK4T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);