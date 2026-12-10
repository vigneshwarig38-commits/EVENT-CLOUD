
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
const logoutBtn = document.getElementById("logoutBtn");
const eventsContainer = document.getElementById("events-container");

let currentUser = null;
let currentStudentName = "";

// Student Authentication
onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "student-login.html";
        return;
    }

    currentUser = user;

    try {
        const studentRef = doc(db, "students", user.uid);
        const studentSnap = await getDoc(studentRef);

        if (studentSnap.exists()) {
            const student = studentSnap.data();

            currentStudentName = student.name || "Student";

            welcomeMessage.textContent =
                `Welcome, ${currentStudentName}!`;
        } else {
            welcomeMessage.textContent = "Student profile not found.";
            currentStudentName = "Student";
        }

        await loadEvents();

    } catch (error) {
        welcomeMessage.textContent = "Unable to load student details.";
        console.error(error);
    }
});

// Fetch Events from Firestore
async function loadEvents() {

    try {
        const eventsRef = collection(db, "events");
        const eventsSnap = await getDocs(eventsRef);

        eventsContainer.innerHTML = "";

        if (eventsSnap.empty) {
            eventsContainer.textContent = "No events available.";
            return;
        }

        eventsSnap.forEach((eventDoc) => {

            const event = eventDoc.data();

            const eventCard = document.createElement("div");
            eventCard.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = event.eventName || "Untitled Event";

            const category = document.createElement("p");
            category.textContent = "Category: " + (event.category || "N/A");

            const date = document.createElement("p");
            date.textContent = "Date: " + (event.date || "N/A");

            const venue = document.createElement("p");
            venue.textContent = "Venue: " + (event.venue || "N/A");

            const description = document.createElement("p");
            description.textContent = event.description || "";

            // Register Button
            const registerBtn = document.createElement("button");
            registerBtn.textContent = "Register Now";

            registerBtn.addEventListener("click", async () => {

                if (!currentUser) {
                    alert("Please login first.");
                    return;
                }

                registerBtn.disabled = true;
                registerBtn.textContent = "Registering...";

                try {
                    // Unique ID for each student and event
                    const registrationId =
                        `${eventDoc.id}_${currentUser.uid}`;

                    const registrationRef = doc(
                        db,
                        "registrations",
                        registrationId
                    );

                    // Check existing registration
                    const registrationSnap = await getDoc(registrationRef);

                    if (registrationSnap.exists()) {
                        alert("You have already registered for this event!");
                        registerBtn.textContent = "Already Registered";
                        return;
                    }

                    // Save registration
                    await setDoc(registrationRef, {
                        studentId: currentUser.uid,
                        studentName: currentStudentName,
                        studentEmail: currentUser.email,
                        eventId: eventDoc.id,
                        eventName: event.eventName || "Untitled Event",
                        registeredAt: serverTimestamp()
                    });

                    alert("Registration successful!");
                    registerBtn.textContent = "Registered";

                } catch (error) {
                    console.error("Registration Error:", error);
                    alert("Unable to register: " + error.message);
                    registerBtn.textContent = "Register Now";

                } finally {
                    if (registerBtn.textContent === "Registering...") {
                        registerBtn.disabled = false;
                        registerBtn.textContent = "Register Now";
                    }
                }
            });

            eventCard.append(
                title,
                category,
                date,
                venue,
                description,
                registerBtn
            );

            eventsContainer.appendChild(eventCard);
        });

    } catch (error) {
        eventsContainer.textContent = "Unable to load events.";
        console.error("Events Error:", error);
    }
}

// Logout
logoutBtn.addEventListener("click", async () => {
    await signOut(auth);
    window.location.href = "student-login.html";
});
