let totalScans = 0;
let threats = 0;
let safeRequests = 0;

const suspiciousPatterns = [
    /'\s*or\s*'?\d*'?\s*=\s*'?\d*/i,
    /\bunion\s+select\b/i,
    /\bdrop\s+table\b/i,
    /\binsert\s+into\b/i,
    /\bdelete\s+from\b/i,
    /--/,
    /;\s*drop\b/i
];

function isSuspicious(value) {
    return suspiciousPatterns.some(pattern => pattern.test(value));
}

function scanInput() {
    const input = document.getElementById("userInput").value.trim();
    const result = document.getElementById("scanResult");

    if (!input) {
        result.textContent = "Please enter an input to scan.";
        return;
    }

    totalScans++;

    if (isSuspicious(input)) {
        threats++;
        result.textContent = "⚠ Suspicious SQL pattern detected! Input blocked in this demo.";
        result.style.color = "#ff7070";
        addLog(input, "Threat Detected");
    } else {
        safeRequests++;
        result.textContent = "✓ No known suspicious SQL pattern detected in this demo.";
        result.style.color = "#42e6b5";
        addLog(input, "No Pattern Found");
    }

    updateDashboard();
}

function updateDashboard() {
    document.getElementById("totalScans").textContent = totalScans;
    document.getElementById("threats").textContent = threats;
    document.getElementById("safeRequests").textContent = safeRequests;
}

function setExample(value) {
    document.getElementById("userInput").value = value;
    scanInput();
}

function addLog(input, status) {
    const body = document.getElementById("logBody");

    if (body.children.length === 1 &&
        body.innerText.includes("No activity yet")) {
        body.innerHTML = "";
    }

    const row = document.createElement("tr");

    const time = new Date().toLocaleTimeString();

    [time, input, status].forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    body.prepend(row);
}

function loginDemo() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const result = document.getElementById("loginResult");

    if (!username || !password) {
        result.textContent = "Please fill in all fields.";
        result.style.color = "#ff7070";
        return;
    }

    if (isSuspicious(username) || isSuspicious(password)) {
        result.textContent = "⚠ Suspicious input detected. Demo login blocked.";
        result.style.color = "#ff7070";
        return;
    }

    result.textContent = "✓ Input validation passed. Demo only – no real authentication.";
    result.style.color = "#42e6b5";
}