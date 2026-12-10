const KEYS = {
    HISTORY: "hirsipuu_history",
    ACHIEVEMENTS: "hirsipuu_achievements"
};

export const ACHIEVEMENTS_LIST = [
    { id: "first_win", title: "Ensimmäinen voitto", desc: "Voita 1 peli", check: (s) => s.wins >= 1 },
    { id: "flawless", title: "Virheetön", desc: "Voita ilman vääriä arvauksia", check: (_, g) => g?.won && g.wrongLetters.length === 0 },
    { id: "fast", title: "Salamannopea", desc: "Voita alle 10 sekunnissa", check: (_, g) => g?.won && g.timeSec < 10 },
    { id: "streak_3", title: "Voittoputki", desc: "3 voittoa peräkkäin", check: (s) => s.currentStreak >= 3 },
    { id: "games_10", title: "Kokenut pelaaja", desc: "Pelaa 10 peliä", check: (s) => s.totalGames >= 10 }
];

// --- PELIHISTORIA ---
export function getHistory() {
    try {
        const data = localStorage.getItem(KEYS.HISTORY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

export function addHistoryEntry({ word, won, score, timeSec, wrongLetters, nickname }) {
    const history = getHistory();
    const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        nickname: nickname || "Pelaaja",
        word,
        won: Boolean(won),
        score: Number(score) || 0,
        timeSec: Number(timeSec) || 0,
        wrongLetters: Array.isArray(wrongLetters) ? wrongLetters : [],
        date: new Date().toLocaleDateString("fi-FI")
    };

    history.unshift(entry);
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(history));

    const stats = getStats();
    const newAchievements = checkAchievements(stats, entry);
    return { entry, stats, newAchievements };
}

export function deleteHistoryEntry(id) {
    const history = getHistory();
    const target = history.find(item => item.id === id);
    if (!target) return false;

    if (!window.confirm(`Poistetaanko tulos "${target.word}" (${target.score} p)?`)) {
        return false;
    }

    const updated = history.filter(item => item.id !== id);
    localStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
    return true;
}

// --- TILASTOJEN LASKENTA ---
export function getStats() {
    const history = getHistory();
    const totalGames = history.length;
    const wins = history.filter(g => g.won).length;
    const winPercentage = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;

    // Voittoputket (vanhimmasta uusimpaan)
    let currentStreak = 0;
    let bestStreak = 0;
    for (const game of [...history].reverse()) {
        if (game.won) {
            currentStreak++;
            if (currentStreak > bestStreak) bestStreak = currentStreak;
        } else {
            currentStreak = 0;
        }
    }

    // Väärien kirjainten tilastot
    const wrongCounts = {};
    for (const game of history) {
        for (const letter of game.wrongLetters) {
            wrongCounts[letter] = (wrongCounts[letter] || 0) + 1;
        }
    }

    const topWrongLetters = Object.entries(wrongCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([letter, count]) => ({ letter, count }));

    return { totalGames, wins, winPercentage, currentStreak, bestStreak, topWrongLetters };
}

// --- SAAVUTUKSET ---
export function getUnlockedAchievements() {
    try {
        const data = localStorage.getItem(KEYS.ACHIEVEMENTS);
        return data ? JSON.parse(data) : {};
    } catch {
        return {};
    }
}

function checkAchievements(stats, lastGame) {
    const unlocked = getUnlockedAchievements();
    const newlyUnlocked = [];

    for (const ach of ACHIEVEMENTS_LIST) {
        if (!unlocked[ach.id] && ach.check(stats, lastGame)) {
            unlocked[ach.id] = new Date().toISOString();
            newlyUnlocked.push(ach);
        }
    }

    if (newlyUnlocked.length > 0) {
        localStorage.setItem(KEYS.ACHIEVEMENTS, JSON.stringify(unlocked));
    }
    return newlyUnlocked;
}
