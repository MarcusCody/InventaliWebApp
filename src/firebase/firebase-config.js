import { initializeApp } from "firebase/app";
import { getFirestore } from "@firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAwfQ5uhpvazwjnu48408EdCiXo2jz9sjg",
  authDomain: "inventory-management-sys-f1f56.firebaseapp.com",
  projectId: "inventory-management-sys-f1f56",
  storageBucket: "inventory-management-sys-f1f56.appspot.com",
  messagingSenderId: "861079302131",
  appId: "1:861079302131:web:8b8d16b0d662a027cbac86",
  measurementId: "G-ZBPG8T8VHL",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);

export const db = getFirestore(app);
