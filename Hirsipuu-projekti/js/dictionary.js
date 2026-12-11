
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
 * @returns {Promise<string[] | Record<string, string[]>>}
 */
export async function loadWords(filePath = DICTIONARY_PATH) {
    try {
        const response = await fetch(filePath);

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status} ${response.statusText}`
            );
        }

        const data = await response.json();

        if (Array.isArray(data)) {
            const words = cleanWordList(data);

            if (words.length === 0) {
                throw new Error("The dictionary contains no valid words.");
            }

            return words;
        }

        if (typeof data !== "object" || data === null) {
            throw new Error("Invalid dictionary format.");
        }

        const categories = {};

        for (const [category, categoryWords] of Object.entries(data)) {
            if (Array.isArray(categoryWords)) {
                categories[category] = cleanWordList(categoryWords);
            }
        }

        const hasWords = Object.values(categories).some(
            words => words.length > 0
        );

        if (!hasWords) {
            throw new Error("No valid words found in the dictionary.");
        }

        return categories;

    } catch (error) {
        console.error("Dictionary loading error:", error);

        throw new Error(
            `Could not load the dictionary: ${error.message}`
        );
    }
}

/**
 * Removes invalid words from a word list.
 *
 * @param {string[]} words - Words to validate.
 * @returns {string[]} Cleaned word list.
 */
function cleanWordList(words) {
    return words
        .filter(word =>
            typeof word === "string" &&
            word.trim().length > 0 &&
            /[a-zåäö]/i.test(word)
        )
        .map(word => word.trim());
}

/**
 * Counts letters in a word.
 * Finnish letters are included.
 * Hyphens and punctuation are ignored.
 *
 * @param {string} word - Word to count.
 * @returns {number} Number of letters.
 */
function countLetters(word) {
    const letters = word.match(/[a-zåäö]/giu);

    return letters ? letters.length : 0;
}

/**
 * Filters words by difficulty.
 *
 * @param {string[]} words - Word list.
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
 * @param {string[] | Record<string, string[]>} wordsData
 * @param {string} category - Selected difficulty or category.
 * @returns {string} Randomly selected word.
 */
export function selectRandomWord(wordsData, category = "kaikki") {
    let availableWords = [];

    if (Array.isArray(wordsData)) {
        const cleanedWords = cleanWordList(wordsData);

        availableWords = filterByDifficulty(
            cleanedWords,
            category
        );

    } else if (
        typeof wordsData === "object" &&
        wordsData !== null
    ) {
        if (
            category !== "kaikki" &&
            Array.isArray(wordsData[category])
        ) {
            availableWords = cleanWordList(wordsData[category]);

        } else {
            availableWords = Object.values(wordsData)
                .filter(Array.isArray)
                .flat();

            availableWords = cleanWordList(availableWords);

            availableWords = filterByDifficulty(
                availableWords,
                category
            );
        }

    } else {
        throw new Error("Invalid dictionary data.");
    }

    if (availableWords.length === 0) {
        throw new Error(
            `No words available for the selected category: ${category}`
        );
    }

    const randomIndex = Math.floor(
        Math.random() * availableWords.length
    );

    return availableWords[randomIndex];
}
