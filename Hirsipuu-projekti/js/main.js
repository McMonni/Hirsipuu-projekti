// --- 1. TIIMIN MODUULIT ---
import { initDictionary, getRandomWord } from "./dictionary.js";
import { createGameState, makeGuess, isGameWon, isGameLost, calculateScore } from "./game.js";
import { initUI, renderGame, renderKeyboard, setStatusMessage, lockKeyboard } from "./ui.js";
import { initResults, saveHighscore, renderLeaderboard } from "./results.js";
import { GameTimer } from "./timer.js";

// --- 2. SINUN MODUULISI (Profiili, asetukset, äänet, tilastot, QA) ---
import {
    getProfile, saveNickname,
    getSettings, updateSettings,
    saveUnfinishedGame, loadUnfinishedGame, clearUnfinishedGame,
    sound
} from "./profile.js";

import {
    getHistory, addHistoryEntry, deleteHistoryEntry,
    getStats, ACHIEVEMENTS_LIST, getUnlockedAchievements
} from "./statistics.js";

// Sovelluksen tila
let gameState = null;
let currentMode = "single"; // "single" tai "multi"
const timer = new GameTimer((elapsedSec) => {
    const timerEl = document.getElementById("timerDisplay");
    if (timerEl) timerEl.textContent = elapsedSec.toFixed(1);
});

// --- SOVELLUKSEN KÄYNNISTYS (ASYNC JSON-LATAUSTEN VUOKSI) ---
async function bootstrapApp() {
    try {
        // Ladataan JSON-tiedostot (data/sanat.json ja data/tulokset.json)
        await initDictionary("data/sanat.json");
        await initResults("data/tulokset.json");

        // Alustetaan käyttöliittymät ja kuuntelijat
        initUI({
            onLetterSelect: handlePlayerGuess,
            onNewGame: () => startNewGame(),
            onModeChange: (newMode) => {
                currentMode = newMode;
                startNewGame();
            },
            onCustomWordSubmit: (customWord) => startNewGame(customWord)
        });

        initPlayerProfileAndSettings();
        renderLeaderboard();
        renderAllStatisticsUI();

        // Tarkistetaan keskeneräinen peli (US-062)
        const savedGame = loadUnfinishedGame();
        if (savedGame && confirm(`Haluatko jatkaa keskeneräistä peliä (${savedGame.guessedLetters.length} arvausta)?`)) {
            restoreSavedGame(savedGame);
        } else {
            clearUnfinishedGame();
            startNewGame();
        }
    } catch (error) {
        console.error("Kriittinen virhe sovelluksen käynnistyksessä:", error);
        setStatusMessage("Virhe pelin tietojen latauksessa. Tarkista konsoli.", "lose");
    }
}

// --- UUDEN PELIN ALOITUS & PALAUTUS ---
function startNewGame(customWord = null) {
    timer.stop();
    timer.reset();

    if (currentMode === "multi" && !customWord) {
        gameState = null;
        renderGame(null);
        setStatusMessage("Pelaaja 1: Syötä salainen sana.", "neutral");
        return;
    }

    const word = customWord || getRandomWord();
    gameState = createGameState(word);

    renderGame(gameState);
    renderKeyboard(gameState.guessedLetters, gameState.word);
    setStatusMessage(`Yrityksiä jäljellä: ${gameState.maxWrong}`, "neutral");
    timer.start();
}

function restoreSavedGame(savedData) {
    gameState = createGameState(savedData.word, savedData.guessedLetters, savedData.wrongCount);
    renderGame(gameState);
    renderKeyboard(gameState.guessedLetters, gameState.word);
    setStatusMessage(`Peli palautettu! Yrityksiä jäljellä: ${gameState.maxWrong - gameState.wrongCount}`, "neutral");
    timer.start(savedData.elapsedSec || 0);
}

// --- PELAAJAN ARVAUKSEN KÄSITTELY ---
function handlePlayerGuess(letter) {
    if (!gameState || gameState.isGameOver) return;

    const result = makeGuess(gameState, letter);
    if (!result.accepted) return; // Kirjain oli jo arvattu

    // Äänitehosteet (US-046)
    if (result.isCorrect) {
        sound.correct();
    } else {
        sound.wrong();
    }

    // Päivitetään pelinäkymä (ui.js)
    renderGame(gameState);
    renderKeyboard(gameState.guessedLetters, gameState.word);

    // Tarkistetaan pelin päättyminen
    if (isGameWon(gameState)) {
        finishGame(true);
    } else if (isGameLost(gameState)) {
        finishGame(false);
    } else {
        setStatusMessage(`Yrityksiä jäljellä: ${gameState.maxWrong - gameState.wrongCount}`, "neutral");
        // Tallennetaan keskeneräinen tila (US-062)
        saveUnfinishedGame({
            word: gameState.word,
            guessedLetters: gameState.guessedLetters,
            wrongCount: gameState.wrongCount,
            elapsedSec: timer.getElapsed(),
            isGameOver: false
        });
    }
}

