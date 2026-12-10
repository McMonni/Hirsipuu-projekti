// Load words from the JSON dictionary
async function loadWords() {
    try {
        const response = await fetch("./data/sanat.json");

        if (!response.ok) {
            throw new Error('Could not load dictionary');
        }

        const words = await response.json();

        console.log('Total words:', words.length);

        return words;

    } catch (error) {
        console.log('Dictionary loading error:', error);
    }
}

// Select a random word
function selectRandomWord(words) {
    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex];
}

//Display the hidden word
function displayWord(word) {
    return word.split('').map(() => ' '.join(' '));
}

// Start a new game
async function startGame() {
    const words = await loadWords();

    if (!words) {
        return;
    }

    const secretWord = selectRandomWord(words);
    const displayedWord = displayWord(secretWord);

    console.log('Secret word:', secretWord);
    console.log('Displayed word:', displayedWord);
}

startGame();