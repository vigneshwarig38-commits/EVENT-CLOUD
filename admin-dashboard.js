
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ==========================================
// ELEMENTS
// ==========================================

const adminWelcome = document.getElementById("adminWelcome");

const eventsContainer =
    document.getElementById("admin-events-container");

const registrationsContainer =
    document.getElementById("admin-registrations-container");

const logoutBtn =
    document.getElementById("adminLogoutBtn");

const addEventBtn =
    document.getElementById("addEventBtn");

const eventSearch =
    document.getElementById("eventSearch");

const registrationSearch =
    document.getElementById("registrationSearch");

// IMPORTANT: Statistics now connect directly to HTML
const statsContainer =
    document.getElementById("dashboard-stats");


let currentAdmin = null;

let allEvents = [];

let allRegistrations = [];


// ==========================================
// VERIFY ADMIN ACCESS
// ==========================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "admin-login.html";

        return;

    }

    try {

        const adminRef = doc(db, "admins", user.uid);

        const adminSnap = await getDoc(adminRef);


        if (
            !adminSnap.exists() ||
            adminSnap.data().role !== "admin"
        ) {

            await signOut(auth);

            alert("Unauthorized access!");

            window.location.href = "admin-login.html";

            return;

        }


        currentAdmin = user;

        adminWelcome.textContent =
            "Welcome, " + (user.email || "Admin");


        await loadDashboard();


    } catch (error) {

        console.error("Admin Verification Error:", error);

        adminWelcome.textContent =
            "Unable to verify admin access. Check Firestore Rules.";

    }

});


// ==========================================
// LOAD DASHBOARD
// ==========================================

async function loadDashboard() {

    try {

        const [
            studentsSnap,
            eventsSnap,
            registrationsSnap
        ] = await Promise.all([

            getDocs(collection(db, "students")),

            getDocs(collection(db, "events")),

            getDocs(collection(db, "registrations"))

        ]);


        // UPDATE STATISTICS

        displayStatistics(
            studentsSnap.size,
            eventsSnap.size,
            registrationsSnap.size
        );


        // STORE EVENTS

        allEvents = [];

        eventsSnap.forEach((eventDoc) => {

            allEvents.push({

                id: eventDoc.id,

                ...eventDoc.data()

            });

        });


        // STORE REGISTRATIONS

        allRegistrations = [];

        registrationsSnap.forEach((registrationDoc) => {

            allRegistrations.push({

                id: registrationDoc.id,

                ...registrationDoc.data()

            });

        });


        // DISPLAY DATA

        displayEvents(allEvents);

        displayRegistrations(allRegistrations);


    } catch (error) {

        console.error("Dashboard Loading Error:", error);

        statsContainer.textContent =
            "Unable to load dashboard statistics.";

        eventsContainer.textContent =
            "Unable to load events.";

        registrationsContainer.textContent =
            "Unable to load registrations.";

    }

}


// ==========================================
// DISPLAY STATISTICS
// ==========================================

function displayStatistics(students, events, registrations) {

    statsContainer.innerHTML = "";


    const statistics = [

        {
            icon: "👨‍🎓",
            label: "Total Students",
            value: students,
            className: "students-stat"
        },

        {
            icon: "📅",
            label: "Total Events",
            value: events,
            className: "events-stat"
        },

        {
            icon: "📋",
            label: "Total Registrations",
            value: registrations,
            className: "registrations-stat"
        }

    ];


    statistics.forEach((stat) => {

        const card = document.createElement("div");

        card.className = `stat-card ${stat.className}`;


        const icon = document.createElement("span");

        icon.className = "stat-icon";

        icon.textContent = stat.icon;


        const value = document.createElement("h2");

        value.className = "stat-number";

        value.textContent = stat.value;


        const label = document.createElement("p");

        label.className = "stat-label";

        label.textContent = stat.label;


        card.append(icon, value, label);

        statsContainer.appendChild(card);

    });

}


// ==========================================
// DISPLAY EVENTS
// ==========================================

function displayEvents(events) {

    eventsContainer.innerHTML = "";


    if (events.length === 0) {

        eventsContainer.textContent = "No events found.";

        return;

    }


    events.forEach((event) => {

        const card = document.createElement("div");

        card.className = "event-card";


        const title = document.createElement("h3");

        title.textContent =
            event.eventName || "Untitled Event";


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

        description.textContent =
            "Description: " + (event.description || "N/A");


        // EDIT BUTTON

        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit Event";

        editBtn.className = "edit-event-btn";

        editBtn.addEventListener("click", () => {

            editEvent(event.id, event);

        });


        // DELETE BUTTON

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete Event";

        deleteBtn.className = "delete-event-btn";

        deleteBtn.addEventListener("click", () => {

            deleteEvent(event.id, event.eventName);

        });


        card.append(

            title,

            category,

            date,

            venue,

            description,

            editBtn,

            deleteBtn

        );


        eventsContainer.appendChild(card);

    });

}


