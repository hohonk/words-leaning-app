if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js')
            .then(function (registration) {
                console.log('SW registered: ', registration);
            })
            .catch(function (registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

class EnglishLearningApp {
    constructor() {
        this.words = [];
        this.currentWord = null;
        this.currentOptions = [];
        this.isEnglishToRussian = true;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.currentIndex = 0;
        
        this.init();
    }

    async init() {
        await this.loadWords();
        this.setupEventListeners();
        this.startGame();
    }

    async loadWords() {
        try {
            const response = await fetch('words.json');
            const data = await response.json();
            this.words = data.words;
            this.shuffleArray(this.words);
        } catch (error) {
            console.error('Ошибка загрузки слов:', error);
        }
    }

    setupEventListeners() {
    
        document.getElementById('options').addEventListener('click', (e) => {
            if (e.target.classList.contains('option-btn')) {
                this.checkAnswer(e.target.dataset.answer);
            }
        });
    }

    startGame() {
        this.correctCount = 0;
        this.wrongCount = 0;
        this.currentIndex = 0;
        this.updateProgress();
        this.showNextQuestion();
    }

    showNextQuestion() {
        if (this.currentIndex >= this.words.length) {
            this.showResults();
            return;
        }

        this.currentWord = this.words[this.currentIndex];
        this.generateOptions();
        this.displayQuestion();
        this.displayOptions();

    
        document.getElementById('sound-btn').style.display = 
            this.isEnglishToRussian ? 'block' : 'none';

    
        document.getElementById('result').style.display = 'none';
        document.getElementById('next-btn').style.display = 'none';
    }

    displayQuestion() {
        const questionElement = document.getElementById('question');
        questionElement.textContent = this.isEnglishToRussian ? 
            this.currentWord.english : this.currentWord.russian;
    }

    generateOptions() {
    
        const otherWords = this.words.filter(word => word.id !== this.currentWord.id);
        this.shuffleArray(otherWords);
        
        const options = [this.currentWord];
        for (let i = 0; i < 3; i++) {
            options.push(otherWords[i]);
        }
        
        this.shuffleArray(options);
        this.currentOptions = options;
    }

    displayOptions() {
        const optionsContainer = document.getElementById('options');
        optionsContainer.innerHTML = '';

        this.currentOptions.forEach((word, index) => {
            const answer = this.isEnglishToRussian ? word.russian : word.english;
            
            const col = document.createElement('div');
            col.className = 'col-6';
            
            const button = document.createElement('button');
            button.className = 'btn btn-outline-secondary w-100 option-btn';
            button.dataset.answer = answer;
            button.textContent = `${index + 1}. ${answer}`;
            
            col.appendChild(button);
            optionsContainer.appendChild(col);
        });
    }

    checkAnswer(selectedAnswer) {
        const correctAnswer = this.isEnglishToRussian ? 
            this.currentWord.russian : this.currentWord.english;

        const isCorrect = selectedAnswer === correctAnswer;
        const resultElement = document.getElementById('result');

        if (isCorrect) {
            resultElement.className = 'alert alert-success';
            resultElement.textContent = '✓ Правильно!';
            this.correctCount++;
        } else {
            resultElement.className = 'alert alert-danger';
            resultElement.textContent = `✗ Неправильно! Правильный ответ: ${correctAnswer}`;
            this.wrongCount++;
        }

        resultElement.style.display = 'block';
        document.getElementById('next-btn').style.display = 'block';
        this.updateProgress();

    
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.disabled = true;
        });
    }

    nextQuestion() {
        this.currentIndex++;
        this.showNextQuestion();
    }

    updateProgress() {
        document.getElementById('current').textContent = this.currentIndex + 1;
        document.getElementById('total').textContent = this.words.length;
        document.getElementById('correct').textContent = this.correctCount;
        document.getElementById('wrong').textContent = this.wrongCount;
    }

    showResults() {
        document.getElementById('question').textContent = 'Игра завершена!';
        document.getElementById('options').innerHTML = '';
        document.getElementById('result').className = 'alert alert-info';
        document.getElementById('result').textContent = 
            `Результат: ${this.correctCount} правильных из ${this.words.length}`;
        document.getElementById('result').style.display = 'block';
        document.getElementById('sound-btn').style.display = 'none';
        document.getElementById('next-btn').style.display = 'none';
    }

    toggleLanguage() {
        this.isEnglishToRussian = !this.isEnglishToRussian;
        this.startGame();
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

let app;

function speakWord() {
    if (app && app.currentWord) {
        const word = app.currentWord.english;
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        speechSynthesis.speak(utterance);
    }
}

function nextQuestion() {
    app.nextQuestion();
}

function toggleLanguage() {
    app.toggleLanguage();
}

document.addEventListener('DOMContentLoaded', () => {
    app = new EnglishLearningApp();
});