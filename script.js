// Selectors - Matches your HTML IDs exactly
const cardInner = document.getElementById('card-inner');
const questionDisplay = document.getElementById('question');
const answerDisplay = document.getElementById('answer');
const newQuestionInput = document.getElementById('new-question');
const newAnswerInput = document.getElementById('new-answer');
const prevBtn = document.getElementById('prev-btn');
const flipBtn = document.getElementById('flip-btn');
const addBtn = document.getElementById('add-btn'); 
const saveBtn = document.getElementById('save-btn'); 
const closeBtn = document.getElementById('close-btn'); 
const deleteBtn = document.getElementById('delete-btn');
const nextbtn = document.getElementById('next-btn');
const modal = document.getElementById('modal');

let flashcards = [];
let currentIndex = 0;

// fetch general knowledge questions
async function getAPIQuestions() {
    try {
        // FIXED: Using the actual API endpoint instead of the homepage
        const response = await fetch('https://opentdb.com/api.php?amount=10');

        // Check for valid JSON response
        if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
            console.log(response);
            throw new Error("API is sending HTML or an error page");
        }

        const data = await response.json();

        const ApiCards = data.results.map(item => ({
            question: decodeHtml(item.question),
            answer: decodeHtml(item.correct_answer),
            isApi: true 
        }));

        // merging API cards with any locally saved cards
        const localCards = JSON.parse(localStorage.getItem('myCards')) || [];
        flashcards = [...ApiCards, ...localCards];
        displayCard();

    } catch(error) {
        console.warn("API Error, using backup questions:", error);
    
        const backupCards = [
            {question: "What is the capital of France?", answer: "Paris", isApi: true},
            {question: "Which planet is known as the Red Planet?", answer: "Mars", isApi: true},
            {question: "Who painted the Mona Lisa?", answer: "Leonardo da Vinci", isApi: true}
        ];

        const localCards = JSON.parse(localStorage.getItem('myCards')) || [];
        flashcards = [...backupCards, ...localCards];
        displayCard();
    }
}

// display the current card
function displayCard() {
    if (flashcards.length === 0) {
        questionDisplay.innerText = "No cards available. Add one!";
        answerDisplay.innerText = "";
        return;
    }

    // ensure that the card is not flipped when moving to a new one
    if (cardInner.classList.contains('flipped')) {
        cardInner.classList.remove('flipped'); 

        setTimeout(() => {
            const current = flashcards[currentIndex];
            questionDisplay.innerText = current.question;
            answerDisplay.innerText = current.answer;
        }, 300);
    } else{
        const current = flashcards[currentIndex];
        questionDisplay.innerText = current.question;
        answerDisplay.innerText = current.answer;
    }
    
    
}

// flip and navigation logic
flipBtn.addEventListener('click', () => cardInner.classList.toggle('flipped'));

nextbtn.addEventListener('click', () => {
    if (flashcards.length === 0) return;
    currentIndex = (currentIndex + 1) % flashcards.length;
    displayCard();
});

prevBtn.addEventListener('click', () => {
    if (flashcards.length === 0) return;
    currentIndex = (currentIndex - 1 + flashcards.length) % flashcards.length;
    displayCard();
});

// remove the &quote and other weird symbols
function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// Modal Toggle Logic
addBtn.addEventListener('click', () => modal.classList.remove('hidden'));
closeBtn.addEventListener('click', () => modal.classList.add('hidden'));

// Save functionality with LocalStorage
saveBtn.addEventListener('click', () => {
    const q = newQuestionInput.value.trim();
    const a = newAnswerInput.value.trim();

    if (q && a) {
        const newCard = { question: q, answer: a, isApi: false };
        
        flashcards.push(newCard);
        
        const localCards = JSON.parse(localStorage.getItem('myCards')) || [];
        localCards.push(newCard);
        localStorage.setItem('myCards', JSON.stringify(localCards));

        newQuestionInput.value = '';
        newAnswerInput.value = '';
        modal.classList.add('hidden');
        currentIndex = flashcards.length - 1;
        displayCard();
    }
});

// the delete button
deleteBtn.addEventListener('click', () => {
    if (flashcards.length > 0) {
        const toDelete = flashcards[currentIndex];
        
        flashcards.splice(currentIndex, 1);

        if (!toDelete.isApi) {
            const localCards = JSON.parse(localStorage.getItem('myCards')) || [];
            const filtered = localCards.filter(c => c.question !== toDelete.question);
            localStorage.setItem('myCards', JSON.stringify(filtered));
        }

        if(currentIndex >= flashcards.length) currentIndex = Math.max(0, flashcards.length - 1);
        displayCard();
    }
});

getAPIQuestions();
