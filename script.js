
// ==========================================
// EVENT CLOUD - HOMEPAGE JAVASCRIPT
// ==========================================


// 1. MOBILE NAVIGATION

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {

    // Open and close mobile menu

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


    // Close menu after clicking navigation links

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


// 2. EVENT SEARCH AND CATEGORY FILTER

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

        const description =
            card.textContent.toLowerCase();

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


    // No results message

    if (noResults) {

        noResults.hidden = visibleCount !== 0;

    }

}


// Search functionality

if (searchInput) {

    searchInput.addEventListener("input", filterEvents);

}


// Category filter functionality

if (categoryFilter) {

    categoryFilter.addEventListener("change", filterEvents);

}


// 3. EVENT REGISTRATION BUTTONS

document.querySelectorAll(".register-btn").forEach(button => {

    button.addEventListener("click", () => {

        const eventName = button.dataset.event;

        if (!eventName) {

            alert("Event information is missing!");

            return;

        }

        alert(
            "You selected: " + eventName +
            "\n\nRegistration feature will be connected to Firebase in the next development step!"
        );

    });

});


// 4. HOMEPAGE SUCCESS MESSAGE

console.log("--------------------------------");

console.log("EVENT CLOUD");

console.log("Homepage Loaded Successfully!");

console.log("Mobile Navigation: Ready");

console.log("Event Search: Ready");

console.log("Category Filter: Ready");

console.log("Registration Buttons: Ready");

console.log("--------------------------------");
