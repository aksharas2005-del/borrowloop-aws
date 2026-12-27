const API_BASE_URL = "https://wg32jndjrj.execute-api.ap-south-1.amazonaws.com";

async function authenticatedFetch(url, options = {}) {
    const accessToken = sessionStorage.getItem("borrowloop_access_token");

    if (!accessToken) {
        throw new Error("Please log in before performing this action.");
    }

    const headers = {
        ...(options.headers || {}),
        "Authorization": `Bearer ${accessToken}`
    };

    return fetch(url, {
        ...options,
        headers
    });
}

let allItems = [];
let selectedCategory = "All";

const itemsGrid = document.getElementById("itemsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const requestsGrid = document.getElementById("requestsGrid");
const refreshRequestsBtn = document.getElementById("refreshRequestsBtn");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

async function loadItems() {
    itemsGrid.innerHTML = '<p class="loading-message">Loading items from AWS...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/items`);

        if (!response.ok) {
            throw new Error(`API returned HTTP ${response.status}`);
        }

        const data = await response.json();
        allItems = data.items || [];

        renderItems();
    } catch (error) {
        console.error("Could not load items:", error);
        itemsGrid.innerHTML = `
            <p class="loading-message">
                Could not load items. Please check your internet connection or try again.
            </p>
        `;
    }
}

function renderItems() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredItems = allItems.filter(item => {
        const matchesSearch =
            String(item.name || "").toLowerCase().includes(searchTerm) ||
            String(item.description || "").toLowerCase().includes(searchTerm) ||
            String(item.category || "").toLowerCase().includes(searchTerm);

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

    itemsGrid.innerHTML = filteredItems.map(item => {
        const image = "https://placehold.co/600x400/e9f3ee/246b55?text=" +
            encodeURIComponent(item.name || "BorrowLoop Item");

        return `
            <article class="item-card">
                <img
                    class="item-image"
                    src="${image}"
                    alt="${escapeHTML(item.name)}"
                >

                <div class="item-details">
                    <span class="item-category">
                        ${escapeHTML(item.category || "Other")}
                    </span>

                    <h3>${escapeHTML(item.name)}</h3>

                    <p class="item-owner">
                        Listed by ${escapeHTML(item.owner || "Community member")}
                    </p>

                    <p class="item-description">
                        ${escapeHTML(item.description || "No description provided.")}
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
        `;
    }).join("");
}

async function submitBorrowRequest(item) {
    const dueDate = prompt(
        `Enter the return date for ${item.name} (YYYY-MM-DD):`
    );

    if (!dueDate) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        alert("Please enter the date in YYYY-MM-DD format.");
        return;
    }

    const [year, month, day] = dueDate.split("-").map(Number);
    const parsedDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isRealDate =
        parsedDate.getFullYear() === year &&
        parsedDate.getMonth() === month - 1 &&
        parsedDate.getDate() === day;

    if (!isRealDate || parsedDate <= today) {
        alert("Please choose a valid future date.");
        return;
    }

    try {
        const response = await authenticatedFetch(`${API_BASE_URL}/requests`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                itemId: item.itemId,
                dueDate: dueDate
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Request could not be submitted.");
        }

        alert("Your borrowing request was submitted successfully!");
        await loadItems();
        await loadRequests();
    } catch (error) {
        alert(error.message);
    }
}

