const bookingForm = document.getElementById("bookingForm");

bookingForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const details = {
        passID:"DEMO-"+ Date.now(),
        name: document.getElementById("passengerName").value,
        from: document.getElementById("from").value,
        to: document.getElementById("to").value,
        date: document.getElementById("travelDate").value,
        bus: document.getElementById("busType").value
    };
    let bookings = JSON.parse(
    localStorage.getItem("busBookings") || "[]"
);

bookings.push({
    ...details,
    bookingDate: new Date().toLocaleDateString(),
    status:"Pending"
});

localStorage.setItem(
    "busBookings",
    JSON.stringify(bookings)
);

    sessionStorage.setItem(
        "busPassDetails",
        JSON.stringify(details)
    );

    window.location.href = "pass.html";
});