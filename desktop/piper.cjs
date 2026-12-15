// NEXUS — yerel Piper TTS (masaüstü, ana süreç). Anahtar yok, ayrı sunucu yok:
// uygulama açılınca köprü hazırdır; ikili ve ses dosyası bu sırayla aranır:
//   1) NEXUS_PIPER_BIN / NEXUS_PIPER_MODEL / NEXUS_PIPER_MODEL_DIR (geliştirici baypasları)
//   2) Paketli kaynaklar: <resourcesPath>/piper (electron-builder extraResources)
//   3) Kullanıcı verisi: <userData>/piper (uygulama içi ses indirmesi buraya yazar)
//   4) Repo içi geliştirme kopyası: desktop/resources/piper (prepare-piper.cjs yerleştirir)
//   5) PATH'teki `piper` ya da NEXUS_PIPER_PYTHON ile `python -m piper`
//
// DOĞRULANMIŞ SINIRLAMALAR (2026-12-15, bu makinede yeniden denendi):
//  - Bağımsız (rhasspy) piper 2023.11.14-2 ikilisi, güncel rdh-kuşağı seslerle
//    (tr dfki, de thorsten — MODEL_CARD'ları "Piper 1.5+ gerekir" der) HER metinde
//    çöker: `"aɪ" is not a single codepoint`. Python `piper-tts` 1.9.1 ise ikisini
//    de çalıştırır (TR 309.760 bayt, DE 86.528 bayt ham ses üretildi) — yani çökme
//    yukarı akışta giderildi ama bağımsız ikiliyle DEĞİL; ≥1.5 yalnızca Python'dır.
//  - LİSANSLAR: lessac (en) araştırma-only (Blizzard 2013), dfki (tr) CC BY-NC-SA —
//    ikisi de ticari üründe gömülemez/indirilemez. thorsten (de) CC0'dır ama ancak
//    Python ≥1.5 ile çalışır. Bu yüzden uygulama hiçbir sesi kendisi indirmez ya da
//    gömmez; kullanıcı kendi lisanslı ses dosyasını kullanıcı verisine/env'e koyarsa
//    modül onu kullanır (kişisel kullanım), yoksa nexus-speech.js cihazın kendi
//    sesine düşer — yanlış dilde konuşma asla olmaz.
"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

// Ses tanımları yalnızca YEREL dosya çözümlemesi içindir (kullanıcının kendi
// koyduğu lisanslı dosya). `url` YOKTUR: bilinen seslerin lisansları ticari
// gömmeyi/indirmeyi yasaklar (yukarı bkz.). Ticari lisanslı (örn. CC0) bir ses
// doğrulanırsa url yalnızca o zaman eklenir.
const VOICES = {
  tr: { file: "tr_TR-dfki-medium.onnx" },
  en: { file: "en_US-lessac-medium.onnx" },
};

const TIMEOUT_MS = 30000;
const MAX_WAV_BYTES = 8 * 1024 * 1024;
const MIN_VOICE_BYTES = 1000000;

const failedCombos = new Set(); // "<mode>:<lang>" → bu süreç ömründe tekrar deneme

function voiceKeyForLang(lang) {
  const code = String(lang || "").slice(0, 2).toLowerCase();
  return Object.prototype.hasOwnProperty.call(VOICES, code) ? code : null;
}

function binFileName(platform) {
  return (platform || process.platform) === "win32" ? "piper.exe" : "piper";
}

function isFile(p) {
  try { return !!p && fs.statSync(p).isFile(); } catch (e) { return false; }
}

function defaultOpts(opts) {
  const o = opts || {};
  return {
    resourcesPath: o.resourcesPath || null,
    userDataDir: o.userDataDir || null,
    env: o.env || process.env,
    platform: o.platform || process.platform,
    fetchImpl: o.fetchImpl || (typeof fetch === "function" ? fetch : null),
    // Repo içi geliştirme kopyasının kökü (prepare-piper.cjs buraya yerleştirir).
    devResourcesDir: o.devResourcesDir || path.join(__dirname, "resources", "piper"),
  };
}

// İkili adayları (var olan dosyalar). PATH'teki `piper` dosya kontrolüne girmez;
// spawn o adı sistemde arar, yoksa hata verir ve sonraki mod denenir.
function binaryCandidates(o) {
  const exe = binFileName(o.platform);
  const out = [];
  const push = (p) => { if (p && out.indexOf(p) === -1) out.push(p); };
  if (o.env.NEXUS_PIPER_BIN) push(o.env.NEXUS_PIPER_BIN);
  if (o.resourcesPath) {
    push(path.join(o.resourcesPath, "piper", "bin", exe));
    push(path.join(o.resourcesPath, "piper", exe));
  }
  if (o.userDataDir) {
    push(path.join(o.userDataDir, "piper", "bin", exe));
    push(path.join(o.userDataDir, "piper", exe));
  }
  push(path.join(o.devResourcesDir, "bin", exe));
  push(path.join(o.devResourcesDir, exe));
  return out.filter(isFile);
}