async function loadRequests() {
    requestsGrid.innerHTML = `
        <p class="loading-message">Loading borrowing requests from AWS...</p>
    `;

    try {
        const response = await authenticatedFetch(`${API_BASE_URL}/requests`);

        if (!response.ok) {
            throw new Error(`API returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const requests = data.requests || [];

        renderRequests(requests);
    } catch (error) {
        console.error("Could not load requests:", error);
        requestsGrid.innerHTML = `
            <p class="loading-message">
                Could not load borrowing requests. Please try refreshing.
            </p>
        `;
    }
}

function renderRequests(requests) {
    if (!requests.length) {
        requestsGrid.innerHTML = `
            <p class="loading-message">
                No borrowing requests have been submitted yet.
            </p>
        `;
        return;
    }

    requestsGrid.innerHTML = requests.map(request => {
        const status = String(request.status || "UNKNOWN").toUpperCase();
        const isPending = status === "PENDING";

        return `
            <article class="request-card">
                <h3>${escapeHTML(request.itemName || "Unknown item")}</h3>

                <p class="request-info">
                    <strong>Borrower:</strong>
                    ${escapeHTML(request.borrower || "Unknown")}
                </p>

                <p class="request-info">
                    <strong>Owner:</strong>
                    ${escapeHTML(request.owner || "Unknown")}
                </p>

                <p class="request-info">
                    <strong>Return date:</strong>
                    ${escapeHTML(request.dueDate || "Not provided")}
                </p>

                <span class="request-status">
                    ${escapeHTML(status)}
                </span>

                ${isPending ? `
                    <div class="request-actions">
                        <button
                            class="request-action-btn approve-btn"
                            data-request-id="${escapeHTML(request.requestId)}"
                            data-decision="APPROVED"
                        >
                            Approve
                        </button>

                        <button
                            class="request-action-btn reject-btn"
                            data-request-id="${escapeHTML(request.requestId)}"
                            data-decision="REJECTED"
                        >
                            Reject
                        </button>
                    </div>
                ` : ""}
            </article>
        `;
    }).join("");
}

async function decideRequest(requestId, decision, card) {
    const buttons = card.querySelectorAll(".request-action-btn");

    buttons.forEach(button => {
        button.disabled = true;
    });

    try {
        const response = await authenticatedFetch(
            `${API_BASE_URL}/requests/${encodeURIComponent(requestId)}/decision`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ decision })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || `Decision failed: HTTP ${response.status}`);
        }

        alert(`Request ${decision.toLowerCase()} successfully.`);

        await loadRequests();

        if (decision === "APPROVED") {
            await loadItems();
        }
    } catch (error) {
        console.error("Could not update request:", error);
        alert(error.message);
        await loadRequests();
    }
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

    const item = allItems.find(
        currentItem => currentItem.itemId === button.dataset.itemId
    );

    if (item) submitBorrowRequest(item);
});

requestsGrid.addEventListener("click", event => {
    const button = event.target.closest(".request-action-btn");
    if (!button || button.disabled) return;

    const card = button.closest(".request-card");
    const requestId = button.dataset.requestId;
    const decision = button.dataset.decision;

    if (!card || !requestId || !["APPROVED", "REJECTED"].includes(decision)) {
        return;
    }

    decideRequest(requestId, decision, card);
});

refreshRequestsBtn.addEventListener("click", loadRequests);

const COGNITO_CONFIG = {
    domain: "https://ap-south-1odvbvxxuk.auth.ap-south-1.amazoncognito.com",
    clientId: "5q6qtkqsbqi9nfpslpefodetg6",
    redirectUri: "http://localhost:5500",
    logoutUri: "http://localhost:5500"
};

const loginBtn = document.getElementById("loginBtn");

function randomString(length = 64) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function base64UrlEncode(buffer) {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

async function createCodeChallenge(verifier) {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return base64UrlEncode(digest);
}

async function startCognitoLogin() {
    const verifier = randomString(32);
    const challenge = await createCodeChallenge(verifier);
    const state = randomString(16);

    sessionStorage.setItem("borrowloop_pkce_verifier", verifier);
    sessionStorage.setItem("borrowloop_oauth_state", state);

    const params = new URLSearchParams({
        response_type: "code",
        client_id: COGNITO_CONFIG.clientId,
        redirect_uri: COGNITO_CONFIG.redirectUri,
        scope: "openid email phone profile",
        code_challenge_method: "S256",
        code_challenge: challenge,
        state: state
    });

    window.location.assign(
        `${COGNITO_CONFIG.domain}/oauth2/authorize?${params.toString()}`
    );
}

function getSignedInUser() {
    const token = sessionStorage.getItem("borrowloop_id_token");
    if (!token) return null;

    try {
        const payload = JSON.parse(
            atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        if (!payload.exp || payload.exp * 1000 <= Date.now()) {
            sessionStorage.removeItem("borrowloop_id_token");
            sessionStorage.removeItem("borrowloop_access_token");
            return null;
        }

        return payload;
    } catch (error) {
        console.error("Could not read Cognito login information:", error);
        return null;
    }
}

function updateLoginButton() {
    const user = getSignedInUser();

    if (user) {
        loginBtn.textContent = "Log Out";
        loginBtn.title = user.email || "Signed in";
    } else {
        loginBtn.textContent = "Log In";
        loginBtn.title = "Sign in with Amazon Cognito";
    }
}

async function handleCognitoCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const returnedState = params.get("state");
    const oauthError = params.get("error");

    if (!code && !oauthError) return;

    window.history.replaceState(
        {},
        document.title,
        window.location.pathname + window.location.hash
    );

    if (oauthError) {
        alert("Cognito sign-in was not completed: " + oauthError);
        return;
    }

    const savedState = sessionStorage.getItem("borrowloop_oauth_state");
    const verifier = sessionStorage.getItem("borrowloop_pkce_verifier");

    if (!savedState || returnedState !== savedState || !verifier) {
        alert("Login verification failed. Please try signing in again.");
        return;
    }

    try {
        const response = await fetch(`${COGNITO_CONFIG.domain}/oauth2/token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                grant_type: "authorization_code",
                client_id: COGNITO_CONFIG.clientId,
                code: code,
                redirect_uri: COGNITO_CONFIG.redirectUri,
                code_verifier: verifier
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error_description || data.error || "Token exchange failed.");
        }

        sessionStorage.setItem("borrowloop_id_token", data.id_token);
        sessionStorage.setItem("borrowloop_access_token", data.access_token);

        sessionStorage.removeItem("borrowloop_pkce_verifier");
        sessionStorage.removeItem("borrowloop_oauth_state");

        updateLoginButton();
        alert("You have successfully signed in to BorrowLoop.");
    } catch (error) {
        console.error("Cognito sign-in error:", error);
        alert("Sign-in failed: " + error.message);
    }
}

