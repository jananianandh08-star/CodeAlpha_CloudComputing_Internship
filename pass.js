const details = JSON.parse(
    sessionStorage.getItem("busPassDetails") || "{}"
);

const fares = {
    Ordinary: 20,
    Express: 40,
    AC: 60
};

document.getElementById("passName").textContent =
    details.name || "Passenger Name";

document.getElementById("passFrom").textContent =
    details.from || "Starting Point";

document.getElementById("passTo").textContent =
    details.to || "Destination";

document.getElementById("passDate").textContent =
    details.date || "Travel Date";

document.getElementById("passBus").textContent =
    details.bus || "Bus Type";

document.getElementById("passFare").textContent =
    details.fare || 0;

document.getElementById("passId").textContent =
    details.passId || "DEMO-" + Date.now();
    const qrContainer = document.getElementById("qrcode");

if (qrContainer && details.passId) {
    qrContainer.innerHTML = "";

    new QRCode(qrContainer, {
        text: details.passId,
        width: 150,
        height: 150
    });
}

document.getElementById("passStatus").textContent =
    "Pending";