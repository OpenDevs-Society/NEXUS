/**
 * NEXUS PWA service worker (issue #17)
 * ------------------------------------
 * Amaç: kurulum (install) + temel çevrimdışı kabuk. Politikalar:
 *  - statik varlıklar (css/js/font/ikon): cache-first (stale-while-revalidate)
 *  - uygulama sayfaları (nexus-*.html): network-first, çevrimdışinda son kopya
 *  - API/lambilgi (supabase, open-meteo, whop, workers): asla önbelleklenmez
 * Cihaz kontrolü yerel ağa gider; SW bu isteklere dokunmaz (aynı-origin değil).
 */
var CACHE = 'nexus-shell-04faf2973c02'; // Sürüm elle yazılmaz: scripts/sync-www.mjs SHELL içeriğinin SHA-256'sını buraya damgalar (src/app ile www aynı damgayı taşır; bayat kabuk riski yok).
var SHELL = [
  'css/tailwind.css', 'css/nexus-ui.css', 'css/nexus-controls.css', 'css/nexus-desktop.css', 'css/quick-scenes.css', 'quick-scenes.js',
  'fonts/inter/inter.css',
  'js/lucide.js',
  'theme.js', 'auth.js', 'data.js', 'demo-preview.js', 'device-controls.js', 'supported-devices.js',
  'lan-connectors.js', 'integrations-page.js', 'pair-page.js', 'skills-page.js', 'household-page.js', 'family-chat-page.js', 'lan-mqtt.js', 'automation-engine.js', 'i18n.js', 'language-picker.js', 'lang-en.js',
  'ai-fab.js', 'sheet-gestures.js', 'sheet-focus.js', 'nexus-dialog.js', 'nexus-undo.js', 'nexus-select.js', 'nexus-assistant.js', 'nexus-feedback.js', 'nexus-speech.js', 'login-page.js',
  // theme.js her sayfada bunları da enjekte ediyor; kabukta yoksa ilk çevrimdışı açılışta eksik kalırlar.
  'notify.js', 'command-palette.js', 'push.js', 'household-cloud.js', 'app-version.js', 'update-check.js', 'settings-diagnostics.js', 'settings-page.js', 'settings-remote-page.js', 'desktop-rail.js', 'security-mode.js', 'location-trigger.js', 'energy-strategies.js',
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
