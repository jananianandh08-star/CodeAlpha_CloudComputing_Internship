import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (!adminSnap.exists() ||
            adminSnap.data().role !== "admin") {
            alert("Admin access denied");
            window.location.href = "dashboard.html";
            return;
        }

        document.body.style.display = "block";

    } catch (error) {
        console.error(error);
        alert("Unable to verify admin access.");
        window.location.href = "dashboard.html";
    }
});