// Kökteki güncel uygulama dosyalarını www/ altına kopyalar (Capacitor webDir).
// Yalnızca uygulamanın kendi dosyaları kopyalanır; hiçbir şey silinmez.
// www/ altındaki derlenmiş varlıklar (css/tailwind.css, fonts, js/lucide.js, leaflet) korunur.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.join(ROOT, "src", "app");
const WWW = path.join(ROOT, "www");

export const APP_JS = [
  "ai-fab.js",
  "auth.js",
  "automation-engine.js",
  "automation-worker-storage.js",
  "automation-worker-ha-bridge.js",
  "cloud-sync.js",
  "cloud-config.js",
  "data.js",
  "demo-preview.js",
  "desktop.js",
  "desktop-rail.js",
  "device-controls.js",
  "lan-connectors.js",
  "integrations-page.js",
  "pair-page.js",
  "profile-page.js",
  "nexus-leave-home-summary-page.js",
  "scene-page-icons.js",
  "nexus-board-page.js",
  "nexus-logs-page.js",
  "nexus-services-page.js",
  "nexus-smart-app-detail-page.js",
  "nexus-orders-page.js",
  "nexus-home-schedule-page.js",
  "nexus-movie-mode-page.js",
  "nexus-air-quality-page.js",
  "nexus-carplay-page.js",
  "nexus-ai-protect-page.js",
  "nexus-guest-mode-page.js",
  "nexus-home-network-page.js",
  "nexus-cards-page.js",
  "nexus-forgot-password-page.js",
  "nexus-energy-devices-page.js",
  "nexus-dnd-config.js",
  "nexus-dnd-page.js",
  "nexus-menu-config.js",
  "nexus-menu-page.js",
  "nexus-web-guard.js",
  "nexus-web-page.js",
  "nexus-homekit-platform.js",
  "nexus-homekit-desktop-bridge.js",
  "nexus-homekit-page.js",
  "nexus-room-scenes-storage.js",
  "nexus-room-scenes-page.js",
  "nexus-room-scenes-icons.js",
  "nexus-feedback-page.js",
  "nexus-instant-notifications-page.js",
  "nexus-instant-notifications-push.js",
  "nexus-scenario-settings-compat.js",
  "nexus-scenario-settings-page.js",
  "nexus-setup-code-config.js",
  "nexus-setup-code-page.js",
  "nexus-multi-video-page.js",
  "nexus-multi-video-icons.js",
  "nexus-onboarding-page.js",
  "nexus-onboarding-mockups.js",
  "nexus-billing-page.js",
  "nexus-messages-page.js",
  "nexus-device-updates-page.js",
  "nexus-device-updates-toast.js",
  "nexus-device-page.js",
  "nexus-map-page.js",
  "nexus-discover-hydrate.js",
  "nexus-discover-icons.js",
  "nexus-discover-page.js",
  "nexus-lighting-master-page.js",
  "nexus-lighting-master-icons.js",
  "nexus-siri-platform.js",
  "nexus-siri-storage.js",
  "nexus-siri-shortcuts-page.js",
  "nexus-energy-strategy-page.js",
  "nexus-energy-page.js",
  "nexus-energy-metrics.js",
  "nexus-register-oauth.js",
  "nexus-register-icons.js",
  "nexus-register-password.js",
  "nexus-register-page.js",
  "nexus-user-info-page.js",
  "nexus-skills-page.js",
  "nexus-plus-page.js",
  "nexus-scan-page.js",
  "nexus-program-page.js",
  "nexus-pair-page.js",
  "nexus-account-security-page.js",
  "nexus-chat-config.js",
  "nexus-chat-page.js",
  "nexus-home-hydrate.js",
  "nexus-home-page.js",
  "nexus-smart-config.js",
  "nexus-smart-hydrate.js",
  "nexus-smart-page.js",
  "skills-page.js",
  "household-page.js",
  "family-chat-page.js",
  "lan-mqtt.js",
  "quick-scenes.js",
  "setup-codes.js",
  "i18n.js",
  "language-picker.js",
  "lang-en.js",
  "nexus-assistant.js",
  "nexus-feedback.js",
  "sheet-gestures.js",
  "sheet-focus.js",
  "smart-card-detail-state.js",
  "smart-scene-page.js",
  "supported-devices.js",
  "theme.js",
  "command-palette.js",
  "event-bridge.js",
  "nexus-dialog.js",
  "nexus-undo.js",
  "nexus-select.js",
  "notify.js",
  "push.js",
  "nexus-voice.js",
  "nexus-speech.js",
  "nexus-energy-plan.js",
  "household-cloud.js",
  "app-version.js",
  "update-check.js",
  "settings-diagnostics.js",
  "settings-page.js",
  "settings-remote-page.js",
  "login-page.js",
  "security-mode.js",
  "location-trigger.js",
  "energy-strategies.js",
];
export const APP_FILES = [
  "index.html",
  "logos.json",
  "logo.png",
  "siri-logo.png",
  "favicon.ico",
  "sw.js",
  "firebase-messaging-sw.js",
  "manifest.webmanifest",
  "automation-worker.html",
];
export const APP_DIRS = ["css", "fonts", "js", "assets", "icons", "leaflet"];

