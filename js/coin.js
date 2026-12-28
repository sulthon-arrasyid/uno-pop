// ==========================================
// Lempar Koin (sisi Angka atau Gambar)
// ==========================================
(() => {
    const COIN_KEY = 'unoPopCoin';
    const FLIP_MS = 900; // sama dengan durasi .coin.rolling di css/style.css
    const LAND_SOUND_AT = 0.88; // detik saat koin mendarat di coin.mpeg, pas dengan akhir FLIP_MS
    const FULL_TURNS = 4;
    const SIDES = {
        angka: { label: 'Angka', angle: 0 },
        gambar: { label: 'Gambar', angle: 180 }
    };

    const stage = document.getElementById('coin-stage');
    const coinEl = document.getElementById('coin');
    const sideText = document.getElementById('coin-side');
    const result = document.getElementById('coin-result');
    const btnFlip = document.getElementById('btn-flip');

    // side null berarti belum dilempar
    const coin = { side: null };
    let flipTimer = null;

    function save() {
        try {
            localStorage.setItem(COIN_KEY, JSON.stringify(coin));
        } catch (error) {
            console.warn('Koin tidak bisa disimpan, lanjut tanpa simpanan.', error);
        }
    }

    function load() {
        try {
            const data = JSON.parse(localStorage.getItem(COIN_KEY));
            if (data && Object.keys(SIDES).includes(data.side)) coin.side = data.side;
        } catch (error) {
            console.warn('Simpanan koin tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    function render() {
        coinEl.classList.toggle('empty', !coin.side);
        coinEl.style.setProperty('--to', `${coin.side ? SIDES[coin.side].angle : 0}deg`);
        sideText.textContent = coin.side ? SIDES[coin.side].label : '—';
    }

    function flip() {
        if (flipTimer) return; // ketukan ganda tidak melempar dua kali

        // Hasil ditentukan dan disimpan di awal; animasi hanya menunda tampilannya
        const fromAngle = coin.side ? SIDES[coin.side].angle : 0;
        coin.side = Math.random() < 0.5 ? 'angka' : 'gambar';
        save();
        // Getar dibungkus rAF agar tidak memblokir audio di Android PWA
        if (navigator.vibrate) requestAnimationFrame(() => navigator.vibrate([30, 60, 30, 60, 50]));

        const finish = () => {
            flipTimer = null;
            render();
            result.textContent = `Hasil: ${sideText.textContent}.`;
        };

        result.textContent = '';
        coinEl.classList.remove('rolling');
        void coinEl.offsetWidth; // paksa reflow agar animasi berulang

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            coinEl.classList.add('rolling');
            playAudioSafe(sfxCoin, LAND_SOUND_AT); // hasil langsung tampil, jadi cukup bunyi mendarat
            return;
        }

        render();
        sideText.textContent = '…';
        // Berputar dari sisi yang sedang tampil ke sisi hasil
        coinEl.style.setProperty('--from', `${fromAngle}deg`);
        coinEl.style.setProperty('--to', `${FULL_TURNS * 360 + SIDES[coin.side].angle}deg`);
        coinEl.classList.add('rolling');
        playAudioSafe(sfxCoin); // playAudioSafe dan sfxCoin berasal dari js/app.js
        flipTimer = setTimeout(finish, FLIP_MS);
    }

    btnFlip.addEventListener('click', flip);
    stage.addEventListener('click', flip);

    load();
    render();
})();
