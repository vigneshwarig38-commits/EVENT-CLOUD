
import { auth, db } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const adminForm = document.getElementById("adminLoginForm");
const adminMessage = document.getElementById("adminMessage");

adminForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    adminMessage.textContent = "Checking admin account...";
    adminMessage.style.color = "orange";

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        const user = result.user;

        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (adminSnap.exists() && adminSnap.data().role === "admin") {
            adminMessage.textContent = "Admin login successful!";
            adminMessage.style.color = "green";
            window.location.href = "admin-dashboard.html";
        } else {
            await signOut(auth);
            adminMessage.textContent = "Access denied! Not an authorized admin.";
            adminMessage.style.color = "red";
        }

    } catch (error) {
        console.error("Admin Login Error:", error);

        if (auth.currentUser) {
            await signOut(auth);
        }

        adminMessage.textContent = "Login failed. Check your email and password.";
        adminMessage.style.color = "red";
    }
});

// FORGOT PASSWORD
const resetBtn = document.getElementById("resetPasswordBtn");

resetBtn.addEventListener("click", async () => {
    const email = document.getElementById("adminEmail").value.trim();

    if (!email) {
        adminMessage.textContent = "Enter your admin email first.";
        adminMessage.style.color = "red";
        return;
    }

    try {
        await sendPasswordResetEmail(auth, email);

        adminMessage.textContent =
            "Password reset email sent. Check your inbox and spam folder.";
        adminMessage.style.color = "green";

    } catch (error) {
        console.error("Password Reset Error:", error);
        adminMessage.textContent =
            "Unable to send reset email. Check Firebase settings.";
        adminMessage.style.color = "red";
    }
});
