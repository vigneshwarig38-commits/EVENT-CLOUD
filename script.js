
// ==========================================
// EVENT CLOUD - HOMEPAGE JAVASCRIPT
// ==========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc,
    collection,
    getDocs,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ==========================================
// 1. MOBILE NAVIGATION
// ==========================================

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {

    menuBtn.addEventListener("click", () => {

        navLinks.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");

        menuBtn.textContent = isOpen ? "✕" : "☰";

        menuBtn.setAttribute("aria-expanded", isOpen);

        menuBtn.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    document.querySelectorAll(".nav-links a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("active");

            menuBtn.textContent = "☰";

            menuBtn.setAttribute("aria-expanded", "false");

            menuBtn.setAttribute(
                "aria-label",
                "Open navigation menu"
            );

        });

    });

}


// ==========================================
// 2. EVENT SEARCH AND CATEGORY FILTER
// ==========================================

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const eventGrid = document.getElementById("eventGrid");
const noResults = document.getElementById("noResults");


function filterEvents() {

    if (!searchInput || !categoryFilter || !eventGrid) {
        return;
    }

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const eventCards = eventGrid.querySelectorAll(".event-card");

    let visibleCount = 0;

    eventCards.forEach(card => {

        const title =
            card.querySelector("h3")?.textContent.toLowerCase() || "";

        const description = card.textContent.toLowerCase();

        const category = card.dataset.category;

        const matchesSearch =
            title.includes(searchText) ||
            description.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        if (matchesSearch && matchesCategory) {

            card.style.display = "";
            visibleCount++;

        } else {

            card.style.display = "none";

        }

    });

    if (noResults) {
        noResults.hidden = visibleCount !== 0;
    }

}


if (searchInput) {
    searchInput.addEventListener("input", filterEvents);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterEvents);
}


// ==========================================
// 3. AUTHENTICATION STATUS
// ==========================================

let currentUser = null;

const authReady = new Promise(resolve => {

    onAuthStateChanged(auth, user => {

        currentUser = user;

        resolve(user);

    });

});


// ==========================================
// 4. FIND EVENT IN FIRESTORE
// ==========================================

async function findEvent(eventName, eventId) {

    // Search directly using Firebase event ID

    if (eventId) {

        const eventRef = doc(db, "events", eventId);

        const eventSnapshot = await getDoc(eventRef);

        if (eventSnapshot.exists()) {

            return {
                id: eventSnapshot.id,
                ...eventSnapshot.data()
            };

        }

    }

    // Search using event name

    const eventsSnapshot = await getDocs(
        collection(db, "events")
    );

    const normalizedName = eventName.toLowerCase().trim();

    const matchingEvent = eventsSnapshot.docs.find(item => {

        const data = item.data();

        const name =
            data.eventName ||
            data.title ||
            data.name ||
            "";

        return name.toLowerCase().trim() === normalizedName;

    });

    if (!matchingEvent) {
        return null;
    }

    return {
        id: matchingEvent.id,
        ...matchingEvent.data()
    };

}


// ==========================================
// 5. STUDENT EVENT REGISTRATION
// ==========================================

async function registerStudent(button) {

    const eventName = button.dataset.event;
    const eventId = button.dataset.eventId;

    if (!eventName) {

        alert("Event information is missing!");

        return;

    }

    await authReady;

    // Check student login

    if (!currentUser) {

        alert("Please login to register for events!");

        window.location.href = "student-login.html";

        return;

    }

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Registering...";

    let currentStep = "Starting registration";

    try {

        // STEP 1: Find event

        currentStep = "Finding event";

        console.log("STEP 1:", currentStep);

        const event = await findEvent(eventName, eventId);

        if (!event) {

            alert(
                "Event not found in Firebase!\n" +
                "Please check the event details."
            );

            return;

        }

        console.log("Event found:", event.id, event.eventName);


        // STEP 2: Read student profile

        currentStep = "Reading student profile";

        console.log("STEP 2:", currentStep);

        const studentRef = doc(
            db,
            "students",
            currentUser.uid
        );

        const studentSnapshot = await getDoc(studentRef);
        console.log("AUTH UID:", currentUser.uid);
        console.log("STUDENT DOC ID:", studentRef.id);
        console.log("STUDENT PROFILE EXISTS:", studentSnapshot.exists());

        if (!studentSnapshot.exists()) {

            throw new Error(
                "Student profile document not found!"
            );

        }

        const studentData = studentSnapshot.data();

        if (studentData.role !== "student") {

            throw new Error(
                "Only students can register for events!"
            );

        }

        const studentName =
            studentData.name ||
            studentData.studentName ||
            currentUser.displayName ||
            currentUser.email.split("@")[0];

        const studentEmail = currentUser.email;


        // STEP 3: Check duplicate registration

        currentStep = "Checking existing registration";

        console.log("STEP 3:", currentStep);

        const registrationId =
            event.id + "_" + currentUser.uid;

        const registrationRef = doc(
            db,
            "registrations",
            registrationId
        );

        const existingRegistration =
            await getDoc(registrationRef);

        if (existingRegistration.exists()) {

            alert(
                "You have already registered for this event!"
            );

            return;

        }


        // STEP 4: Save registration

        currentStep = "Saving registration";

        console.log("STEP 4:", currentStep);

        await setDoc(registrationRef, {

            studentId: currentUser.uid,

            studentEmail: studentEmail,

            studentName: studentName,

            eventId: event.id,

            eventName: event.eventName,

            registeredAt: serverTimestamp()

        });

        console.log("Registration saved successfully!");

        alert(
            "Registration Successful!\n\n" +
            "Event: " + event.eventName +
            "\nStudent: " + studentName +
            "\n\nYour registration has been saved!"
        );


    } catch (error) {

        console.error("Failed at:", currentStep);

        console.error("Registration Error:", error);

        alert(
            "Registration Failed!\n\n" +
            "Step: " + currentStep +
            "\nError: " + error.message
        );

    } finally {

        button.disabled = false;

        button.textContent = originalText;

    }

}


// ==========================================
// 6. REGISTER BUTTON EVENTS
// ==========================================

document.querySelectorAll(".register-btn").forEach(button => {

    button.addEventListener("click", async () => {

        await registerStudent(button);

    });

});


// ==========================================
// 7. HOMEPAGE SUCCESS MESSAGE
// ==========================================

console.log("--------------------------------");

console.log("EVENT CLOUD");

console.log("Homepage Loaded Successfully!");

console.log("Mobile Navigation: Ready");

console.log("Event Search: Ready");

console.log("Category Filter: Ready");

console.log("Firebase Authentication: Ready");

console.log("Firebase Registration: Ready");

console.log("--------------------------------");
