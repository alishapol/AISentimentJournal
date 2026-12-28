// Base URL for all backend requests
const API_URL = "http://127.0.0.1:8000";


// Sends user text to the backend for AI analysis
async function analyzeEntry() {
    // Get text from the textarea and clean it
    const text = document.getElementById("entryText").value.trim();
    if (!text) return alert("Type something!");

    // Send text to the API for analysis
    const res = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text })
    });

    // Parse the result and display it
    const data = await res.json();
    showAnalysis(data.analysis);
}


// Sends a new journal entry to be analyzed and saved
async function addEntry() {
    // Pull the text from input
    const text = document.getElementById("entryText").value.trim();
    if (!text) return alert("Write something first!");

    // Request to save the entry on the backend
    const res = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text })
    });

    // Show AI-generated tags for the newly saved entry
    const data = await res.json();
    showAnalysis(data.saved.tags);
}


// Creates an element with a class and plain text.
// textContent treats the value as text, so HTML typed into an entry never runs.
function createTextElement(tagName, className, text) {
    const el = document.createElement(tagName);
    if (className) el.className = className;
    el.textContent = text;
    return el;
}


// Displays sentiment, emotion// Displays sentiment, emotion, stress, and energy on the page
function showAnalysis(result) {
    const section = document.getElementById("analysisSection");
    const out = document.getElementById("analysisOutput");

    // Make analysis section visible
    section.classList.remove("hidden");

    // Replace any previous result with the new tags
    out.replaceChildren(
        createTextElement("div", "tag tag-sentiment", `Sentiment: ${result.sentiment}`),
        createTextElement("div", "tag tag-emotion", `Emotion: ${result.emotion}`),
        createTextElement("div", "tag tag-stress", `Stress: ${result.stress}`),
        createTextElement("div", "tag tag-energy", `Energy: ${result.energy}`)
    );
}


// Loads the last 3 saved entries from the backend
async function loadLast3() {
    const res = await fetch(`${API_URL}/last`);
    showEntries("Last 3 Entries", (await res.json()).entries);
}


// Loads all saved entries
async function loadAllEntries() {
    const res = await fetch(`${API_URL}/all`);
    showEntries("All Entries", (await res.json()).entries);
}


// Renders entries onto the history page
function showEntries(title, entries) {
    const section = document.getElementById("entriesSection");
    const list = document.getElementById("entriesList");
    const titleEl = document.getElementById("entriesTitle");

    // Reveal the entries section
    section.classList.remove("hidden");

    // Update the section heading
    titleEl.innerText = title;

    // Handle the case where no entries exist
    if (!entries.length) {
        list.replaceChildren(createTextElement("p", "", "No journal entries found."));
        return;
    }

    // Build a card for each entry
    list.replaceChildren(...entries.map(e => {
        const card = document.createElement("div");
        card.className = "entry";

        const tags = document.createElement("div");
        tags.className = "tags";
        tags.append(
            createTextElement("span", "tag tag-sentiment", e.tags.sentiment),
            createTextElement("span", "tag tag-emotion", e.tags.emotion),
            createTextElement("span", "tag tag-stress", e.tags.stress),
            createTextElement("span", "tag tag-energy", e.tags.energy)
        );

        card.append(
            createTextElement("h4", "", e.timestamp),
            createTextElement("p", "", e.text),
            tags
        );
        return card;
    }));
}