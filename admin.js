import { app, auth } from "./firebase.js";

import {
    getFunctions,
    httpsCallable
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const functions = getFunctions(app, "asia-south1");
const updateStatus = httpsCallable(functions, "updateBookingStatus");

const list = document.getElementById("adminBookingList");

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        location.href = "login.html";
        return;
    }

    list.textContent = "Admin backend connection pending.";
});

window.updateCloudBooking = async function (bookingId, status) {
    try {
        await updateStatus({ bookingId, status });
        alert("Booking status updated!");
        location.reload();
    } catch (error) {
        alert("Update failed: " + error.message);
    }
};