const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split("");

export const UI = {
  views: {
    start: document.getElementById("start-screen"),
    game: document.getElementById("game-screen"),
    end: document.getElementById("end-screen"),
    stats: document.getElementById("stats-screen"),
  },
  keyboardEl: document.getElementById("keyboard"),
  wordEl: document.getElementById("word-display"),
  wrongCountEl: document.getElementById("wrong-count"),
  hangmanDescEl: document.getElementById("hangman-desc"),
  bodyParts: document.querySelectorAll(".body-part"),

  /**
   * Alustaa käyttöliittymän kuuntelijat.
   * @param {Function} onGuessCallback - Kutsutaan kun pelaaja arvaa kirjaimen (esim. game.guessLetter)
   * @param {Function} onStartCallback - Kutsutaan kun peli aloitetaan (esim. main.startGame)
   */
  init(onGuessCallback, onStartCallback) {
    this.onGuess = onGuessCallback;
    this.setupTheme();
    this.buildKeyboard();

    document
      .getElementById("start-btn")
      .addEventListener("click", onStartCallback);
    document
      .getElementById("restart-btn")
      .addEventListener("click", onStartCallback);

    // Navigaatiopainikkeet
    document.getElementById("nav-game-btn").addEventListener("click", () => {
      this.showView("start");
    });
    document.getElementById("nav-stats-btn").addEventListener("click", () => {
      this.showView("stats");
    });

    // Fyysisen näppäimistön tuki
    document.addEventListener("keydown", (e) => {
      if (this.views.game.hidden) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

      const letter = e.key.toUpperCase();
      if (ALPHABET.includes(letter)) {
        const btn = this.keyboardEl.querySelector(`[data-letter="${letter}"]`);
        if (btn && !btn.disabled) {
          this.onGuess(letter);
        }
      }
    });
  },

  /**
   * Alustaa ja vaihtaa tumman ja vaalean teeman välillä.
   */
  setupTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    const savedTheme =
      localStorage.getItem("hangman-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");

    document.documentElement.setAttribute("data-theme", savedTheme);

    toggleBtn.addEventListener("click", () => {
      const currentTheme = document.documentElement.getAttribute("data-theme");
      const newTheme = currentTheme === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", newTheme);
      localStorage.setItem("hangman-theme", newTheme);
    });
  },

  /**
   * Rakentaa näyttönäppäimistön painikkeet.
   */
  buildKeyboard() {
    this.keyboardEl.innerHTML = "";
    ALPHABET.forEach((letter) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "key-btn";
      btn.textContent = letter;
      btn.dataset.letter = letter;
      btn.addEventListener("click", () => this.onGuess(letter));
      this.keyboardEl.appendChild(btn);
    });
  },

  /**
   * Vaihtaa näkyvän näkymän ja piilottaa muut.
   * @param {string} viewName - Näkymän avain (start, game, end, stats)
   */
  showView(viewName) {
    Object.entries(this.views).forEach(([key, element]) => {
      if (element) {
        element.hidden = key !== viewName;
      }
    });
  },

  /**
   * Nollaa pelinäkymän uutta kierrosta varten.
   * @param {string} maskedWord - Alustava piilotettu sana (esim. "_ _ _ _")
   * @param {number} maxWrong - Maksimimäärä vääriä arvauksia
   */
  resetGameView(maskedWord, maxWrong = 6) {
    this.updateWord(maskedWord);
    this.updateHangman(0, maxWrong);

    const buttons = this.keyboardEl.querySelectorAll("button");
    buttons.forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove("correct", "wrong");
    });

    this.showView("game");
  },

  /**
   * Päivittää arvattavan sanan näkymään.
   * @param {string} maskedWord - Näytettävä merkkijono (esim. "K _ I R A")
   */
  updateWord(maskedWord) {
    if (this.wordEl) {
      this.wordEl.textContent = maskedWord;
    }
  },

  /**
   * Merkitsee arvatun kirjaimen käytetyksi ja tyylittelee sen tuloksen mukaan.
   * @param {string} letter - Arvattu kirjain
   * @param {boolean} isCorrect - Oliko arvaus oikein
   */
  markLetterUsed(letter, isCorrect) {
    const btn = this.keyboardEl.querySelector(`[data-letter="${letter}"]`);
    if (btn) {
      btn.disabled = true;
      btn.classList.add(isCorrect ? "correct" : "wrong");
    }
  },

  /**
   * Päivittää väärien arvausten laskurin, hirsipuun osat ja ruudunlukijan kuvauksen.
   * @param {number} wrongCount - Väärien arvausten määrä
   * @param {number} maxWrong - Maksimimäärä vääriä arvauksia
   */
  updateHangman(wrongCount, maxWrong = 6) {
    if (this.wrongCountEl) {
      this.wrongCountEl.textContent = `${wrongCount} / ${maxWrong}`;
    }

    this.bodyParts.forEach((part, index) => {
      part.hidden = index >= wrongCount;
    });

    if (this.hangmanDescEl) {
      this.hangmanDescEl.textContent = `Vääriä arvauksia ${wrongCount} / ${maxWrong}.`;
    }
  },

  /**
   * Näyttää pelin lopputuloksen loppunäkymässä.
   * @param {boolean} isWin - Voittiko pelaaja
   * @param {string} secretWord - Oikea sana
   */
  showEndScreen(isWin, secretWord) {
    const resultTitle = document.getElementById("end-title");
    const resultWord = document.getElementById("end-word");

    if (resultTitle) {
      resultTitle.textContent = isWin ? "Voitit pelin!" : "Hävisit pelin!";
    }
    if (resultWord) {
      resultWord.textContent = secretWord;
    }

    this.showView("end");
  },

  /**
   * Päivittää tilastonäkymän tiedot.
   * @param {Object} stats - Tilasto-olio (esim. { played, wins, streak })
   */
  updateStats(stats) {
    const playedEl = document.getElementById("stat-played");
    const winsEl = document.getElementById("stat-wins");
    const streakEl = document.getElementById("stat-streak");

    if (playedEl) playedEl.textContent = stats.played ?? 0;
    if (winsEl) winsEl.textContent = stats.wins ?? 0;
    if (streakEl) streakEl.textContent = stats.streak ?? 0;
  },
};