function logoutFromCognito() {
    sessionStorage.removeItem("borrowloop_id_token");
    sessionStorage.removeItem("borrowloop_access_token");

    const params = new URLSearchParams({
        client_id: COGNITO_CONFIG.clientId,
        logout_uri: COGNITO_CONFIG.logoutUri
    });

    window.location.assign(
        `${COGNITO_CONFIG.domain}/logout?${params.toString()}`
    );
}

loginBtn.addEventListener("click", () => {
    if (getSignedInUser()) {
        logoutFromCognito();
    } else {
        startCognitoLogin().catch(error => {
            console.error("Could not start Cognito login:", error);
            alert("Could not start login. Please try again.");
        });
    }
});

updateLoginButton();
handleCognitoCallback();

const listingFormContainer = document.getElementById("listingFormContainer");
const listingForm = document.getElementById("listingForm");
const listingFormMessage = document.getElementById("listingFormMessage");

document.getElementById("listItemBtn").addEventListener("click", () => {
    if (!sessionStorage.getItem("borrowloop_access_token")) {
        alert("Please log in before listing an item.");
        startCognitoLogin().catch(error => {
            console.error("Could not start login:", error);
        });
        return;
    }

    listingFormContainer.hidden = false;
    listingFormMessage.textContent = "";
    listingForm.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("itemName").focus();
});

document.getElementById("cancelListingBtn").addEventListener("click", () => {
    listingForm.reset();
    listingFormMessage.textContent = "";
    listingFormContainer.hidden = true;
});

listingForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("itemName").value.trim();
    const category = document.getElementById("itemCategory").value;
    const description = document.getElementById("itemDescription").value.trim();

    if (!name || !category || !description) {
        listingFormMessage.textContent = "Please complete all fields.";
        return;
    }

    const submitButton = listingForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    listingFormMessage.textContent = "Submitting your item...";

    try {
        const response = await authenticatedFetch(`${API_BASE_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                category: category,
                description: description
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not list your item.");
        }

        listingFormMessage.textContent = "Your item was listed successfully!";
        listingForm.reset();

        await loadItems();

    } catch (error) {
        console.error("Item listing failed:", error);
        listingFormMessage.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});

loadItems();
loadRequests();
