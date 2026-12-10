
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    setDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const loginForm = document.getElementById("studentLoginForm");
const signupBtn = document.getElementById("signupBtn");
const message = document.getElementById("message");

function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "green" : "red";
}

// Student Signup
signupBtn.addEventListener("click", async () => {
    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const password = document.getElementById("studentPassword").value;

    if (!name || !email || !password) {
        showMessage("Please enter name, email and password.");
        return;
    }

    try {
        const result = await createUserWithEmailAndPassword(
            auth, email, password
        );

        await setDoc(doc(db, "students", result.user.uid), {
            name: name,
            email: email,
            role: "student"
        });

        window.location.href = "student-dashboard.html";

    } catch (error) {
        showMessage(error.message);
    }
});

// Student Login
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("studentEmail").value.trim();
    const password = document.getElementById("studentPassword").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);

        showMessage("Login successful! Welcome to EVENT CLOUD.", true);

        window.location.href = "student-dashboard.html";
    } catch (error) {
        showMessage(error.message);
    }
});
