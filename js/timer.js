// ==========================================
// Timer Giliran
// ==========================================
(() => {
    const TIMER_KEY = 'unoPopTimer';
    const DURATIONS = [15, 30, 60, 90, 120];
    const WARN_SECONDS = 5;
    const MIN_CUSTOM = 5;
    const MAX_CUSTOM = 59 * 60 + 59;

    const presets = document.getElementById('timer-presets');
    const btnCustom = document.getElementById('btn-timer-custom');
    const customPanel = document.getElementById('timer-custom');
    const inputMinutes = document.getElementById('input-timer-minutes');
    const inputSeconds = document.getElementById('input-timer-seconds');
    const dial = document.getElementById('timer-dial');
    const ring = document.getElementById('timer-ring');
    const digits = document.getElementById('timer-digits');
    const hint = document.getElementById('timer-hint');
    const status = document.getElementById('timer-status');
    const btnMain = document.getElementById('btn-timer-main');
    const btnPause = document.getElementById('btn-timer-pause');

    // phase: idle | running | paused | done
    // Sisa waktu dihitung dari jam (endsAt), jadi tetap tepat walau halaman sempat tertidur
    // customSeconds tetap diingat saat pemain kembali ke pilihan bawaan
    const timer = { duration: 60, isCustom: false, customSeconds: 180, phase: 'idle', endsAt: 0, left: 0 };
    let ticker = null;
    let lastSecond = null;

    // --- Suara (dibuat langsung, tanpa file audio) ---
    let audio = null;

    // Browser hanya mengizinkan suara setelah ketukan, jadi dipanggil dari tombol
    function unlockAudio() {
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            if (audio.state !== 'running') audio.resume().catch(() => {});
        } catch (error) {
            console.warn('Suara timer tidak tersedia, abaikan.', error);
        }
    }

    function beep(frequency, delay, length) {
        if (!audio || isMuted) return; // isMuted berasal dari js/app.js
        const start = audio.currentTime + delay;
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.type = 'triangle';
        tone.frequency.value = frequency;
        volume.gain.setValueAtTime(0.0001, start);
        volume.gain.exponentialRampToValueAtTime(0.5, start + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(volume).connect(audio.destination);
        tone.start(start);
        tone.stop(start + length);
    }

    // --- Layar tetap menyala selama timer berjalan (jika didukung) ---
    let wakeLock = null;

    async function updateWakeLock() {
        const wanted = timer.phase === 'running' && document.visibilityState === 'visible';
        try {
            if (wanted && !wakeLock && navigator.wakeLock) {
                const lock = await navigator.wakeLock.request('screen');
                if (timer.phase !== 'running' || wakeLock) {
                    lock.release();
                    return;
                }
                wakeLock = lock;
                lock.addEventListener('release', () => {
                    if (wakeLock === lock) wakeLock = null;
                });
            } else if (!wanted && wakeLock) {
                const lock = wakeLock;
                wakeLock = null;
                await lock.release();
            }
        } catch (error) {
            console.warn('Layar tidak bisa ditahan menyala, abaikan.', error);
        }
    }

    // --- Penyimpanan: hanya pilihan durasi ---
    function isValidCustom(seconds) {
        return Number.isInteger(seconds) && seconds >= MIN_CUSTOM && seconds <= MAX_CUSTOM;
    }

    function save() {
        try {
            localStorage.setItem(TIMER_KEY, JSON.stringify({
                duration: timer.duration,
                isCustom: timer.isCustom,
                customSeconds: timer.customSeconds
            }));
        } catch (error) {
            console.warn('Durasi timer tidak bisa disimpan.', error);
        }
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(TIMER_KEY));
            if (!saved) return;
            if (isValidCustom(saved.customSeconds)) timer.customSeconds = saved.customSeconds;
            if (saved.isCustom === true) {
                timer.isCustom = true;
                timer.duration = timer.customSeconds;
            } else if (DURATIONS.includes(saved.duration)) {
                timer.duration = saved.duration;
            }
        } catch (error) {
            console.warn('Durasi timer tidak bisa dibaca, pakai bawaan.', error);
        }
    }

    // --- Tampilan ---
    function msLeft() {
        if (timer.phase === 'running') return Math.max(0, timer.endsAt - Date.now());
        if (timer.phase === 'paused') return timer.left;
        return timer.phase === 'done' ? 0 : timer.duration * 1000;
    }

    function formatTime(seconds) {
        return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }

    // Waktu yang sangat pendek diperingatkan di sepertiga akhir, bukan sepanjang giliran
    function warnSeconds() {
        return Math.min(WARN_SECONDS, Math.ceil(timer.duration / 3));
    }

    function renderTime() {
        const ms = msLeft();
        const seconds = Math.ceil(ms / 1000);
        digits.textContent = formatTime(seconds);
        // Lingkaran penuh digambar tanpa putus-putus agar tidak ada garis sambungan
        const percent = (ms / (timer.duration * 1000)) * 100;
        ring.style.strokeDasharray = percent === 100 ? 'none' : `${percent} 200`;
        dial.classList.toggle('is-low', timer.phase !== 'idle' && seconds <= warnSeconds());
        dial.classList.toggle('is-done', timer.phase === 'done');
    }

    function render() {
        const { phase } = timer;
        presets.querySelectorAll('button').forEach(btn => {
            const selected = btn === btnCustom
                ? timer.isCustom
                : !timer.isCustom && Number(btn.dataset.seconds) === timer.duration;
            btn.setAttribute('aria-pressed', String(selected));
        });
        customPanel.hidden = !timer.isCustom;
        customPanel.querySelectorAll('.step').forEach(btn => {
            btn.disabled = !isValidCustom(timer.customSeconds + Number(btn.dataset.shift));
        });
        btnMain.textContent = phase === 'idle' ? 'Mulai' : 'Giliran Berikutnya';
        btnPause.textContent = phase === 'paused' ? 'Lanjut' : 'Jeda';
        btnPause.disabled = phase === 'idle' || phase === 'done';
        hint.textContent = {
            idle: 'Ketuk untuk mulai',
            running: 'Ketuk untuk giliran berikutnya',
            paused: 'Dijeda',
            done: 'Waktu habis!'
        }[phase];
        renderTime();
    }

    // Terpisah dari render() agar angka yang sedang diketik tidak ditimpa
    function renderCustomInputs() {
        inputMinutes.value = Math.floor(timer.customSeconds / 60);
        inputSeconds.value = timer.customSeconds % 60;
    }

    // --- Jalannya waktu ---
    function setPhase(phase) {
        timer.phase = phase;
        clearInterval(ticker);
        ticker = phase === 'running' ? setInterval(tick, 100) : null;
        updateWakeLock();
        render();
    }

    function tick() {
        const ms = msLeft();
        if (ms === 0) {
            setPhase('done');
            status.textContent = 'Waktu habis!';
            beep(880, 0, 0.18);
            beep(880, 0.24, 0.18);
            beep(1175, 0.48, 0.5);
            if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]);
            return;
        }
        const second = Math.ceil(ms / 1000);
        if (second !== lastSecond && second <= warnSeconds()) beep(660, 0, 0.08);
        lastSecond = second;
        renderTime();
    }

    function run(ms) {
        unlockAudio();
        timer.endsAt = Date.now() + ms;
        lastSecond = Math.ceil(ms / 1000);
        status.textContent = '';
        setPhase('running');
    }

    function startTurn() {
        renderCustomInputs();
        if (customPanel.contains(document.activeElement)) document.activeElement.blur(); // tutup keyboard ponsel
        run(timer.duration * 1000);
    }

    function togglePause() {
        if (timer.phase === 'paused') {
            run(timer.left);
        } else if (timer.phase === 'running') {
            timer.left = msLeft();
            setPhase('paused');
        }
    }

    // --- Pilihan waktu: mengganti waktu membatalkan hitungan yang berjalan ---
    function setDuration(seconds, isCustom) {
        if (seconds === timer.duration && isCustom === timer.isCustom) return;
        timer.duration = seconds;
        timer.isCustom = isCustom;
        if (isCustom) timer.customSeconds = seconds;
        status.textContent = '';
        save();
        setPhase('idle');
    }

    function readCustomInputs() {
        const minutes = parseInt(inputMinutes.value, 10) || 0;
        const seconds = parseInt(inputSeconds.value, 10) || 0;
        return Math.min(MAX_CUSTOM, Math.max(MIN_CUSTOM, minutes * 60 + seconds));
    }

    presets.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn === btnCustom) setDuration(timer.customSeconds, true);
        else setDuration(Number(btn.dataset.seconds), false);
    });
    customPanel.addEventListener('click', (e) => {
        const btn = e.target.closest('.step');
        if (!btn) return;
        setDuration(timer.customSeconds + Number(btn.dataset.shift), true);
        renderCustomInputs();
    });
    customPanel.addEventListener('input', () => setDuration(readCustomInputs(), true));
    customPanel.addEventListener('change', renderCustomInputs); // rapikan, mis. 90 detik jadi 1:30
    customPanel.addEventListener('focusin', (e) => {
        if (e.target.matches('input')) e.target.select(); // angka baru langsung menggantikan yang lama
    });
    customPanel.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches('input')) e.target.blur();
    });
    btnMain.addEventListener('click', startTurn);
    btnPause.addEventListener('click', togglePause);
    // Saat dijeda, lingkaran melanjutkan; selain itu memulai giliran baru
    dial.addEventListener('click', () => (timer.phase === 'paused' ? togglePause() : startTurn()));
    document.addEventListener('visibilitychange', updateWakeLock);

    load();
    renderCustomInputs();
    render();
})();
