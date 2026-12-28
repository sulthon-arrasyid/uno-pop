// ==========================================
// Menu Pembuka & Perpindahan Layar
// ==========================================
// Tiap alat adalah <section data-view="nama"> yang dibuka tombol data-open="nama".
// Alamat #nama membuat refresh tetap di alat yang sama dan tombol kembali ponsel menuju menu.
(() => {
    const views = [...document.querySelectorAll('[data-view]')];
    const deckDesc = document.getElementById('menu-deck-desc');
    const deckDescDefault = deckDesc.textContent;
    let current = 'menu';

    // `state` berasal dari js/app.js
    function renderDeckDesc() {
        const running = state.drawnCards.length > 0 && !state.isGameOver;
        deckDesc.textContent = running
            ? `Ronde berjalan, sisa ${state.deck.length} kartu`
            : deckDescDefault;
        deckDesc.classList.toggle('is-running', running);
    }

    function showView(name) {
        if (name === current) return;
        current = name;
        if (name === 'menu') renderDeckDesc();

        views.forEach(view => {
            view.hidden = view.dataset.view !== name;
            // Layar yang tampil lagi akan memutar ulang animasi CSS, jadi lepas pemicunya
            view.querySelectorAll('.animate-flip, .chip-in, .rolling').forEach(el => {
                el.classList.remove('animate-flip', 'chip-in', 'rolling');
            });
        });

        window.scrollTo(0, 0);
        views.find(view => !view.hidden).querySelector('h1').focus({ preventScroll: true });
    }

    function showFromAddress() {
        const name = location.hash.slice(1);
        showView(views.some(view => view.dataset.view === name) ? name : 'menu');
    }

    document.querySelectorAll('[data-open]').forEach(btn => {
        btn.addEventListener('click', () => {
            history.pushState({ fromMenu: true }, '', `#${btn.dataset.open}`);
            showFromAddress();
        });
    });

    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => {
            const fromMenu = history.state && history.state.fromMenu;
            showView('menu');
            // Mundur jika datang dari menu, agar riwayat browser tidak menumpuk
            if (fromMenu) history.back();
            else history.replaceState(null, '', location.pathname + location.search);
        });
    });

    window.addEventListener('popstate', showFromAddress);

    renderDeckDesc();
    // Dilepas lebih dulu: judul yang tersembunyi tidak bisa menerima fokus
    document.documentElement.classList.remove('is-opening');
    showFromAddress();
})();
