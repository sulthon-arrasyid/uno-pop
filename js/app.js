// ==========================================
// 1. Inisialisasi Audio (Dengan Pengaman)
// ==========================================
const sfxDraw = new Audio('assets/audio/draw.mpeg');
const sfxPop = new Audio('assets/audio/pop.mpeg');
const sfxUno = new Audio('assets/audio/uno.mpeg');
const sfxDiceOne = new Audio('assets/audio/dice-one.mpeg');
const sfxDiceMany = new Audio('assets/audio/dice-many.mpeg');
const sfxCoin = new Audio('assets/audio/coin.mpeg');
const sfxShuffle = new Audio('assets/audio/shuffle.mpeg');
const sfxAttackPress = new Audio('assets/audio/attack-press.mpeg');
const sfxAttackFew = new Audio('assets/audio/attack-few.mpeg');
const sfxAttackMany = new Audio('assets/audio/attack-many.mpeg');
const allSfx = [
    sfxDraw, sfxPop, sfxUno, sfxDiceOne, sfxDiceMany, sfxCoin, sfxShuffle,
    sfxAttackPress, sfxAttackFew, sfxAttackMany
];

// Bisukan semua suara aplikasi (getaran tetap jalan); pilihan diingat antar kunjungan
const MUTE_KEY = 'unoPopMuted';
let isMuted = false;
try {
    isMuted = localStorage.getItem(MUTE_KEY) === 'true';
} catch (error) {
    console.warn('Pilihan suara tidak bisa dibaca, suara menyala.', error);
}

function renderMuteButtons() {
    document.querySelectorAll('[data-mute]').forEach(btn => {
        btn.classList.toggle('is-muted', isMuted);
        btn.setAttribute('aria-pressed', String(isMuted));
    });
}

document.querySelectorAll('[data-mute]').forEach(btn => {
    btn.addEventListener('click', () => {
        isMuted = !isMuted;
        if (isMuted) allSfx.forEach(sfx => sfx.pause());
        try {
            localStorage.setItem(MUTE_KEY, String(isMuted));
        } catch (error) {
            console.warn('Pilihan suara tidak bisa disimpan.', error);
        }
        renderMuteButtons();
    });
});
renderMuteButtons();

// Fungsi pembantu agar error audio lokal tidak membuat web crash
function playAudioSafe(audioElement, startAt = 0) {
    if (isMuted) return;
    audioElement.currentTime = startAt;
    audioElement.play().catch(error => {
        console.warn("Audio belum siap atau file tidak ditemukan, abaikan.", error);
    });
}

// ==========================================
// 2. Deklarasi State & Variabel Global
// ==========================================
const STORAGE_KEY = 'unoPopSaveData';

// Daftar kartu yang sah — dipakai untuk membuat deck dan memeriksa data simpanan
const CARDS = {
    plus0: { type: 'safe', value: 0, label: '+0', color: 'green' },
    plus1: { type: 'safe', value: 1, label: '+1', color: 'green' },
    plus2: { type: 'safe', value: 2, label: '+2', color: 'green' },
    plus3: { type: 'safe', value: 3, label: '+3', color: 'green' },
    pop1: { type: 'pop', value: 1, label: 'POP! +1', color: 'red' },
    pop2: { type: 'pop', value: 2, label: 'POP! +2', color: 'red' },
    uno: { type: 'uno', value: 0, label: 'UNO!', color: 'gold' }
};

const STATUS_TYPES = ['ready', 'safe', 'danger', 'warning'];

const state = {
    deck: [],
    drawnCards: [],
    accumulation: 0,
    activeCard: null,
    isGameOver: false,
    statusText: 'Siap bermain',
    statusType: 'ready'
};

const DOM = {
    deckCount: document.getElementById('deck-count'),
    accumCount: document.getElementById('accum-count'),
    gameStatus: document.getElementById('game-status'),
    activeCard: document.getElementById('active-card'),
    activeCardValue: document.getElementById('active-card-value'),
    btnDraw: document.getElementById('btn-draw'),
    btnReset: document.getElementById('btn-reset'),
    btnToggleSettings: document.getElementById('btn-toggle-settings'),
    btnDefaultDeck: document.getElementById('btn-default-deck'),
    btnSaveDeck: document.getElementById('btn-save-deck'),
    deckBuilderPanel: document.getElementById('deck-builder-panel'),
    historyList: document.getElementById('history-list'),
    historyCount: document.getElementById('history-count'),
    appContainer: document.querySelector('.app-container')
};

