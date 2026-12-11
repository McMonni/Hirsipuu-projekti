// js/main.js
import { loadWords, selectRandomWord } from "./dictionary.js";
import { HangmanGame } from "./game.js";
import { GameTimer } from "./timer.js";
import { UI } from "./ui.js";
import {
  getProfile,
  saveNickname,
  getSettings,
  updateSettings,
  saveUnfinishedGame,
  loadUnfinishedGame,
  clearUnfinishedGame,
  sound
} from "./profile.js";
import {
  initResults,
  saveHighscore,
  renderLeaderboard,
  exportResultsJSON,
  importResultsJSON
} from "./results.js";
import { addHistoryEntry, getStats } from "./statistics.js";

let wordsList = [];
let currentGame = null;

// Alustetaan ajastin päivittämään suoraan käyttöliittymää
const timer = new GameTimer((seconds) => {
  const timerEl = document.getElementById("timer-display");
  if (timerEl) {
    timerEl.textContent = `${seconds.toFixed(1)} s`;
  }
});

/**
 * Sovelluksen käynnistys sivun latautuessa
 */
async function initApp() {
  // 1. Alustetaan käyttöliittymä ja kuuntelijat
  UI.init(handleGuess, startNewGame);
  setupProfileAndControls();

  // 2. Ladataan sanalista ja tulostaulukko
  wordsList = (await loadWords()) || ["OHJELMOINTI", "TIETOKONE", "HIRSIPUU"];
  await initResults("data/tulokset.json");
  renderLeaderboard();
  refreshStatsView();

  // 3. Tarkistetaan, jäikö edellinen peli kesken
  const savedState = loadUnfinishedGame();
  if (savedState && !savedState.isGameOver) {
    resumeSavedGame(savedState);
  } else {
    UI.showView("start");
  }
}

/**
 * Käynnistää täysin uuden pelikierroksen
 */
function startNewGame() {
  if (!wordsList.length) return;

  clearUnfinishedGame();
  const difficulty = document.getElementById("difficulty-select")?.value || "keskivaikea";
  const secretWord = selectRandomWord(wordsList, difficulty);

  currentGame = new HangmanGame(secretWord, 6, difficulty);

  UI.resetGameView(currentGame.getMaskedWord(), currentGame.maxWrong);
  timer.reset();
  timer.start();

  persistCurrentGameState();
}

/**
 * Palauttaa selaimen muistista kesken jääneen pelin
 */
function resumeSavedGame(savedState) {
  currentGame = HangmanGame.fromState(savedState);

  UI.resetGameView(currentGame.getMaskedWord(), currentGame.maxWrong);
  UI.updateHangman(currentGame.wrongGuesses.length, currentGame.maxWrong);

  // Merkitään jo arvatut kirjaimet näppäimistölle
  for (const letter of currentGame.guessedLetters) {
    const isCorrect = currentGame.word.includes(letter);
    UI.markLetterUsed(letter, isCorrect);
  }

  // Jatketaan ajastinta tallennetusta ajasta (jos lisäsit setElapsedSeconds-metodin)
  if (typeof timer.setElapsedSeconds === "function") {
    timer.setElapsedSeconds(savedState.elapsedTime || 0);
  }
  timer.start();
}

/**
 * Käsittelee pelaajan kirjainarvauksen
 */
function handleGuess(letter) {
  if (!currentGame || currentGame.isGameOver) return;

  const result = currentGame.guess(letter);
  if (!result || result.alreadyGuessed) return;

  // Päivitetään näppäimistö ja äänet
  UI.markLetterUsed(letter, result.isCorrect);

  if (result.isCorrect) {
    sound.correct();
    UI.updateWord(currentGame.getMaskedWord());
  } else {
    sound.wrong();
    UI.updateHangman(currentGame.wrongGuesses.length, currentGame.maxWrong);
  }

  // Tarkistetaan päättyikö peli vai jatketaanko
  if (currentGame.isGameOver) {
    handleGameOver();
  } else {
    persistCurrentGameState();
  }
}

/**
 * Suoritetaan pelin päättyessä (voitto tai häviö)
 */
function handleGameOver() {
  const finalTime = timer.stop();
  clearUnfinishedGame();

  const isWin = currentGame.isWon;
  const profile = getProfile();
  const score = currentGame.calculateScore ? currentGame.calculateScore(finalTime) : 0;

  // Äänitehoste
  if (isWin) {
    sound.win();
  } else {
    sound.lose();
  }

  // Tallennetaan pelihistoriaan ja tarkistetaan saavutukset (statistics.js)
  const { newAchievements } = addHistoryEntry({
    word: currentGame.word,
    won: isWin,
    score,
    timeSec: finalTime,
    wrongLetters: currentGame.wrongGuesses,
    nickname: profile.nickname
  });

  // Jos voitto, tallennetaan myös Top 10 -tulostaulukkoon (results.js)
  if (isWin) {
    saveHighscore({
      nickname: profile.nickname,
      word: currentGame.word,
      difficulty: currentGame.difficulty,
      wrongGuesses: currentGame.wrongGuesses.length,
      timeSeconds: finalTime,
      score
    });
  }

  // Päivitetään tilastot ja näytetään loppunäkymä
  refreshStatsView();
  UI.showEndScreen(isWin, currentGame.word);

  if (newAchievements.length > 0) {
    const names = newAchievements.map((a) => a.title).join(", ");
    console.log("Uusi saavutus avattu:", names);
    // Tähän voi halutessa liittää UI-ilmoituksen (esim. toast/banneri)
  }
}

/**
 * Tallentaa keskeneräisen pelin tilan selaimen muistiin
 */
function persistCurrentGameState() {
  if (!currentGame || currentGame.isGameOver) return;
  saveUnfinishedGame({
    ...currentGame.toState(),
    elapsedTime: timer.getElapsedSeconds()
  });
}

/**
 * Hakee tuoreet tilastot ja päivittää ne näkymään
 */
function refreshStatsView() {
  const stats = getStats();
  // Yhdistetään avaimet, jotta ui.js ymmärtää ne suoraan
  UI.updateStats({
    played: stats.totalGames,
    wins: stats.wins,
    streak: stats.currentStreak,
    ...stats
  });
}

/**
 * Yhdistää profiilin, ääniasetukset sekä tulosten vienti/tuonti -napit
 */
function setupProfileAndControls() {
  // Nimimerkin lataus ja tallennus
  const nicknameInput = document.getElementById("nickname-input");
  const saveNicknameBtn = document.getElementById("save-nickname-btn");

  if (nicknameInput) {
    nicknameInput.value = getProfile().nickname;
    saveNicknameBtn?.addEventListener("click", () => {
      saveNickname(nicknameInput.value);
    });
  }

  // Ääniasetuksen kytkin
  const soundToggle = document.getElementById("sound-toggle");
  if (soundToggle) {
    soundToggle.checked = getSettings().soundEnabled;
    soundToggle.addEventListener("change", (e) => {
      updateSettings({ soundEnabled: e.target.checked });
    });
  }

  // Tulosten vienti ja tuonti (results.js)
  document.getElementById("export-btn")?.addEventListener("click", exportResultsJSON);
  document.getElementById("import-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importResultsJSON(file);
    } catch (err) {
      alert("Tulosten tuonti epäonnistui: " + err.message);
    }
    e.target.value = "";
  });
}

// Käynnistetään sovellus kun DOM on valmis
document.addEventListener("DOMContentLoaded", initApp);
