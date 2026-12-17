
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    setDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const loginForm = document.getElementById("studentLoginForm");
const signupBtn = document.getElementById("signupBtn");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const message = document.getElementById("message");

function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#65d6a5" : "#ff7777";
}

// STUDENT SIGNUP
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
            auth,
            email,
            password
        );

        await setDoc(doc(db, "students", result.user.uid), {
            name: name,
            email: email,
            role: "student"
        });

        window.location.href = "student-dashboard.html";

    } catch (error) {
        console.error("Signup Error:", error);
        showMessage(error.message);
    }
});


// STUDENT EMAIL LOGIN
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("studentEmail").value.trim();
    const password = document.getElementById("studentPassword").value;

    try {
        await signInWithEmailAndPassword(auth, email, password);

        showMessage("Login successful! Welcome to EVENT CLOUD.", true);

        window.location.href = "student-dashboard.html";

    } catch (error) {
        console.error("Login Error:", error);
        showMessage(error.message);
    }
});


// GOOGLE SIGN-IN - STUDENTS ONLY
googleLoginBtn.addEventListener("click", async () => {

    const provider = new GoogleAuthProvider();

    // Allow students to choose any Google account
    provider.setCustomParameters({
        prompt: "select_account"
    });

    try {
        googleLoginBtn.disabled = true;
        googleLoginBtn.textContent = "Connecting to Google...";

        const result = await signInWithPopup(auth, provider);

        const user = result.user;

        // Check whether student profile already exists
        const studentRef = doc(db, "students", user.uid);
        const studentSnapshot = await getDoc(studentRef);

        // Create profile only for first-time Google users
        if (!studentSnapshot.exists()) {
            await setDoc(studentRef, {
                name: user.displayName || "Student",
                email: user.email || "",
                role: "student"
            });
        }

        showMessage("Google login successful!", true);

        window.location.href = "student-dashboard.html";

    } catch (error) {
        console.error("Google Login Error:", error);

        if (error.code === "auth/popup-closed-by-user") {
            showMessage("Google login was cancelled.");
        } else {
            showMessage(error.message);
        }

    } finally {
        googleLoginBtn.disabled = false;
        googleLoginBtn.textContent = "Continue with Google";
    }
});
