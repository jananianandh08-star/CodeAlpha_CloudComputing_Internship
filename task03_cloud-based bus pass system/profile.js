import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const form = document.getElementById("profileForm");
const message = document.getElementById("profileMessage");

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    document.getElementById("profileEmail").value =
        user.email || "";

    try {
        const profileRef = doc(db, "users", user.uid);
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            const data = profileSnap.data();

            document.getElementById("profileName").value =
                data.name || "";

            document.getElementById("profilePhone").value =
                data.phone || "";
        }
    } catch (error) {
        message.textContent = "Unable to load profile.";
        console.error(error);
    }
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) return;

    const name = document.getElementById("profileName").value.trim();
    const phone = document.getElementById("profilePhone").value.trim();

    if (!name || !phone) {
        message.textContent = "Please fill all details.";
        return;
    }

    try {
        await setDoc(doc(db, "users", currentUser.uid), {
            name: name,
            phone: phone,
            email: currentUser.email
        }, { merge: true });

        message.textContent = "Profile saved successfully!";
    } catch (error) {
        message.textContent = "Error saving profile.";
        console.error(error);
    }
});