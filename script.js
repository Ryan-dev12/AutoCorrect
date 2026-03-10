// First, load the dictionary completely before doing anything with it to avoid erros
loadDictionary("dictionary").then((words) => {
    dictionaryWords = words;
    console.log("Dictionary loaded! Ready to type. Total words:", dictionaryWords.length);
})



document.querySelector('.text-box').addEventListener('input', (event) => {
    let query = event.target.value.toLowerCase();

    const results = [];

    // If nothing is typed, do nothing
    if (query === '') {
        console.log("There is nothing in the text box");
        return;
    }
    
    else {
        for (const dictionaryWord of dictionaryWords) {
        
            // There shouldn't be any suggestions for a correct word
            if (dictionaryWord == query) {
                console.log("This word already exists");
                document.querySelector('#box1').style.display = 'none';
            }
    
            const editDistance = findEditDistance(dictionaryWord, query);
            
            results.push({
                word: dictionaryWord,
                distance: editDistance
            });
        }

        results.sort((a, b) => a.distance - b.distance);

        const topThree = results.slice(0, 3);
        document.querySelector('#box1').style.display = 'block';
        
        // Make this more code fluent
        document.querySelector('#box1').innerHTML = topThree[0].word;
        document.querySelector('#box2').innerHTML = topThree[1].word;
        document.querySelector('#box3').innerHTML = topThree[2].word;
    }
})

function findEditDistance(word, typed) {
    const wordLen = word.length;
    const typedLen = typed.length;
    
    // Create the 2D array
    const tabs = Array.from({ length: wordLen + 1 }, () => new Array(typedLen + 1));

        // Add base cases
        for (let i = 0; i < wordLen + 1; i++) {
            tabs[i][0] = i;
        }

        for (let i = 0; i < typedLen + 1; i++) {
            tabs[0][i] = i;
        }

        for (let i = 1; i < wordLen + 1; i++) {
            for (let j = 1; j < typedLen + 1; j++) {
                // If the letters match, the edit distance won't change so we can just get the edit distance from our
                // substitution case
                if (word[i - 1] == typed[j - 1])
                    tabs[i][j] = tabs[i - 1][j - 1];

                else {
                    let min = Math.min(tabs[i][j - 1], tabs[i - 1][j]);
                    tabs[i][j] = Math.min(min, tabs[i - 1][j - 1]) + 1;
                }
            }
        }

        return tabs[wordLen][typedLen];
}

async function loadDictionary(dictionaryName) {
    try {
        // Fetch allows me to get a file from my project folder with out erroring
        // Only do the stuff after these two lines once the dictionary has been fully read in to prevent errors
        const response = await fetch(`${dictionaryName}.txt`);
        const text = await response.text();

        // Split into an array of lines
        const lines = text.split(/\r?\n/);

        // Amount of words in dictionary
        const n = parseInt(lines[0], 10);
        const words = new Array(n);

        // Initialize dictionary array with all words from dictionary.txt
        for (let i = 0; i < n; i++) {
            words[i] = lines[i + 1];
        }

        return words;

    } catch (error) {
        // Equivalent to: throw new RuntimeException(e);
        throw new Error(error);
    }
}