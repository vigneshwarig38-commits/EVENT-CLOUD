
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    query,
    where,
    getDocs,
    doc,
    getDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const welcomeMessage =
    document.getElementById("welcomeMessage");

const registrationsContainer =
    document.getElementById("registrations-container");

const logoutBtn =
    document.getElementById("logoutBtn");

let currentUser = null;


// CHECK STUDENT LOGIN

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "student-login.html";
        return;
    }

    currentUser = user;

    try {

        // Get student details
        const studentRef = doc(db, "students", user.uid);

        const studentSnap = await getDoc(studentRef);

        if (!studentSnap.exists()) {
            alert("Student profile not found!");
            await signOut(auth);
            window.location.href = "student-login.html";
            return;
        }

        const student = studentSnap.data();

        if (student.role !== "student") {
            alert("Access denied!");
            await signOut(auth);
            window.location.href = "student-login.html";
            return;
        }

        welcomeMessage.textContent =
            `Welcome, ${student.name}!`;

        await loadRegistrations(user);

    } catch (error) {

        console.error("Student verification error:", error);

        registrationsContainer.textContent =
            "Unable to load student details.";
    }
});


// LOAD STUDENT REGISTRATIONS

async function loadRegistrations(user) {

    registrationsContainer.innerHTML =
        "<p>Loading your registrations...</p>";

    try {

        const registrationsRef =
            collection(db, "registrations");

        const studentQuery = query(
            registrationsRef,
            where("studentId", "==", user.uid)
        );

        const registrationsSnap =
            await getDocs(studentQuery);

        registrationsContainer.innerHTML = "";

        if (registrationsSnap.empty) {

            registrationsContainer.textContent =
                "You have not registered for any events yet.";

            return;
        }

        for (const registrationDoc of registrationsSnap.docs) {

            const registration = registrationDoc.data();

            // EVENT CARD
            const eventCard =
                document.createElement("div");

            eventCard.className = "event-card";

            // EVENT NAME
            const title =
                document.createElement("h3");

            title.textContent =
                registration.eventName || "College Event";

            // REGISTRATION STATUS
            const status =
                document.createElement("p");

            status.textContent = "Status: Registered";

            // STUDENT DETAILS
            const studentName =
                document.createElement("p");

            studentName.textContent =
                "Student: " + (registration.studentName || "N/A");

            // EVENT DETAILS
            const eventDetails =
                document.createElement("div");

            const eventRef = doc(
                db,
                "events",
                registration.eventId
            );

            const eventSnap = await getDoc(eventRef);

            if (eventSnap.exists()) {

                const event = eventSnap.data();

                const category =
                    document.createElement("p");

                category.textContent =
                    "Category: " + (event.category || "N/A");

                const date =
                    document.createElement("p");

                date.textContent =
                    "Event Date: " + (event.date || "N/A");

                const venue =
                    document.createElement("p");

                venue.textContent =
                    "Venue: " + (event.venue || "N/A");

                eventDetails.append(
                    category,
                    date,
                    venue
                );

            } else {

                const unavailable =
                    document.createElement("p");

                unavailable.textContent =
                    "Event details are no longer available.";

                eventDetails.appendChild(unavailable);
            }

            // REGISTRATION DATE
            const registrationDate =
                document.createElement("p");

            if (
                registration.registeredAt &&
                typeof registration.registeredAt.toDate === "function"
            ) {

                const dateObject =
                    registration.registeredAt.toDate();

                registrationDate.textContent =
                    "Registered On: " +
                    dateObject.toLocaleString("en-IN");

            } else {

                registrationDate.textContent =
                    "Registered On: Not available";
            }

            // CANCEL BUTTON
            const cancelBtn =
                document.createElement("button");

            cancelBtn.textContent =
                "Cancel Registration";

            cancelBtn.className = "cancel-btn";

            cancelBtn.addEventListener("click", async () => {

                const confirmCancel = confirm(
                    "Are you sure you want to cancel this registration?"
                );

                if (!confirmCancel) {
                    return;
                }

                try {

                    cancelBtn.disabled = true;

                    cancelBtn.textContent = "Cancelling...";

                    await deleteDoc(
                        doc(
                            db,
                            "registrations",
                            registrationDoc.id
                        )
                    );

                    alert(
                        "Registration cancelled successfully!"
                    );

                    await loadRegistrations(currentUser);

                } catch (error) {

                    console.error(
                        "Cancellation Error:",
                        error
                    );

                    alert(
                        "Unable to cancel registration. Please try again."
                    );

                    cancelBtn.disabled = false;

                    cancelBtn.textContent =
                        "Cancel Registration";
                }

            });

            // ADD EVERYTHING TO CARD
            eventCard.append(
                title,
                status,
                studentName,
                eventDetails,
                registrationDate,
                cancelBtn
            );

            registrationsContainer.appendChild(eventCard);
        }

    } catch (error) {

        console.error(
            "Registration Loading Error:",
            error
        );

        registrationsContainer.textContent =
            "Unable to load your registrations. Please try again.";
    }
}


// LOGOUT

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "student-login.html";

    } catch (error) {

        console.error("Logout Error:", error);

        alert("Unable to logout. Please try again.");
    }

});
