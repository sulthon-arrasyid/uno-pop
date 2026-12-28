// ==========================================
// Lempar Dadu (dadu bersisi enam)
// ==========================================
(() => {
    const DICE_KEY = 'unoPopDice';
    const MAX_DICE = 6;
    const ROLL_MS = 500;

    // Posisi titik tiap sisi, dalam viewBox 100x100
    const PIPS = {
        1: [[50, 50]],
        2: [[27, 27], [73, 73]],
        3: [[27, 27], [50, 50], [73, 73]],
        4: [[27, 27], [73, 27], [27, 73], [73, 73]],
        5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
        6: [[27, 25], [73, 25], [27, 50], [73, 50], [27, 75], [73, 75]]
    };

    const counts = document.getElementById('dice-counts');
    const stage = document.getElementById('dice-stage');
    const total = document.getElementById('dice-total');
    const result = document.getElementById('dice-result');
    const btnRoll = document.getElementById('btn-roll');

    // values kosong berarti belum dilempar
    const dice = { count: 2, values: [] };
    let rollTimers = null;

    function save() {
        try {
            localStorage.setItem(DICE_KEY, JSON.stringify(dice));
        } catch (error) {
            console.warn('Dadu tidak bisa disimpan, lanjut tanpa simpanan.', error);
        }
    }

    function isBetween(value, min, max) {
        return Number.isInteger(value) && value >= min && value <= max;
    }

    function load() {
        try {
            const data = JSON.parse(localStorage.getItem(DICE_KEY));
            if (!data || !isBetween(data.count, 1, MAX_DICE) || !Array.isArray(data.values)) return;
            dice.count = data.count;
            if (data.values.length === data.count && data.values.every(v => isBetween(v, 1, 6))) {
                dice.values = data.values;
            }
        } catch (error) {
            console.warn('Simpanan dadu tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    function randomValues() {
        return Array.from({ length: dice.count }, () => Math.floor(Math.random() * 6) + 1);
    }

    function faceSvg(value) {
        const pips = PIPS[value].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5"/>`).join('');
        return `<svg viewBox="0 0 100 100">${pips}</svg>`;
    }

    function showFaces(values) {
        [...stage.children].forEach((die, i) => {
            die.innerHTML = faceSvg(values[i]);
        });
    }

    function render() {
        const rolled = dice.values.length > 0;
        stage.dataset.count = dice.count;
        stage.innerHTML = `<div class="die${rolled ? '' : ' empty'}">?</div>`.repeat(dice.count);
        if (rolled) showFaces(dice.values);

        total.textContent = rolled ? dice.values.reduce((sum, v) => sum + v, 0) : '—';
        counts.querySelectorAll('button').forEach(btn => {
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.count) === dice.count));
        });
    }

    function stopRolling() {
        if (!rollTimers) return;
        clearInterval(rollTimers.faces);
        clearTimeout(rollTimers.end);
        rollTimers = null;
    }

    function roll() {
        if (rollTimers) return; // ketukan ganda tidak melempar dua kali

        // Hasil ditentukan dan disimpan di awal; animasi hanya menunda tampilannya
        dice.values = randomValues();
        save();
        // playAudioSafe dan sfx* berasal dari js/app.js
        playAudioSafe(dice.count > 1 ? sfxDiceMany : sfxDiceOne);
        // Getar dibungkus rAF agar tidak memblokir audio di Android PWA
        if (navigator.vibrate) requestAnimationFrame(() => navigator.vibrate([30, 60, 30, 60, 50]));

        const finish = () => {
            stopRolling();
            render();
            result.textContent = `Hasil: ${dice.values.join(', ')}. Total ${total.textContent}.`;
        };

        result.textContent = '';
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            [...stage.children].forEach(die => die.classList.add('rolling'));
            return;
        }

        render();
        total.textContent = '…';
        showFaces(randomValues());
        [...stage.children].forEach(die => die.classList.add('rolling'));
        rollTimers = {
            faces: setInterval(() => showFaces(randomValues()), 80),
            end: setTimeout(finish, ROLL_MS)
        };
    }

    counts.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || Number(btn.dataset.count) === dice.count) return;
        stopRolling();
        dice.count = Number(btn.dataset.count);
        dice.values = [];
        result.textContent = '';
        save();
        render();
    });

    btnRoll.addEventListener('click', roll);
    stage.addEventListener('click', roll);

    load();
    render();
})();
