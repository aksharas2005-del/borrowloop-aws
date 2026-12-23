
const sampleItems = [
    {
        itemId: "ITEM001",
        name: "Scientific Calculator",
        category: "Study",
        owner: "Demo Owner",
        description: "Scientific calculator for mathematics and engineering studies.",
        image: "https://placehold.co/600x400/e9f3ee/246b55?text=Scientific+Calculator",
        available: true
    },
    {
        itemId: "ITEM002",
        name: "Wireless Headphones",
        category: "Electronics",
        owner: "Demo Owner",
        description: "Wireless headphones suitable for studying and listening to music.",
        image: "https://placehold.co/600x400/f0f2ed/246b55?text=Headphones",
        available: true
    },
    {
        itemId: "ITEM003",
        name: "Programming Book",
        category: "Books",
        owner: "Demo Owner",
        description: "A beginner-friendly programming reference book.",
        image: "https://placehold.co/600x400/f8f0e5/8a6238?text=Programming+Book",
        available: true
    },
    {
        itemId: "ITEM004",
        name: "Laptop Stand",
        category: "Electronics",
        owner: "Demo Owner",
        description: "Adjustable laptop stand for comfortable desk work.",
        image: "https://placehold.co/600x400/e9eef5/405d85?text=Laptop+Stand",
        available: true
    },
    {
        itemId: "ITEM005",
        name: "Backpack",
        category: "Lifestyle",
        owner: "Demo Owner",
        description: "Everyday backpack suitable for college and travel.",
        image: "https://placehold.co/600x400/f4ece8/8a5945?text=Backpack",
        available: true
    },
    {
        itemId: "ITEM006",
        name: "Notebook Set",
        category: "Study",
        owner: "Demo Owner",
        description: "A set of notebooks for class notes and assignments.",
        image: "https://placehold.co/600x400/f5f1e5/857341?text=Notebook+Set",
        available: true
    }
];

let selectedCategory = "All";

const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");

function renderItems() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredItems = sampleItems.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm) ||
            item.category.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (filteredItems.length === 0) {
        itemsGrid.innerHTML = `
            <p class="loading-message">
                No items found. Try another search.
            </p>
        `;
        return;
    }

    itemsGrid.innerHTML = filteredItems.map(item => `
        <article class="item-card">
            <img
                class="item-image"
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
            >

            <div class="item-details">
                <span class="item-category">
                    ${escapeHTML(item.category)}
                </span>

                <h3>${escapeHTML(item.name)}</h3>

                <p class="item-owner">
                    Listed by ${escapeHTML(item.owner)}
                </p>

                <p class="item-description">
                    ${escapeHTML(item.description)}
                </p>

                <div class="item-footer">
                    <span class="item-status">
                        ${item.available ? "Available" : "Unavailable"}
                    </span>

                    <button
                        class="borrow-btn"
                        data-item-id="${escapeHTML(item.itemId)}"
                        ${item.available ? "" : "disabled"}
                    >
                        Request to Borrow
                    </button>
                </div>
            </div>
        </article>
    `).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

searchInput.addEventListener("input", renderItems);

categoryFilters.addEventListener("click", event => {
    const button = event.target.closest(".category");

    if (!button) return;

    selectedCategory = button.dataset.category;

    document.querySelectorAll(".category").forEach(category => {
        category.classList.remove("active");
    });

    button.classList.add("active");

    renderItems();
});

itemsGrid.addEventListener("click", event => {
    const button = event.target.closest(".borrow-btn");

    if (!button || button.disabled) return;

    const item = sampleItems.find(
        currentItem => currentItem.itemId === button.dataset.itemId
    );

    if (!item) return;

    alert(
        `You selected: ${item.name}\n\n` +
        "Borrow requests will be enabled when the backend is connected."
    );
});

document.getElementById("loginBtn").addEventListener("click", () => {
    alert("Demo login will be implemented in a later stage.");
});

document.getElementById("listItemBtn").addEventListener("click", () => {
    alert("Item listing will be implemented in a later stage.");
});

renderItems();
