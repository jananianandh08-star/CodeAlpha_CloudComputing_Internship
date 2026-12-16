import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 1. FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyBqLzUY0iqTJl5qF0w4ZgGGv_W3IYGJ79I",
    authDomain: "clouddataguard.firebaseapp.com",
    projectId: "clouddataguard",
    storageBucket: "clouddataguard.firebasestorage.app",
    messagingSenderId: "732812155637",
    appId: "1:732812155637:web:6007501803bc95097e03bc"
};

// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 3. HTML ELEMENTS
const dataForm = document.getElementById("dataForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");

const message = document.getElementById("message");
const recordsList = document.getElementById("recordsList");

const totalRecords = document.getElementById("totalRecords");
const uniqueRecords = document.getElementById("uniqueRecords");
const duplicateRecords = document.getElementById("duplicateRecords");

let currentUser = null;
let duplicateCount = 0;
let unsubscribe = null;

// 4. NORMALIZE DATA
function normalize(value) {
    return value.trim().toLowerCase();
}

function normalizePhone(value) {
    return value.replace(/\D/g, "");
}

// 5. SHOW MESSAGE
function showMessage(text, color = "green") {
    message.textContent = text;
    message.style.color = color;
}

// 6. UPDATE DASHBOARD
function updateDashboard(records) {
    totalRecords.textContent = records.length;
    uniqueRecords.textContent = records.length;
    duplicateRecords.textContent = duplicateCount;
}

// 7. DISPLAY RECORDS
function displayRecords(records) {
    recordsList.replaceChildren();

    if (records.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No records available yet.";
        recordsList.appendChild(empty);
        return;
    }

    records.forEach((record) => {
        const item = document.createElement("div");
        item.className = "record";

        const name = document.createElement("p");
        name.textContent = "Name: " + record.name;

        const email = document.createElement("p");
        email.textContent = "Email: " + record.email;

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + record.phone;

        const button = document.createElement("button");
        button.textContent = "Delete";

        button.addEventListener("click", () => {
            deleteRecord(record.id);
        });

        item.append(name, email, phone, button);
        recordsList.appendChild(item);
    });
}

// 8. LISTEN TO FIREBASE RECORDS
function loadRecords() {
    const recordsRef = collection(
        db, "users", currentUser.uid, "records"
    );

    unsubscribe = onSnapshot(recordsRef, (snapshot) => {
        const records = snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data()
        }));

        updateDashboard(records);
        displayRecords(records);

    }, (error) => {
        console.error(error);
        showMessage("Unable to load records.", "red");
    });
}

// 9. CHECK DUPLICATES
async function checkDuplicate(name, email, phone) {
    const recordsRef = collection(
        db, "users", currentUser.uid, "records"
    );

    const snapshot = await getDocs(recordsRef);

    const existingRecords = snapshot.docs.map(
        item => item.data()
    );

    const duplicate = existingRecords.find(record =>
        normalize(record.email) === normalize(email) ||
        normalizePhone(record.phone) === normalizePhone(phone)
    );

    if (duplicate) {
        return {
            type: "duplicate",
            record: duplicate
        };
    }

    const similarName = existingRecords.find(record =>
        normalize(record.name) === normalize(name)
    );

    if (similarName) {
        return {
            type: "possible",
            record: similarName
        };
    }

    return { type: "unique" };
}

// 10. ADD NEW RECORD
dataForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
        showMessage("Please wait for authentication.", "red");
        return;
    }

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    if (!name || !email || !phone) {
        showMessage("Please fill all fields.", "red");
        return;
    }

    if (normalizePhone(phone).length < 7) {
        showMessage("Please enter a valid phone number.", "red");
        return;
    }

    const submitButton = dataForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {
        const result = await checkDuplicate(
            name, email, phone
        );

        if (result.type === "duplicate") {
            duplicateCount++;
            duplicateRecords.textContent = duplicateCount;

            showMessage(
                "Duplicate detected! Same email or phone already exists.",
                "red"
            );
            return;
        }

        if (result.type === "possible") {
            const confirmSave = confirm(
                "A record with the same name exists, " +
                "but the contact details are different. " +
                "This may be a different person. Save anyway?"
            );

            if (!confirmSave) {
                showMessage(
                    "Record not saved. Please verify the details.",
                    "orange"
                );
                return;
            }
        }

        const recordsRef = collection(
            db, "users", currentUser.uid, "records"
        );

        await addDoc(recordsRef, {
            name: name,
            email: email,
            phone: phone,
            createdAt: new Date().toISOString()
        });

        showMessage(
            "Record successfully saved to cloud!",
            "green"
        );

        dataForm.reset();

    } catch (error) {
        console.error(error);
        showMessage(
            "Error saving record: " + error.message,
            "red"
        );

    } finally {
        submitButton.disabled = false;
    }
});

// 11. DELETE RECORD
async function deleteRecord(recordId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this record?"
    );

    if (!confirmDelete) return;

    try {
        const recordRef = doc(
            db,
            "users",
            currentUser.uid,
            "records",
            recordId
        );

        await deleteDoc(recordRef);

        showMessage("Record deleted successfully!", "green");

    } catch (error) {
        console.error(error);
        showMessage("Unable to delete record.", "red");
    }
}

// 12. ANONYMOUS AUTHENTICATION
async function startApp() {
    try {
        const userCredential = await signInAnonymously(auth);

        currentUser = userCredential.user;

        showMessage("Firebase connected successfully!", "green");

        loadRecords();

    } catch (error) {
        console.error(error);

        showMessage(
            "Authentication failed: " + error.message,
            "red"
        );
    }
}

// 13. START APPLICATION
startApp();