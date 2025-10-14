// Importar las funciones necesarias del SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// Configuración de tu proyecto (la que Firebase te dio)
const firebaseConfig = {
  apiKey: "AIzaSyD2U6YQXR-t6K-KhW_sy_reVg-91w3aVn8",
  authDomain: "micalendario-69426.firebaseapp.com",
  projectId: "micalendario-69426",
  storageBucket: "micalendario-69426.firebasestorage.app",
  messagingSenderId: "59480882769",
  appId: "1:59480882769:web:677c7de6056262ad7ec270"
};

// Inicializar Firebase
export const app = initializeApp(firebaseConfig);

// Inicializar Firestore (la base de datos)
export const db = getFirestore(app);
