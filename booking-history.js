const historyContainer =
    document.getElementById("demoBookingList");

const bookings = JSON.parse(
    localStorage.getItem("busBookings") || "[]"
);

if (bookings.length === 0) {
    historyContainer.textContent =
        "No booking history available.";
} else {
    bookings.forEach((booking, index) => {
        const card = document.createElement("div");
        card.className = "history-card";

        const heading = document.createElement("h3");
        heading.textContent = "Booking " + (index + 1);

        const fields = [
            ["Passenger", booking.name],
            ["From", booking.from],
            ["To", booking.to],
            ["Travel Date", booking.date],
            ["Bus Type", booking.bus],
            ["Pass ID", booking.passId],
            ["Booking Date", booking.bookingDate],
            ["Status", booking.status || "Pending"]
        ];

        card.appendChild(heading);

        fields.forEach(([label, value]) => {
            const p = document.createElement("p");
            p.textContent = label + ": " + (value || "-");
            card.appendChild(p);
        });

        historyContainer.appendChild(card);
    });
}