function copy(src, dst) {
  if (!fs.existsSync(src)) return 0;
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    let n = 0;
    for (const name of fs.readdirSync(src)) n += copy(path.join(src, name), path.join(dst, name));
    return n;
  }
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return 1;
}

let n = 0;
const mirroredFiles = [];
for (const f of fs.readdirSync(APP)) {
  // lang-<kod>.js topluluk sözlükleri kendiliğinden gelir (docs/TRANSLATING.md); listeye eklenmesi gerekmez.
  if (
    /^nexus-.*\.html$/.test(f) ||
    /^lang-[a-z]{2,3}(-[A-Za-z]{2,4})?\.js$/.test(f) ||
    APP_FILES.includes(f) ||
    APP_JS.includes(f)
  ) {
    n += copy(path.join(APP, f), path.join(WWW, f));
    mirroredFiles.push(f);
  }
}
for (const d of APP_DIRS) n += copy(path.join(ROOT, d), path.join(WWW, d));

// Service worker sürümü: SHELL içeriğinin hash'i hem src/app/sw.js hem www/sw.js'e
// aynı damga olarak yazılır (bayt özdeşliği korunur; elle sürüm unutma riski biter).
import { createHash } from "node:crypto";
function stampSwVersion() {
  const swPath = path.join(WWW, "sw.js");
  if (!fs.existsSync(swPath)) return;
  const text = fs.readFileSync(swPath, "utf8");
  const m = text.match(/var SHELL = \[([\s\S]*?)\];/);
  if (!m) return;
  const entries = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  const hash = createHash("sha256");
  for (const entry of entries) {
    const f = path.join(WWW, entry);
    hash.update(entry + "\n");
    if (fs.existsSync(f)) {
      const contents = fs.readFileSync(f);
      // Git checks out text files with platform-specific line endings. Hash
      // their canonical LF form so Windows and Linux produce the same stamp.
      if (/\.(?:css|html|js)$/i.test(entry)) {
        hash.update(contents.toString("utf8").replace(/\r\n?/g, "\n"));
      } else {
        hash.update(contents);
      }
    }
    hash.update("\n");
  }
  const stamp = "nexus-shell-" + hash.digest("hex").slice(0, 12);
  const stamped = text.replace(/nexus-shell-(__NEXUS_SW_VERSION__|[0-9a-f]{12})/g, stamp);
  if (stamped === text && !/nexus-shell-[0-9a-f]{12}/.test(text)) {
    console.log("UYARI: sw.js sürüm damgası bulunamadı, atlandı");
    return;
  }
  fs.writeFileSync(swPath, stamped);
  const srcSw = path.join(APP, "sw.js");
  const srcText = fs
    .readFileSync(srcSw, "utf8")
    .replace(/nexus-shell-(__NEXUS_SW_VERSION__|[0-9a-f]{12})/g, stamp);
  fs.writeFileSync(srcSw, srcText);
}
stampSwVersion();

