let cards = [];
let currentIndex = 0;
let answered = false;

let correctCount = 0;
let totalCount = 0;

let currentCsv = null;

// ------------------ ŁADOWANIE KART ------------------

async function loadCards(csvFile) {
    currentCsv = csvFile;
    updateCurrentCsvLabel();

    try {
        const resp = await fetch(csvFile);
        const text = await resp.text();

        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const dataLines = lines.slice(1); // pomijamy naglowek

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
        document.getElementById('card-content').textContent =
            'Blad podczas wczytywania ' + csvFile;
        document.getElementById('counter').textContent = '';
    }
}

function shuffleCards() {
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
}

// ------------------ WYSWIETLANIE ------------------

function renderCard() {
    if (cards.length === 0) return;

    const card = cards[currentIndex];
    const contentEl = document.getElementById('card-content');
    const counterEl = document.getElementById('counter');

    contentEl.textContent = card.pytanie;
    counterEl.textContent = `Pytanie ${currentIndex + 1} / ${cards.length}`;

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

function updateCurrentCsvLabel() {
    const el = document.getElementById('currentCsvLabel');
    if (!el) return;
    el.textContent = currentCsv || 'brak';
}

// ------------------ LOGIKA ODPOWIEDZI ------------------

function handleAnswer(choice) {
    if (cards.length === 0) return;
    if (answered) return;

    const card = cards[currentIndex];
    const correct = card.odpowiedz;

    const btnTak = document.getElementById('btnTak');
    const btnNie = document.getElementById('btnNie');

    totalCount++;
    if (choice === correct) {
        correctCount++;
    }

    btnTak.disabled = true;
    btnNie.disabled = true;
    answered = true;

    // podswietlenie poprawnej
    if (correct === 'TAK') {
        btnTak.classList.add('correct');
    } else {
        btnNie.classList.add('correct');
    }

    // jesli bledna – kliknieta na czerwono
    if (choice !== correct) {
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

// ------------------ WYBÓR ZESTAWU ------------------

function showDatasetSelect() {
    const box = document.getElementById('dataset-select');
    if (!box) return;
    box.classList.remove('hidden');
}

function hideDatasetSelect() {
    const box = document.getElementById('dataset-select');
    if (!box) return;
    box.classList.add('hidden');
}

function initDatasetSelect() {
    const saved = localStorage.getItem('selectedCsv');
    if (saved) {
        // mamy zapisany wybor – ladujemy od razu
        loadCards(saved);
    } else {
        // pierwszy raz – pokaz panel wyboru
        showDatasetSelect();
    }

    const container = document.getElementById('dataset-select');
    if (container) {
        container.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-csv]');
            if (!btn) return;
            const csv = btn.getAttribute('data-csv');
            localStorage.setItem('selectedCsv', csv);
            hideDatasetSelect();
            loadCards(csv);
        });
    }

    const changeBtn = document.getElementById('changeSetBtn');
    if (changeBtn) {
        changeBtn.addEventListener('click', () => {
            // pozwalamy zmienic zestaw
            localStorage.removeItem('selectedCsv');
            showDatasetSelect();
        });
    }
}

// ------------------ INIT ------------------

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

    initDatasetSelect();
});