// Ses dosyası adayları (var olanlar). .onnx.json arkadaşı da olmalı; yoksa Piper
// sesi yükleyemez — çağıran taraf bunu bilerek indirir.
function modelCandidates(voiceKey, o) {
  const v = VOICES[voiceKey];
  if (!v) return [];
  const out = [];
  const push = (p) => { if (p && out.indexOf(p) === -1) out.push(p); };
  const envModel = o.env["NEXUS_PIPER_MODEL_" + voiceKey.toUpperCase()] || o.env.NEXUS_PIPER_MODEL;
  if (envModel) push(envModel);
  if (o.env.NEXUS_PIPER_MODEL_DIR) push(path.join(o.env.NEXUS_PIPER_MODEL_DIR, v.file));
  if (o.resourcesPath) push(path.join(o.resourcesPath, "piper", "voices", v.file));
  if (o.userDataDir) push(path.join(o.userDataDir, "piper", "voices", v.file));
  push(path.join(o.devResourcesDir, "voices", v.file));
  return out.filter((p) => isFile(p) && isFile(p + ".json"));
}

function pythonCandidates(o) {
  const out = [];
  if (o.env.NEXUS_PIPER_PYTHON) out.push(o.env.NEXUS_PIPER_PYTHON);
  else {
    out.push(o.platform === "win32" ? "python" : "python3");
    if (o.platform === "win32") out.push("py");
  }
  return out;
}

// Senkron çözüm: hangi modlar denenebilir (ses dosyası + ikili/python).
function resolvePiper(lang, opts) {
  const o = defaultOpts(opts);
  const voiceKey = voiceKeyForLang(lang);
  if (!voiceKey) return { ok: false, reason: "unsupported-language", voiceKey: null };
  const models = modelCandidates(voiceKey, o);
  const model = models[0] || null;
  const binaries = binaryCandidates(o);
  const modes = [];
  if (model && binaries.length) modes.push({ mode: "binary", bin: binaries[0], model: model });
  if (model) for (const py of pythonCandidates(o)) modes.push({ mode: "python", python: py, model: model });
  if (binaries.length && !model) modes.push({ mode: "binary", bin: binaries[0], model: null });
  return {
    ok: modes.length > 0,
    voiceKey: voiceKey,
    model: model,
    modes: modes,
    hasBinary: binaries.length > 0 || modes.some((m) => m.mode === "python"),
  };
}

function status(opts) {
  const o = defaultOpts(opts);
  const voices = {};
  for (const key of Object.keys(VOICES)) voices[key] = modelCandidates(key, o).length > 0;
  const binaries = binaryCandidates(o);
  return {
    available: binaries.length > 0 || !!o.env.NEXUS_PIPER_PYTHON,
    bundledBinary: binaries.length > 0,
    pythonPiper: !!o.env.NEXUS_PIPER_PYTHON,
    voices: voices,
  };
}

function runOnce(mode, text) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (r) => { if (!settled) { settled = true; resolve(r); } };
    const tmp = path.join(
      os.tmpdir(),
      "nexus-piper-" + process.pid + "-" + Date.now() + "-" + Math.floor(Math.random() * 1e9) + ".wav",
    );
    const cleanup = () => { try { fs.unlinkSync(tmp); } catch (e) {} };
    let cmd, args;
    if (mode.mode === "python") {
      cmd = mode.python;
      args = ["-m", "piper", "--model", mode.model, "--output-file", tmp];
    } else {
      cmd = mode.bin;
      args = ["--model", mode.model, "--output-file", tmp];
    }
    let child;
    try {
      child = spawn(cmd, args, { stdio: ["pipe", "pipe", "pipe"], shell: false, windowsHide: true });
    } catch (e) {
      cleanup();
      finish({ ok: false, reason: "spawn-failed" });
      return;
    }
    const timer = setTimeout(() => {
      try { child.kill("SIGKILL"); } catch (e) {}
      cleanup();
      finish({ ok: false, reason: "timeout" });
    }, TIMEOUT_MS);
    let stderrTail = "";
    child.stderr.on("data", (c) => {
      stderrTail = (stderrTail + String(c)).slice(-2000);
    });
    child.stdout.on("data", () => {});
    child.on("error", (err) => {
      clearTimeout(timer);
      cleanup();
      finish({ ok: false, reason: (err && err.code === "ENOENT") ? "not-installed" : "spawn-failed" });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        cleanup();
        finish({ ok: false, reason: "exit-" + code, detail: stderrTail.trim().split("\n").pop() || "" });
        return;
      }
      let buf = null;
      try { buf = fs.readFileSync(tmp); } catch (e) {}
      cleanup();
      if (!buf || buf.length < 44 || buf.length > MAX_WAV_BYTES) {
        finish({ ok: false, reason: "bad-output" });
        return;
      }
      // RIFF/WAVE başlığı yoksa ses değildir; sahte başarı dönme.
      if (buf.slice(0, 4).toString("ascii") !== "RIFF" || buf.slice(8, 12).toString("ascii") !== "WAVE") {
        finish({ ok: false, reason: "bad-output" });
        return;
      }
      finish({ ok: true, wav: buf });
    });
    try {
      child.stdin.on("error", () => {});
      child.stdin.end(String(text));
    } catch (e) {
      clearTimeout(timer);
      try { child.kill(); } catch (e2) {}
      cleanup();
      finish({ ok: false, reason: "spawn-failed" });
    }
  });
}