// iOS kabuğu (tek kaynak ilkesi): www/ içeriğinin tamamı ios/App/App/public'e
// aynalanır — cap sync ios bir macOS/Xcode gerektirdiğinden Windows'ta yapılamaz.
// Aynalanma sil-kopyala: eski varlık kalıntısı bırakmaz (android cap sync ile aynı içerik).
const IOS_PUBLIC = path.join(ROOT, "ios", "App", "App", "public");
if (fs.existsSync(path.join(ROOT, "ios", "App", "App"))) {
  fs.rmSync(IOS_PUBLIC, { recursive: true, force: true });
  fs.mkdirSync(IOS_PUBLIC, { recursive: true });
  let i = 0;
  for (const name of fs.readdirSync(WWW)) {
    if (name === "public") continue; // tanıtım sitesi iOS paketine girmez
    i += copy(path.join(WWW, name), path.join(IOS_PUBLIC, name));
  }
  console.log(`iOS kabuğu güncellendi: ${i} dosya (ios/App/App/public)`);
}

// Android kabuğu (tek kaynak ilkesi): aynı içerik android/app/src/main/assets/public'e
// aynalanır. Normalde `cap sync android` yapar; ama o Capacitor CLI + Android toolchain
// ister ve CI/Windows makinelerinde her zaman çalışmıyor. Bu adım olmadan Android aynası
// sessizce bayatlıyordu (30 dosya geride kaldı: auth.js hidrasyonu, maskable ikonlar,
// nexus-ui.css). Sil-kopyala: eski varlık kalıntısı bırakmaz.
const ANDROID_PUBLIC = path.join(ROOT, "android", "app", "src", "main", "assets", "public");
if (fs.existsSync(path.join(ROOT, "android", "app", "src", "main", "assets"))) {
  fs.rmSync(ANDROID_PUBLIC, { recursive: true, force: true });
  fs.mkdirSync(ANDROID_PUBLIC, { recursive: true });
  let a = 0;
  for (const name of fs.readdirSync(WWW)) {
    if (name === "public") continue; // tanıtım sitesi Android paketine girmez
    a += copy(path.join(WWW, name), path.join(ANDROID_PUBLIC, name));
  }
  console.log(`Android kabuğu güncellendi: ${a} dosya (android/app/src/main/assets/public)`);
}

// Masaüstü kabuğu (tek kaynak ilkesi): desktop/app, Electron'un yüklediği kopyadır.
// Uygulamanın güncel HTML/JS dosyaları dahil edilir. Kabuğun kendi yapılandırması korunur.
const DESKTOP_APP = path.join(ROOT, "desktop", "app");
if (fs.existsSync(DESKTOP_APP)) {
  let d = 0;
  const assetDirs = ["icons", "css", "fonts", "assets", "js"];
  for (const dir of assetDirs) {
    const from = path.join(WWW, dir);
    if (!fs.existsSync(from)) continue;
    d += copy(from, path.join(DESKTOP_APP, dir));
  }
  for (const name of fs.readdirSync(WWW)) {
    if (!/\.(png|webp|svg|ico|webmanifest)$/i.test(name)) continue;
    d += copy(path.join(WWW, name), path.join(DESKTOP_APP, name));
  }
  // APP_FILES (index.html, sw.js, manifest...) da tek kaynaktan gelir: repo-source
  // bekçisi masaüstü kabuğunun src/app ile bayt özdeş olmasını şart koşar. cloud-config.js
  // kabuğa özgü üretilen dosyadır, aynalanmaz.
  for (const name of mirroredFiles) {
    if (name === "cloud-config.js") continue;
    const from = path.join(WWW, name);
    if (!fs.existsSync(from)) continue;
    d += copy(from, path.join(DESKTOP_APP, name));
  }
  console.log(`Masaüstü varlıkları güncellendi: ${d} dosya (desktop/app)`);
}
console.log(`www güncellendi: ${n} dosya kopyalandı`);
