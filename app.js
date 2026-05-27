// --- CASINO STATE ---
let bankroll = 100;
let currentBet = 0;
let spunNumber = null;
let currentTier = "";
let currentQuestionObj = null;

// --- ROULLETTE FHIR QUESTION DECK ---
const fhirQuestionDeck = {
    wildcard: [
        {
            question: "What does the 'FHIR' acronym stand for in healthcare integration?",
            options: [
                "Fast Healthcare Interoperability Resources",
                "Flexible Health Information Record",
                "Federal Health Integration Registry",
                "Functional Healthcare Interface Repository"
            ],
            answer: "Fast Healthcare Interoperability Resources",
            explanation: "FHIR (pronounced 'fire') is an HL7 standard designed to simplify data exchange between healthcare systems using modern web technologies."
        }
    ],
    easy: [
        {
            question: "Which foundational FHIR resource would you use to store a patient's core administrative details like name, phone number, and birth date?",
            options: ["Observation", "Encounter", "Patient", "Practitioner"],
            answer: "Patient",
            explanation: "The Patient resource covers the demographics and administrative facts about a person receiving care."
        },
        {
            question: "An HL7 analyst needs to represent a specific clinic, department, or hospital system unit in a FHIR payload. What resource is intended for this?",
            options: ["Organization", "Location", "HealthcareService", "Group"],
            answer: "Organization",
            explanation: "The Organization resource handles social/legal entities like hospitals, insurance companies, or clinical departments."
        }
    ],
    medium: [
        {
            question: "A clinician is documenting a severe penicillin reaction in an EHR. Which FHIR resource type is explicitly used to store this safety alert data?",
            options: ["Observation", "AllergyIntolerance", "Condition", "AdverseEvent"],
            answer: "AllergyIntolerance",
            explanation: "AllergyIntolerance tracks real or perceived risks of harmful reactions to substances, which allows EHR systems to trigger active warning flags."
        },
        {
            question: "A patient is admitted to the emergency department, evaluated, and sent home. Which resource tracks this specific operational provider-interaction visit?",
            options: ["EpisodeOfCare", "Encounter", "Appointment", "Procedure"],
            answer: "Encounter",
            explanation: "An Encounter details a discrete interaction between a patient and healthcare professionals, tracking locations and check-in/check-out times."
        }
    ],
    hard: [
        {
            question: "You want to request a patient's records from an EHR API but only want resources updated after a specific timestamp. What tracking parameter do you append?",
            options: ["_lastUpdated", "_since", "_history", "_date"],
            answer: "_lastUpdated",
            explanation: "The standard search parameter `_lastUpdated` filters resources based on the instant their metadata row was altered in the database."
        },
        {
            question: "When sending a collection of independent, unrelated GET requests bundled together in a single HTTP POST request, what must the Bundle.type be set to?",
            options: ["transaction", "collection", "batch", "history"],
            answer: "batch",
            explanation: "A 'batch' bundle executes each entry as an isolated action where the failure of one request doesn't roll back the others, unlike a 'transaction'."
        }
    ]
};

// --- DOM ELEMENTS ---
const balanceDisplay = document.getElementById("balance-display");
const numberDisplay = document.getElementById("number-display");
const tierDisplay = document.getElementById("tier-display");
const bettingSection = document.getElementById("betting-section");
const wagerControls = document.getElementById("wager-controls");
const betAmountInput = document.getElementById("bet-amount");
const spinBtn = document.getElementById("spin-btn");
const lockBetBtn = document.getElementById("lock-bet-btn");
const quizSection = document.getElementById("quiz-section");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackContainer = document.getElementById("feedback-container");
const feedbackText = document.getElementById("feedback-text");
const explanationText = document.getElementById("explanation-text");
const nextTurnBtn = document.getElementById("next-turn-btn");

const numericBallDisplay = document.getElementById("numeric-ball-display");
const rouletteWheel = document.getElementById("roulette-wheel");

// --- GAME LOGIC ---