// ==========================================
// Efek Confetti (hand-rolled, tanpa dependency)
// ==========================================
function fireConfetti() {
    // Hormati preferensi reduce-motion (CSS tidak bisa menghentikan animasi canvas)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const rect = DOM.activeCard.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    // Palet condong ke emas (momen UNO!)
    const colors = ['#F2B705', '#FFD400', '#F2B705', '#FFD400', '#1FA35A', '#E23B3B'];

    const parts = Array.from({ length: 100 }, () => ({
        x: ox, y: oy,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() * -12) - 4,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        size: 5 + Math.random() * 6,
        color: colors[(Math.random() * colors.length) | 0]
    }));

    const start = performance.now();
    const DURATION = 1600;
    let raf;
    let last = start;

    function frame(now) {
        const t = now - start;
        // Langkah relatif terhadap 60fps agar kecepatan sama di layar 90/120Hz
        const dt = Math.min(3, Math.max(0, (now - last) / (1000 / 60)));
        last = now;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        parts.forEach(p => {
            p.vy += 0.35 * dt;      // gravitasi
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.r += p.vr * dt;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.r);
            ctx.globalAlpha = Math.max(0, 1 - t / DURATION);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });
        if (t < DURATION) {
            raf = requestAnimationFrame(frame);
        } else {
            cancelAnimationFrame(raf);
            canvas.remove();   // bersihkan — hindari kebocoran
        }
    }
    raf = requestAnimationFrame(frame);
}

// ==========================================
// 3. Sistem LocalStorage
// ==========================================
// Penyimpanan bisa diblokir browser atau penuh — permainan harus tetap berjalan
function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
        console.warn('Permainan tidak bisa disimpan, lanjut tanpa simpanan.', error);
    }
}

function isValidCard(card) {
    return !!card && Object.values(CARDS).some(known =>
        Object.keys(known).every(key => card[key] === known[key])
    );
}

// Data simpanan hanya sah jika permainan benar-benar bisa dilanjutkan
function isValidSave(data) {
    return !!data
        && Array.isArray(data.deck) && data.deck.every(isValidCard)
        && Array.isArray(data.drawnCards) && data.drawnCards.every(isValidCard)
        && Number.isInteger(data.accumulation) && data.accumulation >= 0
        && (data.drawnCards.length === 0 ? data.activeCard === null : isValidCard(data.activeCard))
        && typeof data.isGameOver === 'boolean'
        && (data.isGameOver || data.deck.length > 0)
        && typeof data.statusText === 'string'
        && STATUS_TYPES.includes(data.statusType);
}

// Mengembalikan false jika tidak ada simpanan atau isinya rusak, agar game baru dimulai
function loadState() {
    let data;
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (!savedData) return false;
        data = JSON.parse(savedData);
    } catch (error) {
        console.warn('Data simpanan rusak atau tidak bisa dibaca, memulai game baru.', error);
        return false;
    }

    if (!isValidSave(data)) {
        console.warn('Data simpanan tidak valid, memulai game baru.');
        return false;
    }

    Object.assign(state, data);
    return true;
}

// ==========================================
// 4. Logika Pembuatan Deck Custom
// ==========================================
// Angka yang diketik langsung bisa di luar batas input, jadi batasi ke [0, max]
function clampQty(input, value) {
    const max = parseInt(input.max, 10) || 30;
    return Math.min(max, Math.max(0, parseInt(value, 10) || 0));
}

function readQty(id) {
    const input = document.getElementById(id);
    return clampQty(input, input.value);
}

