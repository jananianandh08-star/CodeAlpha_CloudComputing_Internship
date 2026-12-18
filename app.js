import { auth } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut

} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      const result = await createUserWithEmailAndPassword(
        auth, email, password
      );

      await updateProfile(result.user, {
        displayName: name
      });

      alert("Registration Successful!");
      window.location.href = "login.html";

    } catch (error) {
      alert(error.message);
    }
  });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
      await signInWithEmailAndPassword(auth, email, password);

      alert("Login Successful!");
      window.location.href = "dashboard.html";

    } catch (error) {
      alert(error.message);
    }
  });
}
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            await signOut(auth);
            alert("Logout Successful!");
            window.location.href = "login.html";
        } catch (error) {
            alert(error.message);
        }
    });
}
const isDashboard = window.location.pathname.endsWith("dashboard.html");

if (isDashboard) {
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            window.location.href = "login.html";
        }
    });
}
import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { onAuthStateChanged } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const user = auth.currentUser;

        if (!user) {
            alert("Please login first");
            window.location.href = "login.html";
            return;
        }

        const booking = {
            userId: user.uid,
            passengerName: document.getElementById("passengerName").value,
            from: document.getElementById("from").value,
            to: document.getElementById("to").value,
            travelDate: document.getElementById("travelDate").value,
            busType: document.getElementById("busType").value,
            status: "Pending",
            createdAt: serverTimestamp()
        };

        try {
            await addDoc(collection(db, "bookings"), booking);
            alert("Booking submitted successfully!");
            bookingForm.reset();
        } catch (error) {
            alert("Booking failed: " + error.message);
        }
    });
}
const busTypeSelect = document.getElementById("busType");
const fareInput = document.getElementById("fare");

if (busTypeSelect && fareInput) {
    busTypeSelect.addEventListener("change", () => {

        const fares = {
            Ordinary: 20,
            Express: 40,
            AC: 60
        };

        fareInput.value = fares[busTypeSelect.value]
            ? "₹" + fares[busTypeSelect.value]
            : "Select bus type";
    });
}