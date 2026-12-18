import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const bookingList = document.getElementById("bookingList");

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    bookingList.textContent = "Loading bookings...";

    try {
        const bookingQuery = query(
            collection(db, "bookings"),
            where("userId", "==", user.uid)
        );

        const snapshot = await getDocs(bookingQuery);

        bookingList.innerHTML = "";

        if (snapshot.empty) {
            bookingList.textContent =
                "No bookings available yet.";
            return;
        }

        snapshot.forEach((docSnap) => {
            const booking = docSnap.data();

            const card = document.createElement("div");
            card.className = "history-card";

            const fields = [
                ["Passenger", booking.passengerName],
                ["From", booking.from],
                ["To", booking.to],
                ["Travel Date", booking.travelDate],
                ["Bus Type", booking.busType],
                ["Fare", "₹" + booking.fare],
                ["Pass ID", booking.passId],
                ["Status", booking.status]
            ];

            fields.forEach(([label, value]) => {
                const p = document.createElement("p");
                p.textContent = label + ": " + (value ?? "-");
                card.appendChild(p);
            });

            bookingList.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        bookingList.textContent =
            "Unable to load bookings: " + error.message;
    }
});