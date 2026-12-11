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
import {
  addHistoryEntry,
  getStats,
  ACHIEVEMENTS_LIST,
  getUnlockedAchievements
} from "./statistics.js";

let wordsList = [];
let currentGame = null;

// Alustetaan ajastin päivittämään <time id="game-timer">-elementtiä
const timer = new GameTimer((seconds) => {
  const timerEl = document.getElementById("game-timer");
  if (timerEl) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
    const secs = (seconds % 60).toFixed(1).padStart(4, "0");
    timerEl.textContent = `${mins}:${secs}`;
  }
});

/**
 * Sovelluksen käynnistys
 */
async function initApp() {
  UI.init(handleGuess, startNewGame);
  setupProfileAndControls();

  // Ladataan sanalista ja täytetään kategoria-/vaikeustasovalikko tarvittaessa
  wordsList = (await loadWords()) || ["OHJELMOINTI", "TIETOKONE", "HIRSIPUU"];
  populateCategoryOptions(wordsList);

  // Ladataan tulokset ja piirretään taulukko HTML:n #leaderboard-body-elementtiin
  await initResults("data/tulokset.json");
  renderLeaderboard("leaderboard-body");
  refreshStatsView();

  // Palautetaan keskeneräinen peli, jos sellainen löytyy
  const savedState = loadUnfinishedGame();
  if (savedState && !savedState.isGameOver) {
    resumeSavedGame(savedState);
  } else {
    UI.showView("start");
  }
}

/**
 * Täyttää kategoria- / vaikeustasovalikon (#category-select)
 */
function populateCategoryOptions(words) {
  const select = document.getElementById("category-select");
  if (!select) return;

  // Jos sanat.json on taulukko merkkijonoja, tarjotaan pituuspohjaiset vaikeustasot
  if (typeof words[0] === "string") {
    select.innerHTML = `
      <option value="kaikki">Kaikki sanat</option>
      <option value="helppo">Helppo (enintään 5 kirjainta)</option>
      <option value="keskivaikea">Keskivaikea (5–8 kirjainta)</option>
      <option value="vaikea">Vaikea (vähintään 8 kirjainta)</option>
    `;
  }
}

/**
 * Käynnistää uuden pelin
 */
function startNewGame() {
  if (!wordsList.length) return;

  // Tallennetaan nimimerkki varmuuden vuoksi ennen pelin alkua
  const nameInput = document.getElementById("player-name");
  if (nameInput && nameInput.value.trim()) {
    saveNickname(nameInput.value);
  }

  clearUnfinishedGame();
  const category = document.getElementById("category-select")?.value || "kaikki";
  const secretWord = selectRandomWord(wordsList, category);

  currentGame = new HangmanGame(secretWord, 6, category);

  UI.resetGameView(currentGame.getMaskedWord(), currentGame.maxWrong);
  // Korjataan UI.resetGameViewin jäljiltä wrong-count vastaamaan HTML:n "Virheitä: <span>0</span> / 6" -rakennetta
  updateWrongCountDisplay(0);

  timer.reset();
  timer.start();
  persistCurrentGameState();
}

/**
 * Palauttaa tallennetun pelin
 */
function resumeSavedGame(savedState) {
  currentGame = HangmanGame.fromState(savedState);

  UI.resetGameView(currentGame.getMaskedWord(), currentGame.maxWrong);
  UI.updateHangman(currentGame.wrongGuesses.length, currentGame.maxWrong);
  updateWrongCountDisplay(currentGame.wrongGuesses.length);

  for (const letter of currentGame.guessedLetters) {
    UI.markLetterUsed(letter, currentGame.word.includes(letter));
  }

  if (typeof timer.setElapsedSeconds === "function") {
    timer.setElapsedSeconds(savedState.elapsedTime || 0);
  }
  timer.start();
}

/**
 * Käsittelee kirjainarvauksen
 */
function handleGuess(letter) {
  if (!currentGame || currentGame.isGameOver) return;

  const result = currentGame.guess(letter);
  if (!result || result.alreadyGuessed) return;

  UI.markLetterUsed(letter, result.isCorrect);

  if (result.isCorrect) {
    sound.correct();
    UI.updateWord(currentGame.getMaskedWord());
  } else {
    sound.wrong();
    UI.updateHangman(currentGame.wrongGuesses.length, currentGame.maxWrong);
    updateWrongCountDisplay(currentGame.wrongGuesses.length);
  }

  if (currentGame.isGameOver) {
    handleGameOver();
  } else {
    persistCurrentGameState();
  }
}

/**
 * Päivittää <span id="wrong-count">-laskurin ilman että "/ 6" monistuu
 */
function updateWrongCountDisplay(count) {
  const wrongEl = document.getElementById("wrong-count");
  if (wrongEl) {
    wrongEl.textContent = String(count);
  }
}

/**
 * Suoritetaan pelin päättyessä
 */