// --- PELIN PÄÄTTYMINEN, TALLENNUS & SAAVUTUKSET ---
function finishGame(won) {
    gameState.isGameOver = true;
    timer.stop();
    clearUnfinishedGame();
    lockKeyboard();

    const elapsedSec = Number(timer.getElapsed().toFixed(1));
    const score = won ? calculateScore(gameState, elapsedSec) : 0;
    const nickname = getProfile().nickname;

    if (won) {
        sound.win();
        setStatusMessage(`🎉 Voitit! +${score} pistettä (${elapsedSec} s)`, "win");

        // Tallennus tiimin tulostauluun (results.js)
        saveHighscore({
            nickname,
            word: gameState.word,
            score,
            timeSec: elapsedSec,
            mode: currentMode
        });
        renderLeaderboard();
    } else {
        sound.lose();
        renderGame(gameState, true); // Paljastetaan oikea sana
        setStatusMessage(`💀 Peli ohi! Oikea sana oli: ${gameState.word}`, "lose");
    }

    // Tallennus pelihistoriaan ja saavutusten tarkistus (statistics.js)
    const wrongLetters = gameState.guessedLetters.filter(l => !gameState.word.includes(l));
    const { newAchievements } = addHistoryEntry({
        word: gameState.word,
        won,
        score,
        timeSec: elapsedSec,
        wrongLetters,
        nickname
    });

    renderAllStatisticsUI();

    if (newAchievements.length > 0) {
        setTimeout(() => {
            alert(`🏆 Uusi saavutus avattu: ${newAchievements.map(a => a.title).join(", ")}!`);
        }, 200);
    }
}

// --- PROFIILIN, ASETUSTEN JA TILASTOJEN KÄYTTÖLIITTYMÄ (SINUN VASTUUALUEESI) ---
function initPlayerProfileAndSettings() {
    const nickInput = document.getElementById("nicknameInput");
    const saveNickBtn = document.getElementById("saveNicknameBtn");
    if (nickInput) nickInput.value = getProfile().nickname;

    saveNickBtn?.addEventListener("click", () => {
        if (saveNickname(nickInput.value)) {
            alert(`Nimimerkki "${nickInput.value.trim()}" tallennettu!`);
        }
    });

    const muteBtn = document.getElementById("muteToggleBtn");
    const darkModeBtn = document.getElementById("darkModeToggleBtn");

    const syncSettingsUI = () => {
        const settings = getSettings();
        if (muteBtn) muteBtn.textContent = settings.soundEnabled ? "🔊 Äänet päällä" : "🔇 Äänet pois";
        document.body.classList.toggle("dark-mode", settings.darkMode);
        if (darkModeBtn) darkModeBtn.textContent = settings.darkMode ? "☀️ Vaalea tila" : "🌙 Tumma tila";
    };

    syncSettingsUI();

    muteBtn?.addEventListener("click", () => {
        updateSettings({ soundEnabled: !getSettings().soundEnabled });
        syncSettingsUI();
    });

    darkModeBtn?.addEventListener("click", () => {
        updateSettings({ darkMode: !getSettings().darkMode });
        syncSettingsUI();
        if (gameState) renderGame(gameState); // Päivitetään Canvasin värit
    });
}

function renderAllStatisticsUI() {
    const stats = getStats();

    // Tilastot (pelatut, voitto-%, putket, väärät kirjaimet)
    const statsEl = document.getElementById("playerStatsContainer");
    if (statsEl) {
        const wrongText = stats.topWrongLetters.length
            ? stats.topWrongLetters.map(x => `${x.letter} (${x.count})`).join(", ")
            : "Ei vielä virheitä";

        statsEl.innerHTML = `
            <p><strong>Pelatut pelit:</strong> ${stats.totalGames} | <strong>Voitto-%:</strong> ${stats.winPercentage}%</p>
            <p><strong>Voittoputki:</strong> ${stats.currentStreak} (Ennätys: ${stats.bestStreak})</p>
            <p><strong>Yleisimmät väärät kirjaimet:</strong> ${wrongText}</p>
        `;
    }

    // Pelihistoria + yksittäisen tuloksen poisto (US-048)
    const historyEl = document.getElementById("matchHistoryList");
    if (historyEl) {
        const history = getHistory();
        historyEl.innerHTML = history.length === 0 ? "<li>Ei pelattuja pelejä.</li>" : "";
        history.forEach(item => {
            const li = document.createElement("li");
            li.innerHTML = `
                <span>${item.won ? "✅" : "❌"} <strong>${item.word}</strong> (${item.nickname}) – ${item.score} p (${item.timeSec} s)</span>
                <button class="delete-btn" title="Poista tulos">🗑️</button>
            `;
            li.querySelector(".delete-btn").addEventListener("click", () => {
                if (deleteHistoryEntry(item.id)) renderAllStatisticsUI();
            });
            historyEl.appendChild(li);
        });
    }

    // Saavutukset (US-045)
    const achEl = document.getElementById("achievementsContainer");
    if (achEl) {
        const unlocked = getUnlockedAchievements();
        achEl.innerHTML = ACHIEVEMENTS_LIST.map(a => `
            <div class="achievement-card ${unlocked[a.id] ? "unlocked" : "locked"}">
                ${unlocked[a.id] ? "🏆" : "🔒"} <strong>${a.title}:</strong> ${a.desc}
            </div>
        `).join("");
    }
}

// Käynnistetään sovellus
bootstrapApp();
