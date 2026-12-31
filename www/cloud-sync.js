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

  function plainRecord(kind, value) {
    if ((window.nexusDesktop && window.nexusDesktop.secretCrypt) || window.NexusSecure) {
      throw new Error("Missing native session codec");
    }
    return value;
  }
  var authStorage = window.nexusAuthStorage || { seal: plainRecord, open: plainRecord };
  var SESSION_KEY = "nexusCloudSession";
  var QUEUE_KEY = "nexusCloudPendingOps";
  var DEVICE_KEY = "nexusPairedDevices";
  var ASSURANCE_KEY = "nexusMfaAssuredToken";
  var OAUTH_STATE_KEY = "nexusOAuthState";
  var OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
  var mfaPendingMemory = false;
  var authGeneration = 0;
  // Bir kez response-first/çakışma kanıtı görülürse signOut da fail-closed kalır.
  var authWriteConflict = false;
  // Rollback/adopt failure sonrası revokeUnverifiedSession restore edilmiş before-image'ı
  // tekrar silmesin. Ordinary initial-write failure bu bayrağı kurmaz.
  var authPreserveSession = false;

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
  var OWNER_ALIAS_PREFIX = "nexusOwnerAlias:";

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
        var parsed = JSON.parse(authStorage.open("session", raw));
        if (parsed && parsed.accessToken) return parsed;
      } catch (e) { /* bozuk kayıt: sonraki yazım denenir */ }
    }
    return null;
  }

  // Aktif kullanıcı yazımı ile kanonik yazım YALNIZCA büyük/küçük harften farklıysa o
  // önek altındaki kayıtlar kanoniğe taşınır; cihazların ve ayarların görünmez kalması
  // veri kaybı gibi görünüyordu. Farklı bir adrese taşımaya asla kalkışmaz.
  function adoptSpelling(canonical, userId, journal) {
    var active = activeUser();
    if (!active || active === canonical || active.toLowerCase() !== canonical) return 0;
    if (ownerAliasConflict(userId, [active, canonical])) return -1;
    var from = active + "_";
    var to = canonical + "_";
    var keys = [];
    var records = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var full = localStorage.key(i);
        if (!full) continue;
        var remainder = ownerKeyRemainder(full, active);
        if (remainder === null) continue;
        if (ownerKeyParseCount(full) !== 1 || !remainder || remainder.indexOf("_") !== -1) return -1;
        var exactSource = full.slice(0, from.length) === from;
        var exactTarget = full.slice(0, to.length) === to;
        // Aktif ve canonical yazım dışındaki üçüncü varyantı sessizce yok sayma.
        if (!exactSource && !exactTarget) return -1;
        if (exactSource) keys.push(full);
      }
      // Read-preflight: okuma hatası veya farklı target değeri hiçbir yazmayı başlatmaz.
      for (var j = 0; j < keys.length; j++) {
        var sourceKey = keys[j];
        var targetKey = to + sourceKey.slice(from.length);
        var sourceValue = localStorage.getItem(sourceKey);
        var targetValue = localStorage.getItem(targetKey);
        if (sourceValue === null) return -1;
        if (targetValue !== null && targetValue !== sourceValue) return -1;
        records.push({ sourceKey: sourceKey, targetKey: targetKey, sourceValue: sourceValue, targetValue: targetValue });
      }
    } catch (e) {
      return -1;
    }
    var committed = commitOwnerMigration(records, [], "nexusCurrentUser", canonical, journal);
    // 0 yalnız case-only migration olmaması demektir; başarılı migration'ı cleanup'ın
    // source-null image'ini tanıması için 1 olarak bildir.
    return committed < 0 ? -1 : 1;
  }

  // Bir prefix'i yazmadan/taşımadan önce hem alias hem session proof'unu strict oku.
  // Session kaydı olmayan bir hesabın alias'ı da, alias'ı olmayan çatışan session'ı da
  // veri kaybına yol açabilir. Okuma/parse hatası asla "kayıt yok" sayılmaz.
  function ownerAliasConflict(userId, owners) {
    var canonicalOwners = [];
    (owners || []).forEach(function (owner) {
      var canonical = String(owner || "").trim().toLowerCase();
      if (canonical && canonicalOwners.indexOf(canonical) === -1) canonicalOwners.push(canonical);
    });
    if (!canonicalOwners.length) return false;
    var sessionSuffix = "_" + SESSION_KEY;
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key) continue;
        if (key.indexOf(OWNER_ALIAS_PREFIX) === 0) {
          keys.push({ key: key, alias: true });
        } else if (key.length > sessionSuffix.length && key.slice(-sessionSuffix.length) === sessionSuffix) {
          var owner = key.slice(0, key.length - sessionSuffix.length).toLowerCase();
          if (canonicalOwners.indexOf(owner) !== -1) keys.push({ key: key, alias: false });
        }
      }
      for (var j = 0; j < keys.length; j++) {
        var item = keys[j];
        var raw = localStorage.getItem(item.key);
        if (item.alias) {
          var aliasOwner = String(raw || "").trim().toLowerCase();
          if (canonicalOwners.indexOf(aliasOwner) === -1) continue;
          var aliasUser = item.key.slice(OWNER_ALIAS_PREFIX.length);
          if (!userId || !aliasUser || aliasUser !== String(userId)) return true;
          continue;
        }
        // Relevant session key vanished or became unreadable during the check: fail closed.
        if (raw === null) return true;
        var parsed = JSON.parse(authStorage.open("session", raw));
        if (!parsed || !parsed.accessToken) return true;
        if (parsed.userId || userId) {
          if (!parsed.userId || !userId || parsed.userId !== String(userId)) return true;
        } else if (String(parsed.email || "").trim().toLowerCase() !== item.key.slice(0, item.key.length - sessionSuffix.length).toLowerCase()) {
          return true;
        }
      }
      return false;
    } catch (e) {
      return true;
    }
  }

  function authOwnerAliasConflict(operation, candidate, allowAccountSwitch) {
    if (!candidate || !candidate.email) return false;
    var current = operation && operation.session;
    var sameActive = sameOwner(candidate.email || "", operation && operation.owner || "");
    var sameCurrent = !!(current && sameAccount(candidate, current));
    var owners = [canonicalOwner(candidate.email || "")];
    // Gerçek hesap değişiminde eski prefix taşınmaz; fakat aynı hesabın refresh/re-auth'i
    // ve case-only yazımı eski prefix'i de kapsar. Target alias her durumda kontrol edilir.
    if (!allowAccountSwitch || sameActive || sameCurrent) {
      owners.push(operation && operation.owner, operation && operation.pointer);
      if (current) owners.push(current.email);
    }
    return ownerAliasConflict(candidate.userId, owners);
  }

  function legacySessionConflict(session, current) {
    var raw;
    try { raw = localStorage.getItem(SESSION_KEY); } catch (e) { return true; }
    if (raw === null) return false;
    var parsed;
    try { parsed = JSON.parse(authStorage.open("session", raw)); } catch (e) { return true; }
    if (!parsed || !parsed.accessToken) return true;
    // Yeni login aynı account'i kanıtlayabilir; null write/signOut ise yalnız
    // capture edilen exact session image'ini silebilir. Kimliksiz kayıt asla silinmez.
    if (session) return !sameAccount(session, parsed);
    return !current || !sameOperationSession(current, parsed);
  }

  function writeSessionGuard(session, canonical, active, pointer, allowAccountSwitch) {
    var current = readSession();
    if (legacySessionConflict(session, current)) return false;
    if (session && authOwnerAliasConflict({
      owner: active,
      pointer: pointer,
      session: current,
    }, session, allowAccountSwitch)) return false;
    var records = readOperationSessions({ owner: active, pointer: session ? canonical : pointer });
    if (!records.ok) return false;
    if (session) {
      // Yazma/overwrite yalnız candidate canonical prefix'indeki kayıtları target alır.
      return !records.sessions.some(function (entry) {
        var current = entry.session;
        var keyOwner = entry.key.slice(0, entry.key.length - SESSION_KEY.length - 1).toLowerCase();
        var target = keyOwner === canonical || !current.email || canonicalOwner(current.email) === canonical;
        return target && !sameAccount(session, current);
      });
    }
    // Null write active+pointer altındaki bütün case-variant kayıtları silebilir.
    // Hepsi readSession'ın capture ettiği image'in aynısı değilse destructive delete yapma.
    if (records.sessions.length && !current) return false;
    return records.sessions.every(function (entry) {
      return current && sameOperationSession(current, entry.session);
    });
  }

  function rollbackGrant(journal, markers, pending) {
    rollbackAuthJournal(journal);
    restoreMfaMarkerImage(markers, pending);
    authPreserveSession = true;
    authBarrier(true);
    throw mfaError("mfa_required");
  }

  function restoreMfaMarkerImage(fingerprint, pending) {
    if (fingerprint === null) {
      mfaPendingMemory = true;
      return false;
    }
    try {
      var values = JSON.parse(fingerprint);
      var keys = markerKeys();
      if (!Array.isArray(values) || values.length !== keys.length ||
        values.some(function (value) { return value !== null && typeof value !== "string"; })) {
        throw new Error("marker image");
      }
      keys.forEach(function (key, index) {
        if (values[index] === null) localStorage.removeItem(key);
        else localStorage.setItem(key, values[index]);
      });
      mfaPendingMemory = !!pending;
      return true;
    } catch (e) {
      mfaPendingMemory = true;
      return false;
    }
  }

  function authBarrier(conflict) {
    if (conflict) authWriteConflict = true;
    authGeneration++;
    // Memory bariyeri storage yazılamasa bile bu runtime'ı kapatır; shared marker
    // yeni runtime'ın local-mode başarı raporlamasını engeller.
    setMfaPending(true);
  }

  function journalAuthWrite(journal, key, before, after) {
    if (!journal) return null;
    var record = { key: key, before: before, after: after, handled: false, completed: false };
    journal.records.push(record);
    return record;
  }

  function writeStorageImage(key, value, expected, state, journal) {
    var current;
    try { current = localStorage.getItem(key); } catch (e) {
      state.conflict = true;
      return false;
    }
    if (current !== expected) {
      state.conflict = true;
      return false;
    }
    if (current === value) {
      var noOpRecord = journalAuthWrite(journal, key, current, value);
      if (noOpRecord) noOpRecord.completed = true;
      return true;
    }
    // Kaydı yazmadan ÖNCE ekle: setItem throw etse bile yazım belirsizse rollback denesin.
    var writeRecord = journalAuthWrite(journal, key, current, value);
    try { localStorage.setItem(key, value); } catch (e) {
      state.failed = true;
      return false;
    }
    try { current = localStorage.getItem(key); } catch (e) {
      state.conflict = true;
      return false;
    }
    if (current !== value) {
      state.conflict = true;
      return false;
    }
    if (writeRecord) writeRecord.completed = true;
    return true;
  }

  function authJournalHasCompletedWrite(journal) {
    var records = journal && Array.isArray(journal.records) ? journal.records : [];
    return records.some(function (record) { return record.completed; });
  }

  function authJournalHasLiveImage(journal) {
    var records = journal && Array.isArray(journal.records) ? journal.records : [];
    for (var i = 0; i < records.length; i++) {
      var current;
      try { current = localStorage.getItem(records[i].key); } catch (e) { return true; }
      if (current !== records[i].before) return true;
    }
    return false;
  }

  function rollbackAuthJournal(journal) {
    var conflict = false;
    var records = journal && Array.isArray(journal.records) ? journal.records : [];
    for (var i = records.length - 1; i >= 0; i--) {
      var record = records[i];
      if (record.handled) continue; // iç migration rollback'ı tek sahibi zaten üstlendi
      try {
        var current = localStorage.getItem(record.key);
        if (current !== record.after) {
          // Yazı hiç gerçekleşmediyse before hâlâ duruyor. Farklı current değer
          // response-first'tir; rollback onu ezmek yerine conflict bildirir.
          if (current === record.before) continue;
          conflict = true;
          continue;
        }
        if (record.before === record.after) continue;
        if (record.before === null) localStorage.removeItem(record.key);
        else localStorage.setItem(record.key, record.before);
        if (localStorage.getItem(record.key) !== record.before) conflict = true;
      } catch (e) {
        conflict = true;
      }
    }
    return conflict;
  }

  function captureSessionWriteImage(active, pointer, canonical, session, current) {
    var keys = [SESSION_KEY, OWNER_POINTER, "nexusCurrentUser"];
    var owners = [active, pointer, canonical, session && session.email, current && current.email];
    owners.forEach(function (owner) {
      var raw = String(owner || "").trim();
      var lower = raw.toLowerCase();
      [raw, lower].forEach(function (name) {
        if (name) {
          var key = name + "_" + SESSION_KEY;
          if (keys.indexOf(key) === -1) keys.push(key);
        }
      });
    });
    try {
      var suffix = "_" + SESSION_KEY;
      // Mevcut bütün case-variant'ları da before-image'a al; sonradan oluşan bir
      // anahtar image'de yoksa cleanup onu asla proven saymayacak.
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.length > suffix.length && key.slice(-suffix.length) === suffix && keys.indexOf(key) === -1) {
          keys.push(key);
        }
      }
      var image = {};
      keys.forEach(function (name) { image[name] = localStorage.getItem(name); });
      return image;
    } catch (e) {
      return null;
    }
  }

  function removeSessionImageKey(key, image, state, allowMovedSource, journal) {
    if (!Object.prototype.hasOwnProperty.call(image, key)) {
      state.conflict = true;
      return false;
    }
    var current;
    try { current = localStorage.getItem(key); } catch (e) {
      state.conflict = true;
      return false;
    }
    if (current !== image[key]) {
      // Aynı operation'ın az önce sildiği anahtar common cleanup'ta tekrar gezilebilir.
      if (current === null && state.removed[key]) return true;
      // adoptSpelling'ın kendi journal'ı source'u taşımışsa null beklenen sondur.
      // Global legacy kaydı için bu istisna yok; response-first silme/yazma conflict'tir.
      if (allowMovedSource && key !== SESSION_KEY && current === null && image[key] !== null) return true;
      state.conflict = true;
      return false;
    }
    var removeRecord = journalAuthWrite(journal, key, current, null);
    try {
      localStorage.removeItem(key);
      state.removed[key] = true;
      if (localStorage.getItem(key) !== null) {
        state.conflict = true;
        return false;
      }
      if (removeRecord) removeRecord.completed = true;
      return true;
    } catch (e) {
      state.failed = true;
      return false;
    }
  }

  // Oturum, sahibinin e-postasıyla anahtarlanır. Giriş sırasında aktif kullanıcı henüz
  // ayarlanmamış olabilir; eskiden bu yüzden oturum "guest_" altına düşüp senkron hiç
  // çalışmıyordu.
  function writeSession(session, allowAccountSwitch, journal, expectedOperation) {
    if (session) authPreserveSession = false;
    // Null revocation, async öncesi capture edilen hesaba pin'lenir; response-first B
    // state'ini güncel current sanıp silmez.
    if (!session && expectedOperation && !authStorageMatches(expectedOperation)) {
      authBarrier(true);
      return false;
    }
    var active;
    var pointer;
    var currentBefore;
    try {
      active = String(localStorage.getItem("nexusCurrentUser") || "").trim();
      if (active === "guest") active = "";
      pointer = String(localStorage.getItem(OWNER_POINTER) || "");
      currentBefore = readSession();
    } catch (e) {
      authBarrier(true);
      return false;
    }
    var canonical = String((session && session.email) || active || "").trim().toLowerCase() || "guest";
    // Cleanup'ın sileceği her kaydın exact raw image'ini guard'dan önce capture et.
    var image = captureSessionWriteImage(active, pointer, canonical, session, currentBefore);
    // Herhangi bir marker/session mutation'dan ÖNCE duplicate-account ve read-error gate'i.
    if (!image || !writeSessionGuard(session, canonical, active, pointer, allowAccountSwitch) ||
      (!session && expectedOperation && (!authStorageMatches(expectedOperation) ||
        !sameOperationSession(currentBefore, expectedOperation.session)))) {
      authBarrier(true);
      return false;
    }
    var markerBefore = mfaMarkerFingerprint();
    var pendingBefore = mfaPendingMemory;
    authGeneration++; // gecikmiş refresh/OAuth response'ı eski session'ı geri yazamasın
    clearMfaAssurance();
    var canonicalKey = canonical + "_" + SESSION_KEY;
    var state = { conflict: false, failed: false, removed: {} };
    var adopted = false;
    var preserveFailure = false;
    var ok = true;
    try {
      if (session) {
        var adoptResult = adoptSpelling(canonical, session.userId, journal);
        if (adoptResult < 0) {
          // Rollback sonrasında common cleanup ve candidate marker yazısı çalışmaz.
          ok = false;
          state.failed = true;
          preserveFailure = true;
        } else {
          adopted = adoptResult > 0;
          // Case-only adopt target'ı kendi journal'ı ile oluşturdu; candidate write'ın
          // beklediği image bu başarılı migration sonrası exact raw değerdir.
          if (adopted) image[canonicalKey] = localStorage.getItem(canonicalKey);
          if (!writeStorageImage(canonicalKey, authStorage.seal("session", JSON.stringify(session)), image[canonicalKey], state, journal)) {
            ok = false;
          } else if (!writeStorageImage(OWNER_POINTER, canonical, image[OWNER_POINTER], state, journal)) {
            ok = false;
          }
        }
      } else {
        // Active user yoksa veya e-posta değişmişse yalnız canonical anahtarı silmek
        // pointer'ın gösterdiği gerçek oturumu orphan bırakırdı. İkisini de temizle.
        var pointed = String(localStorage.getItem(OWNER_POINTER) || "");
        var owners = ownerSpellings(canonical);
        if (owners.indexOf(canonical) === -1) owners.push(canonical);
        var knownPointer = owners.some(function (name) { return name.toLowerCase() === pointed.toLowerCase(); });
        if (pointed && !knownPointer) owners.push(pointed);
        var removalKeys = sessionKeysForOwners(owners);
        for (var r = 0; r < removalKeys.length; r++) {
          if (!removeSessionImageKey(removalKeys[r], image, state, false, journal)) break;
        }
        if (!state.conflict && !state.failed) {
          removeSessionImageKey(OWNER_POINTER, image, state, false, journal);
        }
      }
      // Aynı sahibin diğer yazımlarında kalmış oturum kayıtları temizlenir: yarım kalan
      // girişler ikinci bir hesap gibi davranmasın. Her silme öncesi current raw image
      // guard captures'ı ile karşılaştırılır; response-first replacement korunur.
      if (ok && !state.conflict && !state.failed) {
        var cleanupKeys = sessionKeysForOwners(ownerSpellings(canonical));
        for (var c = 0; c < cleanupKeys.length; c++) {
          if (cleanupKeys[c] === canonicalKey) continue;
          if (!removeSessionImageKey(cleanupKeys[c], image, state, adopted, journal)) break;
        }
      }
      if (ok && !state.conflict && !state.failed) {
        removeSessionImageKey(SESSION_KEY, image, state, false, journal); // en eski şema
      }
    } catch (e) {
      ok = false;
      state.failed = true; // çağıran success döndürmesin; storage hatası fail-closed
    }
    if (state.conflict || state.failed) ok = false;
    if (session && (state.conflict || adopted)) preserveFailure = true;
    if (preserveFailure) authPreserveSession = true;
    if (!ok) {
      if (session || state.conflict) {
        // Aday token'ın assurance'ını ve common cleanup'ı failure path'te uygulama.
        restoreMfaMarkerImage(markerBefore, pendingBefore);
        authBarrier(preserveFailure || state.conflict);
      } else {
        // Null write'ın ordinary storage hatasında eski signOut davranışı korunur:
        // marker temizliği atlanmaz. Comparison conflict yukarıdaki dala girer.
        noteAssurance(session);
      }
      return false;
    }
    noteAssurance(session);
    return true;
  }

  function sameOwner(a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  }

  function sameAccount(a, b) {
    if (!a || !b) return false;
    if (a.userId || b.userId) return !!(a.userId && b.userId && a.userId === b.userId);
    var aEmail = String(a.email || "").trim();
    var bEmail = String(b.email || "").trim();
    // Empty email is not identity proof; two identity-less tokens must never compare equal.
    return !!(aEmail && bEmail && sameOwner(aEmail, bEmail));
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
      var marker = authStorage.seal("assurance", session.accessToken);
      localStorage.setItem(ASSURANCE_KEY, marker);
      return localStorage.getItem(ASSURANCE_KEY) === marker ? marker : false;
    } catch (e) {
      return false;
    }
  }

  function hasMfaAssurance(session) {
    if (!session || !session.accessToken) return false;
    try { return authStorage.open("assurance", localStorage.getItem(ASSURANCE_KEY)) === session.accessToken; } catch (e) { return false; }
  }

  var MFA_DISCOVERY_KEY = "nexusMfaDiscovery";
  var MFA_DISCOVERY_OP_PREFIX = "nexusMfaDiscoveryOp_";
  var MFA_DISCOVERY_TTL_MS = 5 * 60 * 1000;
  var MFA_DISCOVERY_REQUEST_MS = 30 * 1000;
  var mfaDiscoveryCounter = 0;
  var mfaDiscoveryLastAt = 0;

  function sessionKeysForOwners(owners) {
    var keys = [];
    var canonicalOwners = [];
    (owners || []).forEach(function (owner) {
      var raw = String(owner || "").trim();
      var canonical = raw.toLowerCase();
      if (canonical && canonicalOwners.indexOf(canonical) === -1) canonicalOwners.push(canonical);
      // Absent expected keys de fingerprint'te kalsın; sonradan oluşan varyant yakalansın.
      [raw, canonical].forEach(function (name) {
        if (name) {
          var key = name + "_" + SESSION_KEY;
          if (keys.indexOf(key) === -1) keys.push(key);
        }
      });
    });
    var suffix = "_" + SESSION_KEY;
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (!key || key.length <= suffix.length || key.slice(-suffix.length) !== suffix) continue;
      var owner = key.slice(0, key.length - suffix.length).toLowerCase();
      if (canonicalOwners.indexOf(owner) !== -1 && keys.indexOf(key) === -1) keys.push(key);
    }
    return keys;
  }

  function authOperationKeys(operation) {
    return sessionKeysForOwners([operation.pointer, operation.owner]);
  }

  function authSessionFingerprint(operation) {
    try {
      var keys = authOperationKeys(operation);
      if (keys.indexOf(SESSION_KEY) === -1) keys.push(SESSION_KEY);
      keys.sort();
      return JSON.stringify(keys.map(function (key) { return [key, localStorage.getItem(key)]; }));
    } catch (e) {
      return null;
    }
  }

  function captureAuthOperation(current) {
    var operation = {
      owner: activeUser(),
      pointer: String(safeGet(OWNER_POINTER) || ""),
      session: current || null,
      exactSession: false,
      sessionFingerprint: null,
    };
    // readSession aktif owner/pointer uyuşmazlığında pointer kaydını bilinçli olarak
    // yok sayar. Ham parmak izi o "gizli" kaydı da kapsar; rotasyon gözden kaçamaz.
    operation.sessionFingerprint = authSessionFingerprint(operation);
    return operation;
  }

  function sameOperationSession(a, b) {
    if (!a || !b) return !a && !b;
    return sameAccount(a, b) && a.accessToken === b.accessToken && a.refreshToken === b.refreshToken;
  }

  function readOperationSessions(operation) {
    var keys;
    try { keys = authOperationKeys(operation); } catch (e) { return { ok: false, sessions: [] }; }
    var sessions = [];
    for (var i = 0; i < keys.length; i++) {
      var raw;
      try { raw = localStorage.getItem(keys[i]); } catch (e) { return { ok: false, sessions: [] }; }
      if (raw === null) continue;
      try {
        var parsed = JSON.parse(authStorage.open("session", raw));
        if (!parsed || !parsed.accessToken) return { ok: false, sessions: [] };
        sessions.push({ key: keys[i], session: parsed });
      } catch (e) {
        return { ok: false, sessions: [] };
      }
    }
    return { ok: true, sessions: sessions };
  }

  function operationSessionsMatch(operation, expected) {
    var result = readOperationSessions(operation);
    if (!result.ok) return false;
    if (!expected) return result.sessions.length === 0;
    if (!result.sessions.length) return false;
    var previous = operation.previousSession;
    var provenMigration = previous && expected && sameAccount(previous, expected);
    // Her kayıt ya yeni image'in aynısı ya da aynı account'in kanıtlanmış eski owner
    // image'i olmalı. İkisi de değilse post-write kontrolü de cross-account yazıyı reddeder.
    return result.sessions.every(function (entry) {
      var session = entry.session;
      if (sameOperationSession(expected, session)) return true;
      return provenMigration && sameOwner(session.email || "", operation.previousOwner) &&
        sameOperationSession(previous, session);
    });
  }

  function authStorageMatches(operation) {
    if (!operation) return false;
    var liveOwner;
    var livePointer;
    try {
      // Güvenlik kararı safeGet'in null'unu "kayıt yok" gibi yorumlayamaz.
      liveOwner = String(localStorage.getItem("nexusCurrentUser") || "").trim();
      if (liveOwner === "guest") liveOwner = "";
      livePointer = String(localStorage.getItem(OWNER_POINTER) || "");
    } catch (e) {
      return false;
    }
    if (!sameOwner(operation.owner, liveOwner) || !sameOwner(operation.pointer, livePointer)) return false;
    if (operation.exactSession) {
      return operationSessionsMatch(operation, operation.session);
    }
    return operation.sessionFingerprint !== null &&
      authSessionFingerprint(operation) === operation.sessionFingerprint &&
      sameOperationSession(operation.session, readSession());
  }

  function authAfterWriteOperation(operation, session, owner) {
    return {
      owner: owner === undefined ? operation.owner : owner,
      pointer: String((session && session.email) || operation.pointer || operation.owner || ""),
      session: session || null,
      exactSession: true,
      sessionFingerprint: null,
      previousSession: operation.session,
      previousOwner: operation.owner,
    };
  }

  function authAmbiguousOwner(operation) {
    var owner = String(operation && operation.owner || "").trim();
    var pointer = String(operation && operation.pointer || "").trim();
    return !!(owner && pointer && !sameOwner(owner, pointer));
  }

  function authPointerConflict(operation, candidate, allowAccountSwitch) {
    if (authOwnerAliasConflict(operation, candidate, allowAccountSwitch)) return true;
    if (legacySessionConflict(candidate, operation && operation.session)) return true;
    var ambiguous = authAmbiguousOwner(operation);
    // Canonically equal owner/pointer da case-variant duplicate barındırabilir; her
    // durumda owner+pointer kayıtlarının tamamını oku. Hata asla "kayıt yok" anlamına gelmez.
    var records = readOperationSessions(operation);
    if (!records.ok) return true;
    if (!candidate) return ambiguous;
    if (!records.sessions.length) {
      return ambiguous && !sameOwner(candidate.email || "", operation.pointer);
    }
    if (!allowAccountSwitch || sameOwner(candidate.email || "", operation.owner || "")) {
      // Refresh/TOTP/MFA ve aynı active owner'ın re-auth'i switch değildir: kaynak
      // prefix'teki her kayıt adayla aynı account olmalı; marker cleanup öncesi bu şart.
      return records.sessions.some(function (entry) { return !sameAccount(candidate, entry.session); });
    }
    // Kullanıcı açıkça farklı bir active owner'a geçiyorsa canonical account-switch kuralları;
    // fakat writeSession'ın overwrite edeceği canonical prefix'te farklı account olamaz.
    var candidateOwner = canonicalOwner(candidate.email || "");
    return records.sessions.some(function (entry) {
      var session = entry.session;
      var keyOwner = entry.key.slice(0, entry.key.length - SESSION_KEY.length - 1).toLowerCase();
      var recordOwner = canonicalOwner(session.email || "");
      var target = keyOwner === candidateOwner || !session.email || recordOwner === candidateOwner;
      return candidateOwner && target && !sameAccount(candidate, session);
    });
  }

  function authRevocationConflict(operation) {
    if (legacySessionConflict(null, operation && operation.session)) return true;
    var records = readOperationSessions(operation);
    if (!records.ok) return true;
    if (!operation.session) return records.sessions.length > 0;
    // Destructive delete bütün case-variant kayıtları ancak hepsi capture edilen image'in
    // aynısıysa yapar; alternate rotation/account kaydı varsa yalnızca local barrier kurar.
    return records.sessions.some(function (entry) {
      return !sameOperationSession(operation.session, entry.session);
    });
  }

  function markerKeys() {
    return [ASSURANCE_KEY, "nexusMfaPending", "nexusMfaEnrolled", "nexusSessionAal", MFA_DISCOVERY_KEY];
  }

  function mfaMarkerFingerprint() {
    var keys = markerKeys();
    try {
      return JSON.stringify(keys.map(function (key) { return localStorage.getItem(key); }));
    } catch (e) {
      return null;
    }
  }

  function mfaDiscoveryRegistryFingerprint() {
    try {
      var records = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.indexOf(MFA_DISCOVERY_OP_PREFIX) === 0) {
          records.push([key, localStorage.getItem(key)]);
        }
      }
      records.sort(function (a, b) { return a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0); });
      return JSON.stringify(records);
    } catch (e) {
      return null;
    }
  }

  function captureMfaOperation(current, discovery) {
    var operation = captureAuthOperation(current);
    operation.mfaMarkers = mfaMarkerFingerprint();
    operation.discovery = discovery || null;
    operation.discoveryRegistry = mfaDiscoveryRegistryFingerprint();
    return operation;
  }

  function mfaStorageMatches(operation) {
    return authStorageMatches(operation) && operation.mfaMarkers !== null &&
      mfaMarkerFingerprint() === operation.mfaMarkers &&
      operation.discoveryRegistry !== null &&
      mfaDiscoveryRegistryFingerprint() === operation.discoveryRegistry;
  }

  function advanceMfaOperation(operation, current, key, expectedValue) {
    // Yalnızca kendi senkron marker yazımızdan sonra çağrılır. Tam olarak bir anahtar
    // beklediğimiz değere dönüşmeli; nonce ve operation registry dâhil her şey aynı kalmalı.
    if (!authStorageMatches(operation) || operation.discoveryRegistry === null ||
      mfaDiscoveryRegistryFingerprint() !== operation.discoveryRegistry) return null;
    var before = JSON.parse(operation.mfaMarkers || "null");
    var after = JSON.parse(mfaMarkerFingerprint() || "null");
    var keys = markerKeys();
    if (!Array.isArray(before) || !Array.isArray(after) || before.length !== keys.length ||
      after.length !== keys.length || keys.indexOf(key) < 0) return null;
    for (var i = 0; i < keys.length; i++) {
      if (after[i] !== (keys[i] === key ? expectedValue : before[i])) return null;
    }
    return captureMfaOperation(current, operation.discovery);
  }

  function mfaDiscoveryNonce() {
    try {
      if (typeof window !== "undefined" && window.crypto && typeof window.crypto.getRandomValues === "function") {
        var values = new Uint32Array(4);
        window.crypto.getRandomValues(values);
        return values.join(":");
      }
    } catch (e) { /* aşağıdır yalnızca uniqueness fallback'i; OAuth state değildir */ }
    mfaDiscoveryCounter++;
    return String(Date.now()) + ":" + String(mfaDiscoveryCounter) + ":" + String(Math.random()).slice(2);
  }

  function mfaDiscoveryTime() {
    var now = Date.now();
    if (now <= mfaDiscoveryLastAt) now = mfaDiscoveryLastAt + 1;
    mfaDiscoveryLastAt = now;
    return now;
  }

  function pruneMfaDiscoveries() {
    var now = Date.now();
    var expired = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf(MFA_DISCOVERY_OP_PREFIX) !== 0) continue;
        var record = readDiscovery(key);
        if (!record || typeof record.started !== "number") continue;
        var at = record.completed || record.started;
        if (now - at > MFA_DISCOVERY_TTL_MS) expired.push(key);
      }
      expired.forEach(function (key) { localStorage.removeItem(key); });
      return true;
    } catch (e) {
      return false;
    }
  }

  function discoveryData(record) {
    return authStorage.seal("discovery", JSON.stringify({
      owner: record.owner, userId: record.userId, tokenHash: record.tokenHash,
      started: record.started, completed: record.completed,
    }));
  }

  function readDiscovery(key) {
    return JSON.parse(authStorage.open("discovery", localStorage.getItem(key)) || "null");
  }

  function writeMfaDiscovery(current) {
    var id = mfaDiscoveryNonce();
    var record = {
      id: id,
      key: MFA_DISCOVERY_OP_PREFIX + id,
      owner: canonicalOwner(current.email || activeUser()),
      userId: current.userId || "",
      tokenHash: hashOf(String(current.accessToken || "")),
      started: mfaDiscoveryTime(),
      completed: 0,
    };
    try {
      if (!pruneMfaDiscoveries()) return null;
      localStorage.setItem(record.key, discoveryData(record));
      localStorage.setItem(MFA_DISCOVERY_KEY, id);
      authGeneration++;
      return record;
    } catch (e) {
      try { localStorage.removeItem(record.key); } catch (ignored) {}
      return null;
    }
  }

  function mfaDiscoveryConflict(discovery) {
    if (!discovery) return true;
    var now = Date.now();
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf(MFA_DISCOVERY_OP_PREFIX) !== 0 || key === discovery.key) continue;
        var record = readDiscovery(key);
        if (!record || typeof record.started !== "number") return true;
        if (record.owner !== discovery.owner || record.userId !== discovery.userId ||
          record.tokenHash !== discovery.tokenHash) continue;
        if (record.completed) {
          if (now - record.completed > MFA_DISCOVERY_TTL_MS) continue;
          if (record.completed >= discovery.started) return true;
        } else {
          // Süresi dolmuş active kayıt bile fail-closed conflict sayılır; sessizce
          // yok sayılıp eski bir verified yanıtın bariyeri kaldırmasına izin verilmez.
          return true;
        }
      }
      return false;
    } catch (e) {
      return true;
    }
  }

  function completeMfaDiscovery(discovery) {
    if (!discovery) return;
    try {
      var record = JSON.parse(localStorage.getItem(discovery.key) || "null") || discovery;
      record.completed = mfaDiscoveryTime();
      localStorage.setItem(discovery.key, discoveryData(record));
    } catch (e) { /* tombstone yazılamadı; marker/nonce before-image yine fail-closed */ }
  }

  function listFactorsForDiscovery(current) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        reject(mfaError("mfa_required"));
      }, MFA_DISCOVERY_REQUEST_MS);
      listFactors(current).then(function (factors) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(factors);
      }, function (error) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(error);
      });
    });
  }

  function staleAuthOperation() {
    // Response-first cross-tab yazıda storage event henüz koşmamış olabilir.
    // Eski operation yalnızca bu runtime'ı geçersiz kılar; canlı shared state'e dokunmaz.
    authGeneration += 1;
    rtStop();
    mfaPendingMemory = true;
    return mfaError("mfa_required");
  }

  function failMfaOperation(operation, current) {
    // Aynı session identity'si hâlâ kanıtlanıyorsa paylaşılan bariyeri de fail-closed
    // tut. B/A2 veya belirsiz pointer durumunda hiçbir shared yazma yapma.
    if (operation && authStorageMatches(operation) && !authAmbiguousOwner(operation) &&
      !authPointerConflict(operation, current)) {
      clearMfaAssurance();
      setMfaPending(true);
    }
    return staleAuthOperation();
  }

  function revokeUnverifiedSession(operation) {
    // Adopt/rollback failure before-image'i zaten restore etti; revoke'ın ikinci bir
    // destructive cleanup yapması restore edilmiş meşru oturumu da silerdi.
    if (authPreserveSession) {
      authPreserveSession = false;
      staleAuthOperation();
      return false;
    }
    // owner ve pointer farklı hesapları gösterirken writeSession(null) ikisini birden
    // silebilir. Bu belirsiz durumda destructive cleanup asla yapılmaz.
    if (authAmbiguousOwner(operation) || authRevocationConflict(operation) || !authStorageMatches(operation)) {
      staleAuthOperation();
      return false;
    }
    // Pending yazılamıyorsa reload'da kanıt kalmaz; aynı AAL1 local oturumu bilerek kapat.
    if (!writeSession(null, false, null, operation)) {
      staleAuthOperation();
      return false;
    }
    if (sameOwner(operation.owner, activeUser())) {
      try { localStorage.removeItem("nexusCurrentUser"); } catch (e) { /* özel mod */ }
    }
    // Silme de hata verdiyse eski owner pointer bu runtime'da REST'e devam edemesin.
    // Yeni ve başarılı bir faktör sonucu setMfaPending(false) ile bu kilidi açar.
    mfaPendingMemory = true;
    return true;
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
    // Parola grant'ı re-auth için önceki session'ı semantic olarak kullanmasa da
    // before-image canlı oturumu capture etmeli; aksi hâlde meşru re-auth stale sayılır.
    var operation = captureAuthOperation(readSession());
    var previousOwner = canonicalOwner(previous && previous.email ? previous.email : "");
    var wasAssured = refresh && hasMfaAssurance(previous);
    return api("/auth/v1/token?grant_type=" + (refresh ? "refresh_token" : "password"), {
      method: "POST",
      body: JSON.stringify(refresh ? { refresh_token: idToken } : { email: idToken.email, password: idToken.password }),
    }).then(function (data) {
      if (generation !== authGeneration) throw mfaError("mfa_required");
      var session = sessionFrom(data, (idToken && idToken.email) || (previous && previous.email) || "");
      // Refresh token başka bir kullanıcıya ait bir oturum döndürürse yalnız before-image
      // hâlâ canlıysa revoke et; response-first yeni kullanıcıyı silme.
      if (refresh && previous && session.userId !== previous.userId) throw mfaStorageFailure(operation);
      if (!session.name && previous && previous.name) session.name = previous.name;
      if (!session.avatar && previous && previous.avatar) session.avatar = previous.avatar;
      if (authPointerConflict(operation, session, !refresh)) throw staleAuthOperation();
      if (!authStorageMatches(operation)) throw staleAuthOperation();
      var nextOwner = canonicalOwner(session.email || "");
      // E-posta migration'ında veri çatışmasını yeni session/marker yazmadan önce reddet.
      if (refresh && previousOwner && nextOwner && previousOwner !== nextOwner &&
        !ownerMigrationPreflight(previousOwner, nextOwner, session.userId)) {
        throw staleAuthOperation();
      }
      var grantJournal = { records: [] };
      var grantMarkerBefore = mfaMarkerFingerprint();
      var grantPendingBefore = mfaPendingMemory;
      if (!writeSession(session, !refresh, grantJournal)) {
        // Initial write hiç canlı image bırakmadıysa legacy revoke davranışı korunur.
        // Candidate yazıldıysa veya eski hesap varsa revoke yerine owned rollback + barrier.
        if (operation.session || authJournalHasLiveImage(grantJournal) || authJournalHasCompletedWrite(grantJournal)) {
          rollbackGrant(grantJournal, grantMarkerBefore, grantPendingBefore);
        }
        throw mfaStorageFailure(operation);
      }
      var committed = authAfterWriteOperation(operation, session);
      if (refresh && previousOwner && nextOwner && previousOwner !== nextOwner) {
        // Sunucu aynı user id için yeni doğrulanmış e-postayı bildirdi. Yeni session
        // yazıldıktan sonra eski öneki taşı ve active owner'ı değiştir; aksi hâlde
        // readSession eski token'ı görüp yeni assurance'ı yanlış oturuma uygular.
        try {
          if (!authStorageMatches(committed)) throw new Error("grant committed image conflict");
          var migrated = migrateOwner(previousOwner, nextOwner, session.userId, grantJournal);
          if (migrated < 0) throw new Error("grant migration conflict");
        } catch (e) {
          rollbackGrant(grantJournal, grantMarkerBefore, grantPendingBefore);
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

  function mfaStorageFailure(operation) {
    return revokeUnverifiedSession(operation) ? mfaError("mfa_storage") : mfaError("mfa_required");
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
      // GoTrue /user.phone is a profile value (including "" for Google users).
      // Only the grouped factor response uses phone as an array.
      var fields = ["factors", "all", "totp"];
      if (body.phone != null && typeof body.phone !== "string") fields.push("phone");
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
    var operation = captureAuthOperation(current);
    if (authPointerConflict(operation, current)) return Promise.reject(staleAuthOperation());
    if ((jwtClaims(current.accessToken).aal || "aal1") === "aal2") {
      if (!authStorageMatches(operation)) return Promise.reject(staleAuthOperation());
      if (!assureSession(current)) return Promise.reject(mfaStorageFailure(operation));
      if (!authStorageMatches(operation)) return Promise.reject(staleAuthOperation());
      if (!setMfaPending(false) || mfaBlocking()) return Promise.reject(mfaStorageFailure(operation));
      return Promise.resolve(false);
    }
    // Faktör durumu bilinmeden AAL1 oturum uygulamaya girmez. Sorgu hata verirse pending
    // bilerek kalır; başarılı ve tanınmış boş liste aşağıda temizler.
    if (!authStorageMatches(operation)) return Promise.reject(staleAuthOperation());
    if (!setMfaPending(true)) return Promise.reject(mfaStorageFailure(operation));
    clearMfaAssurance();
    if (!authStorageMatches(operation)) return Promise.reject(staleAuthOperation());
    var discovery = writeMfaDiscovery(current);
    if (!discovery) return Promise.reject(mfaStorageFailure(operation));
    generation = authGeneration;
    var mfaOperation = captureMfaOperation(current, discovery);
    function advanceMfa(key, expectedValue) {
      var next = advanceMfaOperation(mfaOperation, current, key, expectedValue);
      if (!next) throw failMfaOperation(mfaOperation, current);
      mfaOperation = next;
    }
    return listFactorsForDiscovery(current).then(function (factors) {
      // signOut/yeni giriş/cross-tab session olayı bu sorgu uçarken olduysa eski
      // faktör yanıtı yeni oturumun pending veya assurance durumunu değiştiremez.
      if (generation !== authGeneration) throw failMfaOperation(mfaOperation, current);
      // Session parmak izine ek olarak marker after-image'i de karşılaştır. Discovery
      // nonce'u değerleri aynı kalan daha yeni bir factor sonucunu bile geçersiz kılar.
      if (!mfaStorageMatches(mfaOperation)) throw failMfaOperation(mfaOperation, current);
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
        try { localStorage.setItem("nexusMfaEnrolled", "1"); } catch (e) { throw mfaStorageFailure(mfaOperation); }
        advanceMfa("nexusMfaEnrolled", "1");
        if (!setMfaPending(true)) throw mfaStorageFailure(mfaOperation);
        advanceMfa("nexusMfaPending", "1");
      } else {
        // Başka bir discovery aynı session için aktifse veya bu operation sırasında
        // tamamlandıysa boş yanıt barrier'ı kaldıramaz; server işleme sırası bilinemez.
        if (mfaDiscoveryConflict(discovery)) throw failMfaOperation(mfaOperation, current);
        try { localStorage.removeItem("nexusMfaEnrolled"); } catch (e) { throw mfaStorageFailure(mfaOperation); }
        advanceMfa("nexusMfaEnrolled", null);
        var marker = assureSession(current);
        if (!marker) throw mfaStorageFailure(mfaOperation);
        advanceMfa(ASSURANCE_KEY, marker);
        if (!setMfaPending(false)) throw mfaStorageFailure(mfaOperation);
        advanceMfa("nexusMfaPending", null);
        if (!mfaStorageMatches(mfaOperation)) throw failMfaOperation(mfaOperation, current);
        if (mfaBlocking()) throw mfaStorageFailure(mfaOperation);
      }
      return on;
    }, function (error) {
      // api'nin response-body generation kapısı da dahil her stale factor sonucu
      // aynı session için pending bariyerini korur; plain rejection fail-open olamaz.
      if (error && error.code === "mfa_required") throw failMfaOperation(mfaOperation, current);
      throw error;
    }).then(function (value) {
      completeMfaDiscovery(discovery);
      return value;
    }, function (error) {
      completeMfaDiscovery(discovery);
      throw error;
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
    var operation = captureAuthOperation(current);
    if (authPointerConflict(operation, current)) return Promise.reject(staleAuthOperation());
    var digits = String(code || "").replace(/\s/g, "");
    var pick = factorId ? Promise.resolve(factorId) : listFactors(current).then(function (factors) {
      var chosen = verifiedTotp(factors)[0] || factors.filter(function (factor) {
        return (factor.factor_type || factor.factorType) === "totp";
      })[0];
      if (!chosen) throw new Error("doğrulama ayarı yok");
      return chosen.id;
    });
    return pick.then(function (id) {
      if (generation !== authGeneration || !authStorageMatches(operation)) throw staleAuthOperation();
      return api("/auth/v1/factors/" + encodeURIComponent(id) + "/challenge", {
        method: "POST",
        headers: authHeader(current),
        body: "{}",
      }).then(function (challenge) {
        if (generation !== authGeneration || !authStorageMatches(operation)) throw staleAuthOperation();
        return api("/auth/v1/factors/" + encodeURIComponent(id) + "/verify", {
          method: "POST",
          headers: authHeader(current),
          body: JSON.stringify({ challenge_id: challenge.id, code: digits }),
        });
      });
    }).then(function (data) {
      if (generation !== authGeneration || !authStorageMatches(operation)) throw staleAuthOperation();
      if (!data || !data.access_token) throw new Error("kod doğrulanamadı");
      var previous = readSession() || current;
      var session = sessionFrom(data, (previous && previous.email) || "");
      if (previous.userId && session.userId !== previous.userId) throw mfaError("mfa_required");
      if (!session.name && previous && previous.name) session.name = previous.name;
      if (!session.avatar && previous && previous.avatar) session.avatar = previous.avatar;
      if (authPointerConflict(operation, session)) throw staleAuthOperation();
      if (!writeSession(session)) throw mfaStorageFailure(operation);
      var committed = authAfterWriteOperation(operation, session);
      if (!authStorageMatches(committed)) throw staleAuthOperation();
      if (!assureSession(session)) throw mfaStorageFailure(committed);
      try { localStorage.setItem("nexusMfaEnrolled", "1"); } catch (e) { throw mfaStorageFailure(committed); }
      if (!setMfaPending(false) || mfaBlocking()) throw mfaStorageFailure(committed);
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

  // Out-of-band recovery/invite token'ı parola yazmadan ÖNCE exact Bearer olarak
  // sunucuda doğrulanır; JWT sub yalnız dönen user.id ile cross-check edilir.
  function setPasswordWithRecoveryToken(accessToken, password) {
    var generation = authGeneration;
    var operation = captureAuthOperation(readSession());
    return oauthUserForToken(accessToken).then(function () {
      if (generation !== authGeneration || !authStorageMatches(operation)) throw staleAuthOperation();
      return setPasswordWithToken(accessToken, password);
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
          // stored read'i ile null write arasındaki response-first B state'ini de pin'le.
          var revocationOperation = captureAuthOperation(stored);
          var revoked = writeSession(null, false, null, revocationOperation);
          if (!revoked) mfaPendingMemory = true;
          // Refresh'i kaybeden bulut hesabı yerel moda düşmesin; guard reddiyse active user da silinmez.
          if (revoked && sameOwner(expectedOwner, activeUser()) && !clearActiveUser()) mfaPendingMemory = true;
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
    var operation = captureAuthOperation(current);
    // Push token ve local cleanup'tan önce de duplicate/read-error gate'i uygula.
    if (authRevocationConflict(operation) || !authStorageMatches(operation)) {
      return Promise.reject(staleAuthOperation());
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
    var sessionRemoved = writeSession(null, false, null, operation);
    if (!sessionRemoved) {
      mfaPendingMemory = true; // silme başarısızsa bu runtime fail-closed kalır
      // Response-first/comparison conflict ordinary storage failure'dan farklıdır:
      // korunan replacement varken çıkışı başarı gibi tamamlama.
      if (authWriteConflict) return Promise.reject(mfaError("mfa_required"));
    }
    // Bulut oturumu olan kimlik signOut sonrası yerel hesaba dönüşemesin. Oturumu hiç
    // olmayan yerel hesap ise mevcut offline davranışını ve verilerini korur.
    if (sessionRemoved && current && current.accessToken && sameOwner(owner, activeUser()) && !clearActiveUser()) {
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
  var MAX_VALUE = 600000;
  // Cihaz listesi ayrı tabloda; oturum/şifre/kurtarma bilgileri buluta HİÇ gitmez.
  var STATE_EXCLUDE = {
    nexusCloudSession: 1,
    nexusOAuthState: 1,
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

  function stateImageFingerprint(state) {
    if (!state) return null;
    return JSON.stringify(Object.keys(state).sort().map(function (key) { return [key, state[key]]; }));
  }

  function ambiguousStateKey(key) {
    return typeof key !== "string" || !key || key.indexOf("_") !== -1;
  }

  function stateQuarantineError(key) {
    var error = new Error("Belirsiz yerel durum anahtarı sahip göçü gerektiriyor: " + key);
    error.code = "state_quarantined";
    error.key = key;
    return error;
  }

  function snapshotState(user, strict) {
    var prefix = user + "_";
    var foldedPrefix = prefix.toLowerCase();
    var out = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var full = localStorage.key(i);
        if (!full || full.length < prefix.length || full.slice(0, prefix.length).toLowerCase() !== foldedPrefix) continue;
        var key = full.slice(prefix.length);
        var exactOwner = full.slice(0, prefix.length) === prefix;
        // Case-variant or `<email>_<key>` remainder with `_` can belong to another
        // owner. Strict sync aborts before meta/remote mutation; export skips it.
        if (!exactOwner || !key || key.indexOf("_") !== -1) {
          if (strict) return null;
          continue;
        }
        if (STATE_EXCLUDE[key]) continue;
        // Reverse parse: owner içindeki `_` da ikinci bir sahip adayı üretir.
        // Excluded session/device/push kayıtları bu generic-state karantinasına girmez.
        if (ownerKeyParseCount(full) !== 1) {
          if (strict === "sync") throw stateQuarantineError(key);
          if (strict) return null;
          continue;
        }
        if (key.length > 120) {
          if (strict) return null;
          continue;
        }
        var value = localStorage.getItem(full);
        if (value == null || value.length > MAX_VALUE) {
          if (strict) return null;
          continue;
        }
        out[key] = value;
      }
      return out;
    } catch (e) {
      if (e && e.code === "state_quarantined") throw e;
      return strict ? null : out;
    }
  }

  // Hesap e-postası değişip doğrulama bağlantısı onaylanınca, yerel depodaki
  // "<eski adres>_" önekli durum kayıtları "<yeni adres>_" önekine taşınır.
  // Yeni önek boş kalırsa senkron "kullanıcı her şeyi sildi" sanıp buluttaki
  // sahneleri/ayarları silerdi. Oturum belirteci sunucudan gelmiş ve yeni adresi
  // doğrulamıştır; başka hesabın öneki bu yüzden asla taşınmaz. Eski oturum kaydı
  // da düşer: okuma her seferinde eski belirteci bulup yeniden tazelemesin.
  // V1 "<owner>_<key>" fiziksel anahtarının kaç geçerli owner/remainder ayrımı var?
  // Birden fazlaysa aktif remainder underscore içermese bile sahip kanıtı yoktur.
  function ownerKeyParseCount(key) {
    var value = String(key || "");
    var count = 0;
    for (var i = 1; i < value.length - 1; i++) {
      if (value.charAt(i) === "_") count++;
    }
    return count;
  }

  function ambiguousPhysicalStateKey(owner, key) {
    if (typeof owner !== "string" || !owner || typeof key !== "string" || !key) return true;
    return ownerKeyParseCount(owner + "_" + key) !== 1;
  }

  // V2 hazirligi: bu saf yardimcilar henuz hicbir live okuma/yazma/claim yoluna bagli degil.
  // Atomik tum-writer cutover ve bagimsiz ownership attestation olmadan V1 quarantine korunur.
  var STATE_V2_PREFIX = "nexusStateV2:";
  var STATE_V2_JOURNAL_PREFIX = "nexusStateV2Journal:";

  function stateV2ReadLimits(limits) {
    var resolved = {
      maxLogicalKeyCodePoints: 120,
      maxValueCodePoints: 600000,
      maxUidCodePoints: null,
      maxPhysicalKeyLength: null,
      maxSourceKeyLength: null,
      maxJournalKeyLength: null,
    };
    if (typeof limits === "undefined") return resolved;
    if (!limits || typeof limits !== "object" || Array.isArray(limits)) return null;
    var names = Object.keys(limits);
    for (var i = 0; i < names.length; i++) {
      var name = names[i];
      if (!Object.prototype.hasOwnProperty.call(resolved, name)) return null;
      var value = limits[name];
      if (typeof value === "undefined") continue;
      if (typeof value !== "number" || !isFinite(value) || value < 0 || Math.floor(value) !== value) {
        return null;
      }
      resolved[name] = value;
    }
    resolved.maxLogicalKeyCodePoints = Math.min(120, resolved.maxLogicalKeyCodePoints);
    resolved.maxValueCodePoints = Math.min(600000, resolved.maxValueCodePoints);
    return resolved;
  }

  function stateV2EffectiveKeyLimit(resolved, journal) {
    var explicit = journal ? resolved.maxJournalKeyLength : resolved.maxPhysicalKeyLength;
    if (resolved.maxUidCodePoints === null) return explicit;
    var prefix = journal ? STATE_V2_JOURNAL_PREFIX : STATE_V2_PREFIX;
    var derived = prefix.length + 8 * resolved.maxUidCodePoints + 1 +
      8 * resolved.maxLogicalKeyCodePoints;
    return explicit === null ? derived : Math.min(explicit, derived);
  }

  function stateV2Utf8ByteLength(value) {
    if (typeof value !== "string") return null;
    var bytes = 0;
    for (var i = 0; i < value.length; i++) {
      var code = value.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xd800 && code <= 0xdbff) {
        if (i + 1 >= value.length) return null;
        var next = value.charCodeAt(++i);
        if (next < 0xdc00 || next > 0xdfff) return null;
        bytes += 4;
      } else if (code >= 0xdc00 && code <= 0xdfff) return null;
      else bytes += 3;
    }
    return bytes;
  }

  function stateV2CodePointLength(value, max) {
    if (typeof value !== "string") return null;
    var length = 0;
    for (var i = 0; i < value.length; i++) {
      var code = value.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        if (i + 1 >= value.length) return null;
        var next = value.charCodeAt(++i);
        if (next < 0xdc00 || next > 0xdfff) return null;
      } else if (code >= 0xdc00 && code <= 0xdfff) return null;
      length++;
      if (typeof max === "number" && length > max) return null;
    }
    return length;
  }

  function validStateV2Unicode(value) {
    return stateV2CodePointLength(value) !== null;
  }

  function stateV2ValueError(value, allowNull, max) {
    if (value === null && allowNull) return null;
    if (typeof value !== "string" || !validStateV2Unicode(value)) return "invalid_operation";
    var limit = typeof max === "number" ? max : 600000;
    return stateV2CodePointLength(value, limit) === null ? "value_too_large" : null;
  }

  function stateV2HexEncode(value) {
    if (typeof value !== "string" || !value || !validStateV2Unicode(value) ||
      typeof TextEncoder === "undefined") return null;
    try {
      var bytes = new TextEncoder().encode(value);
      var out = "";
      for (var i = 0; i < bytes.length; i++) out += ("0" + bytes[i].toString(16)).slice(-2);
      return out;
    } catch (e) {
      return null;
    }
  }

  function stateV2HexDecode(hex) {
    if (typeof hex !== "string" || !hex || hex.length % 2 !== 0 || !/^[0-9a-f]+$/.test(hex) ||
      typeof TextDecoder === "undefined") return null;
    try {
      var bytes = new Uint8Array(hex.length / 2);
      for (var i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
      var value = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return value && stateV2HexEncode(value) === hex ? value : null;
    } catch (e) {
      return null;
    }
  }

  function validStateV2LogicalKey(key, max) {
    var length = stateV2CodePointLength(key, typeof max === "number" ? max : 120);
    return length !== null && length > 0;
  }

  function stateV2KeyResult(uid, key, limits) {
    var resolved = stateV2ReadLimits(limits);
    if (!resolved) return { ok: false, code: "invalid_limits" };
    if (typeof uid !== "string" || typeof key !== "string") {
      return { ok: false, code: "invalid_operation" };
    }
    var uidLimit = resolved.maxUidCodePoints === null ? undefined : resolved.maxUidCodePoints;
    var uidLength = stateV2CodePointLength(uid, uidLimit);
    if (uidLength === null) {
      return { ok: false, code: validStateV2Unicode(uid) ? "key_too_large" : "invalid_operation" };
    }
    if (uidLength === 0) return { ok: false, code: "invalid_operation" };
    var keyLength = stateV2CodePointLength(key, resolved.maxLogicalKeyCodePoints);
    if (keyLength === null) {
      return { ok: false, code: validStateV2Unicode(key) ? "key_too_large" : "invalid_operation" };
    }
    if (keyLength === 0) return { ok: false, code: "invalid_operation" };
    var uidBytes = stateV2Utf8ByteLength(uid);
    var keyBytes = stateV2Utf8ByteLength(key);
    if (uidBytes === null || keyBytes === null) return { ok: false, code: "invalid_operation" };
    var fullLength = STATE_V2_PREFIX.length + 2 * uidBytes + 1 + 2 * keyBytes;
    var fullLimit = stateV2EffectiveKeyLimit(resolved, false);
    if (fullLimit !== null && fullLength > fullLimit) return { ok: false, code: "key_too_large" };
    var encodedUid = stateV2HexEncode(uid);
    var encodedKey = stateV2HexEncode(key);
    if (!encodedUid || !encodedKey) return { ok: false, code: "invalid_operation" };
    return { ok: true, key: STATE_V2_PREFIX + encodedUid + ":" + encodedKey };
  }

  function stateV2Key(uid, key, limits) {
    var result = stateV2KeyResult(uid, key, limits);
    return result.ok ? result.key : null;
  }

  function parseStateV2Key(full, limits) {
    var resolved = stateV2ReadLimits(limits);
    if (!resolved || typeof full !== "string" || full.indexOf(STATE_V2_PREFIX) !== 0) return null;
    var fullLimit = stateV2EffectiveKeyLimit(resolved, false);
    if (fullLimit !== null && full.length > fullLimit) return null;
    var parts = full.slice(STATE_V2_PREFIX.length).split(":");
    if (parts.length !== 2) return null;
    var uid = stateV2HexDecode(parts[0]);
    var key = stateV2HexDecode(parts[1]);
    if (!uid || !validStateV2LogicalKey(key, resolved.maxLogicalKeyCodePoints) ||
      stateV2Key(uid, key, limits) !== full) return null;
    return { uid: uid, key: key };
  }

  function stateV1KeyCandidates(full) {
    var out = [];
    if (typeof full !== "string") return out;
    for (var i = 1; i < full.length - 1; i++) {
      if (full.charAt(i) === "_") out.push({ owner: full.slice(0, i), key: full.slice(i + 1) });
    }
    return out;
  }

  function planStateV2Copy(uid, key, sourceKey, value, targetBefore, limits) {
    var resolved = stateV2ReadLimits(limits);
    if (!resolved) return { ok: false, code: "invalid_limits" };
    if (typeof sourceKey !== "string" || !sourceKey || typeof value !== "string" ||
      (targetBefore !== null && typeof targetBefore !== "string")) {
      return { ok: false, code: "invalid_operation" };
    }
    if (resolved.maxSourceKeyLength !== null && sourceKey.length > resolved.maxSourceKeyLength) {
      return { ok: false, code: "key_too_large" };
    }
    var valueError = stateV2ValueError(value, false, resolved.maxValueCodePoints) ||
      stateV2ValueError(targetBefore, true, resolved.maxValueCodePoints);
    if (valueError) return { ok: false, code: valueError };
    var target = stateV2KeyResult(uid, key, limits);
    if (!target.ok) return { ok: false, code: target.code };
    var targetKey = target.key;
    if (sourceKey === targetKey) return { ok: false, code: "invalid_operation" };
    if (targetBefore !== null && targetBefore !== value) return { ok: false, code: "target_conflict" };
    var journalLength = STATE_V2_JOURNAL_PREFIX.length + targetKey.length - STATE_V2_PREFIX.length;
    var journalLimit = stateV2EffectiveKeyLimit(resolved, true);
    if (journalLimit !== null && journalLength > journalLimit) {
      return { ok: false, code: "key_too_large" };
    }
    var operation = {
      uid: uid,
      key: key,
      sourceKey: sourceKey,
      targetKey: targetKey,
      sourceBefore: value,
      targetBefore: targetBefore,
      journalKey: STATE_V2_JOURNAL_PREFIX + targetKey.slice(STATE_V2_PREFIX.length),
    };
    operation.journalValue = JSON.stringify({
      v: 2,
      uid: uid,
      key: key,
      sourceKey: sourceKey,
      targetKey: targetKey,
      sourceBefore: value,
      targetBefore: targetBefore,
    });
    return { ok: true, code: "planned", operation: operation };
  }

  function stateV2OperationError(operation, limits) {
    if (!operation || typeof operation.sourceBefore !== "string") return "invalid_operation";
    var planned = planStateV2Copy(
      operation.uid,
      operation.key,
      operation.sourceKey,
      operation.sourceBefore,
      operation.targetBefore,
      limits
    );
    if (!planned.ok) return planned.code;
    var expected = planned.operation;
    return operation.targetKey === expected.targetKey && operation.journalKey === expected.journalKey &&
      operation.journalValue === expected.journalValue ? null : "invalid_operation";
  }

  function stateV2ImageMatches(image, key, value) {
    return !!image && image.key === key && image.value === value;
  }

  function verifyStateV2Copy(operation, sourceImage, targetImage, limits) {
    var operationError = stateV2OperationError(operation, limits);
    if (operationError) return { ok: false, code: operationError };
    if (!stateV2ImageMatches(sourceImage, operation.sourceKey, operation.sourceBefore)) {
      return { ok: false, code: "source_conflict" };
    }
    if (!stateV2ImageMatches(targetImage, operation.targetKey, operation.sourceBefore)) {
      return { ok: false, code: "readback_mismatch" };
    }
    return {
      ok: true,
      code: "readback_ok",
      targetKey: operation.targetKey,
      sourceBefore: operation.sourceBefore,
      journalValue: operation.journalValue,
    };
  }

  function verifyStateV2Tombstone(operation, copyProof, sourceImage, targetImage, journalImage, limits) {
    var operationError = stateV2OperationError(operation, limits);
    if (operationError) return { ok: false, code: operationError };
    if (!copyProof || copyProof.ok !== true || copyProof.code !== "readback_ok" ||
      copyProof.targetKey !== operation.targetKey || copyProof.sourceBefore !== operation.sourceBefore ||
      copyProof.journalValue !== operation.journalValue) return { ok: false, code: "copy_unproven" };
    if (!stateV2ImageMatches(sourceImage, operation.sourceKey, null)) {
      return { ok: false, code: "source_conflict" };
    }
    if (!stateV2ImageMatches(targetImage, operation.targetKey, operation.sourceBefore)) {
      return { ok: false, code: "target_conflict" };
    }
    if (!stateV2ImageMatches(journalImage, operation.journalKey, operation.journalValue)) {
      return { ok: false, code: "journal_mismatch" };
    }
    return { ok: true, code: "tombstoned" };
  }

  function validStateV2ProjectionImage(image) {
    return !!image && typeof image === "object" && !Array.isArray(image) &&
      typeof image.key === "string" && (image.value === null || typeof image.value === "string");
  }

  async function projectStateV2CommittedReceipt(input, digest, limits) {
    if (!input || typeof input !== "object" || Array.isArray(input) ||
      !validStateV2ProjectionImage(input.sourceImage) ||
      !validStateV2ProjectionImage(input.targetImage) ||
      !validStateV2ProjectionImage(input.journalImage)) {
      return { ok: false, code: "invalid_input" };
    }
    if (!stateV2ReadLimits(limits)) return { ok: false, code: "invalid_limits" };
    var verified = verifyStateV2Tombstone(
      input.operation,
      input.copyProof,
      input.sourceImage,
      input.targetImage,
      input.journalImage,
      limits
    );
    if (!verified || verified.ok !== true || verified.code !== "tombstoned") {
      return { ok: false, code: verified && verified.code ? verified.code : "invalid_operation" };
    }
    var canonical = JSON.stringify([
      "nexusStateV2ProjectionProbe.v1",
      input.operation.journalKey,
      input.operation.journalValue,
      [input.sourceImage.key, input.sourceImage.value],
      [input.targetImage.key, input.targetImage.value],
      [input.journalImage.key, input.journalImage.value],
    ]);
    var operationHash;
    try {
      operationHash = await digest(canonical);
    } catch (e) {
      return { ok: false, code: "invalid_digest" };
    }
    if (typeof operationHash !== "string" || !/^[0-9a-f]{64}$/.test(operationHash)) {
      return { ok: false, code: "invalid_digest" };
    }
    return {
      ok: true,
      code: "projection_ready",
      receipt: { format: "nexusStateV2ProjectionProbe.v1", operationHash: operationHash },
    };
  }

  function parseStateV2ClientVersion(value) {
    if (typeof value !== "string") return null;
    var match = /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/.exec(value);
    if (!match) return null;
    var parts = [Number(match[1]), Number(match[2]), Number(match[3])];
    for (var i = 0; i < parts.length; i++) {
      if (!Number.isSafeInteger(parts[i])) return null;
    }
    return parts;
  }

  function evaluateStateV2ClientGate(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return { ok: false, code: "invalid_policy" };
    }
    var policy = input.policy;
    if (!policy || typeof policy !== "object" || Array.isArray(policy)) {
      return { ok: false, code: "invalid_policy" };
    }
    var minimum = parseStateV2ClientVersion(policy.minimumVersion);
    var required = policy.requiredCapabilities;
    if (!minimum || !Array.isArray(required) || required.length === 0) {
      return { ok: false, code: "invalid_policy" };
    }
    var seen = Object.create(null);
    for (var i = 0; i < required.length; i++) {
      var name = required[i];
      if (typeof name !== "string" || !name || name.trim() !== name ||
        Object.prototype.hasOwnProperty.call(seen, name)) {
        return { ok: false, code: "invalid_policy" };
      }
      seen[name] = true;
    }
    var capabilities = input.capabilities;
    if (!capabilities || typeof capabilities !== "object" || Array.isArray(capabilities)) {
      return { ok: false, code: "invalid_policy" };
    }
    var client = parseStateV2ClientVersion(input.clientVersion);
    if (!client) return { ok: false, code: "invalid_client_version" };
    for (var part = 0; part < 3; part++) {
      if (client[part] < minimum[part]) return { ok: false, code: "version_too_old" };
      if (client[part] > minimum[part]) break;
    }
    var missing = [];
    for (var r = 0; r < required.length; r++) {
      var capability = required[r];
      if (!Object.prototype.hasOwnProperty.call(capabilities, capability) ||
        capabilities[capability] !== true) missing.push(capability);
    }
    if (missing.length) return { ok: false, code: "capability_required", missing: missing };
    return { ok: true, code: "eligible_only" };
  }

  function evaluateStateV2ClaimEvidence(evidence) {
    if (!evidence || evidence.freshReauth !== true) return { ok: false, code: "reauth_required" };
    var before = evidence.before;
    var current = evidence.current;
    if (!before || !current || typeof before.physicalKey !== "string" || !before.physicalKey ||
      typeof before.value !== "string" || current.physicalKey !== before.physicalKey ||
      current.value !== before.value) return { ok: false, code: "before_image_changed" };
    if (typeof evidence.claimantUid !== "string" || !evidence.claimantUid ||
      typeof evidence.logicalKey !== "string" || !evidence.logicalKey) {
      return { ok: false, code: "invalid_evidence" };
    }
    var valid = false;
    var conflict = false;
    var attestations = Array.isArray(evidence.attestations) ? evidence.attestations : [];
    for (var i = 0; i < attestations.length; i++) {
      var item = attestations[i];
      if (!item || item.independentlyValidated !== true || item.issuedBeforeClaim !== true ||
        item.physicalKey !== before.physicalKey) continue;
      if (item.uid === evidence.claimantUid && item.logicalKey === evidence.logicalKey &&
        item.value === before.value) valid = true;
      else conflict = true;
    }
    if (conflict) return { ok: false, code: "claim_conflict" };
    return valid ? { ok: true, code: "evidence_sufficient" } : { ok: false, code: "evidence_required" };
  }

  function ownerKeyRemainder(key, owner) {
    var prefix = String(owner || "") + "_";
    if (!owner || key.length < prefix.length) return null;
    if (key.slice(0, prefix.length).toLowerCase() !== prefix.toLowerCase()) return null;
    return key.slice(prefix.length);
  }

  function ownerMigrationGroup(groups, remainder, create) {
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].remainder === remainder) return groups[i];
    }
    if (!create) return null;
    var group = { remainder: remainder, records: [] };
    groups.push(group);
    return group;
  }

  // Migration planı hiçbir yazma yapmaz. Böylece grant yeni session yazmadan önce de
  // aynı proof/değer kontrollerini çalıştırabilir; migrateOwner planı yeniden doğrular.
  function buildOwnerMigrationPlan(oldOwner, newOwner, userId, allowMissingTargetSession) {
    oldOwner = String(oldOwner || "").trim();
    newOwner = String(newOwner || "").trim();
    var empty = { noop: true, records: [], sessionRecords: [], newSessionValue: null };
    if (!oldOwner || !newOwner) return empty;
    if (ownerAliasConflict(userId, [oldOwner, newOwner])) return null;
    // Case-only alias/active spelling, adoptSpelling dışında başarılı noop sayılmaz;
    // aksi hâlde kaynak anahtarlar atlanıp alias overwrite/remote DELETE oluşabilir.
    if (oldOwner.toLowerCase() === newOwner.toLowerCase()) return oldOwner === newOwner ? empty : null;
    var sourceGroups = [];
    var targetGroups = [];
    var plan = { noop: false, records: [], sessionRecords: [], newSessionValue: null };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key) continue;
        var sourceRemainder = ownerKeyRemainder(key, oldOwner);
        if (sourceRemainder !== null) {
          // `<email>_<key>` şemasında kalan `_` daha uzun bir owner address olabilir.
          if (ownerKeyParseCount(key) !== 1 || !sourceRemainder || sourceRemainder.indexOf("_") !== -1) return null;
          ownerMigrationGroup(sourceGroups, sourceRemainder, true).records.push({ key: key, value: null });
        }
        var targetRemainder = ownerKeyRemainder(key, newOwner);
        if (targetRemainder !== null) {
          if (ownerKeyParseCount(key) !== 1 || !targetRemainder || targetRemainder.indexOf("_") !== -1) return null;
          ownerMigrationGroup(targetGroups, targetRemainder, true).records.push({ key: key, value: null });
        }
      }
      // Bütün source/target değerlerini commit'ten önce strict oku. safeGet burada
      // read error'ı absent gibi gösterip mevcut veriyi ezebilir.
      var groups = [sourceGroups, targetGroups];
      for (var g = 0; g < groups.length; g++) {
        for (var j = 0; j < groups[g].length; j++) {
          var records = groups[g][j].records;
          for (var r = 0; r < records.length; r++) {
            records[r].value = localStorage.getItem(records[r].key);
            if (records[r].value === null) return null;
          }
        }
      }
    } catch (e) {
      return null;
    }
    // Target yalnızca tek ve tam canonical yazımda olabilir. Aksi hâlde snapshot
    // başka bir case-variant'ı görüp remote DELETE üretebilir.
    for (var t = 0; t < targetGroups.length; t++) {
      var targetGroup = targetGroups[t];
      if (targetGroup.records.length !== 1) return null;
      if (targetGroup.records[0].key !== newOwner + "_" + targetGroup.remainder) return null;
      if (targetGroup.remainder === SESSION_KEY) plan.newSessionValue = targetGroup.records[0].value;
    }
    for (var s = 0; s < sourceGroups.length; s++) {
      var sourceGroup = sourceGroups[s];
      // Aynı remainder'ın birden fazla case-variant'ı belirsizdir; birini seçip
      // diğerini sessizce silmek yerine fail-closed kal.
      if (sourceGroup.records.length !== 1) return null;
      var sourceRecord = sourceGroup.records[0];
      var targetMatch = ownerMigrationGroup(targetGroups, sourceGroup.remainder, false);
      if (sourceGroup.remainder === SESSION_KEY) {
        // Eski token'ı yeni token'ın üzerine yazma. Target session yoksa veri taşıma
        // da başlamasın; aksi hâlde active owner değişir ve session/data stranding oluşur.
        if (plan.newSessionValue !== null) plan.sessionRecords.push(sourceRecord);
        else if (!allowMissingTargetSession) return null;
        continue;
      }
      if (targetMatch) {
        // Farklı değerleri asla source silerek "çözme"; aynı değer duplicate temizliğidir.
        if (sourceRecord.value !== targetMatch.records[0].value) return null;
        plan.records.push({
          sourceKey: sourceRecord.key,
          targetKey: null,
          sourceValue: sourceRecord.value,
          targetValue: targetMatch.records[0].value,
        });
      } else {
        var targetKey = newOwner + "_" + sourceGroup.remainder;
        var targetValue;
        try { targetValue = localStorage.getItem(targetKey); } catch (e) { return null; }
        if (targetValue !== null) return null;
        plan.records.push({
          sourceKey: sourceRecord.key,
          targetKey: targetKey,
          sourceValue: sourceRecord.value,
          targetValue: null,
        });
      }
    }
    return plan;
  }

  function ownerMigrationPreflight(oldOwner, newOwner, userId) {
    // Grant hemen ardından target session'ı yazacak; gerçek migrateOwner yeniden
    // planlayıp target session yoksa reddeder. Bu istisna yalnızca preflight içindir.
    return buildOwnerMigrationPlan(oldOwner, newOwner, userId, true) !== null;
  }

  function commitOwnerMigration(records, sessionRecords, finalKey, finalValue, authJournal) {
    var journal = [];
    var moved = 0;
    function ownAuthWrite(key, before, after) {
      return journalAuthWrite(authJournal, key, before, after);
    }
    try {
      if (finalKey) {
        journal.push({
          finalKey: finalKey,
          finalOldValue: localStorage.getItem(finalKey),
          finalWritten: false,
          finalValue: finalValue,
          finalAuthRecord: null,
        });
      }
      // Plan ile commit arasındaki response-first yazıları successful path'te de reddet.
      for (var p = 0; p < records.length; p++) {
        if (localStorage.getItem(records[p].sourceKey) !== records[p].sourceValue ||
          (records[p].targetKey !== null && localStorage.getItem(records[p].targetKey) !== records[p].targetValue)) {
          throw new Error("migration image conflict");
        }
      }
      for (var ps = 0; ps < sessionRecords.length; ps++) {
        if (localStorage.getItem(sessionRecords[ps].key) !== sessionRecords[ps].value) {
          throw new Error("migration session image conflict");
        }
      }
      for (var i = 0; i < records.length; i++) {
        var record = records[i];
        var entry = {
          sourceKey: record.sourceKey,
          sourceValue: record.sourceValue,
          targetKey: record.targetKey,
          targetValue: record.targetValue,
          targetWritten: false,
          sourceRemoved: false,
          targetAuthRecord: null,
          sourceAuthRecord: null,
        };
        journal.push(entry);
        // Her yazma/silme öncesi plan image'ini yeniden kanıtla; başarılı commit de
        // response-first target/source değerini ezemesin.
        if (localStorage.getItem(record.sourceKey) !== record.sourceValue ||
          (record.targetKey !== null && localStorage.getItem(record.targetKey) !== record.targetValue)) {
          throw new Error("migration image conflict");
        }
        if (record.targetKey !== null && record.targetValue === null) {
          // Flag'i yazmadan önce kur: hata sonrası yazım belirsizse de rollback denesin.
          entry.targetWritten = true;
          entry.targetAuthRecord = ownAuthWrite(record.targetKey, record.targetValue, record.sourceValue);
          localStorage.setItem(record.targetKey, record.sourceValue);
          if (localStorage.getItem(record.targetKey) !== record.sourceValue) {
            throw new Error("migration target response conflict");
          }
          moved++;
        }
        if (localStorage.getItem(record.sourceKey) !== record.sourceValue ||
          (record.targetKey !== null && localStorage.getItem(record.targetKey) !==
            (entry.targetWritten ? record.sourceValue : record.targetValue))) {
          throw new Error("migration source image conflict");
        }
        entry.sourceRemoved = true;
        entry.sourceAuthRecord = ownAuthWrite(record.sourceKey, record.sourceValue, null);
        localStorage.removeItem(record.sourceKey);
        if (localStorage.getItem(record.sourceKey) !== null) {
          throw new Error("migration source response conflict");
        }
      }
      for (var j = 0; j < sessionRecords.length; j++) {
        var sessionRecord = sessionRecords[j];
        var sessionEntry = {
          sourceKey: sessionRecord.key,
          sourceValue: sessionRecord.value,
          targetKey: null,
          targetValue: null,
          targetWritten: false,
          sourceRemoved: true,
          sourceAuthRecord: null,
        };
        journal.push(sessionEntry);
        if (localStorage.getItem(sessionRecord.key) !== sessionRecord.value) {
          throw new Error("migration session image conflict");
        }
        sessionEntry.sourceAuthRecord = ownAuthWrite(sessionRecord.key, sessionRecord.value, null);
        localStorage.removeItem(sessionRecord.key);
        if (localStorage.getItem(sessionRecord.key) !== null) {
          throw new Error("migration session response conflict");
        }
      }
      if (finalKey && journal[0].finalOldValue !== finalValue) {
        if (localStorage.getItem(finalKey) !== journal[0].finalOldValue) {
          throw new Error("migration final image conflict");
        }
        journal[0].finalWritten = true;
        journal[0].finalAuthRecord = ownAuthWrite(finalKey, journal[0].finalOldValue, finalValue);
        localStorage.setItem(finalKey, finalValue);
        if (localStorage.getItem(finalKey) !== finalValue) {
          throw new Error("migration final response conflict");
        }
      }
      return moved;
    } catch (e) {
      // Her auth kaydı kendi iç rollback adımı başarılıysa veya response-first conflict
      // korunuyorsa handled olur. Restore yazısı throw ederse handled kurulmaz; outer pass
      // transient hatayı bir kez retry edebilir, başarılı restore sonrası yeni delete'i ezemez.
      var conflict = false;
      for (var k = journal.length - 1; k >= 0; k--) {
        var item = journal[k];
        try {
          if (item.finalKey) {
            if (item.finalWritten) {
              var finalCurrent = localStorage.getItem(item.finalKey);
              if (finalCurrent === item.finalValue) {
                if (item.finalOldValue === null) localStorage.removeItem(item.finalKey);
                else if (finalCurrent !== item.finalOldValue) localStorage.setItem(item.finalKey, item.finalOldValue);
              } else if (finalCurrent !== item.finalOldValue) {
                conflict = true;
              }
              // before image zaten current ise de outer'ın daha sonraki yeni delete'i
              // geri almasını engellemek için bu kayıt iç pass'te kapatılır.
              if (item.finalAuthRecord) item.finalAuthRecord.handled = true;
            }
            continue;
          }
          if (item.sourceRemoved) {
            var sourceCurrent = localStorage.getItem(item.sourceKey);
            if (sourceCurrent === null) {
              localStorage.setItem(item.sourceKey, item.sourceValue);
            } else if (sourceCurrent !== item.sourceValue) {
              conflict = true;
            }
            if (item.sourceAuthRecord) item.sourceAuthRecord.handled = true;
          }
          if (item.targetWritten) {
            var targetCurrent = localStorage.getItem(item.targetKey);
            if (targetCurrent === item.sourceValue) {
              if (item.targetValue === null) localStorage.removeItem(item.targetKey);
              else if (targetCurrent !== item.targetValue) localStorage.setItem(item.targetKey, item.targetValue);
            } else if (targetCurrent !== item.targetValue) {
              conflict = true;
            }
            if (item.targetAuthRecord) item.targetAuthRecord.handled = true;
          }
        } catch (ignored) {
          // Hata alan kaydın handled ataması yapılmadı; outer retry hâlâ mümkün.
          conflict = true;
        }
      }
      // Rollback yazımı da başarısız olabilir; atomic localStorage vaadi yok. Her
      // durumda shared bariyer kurulur, çağıran asla başarı raporlamaz.
      authBarrier(true);
      return -1;
    }
  }

  function migrateOwner(oldOwner, newOwner, userId, journal) {
    var plan = buildOwnerMigrationPlan(oldOwner, newOwner, userId);
    if (!plan) return -1;
    if (plan.noop) return 0;
    // Active-owner write de aynı journal'ın parçası; ayrı bir final write stranding
    // ve fresh-runtime false-success üretmesin.
    return commitOwnerMigration(plan.records, plan.sessionRecords, "nexusCurrentUser", newOwner, journal);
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
      try { alias = String(localStorage.getItem(OWNER_ALIAS_PREFIX + current.userId) || ""); } catch (e) {
        throw mfaError("mfa_required");
      }
      // Taşımadan önce kaynak ve hedefteki bütün alias'ları strict oku. Session kaydı
      // olmayan başka hesabın verisi bu kontrol olmadan yeni öneke karışabilirdi.
      if (ownerAliasConflict(current.userId, [activeCanonical, fresh, alias])) {
        throw mfaError("mfa_required");
      }
      var ownerChanged = false;
      if (fresh && fresh !== activeCanonical) {
        if (migrateOwner(activeCanonical, fresh, current.userId) < 0) throw mfaError("mfa_required");
        ownerChanged = true;
      } else if (fresh && alias && alias !== fresh) {
        if (migrateOwner(alias, fresh, current.userId) < 0) throw mfaError("mfa_required");
        ownerChanged = true;
      }
      // Migration olmayan raw/canonical ayrılığı snapshot'ı yanlış prefix'e götürür;
      // remote DELETE üretmek yerine hiçbir yazma/REST olmadan fail-closed kal.
      if (!ownerChanged && fresh && user !== fresh) throw mfaError("mfa_required");
      if (ownerChanged) {
        // migrateOwner active-owner write'i aynı journal içinde tamamladı; ayrı bir
        // final write burada stranding/false-success penceresi açmasın.
        user = fresh;
      }
      // Owner migration'dan sonra kontrol et: doğrulanmış e-posta değişiminde active
      // owner ve session pointer artık aynı kayıtı gösterir; eski token ile karşılaştırma yapma.
      if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
      var headers = { Authorization: "Bearer " + current.accessToken };
      return api("/rest/v1/nexus_user_state?select=key,value,updated_at&user_id=eq." + encodeURIComponent(current.userId) + "&limit=5000", { headers: headers }).then(function (rows) {
        if (!sessionContinuationValid(initialSession) || mfaBlocking()) throw mfaError("mfa_required");
        var local = snapshotState(user, "sync");
        if (!local) {
          authBarrier(true);
          throw mfaError("mfa_required");
        }
        var prefix = user + "_";
        var mutationFingerprint = stateImageFingerprint(local);
        function assertMutationImage() {
          var latest = snapshotState(user, "sync");
          if (!latest || stateImageFingerprint(latest) !== mutationFingerprint) {
            authBarrier(true);
            throw mfaError("mfa_required");
          }
        }
        function writeLocalImage(key, value) {
          if (ambiguousPhysicalStateKey(user, key)) { authBarrier(true); throw mfaError("mfa_required"); }
          assertMutationImage();
          localStorage.setItem(prefix + key, value);
          var latest = snapshotState(user, "sync");
          if (!latest || latest[key] !== value) {
            authBarrier(true);
            throw mfaError("mfa_required");
          }
          mutationFingerprint = stateImageFingerprint(latest);
        }
        function removeLocalImage(key) {
          if (ambiguousPhysicalStateKey(user, key)) { authBarrier(true); throw mfaError("mfa_required"); }
          assertMutationImage();
          localStorage.removeItem(prefix + key);
          var latest = snapshotState(user, "sync");
          if (!latest || latest[key] !== undefined) {
            authBarrier(true);
            throw mfaError("mfa_required");
          }
          mutationFingerprint = stateImageFingerprint(latest);
        }
        // Alias ancak snapshot'ın aynı owner image'ini kanıtlamasından sonra yazılır.
        try { localStorage.setItem(OWNER_ALIAS_PREFIX + current.userId, canonicalOwner(user)); } catch (e) { /* özel mod */ }
        var meta = loadMeta(current.userId);
        var remote = {};
        var excludedRemote = {};
        (rows || []).forEach(function (r) {
          // Belirsiz sahip şeması üretebilecek uzak anahtarı image/meta/DELETE planına alma.
          if (!r || ambiguousStateKey(r.key)) return;
          if (STATE_EXCLUDE[r.key]) { excludedRemote[r.key] = true; return; }
          // Uzak uid satırı, belirsiz V1 fiziksel anahtarının yerel sahip kanıtı değildir.
          if (ambiguousPhysicalStateKey(user, r.key)) return;
          remote[r.key] = r;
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
            writeLocalImage(key, r.value); // yeni cihaz / geri yükleme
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
            writeLocalImage(key, r.value);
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
            removeLocalImage(key);
            delete meta[key];
            removedKeys.push(key);
            return;
          }
          upserts.push(key);
        });

        // Local mutation'lar bittikten sonra remote işlerin bağlı olduğu exact image'i
        // dondur. Snapshot'tan DELETE/POST'a kadar oluşan her varyant fail-closed olur.
        var syncImage = snapshotState(user, "sync");
        var syncImageFingerprint = stateImageFingerprint(syncImage);
        if (!syncImage || syncImageFingerprint === null || syncImageFingerprint !== mutationFingerprint) {
          // Guarded local write yoksa bile meta okuması sırasında eklenen bir key
          // baseline'a absorbed edilip remote DELETE planını meşrulaştıramasın.
          authBarrier(true);
          throw mfaError("mfa_required");
        }
        function assertSyncImage() {
          var latest = snapshotState(user, "sync");
          if (!latest || stateImageFingerprint(latest) !== syncImageFingerprint) {
            authBarrier(true);
            throw mfaError("mfa_required");
          }
        }

        var work = Promise.resolve();
        if (deletes.length) {
          chunk(deletes, 50).forEach(function (part) {
            var list = part.map(function (k) { return '"' + k.replace(/"/g, "") + '"'; }).join(",");
            work = work.then(function () {
              assertSyncImage();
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
              assertSyncImage();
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
          assertSyncImage();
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

  var rt = { socket: null, userId: "", topic: "realtime:nexus-hesap", ref: 0, tries: 0, heartbeat: null, reconnect: null, generation: 0 };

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
    rt.userId = "";
    if (rt.heartbeat) { clearInterval(rt.heartbeat); rt.heartbeat = null; }
    if (rt.reconnect) { clearTimeout(rt.reconnect); rt.reconnect = null; }
    var s = rt.socket;
    rt.socket = null;
    if (s) { try { s.onopen = s.onmessage = s.onerror = s.onclose = null; s.close(); } catch (e) { /* zaten kapalı */ } }
  }

  // Her handler kendi socket/generation/creation-uid kaynağına pin'lenir. Doğal kapanış
  // onmessage'i kaldırmasa bile queued eski callback yeni socket'in uid kanıtını kullanamaz.
  function realtimeHandlerCurrent(source) {
    return !!source && rt.socket === source.socket &&
      rt.generation === source.generation && rt.userId === source.userId;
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
      if (event.key === MFA_DISCOVERY_KEY || event.key.indexOf(MFA_DISCOVERY_OP_PREFIX) === 0) {
        authGeneration++;
        rtStop();
        return;
      }
      if (event.key === ASSURANCE_KEY || event.key === "nexusMfaPending" ||
        event.key === "nexusMfaEnrolled" || event.key === "nexusSessionAal") {
        // Marker-only factor sonucu da uçan eski auth continuation'ını geçersiz kılmalı.
        authGeneration++;
        if (mfaBlocking()) rtStop();
        return;
      }
    });
  }

  // Realtime satırı yalnızca socket'i açan validated userId ve güncel session userId ile
  // aynı olduğunda uygulanır. Subscription filtresi/RLS tek başına yerel sahip kanıtı değildir.
  function remoteRealtimeUser(row, creationUid) {
    if (mfaBlocking()) return null;
    var user = currentUserKey();
    if (!user || !row) return null;
    var current = readSession();
    var currentUid = String(current && current.userId || "");
    var uid = String(row.user_id || "");
    var socketUid = String(creationUid || "");
    if (!currentUid || currentUid !== uid || socketUid !== uid || rt.userId !== socketUid) return null;
    return { user: user, uid: uid };
  }

  function remoteStateOwner(row, creationUid) {
    var owner = remoteRealtimeUser(row, creationUid);
    if (!owner || ambiguousStateKey(row.key) || STATE_EXCLUDE[row.key] ||
      ambiguousPhysicalStateKey(owner.user, row.key)) return null;
    return owner;
  }

  // Uzakta değişen bir hesap durumu anahtarını yerelde uygular.
  // Kendi yazmamız geri dönebilir (postgres_changes kendine de gider): değer aynıysa
  // hiçbir şey yapmayız, böylece kendi yankımız ekranı titretmez.
  function applyRemoteState(row, creationUid) {
    var owner = remoteStateOwner(row, creationUid);
    if (!owner) return false;
    var full = owner.user + "_" + row.key;
    if (localStorage.getItem(full) === row.value) return false;
    try {
      localStorage.setItem(full, row.value);
      var meta = loadMeta(owner.uid);
      meta[row.key] = { h: hashOf(String(row.value || "")), t: row.updated_at || new Date().toISOString() };
      saveMeta(owner.uid, meta);
    } catch (e) {
      return false;
    }
    announceRemoteChange({ key: row.key, table: "nexus_user_state" });
    return true;
  }

  function removeRemoteState(row, creationUid) {
    var owner = remoteStateOwner(row, creationUid);
    if (!owner) return false;
    var full = owner.user + "_" + row.key;
    var existed;
    try { existed = localStorage.getItem(full) !== null; } catch (e) { return false; }
    var meta = loadMeta(owner.uid);
    var hadMeta = !!meta[row.key];
    if (!existed && !hadMeta) return false;
    try {
      if (existed) localStorage.removeItem(full);
      if (hadMeta) {
        delete meta[row.key];
        saveMeta(owner.uid, meta);
      }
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

  function handleRealtimeMessage(raw, source) {
    if (!realtimeHandlerCurrent(source)) return;
    var msg;
    try { msg = JSON.parse(raw); } catch (e) { return; }
    if (mfaBlocking()) return;
    if (!msg || msg.topic !== rt.topic) return;
    if (msg.event !== "postgres_changes") return;
    var data = (msg.payload && msg.payload.data) || {};
    var table = data.table || "";
    if (table === "nexus_user_state") {
      var stateEvent = String(data.event_type || "").toUpperCase();
      var stateAlias = String(data.type || "").toUpperCase();
      // type tek başına operation kanıtı değildir; varsa event_type ile birebir aynı olmalı.
      if (Object.prototype.hasOwnProperty.call(data, "type") && stateAlias !== stateEvent) return;
      if (stateEvent === "DELETE") { removeRemoteState(data.old_record || data.record, source.userId); return; }
      // Operasyon açıkça INSERT/UPDATE değilse frame yok sayılır; eski record-only
      // relay'ler immediate apply yerine mevcut 45 saniyelik yoklama ile eşitlenir.
      if (stateEvent !== "INSERT" && stateEvent !== "UPDATE") return;
      if (data.record) applyRemoteState(data.record, source.userId);
      return;
    }
    if (table === "nexus_devices") {
      var deviceEvent = String(data.event_type || "").toUpperCase();
      var deviceAlias = String(data.type || "").toUpperCase();
      if (Object.prototype.hasOwnProperty.call(data, "type") && deviceAlias !== deviceEvent) return;
      var deviceRow = data.old_record || data.record;
      if (deviceEvent === "DELETE") {
        if (remoteRealtimeUser(deviceRow, source.userId)) applyRemoteDevice(deviceRow, true);
        return;
      }
      if (deviceEvent !== "INSERT" && deviceEvent !== "UPDATE") return;
      if (data.record && remoteRealtimeUser(data.record, source.userId)) applyRemoteDevice(data.record, false);
      return;
    }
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
    if (!WS) return;
    var generation = rt.generation;
    session().then(function (current) {
      if (!current || !current.userId || generation !== rt.generation || mfaBlocking()) return;
      var uid = String(current.userId);
      if (rt.socket) {
        // Aynı uid'nin sağlıklı soketi korunur; hesap değiştiyse eski soket asla
        // yeni session'ın realtime kanıtı olarak kullanılmaz.
        if (rt.userId === uid) return;
        rtStop();
        generation = rt.generation;
      }
      if (generation !== rt.generation || rt.socket || mfaBlocking()) return;
      if (rt.reconnect) { clearTimeout(rt.reconnect); rt.reconnect = null; }
      var socket;
      try { socket = new WS(realtimeUrl()); } catch (e) { return; }
      var source = { socket: socket, generation: generation, userId: uid };
      rt.userId = uid;
      rt.socket = socket;
      socket.onopen = function () {
        if (!realtimeHandlerCurrent(source) || mfaBlocking()) {
          if (rt.socket === socket) rtStop();
          return;
        }
        rt.tries = 0;
        rtSend("phx_join", {
          config: {
            broadcast: { ack: false, self: false },
            postgres_changes: [
              { event: "*", schema: "public", table: "nexus_user_state", filter: "user_id=eq." + uid },
              { event: "*", schema: "public", table: "nexus_devices", filter: "user_id=eq." + uid },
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
          if (!realtimeHandlerCurrent(source)) return;
          if (!rtSend("heartbeat", { presence: {}, user_profile: {} })) {
            clearInterval(rt.heartbeat);
            rt.heartbeat = null;
          }
        }, 25000);
      };
      socket.onmessage = function (ev) { handleRealtimeMessage(ev && ev.data, source); };
      socket.onerror = function () { /* kapanışta yeniden bağlanma planlanır */ };
      socket.onclose = function () {
        // Eski socket'in geç kalmış onclose'u yeni socket'in heartbeat/reconnect
        // durumunu temizleyemez veya onun adına yeniden bağlanamaz.
        if (!realtimeHandlerCurrent(source)) return;
        rt.socket = null;
        rt.userId = "";
        if (rt.heartbeat) { clearInterval(rt.heartbeat); rt.heartbeat = null; }
        var wait = Math.min(30000, 1000 * Math.pow(2, Math.min(rt.tries, 5)));
        rt.tries++;
        if (rt.reconnect) clearTimeout(rt.reconnect);
        // Captured/dequeued bir timer bile ancak kendi identity/generation'ı hâlâ
        // canlıysa ve replacement socket yoksa reconnect başlatabilir.
        var reconnectTimer = setTimeout(function () {
          if (rt.reconnect !== reconnectTimer || source.generation !== rt.generation || rt.socket) return;
          rt.reconnect = null;
          startRealtime();
        }, wait);
        rt.reconnect = reconnectTimer;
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

  function oauthError(code, message) {
    var error = new Error(message || code);
    error.code = code;
    return error;
  }

  function oauthRandomState() {
    try {
      var cryptoObj = (typeof window !== "undefined" && window.crypto) ||
        (typeof crypto !== "undefined" ? crypto : null);
      if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function" || typeof btoa !== "function") return "";
      var bytes = new Uint8Array(32);
      cryptoObj.getRandomValues(bytes);
      var binary = "";
      for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch (e) {
      return "";
    }
  }

  function storeOAuthState(state) {
    if (!state) return false;
    var raw = JSON.stringify({ value: state, at: Date.now() });
    try {
      localStorage.setItem(OAUTH_STATE_KEY, raw);
      return localStorage.getItem(OAUTH_STATE_KEY) === raw;
    } catch (e) {
      return false;
    }
  }

  // Callback girişinde await ÖNCESİ synchronous read+remove: aynı state iki continuation
  // tarafından kullanılamaz. Cross-process localStorage atomikliği ayrı bilinen sınırdır.
  function consumeOAuthState(expected) {
    var raw = null;
    try {
      raw = localStorage.getItem(OAUTH_STATE_KEY);
      localStorage.removeItem(OAUTH_STATE_KEY);
    } catch (e) {
      return false;
    }
    if (!raw || !expected) return false;
    try {
      var record = JSON.parse(raw);
      var at = record && Number(record.at);
      var age = Date.now() - at;
      return !!(record && typeof record.value === "string" && record.value === expected &&
        isFinite(at) && age >= 0 && age <= OAUTH_STATE_TTL_MS);
    } catch (e) {
      return false;
    }
  }

  function oauthUrlWithState(url, state) {
    var value = String(url || "");
    var hashIdx = value.indexOf("#");
    var hash = hashIdx >= 0 ? value.slice(hashIdx) : "";
    var base = hashIdx >= 0 ? value.slice(0, hashIdx) : value;
    var queryIdx = base.indexOf("?");
    var path = queryIdx >= 0 ? base.slice(0, queryIdx) : base;
    var params = new URLSearchParams(queryIdx >= 0 ? base.slice(queryIdx + 1) : "");
    params.delete("nx_state");
    params.append("nx_state", state);
    return path + "?" + params.toString() + hash;
  }

  // Google ile giriş: state, bu tarayıcı/app flow'unu callback'e kriptografik olarak bağlar.
  function signInWithGoogle() {
    var c = cfg();
    if (!c || !googleAvailable()) return false;
    var state = oauthRandomState();
    if (!state || !storeOAuthState(state)) return false;
    var back = isWebOrigin()
      ? location.href.split("#")[0]
      : (isNativeApp() ? NATIVE_AUTH_REDIRECT : (webBase() + "/"));
    back = oauthUrlWithState(back, state);
    var authUrl = c.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(back);
    // Masaüstü penceresi siteye gitmez. Google, uygulamanın kendi penceresinde açılır.
    if (isDesktopApp()) {
      if (window.nexusDesktop && typeof window.nexusDesktop.googleLogin === "function") {
        window.nexusDesktop.googleLogin(authUrl);
        return true;
      }
      return false;
    }
    // Mobil WebView'de Google oturum açmaya izin vermez; sistem tarayıcısı (Custom Tab) açılır.
    if (isNativeApp()) {
      var Browser = nativeBrowser();
      if (!Browser) return false;
      try {
        Browser.open({ url: authUrl }).catch(function () {
          // Tarayıcı açılamadı: çağıran ekran hatayı kullanıcıya gösterebilir.
        });
        return true;
      } catch (e) {
        return false;
      }
    }
    location.href = authUrl;
    return true;
  }

  function hashParams() {
    var h = location.hash || "";
    return h.length > 1 ? new URLSearchParams(h.slice(1)) : null;
  }

  var OAUTH_CALLBACK_KEYS = {
    access_token: 1, refresh_token: 1, expires_in: 1, expires_at: 1,
    token_type: 1, provider_token: 1, provider_refresh_token: 1,
    type: 1, code: 1, error: 1, error_code: 1, error_description: 1,
    nx_state: 1,
  };
  var OAUTH_SECURITY_KEYS = [
    "access_token", "refresh_token", "expires_in", "expires_at", "token_type", "type", "code",
    "error", "error_code", "error_description", "provider_token", "provider_refresh_token", "nx_state",
  ];

  function oauthUnique(values) {
    var out = [];
    for (var i = 0; i < values.length; i++) {
      if (out.indexOf(values[i]) === -1) out.push(values[i]);
    }
    return out;
  }

  function readOAuthCallback(explicitHash) {
    var queryRaw = "";
    var hashRaw = "";
    if (explicitHash !== undefined && explicitHash !== null && String(explicitHash)) {
      var value = String(explicitHash);
      var hashIdx = value.indexOf("#");
      var queryIdx = value.indexOf("?");
      if (value.charAt(0) === "#") {
        hashRaw = value.slice(1);
      } else if (value.charAt(0) === "?") {
        queryRaw = value.slice(1, hashIdx >= 0 ? hashIdx : value.length);
        hashRaw = hashIdx >= 0 ? value.slice(hashIdx + 1) : "";
      } else if (hashIdx >= 0 || queryIdx >= 0) {
        queryRaw = queryIdx >= 0 ? value.slice(queryIdx + 1, hashIdx >= 0 ? hashIdx : value.length) : "";
        hashRaw = hashIdx >= 0 ? value.slice(hashIdx + 1) : "";
      } else {
        hashRaw = value;
      }
    } else if (typeof location !== "undefined") {
      queryRaw = String(location.search || "").replace(/^\?/, "");
      hashRaw = String(location.hash || "").replace(/^#/, "");
    }
    var query = new URLSearchParams(queryRaw);
    var hash = new URLSearchParams(hashRaw);
    for (var i = 0; i < OAUTH_SECURITY_KEYS.length; i++) {
      var key = OAUTH_SECURITY_KEYS[i];
      var queryValues = query.getAll(key);
      var hashValues = hash.getAll(key);
      var conflict = oauthUnique(queryValues).length > 1 || oauthUnique(hashValues).length > 1 ||
        (!!queryValues.length && !!hashValues.length && oauthUnique(queryValues.concat(hashValues)).length > 1);
      if (conflict) {
        throw oauthError(key === "nx_state" ? "oauth_state_invalid" : "oauth_callback_invalid",
          "Conflicting OAuth callback parameters");
      }
    }
    var merged = new URLSearchParams(queryRaw);
    hash.forEach(function (value, key) {
      if (!merged.has(key)) merged.append(key, value);
    });
    return { params: merged, query: query, hash: hash };
  }

  function cleanOAuthComponent(raw, onlyState) {
    var params = new URLSearchParams(String(raw || "").replace(/^[?#]/, ""));
    if (onlyState) {
      params.delete("nx_state");
    } else {
      Object.keys(OAUTH_CALLBACK_KEYS).forEach(function (key) { params.delete(key); });
    }
    return params.toString();
  }

  function cleanOAuthLocation(onlyState) {
    if (typeof location === "undefined" || typeof history === "undefined" || !history.replaceState) return;
    try {
      var search = cleanOAuthComponent(location.search, onlyState);
      var hash = cleanOAuthComponent(location.hash, onlyState);
      history.replaceState(null, "", String(location.pathname || "") +
        (search ? "?" + search : "") + (hash ? "#" + hash : ""));
    } catch (e) {}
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

  // Recovery ve invite yalnız geçici belirteç verir (oturum AÇMAZ). Invite buradan
  // zorunlu parola kurulumuna gider; kabul edildi diye sessizce session yazılmaz.
  function recoveryTokenFromHash() {
    var p = hashParams();
    var type = p && String(p.get("type") || "").toLowerCase();
    if (!p || (type !== "recovery" && type !== "invite") || !p.get("access_token")) return null;
    var token = p.get("access_token");
    cleanOAuthLocation(false);
    return token;
  }

  function redirectOAuthPasswordSetup(callback, explicitHash) {
    if (typeof location === "undefined" || typeof location.replace !== "function") return false;
    var queryRaw = explicitHash ? callback.query.toString() : String(location.search || "").replace(/^\?/, "");
    // Query string/request-line loglarına bearer sızmasın: auth alanları query'den çıkarılır.
    var search = cleanOAuthComponent(queryRaw, false);
    var hash = new URLSearchParams();
    callback.hash.forEach(function (value, key) {
      if (!OAUTH_CALLBACK_KEYS[key]) hash.append(key, value);
    });
    // Token query'den geldiyse bile yalnız fragment'e, refresh/provider token'ı olmadan taşınır.
    hash.set("access_token", callback.params.get("access_token") || "");
    var type = callback.params.get("type") || "";
    if (type) hash.set("type", type);
    var fragment = hash.toString();
    location.replace("nexus-forgot-password.html" + (search ? "?" + search : "") +
      (fragment ? "#" + fragment : ""));
    return true;
  }

  function oauthUserForToken(access) {
    return api("/auth/v1/user", { headers: { Authorization: "Bearer " + access } }).then(function (user) {
      // Unsigned decode yalnız cross-check'tir; proof exact Bearer'ın server GET sonucudur.
      var claims = jwtClaims(access);
      if (!user || !user.id || !claims.sub || claims.sub !== user.id) {
        throw oauthError("oauth_identity_mismatch", "Bearer token identity does not match the server user");
      }
      return user;
    });
  }

  // Google / e-posta doğrulama bağlantısı dönüşü. Provider flow state zorunludur;
  // state-less e-posta bearer'ı ancak açık kullanıcı onayıyla session'a çevrilebilir.
  function completeOAuthFromHash(explicitHash) {
    var callback;
    try {
      callback = readOAuthCallback(explicitHash);
    } catch (e) {
      if (e && e.code === "oauth_state_invalid") consumeOAuthState("");
      if (!explicitHash) cleanOAuthLocation(false);
      return Promise.reject(e);
    }
    var p = callback.params;
    if (!p.get("access_token")) {
      if (p.get("error") || p.get("nx_state")) {
        consumeOAuthState(p.get("nx_state") || "");
        if (!explicitHash) cleanOAuthLocation(false);
      }
      return Promise.resolve(null);
    }
    // Before-image callback entry'de alınır; state/confirm/history cleanup sırasında
    // response-first başka hesap gelirse aşağıdaki pre-dispatch kontrolü onu absorb etmez.
    var generation = authGeneration;
    var operation = captureAuthOperation(readSession());
    var access = p.get("access_token");
    var refresh = p.get("refresh_token") || "";
    var expires = parseInt(p.get("expires_in") || "3600", 10);
    var type = String(p.get("type") || "").toLowerCase();
    var callbackState = p.get("nx_state") || "";
    var emailType = ["signup", "magiclink", "email", "email_change", "invite", "recovery"].indexOf(type) >= 0;
    if (callbackState || !emailType) {
      // Provider ve bilinmeyen type state'siz kabul edilmez. Read+remove karşılaştırmadan
      // önce olur; mismatch/replay de saklanan state'i tüketir.
      if (!consumeOAuthState(callbackState)) {
        if (!explicitHash) cleanOAuthLocation(false);
        return Promise.reject(oauthError("oauth_state_invalid", "OAuth state is invalid or already used"));
      }
    } else {
      // Type yalnız başına provider token'ı muaf tutmaz: relabel edilmiş Google token'ı da
      // bu explicit confirmation kapısından geçer. Confirm yoksa/reddedilirse fail-closed.
      var message = type === "invite"
        ? "Bu davet bağlantısı doğrulanıp zorunlu parola kurulumunu açacak. Devam etmek istiyor musunuz?"
        : (type === "recovery"
          ? "Bu bağlantı doğrulanıp parola sıfırlama ekranını açacak. Bu sıfırlamayı siz istediniz ve devam etmek istiyor musunuz?"
          : (type === "email_change"
            ? "Bu bağlantı e-posta adresi değişikliğini onaylayıp NEXUS'ta yeni bir oturum açacak. Devam etmek istiyor musunuz?"
            : "Bu e-posta bağlantısı NEXUS'ta yeni bir oturum açacak. Bu bağlantıyı siz istediniz ve devam etmek istiyor musunuz?"));
      var confirmed = false;
      try {
        confirmed = typeof window.confirm === "function" && window.confirm(message) === true;
      } catch (e) {
        confirmed = false;
      }
      if (!confirmed) {
        if (!explicitHash) cleanOAuthLocation(false);
        return Promise.resolve(null);
      }
    }
    if (!explicitHash) cleanOAuthLocation(false);
    if (generation !== authGeneration || !authStorageMatches(operation)) {
      return Promise.reject(staleAuthOperation());
    }
    if (type === "invite" || type === "recovery") {
      // İkisi de state'siz/out-of-band kalabilir; ancak relabel edilmiş provider token'ı
      // açık onay + exact Bearer server doğrulaması olmadan parola akışına taşınmaz.
      return oauthUserForToken(access).then(function () {
        if (generation !== authGeneration || !authStorageMatches(operation)) throw staleAuthOperation();
        if (!redirectOAuthPasswordSetup(callback, explicitHash)) {
          throw oauthError("oauth_password_setup_failed", "Password setup could not be opened");
        }
        return null;
      });
    }
    return oauthUserForToken(access).then(function (user) {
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
      // nexusCurrentUser tek başına storage event generation artırmaz; before-image
      // response-first hesap değişimini ve aynı kullanıcının token rotasyonunu da yakalar.
      if (authPointerConflict(operation, s, true)) throw staleAuthOperation();
      if (!authStorageMatches(operation)) throw staleAuthOperation();
      // Yalnız bu OAuth operasyonunun gerçekten yazmayı denediği kayıtlar journal'a girer.
      // Full-storage diff rollback'i response-first başka hesap verisini silebilirdi.
      var grantJournal = { records: [] };
      var grantMarkerBefore = mfaMarkerFingerprint();
      var grantPendingBefore = mfaPendingMemory;
      if (!writeSession(s, true, grantJournal)) {
        rollbackGrant(grantJournal, grantMarkerBefore, grantPendingBefore);
      }
      var committed = authAfterWriteOperation(operation, s, user.email || operation.owner);
      var oauthFinalState = { conflict: false, failed: false };
      var canonicalEmail = user.email ? canonicalOwner(user.email) : undefined;
      try {
        if (canonicalEmail !== undefined) {
          var finalBefore = localStorage.getItem("nexusCurrentUser");
          if (!writeStorageImage("nexusCurrentUser", canonicalEmail, finalBefore, oauthFinalState, grantJournal)) {
            throw new Error("oauth final image conflict");
          }
        }
        if (!authStorageMatches(committed)) throw new Error("oauth committed image conflict");
      } catch (e) {
        // Her journal kaydının after image'i hâlâ current ise before'a döner; farklı
        // response-first değer korunur. İlgisiz storage anahtarları journal'da yoktur.
        rollbackGrant(grantJournal, grantMarkerBefore, grantPendingBefore);
      }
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
    var queryIdx = url.indexOf("?");
    var query = queryIdx !== -1 ? url.slice(queryIdx + 1, hashIdx !== -1 ? hashIdx : url.length) : "";
    var hash = hashIdx !== -1 ? url.slice(hashIdx + 1) : "";
    // Query+hash birlikte taşınır; duplicate nx_state değerleri ezilmez, callback çakışmayı görür.
    var raw = query && hash ? query + "&" + hash : (query || hash);
    return /(access_token|error)=/.test(raw) ? "#" + raw : "";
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
  var SECRETISH = /(secret|token|passw|api_?key|local_?key|user_?name|credential|auth_?key|access_?key|private_?key|tuya_?key|(?:^|_)(?:user|pass)$)/i;

  function normalizedKey(key) {
    return String(key).replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  }

  function secretKey(key) {
    return SECRETISH.test(normalizedKey(key));
  }

  var SECRET_URL_KEY = /^(auth|authorization|jwt|pin|pwd|passcode|passphrase|session|sessionid|session_id|sig|signature|ticket)$/i;
  function secretUrlKey(key) {
    var normalized = normalizedKey(key);
    return SECRETISH.test(normalized) || SECRET_URL_KEY.test(normalized) ||
      /(?:^|_)(?:key|pass|password|passwd|pwd|token|secret)$/.test(normalized);
  }

  function urlKey(key) {
    return /(?:^|_)(?:url|uri|host|endpoint)s?$/.test(normalizedKey(key));
  }

  function stripUrlSecrets(value) {
    if (typeof value !== "string" || !value.trim()) return value;
    var candidate = value.trim();
    if (/^\/\//.test(candidate)) candidate = "http:" + candidate;
    else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(candidate)) candidate = "http://" + candidate;
    var url;
    try { url = new URL(candidate); } catch (e) { return undefined; }
    var changed = false;
    if (url.username || url.password) {
      url.username = "";
      url.password = "";
      changed = true;
    }
    var sensitive = [];
    url.searchParams.forEach(function (_, key) {
      if (secretUrlKey(key) && sensitive.indexOf(key) === -1) sensitive.push(key);
    });
    sensitive.forEach(function (key) {
      url.searchParams.delete(key);
      changed = true;
    });
    // Fragment HTTP isteğine gitmez; kamera URL'lerinde belirteç taşıyabilen bu bölümü yedekte tutma.
    if (url.hash) { url.hash = ""; changed = true; }
    return changed ? url.href : value;
  }

  function stripSecrets(value, parentKey) {
    if (Array.isArray(value)) {
      var items = [];
      value.forEach(function (item) {
        var clean = stripSecrets(item, parentKey);
        if (clean !== undefined) items.push(clean);
      });
      return items;
    }
    if (value && typeof value === "object") {
      var out = {};
      Object.keys(value).forEach(function (k) {
        if (secretKey(k)) return;
        var clean = stripSecrets(value[k], k);
        if (clean !== undefined) out[k] = clean;
      });
      return out;
    }
    return parentKey && urlKey(parentKey) ? stripUrlSecrets(value) : value;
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
          if (ownerKeyParseCount(full) !== 1 || !remainder || remainder.indexOf("_") !== -1) {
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
      if (legacySessionConflict(current, current)) ok = false;
      else remove(SESSION_KEY);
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
      if (ambiguousStateKey(k) || ambiguousPhysicalStateKey(user, k) || k.length > 120 || STATE_EXCLUDE[k] || IMPORT_SKIP[k] || typeof v !== "string" || v.length > MAX_VALUE) return;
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
    setPasswordWithRecoveryToken: setPasswordWithRecoveryToken,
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
    _internal: {
      toRows: toRows, fromRows: fromRows, deviceSignature: deviceSignature,
      applyRemoteDevice: applyRemoteDevice, deviceIdFor: deviceIdFor, hashOf: hashOf,
      snapshotState: snapshotState, stateV2Key: stateV2Key, parseStateV2Key: parseStateV2Key,
      stateV1KeyCandidates: stateV1KeyCandidates, planStateV2Copy: planStateV2Copy,
      verifyStateV2Copy: verifyStateV2Copy, verifyStateV2Tombstone: verifyStateV2Tombstone,
      projectStateV2CommittedReceipt: projectStateV2CommittedReceipt,
      evaluateStateV2ClientGate: evaluateStateV2ClientGate,
      evaluateStateV2ClaimEvidence: evaluateStateV2ClaimEvidence,
    },
  };

  startAutoSync();
})();
