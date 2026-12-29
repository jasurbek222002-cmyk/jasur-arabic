/* Jasur Arabic — Service Worker (oflayn rejim va tez keshlash) */
const CACHE_VERSION = 'jasur-arabic-v3';
const CORE_CACHE = CACHE_VERSION + '-core';
const RUNTIME_CACHE = CACHE_VERSION + '-runtime';

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/styles.css",
  "./css/overrides.css",
  "./css/pwa.css",
  "./js/nahv-data.js",
  "./js/config.js",
  "./js/app.js",
  "./js/text-mastery.js",
  "./js/effects.js",
  "./js/pwa.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-64.png",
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
    caches.open(CORE_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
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
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Videolarni (Range header bilan) to'g'ridan-to'g'ri tarmoqdan oqimli uzatish
  // (Brauzer HTTP keshi ularni o'zi saqlaydi, Range xatolari bo'lmaydi)
  if (req.headers.has('range') || url.pathname.endsWith('.mp4')) {
    return;
  }

  // Navigation (HTML sahifa): network-first, oflaynda keshdagi index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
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

  // O'z saytimiz fayllari: cache-first, bo'lmasa tarmoqdan olib keshlash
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

  // Google Fonts: stale-while-revalidate (internet bo'lmasa ham shrift ishlayveradi)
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