function buildCustomDeck() {
    const qtyPlus1 = readQty('input-plus1');
    const qtyPlus2 = readQty('input-plus2');
    const qtyPlus3 = readQty('input-plus3');
    const qtyPop1 = readQty('input-pop1');
    const qtyPop2 = readQty('input-pop2');
    const qtyUno = readQty('input-uno');

    const newDeck = [];
    
    // Minimal 1 kartu +0 sebagai standar aman
    newDeck.push(CARDS.plus0);
    
    for(let i=0; i<qtyPlus1; i++) newDeck.push(CARDS.plus1);
    for(let i=0; i<qtyPlus2; i++) newDeck.push(CARDS.plus2);
    for(let i=0; i<qtyPlus3; i++) newDeck.push(CARDS.plus3);
    for(let i=0; i<qtyPop1; i++) newDeck.push(CARDS.pop1);
    for(let i=0; i<qtyPop2; i++) newDeck.push(CARDS.pop2);
    for(let i=0; i<qtyUno; i++) newDeck.push(CARDS.uno);

    return newDeck;
}

// Samakan input dengan kartu dalam ronde berjalan (setelah refresh, simpan, atau batal mengatur)
function restoreDeckInputs() {
    const cards = [...state.deck, ...state.drawnCards];
    ['plus1', 'plus2', 'plus3', 'pop1', 'pop2', 'uno'].forEach(key => {
        document.getElementById(`input-${key}`).value =
            cards.filter(card => card.label === CARDS[key].label).length;
    });
}

// Bandingkan isi dua deck tanpa memedulikan urutan kartu
function isSameDeck(a, b) {
    const contents = cards => cards.map(card => card.label).sort().join();
    return contents(a) === contents(b);
}

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ==========================================
// 5. Logika Utama Permainan
// ==========================================
function initGame() {
    // Lanjutkan permainan tersimpan jika ada, selain itu mulai dengan deck dari pengaturan
    if (loadState()) {
        restoreDeckInputs();
        render();
        return;
    }
    startRound(buildCustomDeck());
}

function startRound(cards) {
    state.deck = shuffleArray(cards);
    state.drawnCards = [];
    state.accumulation = 0;
    state.activeCard = null;
    state.isGameOver = false;
    state.statusText = 'Siap bermain';
    state.statusType = 'ready';

    saveState();
    render();
}

function drawCard() {
    if (state.isGameOver || state.deck.length === 0) return;

    const card = state.deck.pop();
    
    // Haptic Feedback (Getar HP) — dibungkus rAF agar tidak blokir audio di Android PWA
    if (navigator.vibrate) {
        requestAnimationFrame(() => navigator.vibrate(card.type === 'safe' ? 50 : 200));
    }

    // Mainkan Audio dengan fungsi pengaman
    if (card.type === 'safe') playAudioSafe(sfxDraw);
    else if (card.type === 'pop') playAudioSafe(sfxPop);
    else if (card.type === 'uno') playAudioSafe(sfxUno);

    state.drawnCards.push(card);
    state.activeCard = card;

    // Kalkulasi Logika Permainan
    if (card.type === 'safe') {
        state.accumulation += card.value;
        state.statusText = 'AMAN';
        state.statusType = 'safe';
        
        if (state.deck.length === 0) {
            state.statusText = 'Deck habis — Round selesai';
            state.statusType = 'ready';
            state.isGameOver = true;
        }
    } 
    else if (card.type === 'pop') {
        const penalty = state.accumulation + card.value;
        state.statusText = `POP! — Ambil ${penalty} kartu!`;
        state.statusType = 'danger';
        state.isGameOver = true;
    } 
    else if (card.type === 'uno') {
        state.statusText = 'UNO! — Buang kartu hingga sisa 1!';
        state.statusType = 'warning';
        state.isGameOver = true;
    }

    saveState();

    render();
    
    // Animasi Muncul Kartu
    DOM.activeCard.classList.remove('animate-flip');
    void DOM.activeCard.offsetWidth; // Trigger reflow animasi
    DOM.activeCard.classList.add('animate-flip');

    // Efek "momen besar"
    if (card.type === 'pop') {
        // Goyangan layar (retrigger via reflow, seperti flip)
        DOM.appContainer.classList.remove('shake');
        void DOM.appContainer.offsetWidth;
        DOM.appContainer.classList.add('shake');
    } else if (card.type === 'uno') {
        fireConfetti();
    }
}

