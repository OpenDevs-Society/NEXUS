// auth.js
// NEXUS Global Authentication and Data Persistence Guard

(function() {
  const CURRENT_USER_KEY = 'nexusCurrentUser';

  // Site telefon çerçevesi: gerçek arayüzde gezilir, özellik çalışmaz.
  // sessionStorage kullanılır ki aynı kökteki gerçek hesap oturumu bozulmasın
  // ve doğrudan sekmede açıldığında da sayfalar arası gezinti boyunca önizleme modu korunsun.
  const isPreviewMode = (function() {
    try {
      // Önizleme yalnızca web sitesinindir: kurulu uygulamada adres eki girişi atlatamaz.
      var cap = window.Capacitor;
      if (window.nexusDesktop || (cap && cap.isNativePlatform && cap.isNativePlatform())) return false;
      if (/[?&](preview|demo)=1/.test(window.location.search)) {
        sessionStorage.setItem('nexusPreviewMode', '1');
        return true;
      }
      if (window.self !== window.top) return true;
      if (sessionStorage.getItem('nexusPreviewMode') === '1') return true;
      return false;
    } catch {
      return true;
    }
  })();
  window.nexusPreview = isPreviewMode;

  // Sayfa adı + public sayfa denetimi — IIFE seviyesinde: hem enforceAuth hem
  // aşağıdaki önizleme postMessage bloğu aynı değişkenleri kullanır. (Bunlar
  // enforceAuth içinden yönetilince önizleme iframe'inde ReferenceError fırlayıp
  // auth.js'in geri kalı — nexusGetItem vb. hiç tanımlanmadan — kesiliyordu.)
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const isPublicPage = [
    'nexus-login.html', 'nexus-onboarding.html', 'nexus-forgot-password.html', 'nexus-register.html',
    'nexus-login', 'nexus-onboarding', 'nexus-forgot-password', 'nexus-register'
  ].includes(page);

  // Bu cihazda en az bir kez oturum açıldı mı? Açıldıysa kullanıcı artık "yeni gelen"
  // değildir: çıkıştan sonra karşılama (onboarding) yerine giriş ekranına döner.
  const EVER_LOGGED_IN_KEY = 'nexusEverLoggedIn';
  try {
    if (!isPreviewMode && localStorage.getItem(CURRENT_USER_KEY) && localStorage.getItem(EVER_LOGGED_IN_KEY) !== '1') {
      localStorage.setItem(EVER_LOGGED_IN_KEY, '1');
    }
  } catch (e) { /* özel mod */ }
  function everLoggedIn() {
    try { return localStorage.getItem(EVER_LOGGED_IN_KEY) === '1'; } catch (e) { return false; }
  }

  // Only seal final values. The rollback journal compares exact stored bytes.
  const sealedPrefix = 'nx-auth:1:';
  function authBridge() {
    return (window.nexusDesktop && window.nexusDesktop.secretCrypt) || window.NexusSecure;
  }
  function seal(kind, value) {
    var bridge = authBridge();
    if (!bridge) return value; // Browser and platforms without a native key store
    if (!bridge.available()) throw new Error('Key store unavailable');
    var ciphertext = bridge.encrypt(JSON.stringify([kind, value]));
    if (!ciphertext || typeof ciphertext !== 'string') throw new Error('Session encryption failed');
    return sealedPrefix + ciphertext;
  }
  function openRecord(kind, raw) {
    if (raw == null || raw.indexOf(sealedPrefix) !== 0) return raw;
    var bridge = authBridge();
    if (!bridge || !bridge.available()) throw new Error('Key store unavailable');
    var pair = JSON.parse(bridge.decrypt(raw.slice(sealedPrefix.length)));
    if (!Array.isArray(pair) || pair[0] !== kind || typeof pair[1] !== 'string') {
      throw new Error('Invalid session record');
    }
    return pair[1];
  }
  window.nexusAuthStorage = Object.freeze({ seal: seal, open: openRecord });

  function cloudSessionAssured(user) {
    try {
      var canonical = String(user || '').trim().toLowerCase();
      var pointer = String(localStorage.getItem('nexusCloudSessionOwner') || '');
      var keys = [];
      // Başka hesaba ait pointer, yeni bir yerel hesabın cloud oturumu gibi okunamaz.
      if (pointer && (!canonical || pointer.toLowerCase() === canonical)) keys.push(pointer + '_nexusCloudSession');
      if (user) keys.push(user + '_nexusCloudSession');
      if (canonical && canonical !== user) keys.push(canonical + '_nexusCloudSession');
      keys.push('nexusCloudSession'); // en eski şema; sahibi bilinmiyorsa fail-closed okunur
      for (var i = 0; i < keys.length; i++) {
        var raw = localStorage.getItem(keys[i]);
        if (!raw) continue;
        var session = JSON.parse(openRecord('session', raw));
        if (!session || !session.accessToken) return false;
        var marker = localStorage.getItem('nexusMfaAssuredToken');
        if (openRecord('assurance', marker) !== session.accessToken) return false;
        // Upgrade matching legacy records on navigation, before a new operation starts.
        if (authBridge()) {
          var nextRaw = raw.indexOf(sealedPrefix) === 0 ? raw : seal('session', raw);
          var nextMarker = marker.indexOf(sealedPrefix) === 0 ? marker : seal('assurance', marker);
          if (localStorage.getItem(keys[i]) !== raw || localStorage.getItem('nexusMfaAssuredToken') !== marker) return false;
          if (nextRaw !== raw) localStorage.setItem(keys[i], nextRaw);
          if (nextMarker !== marker) localStorage.setItem('nexusMfaAssuredToken', nextMarker);
        }
        return true;
      }
      return true; // yerel hesap: cloud session yok, MFA barrier'ı uygulanmaz
    } catch (e) {
      return false;
    }
  }

  // Yönlendirme (Auth Guard) Mantığı
  function enforceAuth() {
    let user = null;
    try { user = localStorage.getItem(CURRENT_USER_KEY); } catch (e) {
      if (!isPublicPage) window.location.replace('nexus-login.html');
      return;
    }

    if (isPreviewMode) {
      if (isPublicPage || page === 'index.html' || page === 'index' || page === '') {
        window.location.replace('nexus-home.html?preview=1');
        return;
      }
      return;
    }

    // E-posta bağlantısından (doğrulama / şifre sıfırlama / Google) dönülürken belirteçler adres çubuğundadır;
    // oturum açık olsa bile sayfa bunları işleyebilsin diye eve yönlendirilmez.
    if (user && isPublicPage && /[#&]access_token=/.test(window.location.hash || '')) return;

    // İkinci adım beklenirken parola oturumu uygulamaya yetmez.
    var mfaPending = false;
    try {
      mfaPending = localStorage.getItem('nexusMfaPending') === '1'
        || (localStorage.getItem('nexusMfaEnrolled') === '1' && localStorage.getItem('nexusSessionAal') === 'aal1');
    } catch (e) { mfaPending = true; }
    if (!cloudSessionAssured(user)) {
      mfaPending = true;
      try { localStorage.setItem('nexusMfaPending', '1'); } catch (e) { /* storage hatasında memory guard aşağıda */ }
    }
    if (mfaPending) {
      if (page !== 'nexus-login.html' && page !== 'nexus-login') {
        window.location.replace('nexus-login.html');
      }
      return;
    }

    if (!user) {
      if (!isPublicPage) {
        // Giriş yapmamışsa: ilk kez gelen karşılamaya, daha önce oturum açmış olan girişe gider.
        window.location.replace(everLoggedIn() ? 'nexus-login.html' : 'nexus-onboarding.html');
      }
    } else {
      if (isPublicPage || page === 'index.html' || page === 'index' || page === '') {
        // Giriş yapmışsa ve public sayfaya girmeye çalışıyorsa eve yönlendir
        window.location.replace('nexus-home.html');
      }
    }
  }

  // Hemen çalıştır
  enforceAuth();

  // Site telefonu yenilenince aynı ekranda kalsın. Yalnızca sayfa adı gider.
  if (isPreviewMode && window.parent && window.parent !== window) {
    var previewPage = page;
    var previewIndex = '';
    try {
      var previewQuery = new URLSearchParams(window.location.search);
      if (/^\d+$/.test(previewQuery.get('i') || '')) previewIndex = previewQuery.get('i');
    } catch (e) {}
    if (/^nexus-[a-z0-9-]+\.html$/.test(previewPage) && !isPublicPage) {
      try {
        window.parent.postMessage({ source: 'nexus-preview', page: previewPage, index: previewIndex }, '*');
      } catch (e) {}
    }
  }

  // Veri İzolasyon (Ön-ek / Prefix) Fonksiyonları
  // İlk boyama hidrasyonu: depodan okunan değerler (hane adı) ilk boyadan ÖNCE uygulanır —
  // "yanlış değer görünüp sonra düzelmesi" önlenir. Sayfalar header'dan hemen sonra
  // window.nxHydrateEarly() çağırır; sayfa sonu script'leri asıl render'ı yine yapar.
  window.nxHydrateEarly = function () {
    try {
      var name = (typeof window.getPrimaryHouseholdName === 'function' ? window.getPrimaryHouseholdName() : null) || 'Evim';
      document.querySelectorAll('[data-bind="householdName"]').forEach(function (el) { el.textContent = name; });
    } catch (e) {}
  };

  window.nexusGetItem = function(key) {
    if (isPreviewMode) {
      if (key === CURRENT_USER_KEY) return 'preview';
      try { return sessionStorage.getItem('nxp_' + key); } catch (e) { return null; }
    }
    if (key === CURRENT_USER_KEY) return localStorage.getItem(key);
    
    const user = localStorage.getItem(CURRENT_USER_KEY) || 'guest';
    return localStorage.getItem(`${user}_${key}`);
  };

  window.nexusSetItem = function(key, value) {
    if (isPreviewMode) {
      if (key === CURRENT_USER_KEY) return;
      try {
        if (value === '' || value == null) sessionStorage.removeItem('nxp_' + key);
        else sessionStorage.setItem('nxp_' + key, String(value));
      } catch (e) {}
      return;
    }
    if (key === CURRENT_USER_KEY) {
      localStorage.setItem(key, value);
      return;
    }
    const user = localStorage.getItem(CURRENT_USER_KEY) || 'guest';
    localStorage.setItem(`${user}_${key}`, value);
  };

  // Depolama şema sürümü: anahtar biçimleri değişirse göç buradan yapılır (sessiz bozulma yerine).
  // v1 (2026-12-15): mevcut biçimler aynen korundu; rename gerekirse v2 bloğu eklenir.
  try {
    if (!isPreviewMode && !localStorage.getItem('nexusStorageSchema')) {
      localStorage.setItem('nexusStorageSchema', '1');
    }
  } catch (e) { /* özel mod */ }

  // Yerel (bulutsuz) hesap şifresi: düz metin değil, tuzlu PBKDF2-SHA256 özeti saklanır.
  // Kayıt biçimi: "v2:<tuz>:<özet>". Eski kayıtlar (düz metin nexus_mock_pw_ ve tek turlu
  // tuzlu SHA-256) ilk doğru girişte v2'ye yükseltilip eski hali silinir.
  var PW_PREFIX = 'nexus_pw_';
  var LEGACY_PREFIX = 'nexus_mock_pw_';
  var PBKDF2_ROUNDS = 150000;
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function hasSubtle() { return !!(window.crypto && crypto.subtle && window.TextEncoder); }
  function sha256(text) {
    if (hasSubtle()) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(hex);
    }
    return Promise.reject(new Error('Bu ortamda güvenli şifreleme yok'));
  }
  // Tek turlu SHA-256 çevrimdışı kırılabilir; PBKDF2 aynı özeti pahalı hale getirir.
  function pbkdf2(password, salt) {
    if (!hasSubtle()) return Promise.reject(new Error('Bu ortamda güvenli şifreleme yok'));
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(String(password)), 'PBKDF2', false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(String(salt)), iterations: PBKDF2_ROUNDS, hash: 'SHA-256' }, key, 256);
      })
      .then(hex);
  }
  function randomSalt() {
    var a = new Uint8Array(16);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.floor(Math.random() * 256); });
    return hex(a.buffer);
  }
  window.nexusLocalPassword = {
    exists: function (email) {
      email = String(email || '');
      return !!(localStorage.getItem(PW_PREFIX + email.trim().toLowerCase()) || localStorage.getItem(LEGACY_PREFIX + email.trim()) || localStorage.getItem(LEGACY_PREFIX + email.trim().toLowerCase()));
    },
    set: function (email, password) {
      email = String(email || '').trim().toLowerCase();
      var salt = randomSalt();
      return pbkdf2(password, salt).then(function (h) {
        localStorage.setItem(PW_PREFIX + email, 'v2:' + salt + ':' + h);
        localStorage.removeItem(LEGACY_PREFIX + email);
        return true;
      });
    },
    remove: function (email) {
      var raw = String(email || '').trim();
      var canonical = raw.toLowerCase();
      var ok = true;
      [PW_PREFIX + canonical, LEGACY_PREFIX + raw, LEGACY_PREFIX + canonical].forEach(function (key) {
        try { localStorage.removeItem(key); } catch (e) { ok = false; }
      });
      return ok;
    },
    // true: doğru, false: yanlış, null: bu e-postayla yerel hesap yok
    verify: function (email, password) {
      var raw = String(email || '').trim();
      email = raw.toLowerCase();
      var stored = localStorage.getItem(PW_PREFIX + email);
      if (stored) {
        var parts = stored.split(':');
        if (parts[0] === 'v2' && parts.length === 3) {
          return pbkdf2(password, parts[1]).then(function (h) { return h === parts[2]; });
        }
        if (parts.length === 2) {
          // Eski biçim (tuz:sha256): doğrula, tutarsa PBKDF2'ye yükselt.
          return sha256(parts[0] + ':' + password).then(function (h) {
            if (h !== parts[1]) return false;
            return window.nexusLocalPassword.set(email, password).then(function () { return true; });
          });
        }
        return Promise.resolve(false);
      }
      var legacy = localStorage.getItem(LEGACY_PREFIX + raw);
      if (legacy == null) legacy = localStorage.getItem(LEGACY_PREFIX + email);
      if (legacy == null) return Promise.resolve(null);
      if (legacy !== password) return Promise.resolve(false);
      localStorage.removeItem(LEGACY_PREFIX + raw);
      return window.nexusLocalPassword.set(email, password).then(function () { return true; });
    }
  };

  window.nexusRemoveItem = function(key) {
    if (isPreviewMode) {
      if (key === CURRENT_USER_KEY) return;
      try { sessionStorage.removeItem('nxp_' + key); } catch (e) {}
      return;
    }
    if (key === CURRENT_USER_KEY) {
      localStorage.removeItem(key);
      return;
    }
    const user = localStorage.getItem(CURRENT_USER_KEY) || 'guest';
    localStorage.removeItem(`${user}_${key}`);
  };

  if (isPreviewMode) {
    document.documentElement.classList.add('nexus-preview');

    function previewToast() {
      var old = document.getElementById('nexus-preview-toast');
      if (old) old.remove();
      var t = window.nexusT || function (tr) { return tr; };
      var box = document.createElement('div');
      box.id = 'nexus-preview-toast';
      box.setAttribute('role', 'status');
      var card = document.createElement('div');
      card.className = 'nx-preview-card';
      var kicker = document.createElement('p');
      kicker.className = 'nx-preview-kicker';
      kicker.textContent = t('Önizleme', 'Preview');
      var title = document.createElement('p');
      title.className = 'nx-preview-title';
      title.textContent = t('Bu bir önizleme', 'This is a preview');
      var text = document.createElement('p');
      text.className = 'nx-preview-text';
      text.textContent = t('Cihaz ekleme, ödeme ve hesap burada çalışmaz. Bunlar uygulamada yapılır.', 'Adding devices, billing and account actions do not run here. They run in the app.');
      card.appendChild(kicker);
      card.appendChild(title);
      card.appendChild(text);
      box.appendChild(card);
      box.addEventListener('click', function () { box.remove(); });
      document.body.appendChild(box);
      setTimeout(function () { if (box.parentNode) box.remove(); }, 4600);
    }
    function previewAllowed(el) {
      if (!el || !el.closest) return false;
      var a = el.closest('a[href]');
      if (a) {
        var h = String(a.getAttribute('href') || '').trim();
        if (/history\.(back|go)/i.test(h)) return true;
        if (h.charAt(0) === '#') return true;
        if (/^https?:\/\//i.test(h) && h.indexOf(location.host) === -1) return false;
        return true;
      }
      if (el.closest(':is([aria-label="Geri"],[data-nx-label="Geri"]), [data-purpose="bottom-nav"], [data-purpose="top-navigation"], header, nav')) return true;
      if (el.closest('[data-tab], [role="tab"]')) return true;
      return false;
    }
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('a, button, [onclick], input, select, textarea, [role="button"]') : null;
      if (!t) return;
      if (previewAllowed(t)) return;
      if (t.matches && t.matches('input, textarea, select') && t.type !== 'submit' && t.type !== 'button' && t.type !== 'range' && t.type !== 'checkbox') return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      previewToast();
    }, true);
  }

  window.nexusLogout = function() {
    var backToLogin = everLoggedIn();
    function finish() {
      localStorage.removeItem(CURRENT_USER_KEY);
      try { sessionStorage.removeItem('nexusPreviewMode'); } catch (e) {}
      // Oturumu bilerek kapatan kullanıcı giriş ekranına döner; ilk kez gelen karşılamaya.
      window.location.replace(backToLogin ? 'nexus-login.html' : 'index.html');
    }
    var cloud = window.nexusCloud;
    if (!cloud || !cloud.enabled || !cloud.enabled()) { finish(); return; }
    // Çıkıştan önce son değişiklikleri hesaba yaz (en çok 3 sn bekler), sonra oturumu kapat.
    var done = false;
    function closeSession() {
      if (done) return;
      done = true;
      Promise.resolve().then(function () { return cloud.signOut(); }).catch(function () {}).then(finish);
    }
    setTimeout(closeSession, 3000);
    Promise.resolve().then(function () { return cloud.syncAll(); }).catch(function () {}).then(closeSession);
  };
})();