function handleGameOver() {
  const finalTime = timer.stop();
  clearUnfinishedGame();

  const isWin = currentGame.isWon;
  const profile = getProfile();
  const score = currentGame.calculateScore(finalTime);

  isWin ? sound.win() : sound.lose();

  const { newAchievements } = addHistoryEntry({
    word: currentGame.word,
    won: isWin,
    score,
    timeSec: finalTime,
    wrongLetters: currentGame.wrongGuesses,
    nickname: profile.nickname
  });

  if (isWin) {
    saveHighscore({
      nickname: profile.nickname,
      word: currentGame.word,
      difficulty: currentGame.difficulty,
      wrongGuesses: currentGame.wrongGuesses.length,
      timeSeconds: finalTime,
      score
    });
    renderLeaderboard("leaderboard-body");
  }

  refreshStatsView();

  // Päivitetään HTML:n #end-screen-elementit
  const endMsg = document.getElementById("end-message");
  const revealedWord = document.getElementById("revealed-word");
  const timeSummary = document.getElementById("end-time-summary");

  if (endMsg) {
    endMsg.textContent = isWin
      ? `Onneksi olkoon ${profile.nickname}, voitit pelin! Pisteet: ${score}`
      : "Voi harmi, yritykset loppuivat kesken!";
  }
  if (revealedWord) {
    revealedWord.textContent = currentGame.word;
  }
  if (timeSummary) {
    let summaryText = `Käytetty aika: ${finalTime.toFixed(1)} s | Virheitä: ${currentGame.wrongGuesses.length}/6`;
    if (newAchievements.length > 0) {
      summaryText += ` | 🏆 Uusi saavutus: ${newAchievements.map((a) => a.title).join(", ")}`;
    }
    timeSummary.textContent = summaryText;
  }

  UI.showView("end");
}

function persistCurrentGameState() {
  if (!currentGame || currentGame.isGameOver) return;
  saveUnfinishedGame({
    ...currentGame.toState(),
    elapsedTime: timer.getElapsedSeconds()
  });
}

/**
 * Piirtää tilastot ja saavutukset HTML:n <ul id="stats-list">-elementtiin
 */
function refreshStatsView() {
  const statsList = document.getElementById("stats-list");
  if (!statsList) return;

  const stats = getStats();
  const unlocked = getUnlockedAchievements();
  const wrongLettersText =
    stats.topWrongLetters.length > 0
      ? stats.topWrongLetters.map((item) => `${item.letter} (${item.count})`).join(", ")
      : "Ei vielä vääriä arvauksia";

  const achievementsText = ACHIEVEMENTS_LIST.map(
    (ach) => `${unlocked[ach.id] ? "✅" : "🔒"} ${ach.title}`
  ).join(" · ");

  statsList.innerHTML = `
    <li><strong>Pelatut pelit:</strong> ${stats.totalGames}</li>
    <li><strong>Voitot:</strong> ${stats.wins} (${stats.winPercentage} %)</li>
    <li><strong>Nykyinen voittoputki:</strong> ${stats.currentStreak} (paras: ${stats.bestStreak})</li>
    <li><strong>Vaikeimmat kirjaimet:</strong> ${wrongLettersText}</li>
    <li><strong>Saavutukset:</strong> ${achievementsText}</li>
  `;
}

/**
 * Kytkee profiilin, ääninapin ja JSON-painikkeet HTML-elementteihin
 */
function setupProfileAndControls() {
  // 1. Nimimerkki (#profile-form ja #player-name)
  const profileForm = document.getElementById("profile-form");
  const nameInput = document.getElementById("player-name");

  if (nameInput) {
    nameInput.value = getProfile().nickname;
    nameInput.addEventListener("input", () => saveNickname(nameInput.value));
  }
  profileForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (nameInput) saveNickname(nameInput.value);
  });

  // 2. Äänien mykistysnappi (#mute-toggle)
  const muteBtn = document.getElementById("mute-toggle");
  if (muteBtn) {
    const updateMuteButtonUI = (enabled) => {
      muteBtn.textContent = enabled ? "🔊 Äänet" : "🔇 Mykistetty";
      muteBtn.setAttribute("aria-pressed", String(!enabled));
    };

    updateMuteButtonUI(getSettings().soundEnabled);

    muteBtn.addEventListener("click", () => {
      const current = getSettings().soundEnabled;
      const updated = updateSettings({ soundEnabled: !current });
      updateMuteButtonUI(updated.soundEnabled);
    });
  }

  // 3. JSON vienti ja tuonti (#export-json-btn & #import-json-input)
  document.getElementById("export-json-btn")?.addEventListener("click", exportResultsJSON);
  document.getElementById("import-json-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const added = await importResultsJSON(file);
      renderLeaderboard("leaderboard-body");
      alert(`Tuotiin ${added} uutta tulosta!`);
    } catch (err) {
      alert("Tulosten tuonti epäonnistui: " + err.message);
    }
    e.target.value = "";
  });
}

document.addEventListener("DOMContentLoaded", initApp);