// ==========================================
// 6. UI Renderer
// ==========================================
function render() {
    DOM.deckCount.textContent = `${state.deck.length} / ${state.deck.length + state.drawnCards.length}`;
    DOM.accumCount.textContent = state.accumulation;
    DOM.gameStatus.textContent = state.statusText;
    DOM.gameStatus.className = `status-message ${state.statusType}`;

    if (state.activeCard) {
        DOM.activeCard.className = `card ${state.activeCard.color}`;
        DOM.activeCardValue.innerHTML = state.activeCard.label.replace(' ', '<br>');
    } else {
        DOM.activeCard.className = 'card empty';
        DOM.activeCardValue.innerHTML = '?';
    }

    DOM.btnDraw.disabled = state.isGameOver || state.deck.length === 0;
    DOM.historyCount.textContent = state.drawnCards.length;
    DOM.historyList.innerHTML = '';
    
    state.drawnCards.forEach((c, i) => {
        const span = document.createElement('span');
        span.className = `history-item ${c.color}`;
        // Hanya chip terbaru yang beranimasi masuk (render() membangun ulang seluruh daftar)
        if (i === state.drawnCards.length - 1 && state.activeCard) {
            span.classList.add('chip-in');
        }
        span.textContent = c.label;
        DOM.historyList.appendChild(span);
    });
}

// ==========================================
// 7. Event Listeners & Bootstrapping
// ==========================================

// Label tombol pengaturan mengikuti status panel (buka/tutup)
function setPanelLabel(open) {
    DOM.btnToggleSettings.setAttribute('aria-label', open ? 'Tutup pengaturan' : 'Atur deck custom');
    DOM.btnToggleSettings.setAttribute('aria-expanded', String(open));
    DOM.btnToggleSettings.classList.toggle('is-active', open);
}

// Buka/tutup panel via class (bukan inline display)
function setPanelOpen(open) {
    DOM.deckBuilderPanel.classList.toggle('is-open', open);
    DOM.deckBuilderPanel.inert = !open; // panel tertutup tidak boleh menerima fokus keyboard
    setPanelLabel(open);
}

// Tombol Panel Setting — menutup tanpa menyimpan membatalkan perubahan
DOM.btnToggleSettings.addEventListener('click', () => {
    const open = !DOM.deckBuilderPanel.classList.contains('is-open');
    if (!open) restoreDeckInputs();
    setPanelOpen(open);
});

// Tombol Reset Deck — kembalikan angka ke jumlah awal di index.html; baru berlaku setelah Simpan
DOM.btnDefaultDeck.addEventListener('click', () => {
    DOM.deckBuilderPanel.querySelectorAll('input').forEach(input => {
        input.value = input.defaultValue;
    });
});

// Tombol Simpan — ronde baru hanya dimulai jika isi deck berubah
DOM.btnSaveDeck.addEventListener('click', () => {
    const newDeck = buildCustomDeck();
    if (!isSameDeck(newDeck, [...state.deck, ...state.drawnCards])) startRound(newDeck);
    restoreDeckInputs(); // tampilkan jumlah yang benar-benar dipakai
    setPanelOpen(false);
});

// Tombol stepper +/- (delegasi) — ubah nilai input yang sama dengan clamp [0, max]
DOM.deckBuilderPanel.addEventListener('click', (e) => {
    const btn = e.target.closest('.step');
    if (!btn) return;
    const input = document.getElementById(btn.dataset.target);
    if (!input) return;
    const step = parseInt(btn.dataset.step, 10) || 0;
    input.value = clampQty(input, readQty(input.id) + step);
});

// Tombol Main & Ulangi
DOM.btnDraw.addEventListener('click', drawCard);
DOM.activeCard.addEventListener('click', drawCard);
// Ulangi mengocok ulang kartu ronde ini; pengaturan yang belum disimpan tidak ikut terpakai
DOM.btnReset.addEventListener('click', () => startRound([...state.deck, ...state.drawnCards]));

// Mulai Game
DOM.deckBuilderPanel.inert = true;
initGame();

// Registrasi PWA (Abaikan pesan error jika sw.js belum ada di lokal)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .catch(err => console.log('Info: Service Worker tidak aktif di local mode.', err));
    });
}