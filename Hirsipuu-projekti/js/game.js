//Fetch and check the sanat.json file

async function loadWords() {
    try {
        const response = await fetch("./data/sanat.json")
        if (!response.ok) {
            throw new Error('Could not load dictionary');
        }
        const words = await response.json();
        console.log('Total words:', words.length);
        console.log('First five words: ', words.slice(0, 5));
    } catch (error) {
        console.log('Dictionary loading error:', error);
    }
}

loadWords();