// 1. Spin the Wheel with Physical Rotation (CSP-Safe Compliance)
spinBtn.addEventListener("click", () => {
    spinBtn.disabled = true;
    spinBtn.innerText = "🌀 Spinning...";
    numericBallDisplay.innerText = "??"; 
    numericBallDisplay.style.color = "var(--gold)";

    const finalNumber = Math.floor(Math.random() * 37);

    const extraDegrees = finalNumber * (360 / 37); 
    const totalRotation = 2880 + extraDegrees; 

    rouletteWheel.style.transform = `rotate(${totalRotation}deg)`;

    // Clean 4000ms delay to perfectly align wheel landing with text updating
    setTimeout(() => {
        spunNumber = finalNumber;
        numberDisplay.innerText = spunNumber;
        numericBallDisplay.innerText = spunNumber; 
        
        if (spunNumber === 0) {
            currentTier = "wildcard";
            tierDisplay.innerText = "WILDCARD (0)";
            numericBallDisplay.style.color = "#39ff14"; 
        } else if (spunNumber <= 12) {
            currentTier = "easy";
            tierDisplay.innerText = "EASY (1-12)";
            numericBallDisplay.style.color = "var(--gold)"; 
        } else if (spunNumber <= 24) {
            currentTier = "medium";
            tierDisplay.innerText = "MEDIUM (13-24)";
            numericBallDisplay.style.color = "var(--gold)";
        } else {
            currentTier = "hard";
            tierDisplay.innerText = "HARD (25-36)";
            numericBallDisplay.style.color = "#ff3333"; 
        }

        spinBtn.innerText = "🎰 Spin Wheel";
        wagerControls.classList.remove("hidden");
        betAmountInput.max = bankroll; 
        
    }, 4000); 
});

// 2. Lock In Wager and Load Question
lockBetBtn.addEventListener("click", () => {
    const betValue = parseInt(betAmountInput.value);

    if (isNaN(betValue) || betValue <= 0) {
        alert("Please enter a valid chip wager!");
        return;
    }
    if (betValue > bankroll) {
        alert("The house says no! You cannot wager more chips than your current Bankroll.");
        return;
    }

    currentBet = betValue;
    bettingSection.classList.add("hidden");
    quizSection.classList.remove("hidden");

    loadQuestion();
});

// 3. Select Question and Draw on Screen
function loadQuestion() {
    const questionPool = fhirQuestionDeck[currentTier];
    const randomIndex = Math.floor(Math.random() * questionPool.length);
    currentQuestionObj = questionPool[randomIndex];

    questionText.innerText = currentQuestionObj.question;
    optionsContainer.innerHTML = ""; 
    feedbackContainer.classList.add("hidden");

    currentQuestionObj.options.forEach(option => {
        const button = document.createElement("button");
        button.innerText = option;
        button.classList.add("option-btn");
        button.addEventListener("click", () => selectAnswer(option, button));
        optionsContainer.appendChild(button);
    });
}

// 4. Handle Answer Evaluation
function selectAnswer(selectedOption, clickedButton) {
    const buttons = optionsContainer.querySelectorAll(".option-btn");
    buttons.forEach(btn => btn.disabled = true);

    const isCorrect = (selectedOption === currentQuestionObj.answer);

    if (isCorrect) {
        bankroll += currentBet;
        feedbackText.innerHTML = `🎉 <span style="color: #39ff14; font-weight: bold;">WINNER!</span> You won $${currentBet}!`;
        clickedButton.style.borderColor = "#39ff14";
        clickedButton.style.backgroundColor = "rgba(57, 255, 20, 0.1)";
    } else {
        bankroll -= currentBet;
        feedbackText.innerHTML = `❌ <span style="color: #ff3333; font-weight: bold;">LOSER!</span> The house took your $${currentBet}.`;
        clickedButton.style.borderColor = "#ff3333";
        clickedButton.style.backgroundColor = "rgba(255, 51, 51, 0.1)";
    }

    balanceDisplay.innerText = `$${bankroll}`;
    explanationText.innerText = currentQuestionObj.explanation;
    feedbackContainer.classList.remove("hidden");

    if (bankroll <= 0) {
        nextTurnBtn.innerText = "Bankrupt! Restart Game";
    }
}

// 5. Progress to Next Round
nextTurnBtn.addEventListener("click", () => {
    if (bankroll <= 0) {
        bankroll = 100;
        balanceDisplay.innerText = `$100`;
        nextTurnBtn.innerText = "Next Round";
    }

    quizSection.classList.add("hidden");
    wagerControls.classList.add("hidden");
    bettingSection.classList.remove("hidden");
    
    numberDisplay.innerText = "-";
    tierDisplay.innerText = "-";
    spinBtn.disabled = false;
    betAmountInput.value = 10;

    numericBallDisplay.innerText = "-";
    numericBallDisplay.style.color = "var(--gold)";
    rouletteWheel.style.transform = "rotate(0deg)";
});