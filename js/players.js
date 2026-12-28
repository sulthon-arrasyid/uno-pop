// ==========================================
// Daftar Pemain Bersama
// ==========================================
// Dipakai semua alat yang butuh nama pemain. Setiap elemen [data-players-editor]
// diisi editor yang sama, jadi perubahan di satu alat langsung tampil di alat lain.

// Ketuk dua kali untuk tindakan yang menghapus data: ketukan pertama mengubah label sebentar
function confirmTap(btn, askLabel, action) {
    const label = btn.textContent;
    let timer = null;
    btn.addEventListener('click', () => {
        const armed = timer !== null;
        clearTimeout(timer);
        timer = null;
        btn.classList.toggle('is-asking', !armed);
        btn.textContent = armed ? label : askLabel;
        if (armed) {
            action();
            return;
        }
        timer = setTimeout(() => {
            timer = null;
            btn.classList.remove('is-asking');
            btn.textContent = label;
        }, 3000);
    });
}

// Hubungkan tombol pemain di header dengan panelnya; mengembalikan fungsi buka/tutup
function bindPlayersPanel(btn, panel) {
    function setOpen(open) {
        panel.classList.toggle('is-open', open);
        panel.inert = !open; // panel tertutup tidak boleh menerima fokus keyboard
        btn.classList.toggle('is-active', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Tutup pengaturan pemain' : 'Atur pemain');
    }
    btn.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
    return setOpen;
}

const Players = (() => {
    const PLAYERS_KEY = 'unoPopPlayers';
    const MAX_PLAYERS = 12;
    const MAX_NAME = 16;

    // nextId selalu naik agar pemain baru tidak mewarisi skor pemain yang dihapus
    const data = { nextId: 1, list: [] };
    const listeners = [];

    function cleanName(name) {
        return String(name).trim().replace(/\s+/g, ' ').slice(0, MAX_NAME);
    }

    function isValid(saved) {
        return !!saved
            && Number.isInteger(saved.nextId)
            && Array.isArray(saved.list) && saved.list.length <= MAX_PLAYERS
            && saved.list.every(p => !!p && Number.isInteger(p.id) && p.id < saved.nextId
                && typeof p.name === 'string' && p.name !== '' && p.name === cleanName(p.name))
            && new Set(saved.list.map(p => p.id)).size === saved.list.length;
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(PLAYERS_KEY));
            if (isValid(saved)) {
                data.nextId = saved.nextId;
                data.list = saved.list.map(({ id, name }) => ({ id, name }));
            }
        } catch (error) {
            console.warn('Daftar pemain tidak bisa dibaca, mulai dari awal.', error);
        }
    }

    function changed() {
        try {
            localStorage.setItem(PLAYERS_KEY, JSON.stringify(data));
        } catch (error) {
            console.warn('Daftar pemain tidak bisa disimpan.', error);
        }
        renderEditors();
        listeners.forEach(listener => listener());
    }

    function add(rawName) {
        const name = cleanName(rawName);
        if (!name || data.list.length >= MAX_PLAYERS) return false;
        data.list.push({ id: data.nextId++, name });
        changed();
        return true;
    }

    function rename(id, rawName) {
        const player = data.list.find(p => p.id === id);
        const name = cleanName(rawName);
        if (player && name) player.name = name; // nama kosong dibatalkan
        changed();
    }

    function remove(id) {
        data.list = data.list.filter(p => p.id !== id);
        changed();
    }

    // nextId tidak diulang dari 1, supaya skor lama tidak menempel ke pemain baru
    function clear() {
        data.list = [];
        changed();
    }

    // --- Editor ---
    const editors = [...document.querySelectorAll('[data-players-editor]')].map(root => {
        const rows = document.createElement('div');
        rows.className = 'player-rows';

        const form = document.createElement('form');
        form.className = 'player-add';
        const input = createNameInput('Nama pemain baru');
        input.placeholder = 'Nama pemain';
        input.enterKeyHint = 'done';
        const btn = document.createElement('button');
        btn.className = 'btn-primary';
        btn.textContent = 'Tambah';
        form.append(input, btn);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (add(input.value)) input.value = '';
            input.focus(); // siap mengetik pemain berikutnya
        });

        const btnClear = document.createElement('button');
        btnClear.type = 'button';
        btnClear.className = 'btn-secondary btn-clear-players';
        btnClear.textContent = 'Hapus Semua Nama';
        confirmTap(btnClear, 'Hapus semua nama & skor?', () => {
            clear();
            input.focus(); // siap mengetik daftar baru
        });

        root.append(rows, form, btnClear);
        return { rows, form, btnClear };
    });

    function createNameInput(label) {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'text-input';
        input.maxLength = MAX_NAME;
        input.autocomplete = 'off';
        input.setAttribute('aria-label', label);
        return input;
    }

    function createRow(player) {
        const row = document.createElement('div');
        row.className = 'player-row';

        const input = createNameInput(`Ubah nama ${player.name}`);
        input.value = player.name;
        input.addEventListener('change', () => rename(player.id, input.value));

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-secondary btn-remove';
        btn.textContent = 'Hapus';
        btn.setAttribute('aria-label', `Hapus ${player.name}`);
        confirmTap(btn, 'Yakin?', () => remove(player.id));

        row.append(input, btn);
        return row;
    }

    function renderEditors() {
        editors.forEach(({ rows, form, btnClear }) => {
            rows.replaceChildren(...data.list.map(createRow));
            form.hidden = data.list.length >= MAX_PLAYERS;
            btnClear.hidden = data.list.length < 2; // satu pemain cukup lewat Hapus di barisnya
        });
    }

    load();
    renderEditors();

    return {
        get list() { return data.list; },
        onChange(listener) { listeners.push(listener); }
    };
})();
