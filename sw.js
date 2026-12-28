const CACHE_PREFIX = 'unopop-cache-';
const CACHE_NAME = `${CACHE_PREFIX}v24`;
const urlsToCache = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/attack.js',
  './js/coin.js',
  './js/dice.js',
  './js/nav.js',
  './js/players.js',
  './js/score.js',
  './js/timer.js',
  './js/turn.js',
  './manifest.json',
  './assets/teman-main-icon.svg',
  './assets/teman-main-icon-180.png',
  './assets/fonts/fredoka-600.woff2',
  './assets/fonts/fredoka-700.woff2',
  './assets/fonts/nunito-400.woff2',
  './assets/fonts/nunito-700.woff2',
  './assets/audio/attack-few.mpeg',
  './assets/audio/attack-many.mpeg',
  './assets/audio/attack-press.mpeg',
  './assets/audio/coin.mpeg',
  './assets/audio/dice-many.mpeg',
  './assets/audio/dice-one.mpeg',
  './assets/audio/draw.mpeg',
  './assets/audio/pop.mpeg',
  './assets/audio/shuffle.mpeg',
  './assets/audio/uno.mpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // 'reload' melewati cache HTTP browser agar versi baru tidak menyimpan file lama
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        // Domain github.io dipakai bersama; jangan hapus cache milik aplikasi lain
        cacheNames.filter(cacheName => cacheName.startsWith(CACHE_PREFIX) && cacheName !== CACHE_NAME)
                  .map(cacheName => caches.delete(cacheName))
      );
    })
  );
  self.clients.claim();
});

// Safari meminta audio per potongan (header Range) dan menolak jawaban 200 utuh
async function partialResponse(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;

  const body = await response.arrayBuffer();
  const size = body.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }

  return new Response(body.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const range = request.headers.get('range');
  event.respondWith(
    // Abaikan ?query saat membuka halaman, agar tautan berparameter tetap jalan offline
    caches.match(request, { ignoreSearch: request.mode === 'navigate' })
      .then(response => {
        if (!response) return fetch(request);
        return range ? partialResponse(response, range) : response;
      })
  );
});
