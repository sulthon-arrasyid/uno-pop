// ==========================================
// UNO Flip Attack (mesin pelontar kartu, dipakai bersama kartu UNO Flip asli)
// ==========================================
(() => {
    const ATTACK_KEY = 'unoPopAttack';
    const PRESS_MS = 450; // sama dengan durasi attack-press.mpeg dan .attack-machine.rolling
    const MANY_CARDS = 3; // mulai jumlah ini dipakai bunyi lontaran panjang

    // Peluang mesin melontar, naik tiap kali ditekan tanpa hasil (rata-rata tiap 3 tekanan).
    // Mattel tidak menerbitkan angkanya; ini perkiraan dari aturan resmi dan video ulasan.
    const FIRE_CHANCE = [0.15, 0.25, 0.4, 0.6, 0.8, 1];

    // counts: [jumlah kartu, bobot]; bobot tiap sisi berjumlah 100
    const SIDES = {
        light: {
            label: 'Sisi Terang',
            hint: 'Sisi Terang: 1 sampai 3 kartu',
            counts: [[1, 45], [2, 40], [3, 15]]
        },
        dark: {
            label: 'Sisi Gelap',
            hint: 'Sisi Gelap: 3 sampai 9 kartu!',
            counts: [[3, 10], [4, 20], [5, 30], [6, 15], [7, 12], [8, 8], [9, 5]]
        }
    };

    const stage = document.getElementById('attack-stage');
    const machine = document.getElementById('attack-machine');
    const cards = document.getElementById('attack-cards');
    const sideLabel = document.getElementById('attack-side');
    const status = document.getElementById('attack-status');
    const btnPress = document.getElementById('btn-attack-press');
    const btnFlip = document.getElementById('btn-attack-flip');

    // misses: tekanan kosong berturut-turut; last: kartu dari tekanan terakhir, null berarti belum ditekan
    const attack = { side: 'light', misses: 0, last: null };
    let pressTimer = null;

    function save() {
        try {
            localStorage.setItem(ATTACK_KEY, JSON.stringify(attack));
        } catch (error) {
            console.warn('Mesin tidak bisa disimpan, lanjut tanpa simpanan.', error);
        }
    }

    function load() {
        try {
            const data = JSON.parse(localStorage.getItem(ATTACK_KEY));
            if (!data || !Object.keys(SIDES).includes(data.side)) return;
            attack.side = data.side;
            if (Number.isInteger(data.misses) && data.misses >= 0 && data.misses < FIRE_CHANCE.length) {
                attack.misses = data.misses;
            }
            const possible = [0, ...SIDES[data.side].counts.map(([count]) => count)];
            if (possible.includes(data.last)) attack.last = data.last;
        } catch (error) {
            console.warn('Simpanan mesin tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    function pickCount(counts) {
        let roll = Math.random() * counts.reduce((sum, [, weight]) => sum + weight, 0);
        for (const [count, weight] of counts) {
            roll -= weight;
            if (roll < 0) return count;
        }
        return counts[counts.length - 1][0];
    }

    function setStatus(text, type) {
        status.textContent = text;
        status.className = `status-message attack-status ${type}`;
    }

    function renderCards(count, isNew) {
        const step = count > 1 ? Math.min(16, 96 / (count - 1)) : 0;
        cards.innerHTML = Array.from({ length: count }, (_, i) => {
            const angle = (i - (count - 1) / 2) * step;
            return `<span class="attack-card${isNew ? ' rolling' : ''}" style="--angle:${angle}deg;--order:${i}"></span>`;
        }).join('');
    }

    function render(isNew = false) {
        const side = SIDES[attack.side];
        stage.classList.toggle('is-dark', attack.side === 'dark');
        sideLabel.textContent = side.label;
        renderCards(attack.last || 0, isNew);

        if (attack.last === null) setStatus(side.hint, 'ready');
        else if (attack.last === 0) setStatus('Aman! Tidak ada kartu', 'safe');
        else setStatus(`Ambil ${attack.last} kartu!`, 'danger');
    }

    function playPress(misses) {
        // Makin lama tidak melontar, makin tinggi bunyinya, seperti mesin aslinya
        sfxAttackPress.preservesPitch = false;
        sfxAttackPress.webkitPreservesPitch = false;
        sfxAttackPress.playbackRate = 1 + misses * 0.14;
        playAudioSafe(sfxAttackPress); // playAudioSafe dan sfx* berasal dari js/app.js
    }

    function replay(el) {
        el.classList.remove('rolling');
        void el.offsetWidth; // paksa reflow agar animasi berulang
        el.classList.add('rolling');
    }

    function press() {
        if (pressTimer) return; // ketukan ganda tidak menekan dua kali

        // Hasil ditentukan dan disimpan di awal; animasi hanya menunda tampilannya
        const misses = attack.misses;
        const isFiring = Math.random() < FIRE_CHANCE[misses];
        attack.last = isFiring ? pickCount(SIDES[attack.side].counts) : 0;
        attack.misses = isFiring ? 0 : misses + 1;
        save();

        playPress(misses);
        // Getar dibungkus rAF agar tidak memblokir audio di Android PWA
        if (navigator.vibrate) requestAnimationFrame(() => navigator.vibrate(30));
        renderCards(0);
        setStatus('…', 'ready');
        machine.classList.remove('flipping');
        replay(machine);

        pressTimer = setTimeout(() => {
            pressTimer = null;
            render(true);
            // Alat lain sudah dibuka: hasil tetap tersimpan, tapi tanpa bunyi dan getar
            if (!attack.last || !stage.offsetParent) return;
            playAudioSafe(attack.last >= MANY_CARDS ? sfxAttackMany : sfxAttackFew);
            if (navigator.vibrate) navigator.vibrate(Array(attack.last * 2 - 1).fill(45));
        }, PRESS_MS);
    }

    function flip() {
        if (pressTimer) return;
        attack.side = attack.side === 'light' ? 'dark' : 'light';
        attack.last = null;
        save();
        render();
        machine.classList.remove('rolling', 'flipping');
        void machine.offsetWidth;
        machine.classList.add('flipping');
        playAudioSafe(sfxDraw);
    }

    btnPress.addEventListener('click', press);
    stage.addEventListener('click', press);
    btnFlip.addEventListener('click', flip);
    machine.addEventListener('animationend', () => machine.classList.remove('rolling', 'flipping'));

    load();
    render();
})();
