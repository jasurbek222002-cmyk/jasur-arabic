/* Jasur Arabic — PWA v4: O'rnatish, oflayn kesh va ishonchli yangilanish tizimi */
(function () {
  'use strict';

  const DISMISS_KEY = 'ja_install_dismissed_at';
  const DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 3; // 3 kun
  const VERSION_KEY = 'ja_app_version';
  const CURRENT_VERSION = (window.JA_CONFIG && window.JA_CONFIG.version) || '4.0.0';
  let deferredPrompt = null;
  let swReg = null;
  let waitingWorker = null;
  let isRefreshing = false;
  let updateToastTimer = null;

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
    if (updateToastTimer) {
      clearTimeout(updateToastTimer);
      updateToastTimer = null;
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
      updateToastTimer = setTimeout(() => el.classList.remove('is-visible'), autoHideMs);
    }
  }
  window.jaShowToast = showToast;

  function setUpdateBadge(hasUpdate) {
    const btn = document.getElementById('ja-update-btn');
    if (btn) {
      btn.classList.toggle('has-update', Boolean(hasUpdate));
      btn.title = hasUpdate ? 'Yangi versiya tayyor — yangilash uchun bosing' : 'Yangilanishlarni tekshirish';
      btn.setAttribute('aria-label', btn.title);
    }
  }

  function setUpdateSpinning(spinning) {
    const btn = document.getElementById('ja-update-btn');
    if (btn) btn.classList.toggle('is-checking', Boolean(spinning));
  }

  function notifyUpdateAvailable(worker, remoteVersion) {
    if (worker) waitingWorker = worker;
    setUpdateBadge(true);
    const label = remoteVersion ? `Yangi versiya tayyor (v${remoteVersion})` : 'Yangi versiya tayyor';
    showToast(label, 'Yangilash', applyUpdate, 0);
  }

  async function applyUpdate() {
    showToast('Ilova yangilanmoqda…', null, null, 4000);
    setUpdateBadge(false);
    try {
      // 1) Agar kutayotgan Service Worker bo'lsa, uni faollashtiramiz
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
        // controllerchange hodisasi reload qiladi; zaxira sifatida 2.5s timeout
        setTimeout(() => {
          if (!isRefreshing) {
            isRefreshing = true;
            location.reload();
          }
        }, 2500);
        return;
      }

      // 2) Aks holda keshni tozalab (localStorage saqlanadi!), yangi fayllarni yuklaymiz
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if (swReg) {
        try { await swReg.update(); } catch (e) {}
      }
      try { localStorage.setItem(VERSION_KEY, CURRENT_VERSION); } catch (e) {}
      if (!isRefreshing) {
        isRefreshing = true;
        location.reload();
      }
    } catch (e) {
      location.reload();
    }
  }
  window.jaApplyUpdate = applyUpdate;

  async function checkVersionJson() {
    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res || !res.ok) return null;
      const data = await res.json();
      return data && data.version ? String(data.version) : null;
    } catch (e) {
      return null;
    }
  }

  async function checkForUpdates(manual) {
    if (!navigator.onLine) {
      if (manual) showToast('Oflayn rejim — internet ulangach tekshiriladi', null, null, 3500);
      return;
    }
    if (manual) {
      setUpdateSpinning(true);
      showToast('Yangilanish tekshirilmoqda…', null, null, 2000);
    }
    try {
      let foundUpdate = false;
      let remoteVersion = null;

      if (swReg) {
        try {
          await swReg.update();
          if (swReg.waiting && navigator.serviceWorker.controller) {
            waitingWorker = swReg.waiting;
            foundUpdate = true;
          }
        } catch (e) {}
      }

      remoteVersion = await checkVersionJson();
      if (remoteVersion && remoteVersion !== CURRENT_VERSION) {
        foundUpdate = true;
      }

      if (foundUpdate) {
        notifyUpdateAvailable(waitingWorker, remoteVersion);
      } else {
        setUpdateBadge(false);
        try { localStorage.setItem(VERSION_KEY, CURRENT_VERSION); } catch (e) {}
        if (manual) {
          showToast(`✓ Sizda eng so‘nggi versiya (v${CURRENT_VERSION})`, null, null, 3000);
        }
      }
    } finally {
      if (manual) {
        setTimeout(() => setUpdateSpinning(false), 500);
      }
    }
  }
  window.jaCheckForUpdates = checkForUpdates;

  function createInstallBanner() {
    if (document.getElementById('ja-install-bar')) return document.getElementById('ja-install-bar');
    const bar = document.createElement('div');
    bar.id = 'ja-install-bar';
    bar.className = 'ja-install-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Ilovani o‘rnatish');
    bar.innerHTML = `
      <img src="./icons/icon-192.png?v=4" alt="Jasur Arabic" width="40" height="40">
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
      setTimeout(() => bar.classList.add('is-visible'), 2200);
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

  // Wire header manual update button
  const bindUpdateButton = () => {
    const btn = document.getElementById('ja-update-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (btn.classList.contains('has-update')) {
        applyUpdate();
      } else {
        checkForUpdates(true);
      }
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindUpdateButton);
  } else {
    bindUpdateButton();
  }

  // Gentle online / offline indicator
  window.addEventListener('offline', () => {
    showToast('Oflayn rejim — keshdagi darslar ishlayveradi', null, null, 4500);
  });
  window.addEventListener('online', () => {
    showToast('✓ Internet qayta ulandi', null, null, 2500);
    setTimeout(() => checkForUpdates(false), 1500);
  });

  // Ilovaga qaytganida yangilanishni avtomatik tekshirish
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForUpdates(false);
    }
  });
  window.addEventListener('focus', () => checkForUpdates(false));

  // Service Worker registration (only on http/https)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (isRefreshing) return;
      isRefreshing = true;
      location.reload();
    });

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          swReg = reg;

          // Agar sahifa ochilganda allaqachon waiting worker bo'lsa
          if (reg.waiting && navigator.serviceWorker.controller) {
            notifyUpdateAvailable(reg.waiting, null);
          }

          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                notifyUpdateAvailable(nw, null);
              }
            });
          });

          // Dastlabki yumshoq tekshiruv (versiya JSON) va har 30 daqiqada qayta tekshirish
          setTimeout(() => checkForUpdates(false), 3500);
          setInterval(() => checkForUpdates(false), 1000 * 60 * 30);
        })
        .catch(() => {
          /* Silently ignore if SW is blocked in preview iframe */
        });
    });
  }
})();
