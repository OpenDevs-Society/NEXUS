/**
 * NEXUS PWA service worker (issue #17)
 * ------------------------------------
 * Amaç: kurulum (install) + temel çevrimdışı kabuk. Politikalar:
 *  - statik varlıklar (css/js/font/ikon): cache-first (stale-while-revalidate)
 *  - uygulama sayfaları (nexus-*.html): network-first, çevrimdışinda son kopya
 *  - API/lambilgi (supabase, open-meteo, whop, workers): asla önbelleklenmez
 * Cihaz kontrolü yerel ağa gider; SW bu isteklere dokunmaz (aynı-origin değil).
 */
var CACHE = 'nexus-shell-420b79911c8f'; // Sürüm elle yazılmaz: scripts/sync-www.mjs SHELL içeriğinin SHA-256'sını buraya damgalar (src/app ile www aynı damgayı taşır; bayat kabuk riski yok).
var SHELL = [
  'css/tailwind.css', 'css/nexus-ui.css', 'css/nexus-controls.css', 'css/nexus-desktop.css', 'css/quick-scenes.css', 'quick-scenes.js',
  'css/pages/nexus-home-1.css', 'css/pages/nexus-home-2.css', 'css/pages/nexus-home-3.css',
  'css/pages/nexus-login-1.css', 'css/pages/nexus-onboarding-1.css', 'css/pages/nexus-setup-code-1.css',
  'css/runtime/nexus-badge-style.css', 'css/runtime/nexus-base-layout.css', 'css/runtime/nexus-dark-overrides.css',
  'css/runtime/nexus-preview-scroll.css', 'css/runtime/nx-demo-preview-style.css', 'css/runtime/nx-dialog-style.css',
  'css/runtime/nx-feedback-style.css', 'css/runtime/nx-toast-style.css', 'css/runtime/nx-undo-style.css',
  'fonts/inter/inter.css',
  'js/lucide.js',
  'theme.js', 'auth.js', 'data.js', 'demo-preview.js', 'device-controls.js', 'supported-devices.js',
  'lan-connectors.js', 'integrations-page.js', 'pair-page.js', 'nexus-pair-page.js', 'nexus-account-security-page.js', 'nexus-chat-config.js', 'nexus-chat-page.js', 'nexus-home-hydrate.js', 'nexus-home-page.js', 'nexus-smart-config.js', 'nexus-smart-hydrate.js', 'nexus-smart-page.js', 'skills-page.js', 'household-page.js', 'family-chat-page.js', 'lan-mqtt.js', 'automation-engine.js', 'i18n.js', 'language-picker.js', 'lang-en.js',
  'ai-fab.js', 'sheet-gestures.js', 'sheet-focus.js', 'nexus-dialog.js', 'nexus-undo.js', 'nexus-select.js', 'nexus-assistant.js', 'nexus-feedback.js', 'nexus-speech.js', 'login-page.js', 'nexus-leave-home-summary-page.js', 'scene-page-icons.js', 'nexus-board-page.js', 'nexus-logs-page.js', 'nexus-services-page.js', 'nexus-smart-app-detail-page.js', 'nexus-orders-page.js', 'nexus-home-schedule-page.js', 'nexus-movie-mode-page.js', 'nexus-air-quality-page.js', 'nexus-carplay-page.js', 'nexus-ai-protect-page.js', 'nexus-guest-mode-page.js', 'nexus-home-network-page.js', 'nexus-cards-page.js', 'nexus-forgot-password-page.js', 'nexus-energy-devices-page.js', 'nexus-dnd-config.js', 'nexus-dnd-page.js', 'nexus-menu-config.js', 'nexus-menu-page.js', 'nexus-web-guard.js', 'nexus-web-page.js', 'nexus-homekit-platform.js', 'nexus-homekit-desktop-bridge.js', 'nexus-homekit-page.js', 'nexus-room-scenes-storage.js', 'nexus-room-scenes-page.js', 'nexus-room-scenes-icons.js', 'nexus-feedback-page.js', 'nexus-instant-notifications-page.js', 'nexus-instant-notifications-push.js', 'nexus-scenario-settings-compat.js', 'nexus-scenario-settings-page.js', 'nexus-setup-code-config.js', 'nexus-setup-code-page.js', 'nexus-multi-video-page.js', 'nexus-multi-video-icons.js', 'nexus-onboarding-page.js', 'nexus-onboarding-mockups.js', 'nexus-billing-page.js', 'nexus-messages-page.js', 'nexus-device-updates-page.js', 'nexus-device-updates-toast.js', 'nexus-device-page.js', 'nexus-map-page.js', 'nexus-discover-hydrate.js', 'nexus-discover-icons.js', 'nexus-discover-page.js', 'nexus-lighting-master-page.js', 'nexus-lighting-master-icons.js', 'nexus-siri-platform.js', 'nexus-siri-storage.js', 'nexus-siri-shortcuts-page.js', 'nexus-energy-strategy-page.js', 'nexus-energy-page.js', 'nexus-energy-metrics.js', 'nexus-register-oauth.js', 'nexus-register-icons.js', 'nexus-register-password.js', 'nexus-register-page.js', 'nexus-user-info-page.js', 'nexus-skills-page.js', 'nexus-plus-page.js', 'nexus-scan-page.js', 'nexus-program-page.js',
  // theme.js her sayfada bunları da enjekte ediyor; kabukta yoksa ilk çevrimdışı açılışta eksik kalırlar.
  'notify.js', 'command-palette.js', 'push.js', 'household-cloud.js', 'app-version.js', 'update-check.js', 'settings-diagnostics.js', 'profile-page.js', 'settings-page.js', 'settings-remote-page.js', 'desktop-rail.js', 'security-mode.js', 'location-trigger.js', 'energy-strategies.js',
  'icons/icon-192.webp', 'icons/icon-512.webp',
  'nexus-home.html', 'nexus-login.html', 'nexus-onboarding.html'
];

// Telefon uygulaması (https://localhost): dosyalar pakette, önbellek güncellemeden sonra eski sürümü gösterir.
// Orada bu çalışan kendini kaldırır; eski kurulumdan kalan sayfa bir kez yeniden yüklenir.
var NATIVE = self.location.protocol === 'https:' && self.location.host === 'localhost';

self.addEventListener('install', function (e) {
  if (NATIVE) { e.waitUntil(self.skipWaiting()); return; }
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // Kabuk tek tek eklenir; bir öğe yoksa kurulum patlamasın
    return Promise.allSettled(SHELL.map(function (f) { return c.add(f); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  if (NATIVE) {
    e.waitUntil(caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
      .then(function () { return self.clients.matchAll({ type: 'window' }); })
      .then(function (pages) {
        return self.registration.unregister().then(function () {
          pages.forEach(function (p) { p.navigate(p.url).catch(function () {}); });
        });
      }));
    return;
  }
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

var NEVER = /supabase|open-meteo|whop|workers\.dev|api\.github|geocoding/;

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (NATIVE || req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return; // yerel ağ/API trafiğine dokunma
  if (NEVER.test(url.pathname)) return;

  var isAsset = /\.(css|js|webp|png|svg|woff2?|ttf)$/i.test(url.pathname) || url.pathname.indexOf('/fonts/') === 0 || url.pathname.indexOf('/icons/') === 0;

  if (isAsset) {
    // stale-while-revalidate
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }

  // sayfalar: network-first
  if (req.mode === 'navigate' || /\.html$/i.test(url.pathname)) {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match('nexus-home.html').then(function (h) { return h || Response.error(); });
      });
    }));
  }
});
