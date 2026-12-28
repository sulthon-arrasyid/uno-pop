// ==========================================
// Catat Skor
// ==========================================
(() => {
    const SCORE_KEY = 'unoPopScores';
    const MAX_POINTS = 99999;

    const setPanelOpen = bindPlayersPanel(
        document.getElementById('btn-score-players'),
        document.getElementById('score-panel')
    );
    const winRule = document.getElementById('score-win-rule');
    const board = document.getElementById('score-board');
    const heading = document.getElementById('score-heading');
    const list = document.getElementById('score-list');
    const btnAdd = document.getElementById('btn-score-add');
    const btnReset = document.getElementById('btn-score-reset');
    const btnCancel = document.getElementById('btn-score-cancel');
    const btnDelete = document.getElementById('btn-score-delete');
    const btnSave = document.getElementById('btn-score-save');
    const idleActions = document.getElementById('score-idle-actions');
    const entryActions = document.getElementById('score-entry-actions');
    const history = document.getElementById('score-history');
    const table = document.getElementById('score-table');

    // Satu ronde = { idPemain: poin }; pemain yang dikosongkan tidak ikut dicatat
    const score = { lowWins: false, rounds: [] };

    // Ronde yang sedang diisi: { index: null untuk ronde baru, values: { idPemain: teks } }
    let entry = null;

    // --- Penyimpanan ---
    function save() {
        try {
            localStorage.setItem(SCORE_KEY, JSON.stringify(score));
        } catch (error) {
            console.warn('Skor tidak bisa disimpan, lanjut tanpa simpanan.', error);
        }
    }

    function isValidRound(round) {
        return !!round && typeof round === 'object' && !Array.isArray(round)
            && Object.values(round).every(p => Number.isInteger(p) && Math.abs(p) <= MAX_POINTS);
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(SCORE_KEY));
            if (saved && Array.isArray(saved.rounds) && saved.rounds.every(isValidRound)) {
                score.lowWins = saved.lowWins === true;
                score.rounds = saved.rounds;
            }
        } catch (error) {
            console.warn('Simpanan skor tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    // Buang poin milik pemain yang sudah dihapus, lalu ronde yang jadi kosong
    function prune() {
        const ids = new Set(Players.list.map(p => String(p.id)));
        score.rounds = score.rounds
            .map(round => Object.fromEntries(Object.entries(round).filter(([id]) => ids.has(id))))
            .filter(round => Object.keys(round).length > 0);
    }

    // --- Perhitungan ---
    function totalOf(player) {
        return score.rounds.reduce((sum, round) => sum + (round[player.id] || 0), 0);
    }

    // Kosong jika belum ada ronde atau semua seri
    function leaderIds() {
        const totals = Players.list.map(totalOf);
        const best = score.lowWins ? Math.min(...totals) : Math.max(...totals);
        if (score.rounds.length === 0 || totals.every(t => t === best)) return [];
        return Players.list.filter((p, i) => totals[i] === best).map(p => p.id);
    }

    function parsePoints(text) {
        const match = /^-?\d+$/.exec(String(text).trim());
        if (!match) return null;
        return Math.max(-MAX_POINTS, Math.min(MAX_POINTS, Number(match[0]))) || 0;
    }

    // --- Tampilan ---
    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function createEntryFields(player, isLast) {
        const input = el('input', 'text-input score-input');
        input.type = 'text';
        input.inputMode = 'numeric';
        input.maxLength = 6;
        input.autocomplete = 'off';
        input.placeholder = '0';
        input.enterKeyHint = isLast ? 'done' : 'next';
        input.value = entry.values[player.id] || '';
        input.setAttribute('aria-label', `Poin ${player.name}`);
        input.addEventListener('input', () => {
            input.value = input.value.replace(/(?!^-)[^\d]/g, '');
            entry.values[player.id] = input.value;
        });
        input.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            const inputs = [...list.querySelectorAll('.score-input')];
            const next = inputs[inputs.indexOf(input) + 1];
            if (next) next.focus();
            else saveEntry();
        });

        // Papan angka ponsel sering tidak punya tanda minus
        const sign = el('button', 'step', '±');
        sign.type = 'button';
        sign.setAttribute('aria-label', `Ubah plus atau minus ${player.name}`);
        sign.addEventListener('click', () => {
            input.value = input.value.startsWith('-') ? input.value.slice(1) : `-${input.value}`;
            entry.values[player.id] = input.value;
            input.focus();
        });
        return [sign, input];
    }

    function renderBoard() {
        const leaders = leaderIds();
        list.replaceChildren(...Players.list.map((player, i) => {
            const leading = !entry && leaders.includes(player.id);
            const row = el('div', `score-row${leading ? ' is-leading' : ''}`);
            row.append(el('span', 'score-name', player.name));
            if (leading) row.append(el('span', 'score-badge', 'Unggul'));
            if (entry) row.append(...createEntryFields(player, i === Players.list.length - 1));
            else row.append(el('span', 'score-total', totalOf(player)));
            return row;
        }));

        const roundNo = entry && entry.index !== null ? entry.index + 1 : score.rounds.length + 1;
        if (entry) heading.textContent = `Poin ronde ${roundNo}`;
        else heading.textContent = score.rounds.length ? `Total setelah ${score.rounds.length} ronde` : 'Belum ada ronde';

        idleActions.hidden = !!entry;
        entryActions.hidden = !entry;
        btnDelete.hidden = !entry || entry.index === null;
        btnReset.disabled = score.rounds.length === 0;
    }

    function renderHistory() {
        history.hidden = score.rounds.length === 0;
        const head = el('tr');
        head.append(el('th', '', 'Ronde'), ...Players.list.map(p => el('th', '', p.name)));

        const rows = score.rounds.map((round, index) => {
            const row = el('tr');
            const cell = el('td');
            const btn = el('button', 'btn-secondary round-edit', index + 1);
            btn.type = 'button';
            btn.setAttribute('aria-label', `Ubah ronde ${index + 1}`);
            btn.addEventListener('click', () => openEntry(index));
            cell.append(btn);
            row.append(cell, ...Players.list.map(p => el('td', '', p.id in round ? round[p.id] : '–')));
            return row;
        }).reverse(); // ronde terbaru di atas
        table.replaceChildren(head, ...rows);
    }

    function render() {
        const hasPlayers = Players.list.length > 0;
        board.hidden = !hasPlayers;
        renderBoard();
        renderHistory();
        if (!hasPlayers) history.hidden = true;
        winRule.querySelectorAll('button').forEach(btn => {
            btn.setAttribute('aria-pressed', String((btn.dataset.win === 'low') === score.lowWins));
        });
    }

    // --- Isi & ubah ronde ---
    function openEntry(index) {
        const round = index === null ? {} : score.rounds[index];
        entry = {
            index,
            values: Object.fromEntries(Object.entries(round).map(([id, points]) => [id, String(points)]))
        };
        setPanelOpen(false);
        render();
        board.scrollIntoView({ block: 'nearest' });
        list.querySelector('.score-input').focus();
    }

    function closeEntry() {
        entry = null;
        render();
    }

    function saveEntry() {
        const round = {};
        Players.list.forEach(player => {
            const points = parsePoints(entry.values[player.id] || '');
            if (points !== null) round[player.id] = points;
        });
        // Ronde baru yang kosong tidak dicatat; ronde lama hanya hilang lewat Hapus
        if (Object.keys(round).length > 0) {
            if (entry.index === null) score.rounds.push(round);
            else score.rounds[entry.index] = round;
            save();
        }
        closeEntry();
    }

    btnAdd.addEventListener('click', () => openEntry(null));
    btnCancel.addEventListener('click', closeEntry);
    btnSave.addEventListener('click', saveEntry);
    confirmTap(btnDelete, 'Yakin?', () => {
        score.rounds.splice(entry.index, 1);
        save();
        closeEntry();
    });
    confirmTap(btnReset, 'Hapus skor?', () => {
        score.rounds = [];
        save();
        render();
    });
    winRule.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        score.lowWins = btn.dataset.win === 'low';
        save();
        render();
    });

    Players.onChange(() => {
        const before = score.rounds.length;
        prune();
        // Nomor ronde bisa bergeser atau pemain habis, jadi batalkan pengisian
        if (score.rounds.length !== before || Players.list.length === 0) entry = null;
        save();
        render();
    });

    load();
    prune();
    render();
    setPanelOpen(Players.list.length === 0); // pertama kali: langsung minta nama pemain
})();
