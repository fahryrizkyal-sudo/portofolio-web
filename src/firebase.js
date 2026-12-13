// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCkf0vZ6Lbkrtn9d-xLgvK7xIaA1XoU_Do",
  authDomain: "fahry-portofolio.firebaseapp.com",
  projectId: "fahry-portofolio",
  storageBucket: "fahry-portofolio.firebasestorage.app",
  messagingSenderId: "208838729617",
  appId: "1:208838729617:web:9f5d61e7f47e543b504430"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);