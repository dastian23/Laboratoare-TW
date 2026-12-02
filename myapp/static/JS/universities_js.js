const API_URL = "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";
const statusDiv = document.getElementById("status");
const tbody = document.getElementById("tbody");
const qName = document.getElementById("qName");
const qCounty = document.getElementById("qCounty");
const qCity = document.getElementById("qCity");
const btnExport = document.getElementById("btnExport");

let all = [];

const extendedDataList = [
    { keywords: ["timisoara"], city: "Timișoara", county: "Timiș" },
    { keywords: ["bucharest", "bucuresti"], city: "București", county: "București" },
    { keywords: ["cluj", "cluj-napoca", "babes-bolyai"], city: "Cluj-Napoca", county: "Cluj" },
    { keywords: ["iasi", "enescu"], city: "Iași", county: "Iași" },
    { keywords: ["craiova"], city: "Craiova", county: "Dolj" },
    { keywords: ["oradea", "emanuel"], city: "Oradea", county: "Bihor" },
    { keywords: ["constanta"], city: "Constanța", county: "Constanța" },
    { keywords: ["sibiu"], city: "Sibiu", county: "Sibiu" }
];

function getCityAndCounty(universityName) {
    if (!universityName) return { city: "-", county: "-" };
    const lowerName = universityName.toLowerCase();
    
    for (const item of extendedDataList) {
        if (item.keywords.some(keyword => lowerName.includes(keyword))) {
            return { city: item.city, county: item.county };
        }
    }
    return { city: "-", county: "-" };
}

function setStatus(text) {
    statusDiv.textContent = text;
}

function render(data) {
    tbody.innerHTML = data.map(u => {
        const site = u.web_pages?.[0]
            ? `<a href="${u.web_pages[0]}" target="_blank">${u.web_pages[0]}</a>`
            : "";
            
        return `
            <tr>
                <td>${u.name || ""}</td>
                <td>${u.city || "-"}</td>
                <td>${u.county || "-"}</td>
                <td>${site}</td>
            </tr>`;
    }).join("");
}

async function loadUniversities() {
    setStatus("Se descarcă baza de date globală... te rugăm așteaptă.");
    tbody.innerHTML = "";
    
    try {
        const res = await fetch(API_URL);
        const data = await res.json();
        
        const romanianUniversities = data.filter(u => u.country === "Romania");
        
        all = romanianUniversities.map(u => {
            const extraInfo = getCityAndCounty(u.name);
            return {
                ...u,
                city: extraInfo.city,
                county: extraInfo.county
            };
        });

        render(all);
        setStatus(`Încărcat (${all.length} rezultate din România).`);
    } catch (error) {
        setStatus("Eroare la încărcare. Asigură-te că ai conexiune la internet.");
        console.error(error);
    }
}

function filterData() {
    const nameFilter = qName.value.trim().toLowerCase();
    const countyFilter = qCounty.value.trim().toLowerCase();
    const cityFilter = qCity.value.trim().toLowerCase();
    
    const filtered = all.filter(u => {
        const matchName = (u.name || "").toLowerCase().includes(nameFilter);
        const matchCounty = (u.county || "").toLowerCase().includes(countyFilter);
        const matchCity = (u.city || "").toLowerCase().includes(cityFilter);
        
        return matchName && matchCounty && matchCity;
    });
        
    render(filtered);
    setStatus(`Filtrate: ${filtered.length} din ${all.length}.`);
    return filtered; 
}

qName.addEventListener("input", filterData);
qCounty.addEventListener("input", filterData);
qCity.addEventListener("input", filterData);

function exportCSV(data) {
    if (!data.length) return alert("Nu există date de exportat.");
    
    const header = ["Nume", "Oras", "Judet", "Site"];
    
    const rows = data.map(u => [
        u.name || "",
        u.city || "",
        u.county || "",
        (u.web_pages && u.web_pages[0]) || ""
    ]);
    
    const csvContent = [header, ...rows]
        .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","))
        .join("\n");
        
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "universitati_romania.csv";
    a.click();
    
    URL.revokeObjectURL(url);
}

btnExport.addEventListener("click", () => {
    const currentData = filterData();
    exportCSV(currentData);
});

loadUniversities();