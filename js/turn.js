// ==========================================
// Siapa Duluan & Bagi Tim
// ==========================================
(() => {
    const TURN_KEY = 'unoPopTurn';
    const SPIN_MS = 900; // sepanjang suara kocokan (assets/audio/shuffle.mpeg)
    const TEAM_COUNTS = [2, 3, 4];

    const setPanelOpen = bindPlayersPanel(
        document.getElementById('btn-turn-players'),
        document.getElementById('turn-panel')
    );
    const board = document.getElementById('turn-board');
    const modes = document.getElementById('turn-mode');
    const teamSetup = document.getElementById('team-setup');
    const teamCounts = document.getElementById('team-counts');
    const stage = document.getElementById('turn-stage');
    const status = document.getElementById('turn-status');
    const btnPick = document.getElementById('btn-pick');
    const btnMute = document.getElementById('btn-turn-mute');

    // result: null, atau daftar kelompok berisi id pemain (mode pertama: satu kelompok, satu id)
    const turn = { mode: 'first', teams: 2, result: null };
    let spin = null;

    function save() {
        try {
            localStorage.setItem(TURN_KEY, JSON.stringify(turn));
        } catch (error) {
            console.warn('Hasil undian tidak bisa disimpan.', error);
        }
    }

    // Hasil hanya sah jika cocok dengan pemain dan pilihan saat ini
    function isValidResult(result) {
        if (!Array.isArray(result) || !result.every(Array.isArray)) return false;
        const ids = result.flat();
        const known = Players.list.map(p => p.id);
        if (!ids.every(id => known.includes(id)) || new Set(ids).size !== ids.length) return false;
        return turn.mode === 'first'
            ? result.length === 1 && ids.length === 1
            : result.length === turn.teams && ids.length === known.length;
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(TURN_KEY));
            if (!saved) return;
            if (saved.mode === 'teams') turn.mode = 'teams';
            if (TEAM_COUNTS.includes(saved.teams)) turn.teams = saved.teams;
            if (isValidResult(saved.result)) turn.result = saved.result;
        } catch (error) {
            console.warn('Simpanan undian tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    function nameOf(id) {
        return Players.list.find(p => p.id === id).name;
    }

    function minPlayers() {
        return turn.mode === 'first' ? 2 : turn.teams;
    }

    function div(className, text) {
        const node = document.createElement('div');
        node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function renderStage() {
        const missing = Players.list.length < minPlayers();
        stage.className = `turn-stage ${turn.mode}`;
        if (missing || !turn.result) {
            stage.replaceChildren(div('turn-empty', missing ? `Butuh minimal ${minPlayers()} pemain` : '?'));
            stage.classList.toggle('is-missing', missing);
        } else if (turn.mode === 'first') {
            stage.replaceChildren(div('turn-name chip-in', nameOf(turn.result[0][0])));
        } else {
            stage.replaceChildren(...turn.result.map((ids, i) => {
                const team = div(`team team-${i + 1} chip-in`);
                team.append(div('team-title', `Tim ${i + 1}`), ...ids.map(id => div('team-member', nameOf(id))));
                return team;
            }));
        }
    }

    function render() {
        modes.querySelectorAll('button').forEach(btn => {
            btn.setAttribute('aria-pressed', String(btn.dataset.mode === turn.mode));
        });
        teamCounts.querySelectorAll('button').forEach(btn => {
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.teams) === turn.teams));
        });
        board.hidden = Players.list.length === 0;
        teamSetup.hidden = turn.mode !== 'teams';
        btnPick.textContent = turn.mode === 'first' ? 'Pilih Pemain' : 'Bagi Tim';
        btnMute.hidden = turn.mode !== 'first'; // bagi tim langsung jadi, tanpa suara
        btnPick.disabled = Players.list.length < minPlayers();
        renderStage();
    }

    function stopSpin() {
        if (!spin) return;
        clearInterval(spin.names);
        clearTimeout(spin.end);
        sfxShuffle.pause();
        spin = null;
    }

    function announce() {
        status.textContent = turn.mode === 'first'
            ? `${nameOf(turn.result[0][0])} main duluan`
            : turn.result.map((ids, i) => `Tim ${i + 1}: ${ids.map(nameOf).join(', ')}`).join('. ');
    }

    function pick() {
        if (spin || Players.list.length < minPlayers()) return;

        // Hasil ditentukan dan disimpan di awal; animasi hanya menunda tampilannya
        const ids = shuffleArray(Players.list.map(p => p.id));
        if (turn.mode === 'first') {
            turn.result = [[ids[0]]];
        } else {
            // Dibagi bergiliran, jadi selisih anggota antar tim paling banyak satu
            turn.result = Array.from({ length: turn.teams }, (_, t) => ids.filter((id, i) => i % turn.teams === t));
        }
        save();
        status.textContent = '';

        const finish = () => {
            stopSpin();
            if (navigator.vibrate) navigator.vibrate(120);
            renderStage();
            announce();
        };
        if (turn.mode === 'teams' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            finish();
            return;
        }

        const name = div('turn-name is-spinning');
        stage.className = 'turn-stage first';
        stage.replaceChildren(name);
        let i = 0;
        const next = () => { name.textContent = Players.list[i++ % Players.list.length].name; };
        next();
        // playAudioSafe dan sfx* berasal dari js/app.js
        playAudioSafe(sfxShuffle);
        spin = { names: setInterval(next, 80), end: setTimeout(finish, SPIN_MS) };
    }

    function reset() {
        stopSpin();
        turn.result = null;
        status.textContent = '';
        save();
        render();
    }

    modes.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || btn.dataset.mode === turn.mode) return;
        turn.mode = btn.dataset.mode;
        reset();
    });
    teamCounts.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn || Number(btn.dataset.teams) === turn.teams) return;
        turn.teams = Number(btn.dataset.teams);
        reset();
    });
    btnPick.addEventListener('click', pick);

    // Ganti nama tidak membatalkan hasil; tambah atau hapus pemain bisa
    Players.onChange(() => {
        if (spin || (turn.result && !isValidResult(turn.result))) reset();
        else render();
    });

    load();
    render();
    setPanelOpen(Players.list.length === 0);
})();
