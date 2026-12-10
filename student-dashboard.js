
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc,
    collection,
    getDocs,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const welcomeMessage = document.getElementById("welcomeMessage");
const eventsContainer = document.getElementById("eventsContainer");
const logoutBtn = document.getElementById("logoutBtn");

let currentUser = null;
let currentStudent = null;

// Check student login
onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "student-login.html";
        return;
    }

    currentUser = user;

    try {
        const studentRef = doc(db, "students", user.uid);
        const studentSnapshot = await getDoc(studentRef);

        if (!studentSnapshot.exists()) {
            alert("Student profile not found!");
            await signOut(auth);
            window.location.href = "student-login.html";
            return;
        }

        currentStudent = studentSnapshot.data();

        if (currentStudent.role !== "student") {
            alert("Access denied!");
            await signOut(auth);
            window.location.href = "student-login.html";
            return;
        }

        welcomeMessage.textContent =
            `Welcome, ${currentStudent.name}!`;

        await loadEvents();

    } catch (error) {
        console.error("Student verification error:", error);
        welcomeMessage.textContent =
            "Unable to load student details.";
    }
});

// Load college events
async function loadEvents() {

    eventsContainer.innerHTML = "<p>Loading events...</p>";

    try {
        const querySnapshot = await getDocs(collection(db, "events"));

        eventsContainer.innerHTML = "";

        if (querySnapshot.empty) {
            eventsContainer.innerHTML =
                "<p>No events available.</p>";
            return;
        }

        querySnapshot.forEach((eventDoc) => {

            const event = eventDoc.data();

            const eventCard = document.createElement("div");
            eventCard.className = "event-card";

            const heading = document.createElement("h3");
            heading.textContent = event.eventName || "Untitled Event";

            const category = document.createElement("p");
            category.textContent =
                "Category: " + (event.category || "N/A");

            const date = document.createElement("p");
            date.textContent =
                "Date: " + (event.date || "N/A");

            const venue = document.createElement("p");
            venue.textContent =
                "Venue: " + (event.venue || "N/A");

            const description = document.createElement("p");
            description.textContent = event.description || "";

            const registerButton = document.createElement("button");
            registerButton.textContent = "Register Now";
            registerButton.className = "register-btn";

            registerButton.addEventListener("click", async () => {
                await registerForEvent(
                    eventDoc.id,
                    event.eventName
                );
            });

            eventCard.append(
                heading,
                category,
                date,
                venue,
                description,
                registerButton
            );

            eventsContainer.appendChild(eventCard);
        });

    } catch (error) {
        console.error("Event loading error:", error);

        eventsContainer.innerHTML =
            "<p>Unable to load events. Please try again.</p>";
    }
}

// Register student for event
async function registerForEvent(eventId, eventName) {

    if (!currentUser || !currentStudent) {
        alert("Please login again.");
        return;
    }

    const registrationId = `${eventId}_${currentUser.uid}`;

    const registrationRef = doc(
        db,
        "registrations",
        registrationId
    );

    try {
        const existingRegistration = await getDoc(registrationRef);

        if (existingRegistration.exists()) {
            alert("You have already registered for this event!");
            return;
        }

        await setDoc(registrationRef, {
            studentId: currentUser.uid,
            studentName: currentStudent.name,
            studentEmail: currentUser.email,
            eventId: eventId,
            eventName: eventName,
            registeredAt: serverTimestamp()
        });

        alert("Registration successful!");

    } catch (error) {
        console.error("Registration error:", error);
        alert("Registration failed. Please try again.");
    }
}

// Logout
logoutBtn.addEventListener("click", async () => {

    try {
        await signOut(auth);
        window.location.href = "student-login.html";

    } catch (error) {
        console.error("Logout error:", error);
        alert("Logout failed!");
    }
});
