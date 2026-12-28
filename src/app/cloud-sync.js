// NEXUS — bulut hesap ve cihaz senkronu (Supabase).
//
// Neden SDK yok, REST var: Capacitor WebView'a 250 KB'lik bir SDK sokmak yerine
// Supabase'in açık REST uçları (GoTrue auth + PostgREST) kullanılıyor. Böylece
// bağımlılık eklenmiyor, tarayıcıda da telefonda da aynı kod koşuyor ve testlerde
// fetch'i taklit etmek yeterli oluyor.
//
// Anahtarlar repoda DURMAZ: cloud-config.js yerel dosyadan okunur (gitignore'da),
// örnek şablon cloud-config.example.js. Yapılandırma yoksa uygulama tamamen yerel
// çalışmaya devam eder — bulut, çekirdek deneyimin önünde koşul olmaz.

(function () {
  "use strict";

  // theme.js bu dosyayı her sayfaya ekler; sayfa ayrıca eklediyse ikinci çalışma yok sayılır.
  if (window.nexusCloud) return;

  var SESSION_KEY = "nexusCloudSession";
  var QUEUE_KEY = "nexusCloudPendingOps";
  var DEVICE_KEY = "nexusPairedDevices";
  var ASSURANCE_KEY = "nexusMfaAssuredToken";
  var mfaPendingMemory = false;
  var authGeneration = 0;

  function cfg() {
    var c = window.NEXUS_CLOUD;
    return c && c.url && c.anonKey ? c : null;
  }

  function enabled() {
    return !!cfg();
  }

  // --- oturum ---------------------------------------------------------------
  //
  // Sahip yazımı tek kurala bağlı: KÜÇÜK HARF. Supabase e-postayı küçülterek döndürür,
  // uygulama ise kullanıcının yazdığını ("Ensar@Gmail.com") olduğu gibi saklar. Eskiden
  // oturum küçük haliyle yazılıyor, nexusGetItem ile "yazıldığı haliyle" okunuyordu;
  // anahtar bölününce oturum bulunamıyor ve senkron HİÇBİR UYARI VERMEDEN duruyordu
  // (regresyon testi: packages/web/src/cloud-sync.test.ts).

  var OWNER_POINTER = "nexusCloudSessionOwner";

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function activeUser() {
    var u = String(safeGet("nexusCurrentUser") || "").trim();
    // currentUserKey() ile aynı kural: "guest" bir hesap değil, oturum Açığı için önektir.
    return u === "guest" ? "" : u;
  }

  function canonicalOwner(email) {
    var raw = String(email || activeUser() || "").trim();
    return raw ? raw.toLowerCase() : "";
  }

  // Aktif kullanıcının olası yazımları: yazıldığı hali + kanonik (küçük) hali.
  function ownerSpellings(canonical) {
    var names = [];
    var active = activeUser();
    if (active && active.toLowerCase() === canonical) names.push(active);
    if (names.indexOf(canonical) === -1) names.push(canonical);
    return names;
  }

  function readSession() {
    var canonical = canonicalOwner("");
    var keys = ownerSpellings(canonical).map(function (n) { return n + "_" + SESSION_KEY; });
    // Girişin hemen sonrasında (aktif kullanıcı henüz güncellenmemiş) ya da tek başına
    // açılan sayfalarda: en son yazılan oturumun sahibi işaretten bulunur.
    var pointer = String(safeGet(OWNER_POINTER) || "");
    if (pointer && (!canonical || pointer.toLowerCase() === canonical)) {
      var pointed = pointer + "_" + SESSION_KEY;
      if (keys.indexOf(pointed) === -1) keys.push(pointed);
    }
    for (var i = 0; i < keys.length; i++) {
      var raw = safeGet(keys[i]);
      if (!raw) continue;
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.accessToken) return parsed;
      } catch (e) { /* bozuk kayıt: sonraki yazım denenir */ }
    }
    return null;
  }

  // Aktif kullanıcı yazımı ile kanonik yazım YALNIZCA büyük/küçük harften farklıysa o
  // önek altındaki kayıtlar kanoniğe taşınır; cihazların ve ayarların görünmez kalması
  // veri kaybı gibi görünüyordu. Farklı bir adrese taşımaya asla kalkışmaz.
  function adoptSpelling(canonical) {
    var active = activeUser();
    if (!active || active === canonical || active.toLowerCase() !== canonical) return 0;
    var from = active + "_";
    var to = canonical + "_";
    var keys = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var full = localStorage.key(i);
        if (full && full.indexOf(from) === 0) keys.push(full);
      }
    } catch (e) {
      return 0;
    }
    var moved = 0;
    keys.forEach(function (full) {
      var target = to + full.slice(from.length);
      try {
        if (safeGet(target) === null) {
          localStorage.setItem(target, safeGet(full));
          moved++;
        }
        localStorage.removeItem(full);
      } catch (e) { /* kota dolu: kalan kayıt eski önekinde durur, sonraki girişte yeniden denenir */ }
    });
    try {
      localStorage.setItem("nexusCurrentUser", canonical);
    } catch (e) { /* özel mod */ }
    return moved;
  }

  // Oturum, sahibinin e-postasıyla anahtarlanır. Giriş sırasında aktif kullanıcı henüz
  // ayarlanmamış olabilir; eskiden bu yüzden oturum "guest_" altına düşüp senkron hiç
  // çalışmıyordu.
  function writeSession(session) {
    authGeneration++; // gecikmiş refresh/OAuth response'ı eski session'ı geri yazamasın
    clearMfaAssurance();
    var canonical = canonicalOwner(session && session.email ? session.email : activeUser()) || "guest";
    var canonicalKey = canonical + "_" + SESSION_KEY;
    var ok = true;
    try {
      if (session) {
        adoptSpelling(canonical);
        localStorage.setItem(canonicalKey, JSON.stringify(session));
        localStorage.setItem(OWNER_POINTER, canonical);
      } else {
        // Active user yoksa veya e-posta değişmişse yalnız canonical anahtarı silmek
        // pointer'ın gösterdiği gerçek oturumu orphan bırakırdı. İkisini de temizle.
        var pointed = String(localStorage.getItem(OWNER_POINTER) || "");
        var owners = ownerSpellings(canonical);
        if (owners.indexOf(canonical) === -1) owners.push(canonical);
        var knownPointer = owners.some(function (name) { return name.toLowerCase() === pointed.toLowerCase(); });
        if (pointed && !knownPointer) owners.push(pointed);
        owners.forEach(function (name) { localStorage.removeItem(name + "_" + SESSION_KEY); });
        localStorage.removeItem(OWNER_POINTER);
      }
      // Aynı sahibin diğer yazımlarında kalmış oturum kayıtları temizlenir: yarım kalan
      // girişler ikinci bir hesap gibi davranmasın.
      ownerSpellings(canonical).forEach(function (name) {
        var key = name + "_" + SESSION_KEY;
        if (key !== canonicalKey) localStorage.removeItem(key);
      });
      localStorage.removeItem(SESSION_KEY); // en eski şema: öneksiz tek kayıt
    } catch (e) {
      ok = false; // çağıran success döndürmesin; storage hatası fail-closed revoke edilir
    } finally {
      // Marker temizliği önceki storage hatası yüzünden atlanamaz; aksi hâlde signOut pending'i yaşatır.
      noteAssurance(session);
    }
    return ok;
  }

  function sameOwner(a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  }

  function sameAccount(a, b) {
    if (!a || !b) return false;
    if (a.userId || b.userId) return !!(a.userId && b.userId && a.userId === b.userId);
    return sameOwner(a.email, b.email);
  }

  function clearActiveUser() {
    try {
      localStorage.removeItem("nexusCurrentUser");
      return true;
    } catch (e) {
      return false;
    }
  }

  // Oturum belirtecindeki güvence düzeyi (aal). İkinci adım açıksa aal1 oturum
  // uygulamaya alınmaz; kod doğrulanınca Supabase aal2 belirteç verir.
  function jwtClaims(token) {
    try {
      var part = String(token || "").split(".")[1] || "";
      if (!part) return {};
      var pad = part.length % 4 === 0 ? "" : "====".slice(part.length % 4);
      var json = atob(part.replace(/-/g, "+").replace(/_/g, "/") + pad);
      return JSON.parse(json) || {};
    } catch (e) {
      return {};
    }
  }

  function noteAssurance(session) {
    if (!session || !session.accessToken) {
      try {
        localStorage.removeItem("nexusSessionAal");
        localStorage.removeItem("nexusMfaEnrolled");
      } catch (e) { /* özel mod */ }
      clearMfaAssurance();
      setMfaPending(false);
      return;
    }
    var aal = jwtClaims(session.accessToken).aal || "aal1";
    try { localStorage.setItem("nexusSessionAal", aal); } catch (e) { /* özel mod */ }
    if (aal === "aal2") {
      setMfaPending(false);
      return;
    }
    var enrolled = true; // okuma hatasında fail-open yerine fail-closed
    try { enrolled = localStorage.getItem("nexusMfaEnrolled") === "1"; } catch (e) { /* özel mod */ }
    if (enrolled) setMfaPending(true);
  }

  function setMfaPending(on) {
    mfaPendingMemory = !!on;
    if (on && typeof rt !== "undefined" && rt) rtStop();
    try {
      if (on) localStorage.setItem("nexusMfaPending", "1");
      else localStorage.removeItem("nexusMfaPending");
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearMfaAssurance() {
    try { localStorage.removeItem(ASSURANCE_KEY); } catch (e) { /* özel mod */ }
  }

  function assureSession(session) {
    if (!session || !session.accessToken) return false;
    try {
      // Token zaten aynı origin'deki session kaydında durur; bu marker sync/yedek dışında tutulur.
      localStorage.setItem(ASSURANCE_KEY, session.accessToken);
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasMfaAssurance(session) {
    if (!session || !session.accessToken) return false;
    try { return localStorage.getItem(ASSURANCE_KEY) === session.accessToken; } catch (e) { return false; }
  }

  function revokeUnverifiedSession() {
    // Pending yazılamıyorsa reload'da kanıt kalmaz; AAL1 local oturumu bilerek kapat.
    writeSession(null);
    try { localStorage.removeItem("nexusCurrentUser"); } catch (e) { /* özel mod */ }
    // Silme de hata verdiyse eski owner pointer bu runtime'da REST'e devam edemesin.
    // Yeni ve başarılı bir faktör sonucu setMfaPending(false) ile bu kilidi açar.
    mfaPendingMemory = true;
  }

  function authHeader(current) {
    return { Authorization: "Bearer " + current.accessToken };
  }

  function expiryFrom(data) {
    var now = Date.now();
    return now + (data.expires_in || 3600) * 1000 - 60 * 1000; // 60 sn pay
  }

  function mfaRestBlocked(path, options) {
    if (!mfaBlocking()) return false;
    if (path.indexOf("/auth/v1/") !== 0) return true;
    // Auth öneki tek başına izin demek değildir: pending AAL1 ile parola/e-posta
    // değiştirme veya MFA faktörünü silme ucu çağrılamaz. Yalnız oturumu kuran,
    // faktörü okuyan/doğrulayan ve çıkış yapan dar alt küme açıktır.
    var method = String((options && options.method) || "GET").toUpperCase();
    if (method === "POST" && path.indexOf("/auth/v1/token?grant_type=") === 0) return false;
    if (method === "GET" && path === "/auth/v1/user") return false;
    if (method === "POST" && path === "/auth/v1/logout") return false;
    // Yeni faktör kaydı pending sırasında asla meşru değil: çalınmış parola
    // ile saldırgan kendi TOTP'ini ekleyip verify ederek AAL2 alamaz.
    if (method === "POST" && /^\/auth\/v1\/factors\/[^/]+\/(challenge|verify)$/.test(path)) return false;
    return true;
  }

  function api(path, options, onRequest) {
    // Pending sırasında auth/faktör/verify/logout dışındaki hiçbir REST çağrısı gidemez.
    // Bu merkezi kapı timer, visibility, online, pagehide ve logout-öncesi sync yollarını da kapsar.
    var requestGeneration = authGeneration;
    var authPath = path.indexOf("/auth/v1/") === 0;
    if (mfaRestBlocked(path, options)) return Promise.reject(mfaError("mfa_required"));
    var config = cfg();
    if (!config) return Promise.reject(new Error("bulut yapılandırması yok"));
    if (!authPath) {
      // signOut sonrası mfaBlocking false olabilir; eski chain'in capture edilmiş JWT'siyle
      // yeni POST atmasını oturum/token eşleşmesiyle engelle. Uçan yanıt generation ile düşer.
      var requestSession = readSession();
      var requestHeaders = (options && options.headers) || {};
      var authorization = requestHeaders.Authorization || requestHeaders.authorization || "";
      if (!requestSession || !requestSession.accessToken || authorization !== "Bearer " + requestSession.accessToken) {
        return Promise.reject(mfaError("mfa_required"));
      }
    }
    // Hassas akışlar "istek gerçekten gönderildi mi" bilgisiyle belirsiz sunucu
    // sonucunu erken kapı reddinden ayırabilir. Diğer çağıranlar bu kancayı kullanmaz.
    if (typeof onRequest === "function") onRequest();
    return fetch(config.url.replace(/\/+$/, "") + path,
      Object.assign({}, options, {
        headers: Object.assign(
          { apikey: config.anonKey, "Content-Type": "application/json" },
          options && options.headers ? options.headers : {},
        ),
      }),
    ).then(function (res) {
      return res.text().then(function (text) {
        // İstek uçarken signOut/yeni giriş/cross-tab event olduysa eski response
        // çağırana uygulanamaz; pending oluştuysa body yine okunup parse edilmez.
        if (requestGeneration !== authGeneration) throw mfaError("mfa_required");
        if (mfaRestBlocked(path, options)) throw mfaError("mfa_required");
        var body = text ? JSON.parse(text) : {};
        if (!res.ok) {
          var error = new Error((body && (body.error_description || body.msg || body.message || body.error)) || ("http " + res.status));
          error.status = res.status;
          // Sunucunun makine okunur hata kodu (ör. email_exists, same_email): arayüz gerçek nedeni ayırt edebilsin.
          error.code = String((body && (body.error_code || body.code)) || "");
          throw error;
        }
        return body;
      });
    });
  }

  // Web adresi: e-posta bağlantıları (doğrulama, şifre sıfırlama) ve Google girişi buraya döner.
  // Masaüstü (nexus://) ve Android (https://localhost) kendi adreslerine dönemez; site
  // belirteci yakalar ve oturumu açar. Eski web uygulaması adresi (nexus-web-jre.pages.dev)
  // kapatıldı; canlı site kullanılır.
  var WEB_URL = "https://nexus-smarthome.pages.dev";

  function isNativeApp() {
    try {
      if (typeof window === "undefined") return false;
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" && window.Capacitor.isNativePlatform()) return true;
    } catch (e) {}
    return false;
  }

  function isWebOrigin() {
    if (typeof location === "undefined") return false;
    if (isNativeApp()) return false;
    return /^https?:$/.test(location.protocol);
  }

  function webBase() {
    var c = cfg();
    return isWebOrigin() ? location.origin : ((c && c.webUrl) || WEB_URL).replace(/\/+$/, "");
  }

  function isDesktopApp() {
    return typeof window !== "undefined" && !!(window.nexusDesktop || (typeof location !== "undefined" && location.protocol === "nexus:"));
  }

  // Mobil uygulamada Google dönüşü: sistem tarayıcısı siteye döner, site
  // /app-auth.html üzerinden belirteçleri nexus://auth adresine taşır.
  // Supabase yalnız site alan adına (ve loopback'e) yönlendirmeye izin verir;
  // bu yüzden doğrudan özel şema yerine site aktarımı kullanılır.
  var NATIVE_AUTH_REDIRECT = WEB_URL + "/app-auth.html";

  function nativeBrowser() {
    try {
      return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser) || null;
    } catch (e) { return null; }
  }

  // Google ile giriş web adresinde, masaüstü uygulamasında ve mobil uygulamada sunulur.
  // Mobilde eklenti yoksa düğme gösterilmez; basıldığında hiçbir şey olmayan düğme bırakılmaz.
  function googleAvailable() {
    if (!enabled()) return false;
    if (isWebOrigin() || isDesktopApp()) return true;
    return isNativeApp() && !!nativeBrowser();
  }

  function sessionFrom(data, fallbackEmail) {
    var user = data.user || {};
    var meta = user.user_metadata || {};
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: expiryFrom(data),
      userId: user.id || null,
      email: user.email || fallbackEmail || "",
      name: meta.full_name || meta.name || "",
      avatar: meta.avatar_url || meta.picture || "",
    };
  }

  function grant(idToken, refresh) {
    var generation = authGeneration;
    var previous = refresh ? readSession() : null;
    var previousOwner = canonicalOwner(previous && previous.email ? previous.email : "");
    var wasAssured = refresh && hasMfaAssurance(previous);
    return api("/auth/v1/token?grant_type=" + (refresh ? "refresh_token" : "password"), {
      method: "POST",
      body: JSON.stringify(refresh ? { refresh_token: idToken } : { email: idToken.email, password: idToken.password }),
    }).then(function (data) {
      if (generation !== authGeneration) throw mfaError("mfa_required");
      var session = sessionFrom(data, (idToken && idToken.email) || (previous && previous.email) || "");
      // Refresh token başka bir kullanıcıya ait bir oturum döndürürse eski oturumu
      // koruyup devam etmek yerine yerel kimlik durumunu da revoke et.
      if (refresh && previous && session.userId !== previous.userId) throw mfaStorageFailure();
      if (!session.name && previous && previous.name) session.name = previous.name;
      if (!session.avatar && previous && previous.avatar) session.avatar = previous.avatar;
      if (!writeSession(session)) throw mfaStorageFailure();
      var nextOwner = canonicalOwner(session.email || "");
      if (refresh && previousOwner && nextOwner && previousOwner !== nextOwner) {
        // Sunucu aynı user id için yeni doğrulanmış e-postayı bildirdi. Yeni session
        // yazıldıktan sonra eski öneki taşı ve active owner'ı değiştir; aksi hâlde
        // readSession eski token'ı görüp yeni assurance'ı yanlış oturuma uygular.
        try {
          migrateOwner(previousOwner, nextOwner);
          localStorage.setItem("nexusCurrentUser", session.email);
        } catch (e) {
          throw mfaStorageFailure();
        }
      }
      if (refresh && wasAssured) {
        // Assurance eski token'a aitti; yeni token'a körlemesine taşıma. Aynı kullanıcı
        // için faktör/AAL sonucunu yeniden kanıtla; TOTP çıkarsa pending bariyeri kalır.
        return needsSecondFactor(session).then(function () { return session; });
      }
      return session;
    });
  }

  function accountLang() {
    var lang = (typeof window !== "undefined" && window.nexusLang) || "tr";
    return lang === "en" ? "en" : "tr";
  }

  function mfaError(code) {
    var messages = {
      mfa_required: ["İkinci adım doğrulaması gerekiyor.", "Second-factor verification is required."],
      mfa_storage: ["Oturum güvenli şekilde kapatıldı. Lütfen tekrar giriş yapın.", "The session was closed safely. Please sign in again."],
      mfa_factor_response: ["Faktör listesi doğrulanamadı. Lütfen tekrar dene.", "We could not verify the factor list. Please try again."],
      mfa_unsupported: ["Bu hesap desteklenmeyen bir ikinci adım yöntemi kullanıyor. Giriş engellendi.", "This account uses an unsupported second-factor method. Sign-in was blocked."],
    };
    var pair = messages[code] || messages.mfa_required;
    var error = new Error(accountLang() === "en" ? pair[1] : pair[0]);
    error.code = code;
    return error;
  }

  function mfaStorageFailure() {
    revokeUnverifiedSession();
    return mfaError("mfa_storage");
  }

  // Hesaba dili yazar. Supabase mektup şablonu bu alana bakıp yalnız o dili gönderir.
  // Oturum yokken (şifre sıfırlama ekranı) yazılamaz; son girişte kaydedilen dil kullanılır.
  function rememberMailLang(current) {
    if (!current || !current.accessToken || !enabled()) return Promise.resolve();
    var lang = accountLang();
    try {
      if (window.sessionStorage && window.sessionStorage.getItem("nexusMailLang") === lang) return Promise.resolve();
    } catch (e) { /* özel mod */ }
    return api("/auth/v1/user", {
      method: "PUT",
      headers: { Authorization: "Bearer " + current.accessToken },
      body: JSON.stringify({ data: { lang: lang } }),
    }).then(function () {
      try { if (window.sessionStorage) window.sessionStorage.setItem("nexusMailLang", lang); } catch (e) { /* özel mod */ }
    }, function () { /* mektup dili yazılamadı; şablon İngilizceye düşer */ });
  }

  function signIn(email, password) {
    return grant({ email: email, password: password });
  }

  // İki adımlı doğrulama: Supabase Auth TOTP (kimlik uygulaması). Yerel parola
  // özeti ikinci adım sayılmaz; faktör yoksa "açık" denmez.
  function listFactors(explicitCurrent) {
    var current = explicitCurrent || readSession();
    if (!current) return Promise.resolve([]);
    // Supabase Auth (GoTrue) faktörleri ayrı bir GET ucundan vermez: /auth/v1/factors yalnızca kayıt (POST) ile
    // challenge/verify/silme içindir. Faktör listesi kullanıcı kaydında gelir (supabase-js mfa.listFactors da böyle okur).
    return api("/auth/v1/user", { headers: authHeader(current) }).then(function (body) {
      // Bu uç kimliği doğrulanmış GoTrue kullanıcı kaydını döndürür. Kimliksiz bir
      // {} / [] / {factors:[]} yanıtı "MFA yok" kanıtı değildir; yanlış kullanıcıya
      // ait bir yanıt da asla mevcut oturumun faktör durumu sayılmaz.
      if (!body || typeof body !== "object" || Array.isArray(body) ||
        typeof body.id !== "string" || !body.id || !current.userId || body.id !== current.userId) {
        throw mfaError("mfa_factor_response");
      }
      var fields = ["factors", "all", "totp", "phone"];
      for (var i = 0; i < fields.length; i++) {
        if (Object.prototype.hasOwnProperty.call(body, fields[i]) && !Array.isArray(body[fields[i]])) {
          throw mfaError("mfa_factor_response");
        }
      }
      if (Array.isArray(body.factors)) return body.factors;
      if (Array.isArray(body.all)) return body.all;
      if (Array.isArray(body.totp)) {
        return body.totp.concat(Array.isArray(body.phone) ? body.phone : []);
      }
      if (Array.isArray(body.phone)) return body.phone;
      // Kimlikli GoTrue kullanıcı kaydında faktör alanı yoksa meşru no-factor yanıtıdır.
      return [];
    });
  }

  function verifiedTotp(factors) {
    return (factors || []).filter(function (factor) {
      var type = factor && (factor.factor_type || factor.factorType);
      return type === "totp" && factor.status === "verified";
    });
  }

  function needsSecondFactor(explicitCurrent) {
    var current = explicitCurrent || readSession();
    if (!current || !current.accessToken) return Promise.resolve(false);
    var generation = authGeneration;
    if ((jwtClaims(current.accessToken).aal || "aal1") === "aal2") {
      if (!assureSession(current)) return Promise.reject(mfaStorageFailure());
      if (!setMfaPending(false) || mfaBlocking()) return Promise.reject(mfaStorageFailure());
      return Promise.resolve(false);
    }
    // Faktör durumu bilinmeden AAL1 oturum uygulamaya girmez. Sorgu hata verirse pending
    // bilerek kalır; başarılı ve tanınmış boş liste aşağıda temizler.
    if (!setMfaPending(true)) return Promise.reject(mfaStorageFailure());
    clearMfaAssurance();
    return listFactors(current).then(function (factors) {
      // signOut/yeni giriş/cross-tab session olayı bu sorgu uçarken olduysa eski
      // faktör yanıtı yeni oturumun pending veya assurance durumunu değiştiremez.
      if (generation !== authGeneration) throw mfaError("mfa_required");
      var malformed = factors.some(function (factor) {
        return !factor || typeof factor !== "object" || !factor.id ||
          !(factor.factor_type || factor.factorType) || !factor.status;
      });
      if (malformed) throw mfaError("mfa_factor_response");
      var verified = factors.filter(function (factor) { return factor.status === "verified"; });
      var totp = verifiedTotp(factors);
      // Telefon/desteklenmeyen faktör de MFA'dır; boş liste gibi yorumlanıp pending temizlenemez.
      if (verified.length && !totp.length) throw mfaError("mfa_unsupported");
      var on = totp.length > 0;
      if (on) {
        try { localStorage.setItem("nexusMfaEnrolled", "1"); } catch (e) { throw mfaStorageFailure(); }
        if (!setMfaPending(true)) throw mfaStorageFailure();
      } else {
        try { localStorage.removeItem("nexusMfaEnrolled"); } catch (e) { throw mfaStorageFailure(); }
        if (!assureSession(current)) throw mfaStorageFailure();
        if (!setMfaPending(false) || mfaBlocking()) throw mfaStorageFailure();
      }
      return on;
    });
  }

  function enrollTotp() {
    var current = readSession();
    if (!current) return Promise.reject(new Error("bulut oturumu yok"));
    return listFactors().then(function (factors) {
      var stale = factors.filter(function (factor) {
        return (factor.factor_type || factor.factorType) === "totp" && factor.status !== "verified";
      });
      return stale.reduce(function (chain, factor) {
        return chain.then(function () { return unenrollFactor(factor.id); });
      }, Promise.resolve()).then(function () {
        return api("/auth/v1/factors", {
          method: "POST",
          headers: authHeader(current),
          body: JSON.stringify({ factor_type: "totp", friendly_name: "NEXUS", issuer: "NEXUS" }),
        });
      });
    });
  }

  function verifyTotp(code, factorId) {
    var current = readSession();
    if (!current) return Promise.reject(new Error("bulut oturumu yok"));
    var generation = authGeneration;
    var digits = String(code || "").replace(/\s/g, "");
    var pick = factorId ? Promise.resolve(factorId) : listFactors(current).then(function (factors) {
      var chosen = verifiedTotp(factors)[0] || factors.filter(function (factor) {
        return (factor.factor_type || factor.factorType) === "totp";
      })[0];
      if (!chosen) throw new Error("doğrulama ayarı yok");
      return chosen.id;
    });
    return pick.then(function (id) {
      if (generation !== authGeneration) throw mfaError("mfa_required");
      return api("/auth/v1/factors/" + encodeURIComponent(id) + "/challenge", {
        method: "POST",
        headers: authHeader(current),
        body: "{}",
      }).then(function (challenge) {
        if (generation !== authGeneration) throw mfaError("mfa_required");
        return api("/auth/v1/factors/" + encodeURIComponent(id) + "/verify", {
          method: "POST",
          headers: authHeader(current),
          body: JSON.stringify({ challenge_id: challenge.id, code: digits }),
        });
      });
    }).then(function (data) {
      if (generation !== authGeneration) throw mfaError("mfa_required");
      if (!data || !data.access_token) throw new Error("kod doğrulanamadı");
      var previous = readSession() || current;
      var session = sessionFrom(data, (previous && previous.email) || "");
      if (previous.userId && session.userId !== previous.userId) throw mfaError("mfa_required");
      if (!session.name && previous && previous.name) session.name = previous.name;
      if (!session.avatar && previous && previous.avatar) session.avatar = previous.avatar;
      if (!writeSession(session)) throw mfaStorageFailure();
      if (!assureSession(session)) throw mfaStorageFailure();
      try { localStorage.setItem("nexusMfaEnrolled", "1"); } catch (e) { throw mfaStorageFailure(); }
      if (!setMfaPending(false) || mfaBlocking()) throw mfaStorageFailure();
      return session;
    });
  }

  function unenrollFactor(factorId) {
    var current = readSession();
    if (!current || !factorId) return Promise.resolve(null);
    return api("/auth/v1/factors/" + encodeURIComponent(factorId), {
      method: "DELETE",
      headers: authHeader(current),
    });
  }

  function unenrollTotp(onlyId) {
    var generation = authGeneration;
    var current = readSession();
    if (!current) return Promise.reject(new Error("bulut oturumu yok"));
    return listFactors(current).then(function (factors) {
      var totp = factors.filter(function (factor) {
        if ((factor.factor_type || factor.factorType) !== "totp") return false;
        // onlyId verilince durum fark etmeksizin o faktörü sil (AAL2 sonrası doğrulanmış
        // faktör kapatılırken "verified" filtresi silmeyi engelliyordu — düzeltildi).
        if (onlyId) return factor.id === onlyId;
        return true;
      });
      return totp.reduce(function (chain, factor) {
        return chain.then(function () {
          if (generation !== authGeneration) throw mfaError("mfa_required");
          return unenrollFactor(factor.id);
        });
      }, Promise.resolve());
    }).then(function () {
      if (generation !== authGeneration) throw mfaError("mfa_required");
      var latest = readSession();
      if (!latest) return null;
      var refreshed = !onlyId && latest.refreshToken
        ? grant(latest.refreshToken, true)
        : Promise.resolve(latest);
      return refreshed.then(function (session) {
        if (!session) return null;
        // Marker'ları doğrudan silmek yerine sunucudaki güncel faktör durumunu yeniden
        // kanıtla. AAL1 pending iken silme zaten merkezi auth allowlist'inde engellenir.
        return needsSecondFactor(session).then(function (needs) {
          if (needs) throw mfaError("mfa_required");
          return readSession() || session;
        });
      });
    });
  }

  // Dönüş: { session, needsConfirmation }. E-posta doğrulaması açıksa oturum gelmez;
  // doğrulama bağlantısı site köküne döner (site kökü #type=signup belirtecini işler).
  function signUp(email, password, name) {
    var back = encodeURIComponent(webBase() + "/");
    var meta = { lang: accountLang() };
    if (name) meta.name = name;
    return api("/auth/v1/signup?redirect_to=" + back, {
      method: "POST",
      body: JSON.stringify({ email: email, password: password, data: meta }),
    }).then(function (created) {
      if (created && created.access_token) {
        return grant({ email: email, password: password }).then(
          function (session) { return { session: session, needsConfirmation: false }; },
          function (error) {
            if (error && /^mfa_/.test(String(error.code || ""))) throw error;
            return { session: null, needsConfirmation: true };
          },
        );
      }
      return { session: null, needsConfirmation: true };
    });
  }

  // Şifre sıfırlama e-postası gönderir (Supabase gönderir; bağlantı site köküne döner,
  // site kökü #type=recovery belirtecini yeni şifre formuna çevirir).
  function recover(email) {
    var back = encodeURIComponent(webBase() + "/");
    return api("/auth/v1/recover?redirect_to=" + back, { method: "POST", body: JSON.stringify({ email: email }) });
  }

  // Sıfırlama bağlantısından gelen geçici belirteçle yeni şifre belirler.
  function setPasswordWithToken(accessToken, password) {
    return api("/auth/v1/user", {
      method: "PUT",
      headers: { Authorization: "Bearer " + accessToken },
      body: JSON.stringify({ password: password }),
    });
  }

  // Oturum açıkken şifre değiştirir: önce mevcut şifre doğrulanır.
  function changePassword(currentPassword, nextPassword) {
    var current = readSession();
    if (!current || !current.email) return Promise.reject(new Error("oturum yok"));
    return grant({ email: current.email, password: currentPassword }).then(function (fresh) {
      // Parola grant'ı yeni bir token yazar ve eski assurance'ı temizler. Hassas PUT
      // öncesinde no-MFA/AAL2 sonucunu yeniden kanıtla; TOTP varsa AAL1 ile yazma.
      return needsSecondFactor(fresh).then(function (needs) {
        if (needs) throw mfaError("mfa_required");
        return setPasswordWithToken(fresh.accessToken, nextPassword);
      });
    });
  }

  // Google ile açılan Supabase hesabında şifre HİÇBİR ZAMAN yoktu; changePassword bu
  // yüzden o hesapta aşılamaz bir duvardır (mevcut şifre sorulur, doğrulanamaz).
  // Durum kullanıcının identities listesinden okunur: e-posta kimliği varsa şifre
  // vardır; yalnızca google/apple gibi dış sağlayıcılar varsa yoktur. Eski GoTrue
  // yanıtlarında identities alanı hiç gelmez — tahmin edilmez, "unknown" döner ve
  // arayüz eski (şifre soran) akışta kalır.
  function passwordStatus() {
    return session().then(function (current) {
      if (!current || !current.accessToken) return "unknown";
      return api("/auth/v1/user", { headers: authHeader(current) }).then(function (user) {
        var ids = user && Array.isArray(user.identities) ? user.identities : null;
        var providers = (ids || []).map(function (identity) {
          return String((identity && identity.provider) || identity || "").toLowerCase();
        });
        if (providers.indexOf("email") >= 0 || providers.indexOf("password") >= 0) return "password";
        if (providers.length) return "oauth";
        var metaProvider = String(((user || {}).app_metadata || {}).provider || "").toLowerCase();
        if (metaProvider === "email") return "password";
        if (metaProvider) return "oauth";
        return "unknown";
      }, function () {
        return "unknown";
      });
    });
  }

  // Şifresi olmayan hesapta ilk şifre, mevcut şifre sorulmadan belirlenir: yetki
  // zaten elde edilen oturum belirtecinden gelir (PUT /auth/v1/user { password }).
  // Supabase bu alanı hassas sayıp AAL2 isterse 401/403 döner; çağır taraf o zaman
  // kurtarma mektubuna yönlendirir.
  function setPasswordWithSession(nextPassword) {
    return session().then(function (current) {
      if (!current || !current.accessToken) throw new Error("oturum yok");
      return setPasswordWithToken(current.accessToken, nextPassword);
    });
  }

  // Hesap e-postası değişir: Supabase yeni adrese doğrulama bağlantısı gönderir;
  // bağlantı onaylanana kadar girişte eski adres geçerli kalır. Şifre istenmez,
  // işlem oturum belirteciyle yetkilendirilir (süresi dolduysa önce tazelenir).
  function changeEmail(email) {
    return session().then(function (current) {
      if (!current || !current.accessToken) throw new Error("oturum yok");
      return api("/auth/v1/user", {
        method: "PUT",
        headers: { Authorization: "Bearer " + current.accessToken },
        body: JSON.stringify({ email: email }),
      });
    });
  }

  function session() {
    var owner = activeUser();
    var current = readSession();
    if (!current) return Promise.resolve(null);
    if (Date.now() < current.expiresAt) return Promise.resolve(current);
    return grant(current.refreshToken, true).catch(function (error) {
      if (error.status === 400 || error.status === 401 || error.status === 403) {
        var expectedOwner = owner || current.email || String(safeGet(OWNER_POINTER) || "");
        var liveOwner = activeUser();
        var pointer = String(safeGet(OWNER_POINTER) || "");
        var stored = readSession();
        var ownerUnchanged = (!liveOwner || sameOwner(liveOwner, expectedOwner)) &&
          (!pointer || sameOwner(pointer, expectedOwner));
        var sameStoredSession = stored && sameAccount(current, stored) &&
          stored.accessToken === current.accessToken &&
          String(stored.refreshToken || "") === String(current.refreshToken || "");
        // Yanıt storage event'inden önce geldiyse live storage yeni hesabı/yeni token'ı
        // gösterebilir. Yalnız hâlâ aynı sahip, pointer, hesap ve token çifti duruyorsa
        // revoke et; aksi hâlde yeni session/marker'lara dokunma, eski continuation null kalsın.
        if (ownerUnchanged && sameStoredSession) {
          if (!writeSession(null)) mfaPendingMemory = true;
          // Refresh'i kaybeden bulut hesabı yerel moda düşmesin; farklı aktif hesap korunur.
          if (sameOwner(expectedOwner, activeUser()) && !clearActiveUser()) mfaPendingMemory = true;
        } else {
          // Revoke atlandıysa bile bu sekmedeki kardeş auth istekleri eski generation'da
          // kalıp yeni session'ı ezmesin. Shared storage/marker'lara burada dokunma.
          authGeneration++;
          rtStop();
        }
      }
      return null;
    });
  }

  function pushOwnerNames(current) {
    var canonical = canonicalOwner(current && current.email ? current.email : "");
    var names = ownerSpellings(canonical);
    var pointer = String(safeGet(OWNER_POINTER) || "");
    if (pointer && (!canonical || pointer.toLowerCase() === canonical)) {
      var known = names.some(function (name) { return name.toLowerCase() === pointer.toLowerCase(); });
      if (!known) names.push(pointer);
    }
    return names;
  }

  function pushStorageKeys(current, key) {
    var keys = [];
    pushOwnerNames(current).forEach(function (name) { keys.push(name + "_" + key); });
    keys.push(key); // en eski şema: öneksiz tek kayıt
    return keys;
  }

  function readPushToken(current) {
    var keys = pushStorageKeys(current, "nexusPushToken");
    for (var i = 0; i < keys.length; i++) {
      var raw = safeGet(keys[i]);
      if (!raw) continue;
      var parsed = false;
      var value = null;
      try { value = JSON.parse(raw); parsed = true; } catch (e) { /* Android raw token */ }
      if (parsed) {
        if (value && typeof value === "object") {
          // push.js web kaydı: { token, at }. Nesnenin kendisi ASLA token diye gönderilmez.
          if (typeof value.token === "string" && value.token.trim()) {
            return { token: value.token.slice(0, 512), web: true };
          }
          continue;
        }
        if (typeof value === "string" && value) return { token: value.slice(0, 512), web: false };
        continue;
      }
      // household-cloud.js Android kaydı: raw FCM token.
      return { token: String(raw).slice(0, 512), web: false };
    }
    return null;
  }

  function clearPushStorage(current) {
    ["nexusPushToken", "nexusPushEnabled", "nexusPushState"].forEach(function (key) {
      pushStorageKeys(current, key).forEach(function (full) {
        try { localStorage.removeItem(full); } catch (e) { /* özel mod */ }
      });
    });
  }

  function pushTokenTable(saved) {
    if (saved.web) return "nexus_push_tokens";
    try {
      if (window.Capacitor && typeof window.Capacitor.getPlatform === "function" && String(window.Capacitor.getPlatform()).toLowerCase() === "android") {
        return "push_tokens";
      }
    } catch (e) {}
    return "nexus_push_tokens";
  }

  function signOut(expected) {
    var owner = activeUser();
    var current = readSession();
    if (expected && expected.accessToken) {
      // Hesap silme gibi hassas akışlar oturumu pin'ler. Başka hesap aktifse ne
      // session ne active user silinir; çağıran kendi hedef temizliğini yine yapabilir.
      var currentMatches = current ? sameAccount(expected, current) : (!owner || sameOwner(owner, expected.email));
      var ownerMatches = !owner || sameOwner(owner, expected.email) || !!(current && sameOwner(owner, current.email));
      if (!currentMatches || !ownerMatches) return Promise.reject(mfaError("mfa_required"));
    }
    var saved = readPushToken(current);
    // Token'ı oturum silinmeden ÖNCE yakala ve temizle: başka hesaba geçince eski
    // token okunamasın. DELETE burada merkezileşti; household callback'i ikinci istek atamasın.
    clearPushStorage(current);
    var removal = Promise.resolve();
    if (current && current.accessToken && saved && saved.token && cfg()) {
      try {
        removal = api("/rest/v1/" + pushTokenTable(saved) + "?token=eq." + encodeURIComponent(saved.token), {
          method: "DELETE",
          headers: authHeader(current),
        }).catch(function () { /* best-effort: yerel çıkış yine tamamlanır */ });
      } catch (e) { /* çıkışı engellemez */ }
    }
    if (!writeSession(null)) mfaPendingMemory = true; // silme başarısızsa bu runtime fail-closed kalır
    // Bulut oturumu olan kimlik signOut sonrası yerel hesaba dönüşemesin. Oturumu hiç
    // olmayan yerel hesap ise mevcut offline davranışını ve verilerini korur.
    if (current && current.accessToken && sameOwner(owner, activeUser()) && !clearActiveUser()) {
      mfaPendingMemory = true;
    }
    rtStop();
    if (!current || !cfg()) return Promise.resolve(null);
    // DELETE yanıtı logout'tan önce gelir; aksi hâlde oturum iptali yetkilendirmeyi düşürebilir.
    return removal.then(function () {
      return api("/auth/v1/logout", { method: "POST", headers: { Authorization: "Bearer " + current.accessToken } }).catch(function () {
        return null;
      });
    });
  }

  // --- cihaz kayıtları -------------------------------------------------------

  // Türkce karakterler id'den düşüp okunamaz kayıtlar üretmesin.
  var TR_SLUG = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

  function deviceIdFor(device, index) {
    if (device.id) return device.id;
    var slug = String(device.name || "device-" + index)
      .toLowerCase()
      .replace(/[çğıöşüâîû]/g, function (ch) {
        return TR_SLUG[ch];
      })
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return slug + "-" + index;
  }

  // Eski kayıtlarda id yok; push/pull sırasında stabil bir id kazandırılır.
  function ensureDeviceIds(devices) {
    var changed = false;
    var withIds = devices.map(function (device, index) {
      if (device && device.id) return device;
      changed = true;
      return Object.assign({}, device, { id: deviceIdFor(device, index) });
    });
    return { devices: withIds, changed: changed };
  }

  function toRows(userId, devices) {
    return devices.map(function (device) {
      return {
        user_id: userId,
        device_id: device.id,
        name: device.name || "",
        room: device.room || "",
        protocol: device.protocol || "unknown",
        caps: device.caps || [],
        img: device.img || "",
        host: device.host || "",
        state: device.state || {},
        updated_at: new Date().toISOString(),
      };
    });
  }

  function fromRows(rows) {
    return (rows || []).map(function (row) {
      return {
        id: row.device_id,
        name: row.name,
        room: row.room,
        protocol: row.protocol,
        caps: row.caps || [],
        img: row.img,
        host: row.host,
        state: row.state || {},
        updatedAt: row.updated_at,
      };
    });
  }

  // Karşılaştırma imzası: zaman damgası ve alan sırasından bağımsız.
  function deviceSignature(devices) {
    return JSON.stringify(
      (devices || []).map(function (device) {
        var copy = {};
        Object.keys(device || {})
          .sort()
          .forEach(function (key) {
            if (key !== "updatedAt") copy[key] = device[key];
          });
        return copy;
      }),
    );
  }

  // Birleştime: aynı id varsa daha yeni olan kazanır; uzaktaki cihazlar silinmez.
  function mergeDevices(local, remote) {
    var byId = {};
    (local || []).forEach(function (d) {
      if (d && d.id) byId[d.id] = d;
    });
    (remote || []).forEach(function (d) {
      if (!d || !d.id) return;
      var existing = byId[d.id];
      if (!existing) {
        byId[d.id] = d;
        return;
      }
      var mine = Date.parse(existing.updatedAt || "") || 0;
      var theirs = Date.parse(d.updatedAt || "") || 0;
      // Bulut satırı yalnızca bilinen sütunları taşır (mac, endpointId gibi yerel alanları değil):
      // uzaktaki kazansa da bu cihazın yerel alanları korunur.
      byId[d.id] = theirs >= mine ? Object.assign({}, existing, d) : existing;
    });
    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  // Oturum tazeleyip başlık üreten asenkron yardımıcı. Adı bilerek authHeader DEĞİL:
  // yukarıdaki senkron authHeader(current) ile aynı adı taşıması, tek kapsamdaki son
  // bildirimin kazanmasına yol açıyordu — faktör ve şifre çağrılarına başlık yerine
  // Promise gidiyor, Authorization hiç gönderilmiyordu (Supabase 401). Cihaz senkronu
  // kendi adıyla çağrılır ki iki davranış birbirini ezmesin.
  function sessionAuthHeader() {
    return session().then(function (current) {
      if (!current) throw new Error("oturum yok");
      return { Authorization: "Bearer " + current.accessToken, "Content-Type": "application/json" };
    });
  }

  function pullDevices() {
    if (!enabled()) return Promise.resolve([]);
    return session().then(function (current) {
      if (!current) return [];
      return api("/rest/v1/nexus_devices?select=*&user_id=eq." + encodeURIComponent(current.userId), {
        headers: { Authorization: "Bearer " + current.accessToken },
      }).then(fromRows);
    });
  }

  function pushDevices(devices) {
    if (!enabled()) return Promise.resolve({ pushed: 0 });
    return session()
      .then(function (current) {
        if (!current) return { pushed: 0 };
        return sessionAuthHeader().then(function (headers) {
          var rows = toRows(current.userId, devices);
          if (!rows.length) return { pushed: 0 };
          // PostgREST upsert: dizi govde + Prefer: resolution=merge-duplicates
          return api("/rest/v1/nexus_devices", {
            method: "POST",
            headers: Object.assign({}, headers, { Prefer: "resolution=merge-duplicates" }),
            body: JSON.stringify(rows),
          })
            .then(function () {
              return { pushed: rows.length };
            })
            .catch(function (error) {
              enqueue({ kind: "push", at: Date.now() });
              throw error;
            });
        });
      })
      .catch(function (error) {
        if (error && error.message === "oturum yok") return { pushed: 0 };
        throw error;
      });
  }

  // Bağlanmamış katalog cihazı (ağda bağlanmadı, host yok) eklenmiş cihaz sayılmaz; senkronize edilmez.
  function isUnconnected(d) {
    return !!d && !d.host && /^catalog-/.test(String(d.id || ""));
  }

  // Upsert yalnızca yazar; bu yüzden bulutta kalmış bağlanmamış kayıtları ayrıca siler.
  function removeRemoteDevices(ids) {
    if (!ids.length || !enabled()) return Promise.resolve();
    return session().then(function (current) {
      if (!current) return;
      return sessionAuthHeader().then(function (headers) {
        var list = ids.map(function (id) { return encodeURIComponent(id); }).join(",");
        return api("/rest/v1/nexus_devices?user_id=eq." + encodeURIComponent(current.userId) + "&device_id=in.(" + list + ")", {
          method: "DELETE",
          headers: headers,
        });
      });
    });
  }

  function syncNow() {
    var initialSession = readSession();
    if (mfaBlocking()) return Promise.reject(mfaError("mfa_required"));
    var store = window.nexusGetItem ? window.nexusGetItem(DEVICE_KEY) : localStorage.getItem(DEVICE_KEY);
    var local = [];
    try {
      local = JSON.parse(store || "[]");
    } catch (e) {
      local = [];
    }
    var ensured = ensureDeviceIds(local);
    var localConnected = ensured.devices.filter(function (d) { return !isUnconnected(d); });
    if ((ensured.changed || localConnected.length !== ensured.devices.length) && window.nexusSetItem) {
      window.nexusSetItem(DEVICE_KEY, JSON.stringify(localConnected));
    }

    return pullDevices().then(function (remote) {
      if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
      var staleIds = remote.filter(isUnconnected).map(function (d) { return d.id; });
      var remoteConnected = remote.filter(function (d) { return !isUnconnected(d); });
      var merged = mergeDevices(localConnected, remoteConnected);
      // updatedAt her itmede yenilenir; yalnızca zaman damgası farkı "değişti" sayılırsa sayfa 45 sn'de bir yenilenir.
      var changed = deviceSignature(merged) !== deviceSignature(localConnected);
      if (window.nexusSetItem) window.nexusSetItem(DEVICE_KEY, JSON.stringify(merged));
      return removeRemoteDevices(staleIds).then(function () {
        return pushDevices(merged);
      }).then(function (result) {
        if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
        return { count: merged.length, pushed: result.pushed, remoteCount: remote.length, changed: changed };
      });
    });
  }

  // --- çevrimdışı kuyruk -----------------------------------------------------

  function queue() {
    try {
      return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function enqueue(op) {
    var list = queue();
    list.push(op);
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(list.slice(-50)));
    } catch (e) {
      /* kota dolu: kuyruk en fazla 50 islem taser */
    }
    return list.length;
  }

  // Başarılı bir senkron turu, bekleyen işaretleri uygular: kuyrukta "yeniden dene"
  // notundan başka bir şey yok (verinin kendisi zaten yerelde duruyor).
  function clearQueue() {
    try {
      localStorage.removeItem(QUEUE_KEY);
    } catch (e) { /* özel mod */ }
  }

  function flushQueue() {
    var initialSession = readSession();
    if (mfaBlocking()) return Promise.reject(mfaError("mfa_required"));
    var pending = queue();
    if (!pending.length || !enabled()) return Promise.resolve({ flushed: pending.length });
    return syncNow().then(function () {
      if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
      clearQueue();
      return { flushed: pending.length };
    });
  }

  // Yerel bir kayıt değiştiğinde (cihaz ekleme/çıkarma/kontrol) kısa bir gecikmeyle
  // senkron eder; art arda gelen yazmalarda tek istek gider.
  var syncTimer = null;
  function notifyLocalChange() {
    if (!enabled()) return Promise.resolve({ pushed: 0 });
    return new Promise(function (resolvePromise) {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(function () {
        syncTimer = null;
        syncAll().then(function (result) {
          clearQueue();
          resolvePromise(result);
        }).catch(function () {
          enqueue({ kind: "sync", at: Date.now() });
          resolvePromise({ pushed: 0, queued: true });
        });
      }, 800);
    });
  }

  // --- hesap durumu (profil, ayarlar, sahneler, aile ...) --------------------
  //
  // Yerel depoda "<e-posta>_<anahtar>" olarak duran her kayıt, gizli olanlar hariç, hesabın
  // altında satır olarak saklanır. Böylece uygulamayı silip yeniden kuran ya da başka cihazda
  // giren kullanıcı kaldığı yerden devam eder. Çakışmada: yerelde değişen ve uzakta değişmeyen
  // yazılır; ikisi de değiştiyse yeni olan kazanır; bu cihazda ilk senkronda hesap kazanır.

  var META_PREFIX = "nexusCloudMeta:";
  // Hesap başına, bu cihazda son senkronun yapıldığı e-posta öneki. E-posta adresi
  // değişip doğrulama bağlantısı onaylanınca yerel durum bu işaretten yeni adrese taşınır.
  var OWNER_ALIAS_PREFIX = "nexusOwnerAlias:";
  var MAX_VALUE = 600000;
  // Cihaz listesi ayrı tabloda; oturum/şifre/kurtarma bilgileri buluta HİÇ gitmez.
  var STATE_EXCLUDE = {
    nexusCloudSession: 1,
    nexusMfaAssuredToken: 1,
    nexusMfaPending: 1,
    nexusMfaEnrolled: 1,
    nexusSessionAal: 1,
    nexusCloudMeta: 1,
    nexusUserPassword: 1,
    nexusLastRecoveryValue: 1,
    nexusLastRecoveryMethod: 1,
    nexusPairedDevices: 1,
    // Görünüm aralığı bu cihaz ve kullanıcıya özgüdür.
    nexusDensity: 1,
    // Kullanıcının kendi cihaz fotoğrafları yalnızca bu cihazda kalır (gizlilik).
    nexusDevicePhotos: 1,
    // Tapo hesap bilgisi / Tuya yerel anahtarı: yalnızca bu cihazda kalır.
    nexusLanSecrets: 1,
    // Abonelik durumu yalnızca sunucudan (Whop webhook'u) gelir; istemci durumu hesaba geri yazılmaz.
    nexusPlusPlan: 1,
    nexusPlusSince: 1,
    nexusPlusEnd: 1,
    nexusPlusCancel: 1,
    nexusPlusCurrency: 1,
    nexusPlusMember: 1,
    nexusPlusInterval: 1,
    nexusPlusPastDue: 1,
    // Bildirim kanal kurulumu bu CİHAZA özeldir: Telegram bot anahtarı ve webhook
    // adresi buluta asla taşınmaz (kullanıcının kendi sırrı).
    nexusNotifyChannels: 1,
    nexusNotifySeen: 1,
    nexusNotifyStats: 1,
    // Yerel hata günlüğü (theme.js): yalnız bu cihazda, kullanıcı kendisi kopyalamadıkça hiçbir yere gitmez.
    nexusErrorLog: 1,
    nexusRemoteHosts: 1,
    // FCM kayıt token'ı bu cihaza ve hesaba aittir; generic sync/yedek/realtime/import'a girmez.
    nexusPushToken: 1,
  };

  function currentUserKey() {
    return activeUser();
  }

  function hashOf(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + ":" + s.length;
  }

  function loadMeta(userId) {
    try { return JSON.parse(localStorage.getItem(META_PREFIX + userId) || "{}") || {}; } catch (e) { return {}; }
  }

  function saveMeta(userId, meta) {
    try { localStorage.setItem(META_PREFIX + userId, JSON.stringify(meta)); } catch (e) { /* kota dolu: sonraki turda yeniden hesaplanır */ }
  }

  function snapshotState(user) {
    var prefix = user + "_";
    var out = {};
    for (var i = 0; i < localStorage.length; i++) {
      var full = localStorage.key(i);
      if (!full || full.indexOf(prefix) !== 0) continue;
      var key = full.slice(prefix.length);
      if (!key || STATE_EXCLUDE[key] || key.length > 120) continue;
      var value = localStorage.getItem(full);
      if (value == null || value.length > MAX_VALUE) continue;
      out[key] = value;
    }
    return out;
  }

  // Hesap e-postası değişip doğrulama bağlantısı onaylanınca, yerel depodaki
  // "<eski adres>_" önekli durum kayıtları "<yeni adres>_" önekine taşınır.
  // Yeni önek boş kalırsa senkron "kullanıcı her şeyi sildi" sanıp buluttaki
  // sahneleri/ayarları silerdi. Oturum belirteci sunucudan gelmiş ve yeni adresi
  // doğrulamıştır; başka hesabın öneki bu yüzden asla taşınmaz. Eski oturum kaydı
  // da düşer: okuma her seferinde eski belirteci bulup yeniden tazelemesin.
  function migrateOwner(oldOwner, newOwner) {
    if (!oldOwner || !newOwner || oldOwner === newOwner) return 0;
    var from = oldOwner + "_";
    var to = newOwner + "_";
    var staleSession = from + SESSION_KEY;
    var newSession = to + SESSION_KEY;
    var moved = 0;
    for (var i = localStorage.length - 1; i >= 0; i--) {
      var full = localStorage.key(i);
      if (!full || full.indexOf(from) !== 0 || full === staleSession) continue;
      var target = to + full.slice(from.length);
      try {
        if (safeGet(target) === null) {
          localStorage.setItem(target, safeGet(full));
          moved++;
        }
        localStorage.removeItem(full);
      } catch (e) { /* kota dolu: kalan kayıtlar sonraki senkron turunda taşınır */ }
    }
    try {
      if (safeGet(newSession)) localStorage.removeItem(staleSession);
    } catch (e) { /* özel mod */ }
    return moved;
  }

  function chunk(list, size) {
    var parts = [];
    for (var i = 0; i < list.length; i += size) parts.push(list.slice(i, i + size));
    return parts;
  }

  var stateRunning = null;

  function syncState() {
    if (mfaBlocking()) return Promise.reject(mfaError("mfa_required"));
    if (!enabled()) return Promise.resolve({ pulled: 0, pushed: 0, removed: 0 });
    if (stateRunning) return stateRunning;
    var user = currentUserKey();
    if (!user) return Promise.resolve({ pulled: 0, pushed: 0, removed: 0 });
    var initialSession = readSession();
    stateRunning = session().then(function (current) {
      if (!sessionContinuationValid(initialSession)) throw mfaError("mfa_required");
      if (!current) {
        if (mfaBlocking()) throw mfaError("mfa_required");
        return { pulled: 0, pushed: 0, removed: 0 };
      }
      // Hesap e-postası değişmişse (doğrulama bağlantısı onaylandı) yerel durum yeni
      // adrese taşınır. İki yol vardır: (1) bu cihazda oturum hâlâ eski adreste durur,
      // belirteç yenilenince sunucu yeni adresi bildirir; (2) kullanıcı yeni adresle
      // yeniden giriş yapmıştır, eski önek "nexusOwnerAlias" işaretinden bulunur.
      var fresh = canonicalOwner(current.email || "");
      var activeCanonical = canonicalOwner(user);
      var alias = "";
      try { alias = String(safeGet(OWNER_ALIAS_PREFIX + current.userId) || ""); } catch (e) {}
      if (fresh && fresh !== activeCanonical) {
        migrateOwner(activeCanonical, fresh);
        try { localStorage.setItem("nexusCurrentUser", current.email); } catch (e) { /* özel mod */ }
        user = fresh;
      } else if (fresh && alias && alias !== fresh) {
        migrateOwner(alias, fresh);
      }
      // Owner migration'dan sonra kontrol et: doğrulanmış e-posta değişiminde active
      // owner ve session pointer artık aynı kayıtı gösterir; eski token ile karşılaştırma yapma.
      if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
      var headers = { Authorization: "Bearer " + current.accessToken };
      return api("/rest/v1/nexus_user_state?select=key,value,updated_at&user_id=eq." + encodeURIComponent(current.userId) + "&limit=5000", { headers: headers }).then(function (rows) {
        if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
        try { localStorage.setItem(OWNER_ALIAS_PREFIX + current.userId, canonicalOwner(user)); } catch (e) { /* özel mod */ }
        var prefix = user + "_";
        var local = snapshotState(user);
        var meta = loadMeta(current.userId);
        var remote = {};
        var excludedRemote = {};
        (rows || []).forEach(function (r) {
          if (!STATE_EXCLUDE[r.key]) remote[r.key] = r;
          else excludedRemote[r.key] = true;
        });
        var nowIso = new Date().toISOString();
        var upserts = [];
        var deletes = [];
        // Eski sürümlerin generic tabloya sızdırdığı push token satırını da temizle.
        if (excludedRemote.nexusPushToken) deletes.push("nexusPushToken");
        var pulledKeys = [];
        var removedKeys = [];

        Object.keys(remote).forEach(function (key) {
          var r = remote[key];
          var m = meta[key];
          var lv = local[key];
          if (lv === undefined) {
            if (m) { deletes.push(key); return; } // daha önce senkrondu, yerelde silindi
            localStorage.setItem(prefix + key, r.value); // yeni cihaz / geri yükleme
            meta[key] = { h: hashOf(r.value), t: r.updated_at };
            pulledKeys.push(key);
            return;
          }
          if (lv === r.value) { meta[key] = { h: hashOf(lv), t: r.updated_at }; return; }
          var localChanged = !!m && hashOf(lv) !== m.h;
          var remoteChanged = !m || m.t !== r.updated_at;
          var takeRemote;
          if (!m) takeRemote = true; // bu cihazda ilk senkron: hesaptaki veri kazanır
          else if (localChanged && remoteChanged) takeRemote = Date.parse(r.updated_at) > Date.parse((m && m.c) || nowIso);
          else takeRemote = remoteChanged && !localChanged;
          if (takeRemote) {
            localStorage.setItem(prefix + key, r.value);
            meta[key] = { h: hashOf(r.value), t: r.updated_at };
            pulledKeys.push(key);
          } else {
            upserts.push(key);
          }
        });

        Object.keys(local).forEach(function (key) {
          if (remote[key]) return;
          var m = meta[key];
          if (m && hashOf(local[key]) === m.h) {
            // uzaktan silinmiş ve yerelde değişmemiş: bu cihazdan da kaldır
            localStorage.removeItem(prefix + key);
            delete meta[key];
            removedKeys.push(key);
            return;
          }
          upserts.push(key);
        });

        var work = Promise.resolve();
        if (deletes.length) {
          chunk(deletes, 50).forEach(function (part) {
            var list = part.map(function (k) { return '"' + k.replace(/"/g, "") + '"'; }).join(",");
            work = work.then(function () {
              return api("/rest/v1/nexus_user_state?user_id=eq." + encodeURIComponent(current.userId) + "&key=in.(" + encodeURIComponent(list) + ")", { method: "DELETE", headers: headers });
            });
          });
          work = work.then(function () {
            if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
            deletes.forEach(function (k) { delete meta[k]; });
          });
        }
        if (upserts.length) {
          chunk(upserts, 40).forEach(function (part) {
            var body = part.map(function (k) {
              return { user_id: current.userId, key: k, value: local[k], updated_at: nowIso };
            });
            work = work.then(function () {
              return api("/rest/v1/nexus_user_state", {
                method: "POST",
                headers: Object.assign({}, headers, { Prefer: "resolution=merge-duplicates" }),
                body: JSON.stringify(body),
              });
            }).then(function () {
              if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
              part.forEach(function (k) { meta[k] = { h: hashOf(local[k]), t: nowIso }; });
            });
          });
        }
        return work.then(function () {
          if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
          // Yerelde değişip henüz gönderilemeyenlerin değişim zamanını ilk görüldüğü an olarak tut.
          Object.keys(local).forEach(function (k) {
            if (meta[k] && hashOf(local[k]) !== meta[k].h && !meta[k].c) meta[k].c = nowIso;
          });
          saveMeta(current.userId, meta);
          var result = { pulled: pulledKeys.length, pushed: upserts.length, removed: removedKeys.length + deletes.length, keys: pulledKeys };
          if (pulledKeys.length || removedKeys.length) {
            try { window.dispatchEvent(new CustomEvent("nexusCloudStatePulled", { detail: result })); } catch (e) { /* eski WebView */ }
          }
          return result;
        });
      });
    }).then(function (r) { stateRunning = null; return r; }, function (e) { stateRunning = null; throw e; });
    return stateRunning;
  }

  // --- anlık senkron (Supabase Realtime) ---------------------------------------
  //
  // Başka cihazdaki bir değişiklik eskiden yalnızca 45 saniyede bir yoklamada
  // görülüyordu. Supabase Realtime bir Phoenix kanalıdır ve ham WebSocket ile de
  // konuşulur: telefona 250 KB'lik SDK sokmak yerine yalnızca phx_join /
  // postgres_changes / heartbeat çerçevesi kurulur. Bu bir HIZ iyileştirmesidir:
  // bağlanamazsa (ağ yok, WebView'de WebSocket yok, tablo yayın kapsamında değil)
  // yoklama olduğu gibi sürer, senkron Realtime'a bağlı değildir.
  //
  // GEREK (bir seferlik, sunucu tarafı): supabase/migrations/20261025_realtime_publication.sql
  // — nexus_user_state, nexus_devices ve nexus_entitlements supabase_realtime
  // yayınına eklenmezse abone olunur ama hiçbir değişiklik ulaşmaz.

  var rt = { socket: null, topic: "realtime:nexus-hesap", ref: 0, tries: 0, heartbeat: null, reconnect: null, generation: 0 };

  function tenantFromUrl() {
    var c = cfg();
    var m = c && /https?:\/\/([a-z0-9-]+)\./i.exec(c.url);
    return m ? m[1] : "supabase";
  }

  function realtimeUrl() {
    var c = cfg();
    if (!c) return "";
    // https -> wss, http -> ws
    return c.url.replace(/^http/i, "ws").replace(/\/+$/, "") +
      "/realtime/v1/websocket?apikey=" + encodeURIComponent(c.anonKey) + "&vsn=1.0.0";
  }

  function rtSend(event, payload) {
    var s = rt.socket;
    if (!s || s.readyState !== 1) return false;
    rt.ref++;
    try {
      s.send(JSON.stringify({ topic: rt.topic, event: event, payload: payload || {}, ref: String(rt.ref), tenant: tenantFromUrl() }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function rtStop() {
    rt.generation++; // session() bekleyen eski continuation'lar artık socket açamaz
    if (rt.heartbeat) { clearInterval(rt.heartbeat); rt.heartbeat = null; }
    if (rt.reconnect) { clearTimeout(rt.reconnect); rt.reconnect = null; }
    var s = rt.socket;
    rt.socket = null;
    if (s) { try { s.onopen = s.onmessage = s.onerror = s.onclose = null; s.close(); } catch (e) { /* zaten kapalı */ } }
  }

  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (event) {
      if (!event || !event.key) return;
      var sessionSuffix = "_" + SESSION_KEY;
      if (event.key === OWNER_POINTER || event.key === SESSION_KEY ||
        (event.key.length >= sessionSuffix.length && event.key.slice(-sessionSuffix.length) === sessionSuffix)) {
        authGeneration++;
        clearMfaAssurance();
        rtStop();
        return;
      }
      if (event.key === ASSURANCE_KEY) {
        if (mfaBlocking()) rtStop();
        return;
      }
      if (event.key === "nexusMfaPending" && mfaBlocking()) rtStop();
    });
  }

  // Uzakta değişen bir hesap durumu anahtarını yerelde uygular.
  // Kendi yazmamız geri dönebilir (postgres_changes kendine de gider): değer aynıysa
  // hiçbir şey yapmayız, böylece kendi yankımız ekranı titretmez.
  function applyRemoteState(row) {
    if (mfaBlocking()) return false;
    var user = currentUserKey();
    if (!user || !row || !row.key || STATE_EXCLUDE[row.key]) return false;
    var full = user + "_" + row.key;
    if (localStorage.getItem(full) === row.value) return false;
    try {
      localStorage.setItem(full, row.value);
      var uid = row.user_id || "";
      var meta = loadMeta(uid);
      meta[row.key] = { h: hashOf(String(row.value || "")), t: row.updated_at || new Date().toISOString() };
      if (uid) saveMeta(uid, meta);
    } catch (e) {
      return false;
    }
    announceRemoteChange({ key: row.key, table: "nexus_user_state" });
    return true;
  }

  function applyRemoteDevice(row, removed) {
    if (mfaBlocking()) return false;
    var store = window.nexusGetItem ? window.nexusGetItem(DEVICE_KEY) : localStorage.getItem(DEVICE_KEY);
    var local = [];
    try { local = JSON.parse(store || "[]"); } catch (e) { local = []; }
    if (!Array.isArray(local)) local = [];
    var id = (row && (row.device_id || row.id)) || "";
    if (!id) return false;
    var out = local.filter(function (d) { return d && d.id !== id; });
    if (removed) {
      if (out.length === local.length) return false;
    } else {
      var incoming = fromRows([row])[0];
      if (!incoming) return false;
      var same = local.filter(function (d) { return d && d.id === id; })[0];
      // Bulut satırı yalnızca bazı alanları taşır (mac, endpointId, options, hueUser… yerelde kalır).
      // Yerel kayıt üstüne bindirilir: kendi yankımız "değişiklik" sayılıp sayfayı yenilemez, yerel alanlar silinmez.
      var merged = Object.assign({}, same || {}, incoming);
      if (same && deviceSignature(fromRows(toRows("", [same]))) === deviceSignature([incoming])) return false;
      out.push(merged);
    }
    if (window.nexusSetItem) window.nexusSetItem(DEVICE_KEY, JSON.stringify(out));
    else localStorage.setItem(DEVICE_KEY, JSON.stringify(out));
    announceRemoteChange({ key: DEVICE_KEY, table: "nexus_devices" });
    return true;
  }

  // Değişiklik sayfaya duyurulur; eski sayfalar yenileme beklediği için korunan
  // yerinde-yenileme kuralı yine uygulanır (yazarken bölme, art arda yenileme yapma).
  function announceRemoteChange(detail) {
    try {
      window.dispatchEvent(new CustomEvent("nexusCloudRemoteChange", { detail: detail }));
    } catch (e) { /* eski WebView */ }
    // theme.js ve event-bridge.js depolama olayını dinliyor (tema, zil rozeti);
    // sekmeler arası olay aynı sekmede fırlatılmaz — buradan elle veriyoruz, böylece
    // bu tür değişiklikler SAYFA YENİLEMEDEN yansır.
    try {
      if (typeof StorageEvent === "function" && detail && detail.key) {
        var value = window.nexusGetItem ? window.nexusGetItem(detail.key) : localStorage.getItem(detail.key);
        window.dispatchEvent(new StorageEvent("storage", { key: detail.key, newValue: value, storageArea: localStorage }));
      }
    } catch (e) { /* eski WebView */ }
    scheduleRemoteRefresh();
  }

  var refreshTimer = null;
  function scheduleRemoteRefresh() {
    if (refreshTimer) return;
    refreshTimer = setTimeout(function () {
      refreshTimer = null;
      if (typeof document === "undefined" || typeof location === "undefined") return;
      var typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      var last = 0;
      try { last = parseInt(sessionStorage.getItem("nexusCloudReloadAt") || "0", 10) || 0; } catch (e) { last = 0; }
      if (!typing && Date.now() - last > 20000) {
        try { sessionStorage.setItem("nexusCloudReloadAt", String(Date.now())); } catch (e) { /* özel mod */ }
        location.reload();
      }
    }, 400);
  }

  function handleRealtimeMessage(raw) {
    var msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (mfaBlocking()) return;
    if (!msg || msg.topic !== rt.topic) return;
    if (msg.event !== "postgres_changes") return;
    var data = (msg.payload && msg.payload.data) || {};
    var table = data.table || "";
    if (table === "nexus_user_state") { applyRemoteState(data.record || data.old_record); return; }
    if (table === "nexus_devices") { applyRemoteDevice(data.record || data.old_record, data.event_type === "DELETE"); return; }
    if (table === "nexus_entitlements") { pullEntitlement().catch(function () {}); return; }
    if (/^household/.test(table) || table === "households") {
      // Aile modülü (household-cloud.js) dinler; olay yoksa yoklama ve ekran açılışı yeterli.
      try {
        window.dispatchEvent(new CustomEvent("nexusHouseholdRealtime", {
          detail: { table: table, type: data.event_type || data.type || "", record: data.record || null, old: data.old_record || null },
        }));
      } catch (e) { /* eski WebView */ }
    }
  }

  // Oturumlu PostgREST / RPC / Edge Function çağrısı (Aile modülü için). Hata iletisi
  // sunucunun makine okunur kodudur (ör. "forbidden", "rate_limited"); oturum yoksa "oturum yok".
  function rest(path, options) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    return session().then(function (current) {
      if (!current) return Promise.reject(new Error("oturum yok"));
      var opts = options || {};
      return api(path, Object.assign({}, opts, {
        headers: Object.assign({ Authorization: "Bearer " + current.accessToken }, opts.headers || {}),
      }));
    });
  }

  function startRealtime() {
    if (mfaBlocking()) { rtStop(); return; }
    if (!enabled() || !currentUserKey()) return;
    var WS = typeof window === "undefined" ? null : window.WebSocket;
    if (!WS || rt.socket) return;
    var generation = rt.generation;
    session().then(function (current) {
      if (!current || rt.socket || generation !== rt.generation || mfaBlocking()) return;
      var socket;
      try { socket = new WS(realtimeUrl()); } catch (e) { return; }
      rt.socket = socket;
      socket.onopen = function () {
        if (generation !== rt.generation || mfaBlocking()) {
          if (rt.socket === socket) rtStop();
          return;
        }
        rt.tries = 0;
        rtSend("phx_join", {
          config: {
            broadcast: { ack: false, self: false },
            postgres_changes: [
              { event: "*", schema: "public", table: "nexus_user_state", filter: "user_id=eq." + current.userId },
              { event: "*", schema: "public", table: "nexus_devices", filter: "user_id=eq." + current.userId },
              { event: "*", schema: "public", table: "nexus_entitlements", filter: "email=eq." + String(current.email || "").toLowerCase() },
              // Aile: süzgeç yok — RLS yalnızca bu hesabın üyesi olduğu evlerin satırlarını iletir.
              { event: "*", schema: "public", table: "households" },
              { event: "*", schema: "public", table: "household_members" },
              { event: "*", schema: "public", table: "household_messages" },
              { event: "*", schema: "public", table: "household_activity" },
              { event: "*", schema: "public", table: "household_board_items" },
            ],
          },
          access_token: current.accessToken,
        });
        if (rt.heartbeat) clearInterval(rt.heartbeat);
        rt.heartbeat = setInterval(function () {
          if (!rtSend("heartbeat", { presence: {}, user_profile: {} })) {
            clearInterval(rt.heartbeat);
            rt.heartbeat = null;
          }
        }, 25000);
      };
      socket.onmessage = function (ev) { handleRealtimeMessage(ev && ev.data); };
      socket.onerror = function () { /* kapanışta yeniden bağlanma planlanır */ };
      socket.onclose = function () {
        if (rt.socket === socket) rt.socket = null;
        if (rt.heartbeat) { clearInterval(rt.heartbeat); rt.heartbeat = null; }
        var wait = Math.min(30000, 1000 * Math.pow(2, Math.min(rt.tries, 5)));
        rt.tries++;
        if (rt.reconnect) clearTimeout(rt.reconnect);
        rt.reconnect = setTimeout(function () { rt.reconnect = null; startRealtime(); }, wait);
      };
    }).catch(function () { /* oturum yoksa Realtime da yok */ });
  }

  // --- NEXUS+ abonelik (Whop) --------------------------------------------------
  // Satın alma Whop'ta yapılır; webhook, planı e-postaya bağlı olarak nexus_entitlements'a yazar.
  // Burada yalnızca okunur ve yerel görünüm anahtarlarına yansıtılır.
  var CHECKOUT = {
    TRY: {
      "Yıllık": "https://whop.com/checkout/plan_UEXO1F5mjIgWB",
      "Aylık": "https://whop.com/checkout/plan_fAMBHwTVE0hR2",
    },
    USD: {
      "Yıllık": "https://whop.com/checkout/plan_XlA3SacShoiJU",
      "Aylık": "https://whop.com/checkout/plan_HIySYESquBqlg",
    },
  };
  var PRICES = {
    TRY: { "Yıllık": "₺3.999,99", "Aylık": "₺499,99", perYear: "/yıl", perMonth: "/ay", perMonthOfYear: "₺333,33", "AileYıllık": "₺5.999,99", "AileAylık": "₺749,99" },
    USD: { "Yıllık": "$89.99", "Aylık": "$11.99", perYear: "/year", perMonth: "/month", perMonthOfYear: "$7.50", "AileYıllık": "$134.99", "AileAylık": "$17.99" },
  };
  var MANAGE_URL = "https://whop.com/@me/settings/memberships/";

  // Türkçe arayüz TL, diğer diller USD planını gösterir; ödeme sayfası da aynı para biriminde açılır.
  function currencyForLang() {
    var lang = (typeof window !== "undefined" && window.nexusLang) || "tr";
    return lang === "tr" ? "TRY" : "USD";
  }

  function checkoutUrl(plan, email, currency) {
    var group = CHECKOUT[currency || "TRY"] || CHECKOUT.TRY;
    var base = group[plan];
    if (!base) return "";
    return email ? base + "?email=" + encodeURIComponent(email) : base;
  }

  function checkoutPlanId(plan, currency) {
    var url = checkoutUrl(plan, "", currency);
    if (!url) return "";
    var parts = url.split("?")[0].split("/");
    return parts[parts.length - 1] || "";
  }

  // Aile davet e-postası: household-invite Edge Function, davetliye Auth "Invite"
  // mektubunu gönderir — şablon .Data.lang'e bakıp yalnızca davetlinin dilinde yazar
  // ve .Data.home_invite_code ile ev kodunu gösterir. Bulut kapalıysa çağıran taraf
  // mailto akışına döner; buradan hata dönmesi davetin engellenmez.
  function sendHouseholdInvite(invite) {
    return session().then(function (current) {
      if (!current || !current.accessToken) return { ok: false };
      return api("/functions/v1/household-invite", {
        method: "POST",
        headers: { Authorization: "Bearer " + current.accessToken },
        body: JSON.stringify({
          // Davet ve kod sunucuda üretildi (create_household_invite); fonksiyon yalnızca
          // o davetin postasını gönderir ve ev adı / rolü veritabanından okur.
          inviteId: String((invite && invite.inviteId) || ""),
          email: String((invite && invite.email) || ""),
          code: String((invite && invite.code) || ""),
          lang: accountLang(),
        }),
      }).then(
        function (d) { return { ok: !!(d && d.ok), sent: !!(d && d.sent), alreadyAccount: !!(d && d.alreadyAccount) }; },
        function () { return { ok: false }; }
      );
    }, function () { return { ok: false }; });
  }

  // Dışa dönük bildirim e-postası: notify-email Edge Function, maili SADECE
  // çağıran oturumun kendi adresine gönderir (gövdede "to" yok, sunucu da kabul
  // etmez) — oturumlu kullanıcı kendinden başkasına mail attıramaz ve istemcide
  // saklanacak bir gönderim anahtarı gerekmez.
  function sendNotifyEmail(payload) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    return session().then(function (current) {
      if (!current || !current.accessToken) return Promise.reject(new Error("oturum yok"));
      return api("/functions/v1/notify-email", {
        method: "POST",
        headers: authHeader(current),
        body: JSON.stringify({
          title: String((payload && payload.title) || "").slice(0, 120),
          detail: String((payload && payload.detail) || "").slice(0, 800),
          level: String((payload && payload.level) || "info").slice(0, 20),
          lang: accountLang(),
        }),
      });
    });
  }

  // Push token kaydı: cihazın FCM token'ını nexus_push_tokens'a yazar (RLS ile
  // yalnızca kendi satırları). Token birincil anahtarın parçası olduğundan
  // upsert = merge-deduplicate; cihaz değişirse eski hesabın satırı logout'ta silinir.
  function pushRegisterToken(token, platform, lang) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    var chosenLang = lang || (typeof window !== "undefined" && (window.nexusUiLang || window.nexusLang)) || "en";
    return session().then(function (current) {
      if (!current || !current.accessToken) return Promise.reject(new Error("oturum yok"));
      return api("/rest/v1/nexus_push_tokens", {
        method: "POST",
        headers: Object.assign(authHeader(current), {
          Prefer: "resolution=merge-deduplicate",
        }),
        body: JSON.stringify([
          {
            user_id: current.userId,
            token: String(token).slice(0, 512),
            platform: String(platform || "web").slice(0, 20),
            lang: String(chosenLang).slice(0, 10),
          },
        ]),
      }).then(function () { return true; });
    });
  }

  // Push gönderim çağrısı: push-send Edge Function (FCM HTTP v1). notify.js ve
  // push.js kullanır; hedef e-postalar sunucuda auth kullanıcılarına çözülür.
  function pushSend(payload) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    return session().then(function (current) {
      if (!current || !current.accessToken) return Promise.reject(new Error("oturum yok"));
      return api("/functions/v1/push-send", {
        method: "POST",
        headers: authHeader(current),
        body: JSON.stringify({
          action: String((payload && payload.action) || "event").slice(0, 10),
          emails: Array.isArray(payload && payload.emails) ? payload.emails.slice(0, 12) : [],
          title: String((payload && payload.title) || "").slice(0, 120),
          body: String((payload && payload.body) || "").slice(0, 400),
          level: String((payload && payload.level) || "info").slice(0, 20),
          eventId: String((payload && payload.eventId) || "").slice(0, 64),
        }),
      });
    });
  }

  function billingAccount(action) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    var owner = activeUser();
    return session().then(function (current) {
      if (!current || owner !== activeUser()) return Promise.reject(new Error("oturum yok"));
      return api("/functions/v1/whop-account", {
        method: "POST",
        headers: { Authorization: "Bearer " + current.accessToken },
        body: JSON.stringify({ action: action === "cancel" ? "cancel" : "status" }),
      }).then(function (d) {
        if (owner !== activeUser()) throw new Error("oturum değişti");
        var m = d && d.membership;
        // Aile üyesinin kendi üyeliği yoktur; yetki ev sahibinden gelir, boş yanıtla silinmez.
        if (!m && window.nexusGetItem && window.nexusGetItem("nexusPlusPlan") === "Aile") {
          return pullEntitlement().then(function () { return d || { membership: null, payments: [] }; });
        }
        if (m && !m.ended && (m.plan === "Aylık" || m.plan === "Yıllık" || m.plan === "Aile")) {
          applyEntitlement({
            status: "active",
            plan: m.plan,
            interval: m.interval,
            currency: m.currency,
            period_end: m.periodEnd || null,
            cancel_at_period_end: !!m.cancelAtPeriodEnd,
          });
        } else {
          applyEntitlement(null);
        }
        return d || { membership: null, payments: [] };
      });
    });
  }

  // Ödeme oturumu: whop-checkout, oturumdaki hesabın kimliğini Whop metadata'sına yazar;
  // webhook aboneliği bu kimlikle bağlar (kasada başka e-posta yazılsa bile).
  // Hata olursa çağıran taraf plan kimliğiyle açılan kasaya döner (o zaman eşleşme e-postayladır).
  function createCheckoutSession(plan, currency) {
    if (!enabled()) return Promise.reject(new Error("bulut yapılandırması yok"));
    return session().then(function (current) {
      if (!current || !current.accessToken) return Promise.reject(new Error("oturum yok"));
      return api("/functions/v1/whop-checkout", {
        method: "POST",
        headers: { Authorization: "Bearer " + current.accessToken },
        body: JSON.stringify({ plan: String(plan || ""), currency: currency === "USD" ? "USD" : "TRY" }),
      }).then(function (d) {
        if (!d || typeof d.session !== "string" || d.session.indexOf("ch_") !== 0) {
          return Promise.reject(new Error("ödeme oturumu açılamadı"));
        }
        return { session: d.session, purchaseUrl: String(d.purchaseUrl || "") };
      });
    });
  }

  function applyEntitlement(row) {
    var set = function (k, v) { if (window.nexusSetItem) window.nexusSetItem(k, v); };
    var del = function (k) { if (window.nexusRemoveItem) window.nexusRemoveItem(k); else set(k, ""); };
    if (row && row.status === "active" && (row.plan === "Aylık" || row.plan === "Yıllık" || row.plan === "Aile")) {
      set("nexusPlusPlan", row.plan);
      set("nexusPlusCurrency", row.currency === "USD" ? "USD" : "TRY");
      if (row.interval) set("nexusPlusInterval", row.interval);
      del("nexusPlusMember");
      if (row.period_end) set("nexusPlusEnd", row.period_end); else del("nexusPlusEnd");
      if (row.cancel_at_period_end) set("nexusPlusCancel", "1"); else del("nexusPlusCancel");
      // Ödeme yenileme sorunu: yetki sürer, kullanıcıya banner gösterilir (bkz. nexus-plus).
      if (row.past_due_at) set("nexusPlusPastDue", row.past_due_at); else del("nexusPlusPastDue");
      return { active: true, plan: row.plan, periodEnd: row.period_end || null, cancelAtPeriodEnd: !!row.cancel_at_period_end, pastDue: !!row.past_due_at };
    }
    del("nexusPlusPlan"); del("nexusPlusEnd"); del("nexusPlusCancel"); del("nexusPlusCurrency"); del("nexusPlusPastDue"); del("nexusPlusInterval"); del("nexusPlusMember");
    return { active: false, plan: "none" };
  }

  function pullEntitlement() {
    if (mfaBlocking()) return Promise.reject(mfaError("mfa_required"));
    var owner = activeUser();
    var skipped = { active: false, plan: "none", skipped: true };
    if (!enabled()) return Promise.resolve({ active: false, plan: "none", skipped: true });
    var initialSession = readSession();
    return session().then(function (current) {
      if (mfaBlocking()) throw mfaError("mfa_required");
      if (owner !== activeUser()) return skipped;
      if (!sessionContinuationValid(initialSession)) throw mfaError("mfa_required");
      if (!current) return skipped;
      return api("/rest/v1/nexus_entitlements?select=plan,status,currency,cancel_at_period_end,period_end,past_due_at&limit=1", {
        headers: { Authorization: "Bearer " + current.accessToken },
      }).then(function (rows) {
        if (mfaBlocking()) throw mfaError("mfa_required");
        if (owner !== activeUser()) return skipped;
        if (!sessionContinuationValid(initialSession)) throw mfaError("mfa_required");
        var applied = applyEntitlement(rows && rows[0]);
        if (applied.active) return applied;
        // Aile üyesi: kendi satırı yok; ev sahibinin Aile yetkisi RPC ile sorulur (arayüz durumu).
        return api("/rest/v1/rpc/nexus_family_status", {
          method: "POST",
          headers: { Authorization: "Bearer " + current.accessToken },
          body: "{}",
        }).then(function (isFamily) {
          if (mfaBlocking()) throw mfaError("mfa_required");
          if (owner !== activeUser()) return skipped;
          if (!sessionContinuationValid(initialSession)) throw mfaError("mfa_required");
          if (isFamily === true) {
            if (window.nexusSetItem) {
              window.nexusSetItem("nexusPlusPlan", "Aile");
              window.nexusSetItem("nexusPlusMember", "1");
            }
            return { active: true, plan: "Aile", family: true };
          }
          return applied;
        }).catch(function (error) {
          if (error && error.code === "mfa_required") throw error;
          return applied;
        });
      });
    });
  }

  // Cihaz listesi + hesap durumu + abonelik birlikte.
  function syncAll() {
    var initialSession = readSession();
    if (mfaBlocking()) return Promise.reject(mfaError("mfa_required"));
    return syncNow().catch(function (error) {
      if (error && error.code === "mfa_required") throw error;
      return { changed: false };
    }).then(function (devices) {
      return syncState().then(function (state) {
        return pullEntitlement().catch(function (error) {
          if (error && error.code === "mfa_required") throw error;
          return null;
        }).then(function (plan) {
          if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
          return { devices: devices, state: state, plan: plan, changed: !!(devices && devices.changed) || state.pulled > 0 || state.removed > 0 };
        });
      });
    });
  }

  // Giriş yapılmış oturumda arka planda eşitler: açılışta, düzenli aralıkla, görünür olunca, çevrimiçi olunca.
  function mfaBlocking() {
    if (mfaPendingMemory) return true;
    try {
      if (localStorage.getItem("nexusMfaPending") === "1") return true;
      if (localStorage.getItem("nexusMfaEnrolled") === "1" &&
        localStorage.getItem("nexusSessionAal") === "aal1") return true;
      var current = readSession();
      // Assurance yalnız kesin faktör sonucu/AAL2 sonrası yazılır; eski veya yeni her token
      // varsayılan block kalır. Pending marker silinse bile bu kontrol reload'da da geçerlidir.
      return !!(current && current.accessToken && !hasMfaAssurance(current));
    } catch (e) {
      return true; // marker okunamıyorsa senkron ve uygulama erişimi fail-closed kalır
    }
  }

  function sessionContinuationValid(initial) {
    if (!initial || !initial.accessToken) return true; // yerel mod / bulut oturumu yoktu
    var latest = readSession();
    if (!latest || !latest.accessToken) return false; // signOut/revoke devamı başarı sayamaz
    if (initial.userId || latest.userId) return initial.userId === latest.userId;
    return canonicalOwner(initial.email || "") === canonicalOwner(latest.email || "");
  }

  function assertMfaClear(expectedSession) {
    // Pending marker signOut ile temizlense bile operasyonun başladığı oturum
    // kaybolduysa eski login/sync continuation'ı ana sayfaya gidemez. Aynı user id'nin
    // meşru refresh'i ve e-posta değişimi geçerlidir; hesap değişimi reddedilir.
    if (mfaBlocking() || !sessionContinuationValid(expectedSession)) throw mfaError("mfa_required");
  }

  // Düzenli eşitleme aralığı sabittir (kullanıcıya ayar olarak sunulmaz).
  var SYNC_INTERVAL_MS = 45000;

  function startAutoSync() {
    if (typeof document === "undefined" || !enabled() || !currentUserKey() || mfaBlocking()) return;
    var busy = false;
    function run(initial) {
      if (busy) return;
      busy = true;
      syncAll().then(function (r) {
        clearQueue(); // bu tur başarılı: çevrimdışıyken biriken "yeniden dene" işaretleri uygulandı
        if (!r || !r.changed) return;
        // Başka cihazdan gelen veri sayfada görünsün: yazarken bölme, art arda yenileme yapma.
        var typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
        var last = 0;
        try { last = parseInt(sessionStorage.getItem("nexusCloudReloadAt") || "0", 10) || 0; } catch (e) { last = 0; }
        if (!typing && Date.now() - last > 20000) {
          try { sessionStorage.setItem("nexusCloudReloadAt", String(Date.now())); } catch (e) { /* özel mod */ }
          location.reload();
        }
      }, function () {
        // çevrimdışı / erişilemedi: kuyrukta dursun, çevrimiçi olunca yeniden denenir.
        enqueue({ kind: "sync", at: Date.now() });
      }).then(function () { busy = false; });
    }
    setTimeout(function () { run(true); startRealtime(); session().then(rememberMailLang); }, 1200);
    // Sayfa gizliyken ağ yoklaması yapılmaz (pil/veri): Realtime kanalı açık kalır,
    // görünür olunca aşağıdaki visibilitychange hemen bir tur koşar. 
    (function loop() {
      setTimeout(function () {
        if (!document.hidden) run(false);
        loop();
      }, SYNC_INTERVAL_MS);
    })();
    document.addEventListener("visibilitychange", function () { run(false); startRealtime(); });
    window.addEventListener("online", function () {
      // bağlantıya geçince bekleyen işleri bekleme; hemen dene, sonra tam senkron.
      if (queue().length) flushQueue().catch(function () { /* sonraki tur dener */ });
      startRealtime();
      run(false);
    });
    window.addEventListener("pagehide", function () { try { syncState(); } catch (e) { /* kapanırken en iyi çaba */ } });
  }

  // Google ile giriş: Supabase yetkilendirme adresine yönlendirir, dönüşte oturum URL'den alınır.
  function signInWithGoogle() {
    var c = cfg();
    if (!c || !googleAvailable()) return;
    var back = isWebOrigin()
      ? location.href.split("#")[0]
      : (isNativeApp() ? NATIVE_AUTH_REDIRECT : (webBase() + "/"));
    var authUrl = c.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(back);
    // Masaüstü penceresi siteye gitmez. Google, uygulamanın kendi penceresinde açılır.
    if (isDesktopApp()) {
      if (window.nexusDesktop && typeof window.nexusDesktop.googleLogin === "function") window.nexusDesktop.googleLogin(authUrl);
      return;
    }
    // Mobil WebView'de Google oturum açmaya izin vermez; sistem tarayıcısı (Custom Tab) açılır.
    if (isNativeApp()) {
      var Browser = nativeBrowser();
      if (!Browser) return;
      try {
        Browser.open({ url: authUrl }).catch(function () {
          // Tarayıcı açılamadı: çağıran ekran hatayı kullanıcıya gösterebilir.
        });
      } catch (e) {}
      return;
    }
    location.href = authUrl;
  }

  function hashParams() {
    var h = location.hash || "";
    return h.length > 1 ? new URLSearchParams(h.slice(1)) : null;
  }

  // Bağlantıdaki hata (süresi dolmuş şifre sıfırlama bağlantısı gibi); varsa metin döner.
  function hashError(explicitHash) {
    var p = explicitHash ? new URLSearchParams(String(explicitHash).replace(/^[#?]/, "")) : hashParams();
    if (!p || !p.get("error")) return "";
    var text = p.get("error_description") || p.get("error") || "";
    if (!explicitHash && typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    return text.replace(/\+/g, " ");
  }

  // Şifre sıfırlama bağlantısından dönüldüyse geçici belirteci verir (oturum AÇMAZ).
  function recoveryTokenFromHash() {
    var p = hashParams();
    if (!p || p.get("type") !== "recovery" || !p.get("access_token")) return null;
    var token = p.get("access_token");
    history.replaceState(null, "", location.pathname + location.search);
    return token;
  }

  // Google / e-posta doğrulama bağlantısı dönüşü: belirteçlerden oturum kurar.
  function completeOAuthFromHash(explicitHash) {
    var p = explicitHash ? new URLSearchParams(explicitHash.replace(/^#/, "")) : hashParams();
    if (!p || !p.get("access_token") || p.get("type") === "recovery") return Promise.resolve(null);
    var access = p.get("access_token");
    var refresh = p.get("refresh_token") || "";
    var expires = parseInt(p.get("expires_in") || "3600", 10);
    var generation = authGeneration;
    if (!explicitHash && typeof history !== "undefined" && history.replaceState) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    return api("/auth/v1/user", { headers: { Authorization: "Bearer " + access } }).then(function (user) {
      var meta = user.user_metadata || {};
      var avatar = meta.avatar_url || meta.picture || "";
      var s = {
        accessToken: access,
        refreshToken: refresh,
        expiresAt: Date.now() + expires * 1000 - 60 * 1000,
        userId: user.id,
        email: user.email || "",
        name: meta.full_name || meta.name || "",
        avatar: avatar,
      };
      if (generation !== authGeneration) throw mfaError("mfa_required");
      // Oturum, kullanıcının kendi anahtar önekiyle yazılsın diye önce aktif kullanıcı ayarlanır.
      if (user.email) localStorage.setItem("nexusCurrentUser", user.email);
      if (!writeSession(s)) throw mfaStorageFailure();
      if (avatar && typeof nexusGetItem === "function" && typeof nexusSetItem === "function") {
        try {
          if (!nexusGetItem("nexusGoogleAvatar")) nexusSetItem("nexusGoogleAvatar", avatar);
          if (!nexusGetItem("nexusAvatar")) nexusSetItem("nexusAvatar", avatar);
        } catch (e) {}
      }
      return s;
    });
  }

  // Mobil uygulamada Google dönüşü: /app-auth.html belirteçleri nexus://auth#...
  // adresine taşır. Belirteçler doğrudan oturuma çevrilmez; giriş ekranına aktarılır.
  // Böylece iki adımlı doğrulama, hesap geri yükleme ve yönlendirme aynı yoldan geçer.
  function nativeAuthHash(url) {
    if (!url || typeof url !== "string") return "";
    if (!/^nexus:\/\/auth(?:[/?#]|$)/i.test(url)) return "";
    var hashIdx = url.indexOf("#");
    var hash = hashIdx !== -1 ? url.slice(hashIdx) : "";
    if (!hash) {
      var qIdx = url.indexOf("?");
      if (qIdx !== -1) hash = "#" + url.slice(qIdx + 1);
    }
    return /(access_token|error)=/.test(hash) ? hash : "";
  }

  // Siri / Kestirmeler: nexus://run/<kayıt kimliği> uygulamayı açar ve o Tıkla ve Çalıştır kaydını ana ekranda
  // çalıştırır (nexus-home.html?run=…, data.js runLinkedItem). Kimlik yalnız harf, rakam, "-" ve "_" olabilir.
  function nativeRunTarget(url) {
    var m = typeof url === "string" && /^nexus:\/\/run\/([A-Za-z0-9_-]{1,80})\/?(?:[?#].*)?$/i.exec(url);
    return m ? m[1] : "";
  }

  function initNativeAuth() {
    if (!isNativeApp() || window.__nexusNativeAuthBound) return;
    var App = null;
    try {
      App = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    } catch (e) { App = null; }
    if (!App || typeof App.addListener !== "function") return;
    window.__nexusNativeAuthBound = true;

    function forward(url, fromLaunch) {
      var run = nativeRunTarget(url);
      if (run) {
        // Soğuk açılışta getLaunchUrl her sayfada aynı adresi döndürür: aynı açılış bir kez işlenir.
        // Uygulama açıkken gelen her kestirme (appUrlOpen) ise her seferinde çalışır.
        if (fromLaunch) {
          try {
            if (sessionStorage.getItem("nexusRunLaunchHandled") === url) return;
            sessionStorage.setItem("nexusRunLaunchHandled", url);
          } catch (e) {}
        }
        location.replace("nexus-home.html?run=" + encodeURIComponent(run));
        return;
      }
      var hash = nativeAuthHash(url);
      if (!hash || window.__nexusNativeAuthForwarded) return;
      window.__nexusNativeAuthForwarded = true;
      var Browser = nativeBrowser();
      if (Browser && typeof Browser.close === "function") {
        try { Browser.close().catch(function () {}); } catch (e) {}
      }
      // Aynı giriş sayfasındaysak yalnız hash değişimi sayfayı yeniden çalıştırmaz.
      // ?oauth=1 sorgusu tam yüklemeyi garanti eder; hash'i giriş ekranı işler.
      location.replace("nexus-login.html?oauth=1" + hash);
    }

    try {
      App.addListener("appUrlOpen", function (event) { forward(event && event.url); });
      if (typeof App.getLaunchUrl === "function") {
        App.getLaunchUrl().then(function (event) { forward(event && event.url, true); }).catch(function () {});
      }
    } catch (e) {
      window.__nexusNativeAuthBound = false;
    }
  }

  initNativeAuth();

  // --- yerel yedek: dışa / içe aktarma (bulut gerekmez) ---------------------
  // Yedek: hesabın ayar/senaryo/otomasyon kayıtları (snapshotState: oturum, parola ve
  // bildirim kanal anahtarları hariç) + eşli cihaz listesi. Cihaz kayıtlarından sır gibi görünen
  // her alan (anahtar, parola, belirteç, kullanıcı adı) ayrıca ayıklanır; Tapo hesabı / Tuya yerel
  // anahtarı zaten ayrı depoda (nexusLanSecrets) durur ve yedeğe HİÇ girmez: geri yükledikten
  // sonra bu cihazlar için sır yeniden girilir (ekran bunu söyler, başarı sahte gösterilmez).
  var BACKUP_APP = "nexus-backup";
  var BACKUP_VERSION = 1;
  var SECRETISH = /(secret|token|passw|apikey|api_key|localkey|local_key|username|credential)/i;

  function stripSecrets(value) {
    if (Array.isArray(value)) return value.map(stripSecrets);
    if (value && typeof value === "object") {
      var out = {};
      Object.keys(value).forEach(function (k) {
        if (!SECRETISH.test(k)) out[k] = stripSecrets(value[k]);
      });
      return out;
    }
    return value;
  }

  function readDeviceList(user) {
    try {
      var list = JSON.parse(safeGet(user + "_nexusPairedDevices") || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function clearLocalAccountData(current) {
    var names = [];
    var canonicalOwners = [];
    function addName(value) {
      var raw = String(value || "").trim();
      if (!raw) return;
      var canonical = raw.toLowerCase();
      [raw, canonical].forEach(function (name) {
        if (names.indexOf(name) === -1) names.push(name);
      });
      if (canonicalOwners.indexOf(canonical) === -1) canonicalOwners.push(canonical);
    }
    addName(current && current.email);
    if (current && Array.isArray(current.emails)) current.emails.forEach(addName);
    if (!names.length) return false;
    var active = activeUser();
    var sameActive = !active || canonicalOwners.indexOf(canonicalOwner(active)) !== -1;
    if (sameActive && active) addName(active); // session canonical, yerel önek kullanıcının yazımı olabilir
    var ok = true;
    function remove(key) {
      try { localStorage.removeItem(key); } catch (e) { ok = false; }
    }

    // Silme sırasında değişen localStorage indeksini değil, önce alınmış anahtar
    // listesini kullan. Yalnız doğrulanmış hedef e-postaların yazımlarını temizle.
    var keys = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var full = localStorage.key(i);
        if (full) keys.push(full);
      }
    } catch (e) {
      return false;
    }
    keys.forEach(function (full) {
      for (var i = 0; i < names.length; i++) {
        var prefix = names[i] + "_";
        if (full.indexOf(prefix) === 0) {
          var remainder = full.slice(prefix.length);
          // `<email>_<key>` şemasında daha uzun bir hesap adresi de aynı prefix ile
          // başlar. Kalan bölümde `_` varsa sahip belirsizdir: başka hesabın verisini
          // silmek yerine dokunma ve cleanup'ı dürüstçe başarısız say.
          if (!remainder || remainder.indexOf("_") !== -1) {
            ok = false;
            break;
          }
          remove(full);
          break;
        }
      }
    });
    if (current && current.userId) {
      remove(META_PREFIX + current.userId);
      remove(OWNER_ALIAS_PREFIX + current.userId);
    }
    if (sameActive) {
      remove("nexusCurrentUser");
      remove(OWNER_POINTER);
      remove(SESSION_KEY);
      remove(ASSURANCE_KEY);
      remove("nexusMfaPending");
      remove("nexusMfaEnrolled");
      remove("nexusSessionAal");
    }
    names.forEach(function (name) {
      var canonical = name.toLowerCase();
      if (window.nexusLocalPassword && typeof window.nexusLocalPassword.remove === "function") {
        try {
          if (window.nexusLocalPassword.remove(name) === false) ok = false;
        } catch (e) {
          ok = false;
        }
      } else {
        // auth.js yüklenmemiş eski/izole sayfalarda da credential orphan bırakma.
        remove("nexus_pw_" + canonical);
        remove("nexus_mock_pw_" + name);
        remove("nexus_mock_pw_" + canonical);
      }
    });
    return ok;
  }

  function accountDeletionError(code) {
    var error = new Error(code);
    error.code = code;
    return error;
  }

  function deleteAccount() {
    var initial = null;
    var target = null;
    return session().then(function (current) {
      if (!current || !current.accessToken) throw accountDeletionError("no-session");
      var owner = activeUser();
      // REST'in yeniden mutable storage okuyup başka hesabı silmesini önle: hem dönen
      // session hem aktif owner hem de api'nin token eşleşmesi aynı hesabı kanıtlamalı.
      // userId yoksa meta/alias cleanup'ı kanıtlanamaz; sunucu silmeden önce dur.
      if (!current.email || !current.userId || !sameAccount(current, readSession()) || (owner && !sameOwner(owner, current.email))) {
        throw accountDeletionError("session-expired");
      }
      initial = current;
      var spelling = owner || current.email;
      target = { email: spelling, emails: [spelling, current.email], userId: current.userId };
      var deleteSent = false;
      return api("/functions/v1/delete-account", {
        method: "POST",
        headers: authHeader(current),
      }, function () { deleteSent = true; }).then(function (out) {
        var latest = readSession();
        var active = activeUser();
        var latestMatches = !latest || sameAccount(initial, latest);
        var activeMatches = !active || sameOwner(active, initial.email) || sameOwner(active, target.email) ||
          !!(latest && sameOwner(active, latest.email));
        // Sunucu silme başarılı olsa bile hesap değiştiyse asla yeni hesabın session/
        // verisine dokunma. Eski hedefin yerel artıklarını dürüst başarısızlık olarak bildir.
        if (!latestMatches || !activeMatches) throw accountDeletionError("local-cleanup");
        if (latest && latest.email) target.emails.push(latest.email);
        if (active) target.emails.push(active);
        var logout;
        try { logout = signOut(initial); } catch (e) { logout = Promise.reject(e); }
        return Promise.resolve(logout).then(function () {
          if (!clearLocalAccountData(target)) throw accountDeletionError("local-cleanup");
          return out || {};
        }, function () {
          // Pin koruması reddettiyse cleanup'ın başarılı olduğunu varsayma.
          throw accountDeletionError("local-cleanup");
        });
      }, function (error) {
        var status = error && typeof error.status === "number" ? error.status : 0;
        // Gönderim sonrası generation/MFA/network/5xx belirsizdir: sunucu silmiş olabilir.
        // Kesin 4xx yanıtları ise sayfanın gerçek hata eşlemesine aynen ulaşır.
        if (deleteSent && (!status || status >= 500)) throw accountDeletionError("delete-uncertain");
        throw error;
      });
    });
  }

  function exportBackup() {
    if (mfaBlocking()) return null;
    var user = currentUserKey();
    if (!user) return null;
    return {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      keys: snapshotState(user),
      devices: stripSecrets(readDeviceList(user)),
    };
  }

  function importBackup(data) {
    if (mfaBlocking()) {
      var blocked = mfaError("mfa_required");
      return { ok: false, code: blocked.code, error: blocked.message };
    }
    var user = currentUserKey();
    if (!user) return { ok: false, error: "Önce hesabınla giriş yap." };
    if (!data || data.app !== BACKUP_APP || data.version !== BACKUP_VERSION || !data.keys || typeof data.keys !== "object" || Array.isArray(data.keys) || (data.devices !== undefined && !Array.isArray(data.devices)))
      return { ok: false, error: "Bu dosya bir NEXUS yedeği değil ya da sürümü desteklenmiyor." };
    var keys = 0;
    // Kimlik ve çalışma anı kayıtları geri yüklenmez: yedek başka bir hesaptan gelmiş olabilir.
    var IMPORT_SKIP = { nexusUserEmail: 1, nexusEngineBeat: 1, nexusCloudSessionOwner: 1 };
    Object.keys(data.keys).forEach(function (k) {
      var v = data.keys[k];
      if (!k || k.length > 120 || STATE_EXCLUDE[k] || IMPORT_SKIP[k] || typeof v !== "string" || v.length > MAX_VALUE) return;
      try {
        localStorage.setItem(user + "_" + k, v);
        keys++;
      } catch (e) {
        /* kota dolu: kalanlar atlanır, sonuçta sayı dürüstçe bildirilir */
      }
    });
    var devices = 0;
    if (Array.isArray(data.devices) && data.devices.length) {
      var current = readDeviceList(user);
      data.devices.forEach(function (d) {
        if (!d || typeof d !== "object" || !d.name) return;
        var clean = stripSecrets(d);
        var exists = current.some(function (c) {
          return c && c.name === clean.name && (c.host || "") === (clean.host || "");
        });
        if (!exists) {
          current.push(clean);
          devices++;
        }
      });
      try {
        localStorage.setItem(user + "_nexusPairedDevices", JSON.stringify(current));
      } catch (e) {
        devices = 0;
      }
    }
    try {
      notifyLocalChange();
    } catch (e) {
      /* bulut kapalıysa yalnızca yerelde kalır */
    }
    return { ok: true, keys: keys, devices: devices };
  }

  window.nexusCloud = {
    exportBackup: exportBackup,
    clearLocalAccountData: clearLocalAccountData,
    deleteAccount: deleteAccount,
    importBackup: importBackup,
    signInWithGoogle: signInWithGoogle,
    googleAvailable: googleAvailable,
    initNativeAuth: initNativeAuth,
    completeOAuthFromHash: completeOAuthFromHash,
    recoveryTokenFromHash: recoveryTokenFromHash,
    hashError: hashError,
    recover: recover,
    setPasswordWithToken: setPasswordWithToken,
    changePassword: changePassword,
    passwordStatus: passwordStatus,
    setPasswordWithSession: setPasswordWithSession,
    changeEmail: changeEmail,
    enabled: enabled,
    notifyLocalChange: notifyLocalChange,
    signIn: signIn,
    listFactors: listFactors,
    needsSecondFactor: needsSecondFactor,
    enrollTotp: enrollTotp,
    verifyTotp: verifyTotp,
    unenrollTotp: unenrollTotp,
    signUp: signUp,
    signOut: signOut,
    session: session,
    syncAll: syncAll,
    assertMfaClear: assertMfaClear,
    syncState: syncState,
    pullEntitlement: pullEntitlement,
    checkoutUrl: checkoutUrl,
    createCheckoutSession: createCheckoutSession,
    sendHouseholdInvite: sendHouseholdInvite,
    sendNotifyEmail: sendNotifyEmail,
    pushRegisterToken: pushRegisterToken,
    pushSend: pushSend,
    rest: rest,
    checkoutPlanId: checkoutPlanId,
    billingAccount: billingAccount,
    currencyForLang: currencyForLang,
    prices: function (currency) { return PRICES[currency || currencyForLang()] || PRICES.TRY; },
    manageUrl: function () { return MANAGE_URL; },
    syncNow: syncNow,
    pullDevices: pullDevices,
    pushDevices: pushDevices,
    ensureDeviceIds: ensureDeviceIds,
    mergeDevices: mergeDevices,
    flushQueue: flushQueue,
    startRealtime: startRealtime,
    stopRealtime: rtStop,
    realtimeActive: function () { return !!rt.socket && rt.socket.readyState === 1; },
    // test penetrasyonu: saf yardimcilara erisim
    _internal: { toRows: toRows, fromRows: fromRows, deviceSignature: deviceSignature, applyRemoteDevice: applyRemoteDevice, deviceIdFor: deviceIdFor, hashOf: hashOf, snapshotState: snapshotState },
  };

  startAutoSync();
})();
