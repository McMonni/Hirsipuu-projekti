
/**
 * dictionary.js
 *
 * This module is responsible for:
 * 1. Loading words from sanat.json.
 * 2. Validating dictionary data.
 * 3. Selecting a random word.
 * 4. Filtering words by difficulty.
 */

// Path to the dictionary file.
const DICTIONARY_PATH = "data/sanat.json";

/**
 * Loads words from the JSON dictionary.
 *
 * @param {string} filePath - Path to the JSON file.
 * @returns {Promise<Array|string[]>} Loaded dictionary.
 */
export async function loadWords(filePath = DICTIONARY_PATH) {
    try {
        // Request the JSON file from the server.
        const response = await fetch(filePath);

        // Check whether the file was loaded successfully.
        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status} ${response.statusText}`
            );
        }

        // Convert the response into JavaScript data.
        const data = await response.json();

        // Check that the dictionary contains an array or an object.
        if (!Array.isArray(data) &&
            (typeof data !== "object" || data === null)) {
            throw new Error("Invalid dictionary format.");
        }

        // If the dictionary is an array of words:
        if (Array.isArray(data)) {
            const words = cleanWordList(data);

            if (words.length === 0) {
                throw new Error("The dictionary contains no valid words.");
            }

            return words;
        }

        // If the dictionary is an object with separate categories:
        const categories = {};

        for (const [category, categoryWords] of Object.entries(data)) {
            if (Array.isArray(categoryWords)) {
                categories[category] = cleanWordList(categoryWords);
            }
        }

        // Check that at least one category contains valid words.
        const hasWords = Object.values(categories).some(
            words => words.length > 0
        );

        if (!hasWords) {
            throw new Error("No valid words found in the dictionary.");
        }

        return categories;

    } catch (error) {
        // Log the original error for debugging.
        console.error("Dictionary loading error:", error);

        // Throw a readable error for the application.
        throw new Error(
            `Could not load the dictionary: ${error.message}`
        );
    }
}

/**
 * Removes invalid entries and unnecessary whitespace.
 *
 * @param {Array} words - Original list of words.
 * @returns {string[]} Cleaned list of words.
 */
function cleanWordList(words) {
    return words
        .filter(word =>
            typeof word === "string" &&
            word.trim().length > 0
        )
        .map(word => word.trim());
}

/**
 * Counts letters in a word.
 *
 * Finnish letters Ä, Ö and Å are included.
 * Punctuation, spaces and hyphens are not counted.
 *
 * @param {string} word - Word to check.
 * @returns {number} Number of letters.
 */
function countLetters(word) {
    const letters = word.match(/[a-zåäö]/giu);

    return letters ? letters.length : 0;
}

/**
 * Filters words according to the selected difficulty.
 *
 * Difficulty levels:
 * - helppo: up to 5 letters.
 * - keskivaikea: 6-8 letters.
 * - vaikea: 9 or more letters.
 *
 * @param {string[]} words - Available words.
 * @param {string} difficulty - Selected difficulty.
 * @returns {string[]} Filtered words.
 */
function filterByDifficulty(words, difficulty) {
    switch (difficulty) {
        case "helppo":
            return words.filter(word => countLetters(word) <= 5);

        case "keskivaikea":
            return words.filter(word => {
                const length = countLetters(word);
                return length >= 6 && length <= 8;
            });

        case "vaikea":
            return words.filter(word => countLetters(word) >= 9);

        case "kaikki":
        default:
            return words;
    }
}

/**
 * Selects a random word from the dictionary.
 *
 * Supports both:
 * - An array of words.
 * - An object containing word categories.
 *
 * @param {Array|string[]|Object} wordsData - Dictionary data.
 * @param {string} category - Selected category or difficulty.
 * @returns {string} Randomly selected word.
 */
export function selectRandomWord(wordsData, category = "kaikki") {
    let availableWords = [];

    // Check whether the dictionary is an array.
    if (Array.isArray(wordsData)) {
        // Filter the array according to difficulty.
        availableWords = filterByDifficulty(wordsData, category);

    } else if (
        typeof wordsData === "object" &&
        wordsData !== null
    ) {
        // If a specific category exists, use its words.
        if (
            category !== "kaikki" &&
            Array.isArray(wordsData[category])
        ) {
            availableWords = wordsData[category];

        } else {
            // Otherwise, combine all category word lists.
            availableWords = Object.values(wordsData)
                .filter(Array.isArray)
                .flat();
        }

    } else {
        throw new Error("Invalid dictionary data.");
    }

    // Make sure the selected list contains words.
    if (availableWords.length === 0) {
        throw new Error(
            `No words available for the selected category: ${category}`
        );
    }

    // Select a random index.
    const randomIndex = Math.floor(
        Math.random() * availableWords.length
    );

    // Return the selected word.
    return availableWords[randomIndex];
}

