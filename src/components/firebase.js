// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";
import {getFirestore} from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDJQOq5g6h4cN_LrtF8oVXEh90E6pNFp34",
  authDomain: "notify-cghs-fb.firebaseapp.com",
  projectId: "notify-cghs-fb",
  storageBucket: "notify-cghs-fb.firebasestorage.app",
  messagingSenderId: "877109739200",
  appId: "1:877109739200:web:94847b3e962cbde4cff725",
  measurementId: "G-L03CTK4H66"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth=getAuth();
export const db=getFirestore(app);
export default app;