import { app, auth } from "./firebase.js";

import {
    getFunctions,
    httpsCallable
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const functions = getFunctions(app, "asia-south1");

const listBookings = httpsCallable(functions, "listBookings");
const updateStatus = httpsCallable(functions, "updateBookingStatus");

const list = document.getElementById("adminBookingList");

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        location.href = "login.html";
        return;
    }

    try {
        list.textContent = "Loading bookings...";

        const result = await listBookings();
        const bookings = result.data;

        list.innerHTML = "";

        if (!bookings.length) {
            list.textContent = "No bookings available.";
            return;
        }

        bookings.forEach((booking) => {
            const card = document.createElement("div");
            card.className = "history-card";

            card.innerHTML = `
                <h3>${booking.passengerName || "Passenger"}</h3>
                <p>From: ${booking.from}</p>
                <p>To: ${booking.to}</p>
                <p>Date: ${booking.travelDate}</p>
                <p>Bus: ${booking.busType}</p>
                <p>Fare: ₹${booking.fare}</p>
                <p>Status: ${booking.status}</p>
            `;

            ["Approved", "Rejected"].forEach((status) => {
                const button = document.createElement("button");
                button.textContent = status;

                button.onclick = async () => {
                    try {
                        await updateStatus({
                            bookingId: booking.bookingId,
                            status
                        });
                        alert("Status updated!");
                        location.reload();
                    } catch (error) {
                        alert(error.message);
                    }
                };

                card.appendChild(button);
            });

            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.textContent = "Error: " + error.message;
    }
});