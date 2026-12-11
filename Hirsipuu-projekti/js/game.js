export class HangmanGame {
    constructor(word, maxWrong = 6, difficulty = "kaikki") {
        this.word = word.toUpperCase();
        this.maxWrong = maxWrong;
        this.difficulty = difficulty;
        this.guessedLetters = [];
        this.wrongGuesses = [];
    }

    // Korjattu displayWord: näyttää arvatut kirjaimet ja alaviivat muille
    getMaskedWord() {
        return this.word
            .split('')
            .map(letter => (this.guessedLetters.includes(letter) ? letter : '_'))
            .join(' ');
    }

    // Käsittelee yhden kirjainarvauksen
    guess(letter) {
        const char = letter.toUpperCase();

        if (this.isGameOver || this.guessedLetters.includes(char)) {
            return { isCorrect: false, alreadyGuessed: true };
        }

        this.guessedLetters.push(char);
        const isCorrect = this.word.includes(char);

        if (!isCorrect) {
            this.wrongGuesses.push(char);
        }

        return { isCorrect, alreadyGuessed: false };
    }

    get isWon() {
        return this.word.split('').every(letter => this.guessedLetters.includes(letter));
    }

    get isGameOver() {
        return this.isWon || this.wrongGuesses.length >= this.maxWrong;
    }

    calculateScore(timeSeconds) {
        if (!this.isWon) return 0;
        const baseScore = this.word.length * 100;
        const errorPenalty = this.wrongGuesses.length * 50;
        const timePenalty = Math.floor(timeSeconds * 2);
        return Math.max(10, baseScore - errorPenalty - timePenalty);
    }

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

    static fromState(state) {
        const game = new HangmanGame(state.word, state.maxWrong, state.difficulty);
        game.guessedLetters = Array.isArray(state.guessedLetters) ? state.guessedLetters : [];
        game.wrongGuesses = Array.isArray(state.wrongGuesses) ? state.wrongGuesses : [];
        return game;
    }
}
