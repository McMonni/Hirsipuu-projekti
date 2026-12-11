
/**
 * game.js
 *
 * Handles the core Hangman game logic:
 * - Stores the secret word and player guesses.
 * - Displays the masked word.
 * - Validates letter guesses.
 * - Checks win and loss conditions.
 * - Calculates the final score.
 * - Saves and restores game state.
 */

export class HangmanGame {
    constructor(word, maxWrong = 6, difficulty = "kaikki") {
        if (typeof word !== "string" || !/[a-zåäö]/i.test(word)) {
            throw new Error("The secret word must contain at least one letter.");
        }

        if (!Number.isInteger(maxWrong) || maxWrong < 1) {
            throw new Error("maxWrong must be a positive integer.");
        }

        this.word = word.trim().toUpperCase();
        this.maxWrong = maxWrong;
        this.difficulty = typeof difficulty === "string"
            ? difficulty
            : "kaikki";

        this.guessedLetters = [];
        this.wrongGuesses = [];
    }

    /**
     * Checks whether a character is a valid game letter.
     * Supports English and Finnish alphabets.
     */
    isValidLetter(letter) {
        return typeof letter === "string" &&
            /^[A-ZÅÄÖ]$/i.test(letter);
    }

    /**
     * Returns the word with guessed letters visible.
     * Punctuation and hyphens are visible from the beginning.
     */
    getMaskedWord() {
        return this.word
            .split("")
            .map(character => {
                if (!/[A-ZÅÄÖ]/i.test(character)) {
                    return character;
                }

                return this.guessedLetters.includes(character)
                    ? character
                    : "_";
            })
            .join(" ");
    }

    /**
     * Processes a player's letter guess.
     */
    guess(letter) {
        if (!this.isValidLetter(letter)) {
            return {
                isCorrect: false,
                alreadyGuessed: false,
                invalid: true
            };
        }

        const char = letter.toUpperCase();

        if (this.isGameOver || this.guessedLetters.includes(char)) {
            return {
                isCorrect: false,
                alreadyGuessed: true,
                invalid: false
            };
        }

        this.guessedLetters.push(char);

        const isCorrect = this.word.includes(char);

        if (!isCorrect) {
            this.wrongGuesses.push(char);
        }

        return {
            isCorrect,
            alreadyGuessed: false,
            invalid: false
        };
    }

    /**
     * Checks whether all letters have been guessed.
     * Punctuation and hyphens do not need to be guessed.
     */
    get isWon() {
        const wordLetters = this.word.match(/[A-ZÅÄÖ]/gi) || [];

        return wordLetters.every(letter =>
            this.guessedLetters.includes(letter)
        );
    }

    /**
     * Checks whether the game has ended.
     */
    get isGameOver() {
        return this.isWon ||
            this.wrongGuesses.length >= this.maxWrong;
    }

    /**
     * Calculates the player's final score.
     */
    calculateScore(timeSeconds) {
        if (!this.isWon) {
            return 0;
        }

        const letterCount = (this.word.match(/[A-ZÅÄÖ]/gi) || []).length;

        const safeTime = Number.isFinite(timeSeconds)
            ? Math.max(0, timeSeconds)
            : 0;

        const baseScore = letterCount * 100;
        const errorPenalty = this.wrongGuesses.length * 50;
        const timePenalty = Math.floor(safeTime * 2);

        return Math.max(10, baseScore - errorPenalty - timePenalty);
    }

    /**
     * Converts the current game into a plain object.
     * Used to save an unfinished game.
     */
    toState() {
        return {
            word: this.word,
            maxWrong: this.maxWrong,
            difficulty: this.difficulty,
            guessedLetters: [...this.guessedLetters],
            wrongGuesses: [...this.wrongGuesses],
            isGameOver: this.isGameOver
        };
    }

    /**
     * Restores a game from a previously saved state.
     */
    static fromState(state) {
        if (
            !state ||
            typeof state !== "object" ||
            typeof state.word !== "string"
        ) {
            throw new Error("Invalid saved game state.");
        }

        const maxWrong = state.maxWrong ?? 6;

        if (!Number.isInteger(maxWrong) || maxWrong < 1) {
            throw new Error("Invalid maxWrong value in saved game.");
        }

        const game = new HangmanGame(
            state.word,
            maxWrong,
            state.difficulty ?? "kaikki"
        );

        const validGuesses = values => {
            if (!Array.isArray(values)) {
                return [];
            }

            return [...new Set(
                values
                    .filter(letter => game.isValidLetter(letter))
                    .map(letter => letter.toUpperCase())
            )];
        };

        const guessedLetters = validGuesses(state.guessedLetters);
        const savedWrongGuesses = validGuesses(state.wrongGuesses);

        game.wrongGuesses = savedWrongGuesses.filter(letter =>
            !game.word.includes(letter)
        );

        game.guessedLetters = [
            ...new Set([
                ...guessedLetters,
                ...game.wrongGuesses
            ])
        ];

        return game;
    }
}
