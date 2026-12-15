// Piper İKİLİSİNİ geliştirme kopyasına yerleştirir (GELİŞTİRİCİ adımı).
//
// 2026-12-15 lisans/uyumluluk denetimi SONUCU (ayrıntı: desktop/piper.cjs başlığı):
//  - Sesler ARTIK İNDİRİLMEZ: lessac = araştırma-only, dfki = CC BY-NC-SA (ticari
//    gömme/indirme yasak); CC0 thorsten gibi güncel sesler Piper ≥1.5 gerektirir,
//    bağımsız ikili (2023.11.14-2) onlarla çöker ("aɪ" is not a single codepoint).
//  - Bu betik yalnızca ikiliyi (MIT kod; espeak-ng verisi GPL — ayrı süreç olarak
//    toplama) `resources/piper/bin/` altına koyar. Yayın derlemesi bunu ÇAĞIRMAZ:
//    son kullanıcıya ses, işletim sisteminin kendi sesleriyle sunulur; Piper yolu
//    ancak kullanıcı kendi lisanslı ses dosyasını koyarsa devreye girer.
//
// Kullanım: node scripts/prepare-piper.cjs [--platform=win32|linux|darwin] [--arch=x64|arm64|armv7l] [--force]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { binFileName } = require("../piper.cjs");

const ROOT = path.resolve(__dirname, "..");
const PIPER_DIR = path.join(ROOT, "resources", "piper");
const BIN_DIR = path.join(PIPER_DIR, "bin");
const DL_DIR = path.join(PIPER_DIR, "_download");

const PINNED = "2023.11.14-2";
const ARCHIVES = {
  "win32:x64": "piper_windows_amd64.zip",
  "win32:arm64": "piper_windows_amd64.zip", // arm64 Windows x64'ü taklit eder
  "linux:x64": "piper_linux_x86_64.tar.gz",
  "linux:arm64": "piper_linux_aarch64.tar.gz",
  "linux:armv7l": "piper_linux_armv7l.tar.gz",
  "darwin:x64": "piper_macos_x64.tar.gz",
  "darwin:arm64": "piper_macos_aarch64.tar.gz",
};

function arg(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith("--" + name + "="));
  return hit ? hit.slice(name.length + 3) : fallback;
}
const hasFlag = (name) => process.argv.includes("--" + name);

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0 && !hasFlag("force")) {
    console.log("atla (var): " + path.basename(dest));
    return dest;
  }
  console.log("indir: " + url);
  const res = await fetch(url);
  if (!res || res.ok === false) throw new Error("indirme başarısız (" + (res ? res.status : "?") + "): " + url);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  console.log("yazıldı: " + dest + " (" + buf.length + " bayt)");
  return dest;
}

function copyTree(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    const s = path.join(src, name);
    if (fs.statSync(s).isDirectory()) copyTree(s, path.join(dst, name));
    else fs.copyFileSync(s, path.join(dst, name));
  }
}

async function main() {
  const platform = arg("platform", process.platform);
  const arch = arg("arch", process.arch);
  const archive = ARCHIVES[platform + ":" + arch];
  if (!archive) {
    console.error("Desteklenmeyen platform/arch: " + platform + "/" + arch + ". Bilinenler: " + Object.keys(ARCHIVES).join(", "));
    process.exit(1);
  }
  const exe = binFileName(platform);
  const binDest = path.join(BIN_DIR, exe);

  if (!(fs.existsSync(binDest) && !hasFlag("force"))) {
    const archivePath = await download(
      "https://github.com/rhasspy/piper/releases/download/" + PINNED + "/" + archive,
      path.join(DL_DIR, archive),
    );
    const extractDir = path.join(DL_DIR, "extracted");
    fs.rmSync(extractDir, { recursive: true, force: true });
    fs.mkdirSync(extractDir, { recursive: true });
    // Sistem `tar`ı (Windows/macOS/Linux'ta hazır) zip ve tar.gz ikisini de açar.
    const t = spawnSync("tar", ["-xf", archivePath, "-C", extractDir], { stdio: "inherit" });
    if (t.status !== 0) {
      console.error("Arşiv açılamadı (sistem tarı gerekli).");
      process.exit(1);
    }
    const inner = path.join(extractDir, "piper");
    const srcDir = fs.existsSync(path.join(inner, exe)) ? inner : extractDir;
    fs.rmSync(BIN_DIR, { recursive: true, force: true });
    copyTree(srcDir, BIN_DIR);
    if (platform !== "win32") {
      try { fs.chmodSync(binDest, 0o755); } catch (e) {}
    }
    console.log("ikili yerleştirildi: " + binDest);
  } else {
    console.log("atla (var): " + binDest);
  }

  // _download ara dosyaları (arşiv + açılmış kopya) pakete GİRMEZ; temizle.
  fs.rmSync(DL_DIR, { recursive: true, force: true });
  console.log("Piper ikilisi hazır: " + PIPER_DIR + " (ses dosyası bilinçli olarak yok — lisans notuna bakın)");
}

main().catch((e) => {
  console.error("prepare-piper hatası:", e && e.message ? e.message : e);
  process.exit(1);
});
