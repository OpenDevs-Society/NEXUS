/**
 * NEXUS — Sesli yanıt (metin → ses). Sohbet asistanının yanıtlarını sesli okur.
 *
 * Sıra: masaüstünde önce yerel Piper (ana süreç, `nexusDesktop.piperSpeak`) denenir;
 * çalışmazsa tarayıcının kendi SpeechSynthesis'i devreye girer. İkisi de yoksa ya da
 * kullanıcı kapattıysa hiçbir şey söylenmez — asla sahte "okundu" sayılmaz, `engine()`
 * son kullanılan gerçek motoru döner ("piper" | "browser" | null).
 *
 * Anahtar gerektirmez, sunucu gerektirmez, kurulum adımı yoktur: varsayılan TARAYICI
 * motorudur (cihazda ne varsa o); Piper yalnızca masaüstü uygulamasında, uygulama
 * süreci içinde, yerel ikili/ses dosyası mevcutsa kullanılır.
 * Tercih `nexusSpeechEnabled` anahtarında tutulur (varsayılan: kapalı).
 *
 * Dil ayarı: Desteklenen 68 dilin her biri için konuşma etiketi (BCP-47) tek
 * kaynaktan gelir — `theme.js` kaydı (`NEXUS_COMMUNITY_LANGS[code].locale`) ile
 * aynı `nexusLocale`. Ses seçimi dil başına puanlanır: bire bir etiket eşleşmesi
 * > aynı dil > varsayılan ses; Çince gibi yazı-duyarlı dillerde (zh-CN/zh-TW)
 * yanlış yazı sesi asla seçilmez.
 * Yanlış dilde konuşma kuralı: Cihazın ses listesi dolu ama hedef dilin hiçbiri
 * yoksa konuşma YAPILMAZ (sessizce null döner) — başka dilin sesi Türkçe metni
 * okumuş gibi davranılmaz. Liste tamamen boşsa (bazı platformlar ses listesi
 * sunmaz) etiketle konuşulur; seçim platformundadır.
 */
