
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "animal-fortune-71fcp",
  "appId": "1:228081384099:web:dcf2ddc3fa3d3573a25d16",
  "storageBucket": "animal-fortune-71fcp.firebasestorage.app",
  "apiKey": "AIzaSyBNkjrNH7A27l21UiYjZUxSY4vVFI2C3tw",
  "authDomain": "animal-fortune-71fcp.firebaseapp.com",
  "messagingSenderId": "228081384099"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);
