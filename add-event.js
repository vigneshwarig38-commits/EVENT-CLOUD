
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc,
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// HTML ELEMENTS

const addEventForm = document.getElementById("addEventForm");

const eventMessage = document.getElementById("eventMessage");

const saveEventBtn = document.getElementById("saveEventBtn");

const backBtn = document.getElementById("backBtn");

let currentAdmin = null;


// INITIAL BUTTON STATE

saveEventBtn.disabled = true;


// VERIFY ADMIN ACCESS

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

        saveEventBtn.disabled = false;

        eventMessage.textContent =
            "Admin verified. You can add a new event.";

    } catch (error) {

        console.error("Admin Verification Error:", error);

        eventMessage.textContent =
            "Unable to verify admin access.";

        saveEventBtn.disabled = true;
    }

});


// SAVE NEW EVENT

addEventForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentAdmin) {

        eventMessage.textContent =
            "Please wait for admin verification.";

        return;
    }


    // GET FORM VALUES

    const eventName =
        document.getElementById("eventName").value.trim();

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;

    const venue =
        document.getElementById("venue").value.trim();

    const description =
        document.getElementById("description").value.trim();


    // VALIDATE FORM

    if (
        !eventName ||
        !category ||
        !date ||
        !venue ||
        !description
    ) {

        eventMessage.textContent =
            "Please fill in all fields.";

        return;
    }


    // DISABLE BUTTON WHILE SAVING

    saveEventBtn.disabled = true;

    saveEventBtn.textContent = "Saving...";

    eventMessage.textContent = "Saving event...";


    try {

        // SAVE EVENT TO FIRESTORE

        await addDoc(collection(db, "events"), {

            eventName: eventName,

            category: category,

            date: date,

            venue: venue,

            description: description,

            status: "Upcoming",

            createdAt: serverTimestamp(),

            createdBy: currentAdmin.uid

        });


        // SUCCESS MESSAGE

        eventMessage.textContent =
            "Event added successfully!";


        // CLEAR FORM

        addEventForm.reset();


        // RETURN TO ADMIN DASHBOARD

        setTimeout(() => {

            window.location.href = "admin-dashboard.html";

        }, 1500);


    } catch (error) {

        console.error("Add Event Error:", error);

        eventMessage.textContent =
            "Unable to save event: " + error.message;

        saveEventBtn.disabled = false;

        saveEventBtn.textContent = "Save Event";
    }

});


// BACK TO ADMIN DASHBOARD

backBtn.addEventListener("click", () => {

    window.location.href = "admin-dashboard.html";

});
