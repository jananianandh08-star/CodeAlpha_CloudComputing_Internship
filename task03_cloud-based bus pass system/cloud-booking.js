import { app, auth } from "./firebase.js";

import {
    getFunctions,
    httpsCallable
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const functions = getFunctions(app, "asia-south1");
const createBooking = httpsCallable(functions, "createBooking");

const form = document.getElementById("bookingForm");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const user = auth.currentUser;

    if (!user) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    const passengerName =
        document.getElementById("passengerName").value.trim();

    const from =
        document.getElementById("from").value.trim();

    const to =
        document.getElementById("to").value.trim();

    const travelDate =
        document.getElementById("travelDate").value;

    const busType =
        document.getElementById("busType").value;

    try {
        const result = await createBooking({
            passengerName,
            from,
            to,
            travelDate,
            busType
        });

        const booking = result.data;

        sessionStorage.setItem("busPassDetails", JSON.stringify({
            name: passengerName,
            from,
            to,
            date: travelDate,
            bus: busType,
            passId: booking.passId,
            fare: booking.fare,
            status: booking.status,
            bookingId: booking.bookingId
        }));

        alert("Booking created successfully!");

        window.location.href = "pass.html";

    } catch (error) {
        console.error(error);
        alert("Booking failed: " + error.message);
    }
});