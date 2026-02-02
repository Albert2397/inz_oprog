let cards = [];
let currentIndex = 0;
let answered = false;

let correctCount = 0;
let totalCount = 0;

async function loadCards() {
    try {
        const resp = await fetch('master_questions.csv');
        const text = await resp.text();

        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

        // zakladamy naglowek: pytanie;odpowiedz
        const dataLines = lines.slice(1);

        cards = dataLines.map(line => {
            const parts = line.split(';');
            const pytanie = (parts[0] || '').trim();
            const odpowiedz = (parts[1] || '').trim().toUpperCase();
            return { pytanie, odpowiedz };
        }).filter(c => c.pytanie.length > 0 && (c.odpowiedz === 'TAK' || c.odpowiedz === 'NIE'));

        if (cards.length === 0) {
            document.getElementById('card-content').textContent = 'Brak kart w pliku.';
            document.getElementById('counter').textContent = '';
            return;
        }

        shuffleCards();
        currentIndex = 0;
        answered = false;
        correctCount = 0;
        totalCount = 0;
        renderCard();
        updateScore();
    } catch (e) {
        console.error(e);
        document.getElementById('card-content').textContent = 'Blad podczas wczytywania master_questions.csv';
        document.getElementById('counter').textContent = '';
    }
}

function shuffleCards() {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
}

function renderCard() {
    if (cards.length === 0) return;

    const card = cards[currentIndex];
    const contentEl = document.getElementById('card-content');
    const counterEl = document.getElementById('counter');

    contentEl.textContent = card.pytanie;
    counterEl.textContent = `Pytanie ${currentIndex + 1} / ${cards.length}`;

    // reset przyciskow TAK/NIE
    const btnTak = document.getElementById('btnTak');
    const btnNie = document.getElementById('btnNie');
    btnTak.classList.remove('correct', 'incorrect');
    btnNie.classList.remove('correct', 'incorrect');

    btnTak.disabled = false;
    btnNie.disabled = false;

    answered = false;
}

function updateScore() {
    const scoreEl = document.getElementById('score');
    const percent = totalCount === 0 ? 0 : Math.round((correctCount / totalCount) * 100);
    scoreEl.textContent = `Poprawne: ${correctCount} / ${totalCount} (${percent}%)`;
}

function handleAnswer(choice) {
    if (cards.length === 0) return;
    if (answered) return; // zeby nie klikac kilka razy

    const card = cards[currentIndex];
    const correct = card.odpowiedz; // 'TAK' lub 'NIE'

    const btnTak = document.getElementById('btnTak');
    const btnNie = document.getElementById('btnNie');

    // zliczanie wyniku
    totalCount++;
    if (choice === correct) {
        correctCount++;
    }

    // blokujemy przyciski na ta kartke
    btnTak.disabled = true;
    btnNie.disabled = true;
    answered = true;

    // kolorujemy
    if (correct === 'TAK') {
        btnTak.classList.add('correct');
        btnNie.classList.remove('correct', 'incorrect');
    } else {
        btnNie.classList.add('correct');
        btnTak.classList.remove('correct', 'incorrect');
    }

    if (choice !== correct) {
        // zla odpowiedz -> klikniety na czerwono
        if (choice === 'TAK') {
            btnTak.classList.add('incorrect');
        } else {
            btnNie.classList.add('incorrect');
        }
    }

    updateScore();
}

function nextQuestion() {
    if (cards.length === 0) return;
    currentIndex = (currentIndex + 1) % cards.length;
    renderCard();
}

function resetScore() {
    correctCount = 0;
    totalCount = 0;
    updateScore();
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('btnTak').addEventListener('click', () => handleAnswer('TAK'));
    document.getElementById('btnNie').addEventListener('click', () => handleAnswer('NIE'));
    document.getElementById('nextBtn').addEventListener('click', nextQuestion);
    document.getElementById('shuffleBtn').addEventListener('click', () => {
        shuffleCards();
        currentIndex = 0;
        renderCard();
    });
    document.getElementById('resetBtn').addEventListener('click', resetScore);

    loadCards();
});
