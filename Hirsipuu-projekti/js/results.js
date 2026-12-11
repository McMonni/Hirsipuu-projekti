// js/results.js
// Tulosten tallennus, lajittelu (Top 10), sekä JSON-vienti ja -tuonti

const STORAGE_KEY = "hirsipuu_highscores_v1";
let resultsCache = [];

// Lataa tulokset localStoragesta ja yhdistää oletustulokset JSON-tiedostosta
export async function initResults(jsonUrl = "data/tulokset.json") {
  const savedRaw = localStorage.getItem(STORAGE_KEY);
  let stored = [];

  if (savedRaw) {
    try {
      const parsed = JSON.parse(savedRaw);
      if (Array.isArray(parsed)) stored = parsed;
    } catch (e) {
      console.warn("Virhe localStoragen lukemisessa:", e);
    }
  }

  // Jos localStorage on tyhjä, haetaan esimerkkidata data/tulokset.json-tiedostosta
  if (stored.length === 0) {
    try {
      const response = await fetch(jsonUrl);
      if (response.ok) {
        const seedData = await response.json();
        if (Array.isArray(seedData)) {
          stored = seedData;
        }
      }
    } catch (e) {
      console.warn("Alkutulosten lataus epäonnistui:", e);
    }
  }

  resultsCache = sortResults(stored);
  persist();
  return resultsCache;
}

// Tallentaa uuden voittotuloksen ja päivittää taulukon
export function saveHighscore(entry) {
  const cleanEntry = {
    id: entry.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    nickname: (entry.nickname || "Pelaaja").trim(),
    word: (entry.word || "").toUpperCase(),
    difficulty: entry.difficulty || "keskivaikea",
    wrongGuesses: Number(entry.wrongGuesses ?? 0),
    timeSeconds: Number(Number(entry.timeSeconds ?? 0).toFixed(1)),
    score: Number(entry.score ?? 0),
    date: entry.date || new Date().toISOString().slice(0, 10)
  };

  resultsCache.push(cleanEntry);
  resultsCache = sortResults(resultsCache);
  persist();
  renderLeaderboard();
  return cleanEntry;
}

// Lajittelu: 1) vähiten virheitä, 2) nopein aika, 3) korkeimmat pisteet
function sortResults(list) {
  return [...list].sort((a, b) => {
    if (a.wrongGuesses !== b.wrongGuesses) {
      return a.wrongGuesses - b.wrongGuesses;
    }
    if (a.timeSeconds !== b.timeSeconds) {
      return a.timeSeconds - b.timeSeconds;
    }
    return (b.score || 0) - (a.score || 0);
  });
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resultsCache));
}

// Piirtää Top 10 -tulostaulukon HTML-sivulle (5 saraketta, kohde: #leaderboard-body)
export function renderLeaderboard(containerId = "leaderboard-body") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const top10 = resultsCache.slice(0, 10);

  if (top10.length === 0) {
    container.innerHTML = `<tr><td colspan="5">Ei vielä tuloksia.</td></tr>`;
    return;
  }

  container.innerHTML = top10
    .map(
      (item, index) => `
      <tr>
        <td>${index + 1}.</td>
        <td>${escapeHtml(item.nickname)}</td>
        <td>${escapeHtml(item.word)}</td>
        <td>${Number(item.wrongGuesses || 0)}</td>
        <td>${Number(item.timeSeconds || 0).toFixed(1)} s</td>
      </tr>
    `
    )
    .join("");
}

// Vie tulokset ladattavana JSON-tiedostona
export function exportResultsJSON() {
  const blob = new Blob([JSON.stringify(resultsCache, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hirsipuu-tulokset-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

// Tuo tulokset JSON-tiedostosta ja estää duplikaatit
export async function importResultsJSON(file) {
  const text = await file.text();
  const imported = JSON.parse(text);

  if (!Array.isArray(imported)) {
    throw new Error("Virheellinen JSON-muoto: odotettiin taulukkoa.");
  }

  let addedCount = 0;

  for (const item of imported) {
    if (!item || typeof item.nickname !== "string" || typeof item.word !== "string") {
      continue;
    }

    const normalized = {
      id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      nickname: item.nickname.trim(),
      word: item.word.toUpperCase().trim(),
      difficulty: item.difficulty || "keskivaikea",
      wrongGuesses: Number(item.wrongGuesses ?? 0),
      timeSeconds: Number(Number(item.timeSeconds ?? 0).toFixed(1)),
      score: Number(item.score ?? 0),
      date: item.date || new Date().toISOString().slice(0, 10)
    };

    // Tarkistetaan duplikaatti (sama pelaaja, sana, virheet, aika ja päivämäärä)
    const isDuplicate = resultsCache.some(
      (existing) =>
        existing.nickname === normalized.nickname &&
        existing.word === normalized.word &&
        existing.wrongGuesses === normalized.wrongGuesses &&
        existing.timeSeconds === normalized.timeSeconds &&
        existing.date === normalized.date
    );

    if (!isDuplicate) {
      resultsCache.push(normalized);
      addedCount++;
    }
  }

  resultsCache = sortResults(resultsCache);
  persist();
  renderLeaderboard();
  return addedCount;
}

// Estää XSS-haavoittuvuudet nimimerkeissä
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
