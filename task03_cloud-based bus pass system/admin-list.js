import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const list = document.getElementById("adminBookingList");

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        location.href = "login.html";
        return;
    }

    try {
        const adminSnap = await getDocs(
            query(collection(db, "admins"))
        );

        const isAdmin = adminSnap.docs.some(
            item => item.id === user.uid &&
            item.data().role === "admin"
        );

        if (!isAdmin) {
            list.textContent = "Admin access denied.";
            return;
        }

        const bookingQuery = query(
            collection(db, "bookings"),
            orderBy("createdAt", "desc")
        );

        const snapshot = await getDocs(bookingQuery);

        list.innerHTML = "";

        if (snapshot.empty) {
            list.textContent = "No bookings available.";
            return;
        }

        snapshot.forEach((item) => {
            const booking = item.data();
            const card = document.createElement("div");
            card.className = "history-card";

            const title = document.createElement("h3");
            title.textContent = booking.passengerName || "Passenger";
            card.appendChild(title);

            [
                ["From", booking.from],
                ["To", booking.to],
                ["Date", booking.travelDate],
                ["Bus", booking.busType],
                ["Fare", "₹" + booking.fare],
                ["Status", booking.status]
            ].forEach(([label, value]) => {
                const p = document.createElement("p");
                p.textContent = label + ": " + (value ?? "-");
                card.appendChild(p);
            });

            const approve = document.createElement("button");
            approve.textContent = "Approve";
            approve.disabled = booking.status === "Approved";
            approve.onclick = () =>
                window.updateCloudBooking(item.id, "Approved");

            const reject = document.createElement("button");
            reject.textContent = "Reject";
            reject.disabled = booking.status === "Rejected";
            reject.onclick = () =>
                window.updateCloudBooking(item.id, "Rejected");

            card.append(approve, reject);
            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        list.textContent = "Error: " + error.message;
    }
});