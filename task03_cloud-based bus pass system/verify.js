document.getElementById("verifyBtn")
.addEventListener("click", () => {

    const passId =
        document.getElementById("passInput").value.trim();

    const bookings = JSON.parse(
        localStorage.getItem("busBookings") || "[]"
    );

    const booking = bookings.find(
        item => item.passId === passId
    );

    const result =
        document.getElementById("verifyResult");

    if (!booking) {
        result.textContent = "Pass Not Found";
        return;
    }

    if (booking.status !== "Approved") {
        result.textContent = "Pass Not Approved";
        return;
    }

    result.textContent = "Demo Pass Found - Approved";
});