import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD-XER7CyCafjS3irw1IC1MK4RKHgtgPIs",
  authDomain: "decordream-da407.firebaseapp.com",
  projectId: "decordream-da407",
  storageBucket: "decordream-da407.firebasestorage.app",
  messagingSenderId: "434164006102",
  appId: "1:434164006102:web:a869cd774231ced5a59d77"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
