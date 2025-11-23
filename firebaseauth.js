// firebaseauth.js
// Lógica Firebase: registro + login + guardar datos en Firestore

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';
import {
  getFirestore,
  setDoc,
  addDoc,
  doc,
  collection,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

// Configuración de tu proyecto Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyCfjDnVuVPVUZncKtWeInpREHWYGnyFCis',
  authDomain: 'tarea2-d64a3.firebaseapp.com',
  projectId: 'tarea2-d64a3',
  storageBucket: 'tarea2-d64a3.firebasestorage.app',
  messagingSenderId: '1013682324302',
  appId: '1:1013682324302:web:2180f51aec5462cccbd41f',
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Mostrar mensajes en los <div> correspondientes
function showMessage(message, divId) {
  const messageDiv = document.getElementById(divId);
  if (!messageDiv) return;

  messageDiv.style.display = 'block';
  messageDiv.innerHTML = message;
  messageDiv.style.opacity = 1;

  setTimeout(() => {
    messageDiv.style.opacity = 0;
  }, 5000);
}

window.addEventListener('DOMContentLoaded', () => {
  const signUpBtn = document.getElementById('submitSignUp');
  const signInBtn = document.getElementById('submitSignIn');

  // ---------- REGISTRO ----------
  if (signUpBtn) {
    signUpBtn.addEventListener('click', (event) => {
      event.preventDefault();

      const firstName = document.getElementById('firstName').value.trim();
      const lastName = document.getElementById('lastName').value.trim();
      const address = document.getElementById('address').value.trim();
      const birthYear = document.getElementById('birthYear').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value;
      const password2 = document.getElementById('regPassword2').value;
      const lopdCheck = document.getElementById('lopdCheck').checked;

      // Validar email con expresión regular (enunciado)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showMessage('Formato de correo no válido.', 'signUpMessage');
        return;
      }

      // Validar contraseñas iguales
      if (password !== password2) {
        showMessage('Las contraseñas no coinciden.', 'signUpMessage');
        return;
      }

      // LOPD
      if (!lopdCheck) {
        showMessage('Debes aceptar el aviso legal (LOPD).', 'signUpMessage');
        return;
      }

      // Crear usuario en Auth
      createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          const user = userCredential.user;

          // Datos que se guardan en "users"
          const userData = {
            email: email,
            firstName: firstName,
            lastName: lastName,
            address: address,
            birthYear: birthYear,
            createdAt: serverTimestamp(),
          };

          const userDocRef = doc(db, 'users', user.uid);
          return setDoc(userDocRef, userData);
        })
        .then(() => {
          showMessage('Cuenta creada correctamente.', 'signUpMessage');
          // Aquí podrías redirigir si quieres:
          // window.location.href = 'login.html';
        })
        .catch((error) => {
          const errorCode = error.code;

          if (errorCode === 'auth/email-already-in-use') {
            showMessage('El correo ya está registrado.', 'signUpMessage');
          } else if (errorCode === 'auth/weak-password') {
            showMessage('La contraseña es demasiado débil.', 'signUpMessage');
          } else {
            showMessage('No se ha podido crear el usuario.', 'signUpMessage');
            console.error(error);
          }
        });
    });
  }

  // ---------- LOGIN ----------
  if (signInBtn) {
    signInBtn.addEventListener('click', (event) => {
      event.preventDefault();

      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;

      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          const user = userCredential.user;

          // Guardar fecha y hora de acceso (enunciado)
          const loginsCol = collection(db, 'logins');
          return addDoc(loginsCol, {
            uid: user.uid,
            email: user.email,
            loginAt: serverTimestamp(),
          });
        })
        .then(() => {
          showMessage('Has iniciado sesión correctamente.', 'signInMessage');
          // Podrías redirigir a la web principal:
          // window.location.href = 'index.html';
        })
        .catch((error) => {
          const errorCode = error.code;

          if (errorCode === 'auth/user-not-found') {
            showMessage('Usuario no encontrado.', 'signInMessage');
          } else if (errorCode === 'auth/wrong-password') {
            showMessage('Contraseña incorrecta.', 'signInMessage');
          } else {
            showMessage('No se ha podido iniciar sesión.', 'signInMessage');
            console.error(error);
          }
        });
    });
  }
});
