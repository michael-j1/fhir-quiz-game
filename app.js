const quizData = [
    {
        question: "Fill in the blank to specify the correct core FHIR resource type for a healthcare professional.",
        code: `{\n  "resourceType": "_______",\n  "id": "example-doctor",\n  "name": [\n    {\n      "family": "Careful",\n      "given": ["Adam"]\n    }\n  ]\n}`,
        options: ["Patient", "Practitioner", "Organization", "RelatedPerson"],
        answer: "Practitioner"
    }
];

let currentQuestionIndex = 0;
let score = 0;

const questionTextElement = document.getElementById('question-text');
const codeSnippetElement = document.getElementById('code-snippet');
const optionsContainer = document.getElementById('options-container');
const nextButton = document.getElementById('next-btn');
const scoreElement = document.getElementById('score');

function loadQuestion() {
    let currentQuestion = quizData[currentQuestionIndex];
    questionTextElement.innerText = currentQuestion.question;
    codeSnippetElement.innerText = currentQuestion.code;
    
    currentQuestion.options.forEach(option => {
        const button = document.createElement('button');
        button.innerText = option;
        button.addEventListener('click', () => selectOption(button, option));
        optionsContainer.appendChild(button);
    });
}

function selectOption(selectedButton, chosenOption) {
    const correctAnswer = quizData[currentQuestionIndex].answer;
    const allButtons = optionsContainer.querySelectorAll('button');
    allButtons.forEach(btn => btn.disabled = true);
    
    if (chosenOption === correctAnswer) {
        selectedButton.classList.add('correct');
        score++;
        scoreElement.innerText = score;
    } else {
        selectedButton.classList.add('wrong');
    }
    nextButton.classList.remove('hidden');
}

loadQuestion();