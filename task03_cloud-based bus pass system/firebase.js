import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Paste your Firebase config values here
const firebaseConfig = {
    apiKey: "AIzaSyBUedeaQXH-4fj6wB7uFO_2dx7PREYtSpw",
    authDomain: "cloudbus-systm.firebaseapp.com",
    projectId: "cloudbus-system",
    storageBucket: "cloudbus-system.firebasestorage.app",
    messagingSenderId: "735660732291",
    appId: "1:735660732291:web:72ca5655c6b81ed9f810b6"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Database
export const db = getFirestore(app);

console.log("Firebase Connected Successfully!");