// ==========================================
// DISPLAY REGISTRATIONS
// ==========================================

function displayRegistrations(registrations) {

    registrationsContainer.innerHTML = "";


    if (registrations.length === 0) {

        registrationsContainer.textContent =
            "No registrations found.";

        return;

    }


    registrations.forEach((registration) => {

        const card = document.createElement("div");

        card.className = "event-card";


        const student = document.createElement("h3");

        student.textContent =
            registration.studentName || "Student";


        const email = document.createElement("p");

        email.textContent =
            "Email: " + (registration.studentEmail || "N/A");


        const eventName = document.createElement("p");

        eventName.textContent =
            "Event: " + (registration.eventName || "N/A");


        const registeredDate = document.createElement("p");

        let dateText = "N/A";


        if (

            registration.registeredAt &&

            typeof registration.registeredAt.toDate === "function"

        ) {

            dateText = registration.registeredAt
                .toDate()
                .toLocaleString("en-IN");

        }


        registeredDate.textContent =
            "Registered On: " + dateText;


        card.append(

            student,

            email,

            eventName,

            registeredDate

        );


        registrationsContainer.appendChild(card);

    });

}


// ==========================================
// EVENT SEARCH
// ==========================================

eventSearch.addEventListener("input", () => {

    const searchValue =
        eventSearch.value.trim().toLowerCase();


    const filteredEvents = allEvents.filter((event) => {

        return (

            (event.eventName || "").toLowerCase()

                .includes(searchValue)

        );

    });


    displayEvents(filteredEvents);

});


// ==========================================
// REGISTRATION SEARCH
// ==========================================

registrationSearch.addEventListener("input", () => {

    const searchValue =
        registrationSearch.value.trim().toLowerCase();


    const filteredRegistrations =
        allRegistrations.filter((registration) => {

            const studentName =
                (registration.studentName || "").toLowerCase();


            const studentEmail =
                (registration.studentEmail || "").toLowerCase();


            const eventName =
                (registration.eventName || "").toLowerCase();


            return (

                studentName.includes(searchValue) ||

                studentEmail.includes(searchValue) ||

                eventName.includes(searchValue)

            );

        });


    displayRegistrations(filteredRegistrations);

});


// ==========================================
// EDIT EVENT
// ==========================================

async function editEvent(eventId, eventData) {

    if (!currentAdmin) return;


    const newName = prompt(

        "Enter Event Name:",

        eventData.eventName || ""

    );

    if (newName === null) return;


    const newCategory = prompt(

        "Enter Category:",

        eventData.category || ""

    );

    if (newCategory === null) return;


    const newDate = prompt(

        "Enter Event Date (YYYY-MM-DD):",

        eventData.date || ""

    );

    if (newDate === null) return;


    const newVenue = prompt(

        "Enter Venue:",

        eventData.venue || ""

    );

    if (newVenue === null) return;


    const newDescription = prompt(

        "Enter Description:",

        eventData.description || ""

    );

    if (newDescription === null) return;


    if (

        !newName.trim() ||

        !newCategory.trim() ||

        !newDate.trim() ||

        !newVenue.trim() ||

        !newDescription.trim()

    ) {

        alert("All fields are required.");

        return;

    }


    try {

        await updateDoc(doc(db, "events", eventId), {

            eventName: newName.trim(),

            category: newCategory.trim(),

            date: newDate.trim(),

            venue: newVenue.trim(),

            description: newDescription.trim()

        });


        alert("Event updated successfully!");


        await loadDashboard();


    } catch (error) {

        console.error("Edit Event Error:", error);

        alert("Unable to update event: " + error.message);

    }

}


// ==========================================
// DELETE EVENT
// ==========================================

async function deleteEvent(eventId, eventName) {

    if (!currentAdmin) return;


    const confirmDelete = confirm(

        `Are you sure you want to delete "${eventName}"?`

    );


    if (!confirmDelete) return;


    try {

        await deleteDoc(doc(db, "events", eventId));


        alert("Event deleted successfully!");


        await loadDashboard();


    } catch (error) {

        console.error("Delete Event Error:", error);

        alert("Unable to delete event: " + error.message);

    }

}


// ==========================================
// ADD EVENT
// ==========================================

addEventBtn.addEventListener("click", () => {

    if (!currentAdmin) return;


    window.location.href = "add-event.html";

});


// ==========================================
// LOGOUT
// ==========================================

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);


        window.location.href = "admin-login.html";


    } catch (error) {

        console.error("Logout Error:", error);

        alert("Unable to logout.");

    }

});