(function () {
  var KEY = "nexusSpeechEnabled";
  var MAX_CHARS = 700;
  var lastEngine = null;
  var currentAudio = null;
  var utterance = null;

  function storeGet(k) {
    try {
      if (typeof window.nexusGetItem === "function") return window.nexusGetItem(k);
    } catch (e) {}
    try { return window.localStorage ? window.localStorage.getItem(k) : null; } catch (e) { return null; }
  }
  function storeSet(k, v) {
    try {
      if (typeof window.nexusSetItem === "function") { window.nexusSetItem(k, v); return; }
    } catch (e) {}
    try { if (window.localStorage) window.localStorage.setItem(k, v); } catch (e) {}
  }

  function enabled() { return storeGet(KEY) === "true"; }
  function setEnabled(on) {
    storeSet(KEY, on ? "true" : "false");
    if (!on) stop();
    return enabled();
  }

  function langCode() {
    var l = window.nexusLocale || window.nexusUiLang || window.nexusLang || (document.documentElement.lang || "tr");
    return String(l || "tr").slice(0, 2).toLowerCase();
  }

  //geçerli BCP-47 etiketi mi? (xx, xx-YY, xx-Script, xx-Script-YY ...)
  function validTag(t) {
    return /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(String(t || ""));
  }
  // Dilin konuşma etiketi: kayıt (theme.js, 68 dilin tek kaynağı) > nexusLocale > kod.
  function speechLocale() {
    var code = window.nexusUiLang || window.nexusLang || "";
    var reg = window.NEXUS_COMMUNITY_LANGS || {};
    if (code && reg[code] && validTag(reg[code].locale)) return reg[code].locale;
    if (validTag(window.nexusLocale)) return window.nexusLocale;
    if (code === "tr") return "tr-TR";
    if (code === "en") return "en-US";
    var fromDoc = document.documentElement.lang || "";
    if (fromDoc && reg[fromDoc] && validTag(reg[fromDoc].locale)) return reg[fromDoc].locale;
    if (fromDoc === "tr") return "tr-TR";
    if (fromDoc === "en") return "en-US";
    if (validTag(fromDoc)) return fromDoc;
    if (validTag(window.nexusUiLang)) return window.nexusUiLang;
    return langCode() === "en" ? "en-US" : "tr-TR";
  }

  function normTag(t) {
    return String(t || "").toLowerCase().replace(/_/g, "-");
  }
  // Hedef dile en uygun sesi puanla seç: bire bir etiket > aynı dil >
  // varsayılan/var olan (yerel) ses. Yazı duyarlı dillerde (zh-Hans/zh-Hant
  // kayıtları zh-CN/zh-TW'ye açılır) bire bir eşleşme her zaman üstündür.
  function pickVoice(voices, target) {
    if (!voices || !voices.length) return null;
    var want = normTag(target);
    var wantLang = want.split("-")[0];
    var best = null, bestScore = -1;
    var NATURAL_RE = /natural|neural|online|enhanced|premium|google|wavenet|studio|siri|emel|yelda|samantha|aria|jenny|ava|andrew|multilingual/i;
    var ROBOTIC_RE = /espeak|festival|flite|legacy|compact/i;
    for (var i = 0; i < voices.length; i++) {
      var v = voices[i];
      var vt = normTag(v.lang);
      if (!vt) continue;
      var score = 0;
      if (vt === want) score = 100;
      else if (vt.split("-")[0] === wantLang) score = 50;
      else continue;
      if (NATURAL_RE.test(String(v.name || ""))) score += 30;
      if (ROBOTIC_RE.test(String(v.name || ""))) score -= 25;
      if (v.default) score += 5;
      if (!v.localService) score += 4;
      if (score > bestScore) { bestScore = score; best = v; }
    }
    return best;
  }

  // Chrome sesleri geç yükler (ilk getVoices() boş döner); voiceschanged'i
  // kısa süre bekle, gelmezse eldeki listeyle devam et (etiket yine söylenir).
  function loadVoices(cb) {
    var ss = window.speechSynthesis;
    var voices = [];
    try { voices = ss.getVoices() || []; } catch (e) {}
    if (voices.length || !ss) { cb(voices); return; }
    var done = false;
    function finish(list) {
      if (done) return;
      done = true;
      try { ss.removeEventListener("voiceschanged", onChange); } catch (e) {}
      cb(list || []);
    }
    function onChange() {
      var list = [];
      try { list = ss.getVoices() || []; } catch (e) {}
      if (list.length) finish(list);
    }
    var timer = setTimeout(function () {
      var list = [];
      try { list = ss.getVoices() || []; } catch (e) {}
      finish(list);
    }, 700);
    try {
      if (typeof ss.addEventListener === "function") ss.addEventListener("voiceschanged", onChange);
      else ss.onvoiceschanged = onChange;
    } catch (e) {
      clearTimeout(timer);
      cb(voices);
    }
  }

  // Uzun yanıtlar bazı motorlarda tek seferde kesilir; cümle cümle kuyruğa al.
  // (Nokta/ünlem/soru + CJK ve danda bitişleri; geriye bakma yok, eski motorla uyumlu.)
  function splitSentences(t) {
    var END = ".!?。！？।…";
    var out = [], start = 0;
    for (var i = 0; i < t.length; i++) {
      if (END.indexOf(t.charAt(i)) !== -1) {
        var rest = t.slice(i + 1);
        if (rest === "" || /^\s/.test(rest)) {
          var piece = t.slice(start, i + 1).trim();
          if (piece) out.push(piece);
          start = i + 1;
        }
      }
    }
    var tail = t.slice(start).trim();
    if (tail) out.push(tail);
    return out.length ? out : [t];
  }

  // Sohbet yanıtındaki eylem etiketlerini ve süslemeleri at; konuşulacak düz metni bırak.
  function clean(text) {
    var t = String(text == null ? "" : text)
      .replace(/\[ACTION:\s*[A-Z0-9_]+\]/g, "")
      .replace(/[*_`#>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (t.length <= MAX_CHARS) return t;
    var cut = t.slice(0, MAX_CHARS);
    var lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (lastStop > MAX_CHARS * 0.5) cut = cut.slice(0, lastStop + 1);
    return cut.trim();
  }

  function browserSupported() {
    try { return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window; } catch (e) { return false; }
  }
  function piperBridge() {
    try {
      return !!(window.nexusDesktop && typeof window.nexusDesktop.piperSpeak === "function");
    } catch (e) { return false; }
  }
  function available() { return piperBridge() || browserSupported(); }

  function stop() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    utterance = null;
    if (currentAudio) {
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    lastEngine = null;
  }

  var TTS_URL = "https://nexus-ai.nexus-smarthome.workers.dev/tts";
  var speakWaitResolver = null;

  function speakCloud(t, waitForEnd) {
    if (window.nexusPreview || typeof window.fetch !== "function") return Promise.resolve(null);
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 7000);
    var headers = { "content-type": "application/json" };
    var tokP = (window.nexusCloud && typeof window.nexusCloud.session === "function")
      ? Promise.resolve(window.nexusCloud.session()).then(function (s) { return s && s.accessToken ? String(s.accessToken) : null; }).catch(function () { return null; })
      : Promise.resolve(null);
    return tokP.then(function (token) {
      if (token) headers.Authorization = "Bearer " + token;
      return window.fetch(TTS_URL, {
        method: "POST",
        headers: headers,
        body: JSON.stringify({ text: t, lang: langCode() }),
        signal: ctrl ? ctrl.signal : undefined
      });
    }).then(function (r) {
      clearTimeout(timer);
      return r && r.ok ? r.json() : null;
    }).then(function (j) {
      if (!j || !j.ok || !j.audio) return null;
      return new Promise(function (resolve) {
        var done = false;
        function finish(engine) { if (!done) { done = true; resolve(engine); } }
        try {
          var mime = j.mime || "audio/mpeg";
          var a = new window.Audio("data:" + mime + ";base64," + j.audio);
          currentAudio = a;
          a.onended = function () { if (currentAudio === a) { currentAudio = null; lastEngine = "neural"; } finish("neural"); };
          a.onerror = function () { if (currentAudio === a) currentAudio = null; finish(null); };
          var played = a.play();
          if (played && typeof played.catch === "function") {
            played.then(function () {
              lastEngine = "neural";
              if (!waitForEnd) finish("neural");
            }).catch(function () { finish(null); });
          } else {
            lastEngine = "neural";
            if (!waitForEnd) finish("neural");
          }
        } catch (e) { finish(null); }
      });
    }).catch(function () { clearTimeout(timer); return null; });
  }

  function speakBrowser(t, waitForEnd) {
    if (!browserSupported()) { lastEngine = null; return Promise.resolve(null); }
    return new Promise(function (resolve) {
      var done = false;
      function finish(engine) { if (!done) { done = true; resolve(engine); } }
      var target = speechLocale();
      loadVoices(function (voices) {
        var voice = pickVoice(voices, target);
        if (voices.length && !voice) { lastEngine = null; finish(null); return; }
        var chunks = splitSentences(t);
        try {
          chunks.forEach(function (piece, idx) {
            var u = new window.SpeechSynthesisUtterance(piece);
            u.lang = target;
            u.rate = 1.02;
            u.pitch = 1.0;
            if (voice) u.voice = voice;
            if (idx === 0) {
              utterance = u;
              u.onstart = function () { lastEngine = "browser"; if (!waitForEnd) finish("browser"); };
              u.onerror = function () { if (utterance === u) utterance = null; lastEngine = null; finish(null); };
            }
            if (idx === chunks.length - 1) {
              u.onend = function () { if (utterance === u) utterance = null; finish("browser"); };
            }
            window.speechSynthesis.speak(u);
          });
          if (!waitForEnd) setTimeout(function () { if (!done) { lastEngine = "browser"; finish("browser"); } }, 600);
          else setTimeout(function () { if (!done) finish(lastEngine); }, 45000);
        } catch (e) {
          lastEngine = null;
          finish(null);
        }
      });
    });
  }

  function speakPiper(t, waitForEnd) {
    var p;
    try { p = window.nexusDesktop.piperSpeak(t, langCode()); } catch (e) { return Promise.resolve(null); }
    return Promise.resolve(p).then(function (r) {
      if (!r || !r.ok || !r.audio) return null;
      return new Promise(function (resolve) {
        var done = false;
        function finish(engine) { if (!done) { done = true; resolve(engine); } }
        try {
          var a = new window.Audio("data:audio/wav;base64," + r.audio);
          currentAudio = a;
          a.onended = function () { if (currentAudio === a) { currentAudio = null; lastEngine = "piper"; } finish("piper"); };
          a.onerror = function () { if (currentAudio === a) currentAudio = null; finish(null); };
          var played = a.play();
          if (played && typeof played.catch === "function") {
            played.then(function () { lastEngine = "piper"; if (!waitForEnd) finish("piper"); }).catch(function () { finish(null); });
          } else {
            lastEngine = "piper";
            if (!waitForEnd) finish("piper");
          }
        } catch (e) { finish(null); }
      });
    }).catch(function () { return null; });
  }

  function speakInternal(text, opts) {
    var force = opts && opts.force;
    var waitForEnd = !!(opts && opts.wait);
    if (!force && !enabled()) return Promise.resolve(null);
    var t = clean(text);
    if (!t) return Promise.resolve(null);
    stop();
    // Öncelik: 1) Cloudflare Worker doğal insan sesi (/tts) → 2) Masaüstü yerel Piper → 3) En iyi doğal tarayıcı sesi
    function fallbackLocal() {
      if (piperBridge()) {
        return speakPiper(t, waitForEnd).then(function (pe) {
          return pe ? pe : speakBrowser(t, waitForEnd);
        });
      }
      return speakBrowser(t, waitForEnd);
    }
    if (window.nexusPreview || typeof window.fetch !== "function") return fallbackLocal();
    return speakCloud(t, waitForEnd).then(function (eng) {
      return eng ? eng : fallbackLocal();
    });
  }

  function speak(text, opts) { return speakInternal(text, opts); }
  function speakWait(text, opts) { return speakInternal(text, { force: !(opts && opts.force === false), wait: true }); }

  window.nexusSpeech = {
    speak: speak,
    speakWait: speakWait,
    stop: stop,
    clean: clean,
    enabled: enabled,
    setEnabled: setEnabled,
    toggle: function () { return setEnabled(!enabled()); },
    available: available,
    engine: function () { return lastEngine; },
    locale: speechLocale,
    pickVoice: pickVoice,
    splitSentences: splitSentences
  };
})();
