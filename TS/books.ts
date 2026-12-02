// API Card
// API Name: Open Library Search API
// Base URL: https://openlibrary.org
// Endpoint used: /search.json?q={query}&limit=12
// HTTP method: GET
// Status code seen: 200
// Fields used: title, author_name, first_publish_year, edition_count

interface BookDoc {
    title: string;
    author_name?: string[];
    first_publish_year?: number;
    edition_count?: number;
}

interface OpenLibraryResponse {
    numFound: number;
    docs: BookDoc[];
}

let latestResults: BookDoc[] = [];

async function getJSON<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return (await response.json()) as T;
    } finally {
        clearTimeout(timer);
    }
}

function setStatus(text: string): void {
    const statusEl = document.getElementById("status");
    if (statusEl) {
        statusEl.textContent = text;
    }
}

function createCard(item: BookDoc): HTMLElement {
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = item.title;
    card.appendChild(title);

    const authors = document.createElement("p");
    authors.className = "authors";
    authors.textContent = item.author_name?.join(", ") || "Unknown author";
    card.appendChild(authors);

    const year = document.createElement("p");
    year.className = "meta";
    year.textContent = `First published: ${item.first_publish_year ?? "Unknown"}`;
    card.appendChild(year);

    const editions = document.createElement("p");
    editions.className = "meta";
    editions.textContent = `Editions: ${item.edition_count ?? "Unknown"}`;
    card.appendChild(editions);

    return card;
}

function render(items: BookDoc[]): void {
    const resultsEl = document.getElementById("results");
    if (!resultsEl) {
        return;
    }

    resultsEl.innerHTML = "";

    for (const item of items) {
        resultsEl.appendChild(createCard(item));
    }
}

function buildURL(query: string): string {
    return `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12`;
}

async function search(query: string): Promise<void> {
    const trimmed = query.trim();

    if (!trimmed) {
        setStatus("Please enter a search term.");
        return;
    }

    const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement | null;
    if (searchBtn) {
        searchBtn.disabled = true;
    }

    setStatus("Loading...");

    try {
        const data = await getJSON<OpenLibraryResponse>(buildURL(trimmed));
        latestResults = data.docs;

        if (data.docs.length === 0) {
            render([]);
            setStatus("No results found.");
        } else {
            render(data.docs);
            setStatus(`Loaded ${data.docs.length} result(s).`);
            localStorage.setItem("lastQuery", trimmed);
        }
    } catch (err) {
        render([]);
        if (err instanceof DOMException && err.name === "AbortError") {
            setStatus("Load failed: Request timed out (5s)");
        } else {
            const msg = err instanceof Error ? err.message : String(err);
            setStatus(`Load failed: ${msg}`);
        }
    } finally {
        if (searchBtn) {
            searchBtn.disabled = false;
        }
    }
}

function exportCSV(): void {
    if (latestResults.length === 0) {
        setStatus("No results to export.");
        return;
    }

    const header = ["Title", "Authors", "First Publish Year", "Edition Count"];
    const rows = latestResults.map((item) => [
        item.title,
        item.author_name?.join(", ") || "Unknown author",
        String(item.first_publish_year ?? ""),
        String(item.edition_count ?? "")
    ]);

    const csvContent = [header, ...rows]
        .map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "books.csv";
    a.click();

    URL.revokeObjectURL(url);
}

function init(): void {
    const form = document.getElementById("searchForm") as HTMLFormElement | null;
    const queryInput = document.getElementById("queryInput") as HTMLInputElement | null;
    const exportCsvBtn = document.getElementById("exportCsvBtn");

    if (!form || !queryInput) {
        return;
    }

    const savedQuery = localStorage.getItem("lastQuery");
    queryInput.value = savedQuery ?? "javascript";

    form.addEventListener("submit", (e: Event) => {
        e.preventDefault();
        void search(queryInput.value);
    });

    if (exportCsvBtn) {
        exportCsvBtn.addEventListener("click", () => {
            exportCSV();
        });
    }
}

document.addEventListener("DOMContentLoaded", init);
