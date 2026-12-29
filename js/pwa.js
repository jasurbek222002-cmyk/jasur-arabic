/* Jasur Arabic — PWA: O'rnatish, oflayn kesh va yangilanish xabarnomasi */
(function () {
  'use strict';

  const DISMISS_KEY = 'ja_install_dismissed_at';
  const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 kun
  let deferredPrompt = null;

  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isDismissedRecently = () => {
    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return ts > 0 && Date.now() - ts < DISMISS_TTL_MS;
    } catch (e) {
      return false;
    }
  };

  function showToast(text, actionLabel, onAction, autoHideMs) {
    let el = document.getElementById('ja-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ja-toast';
      el.className = 'ja-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = text;
    el.appendChild(span);
    if (actionLabel && typeof onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        el.classList.remove('is-visible');
        onAction();
      });
      el.appendChild(btn);
    }
    el.classList.add('is-visible');
    if (autoHideMs) {
      setTimeout(() => el.classList.remove('is-visible'), autoHideMs);
    }
  }

  function createInstallBanner() {
    if (document.getElementById('ja-install-bar')) return document.getElementById('ja-install-bar');
    const bar = document.createElement('div');
    bar.id = 'ja-install-bar';
    bar.className = 'ja-install-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Ilovani o‘rnatish');
    bar.innerHTML = `
      <img src="./icons/icon-192.png" alt="Jasur Arabic" width="40" height="40">
      <div class="ja-install-text">
        <b>Jasur Arabic ilovasi</b>
        <small>Bosh ekranga qo‘shing — tez va internetsiz ishlaydi</small>
      </div>
      <button type="button" class="ja-install-btn" id="ja-install-accept">O‘rnatish</button>
      <button type="button" class="ja-install-close" id="ja-install-dismiss" aria-label="Yopish">×</button>
    `;
    document.body.appendChild(bar);

    bar.querySelector('#ja-install-accept').addEventListener('click', triggerInstall);
    bar.querySelector('#ja-install-dismiss').addEventListener('click', () => {
      bar.classList.remove('is-visible');
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    });
    return bar;
  }

  async function triggerInstall() {
    if (!deferredPrompt) return;
    const bar = document.getElementById('ja-install-bar');
    if (bar) bar.classList.remove('is-visible');
    deferredPrompt.prompt();
    try {
      const choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        showToast('Ilova o‘rnatilmoqda…', null, null, 3000);
      }
    } catch (e) {}
    deferredPrompt = null;
  }

  // Android / Desktop Chrome / Edge install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (isStandalone()) return;
    if (!isDismissedRecently()) {
      const bar = createInstallBanner();
      setTimeout(() => bar.classList.add('is-visible'), 1600);
    }
    const hdrBtn = document.getElementById('ja-header-install');
    if (hdrBtn) {
      hdrBtn.classList.add('is-ready');
      hdrBtn.onclick = triggerInstall;
    }
  });

  window.addEventListener('appinstalled', () => {
    const bar = document.getElementById('ja-install-bar');
    if (bar) bar.classList.remove('is-visible');
    const hdrBtn = document.getElementById('ja-header-install');
    if (hdrBtn) hdrBtn.classList.remove('is-ready');
    deferredPrompt = null;
    showToast('✓ Jasur Arabic o‘rnatildi!', null, null, 3500);
  });

  // Gentle online / offline indicator
  window.addEventListener('offline', () => {
    showToast('Oflayn rejim — keshdagi darslar ishlayveradi', null, null, 4500);
  });
  window.addEventListener('online', () => {
    showToast('✓ Internet qayta ulandi', null, null, 2500);
  });

  // Service Worker registration (only on http/https, not file://)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then((reg) => {
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                showToast('Yangi versiya tayyor', 'Yangilash', () => {
                  nw.postMessage({ type: 'SKIP_WAITING' });
                  location.reload();
                });
              }
            });
          });
        })
        .catch(() => {
          /* Silently ignore if SW is blocked in preview iframe */
        });
    });
  }
})();