async function ensureVoiceForLang(voiceKey, o) {
  const existing = modelCandidates(voiceKey, o);
  if (existing.length) return { ok: true, model: existing[0], downloaded: false };
  const v = VOICES[voiceKey];
  if (!v) return { ok: false, reason: "unsupported-language" };
  // Lisans-güvenli ses yok: uygulama ses İNDİRMEZ (yukarıdaki lisans notu).
  // Çağıran tarayıcının kendi diline ait sesine düşer.
  if (!v.url) return { ok: false, reason: "no-licensed-voice" };
  if (!o.userDataDir) return { ok: false, reason: "no-userdata-dir" };
  if (!o.fetchImpl) return { ok: false, reason: "no-fetch" };
  const dir = path.join(o.userDataDir, "piper", "voices");
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return { ok: false, reason: "mkdir-failed" }; }
  for (const suffix of ["", ".json"]) {
    const url = v.url + suffix;
    const dest = path.join(dir, v.file + suffix);
    const tmp = dest + ".part";
    let res;
    try { res = await o.fetchImpl(url); } catch (e) { return { ok: false, reason: "download-failed" }; }
    if (!res || res.ok === false) return { ok: false, reason: "download-failed" };
    let buf;
    try { buf = Buffer.from(await res.arrayBuffer()); } catch (e) { return { ok: false, reason: "download-failed" }; }
    if (suffix === "" && buf.length < MIN_VOICE_BYTES) return { ok: false, reason: "download-too-small" };
    try {
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, dest);
    } catch (e) {
      try { fs.unlinkSync(tmp); } catch (e2) {}
      return { ok: false, reason: "write-failed" };
    }
  }
  const model = path.join(dir, v.file);
  return isFile(model) && isFile(model + ".json")
    ? { ok: true, model: model, downloaded: true }
    : { ok: false, reason: "download-incomplete" };
}

/**
 * Metni WAV'a çevirir. Sıra: yerel ikili (varsa) → Python `piper` modülü.
 * Ses dosyası yoksa kullanıcı verisine indirilir (yalnızca userData verilmişse).
 * Hiçbir yol WAV üretmezse { ok:false, reason } döner; çağıran tarayıcı sesine düşer.
 */
async function speak(text, lang, opts) {
  const o = defaultOpts(opts);
  const clean = String(text || "").replace(/\s+/g, " ").trim().slice(0, 700);
  if (!clean) return { ok: false, reason: "empty" };
  const voiceKey = voiceKeyForLang(lang);
  if (!voiceKey) return { ok: false, reason: "unsupported-language" };

  let resolved = resolvePiper(lang, o);
  if (!resolved.model) {
    const ensured = await ensureVoiceForLang(voiceKey, o);
    if (!ensured.ok) return { ok: false, reason: ensured.reason };
    resolved = resolvePiper(lang, o);
  }
  if (!resolved.modes.length) return { ok: false, reason: "not-installed" };

  let lastReason = "no-working-engine";
  for (const mode of resolved.modes) {
    const combo = mode.mode + ":" + voiceKey + ":" + (mode.bin || mode.python);
    if (failedCombos.has(combo)) continue;
    const r = await runOnce(mode, clean);
    if (r.ok) {
      return { ok: true, audio: r.wav.toString("base64"), format: "wav", engine: "piper", mode: mode.mode };
    }
    lastReason = r.reason;
    // Çalışmayan ikili+ses eşleşmesi (örn. eski ikili + tr sesi) süreç boyunca
    // tekrar tekrar denenmesin; sonraki yanıtlar doğrudan yedeğe düşsün.
    if (r.reason !== "not-installed") failedCombos.add(combo);
  }
  return { ok: false, reason: lastReason };
}

async function ensureVoice(lang, opts) {
  const o = defaultOpts(opts);
  const voiceKey = voiceKeyForLang(lang);
  if (!voiceKey) return { ok: false, reason: "unsupported-language" };
  return ensureVoiceForLang(voiceKey, o);
}

module.exports = {
  VOICES,
  voiceKeyForLang,
  binFileName,
  binaryCandidates,
  modelCandidates,
  resolvePiper,
  status,
  speak,
  ensureVoice,
  _clearFailedCombos: () => failedCombos.clear(),
};
