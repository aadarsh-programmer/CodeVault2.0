
const addBtn = document.getElementById("addBtn");
const closeBtn = document.getElementById("closeBtn");
const saveBtn = document.getElementById("saveBtn");

const modal = document.getElementById("snippetModal");
const titleInput = document.getElementById("snippetTitle");
const languageInput = document.getElementById("snippetLanguage");
const codeInput = document.getElementById("snippetCode");

const snippetList = document.getElementById("snippetList");
const searchInput = document.getElementById("searchInput");
const totalCount = document.getElementById("totalCount");

let snippets = JSON.parse(localStorage.getItem("codevault")) || [];
let currentView = "all";

const navItems = document.querySelectorAll(".sidebar nav p");

// Save snippets in browser
function saveToStorage() {
    localStorage.setItem("codevault", JSON.stringify(snippets));
}

// Update sidebar active style
function updateNavigation() {
    navItems.forEach(function(item) {
        const name = item.textContent.trim();

        item.classList.toggle(
            "active",
            (currentView === "all" && name === "All Snippets") ||
            (currentView === "favorites" && name === "Favorites")
        );
    });
}

// Display snippets
function renderSnippets() {
    const searchText = searchInput.value.toLowerCase();

    let filteredSnippets = snippets.filter(function(snippet) {
        const matchesSearch =
            snippet.title.toLowerCase().includes(searchText) ||
            snippet.language.toLowerCase().includes(searchText);

        const matchesView =
            currentView === "all" || snippet.isFavorite === true;

        return matchesSearch && matchesView;
    });

    snippetList.innerHTML = "";
    totalCount.textContent = snippets.length;

    if (filteredSnippets.length === 0) {
        snippetList.innerHTML = '<p class="empty">No snippets found.</p>';
        return;
    }

    filteredSnippets.forEach(function(snippet) {
        const card = document.createElement("div");
        card.className = "snippet-card";

        const heading = document.createElement("h3");
        heading.textContent = snippet.title;

        const language = document.createElement("p");
        language.className = "language";
        language.textContent = snippet.language;

        const code = document.createElement("pre");
        const codeText = document.createElement("code");
        codeText.textContent = snippet.code;
        code.appendChild(codeText);

        const actions = document.createElement("div");
        actions.className = "card-actions";

        // Copy button
        const copyBtn = document.createElement("button");
        copyBtn.textContent = "Copy";

        copyBtn.addEventListener("click", async function() {
            try {
                await navigator.clipboard.writeText(snippet.code);
                copyBtn.textContent = "Copied!";

                setTimeout(function() {
                    copyBtn.textContent = "Copy";
                }, 1500);
            } catch (error) {
                alert("Copy failed. Try using a secure browser connection.");
            }
        });

        // Favorite button
        const favoriteBtn = document.createElement("button");

        favoriteBtn.textContent = snippet.isFavorite
            ? "★ Favorite"
            : "☆ Favorite";

        favoriteBtn.addEventListener("click", function() {
            snippet.isFavorite = !snippet.isFavorite;

            saveToStorage();
            renderSnippets();
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", function() {
            snippets = snippets.filter(function(item) {
                return item.id !== snippet.id;
            });

            saveToStorage();
            renderSnippets();
        });

        actions.appendChild(copyBtn);
        actions.appendChild(favoriteBtn);
        actions.appendChild(deleteBtn);

        card.appendChild(heading);
        card.appendChild(language);
        card.appendChild(code);
        card.appendChild(actions);

        snippetList.appendChild(card);
    });
}

// Open modal
addBtn.addEventListener("click", function() {
    modal.classList.remove("hidden");
});

// Close modal
closeBtn.addEventListener("click", function() {
    modal.classList.add("hidden");
});

// Save new snippet
saveBtn.addEventListener("click", function() {
    const title = titleInput.value.trim();
    const language = languageInput.value;
    const code = codeInput.value.trim();

    if (!title || !code) {
        alert("Please enter a title and code.");
        return;
    }

    const newSnippet = {
        id: Date.now(),
        title: title,
        language: language,
        code: code,
        isFavorite: false
    };

    snippets.push(newSnippet);

    saveToStorage();

    titleInput.value = "";
    codeInput.value = "";

    modal.classList.add("hidden");

    currentView = "all";
    updateNavigation();
    renderSnippets();
});

// Search
searchInput.addEventListener("input", renderSnippets);

// Sidebar navigation
navItems.forEach(function(item) {
    item.addEventListener("click", function() {
        const name = item.textContent.trim();

        if (name === "All Snippets") {
            currentView = "all";
        } else if (name === "Favorites") {
            currentView = "favorites";
        } else {
            return;
        }

        updateNavigation();
        renderSnippets();
    });
});

// Initial display
updateNavigation();
renderSnippets();
