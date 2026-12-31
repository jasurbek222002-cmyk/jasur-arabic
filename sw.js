/* Jasur Arabic — Service Worker v6 (ishonchli yangilanish + tez oflayn kesh) */
const CACHE_VERSION = 'jasur-arabic-v6';
const CORE_CACHE = CACHE_VERSION + '-core';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=6",
  "./css/styles.css?v=6",
  "./css/overrides.css?v=6",
  "./css/pwa.css?v=6",
  "./css/theme-v4.css?v=6",
  "./css/leaderboard.css?v=6",
  "./js/nahv-data.js?v=6",
  "./js/config.js?v=6",
  "./js/app.js?v=6",
  "./js/leaderboard.js?v=6",
  "./js/text-mastery.js?v=6",
  "./js/effects.js?v=6",
  "./js/pwa.js?v=6",
  "./icons/icon-192.png?v=6",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png?v=6",
  "./icons/favicon-64.png?v=6",
  "./assets/images/splash-bg.webp",
  "./assets/images/entry-bg.webp",
  "./assets/images/home-scene.webp",
  "./assets/images/img-03.webp",
  "./assets/images/img-04.webp",
  "./assets/images/img-05.webp",
  "./assets/images/img-06.webp",
  "./assets/images/img-07.webp",
  "./assets/images/img-08.webp",
  "./assets/images/img-09.webp",
  "./assets/images/img-10.webp",
  "./assets/images/img-11.webp",
  "./assets/images/img-12.webp",
  "./assets/images/img-13.webp",
  "./assets/images/img-14.webp",
  "./assets/images/img-15.webp",
  "./assets/images/img-16.webp",
  "./assets/images/img-17.webp",
  "./assets/images/img-18.webp",
  "./assets/images/img-19.webp",
  "./assets/images/img-20.webp",
  "./assets/images/img-21.webp",
  "./assets/images/img-22.webp",
  "./assets/images/img-23.webp",
  "./assets/images/img-24.webp",
  "./assets/images/img-25.webp",
  "./assets/images/img-26.webp",
  "./assets/images/img-27.webp",
  "./assets/images/img-28.webp",
  "./assets/images/img-29.webp"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((asset) =>
          cache.add(new Request(asset, { cache: 'reload' })).catch(() => null)
        )
      )
    )
  );
  // Eslatma: skipWaiting() bu yerda avtomatik chaqirilmaydi —
  // foydalanuvchi "Yangilash" tugmasini bosganda xavfsiz yangilanadi.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CORE_CACHE && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CLEAR_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Videolarni (Range header bilan) to'g'ridan-to'g'ri tarmoqdan oqimli uzatish
  if (req.headers.has('range') || url.pathname.endsWith('.mp4')) {
    return;
  }

  // version.json va assetlinks.json: hech qachon keshlanmaydi
  if (url.origin === self.location.origin && (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/assetlinks.json'))) {
    event.respondWith(fetch(req, { cache: 'no-store' }));
    return;
  }

  // Navigation (HTML sahifa): network-first, oflaynda keshdagi index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CORE_CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Same-origin CSS / JS / manifest: network-first (yangiliklar tez yetib borishi uchun)
  if (
    url.origin === self.location.origin &&
    (url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname.endsWith('.webmanifest'))
  ) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CORE_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: false }).then((r) => r || caches.match(req, { ignoreSearch: true })))
    );
    return;
  }

  // Rasmlar va ikonkalar: cache-first, bo'lmasa tarmoqdan olib keshlash
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Google Fonts: stale-while-revalidate
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const network = fetch(req)
            .then((res) => {
              if (res && (res.ok || res.type === 'opaque')) {
                cache.put(req, res.clone());
              }
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
  }
});
