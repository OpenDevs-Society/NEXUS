// NEXUS — masaüstü uygulaması (Windows, macOS, Linux)
//
// Telefon uygulamasıyla aynı ekranları (nexus-*.html) çevrimdışı olarak paketler ve
// geniş ekranda masaüstü düzeninde açar. Ek olarak masaüstüne özgü bir köprü sağlar:
//   - Yerel ağ HTTP istekleri (CORS/mixed-content yok)  → Shelly, WLED, Tasmota, ESPHome, Hue
//   - Yerel ağ TCP istekleri                             → TP-Link Kasa, Yeelight
//   - Bilgisayarın yerel alt ağını bulma                  → otomatik cihaz taraması
// Güvenlik: köprü yalnızca özel ağ adreslerine (192.168.x, 10.x, 172.16-31.x, link-local,
// localhost) izin verir; uygulama içeriği izole bağlamda, Node erişimi olmadan çalışır.
//
// Arka planda çalışma: pencere kapatılınca uygulama tepsi simgesine gizlenir ve çalışmaya
// devam eder (akıllı ev asistanı). Tepsi menüsünden: gösterme, "kapatınca arka planda
// çalış" seçeneği, bilgisayarla başlatma (Windows/macOS), yeniden başlatma ve tam çıkış.

const {
  app,
  BrowserWindow,
  Menu,
  shell,
  ipcMain,
  protocol,
  net,
  nativeTheme,
  dialog,
  Tray,
  Notification,
  screen,
  globalShortcut,
  session,
  nativeImage,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const http = require("node:http");
const tcp = require("node:net");
const dgram = require("node:dgram");
const { pathToFileURL } = require("node:url");
const {
  MENU_STRINGS,
  localize,
  formatDevicesStatus,
  isSupportedLanguage,
} = require("./i18n.cjs");

const APP_DIR = path.join(__dirname, "app");
const SCHEME = "nexus";
const PAGES = {
  home: "nexus-home.html",
  pair: "nexus-pair.html",
  messages: "nexus-messages.html",
  settings: "nexus-settings.html",
  chat: "nexus-chat.html",
};
function pageFromArgv(argv) {
  const a = (argv || []).find((x) => typeof x === "string" && x.startsWith("--go="));
  const key = a ? a.slice(5) : "";
  return Object.prototype.hasOwnProperty.call(PAGES, key) ? PAGES[key] : null;
}
const launchPage = pageFromArgv(process.argv);
const START_URL = `${SCHEME}://app/${launchPage || "index.html"}`;

app.setName("NEXUS");
// Geliştirme çalıştırması (`npm start`, çıplak electron.exe) ayrı kimlik kullanır: aynı kimliği paylaşan
// bir "Electron.lnk" kısayolu oluşursa Windows kurulu NEXUS'u görev çubuğunda/bildirimlerde "Electron" gösterir.
// Microsoft Store paketi: güncellemeyi Store yapar (pakette app-update.yml yoktur), paketli uygulamanın
// yazdığı "Run" kaydı Windows açılışında çalışmaz ve uygulama kimliğini (AppUserModelID) paket verir.
// Kimliği elle değiştirmek bildirimleri paketten koparır.
const STORE_BUILD = !!process.windowsStore;
const WINDOWS_APP_ID = app.isPackaged ? "app.nexus.desktop" : "app.nexus.desktop.dev";
if (process.platform === "win32" && !STORE_BUILD) app.setAppUserModelId(WINDOWS_APP_ID);

// Windows bildirimleri uygulama adını/simgesini AppUserModelID kaydından okur. Kısayol bu kimliği
// taşımıyorsa (taşınmış/elle oluşturulmuş kısayol, portable çalıştırma) Windows varsayılan simge gösterir.
// Kaydı HKCU'ya yazarız; yönetici yetkisi gerekmez, yazılamazsa bildirimler yine çalışır.
function registerWindowsToastIdentity() {
  if (process.platform !== "win32" || STORE_BUILD) return;
  try {
    const png = path.join(app.getPath("userData"), "toast-icon.png");
    const src = nativeImage.createFromPath(path.join(__dirname, "resources", "icon.png"));
    if (!src.isEmpty()) fs.writeFileSync(png, src.resize({ width: 128, height: 128 }).toPNG());
    const key = "HKCU\\Software\\Classes\\AppUserModelId\\" + WINDOWS_APP_ID;
    const add = (name, value) =>
      require("node:child_process").execFile(
        "reg",
        ["add", key, "/v", name, "/t", "REG_SZ", "/d", value, "/f"],
        { windowsHide: true, timeout: 5000 },
        () => {},
      );
    add("DisplayName", "NEXUS");
    if (fs.existsSync(png)) add("IconUri", png);
  } catch {
    /* kayıt yazılamazsa varsayılan davranış sürer */
  }
}

protocol.registerSchemesAsPrivileged([
  {
    scheme: SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

// ---------- Tek örnek ----------
if (!app.requestSingleInstanceLock()) {
  // Kilodu alan örnek değil. app.quit() burada yeterli değil: modülün geri kalanı
  // (whenReady → pencere + tray + global kısayol) çalışmaya devam ediyor, yani iki
  // simge birden kurulabiliyordu. Kaybeden süreç derhal sonlanır.
  app.quit();
  process.exit(0);
}

let win = null;

// ---------- Pencere boyutu hatırlama ----------
const stateFile = () => path.join(app.getPath("userData"), "window-state.json");
function loadBounds() {
  try {
    return JSON.parse(fs.readFileSync(stateFile(), "utf8"));
  } catch {
    return null;
  }
}
function saveBounds() {
  if (!win || win.isDestroyed()) return;
  try {
    const b = win.getNormalBounds();
    fs.writeFileSync(stateFile(), JSON.stringify({ ...b, maximized: win.isMaximized() }));
  } catch {
    /* yazılamazsa sorun değil */
  }
}

// ---------- Dil tespiti ve çok dilli metinler ----------
// app.getLocale / getSystemLocale / getPreferredSystemLanguages YALNIZCA app hazır
// olduktan sonra çağrılabilir; önce çağrılırsa Electron fırlatır:
//   "app.getSystemLocale() can only be called after app is ready"
// detectLang modül yüklenirken de çalışıyor (uiLang'ın başlangıç değeri), bu yüzden
// hiçbir çağrı fırlatmamalı — 1.0.26'da tam bu yüzden Windows kurulumu açılışta çöktü.
// Hazır değilken Node/Chromium'un her zaman verdiği Intl yereli + saat dilimi kullanılır;
// whenReady içinde (aşağıda) tam API ile bir kez daha tespit edilir.
function appTag(fn) {
  if (typeof fn !== "function") return "";
  try {
    return String(fn.call(app) || "");
  } catch {
    return "";
  }
}
function detectLang() {
  let ready = false;
  try {
    ready = typeof app.isReady === "function" && !!app.isReady();
  } catch {
    ready = false;
  }
  const tags = [];
  if (ready) {
    tags.push(appTag(app.getLocale), appTag(app.getSystemLocale));
    try {
      if (typeof app.getPreferredSystemLanguages === "function")
        tags.push(...(app.getPreferredSystemLanguages() || []));
    } catch {
      /* hazır değilse/desteklenmiyorsa tahmin yeterli */
    }
  }
  try {
    tags.push(Intl.DateTimeFormat().resolvedOptions().locale || "");
  } catch {
    /* ICU yok */
  }
  if (/^(tr|az|kk|uz|ky|tk|tt|ba|crh|gag)\b/i.test(tags[0] || "")) return "tr";
  if (tags.some((t) => /[-_](TR|AZ|KZ|UZ|KG|TM)\b/i.test(t || ""))) return "tr";
  let tz = "";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch (e) {
    /* bilinmiyor */
  }
  if (
    /^(Europe\/Istanbul|Asia\/Istanbul|Asia\/Famagusta|Asia\/Baku|Asia\/(Almaty|Qyzylorda|Aqtobe|Aqtau|Atyrau|Oral|Qostanay)|Asia\/(Tashkent|Samarkand)|Asia\/Bishkek|Asia\/(Ashgabat|Ashkhabad)|Turkey)$/.test(
      tz,
    )
  )
    return "tr";
  if (tags.some((t) => /^tr\b/i.test(t || ""))) return "tr";
  for (const tag of tags) {
    if (!tag) continue;
    const clean = String(tag).replace("_", "-");
    const code = clean.split("-")[0].toLowerCase();
    if (/^pt-br$/i.test(clean)) return "pt-BR";
    if (/^zh-(cn|sg|hans)/i.test(clean)) return "zh-Hans";
    if (/^zh-(tw|hk|mo|hant)/i.test(clean)) return "zh-Hant";
    if (isSupportedLanguage(code) && code !== "en") return code;
  }
  return "en";
}
const COUNTRY_TO_LANG = {
  TR: 'tr', AZ: 'tr', KZ: 'tr', UZ: 'tr', KG: 'tr', TM: 'tr', CY: 'tr',
  DE: 'de', AT: 'de', CH: 'de', LI: 'de',
  FR: 'fr', BE: 'fr', MC: 'fr',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es',
  IT: 'it', SM: 'it', VA: 'it',
  PT: 'pt-BR', BR: 'pt-BR',
  RU: 'ru', BY: 'ru', UA: 'uk', PL: 'pl', CZ: 'cs', SK: 'sk', BG: 'bg',
  NL: 'nl', SE: 'sv', NO: 'nb', DK: 'da', FI: 'fi',
  JP: 'ja', KR: 'ko', CN: 'zh-Hans', TW: 'zh-Hant', HK: 'zh-Hant',
  SA: 'ar', AE: 'ar', EG: 'ar',
  US: 'en', GB: 'en', CA: 'en', AU: 'en', NZ: 'en', IE: 'en',
};

function asyncCheckGeoCountry() {
  try {
    const s = loadDesktopSettings();
    if (s.uiLangManual) return;
    const https = require('node:https');
    const req = https.get('https://nexus-smarthome.pages.dev/cdn-cgi/trace', { timeout: 3500 }, (res) => {
      let data = '';
      res.on('data', (c) => { data += c; });
      res.on('end', () => {
        const m = data.match(/\bloc=([A-Z]{2})\b/i);
        if (!m || !m[1]) return;
        const cc = m[1].toUpperCase();
        const target = COUNTRY_TO_LANG[cc] || 'en';
        if (target && isSupportedLanguage(target) && target !== uiLang) {
          uiLang = target;
          persistDesktopSettings({ uiLang: target });
          try {
            if (win && !win.isDestroyed()) win.webContents.send('app:language', target);
          } catch {}
          try {
            updateTrayMenu();
          } catch {}
        }
      });
    });
    req.on('error', () => {});
    req.on('timeout', () => { req.destroy(); });
  } catch {}
}

let uiLang = detectLang();
const L = (tr, en) => localize(uiLang, tr, en);

// ---------- Arka planda çalışma / tepsi ayarları ----------
// Akıllı ev asistanı olduğu için uygulama pencere kapatılsa da çalışmaya devam eder
// (tepsi simgesine gizlenir). Davranış tepsi menüsünden ve menü çubuğundan yönetilir.
const desktopSettingsFile = () => path.join(app.getPath("userData"), "desktop-settings.json");
function loadDesktopSettings() {
  try {
    return JSON.parse(fs.readFileSync(desktopSettingsFile(), "utf8"));
  } catch {
    return {};
  }
}
function persistDesktopSettings(patch) {
  try {
    fs.writeFileSync(desktopSettingsFile(), JSON.stringify({ ...loadDesktopSettings(), ...patch }));
  } catch {
    /* kota */
  }
}
let backgroundRun = loadDesktopSettings().backgroundRun !== false; // varsayılan: açık
let tray = null;
let trayBalloonShown = false;
let automationWorker = null;

// Otomasyon arka plan çalışanı (issue #24): gizli pencerede automation-worker.html
// çalışır. Kullanıcı pencereyi kapatsa da uygulama tepside olduğu sürece zaman
// tetikleyicili otomasyonlar değerlendirilmeye devam eder. Görünür pencere ile
// sahiplik, sayfanın localStorage kalp atışı ile paylaşılır; ikisi aynı anda
// çalıştırmaz. Sekme kısıtlaması (arka planda zamanlayıcı yavaşlatma) kapatılır.
function createAutomationWorker() {
  try {
    automationWorker = new BrowserWindow({
      show: false,
      skipTaskbar: true,
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        backgroundThrottling: false,
        spellcheck: false,
      },
    });
    automationWorker.loadURL(`${SCHEME}://app/automation-worker.html`);
    automationWorker.on("closed", () => {
      automationWorker = null;
    });
  } catch {
    /* protokol/pencere hazır değilse sessiz geç */
  }
}

function showMainWindow() {
  if (!win || win.isDestroyed()) {
    createWindow();
    return;
  }
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function showPage(page) {
  showMainWindow();
  if (win && !win.isDestroyed()) {
    win.loadURL(`${SCHEME}://app/${page}`);
  }
}

function quitApp() {
  app.isQuitting = true;
  app.quit();
}

function restartApp() {
  app.isQuitting = true;
  app.relaunch();
  app.quit();
}

// Bilgisayarla başlarken pencere açılmaz: uygulama doğrudan tepsiye iner (--hidden).
const LOGIN_ARGS = ["--hidden"];
function setOpenAtLogin(on) {
  try {
    app.setLoginItemSettings({ openAtLogin: !!on, openAsHidden: true, args: LOGIN_ARGS });
  } catch {
    /* platform desteklemiyorsa */
  }
}
function getOpenAtLogin() {
  try {
    return !!app.getLoginItemSettings({ args: LOGIN_ARGS }).openAtLogin;
  } catch {
    return false;
  }
}
// macOS'ta getLoginItemSettings() hazır değilken fırlatıyor ("can only be called
// after app is ready"). Bu değer yalnızca pencere kurulurken okunuyor (aşağıda
// ready-to-show), o yüzden tembel tutuluyor: modül yüklenirken çağrılırsa macOS
// kurulumu da açılışta çökerdi.
function wasOpenedAsHidden() {
  try {
    return !!(app.getLoginItemSettings() || {}).wasOpenedAsHidden;
  } catch {
    return false;
  }
}
const isStartHidden = () =>
  process.argv.includes("--hidden") || (process.platform === "darwin" && wasOpenedAsHidden());

let lastTrayStatus = null;

// Menü simgeleri (resources/tray/*.png, 32 px; menüde 16 px). nativeImage asar içinden okur; dosya yoksa simgesiz kalır.
const trayIconCache = {};
function trayIcon(name) {
  if (trayIconCache[name] !== undefined) return trayIconCache[name];
  let img = null;
  try {
    const raw = nativeImage.createFromPath(path.join(__dirname, "resources", "tray", `${name}.png`));
    if (raw && !raw.isEmpty()) img = raw.resize({ width: 16, height: 16 });
  } catch {
    /* simge yoksa menü simgesiz çalışır */
  }
  trayIconCache[name] = img;
  return img;
}

function trayTemplate() {
  const items = [];
  if (lastTrayStatus && lastTrayStatus.devices > 0) {
    items.push({
      label: formatDevicesStatus(lastTrayStatus.devices, lastTrayStatus.on, uiLang),
      icon: trayIcon("status") || undefined,
      enabled: false,
    });
    items.push({ type: "separator" });
  }

  items.push(
    { label: L("NEXUS'u Aç", "Open NEXUS"), icon: trayIcon("open") || undefined, click: showMainWindow, default: true },
    { label: L("Ev", "Home"), icon: trayIcon("home") || undefined, click: () => showPage(PAGES.home) },
    { label: L("Cihaz Ekle", "Add device"), icon: trayIcon("pair") || undefined, click: () => showPage(PAGES.pair) },
    { label: L("Mesaj Merkezi", "Message center"), icon: trayIcon("messages") || undefined, click: () => showPage(PAGES.messages) },
    { label: L("Ayarlar", "Settings"), icon: trayIcon("settings") || undefined, click: () => showPage(PAGES.settings) },
    { type: "separator" },
    {
      label: L("Kapatıldığında arka planda çalış", "Keep running in background when closed"),
      type: "checkbox",
      checked: backgroundRun,
      click: (item) => {
        backgroundRun = item.checked;
        persistDesktopSettings({ backgroundRun });
      },
    },
  );
  // Otomatik başlangıç Windows/macOS'ta anlamlı ve Electron destekli; Linux'ta yok.
  if (process.platform !== "linux" && !STORE_BUILD) {
    items.push({
      label: L("Bilgisayar açıldığında otomatik başlat", "Launch on system startup"),
      type: "checkbox",
      checked: getOpenAtLogin(),
      click: (item) => setOpenAtLogin(item.checked),
    });
  }
  items.push(
    { type: "separator" },
    { label: L("Yeniden Başlat", "Restart"), icon: trayIcon("restart") || undefined, click: restartApp },
    { label: L("Tamamen Çıkış", "Quit Completely"), icon: trayIcon("quit") || undefined, click: quitApp },
  );
  return items;
}

function updateTrayMenu() {
  if (tray) tray.setContextMenu(Menu.buildFromTemplate(trayTemplate()));
}

function hideToTray() {
  if (!tray) createTray();
  if (win && !win.isDestroyed()) win.hide();
  if (trayBalloonShown) return;
  trayBalloonShown = true;
  const notifTitle = L("Arka Planda Çalışıyor", "Running in Background");
  const notifBody = L(
    "Cihaz bağlantıları ve otomasyonlar aktif. Açmak için simgeye tıklayın.",
    "Automations and device links stay active. Click icon to reopen.",
  );
  try {
    if (Notification.isSupported()) {
      const n = new Notification({
        title: notifTitle,
        body: notifBody,
        icon: process.platform === "win32" ? undefined : notificationIcon() || undefined,
        silent: false,
      });
      n.on("click", () => showMainWindow());
      n.show();
    } else if (process.platform === "win32" && tray && tray.displayBalloon) {
      tray.displayBalloon({
        icon: resolveTrayIcon() || undefined,
        title: notifTitle,
        content: notifBody,
      });
    }
  } catch {
    /* bildirim gösterilemezse sorun değil */
  }
}

// nexusEvents[].type → resources/notify/<ad>.png (scripts/gen-notify-icons.mjs). Bilinmeyen/boş tür ikon almaz.
const EVENT_ICON_BY_TYPE = {
  automation: "automation",
  scene: "scene",
  energy: "energy",
  security: "security",
  emergency: "emergency",
  weather: "weather",
  location: "location",
  family: "family",
  info: "info",
  remote: "info",
};
function eventTypeIcon(type) {
  try {
    const name = Object.prototype.hasOwnProperty.call(EVENT_ICON_BY_TYPE, type) ? EVENT_ICON_BY_TYPE[type] : "";
    if (!name) return null;
    const img = nativeImage.createFromPath(path.join(__dirname, "resources", "notify", `${name}.png`));
    return img && !img.isEmpty() ? img : null;
  } catch {
    return null;
  }
}

// Bildirim simgesi: yol metni yerine nativeImage verilir. Paket içindeki (asar) bir dosya yolunu işletim sistemi
// okuyamaz ve bildirim varsayılan simgeyle çıkar; nativeImage asar içinden okur ve bildirime gömer.
function notificationIcon() {
  try {
    const png = nativeImage.createFromPath(path.join(__dirname, "resources", "icon.png"));
    if (png && !png.isEmpty()) return png;
  } catch {}
  return resolveTrayIcon();
}

function resolveTrayIcon() {
  const icoPath = path.join(__dirname, "resources", "icon.ico");
  const pngPath = path.join(__dirname, "resources", "icon.png");
  if (process.platform === "win32" && fs.existsSync(icoPath)) {
    try {
      return nativeImage.createFromPath(icoPath);
    } catch {}
  }
  if (fs.existsSync(pngPath)) {
    try {
      return nativeImage.createFromPath(pngPath);
    } catch {}
  }
  if (fs.existsSync(icoPath)) {
    try {
      return nativeImage.createFromPath(icoPath);
    } catch {}
  }
  return null;
}

function createTray() {
  // macOS'ta dock zaten uygulamayı canlı tutar; tepsi Windows/Linux davranışıdır.
  if (process.platform === "darwin") return;
  if (tray) return;
  try {
    const iconImg = resolveTrayIcon();
    if (!iconImg || iconImg.isEmpty()) return;
    tray = new Tray(iconImg);
    tray.setToolTip("NEXUS");
    updateTrayMenu();
    tray.on("click", () => {
      if (win && !win.isDestroyed() && win.isVisible() && win.isFocused()) hideToTray();
      else showMainWindow();
    });
    tray.on("double-click", () => {
      showMainWindow();
    });
  } catch (e) {
    // Tepsi oluşturulamazsa (ortam desteklemiyorsa) uygulama klasik davranışa döner.
    tray = null;
  }
}

// ---------- Özel ağ adresi denetimi ----------
function isPrivateHost(host) {
  const h = String(host || "")
    .replace(/^\[|\]$/g, "")
    .toLowerCase();
  if (h === "localhost" || h === "::1" || h === "255.255.255.255") return true;
  if (/\.local$/.test(h)) return true; // mDNS adları (shelly-xxxx.local)
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return /^fe80:|^fc|^fd/.test(h);
  const [a, b] = [Number(m[1]), Number(m[2])];
  return (
    a === 10 ||
    a === 127 ||
    (a === 192 && b === 168) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 169 && b === 254) ||
    (a === 100 && b >= 64 && b <= 127) || // CGNAT / Tailscale: VPN ile uzak erişim adresi
    (a === 255 && b === 255)
  );
}

// ---------- Köprü: yerel ağ HTTP ----------
ipcMain.handle("lan:http", (_e, opts) => new Promise((resolve, reject) => {
  let url;
  try { url = new URL(opts.url); } catch { return reject(new Error("geçersiz adres")); }
  if (url.protocol !== "http:" || !isPrivateHost(url.hostname)) return reject(new Error("yalnızca yerel ağ adreslerine izin verilir"));
  // bodyBytes / binary: Tapo KLAP gibi ikili gövdeli protokoller için (bayt dizisi gönderir, bayt dizisi + başlıklar döner).
  const body = Array.isArray(opts.bodyBytes) ? Buffer.from(opts.bodyBytes) : opts.body == null ? null : Buffer.from(String(opts.body));
  const req = http.request(url, {
    method: opts.method || "GET",
    headers: { ...(opts.headers || {}), ...(body ? { "Content-Length": body.length } : {}) },
    timeout: Math.min(Number(opts.timeoutMs) || 2500, 15000),
  }, (res) => {
    const chunks = [];
    let size = 0;
    res.on("data", (c) => { size += c.length; if (size > 2 * 1024 * 1024) req.destroy(new Error("yanıt çok büyük")); else chunks.push(c); });
    res.on("end", () => {
      const all = Buffer.concat(chunks);
      if (opts.binary) resolve({ status: res.statusCode, bytes: Array.from(all), headers: res.headers });
      else resolve({ status: res.statusCode, text: all.toString("utf8") });
    });
  });
  req.on("timeout", () => req.destroy(new Error("zaman aşımı")));
  req.on("error", (err) => reject(new Error(err.message)));
  if (body) req.write(body);
  req.end();
}));

// ---------- Köprü: yerel ağ TCP (Kasa 9999, Yeelight 55443, Tuya Local 6668) ----------
const TCP_PORTS = new Set([9999, 55443, 6668]);
ipcMain.handle(
  "lan:tcp",
  (_e, opts) =>
    new Promise((resolve, reject) => {
      const port = Number(opts.port);
      if (!isPrivateHost(opts.host) || !TCP_PORTS.has(port))
        return reject(new Error("izin verilmeyen hedef"));
      const sock = tcp.createConnection({ host: opts.host, port });
      const timeout = Math.min(Number(opts.timeoutMs) || 2500, 15000);
      const chunks = [];
      let done = false;
      const finish = (fn, v) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        sock.destroy();
        fn(v);
      };
      const timer = setTimeout(() => finish(reject, new Error("zaman aşımı")), timeout);
      sock.on("connect", () => {
        if (opts.bytes) sock.write(Buffer.from(opts.bytes));
        else sock.write(String(opts.text || ""));
      });
      sock.on("data", (c) => {
        chunks.push(c);
        const all = Buffer.concat(chunks);
        if (opts.lengthPrefixed && all.length >= 4 && all.length >= 4 + all.readUInt32BE(0))
          finish(resolve, Array.from(all));
        if (opts.untilNewline && all.includes(10)) finish(resolve, all.toString("utf8"));
      });
      sock.on("end", () => {
        const all = Buffer.concat(chunks);
        finish(resolve, opts.bytes ? Array.from(all) : all.toString("utf8"));
      });
      sock.on("error", (err) => finish(reject, new Error(err.message)));
    }),
);

// ---------- Köprü: Tuya yerel protokolü için oturumlu TCP (6668; 3.4 oturum anahtarı el sıkışması aynı bağlantıda ilerler) ----------
// Çerçeve: 000055aa | seq | cmd | uzunluk(4) | ... ; toplam = 16 + uzunluk. Köprü yalnızca çerçeveyi keser, içeriğe bakmaz (şifreleme web katmanında).
const tuyaSessions = new Map();
let tuyaSessionSeq = 0;
function tuyaDrain(s) {
  while (s.buf.length >= 16) {
    if (s.buf.readUInt32BE(0) !== 0x000055aa) { s.buf = Buffer.alloc(0); return; }
    const total = 16 + s.buf.readUInt32BE(12);
    if (total > 65536) { s.buf = Buffer.alloc(0); return; }
    if (s.buf.length < total) return;
    const frame = s.buf.subarray(0, total);
    s.buf = s.buf.subarray(total);
    const cmd = frame.readUInt32BE(8);
    if (s.waiter && s.waiter.cmds.includes(cmd)) { const w = s.waiter; s.waiter = null; clearTimeout(w.timer); w.resolve(Array.from(frame)); return; }
  }
}
function tuyaClose(id) {
  const s = tuyaSessions.get(id);
  if (!s) return;
  tuyaSessions.delete(id);
  clearTimeout(s.idle);
  if (s.waiter) { clearTimeout(s.waiter.timer); s.waiter.reject(new Error("bağlantı kapandı")); s.waiter = null; }
  s.sock.destroy();
}
ipcMain.handle("lan:tcp-open", (_e, opts) => new Promise((resolve, reject) => {
  const port = Number(opts.port);
  if (!isPrivateHost(opts.host) || port !== 6668 || tuyaSessions.size >= 8) return reject(new Error("izin verilmeyen hedef"));
  const sock = tcp.createConnection({ host: opts.host, port });
  const id = ++tuyaSessionSeq;
  const s = { sock, buf: Buffer.alloc(0), waiter: null, idle: setTimeout(() => tuyaClose(id), 30000) };
  const timer = setTimeout(() => { tuyaClose(id); reject(new Error("zaman aşımı")); }, Math.min(Number(opts.timeoutMs) || 3000, 15000));
  tuyaSessions.set(id, s);
  sock.on("connect", () => { clearTimeout(timer); resolve(id); });
  sock.on("data", (c) => { s.buf = Buffer.concat([s.buf, c]); tuyaDrain(s); });
  sock.on("error", (err) => { clearTimeout(timer); const live = tuyaSessions.has(id); tuyaClose(id); if (!live) return; reject(new Error(err.message)); });
  sock.on("close", () => tuyaClose(id));
}));
ipcMain.handle("lan:tcp-exchange", (_e, opts) => new Promise((resolve, reject) => {
  const s = tuyaSessions.get(Number(opts.id));
  if (!s || s.waiter) return reject(new Error("oturum yok"));
  const cmds = (Array.isArray(opts.untilCmd) ? opts.untilCmd : [opts.untilCmd]).map(Number);
  const timer = setTimeout(() => { s.waiter = null; reject(new Error("zaman aşımı")); }, Math.min(Number(opts.timeoutMs) || 3000, 15000));
  if (opts.noReply) { clearTimeout(timer); if (Array.isArray(opts.bytes) && opts.bytes.length) s.sock.write(Buffer.from(opts.bytes)); return resolve([]); }
  s.waiter = { cmds, timer, resolve, reject };
  if (Array.isArray(opts.bytes) && opts.bytes.length) s.sock.write(Buffer.from(opts.bytes));
  tuyaDrain(s);
}));
ipcMain.handle("lan:tcp-close", (_e, id) => { tuyaClose(Number(id)); return true; });

// ---------- Cihaz sırları: işletim sistemi anahtarlığıyla şifreleme (safeStorage) ----------
function deviceVaultReady(storage) {
  return storage.isEncryptionAvailable() && (process.platform !== "linux" ||
    ["gnome_libsecret", "kwallet", "kwallet5", "kwallet6"].includes(storage.getSelectedStorageBackend()));
}
ipcMain.on("secret:available", (e) => {
  try { e.returnValue = deviceVaultReady(require("electron").safeStorage); } catch { e.returnValue = false; }
});
ipcMain.on("secret:encrypt", (e, text) => {
  try {
    const { safeStorage } = require("electron");
    e.returnValue = deviceVaultReady(safeStorage) ? safeStorage.encryptString(String(text)).toString("base64") : null;
  } catch { e.returnValue = null; }
});
ipcMain.on("secret:decrypt", (e, b64) => {
  try {
    const { safeStorage } = require("electron");
    e.returnValue = safeStorage.decryptString(Buffer.from(String(b64), "base64"));
  } catch { e.returnValue = null; }
});

// ---------- Köprü: MQTT broker'ı için akış TCP (Zigbee2MQTT) ----------
// Broker istediği an PUBLISH gönderebildiği için istek-yanıt değil: gelen baytlar biriktirilir, sayfa
// recv ile (uzun yoklama) alır. Paket çözümü web katmanında (lan-mqtt.js). Yalnızca özel ağ adresleri.
const mqttSessions = new Map();
let mqttSessionSeq = 0;
const MQTT_MAX_BUF = 1024 * 1024;
function mqttClose(id) {
  const s = mqttSessions.get(id);
  if (!s) return;
  mqttSessions.delete(id);
  clearTimeout(s.idle);
  if (s.waiter) { clearTimeout(s.waiter.timer); s.waiter.resolve([]); s.waiter = null; }
  s.sock.destroy();
}
function mqttTouch(id, s) {
  clearTimeout(s.idle);
  s.idle = setTimeout(() => mqttClose(id), 30000);
}
ipcMain.handle("lan:mqtt-open", (_e, opts) => new Promise((resolve, reject) => {
  const port = Number(opts && opts.port) || 1883;
  if (!isPrivateHost(opts && opts.host) || !(port >= 1 && port <= 65535) || mqttSessions.size >= 4) return reject(new Error("izin verilmeyen hedef"));
  const sock = tcp.createConnection({ host: opts.host, port });
  const id = ++mqttSessionSeq;
  const s = { sock, buf: Buffer.alloc(0), waiter: null, closed: false, idle: null };
  mqttTouch(id, s);
  const timer = setTimeout(() => { mqttClose(id); reject(new Error("zaman aşımı")); }, Math.min(Number(opts.timeoutMs) || 4000, 15000));
  mqttSessions.set(id, s);
  let connected = false;
  sock.on("connect", () => { connected = true; clearTimeout(timer); resolve(id); });
  sock.on("data", (c) => {
    s.buf = Buffer.concat([s.buf, c]);
    if (s.buf.length > MQTT_MAX_BUF) { mqttClose(id); return; }
    if (s.waiter) { const w = s.waiter; s.waiter = null; clearTimeout(w.timer); w.resolve(Array.from(s.buf)); s.buf = Buffer.alloc(0); }
  });
  // Bağlanmadan önceki hata açmayı reddeder; sonrası oturumu kapatır (bekleyen recv boş döner, sayfa "bağlantı koptu" der).
  sock.on("error", (err) => { clearTimeout(timer); s.closed = true; mqttClose(id); if (!connected) reject(new Error(err.message)); });
  sock.on("close", () => { s.closed = true; mqttClose(id); });
}));
ipcMain.handle("lan:mqtt-send", (_e, opts) => {
  const s = mqttSessions.get(Number(opts && opts.id));
  if (!s || s.closed) throw new Error("oturum yok");
  mqttTouch(Number(opts.id), s);
  if (Array.isArray(opts.bytes) && opts.bytes.length) s.sock.write(Buffer.from(opts.bytes));
  return true;
});
ipcMain.handle("lan:mqtt-recv", (_e, opts) => new Promise((resolve, reject) => {
  const id = Number(opts && opts.id);
  const s = mqttSessions.get(id);
  if (!s) return reject(new Error("oturum yok"));
  if (s.waiter) return reject(new Error("bekleyen okuma var"));
  mqttTouch(id, s);
  if (s.buf.length) { const out = Array.from(s.buf); s.buf = Buffer.alloc(0); return resolve(out); }
  const timer = setTimeout(() => { s.waiter = null; resolve([]); }, Math.min(Number(opts.timeoutMs) || 3000, 15000));
  s.waiter = { timer, resolve };
}));
ipcMain.handle("lan:mqtt-close", (_e, id) => { mqttClose(Number(id)); return true; });

// ---------- Köprü: SSDP keşfi (yalnızca özel adreslerden gelen yanıtlar) ----------
ipcMain.handle("lan:ssdp", async (_e, opts) => require("./ssdp.cjs").discover(opts || {}));

// ---------- Köprü: Tuya yerel yayınları (UDP 6666/6667, yalnızca dinleme) ----------
// Tuya cihazları kimliklerini, adreslerini ve protokol sürümlerini ağa periyodik olarak yayınlar; paket anahtarsız okunur
// (yerel anahtar bu yayında YOKTUR). Köprü ham paketleri döndürür, ayrıştırma sayfa tarafındadır. Yalnızca özel adreslerden gelenler.
ipcMain.handle("lan:tuya-broadcast", (_e, opts) =>
  new Promise((resolve) => {
    const timeout = Math.min(Math.max(Number(opts && opts.timeoutMs) || 8000, 1000), 15000);
    const seen = new Set();
    const packets = [];
    const socks = [];
    const done = () => {
      clearTimeout(timer);
      for (const s of socks) {
        try {
          s.close();
        } catch {
          /* kapalı */
        }
      }
      resolve(packets);
    };
    const timer = setTimeout(done, timeout);
    let pending = 2;
    const bound = () => {
      pending -= 1;
      if (pending === 0 && !socks.length) done();
    };
    for (const port of [6666, 6667]) {
      const sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
      sock.on("message", (msg, rinfo) => {
        if (!isPrivateHost(rinfo.address) || msg.length > 1024 || packets.length >= 64) return;
        const key = rinfo.address + ":" + msg.toString("hex");
        if (seen.has(key)) return;
        seen.add(key);
        packets.push({ address: rinfo.address, port, hex: msg.toString("hex") });
      });
      sock.once("error", () => {
        try {
          sock.close();
        } catch {
          /* kapalı */
        }
        const i = socks.indexOf(sock);
        if (i !== -1) socks.splice(i, 1);
        bound();
      });
      sock.bind(port, () => {
        socks.push(sock);
        bound();
      });
    }
  }),
);

// ---------- Köprü: IP → MAC (ARP önbelleği; Wake-on-LAN adresini kullanıcıya yazdırmamak için) ----------
// Yalnızca özel IPv4 adresi sorulur; komut sabit argümanlarla çalışır (kabuk yok). Önbellekte yoksa 9. porta (discard)
// boş bir UDP paketi atılır: bu, işletim sisteminin ARP isteği yapmasını sağlar. Uyuyan cihazın MAC'i bulunamaz.
function parseArpMac(text) {
  const m = String(text || "").match(/\b([0-9a-f]{1,2}(?:[:-][0-9a-f]{1,2}){5})\b/i);
  if (!m) return null;
  const mac = m[1].split(/[:-]/).map((x) => x.padStart(2, "0").toLowerCase());
  const joined = mac.join(":");
  if (joined === "ff:ff:ff:ff:ff:ff" || joined === "00:00:00:00:00:00" || (parseInt(mac[0], 16) & 1) === 1) return null;
  return joined;
}
function arpLookupOnce(ip) {
  return new Promise((resolve) => {
    require("node:child_process").execFile("arp", ["-a", ip], { timeout: 4000, windowsHide: true }, (err, stdout) => {
      if (err) return resolve(null);
      const line = String(stdout).split(/\r?\n/).find((l) => l.includes(ip + " ") || l.includes("(" + ip + ")"));
      resolve(line ? parseArpMac(line) : null);
    });
  });
}
ipcMain.handle("lan:arp", async (_e, opts) => {
  const ip = String((opts && opts.host) || "");
  if (!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) || !isPrivateHost(ip) || ip === "255.255.255.255") throw new Error("izin verilmeyen hedef");
  let mac = await arpLookupOnce(ip);
  if (mac) return { mac };
  await new Promise((resolve) => {
    const sock = dgram.createSocket("udp4");
    sock.send(Buffer.alloc(0), 9, ip, () => {
      try { sock.close(); } catch { /* kapalı */ }
      resolve();
    });
  });
  await new Promise((r) => setTimeout(r, 600));
  mac = await arpLookupOnce(ip);
  return { mac: mac || null };
});

// ---------- Köprü: yerel ağ UDP (WiZ 38899, LIFX 56700, Govee 4001/4003, WoL 9/7; Govee yanıtları 4002'ye gelir) ----------
const UDP_PORTS = new Set([38899, 56700, 4001, 4003, 9, 7]);
const UDP_REPLY_PORTS = new Set([4002]);
const replyWaiters = new Map(); // port -> { sock, waiters: Map<host, (msg)=>void> }
function replyChannel(port) {
  return new Promise((resolve, reject) => {
    const existing = replyWaiters.get(port);
    if (existing) return resolve(existing);
    const sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
    const ch = { sock, waiters: new Map() };
    sock.on("message", (msg, rinfo) => {
      const w = ch.waiters.get(rinfo.address);
      if (w) {
        ch.waiters.delete(rinfo.address);
        w(msg);
      }
    });
    sock.once("error", (err) => {
      replyWaiters.delete(port);
      reject(new Error(err.message));
    });
    sock.bind(port, () => {
      replyWaiters.set(port, ch);
      resolve(ch);
    });
  });
}
ipcMain.handle("lan:udp", async (_e, opts) => {
  const port = Number(opts.port);
  const replyPort = opts.replyPort ? Number(opts.replyPort) : 0;
  if (
    !isPrivateHost(opts.host) ||
    !UDP_PORTS.has(port) ||
    (replyPort && !UDP_REPLY_PORTS.has(replyPort))
  )
    throw new Error("izin verilmeyen hedef");
  const payload = opts.hex
    ? Buffer.from(String(opts.hex), "hex")
    : Buffer.from(String(opts.text || ""), "utf8");
  if (payload.length > 1024) throw new Error("paket çok büyük");
  const timeout = Math.min(Number(opts.timeoutMs) || 2500, 15000);
  const answer = (msg) => ({ text: msg.toString("utf8"), hex: msg.toString("hex") });
  if (opts.noReply) {
    // Yanıt vermeyen komutlar (Govee turn/brightness/colorwc, Wake-on-LAN): paketi gönderir, yazma hatasını bildirir.
    return await new Promise((resolve, reject) => {
      const sock = dgram.createSocket("udp4");
      sock.bind(0, () => {
        try {
          sock.setBroadcast(true);
        } catch (_) {}
        sock.send(payload, port, opts.host, (err) => {
          try {
            sock.close();
          } catch {
            /* kapalı */
          }
          if (err) reject(new Error(err.message));
          else resolve({ sent: true });
        });
      });
    });
  }
  if (replyPort) {
    const ch = await replyChannel(replyPort);
    return await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        ch.waiters.delete(opts.host);
        reject(new Error("zaman aşımı"));
      }, timeout);
      ch.waiters.set(opts.host, (msg) => {
        clearTimeout(timer);
        resolve(answer(msg));
      });
      ch.sock.send(payload, port, opts.host, (err) => {
        if (err) {
          clearTimeout(timer);
          ch.waiters.delete(opts.host);
          reject(new Error(err.message));
        }
      });
    });
  }
  return await new Promise((resolve, reject) => {
    const sock = dgram.createSocket("udp4");
    let done = false;
    const finish = (fn, v) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        sock.close();
      } catch {
        /* kapalı */
      }
      fn(v);
    };
    const timer = setTimeout(() => finish(reject, new Error("zaman aşımı")), timeout);
    sock.on("message", (msg, rinfo) => {
      if (rinfo.address === opts.host) finish(resolve, answer(msg));
    });
    sock.on("error", (err) => finish(reject, new Error(err.message)));
    sock.send(payload, port, opts.host, (err) => {
      if (err) finish(reject, new Error(err.message));
    });
  });
});
// ---------- Köprü: yerel alt ağlar ----------
ipcMain.handle("lan:subnets", () => {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) {
      if (
        ni.family !== "IPv4" ||
        ni.internal ||
        !isPrivateHost(ni.address) ||
        ni.address.startsWith("169.254.")
      )
        continue;
      const prefix = ni.address.split(".").slice(0, 3).join(".");
      if (!out.includes(prefix)) out.push(prefix);
    }
  }
  return out;
});

ipcMain.handle("app:info", () => ({
  version: app.getVersion(),
  platform: process.platform,
  arch: process.arch,
}));

// Sesli yanıt (Piper TTS): yerel ikili/ses, anahtar yok, ayrı sunucu yok.
// Modül pakette yoksa uygulama çökmesin — sesli yanıt tarayıcının kendi sesine düşer.
let piperTts;
try {
  piperTts = require("./piper.cjs");
} catch (e) {
  piperTts = {
    speak: async () => ({ ok: false, reason: "module-missing" }),
    status: () => ({ available: false }),
    ensureVoice: async () => ({ ok: false, reason: "module-missing" }),
  };
}
function piperOpts() {
  return {
    resourcesPath: app.isPackaged ? process.resourcesPath : null,
    userDataDir: app.getPath("userData"),
  };
}
ipcMain.handle("tts:piper", (_e, payload) => {
  const p = payload || {};
  return piperTts.speak(String(p.text || ""), String(p.lang || ""), piperOpts())
    .catch(() => ({ ok: false, reason: "error" }));
});
ipcMain.handle("tts:piper-status", () => {
  try { return piperTts.status(piperOpts()); } catch (e) { return { available: false }; }
});
ipcMain.handle("tts:piper-ensure-voice", (_e, payload) => {
  const p = payload || {};
  return piperTts.ensureVoice(String(p.lang || ""), piperOpts())
    .catch(() => ({ ok: false, reason: "error" }));
});

ipcMain.handle("desktop:settings:get", () => ({
  backgroundRun,
  openAtLogin: getOpenAtLogin(),
  platform: process.platform,
  store: STORE_BUILD,
}));

// ---------- HomeKit (HAP) köprüsü: cihazları Apple Ev'e gerçek aksesuar olarak yayınlar ----------
// Yalnızca yerel ağ; Apple Ev (iPhone/iPad/Mac) eşleşme koduyla bağlanır.
// Komut akışı: Apple Home → HAP karakteristik → bridge.cjs → bu süreç → penceredeki
// HomeKit ekranının executor'ı → NEXUS'un kendi setField yolu (doğrulamalar aynı).
// Yükleme korumalı: köprü modülü pakette yoksa (paketleme listesi eksği gibi bir
// dağıtım hatası) tüm uygulama çökmesin — yalnızca HomeKit köprüsü devre dışı kalır.
// status() alanları bridge.cjs ile aynı biçimdedir; ekranlar böyle bir kurulumda
// "çalışmıyor + hata" görür, pencere/uygulama akmaya devam eder.
let kitBridge;
try {
  kitBridge = require("./kit/bridge.cjs");
} catch (e) {
  // Kullanıcıya dönük metin kısa ve çözüm odaklı; gerçek neden konsolda.
  const kitFail = "HomeKit köprüsü bu kurulumda kullanılamıyor (kit/bridge.cjs yüklenemedi) — Apple Ev için Home Assistant köprüsünü öneririz.";
  kitBridge = {
    unavailable: true,
    status: () => ({
      running: false,
      starting: false,
      pincode: null,
      username: null,
      port: null,
      lastError: kitFail,
      accessoryCount: 0,
      accessories: [],
    }),
    startKn: () => Promise.reject(new Error(kitFail)),
    stop: () => ({ stopped: true, running: false }),
    onStatePatch: () => false,
  };
  console.error("[nexus] HomeKit köprüsü devre dışı:", (e && e.message) || e);
}
let kitCmdSeq = 0;
let kitExecutorSender = null;
const kitCmdPending = new Map();

function kitBroadcastStatus() {
  const st = kitBridge.status();
  for (const w of BrowserWindow.getAllWindows()) {
    if (!w.isDestroyed()) {
      try {
        w.webContents.send("kit:status", st);
      } catch (e) {}
    }
  }
}

function kitRouteToRenderer(device, patch) {
  return new Promise((resolve, reject) => {
    // Komut, köprüyü başlatan ekranın webContents'ine döner (executor yalnız o sayfada).
    let wc = kitExecutorSender && !kitExecutorSender.isDestroyed() ? kitExecutorSender : null;
    if (!wc) {
      const win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed());
      wc = win ? win.webContents : null;
    }
    if (!wc) return reject(new Error("NEXUS penceresi açık değil"));
    const seq = ++kitCmdSeq;
    kitCmdPending.set(seq, {
      resolve,
      reject,
      timer: setTimeout(() => {
        kitCmdPending.delete(seq);
        reject(new Error("komut zaman aşımı"));
      }, 6000),
    });
    try {
      wc.send("kit:command", { seq, device, patch });
    } catch (e) {
      clearTimeout(kitCmdPending.get(seq).timer);
      kitCmdPending.delete(seq);
      reject(e);
    }
  });
}

ipcMain.handle("kit:start", async (e, payload) => {
  try {
    kitExecutorSender = e.sender && !e.sender.isDestroyed() ? e.sender : null;
  } catch {
    kitExecutorSender = null;
  }
  const persistPath = path.join(app.getPath("userData"), "homekit-bridge");
  await kitBridge.startKn({
    persistPath,
    name: "NEXUS",
    pincode: payload && payload.pincode,
    devices: (payload && payload.devices) || [],
    onCommand: (device, patch) => kitRouteToRenderer(device, patch),
  });
  kitBroadcastStatus();
  return kitBridge.status();
});

ipcMain.handle("kit:stop", () => {
  kitBridge.stop();
  kitExecutorSender = null;
  kitBroadcastStatus();
  return kitBridge.status();
});

ipcMain.handle("kit:status", () => kitBridge.status());

ipcMain.handle("kit:commandResult", (_e, r) => {
  const pending = r && kitCmdPending.get(r.seq);
  if (!pending) return true;
  clearTimeout(pending.timer);
  kitCmdPending.delete(r.seq);
  if (r.ok) pending.resolve({ ok: true, state: r.state });
  else pending.reject(new Error(String(r.error || "komut başarısız")));
  return true;
});

ipcMain.handle("kit:state", (_e, r) => {
  if (!r || !r.id) return false;
  kitBridge.onStatePatch(r.id, r.patch);
  return true;
});

ipcMain.handle("desktop:settings:set", (_e, patch) => {
  if (patch && typeof patch.backgroundRun === "boolean") {
    backgroundRun = patch.backgroundRun;
    persistDesktopSettings({ backgroundRun });
  }
  if (patch && typeof patch.openAtLogin === "boolean" && process.platform !== "linux") {
    setOpenAtLogin(patch.openAtLogin);
  }
  updateTrayMenu();
  return {
    backgroundRun,
    openAtLogin: getOpenAtLogin(),
    platform: process.platform,
  };
});

// Google girişi kullanıcının varsayılan sistem tarayıcısında (Chrome, Edge vb.) açılır;
// böylece tarayıcıda kayıtlı olan mevcut Google hesapları doğrudan görünür.
// Dönüşte yerel loopback sunucusu belirteci alıp masaüstü penceresine aktarır.
let loopbackServer = null;
let pendingOAuthState = "";
function oauthTokenFrom(targetUrl) {
  if (!targetUrl || typeof targetUrl !== "string") return "";
  const hashIdx = targetUrl.indexOf("#");
  const queryIdx = targetUrl.indexOf("?");
  let query = "";
  let hash = "";
  if (targetUrl.charAt(0) === "#") {
    hash = targetUrl.slice(1);
  } else if (targetUrl.charAt(0) === "?") {
    query = targetUrl.slice(1, hashIdx !== -1 ? hashIdx : targetUrl.length);
    hash = hashIdx !== -1 ? targetUrl.slice(hashIdx + 1) : "";
  } else if (hashIdx !== -1 || queryIdx !== -1) {
    query = queryIdx !== -1 ? targetUrl.slice(queryIdx + 1, hashIdx !== -1 ? hashIdx : targetUrl.length) : "";
    hash = hashIdx !== -1 ? targetUrl.slice(hashIdx + 1) : "";
  } else {
    hash = targetUrl;
  }
  const raw = query && hash ? `${query}&${hash}` : query || hash;
  return /(access_token|error)=/.test(raw) ? raw : "";
}
function oauthStateFromAuthorize(authUrl) {
  try {
    const authorize = new URL(authUrl);
    const redirect = new URL(authorize.searchParams.get("redirect_to") || "");
    return redirect.searchParams.get("nx_state") || "";
  } catch {
    return "";
  }
}
function oauthLoopbackRedirect(port, state) {
  return `http://127.0.0.1:${port}/oauth-callback${state ? `?nx_state=${encodeURIComponent(state)}` : ""}`;
}
function oauthLoopbackRequestAllowed(host, origin, port) {
  const expected = `127.0.0.1:${port}`;
  return host === expected && (!origin || origin === `http://${expected}`);
}
function deliverOAuth(hash) {
  if (!win || win.isDestroyed() || !hash) return false;
  const raw = oauthTokenFrom(String(hash));
  if (!raw) return false;
  const params = new URLSearchParams(raw);
  const type = (params.get("type") || "").toLowerCase();
  const states = [...new Set(params.getAll("nx_state"))];
  const statelessType = ["signup", "magiclink", "email", "email_change", "invite", "recovery"].includes(type);
  const callbackState = states.length === 1 ? states[0] : "";
  if (states.length > 1 || callbackState || !statelessType) {
    const expected = pendingOAuthState;
    pendingOAuthState = "";
    if (states.length > 1 || !expected || !callbackState || callbackState !== expected) return false;
  }
  // Stateless e-posta/recovery yalnız renderer'daki explicit confirmation + server
  // identity doğrulamasına gider; provider token relabel'i main process'te muaf sayılmaz.
  win.webContents.send("oauth:success", raw);
  return true;
}
function startGoogleAuth(customUrl) {
  const authUrl = customUrl || "";
  pendingOAuthState = authUrl ? oauthStateFromAuthorize(authUrl) : "";
  if (!authUrl || !win || win.isDestroyed()) return;

  if (loopbackServer) {
    try {
      loopbackServer.close();
    } catch {}
    loopbackServer = null;
  }

  const http = require("http");
  const server = http.createServer((req, res) => {
    const reqUrl = req.url || "";
    const address = server.address();
    const port = address && typeof address === "object" ? address.port : 0;
    const origin = req.headers.origin || "";
    if (loopbackServer !== server || !oauthLoopbackRequestAllowed(req.headers.host, origin, port)) {
      res.writeHead(403, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, delivered: false }));
      return;
    }

    // 2. Adım: Tarayıcıdaki JavaScript hash belirtecini buraya GET ile iletir
    if (reqUrl.startsWith("/__oauth_token?")) {
      const hash = reqUrl.slice("/__oauth_token?".length);
      const token = oauthTokenFrom(String(hash).startsWith("#") ? hash : "#" + hash);
      const delivered = token ? deliverOAuth(token) : false;
      // Same-origin loopback fetch CORS başlığı istemez; cross-origin Origin/Host reddedilir.
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      if (delivered && win && !win.isDestroyed()) {
        if (win.isMinimized?.()) win.restore();
        win.show();
        win.focus();
        if (typeof win.flashFrame === "function") win.flashFrame(true);
      }
      res.end(JSON.stringify({ ok: true, delivered }));
      if (delivered) setTimeout(stopListening, 1000);
      return;
    }

    // 1. Adım: Google & Supabase girişi tamamlandığında tarayıcı buraya yönlenir
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    });
    res.end(`<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>NEXUS — Giriş</title>
  <meta name="robots" content="noindex, nofollow"/>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #eef1ff;
      --bg-a: rgba(139, 123, 255, 0.22);
      --bg-b: rgba(76, 125, 255, 0.18);
      --bg-c: rgba(16, 185, 129, 0.10);
      --card: rgba(255, 255, 255, 0.78);
      --card-bd: rgba(15, 23, 42, 0.08);
      --card-hi: rgba(255, 255, 255, 0.9);
      --fg: #0b1020;
      --fg2: #525d73;
      --fg3: #7c879d;
      --pill-bg: rgba(15, 23, 42, 0.045);
      --pill-bd: rgba(15, 23, 42, 0.07);
      --brand: #4C7DFF;
      --brand2: #8b7bff;
      --ok: #059669;
      --err: #e11d48;
      --shadow: 0 30px 70px -20px rgba(30, 41, 82, 0.18), 0 8px 24px -10px rgba(30, 41, 82, 0.08);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #070912;
        --bg-a: rgba(139, 123, 255, 0.20);
        --bg-b: rgba(76, 125, 255, 0.16);
        --bg-c: rgba(16, 185, 129, 0.10);
        --card: rgba(17, 22, 38, 0.76);
        --card-bd: rgba(148, 163, 184, 0.14);
        --card-hi: rgba(255, 255, 255, 0.06);
        --fg: #f3f6fc;
        --fg2: #9ba6be;
        --fg3: #6e7991;
        --pill-bg: rgba(255, 255, 255, 0.04);
        --pill-bd: rgba(148, 163, 184, 0.12);
        --ok: #10b981;
        --err: #fb7185;
        --shadow: 0 34px 90px -24px rgba(0, 0, 0, 0.72), 0 12px 30px -12px rgba(0, 0, 0, 0.45);
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      color: var(--fg);
      background:
        radial-gradient(640px 420px at 15% 18%, var(--bg-a), transparent 65%),
        radial-gradient(680px 460px at 86% 24%, var(--bg-b), transparent 65%),
        radial-gradient(560px 380px at 52% 90%, var(--bg-c), transparent 65%),
        var(--bg);
      overflow-x: hidden;
    }
    .wrap {
      width: 100%;
      max-width: 460px;
      animation: cardIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes cardIn {
      from { opacity: 0.92; transform: translateY(10px) scale(0.99); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .card {
      position: relative;
      background: var(--card);
      backdrop-filter: blur(22px) saturate(140%);
      -webkit-backdrop-filter: blur(22px) saturate(140%);
      border: 1px solid var(--card-bd);
      border-radius: 30px;
      padding: 36px 32px 30px;
      text-align: center;
      box-shadow: var(--shadow), inset 0 1px 0 var(--card-hi);
      overflow: hidden;
    }
    .card::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 3px;
      background: linear-gradient(90deg, var(--brand2), var(--brand), var(--ok));
      opacity: 0.9;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 11px;
      margin-bottom: 28px;
      user-select: none;
    }
    .brand svg {
      width: 34px;
      height: 34px;
      filter: drop-shadow(0 6px 16px rgba(76, 125, 255, 0.34));
    }
    .brand span {
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: var(--fg);
    }
    .orb {
      position: relative;
      width: 78px;
      height: 78px;
      margin: 0 auto 22px;
      border-radius: 26px;
      display: grid;
      place-items: center;
      background: linear-gradient(145deg, rgba(139, 123, 255, 0.16), rgba(76, 125, 255, 0.12));
      border: 1px solid rgba(76, 125, 255, 0.24);
      color: var(--brand);
      transition: all 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .orb.is-ok {
      background: linear-gradient(145deg, rgba(16, 185, 129, 0.20), rgba(5, 150, 105, 0.10));
      border-color: rgba(16, 185, 129, 0.34);
      color: var(--ok);
      box-shadow: 0 12px 32px -8px rgba(16, 185, 129, 0.38);
      animation: pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .orb.is-err {
      background: linear-gradient(145deg, rgba(225, 29, 72, 0.18), rgba(225, 29, 72, 0.08));
      border-color: rgba(225, 29, 72, 0.32);
      color: var(--err);
      box-shadow: 0 12px 32px -8px rgba(225, 29, 72, 0.30);
    }
    @keyframes pop {
      0% { transform: scale(0.84); }
      100% { transform: scale(1); }
    }
    .spinner {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 3px solid rgba(76, 125, 255, 0.2);
      border-top-color: var(--brand);
      border-right-color: var(--brand2);
      animation: spin 0.85s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    h1 {
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.025em;
      margin-bottom: 10px;
      line-height: 1.25;
    }
    p.desc {
      color: var(--fg2);
      font-size: 14.5px;
      line-height: 1.62;
      max-width: 360px;
      margin: 0 auto 24px;
    }
    .steps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin: 0 0 22px;
      padding: 8px;
      border-radius: 16px;
      background: var(--pill-bg);
      border: 1px solid var(--pill-bd);
    }
    .step {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 6px;
      border-radius: 11px;
      font-size: 12px;
      font-weight: 600;
      color: var(--fg3);
      transition: all 0.3s ease;
    }
    .step svg {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      opacity: 0.72;
    }
    .step.done {
      color: var(--ok);
      background: color-mix(in srgb, var(--ok) 10%, transparent);
    }
    .step.done svg { opacity: 1; }
    .step.active {
      color: var(--brand);
      background: color-mix(in srgb, var(--brand) 12%, transparent);
    }
    .step.active svg {
      opacity: 1;
      animation: pulse 1.2s ease-in-out infinite;
    }
    .step.err {
      color: var(--err);
      background: color-mix(in srgb, var(--err) 11%, transparent);
    }
    .step.err svg { opacity: 1; }
    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.45); opacity: 0.55; }
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      min-height: 48px;
      padding: 0 22px;
      border-radius: 14px;
      border: 0;
      font: inherit;
      font-size: 14.5px;
      font-weight: 700;
      cursor: pointer;
      color: #fff;
      background: linear-gradient(135deg, var(--brand2), var(--brand));
      box-shadow: 0 10px 24px -8px rgba(76, 125, 255, 0.52);
      transition: transform 0.16s ease, box-shadow 0.2s ease, opacity 0.2s ease;
    }
    .btn:hover { transform: translateY(-1px); box-shadow: 0 14px 28px -8px rgba(76, 125, 255, 0.6); }
    .btn:active { transform: translateY(0); }
    .btn.hidden { display: none; }
    .foot {
      margin-top: 16px;
      font-size: 12.5px;
      color: var(--fg3);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .foot svg { width: 13px; height: 13px; opacity: 0.85; }
    .sub-hint {
      margin-top: 12px;
      font-size: 12px;
      color: var(--fg3);
      min-height: 16px;
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section class="card" aria-live="polite">
      <div class="brand">
        <svg viewBox="0 0 512 512" aria-hidden="true">
          <defs>
            <linearGradient id="nxg" x1="48" y1="32" x2="464" y2="480" gradientUnits="userSpaceOnUse">
              <stop stop-color="#8b7bff"/><stop offset="0.55" stop-color="#5b8dff"/><stop offset="1" stop-color="#8b7bff"/>
            </linearGradient>
            <linearGradient id="nxs" x1="256" y1="0" x2="256" y2="256" gradientUnits="userSpaceOnUse">
              <stop stop-color="#ffffff" stop-opacity="0.30"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="512" height="512" rx="144" fill="url(#nxg)"/>
          <rect width="512" height="512" rx="144" fill="url(#nxs)"/>
          <rect x="24" y="24" width="464" height="464" rx="136" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="12"/>
          <path d="M168 360V168L344 360V168" fill="none" stroke="#ffffff" stroke-width="41.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>NEXUS</span>
      </div>

      <div class="orb" id="oauth-icon">
        <div class="spinner" aria-hidden="true"></div>
      </div>

      <h1 id="oauth-title">Giriş doğrulanıyor…</h1>
      <p class="desc" id="oauth-msg">Google hesabın NEXUS masaüstü uygulamasına güvenle aktarılıyor.</p>

      <div class="steps" role="list">
        <div class="step done" id="st-1" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg><span id="st-1-t">Google</span></div>
        <div class="step active" id="st-2" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg><span id="st-2-t">Aktarım</span></div>
        <div class="step" id="st-3" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg><span id="st-3-t">Masaüstü</span></div>
      </div>

      <button type="button" class="btn hidden" id="oauth-close">Bu sekmeyi kapat</button>
      <p class="sub-hint" id="oauth-hint" role="status"></p>
    </section>

    <div class="foot">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      <span id="oauth-sec">Güvenli yerel bağlantı · Oturum yalnızca cihazına aktarılır</span>
    </div>
  </main>

  <script>
    (function() {
      var tr = /^tr\\b/i.test(navigator.language || "");
      document.documentElement.lang = tr ? "tr" : "en";
      var L = tr ? {
        titleInit: "Giriş doğrulanıyor…",
        msgInit: "Google hesabın NEXUS masaüstü uygulamasına güvenle aktarılıyor.",
        titleOk: "NEXUS’a dön",
        msgOk: "Google giriş bilgilerin uygulamaya iletildi. Giriş sonucunu NEXUS’ta kontrol edebilirsin.",
        closeHint: "Bu sekmeyi kapatmak için {key} tuşlarına bas veya sekmedeki × işaretini kullan.",
        closeBtn: "Bu sekmeyi kapat",
        st1: "Google", st2: "Aktarım", st3: "Masaüstü",
        sec: "Güvenli yerel bağlantı · Oturum yalnızca cihazına aktarılır",
        errNoTokenT: "Oturum bilgisi alınamadı",
        errNoTokenM: "Tarayıcı dönüşünde giriş bilgisi bulunamadı. NEXUS masaüstü uygulamasına dönüp yeniden deneyebilirsin.",
        errFailT: "Giriş tamamlanamadı",
        errFailM: "Google ile giriş iptal edilmiş veya süresi dolmuş olabilir. NEXUS uygulamasına dönüp yeniden dene.",
        errConnectT: "Uygulamaya ulaşılamadı",
        errConnectM: "NEXUS masaüstü uygulaması açıkken girişi yeniden başlat."
      } : {
        titleInit: "Verifying sign-in…",
        msgInit: "Securely connecting your Google account to the NEXUS desktop app.",
        titleOk: "Return to NEXUS",
        msgOk: "Your Google sign-in details were sent to the app. Check NEXUS for your sign-in result.",
        closeHint: "Press {key} or use the × on the tab to close it.",
        closeBtn: "Close this tab",
        st1: "Google", st2: "Transfer", st3: "Desktop",
        sec: "Secure local handoff · Session is transferred only to your device",
        errNoTokenT: "Sign-in data missing",
        errNoTokenM: "No sign-in information was returned. Go back to the NEXUS desktop app and try again.",
        errFailT: "Sign-in couldn’t be completed",
        errFailM: "Google sign-in may have been canceled or expired. Return to NEXUS and try again.",
        errConnectT: "Couldn’t reach NEXUS",
        errConnectM: "Make sure the NEXUS desktop app is open and start sign-in again."
      };

      var h = document.getElementById("oauth-title");
      var p = document.getElementById("oauth-msg");
      var ic = document.getElementById("oauth-icon");
      var hint = document.getElementById("oauth-hint");
      var btn = document.getElementById("oauth-close");
      var st2 = document.getElementById("st-2");
      var st3 = document.getElementById("st-3");
      var sec = document.getElementById("oauth-sec");

      document.title = "NEXUS — " + (tr ? "Giriş" : "Sign In");
      if (h) h.textContent = L.titleInit;
      if (p) p.textContent = L.msgInit;
      if (sec) sec.textContent = L.sec;
      var closeTimer;
      function closeTab() {
        clearTimeout(closeTimer);
        try { window.close(); } catch (e) {}
        // System browsers may refuse window.close() after several provider pages.
        if (btn) btn.classList.add("hidden");
        var key = /Mac/i.test(navigator.platform || "") ? "⌘ + W" : "Ctrl + W";
        if (hint) hint.textContent = L.closeHint.replace("{key}", key);
      }
      if (btn) {
        btn.textContent = L.closeBtn;
        btn.addEventListener("click", closeTab);
      }
      document.getElementById("st-1-t").textContent = L.st1;
      document.getElementById("st-2-t").textContent = L.st2;
      document.getElementById("st-3-t").textContent = L.st3;

      var CHECK_SVG = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
      var ERR_SVG = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>';

      function fail(title, msg) {
        if (h) h.textContent = title;
        if (p) p.textContent = msg;
        if (ic) { ic.className = "orb is-err"; ic.innerHTML = ERR_SVG; }
        if (st2) st2.className = "step err";
        if (st3) st3.className = "step";
        if (hint) hint.textContent = "";
      }

      var raw = [location.search ? location.search.slice(1) : "", location.hash ? location.hash.slice(1) : ""].filter(function (value) { return !!value; }).join("&");
      try {
        var authKeys = ["access_token", "refresh_token", "expires_in", "expires_at", "token_type", "provider_token", "provider_refresh_token", "type", "code", "error", "error_code", "error_description", "nx_state", "sb"];
        function cleanLoopback(rawValue) {
          var params = new URLSearchParams(rawValue);
          authKeys.forEach(function (key) { params.delete(key); });
          return params.toString();
        }
        var cleanQuery = cleanLoopback(location.search ? location.search.slice(1) : "");
        var cleanHash = cleanLoopback(location.hash ? location.hash.slice(1) : "");
        history.replaceState(null, "", location.pathname + (cleanQuery ? "?" + cleanQuery : "") + (cleanHash ? "#" + cleanHash : ""));
      } catch (e) {}
      if (!raw) {
        fail(L.errNoTokenT, L.errNoTokenM);
        return;
      }
      var hasError = /(?:^|&)error=/.test(raw) && !/(?:^|&)access_token=/.test(raw);
      if (hasError) {
        fail(L.errFailT, L.errFailM);
      }
      fetch("/__oauth_token?" + raw)
        .then(function(res) { return res.json(); })
        .then(function(data) {
          if (hasError) return;
          if (data && data.delivered) {
            if (h) h.textContent = L.titleOk;
            if (p) p.textContent = L.msgOk;
            if (ic) { ic.className = "orb is-ok"; ic.innerHTML = CHECK_SVG; }
            if (st2) st2.className = "step done";
            if (st3) st3.className = "step done";
            if (btn) btn.classList.remove("hidden");
            document.title = "NEXUS — " + L.titleOk;
            closeTimer = setTimeout(closeTab, 1200);
          } else {
            fail(L.errNoTokenT, L.errNoTokenM);
          }
        })
        .catch(function() {
          fail(L.errConnectT, L.errConnectM);
        });
    })();
  </script>
</body>
</html>`);
  });

  function stopListening() {
    if (loopbackServer !== server) return;
    loopbackServer = null;
    server.close();
  }
  loopbackServer = server;
  server.listen(0, "127.0.0.1", () => {
    if (loopbackServer !== server) return;
    const port = server.address().port;
    const redirectUrl = oauthLoopbackRedirect(port, pendingOAuthState);

    let targetUrl = authUrl;
    try {
      const u = new URL(authUrl);
      u.searchParams.set("redirect_to", redirectUrl);
      targetUrl = u.toString();
    } catch {
      targetUrl =
        authUrl +
        (authUrl.includes("?") ? "&" : "?") +
        "redirect_to=" +
        encodeURIComponent(redirectUrl);
    }

    // Kullanıcının mevcut Google hesaplarının bulunduğu varsayılan tarayıcıda açılır
    shell.openExternal(targetUrl);
  });

  setTimeout(stopListening, 180000);
}

ipcMain.handle("auth:google", async (_e, customUrl) => {
  startGoogleAuth(customUrl);
});
ipcMain.on("oauth:popup-hash", (_e, hash) => {
  deliverOAuth(hash);
});

// ---------- Uygulama içeriği: nexus://app/... → paketlenmiş dosyalar ----------
function serveApp() {
  protocol.handle(SCHEME, (request) => {
    const { pathname } = new URL(request.url);
    const rel = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
    const file = path.normalize(path.join(APP_DIR, rel));
    if (!file.startsWith(APP_DIR)) return new Response("Yasak", { status: 403 });
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory())
      return new Response("Bulunamadı", { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
}

function isAppUrl(u) {
  return typeof u === "string" && u.startsWith(`${SCHEME}://app/`);
}

// Kayıtlı pencere konumu artık hiçbir ekranda değilse (monitör çıkarıldı, çözünürlük değişti)
// konumu bırak: pencere ana ekranda ortalanır.
function onScreen(b) {
  if (!b || typeof b.x !== "number" || typeof b.y !== "number") return false;
  const w = b.width || 400,
    h = b.height || 300;
  return screen
    .getAllDisplays()
    .some(
      ({ workArea: a }) =>
        b.x + w > a.x + 80 &&
        b.x < a.x + a.width - 80 &&
        b.y + 40 > a.y &&
        b.y < a.y + a.height - 80,
    );
}
function rescueWindow() {
  if (!win || win.isDestroyed() || win.isMaximized() || win.isFullScreen()) return;
  if (!onScreen(win.getBounds())) win.center();
}

// Pencere denetim düğmelerinin (küçült/büyüt/kapat) yüksekliği; sayfa başlıkları bunun altından başlar (desktop css: 32px).
const TITLEBAR_OVERLAY_HEIGHT = 32;

function createWindow() {
  const saved = loadBounds();
  if (saved && !onScreen(saved)) {
    delete saved.x;
    delete saved.y;
  }
  win = new BrowserWindow({
    width: saved?.width || 1360,
    height: saved?.height || 860,
    x: saved?.x,
    y: saved?.y,
    minWidth: 900,
    minHeight: 620,
    title: "NEXUS",
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#0f172a" : "#ECE9FD",
    show: false,
    autoHideMenuBar: true,
    // Sistem başlık çubuğu (pencere adı + çerçeve) gizli: içerik tam pencereyi kaplar. Windows/Linux'ta küçült-büyüt-kapat
    // düğmeleri şeffaf bir kaplama olarak sağ üstte kalır; macOS'ta trafik ışıkları içeri alınır.
    // Sürükleme alanı css/nexus-desktop.css'te (html.nx-desk::before).
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "hidden",
    ...(process.platform === "darwin"
      ? {}
      : {
          titleBarOverlay: {
            color: "#00000000",
            symbolColor: nativeTheme.shouldUseDarkColors ? "#e2e8f0" : "#334155",
            height: TITLEBAR_OVERLAY_HEIGHT,
          },
        }),
    icon: path.join(__dirname, "resources", process.platform === "win32" ? "icon.ico" : "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  win.removeMenu();
  win.setMenuBarVisibility(false);
  if (saved?.maximized) win.maximize();
  // Sessiz başlangıç: tepsi varsa pencere açılmadan arka planda başlar; yoksa normal açılır.
  win.once("ready-to-show", () => {
    if (!(isStartHidden() && tray && backgroundRun)) win.show();
  });
  // Pencere kapatılınca: arka planda çalışma açıksa ve tepsi varsa uygulamayı
  // tepsiye gizle (akıllı ev asistanı çalışmaya devam eder); değilse normal çık.
  win.on("close", (event) => {
    saveBounds();
    if (app.isQuitting) return;
    if (!backgroundRun || !tray) {
      app.isQuitting = true;
      if (automationWorker && !automationWorker.isDestroyed()) {
        try {
          automationWorker.destroy();
        } catch {}
      }
      app.quit();
      return;
    }
    event.preventDefault();
    hideToTray();
  });

  // Dış bağlantılar varsayılan tarayıcıda açılır. Giriş adresi tarayıcıya bırakılmaz;
  // Google penceresi uygulamanın içinde kalır, dönüşteki oturum siteye düşmez.
  function leaveApp(url) {
    const token = oauthTokenFrom(url);
    if (token) {
      deliverOAuth(token);
      return;
    }
    if (/supabase\.co\/auth\/v1\/authorize/.test(url)) {
      startGoogleAuth(url);
      return;
    }
    if (/^https?:|^mailto:|^tel:/.test(url)) shell.openExternal(url);
  }
  win.webContents.setWindowOpenHandler(({ url }) => {
    leaveApp(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (isAppUrl(url)) return;
    event.preventDefault();
    leaveApp(url);
  });

  win.on("closed", () => {
    win = null;
  });

  win.loadURL(START_URL);
}

// Menü ve iletişim kutuları uygulamanın diliyle gösterilir.
function menuTemplate() {
  return [
    {
      label: "NEXUS",
      submenu: [
        { role: "about", label: L("NEXUS Hakkında", "About NEXUS") },
        { type: "separator" },
        { role: "hide", label: L("Gizle", "Hide") },
        { role: "hideOthers", label: L("Diğerlerini Gizle", "Hide Others") },
        { type: "separator" },
        { role: "quit", label: L("Çıkış", "Quit") },
      ],
    },
    {
      label: L("Dosya", "File"),
      submenu: [
        {
          label: L("Arka Plana Gizle", "Hide to Background"),
          accelerator: "CommandOrControl+Shift+H",
          click: () => hideToTray(),
        },
        { type: "separator" },
        { label: L("Yeniden Başlat", "Restart"), click: restartApp },
        { role: "close", label: L("Pencereyi Kapat", "Close Window") },
      ],
    },
    {
      label: L("Düzen", "Edit"),
      submenu: [
        { role: "undo", label: L("Geri Al", "Undo") },
        { role: "redo", label: L("Yinele", "Redo") },
        { type: "separator" },
        { role: "cut", label: L("Kes", "Cut") },
        { role: "copy", label: L("Kopyala", "Copy") },
        { role: "paste", label: L("Yapıştır", "Paste") },
        { role: "selectAll", label: L("Tümünü Seç", "Select All") },
      ],
    },
    {
      label: L("Görünüm", "View"),
      submenu: [
        { role: "reload", label: L("Yenile", "Reload") },
        { type: "separator" },
        { role: "resetZoom", label: L("Gerçek Boyut", "Actual Size") },
        { role: "zoomIn", label: L("Yakınlaştır", "Zoom In") },
        { role: "zoomOut", label: L("Uzaklaştır", "Zoom Out") },
        { type: "separator" },
        { role: "togglefullscreen", label: L("Tam Ekran", "Full Screen") },
      ],
    },
    {
      label: L("Yardım", "Help"),
      submenu: [
        {
          label: L("NEXUS Sitesi", "NEXUS Website"),
          click: () => shell.openExternal("https://nexus-smarthome.pages.dev"),
        },
        { label: L("Sürüm ", "Version ") + app.getVersion(), enabled: false },
      ],
    },
  ];
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  if (!isMac) {
    Menu.setApplicationMenu(null);
    if (win && !win.isDestroyed()) win.removeMenu();
    return;
  }
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate()));
}

// Uygulama teması değişince pencere düğmelerinin simge rengi zemine göre okunur kalsın
ipcMain.on("app:title-theme", (_e, dark) => {
  if (process.platform === "darwin" || !win || win.isDestroyed()) return;
  try {
    win.setTitleBarOverlay({
      color: "#00000000",
      symbolColor: dark === true ? "#e2e8f0" : "#334155",
      height: TITLEBAR_OVERLAY_HEIGHT,
    });
  } catch {
    /* kaplama desteklenmiyorsa sessiz geç */
  }
});

ipcMain.on("app:language", (_e, lang) => {
  if (isSupportedLanguage(lang)) persistDesktopSettings({ uiLangManual: true });
  if (isSupportedLanguage(lang) && lang !== uiLang) {
    uiLang = lang;
    buildMenu();
    updateTrayMenu();
    setupJumpList();
  }
});

// ---------- Otomatik güncelleme (GitHub Releases) + uygulama içi güncelleme arayüzü ----------
// Durum akışı: idle → checking → downloading(%) → ready → (quitAndInstall).
// Ayarlar sayfası updates:check / updates:install çağırır; her değişimde
// "updates:state" olayu olarak render'a gönderilir. Geliştirme sürümünde
// ("unsupported") arayüz kontrolü sessizce geçersizleşir.
let updatesWired = false;
let updateState = {
  state: STORE_BUILD ? "unsupported" : "idle",
  currentVersion: app.getVersion(),
  availableVersion: null,
  progress: 0,
  error: null,
};

function getAutoUpdater() {
  if (STORE_BUILD) return null;
  try {
    return require("electron-updater").autoUpdater;
  } catch {
    return null;
  }
}

function sendUpdateState(patch) {
  updateState = { ...updateState, ...patch };
  if (win && !win.isDestroyed()) win.webContents.send("updates:state", updateState);
}

// Güncelleme tercihleri (otomatik indirme). Kullanıcı verisi klasöründe saklanır.
const updatePrefsPath = () => path.join(app.getPath("userData"), "update-prefs.json");
function readUpdatePrefs() {
  try {
    return { autoDownload: false, ...JSON.parse(fs.readFileSync(updatePrefsPath(), "utf8")) };
  } catch {
    return { autoDownload: false };
  }
}
function writeUpdatePrefs(patch) {
  const next = { ...readUpdatePrefs(), ...patch };
  try {
    fs.writeFileSync(updatePrefsPath(), JSON.stringify(next));
  } catch {
    /* kaydedilemezse varsayılan kalır */
  }
  return next;
}

function wireUpdater(autoUpdater) {
  if (updatesWired) return;
  updatesWired = true;
  // Varsayılan: kullanıcı indirmeyi kendisi başlatır; "otomatik indir" açıksa hemen iner.
  autoUpdater.autoDownload = false;
  autoUpdater.on("checking-for-update", () => sendUpdateState({ state: "checking", error: null }));
  autoUpdater.on("update-available", (info) => {
    const version = (info && info.version) || null;
    if (readUpdatePrefs().autoDownload) {
      sendUpdateState({
        state: "downloading",
        availableVersion: version,
        progress: 0,
        error: null,
      });
      autoUpdater.downloadUpdate().catch((e) =>
        sendUpdateState({
          state: "error",
          error: (e && e.message) || L("indirme başarısız", "download failed"),
        }),
      );
    } else {
      sendUpdateState({ state: "available", availableVersion: version, progress: 0, error: null });
    }
  });
  autoUpdater.on("update-not-available", () =>
    sendUpdateState({ state: "latest", availableVersion: null, error: null }),
  );
  // Fark indirmesinde electron-updater her aşamada yüzdeyi yeniden 0→100 sürebilir; çubuk geri sarmasın ve
  // %100 yalnızca "indirildi" olayında bir kez görünsün (indirme sırasında en çok %99).
  autoUpdater.on("download-progress", (p) => {
    const prev = updateState.state === "downloading" ? updateState.progress || 0 : 0;
    const next = Math.min(99, Math.max(prev, Math.round(p.percent || 0)));
    sendUpdateState({ state: "downloading", progress: next });
  });
  autoUpdater.on("error", (e) =>
    sendUpdateState({
      state: "error",
      error: (e && e.message) || L("bilinmeyen hata", "unknown error"),
    }),
  );
  autoUpdater.on("update-downloaded", (info) => {
    sendUpdateState({
      state: "ready",
      availableVersion: (info && info.version) || updateState.availableVersion,
      progress: 100,
    });
    // Pencere açıksa klasik diyalog; tepside gizliyse balonla haber ver (arayüz de hazır gösterir).
    const apply = () => autoUpdater.quitAndInstall();
    if (win && !win.isDestroyed() && win.isVisible()) {
      dialog
        .showMessageBox(win, {
          type: "info",
          buttons: [L("Şimdi yeniden başlat", "Restart now"), L("Sonra", "Later")],
          defaultId: 0,
          title: L("NEXUS güncellemesi hazır", "NEXUS update ready"),
          message: L(
            `NEXUS ${info.version} indirildi.`,
            `NEXUS ${info.version} has been downloaded.`,
          ),
          detail: L(
            "Uygulamayı yeniden başlattığında yeni sürüm açılır.",
            "The new version opens when you restart the app.",
          ),
        })
        .then(({ response }) => {
          if (response === 0) apply();
        });
    } else {
      try {
        if (process.platform === "win32" && tray && tray.displayBalloon) {
          tray.displayBalloon({
            iconType: "info",
            title: "NEXUS",
            content: L(
              "Yeni sürüm indirildi. Uygulamayı açıp Ayarlar → Masaüstü Uygulaması'ndan kurabilirsin.",
              "A new version was downloaded. Open the app and install it from Settings → Desktop App.",
            ),
          });
        }
      } catch {
        /* balon gösterilemezse sorun değil */
      }
    }
  });
}

ipcMain.handle("updates:check", async () => {
  if (!app.isPackaged || process.env.NEXUS_NO_UPDATE)
    return { ...updateState, state: "unsupported" };
  const autoUpdater = getAutoUpdater();
  if (!autoUpdater) return { ...updateState, state: "unsupported" };
  wireUpdater(autoUpdater);
  sendUpdateState({ state: "checking", error: null });
  try {
    await autoUpdater.checkForUpdates();
  } catch (e) {
    sendUpdateState({
      state: "error",
      error:
        (e && e.message) ||
        L("güncelleme sunucusuna ulaşılamadı", "could not reach the update server"),
    });
  }
  return updateState;
});

ipcMain.handle("updates:get-state", () => updateState);
ipcMain.handle("updates:prefs:get", () => readUpdatePrefs());
ipcMain.handle("updates:prefs:set", (_e, patch) => {
  const next = writeUpdatePrefs({ autoDownload: !!(patch && patch.autoDownload) });
  // Otomatik indirme açıldıysa ve bir sürüm zaten bulunmuşsa hemen indir.
  if (next.autoDownload && updateState.state === "available") startDownload();
  return next;
});

async function startDownload() {
  const autoUpdater = getAutoUpdater();
  if (!autoUpdater || updateState.state !== "available") return false;
  sendUpdateState({ state: "downloading", progress: 0, error: null });
  try {
    await autoUpdater.downloadUpdate();
  } catch (e) {
    sendUpdateState({
      state: "error",
      error: (e && e.message) || L("indirme başarısız", "download failed"),
    });
    return false;
  }
  return true;
}

ipcMain.handle("updates:download", () => startDownload());

ipcMain.handle("updates:install", () => {
  const autoUpdater = getAutoUpdater();
  if (!autoUpdater || updateState.state !== "ready") return false;
  app.isQuitting = true; // close işleyicisi pencereyi tekrar tepsiye gizlemesin
  autoUpdater.quitAndInstall();
  return true;
});

// Arka plan denetimi: kullanıcı "Güncellemeleri Kontrol Et"e basmadan menüde güncelleme görünür.
// Açılışta ağ henüz hazır olmayabilir; bu yüzden başarısızlıkta kısa aralıkla yeniden dener,
// sonra düzenli aralıklarla ve pencereye dönüldüğünde (30 dk geçtiyse) tekrar bakar.
const BG_CHECK_EVERY = 3 * 60 * 60 * 1000;
const BG_CHECK_MIN_GAP = 30 * 60 * 1000;
let lastBgCheck = 0;
let bgRetries = 0;
let bgAnnounced = null;

async function backgroundCheck() {
  const autoUpdater = getAutoUpdater();
  if (!autoUpdater) return;
  // Zaten bulunmuş/iniyor/hazır bir sürüm varsa durumu bozma.
  if (["available", "downloading", "ready", "checking"].includes(updateState.state)) return;
  lastBgCheck = Date.now();
  try {
    await autoUpdater.checkForUpdates();
    bgRetries = 0;
  } catch {
    if (bgRetries < 5) {
      bgRetries++;
      setTimeout(backgroundCheck, 60 * 1000);
    }
  }
  // Yeni sürüm bulunduysa tepsiden bir kez haber ver (pencere kapalı/gizliyse de fark edilsin).
  if (updateState.state === "available" && bgAnnounced !== updateState.availableVersion) {
    bgAnnounced = updateState.availableVersion;
    try {
      if (
        process.platform === "win32" &&
        tray &&
        tray.displayBalloon &&
        !(win && win.isVisible() && win.isFocused())
      ) {
        tray.displayBalloon({
          iconType: "info",
          title: "NEXUS",
          content: L(
            `Yeni sürüm ${updateState.availableVersion} hazır. Menüdeki yeşil düğmeyle indirebilirsin.`,
            `Version ${updateState.availableVersion} is available. Use the green button in the menu to download it.`,
          ),
        });
      }
    } catch {
      /* balon gösterilemezse sorun değil */
    }
  }
}

function setupUpdates() {
  if (!app.isPackaged || process.env.NEXUS_NO_UPDATE) return;
  const autoUpdater = getAutoUpdater();
  if (!autoUpdater) return;
  wireUpdater(autoUpdater);
  setTimeout(backgroundCheck, 8 * 1000);
  setInterval(backgroundCheck, BG_CHECK_EVERY).unref();
  app.on("browser-window-focus", () => {
    if (Date.now() - lastBgCheck > BG_CHECK_MIN_GAP) backgroundCheck();
  });
}

function handleDeepLinkUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith(`${SCHEME}://auth`)) return false;
  const token = oauthTokenFrom(rawUrl);
  if (token) {
    showMainWindow();
    deliverOAuth(token);
  }
  return true;
}

app.on("open-url", (event, url) => {
  if (handleDeepLinkUrl(url)) event.preventDefault();
});

app.on("second-instance", (_e, argv) => {
  // Uygulama zaten açıksa (tepside gizli bile olsa) pencereyi öne getir.
  showMainWindow();
  const authArg = (argv || []).find((x) => typeof x === "string" && x.startsWith(`${SCHEME}://auth`));
  if (authArg && handleDeepLinkUrl(authArg)) return;
  const page = pageFromArgv(argv); // görev çubuğu hızlı görevleri (--go=sayfa)
  if (page && win && !win.isDestroyed()) win.loadURL(`${SCHEME}://app/${page}`);
});

// ---------- Yerel bildirimler ve tepsi ipucu (event-bridge.js) ----------
// Arayüz yeni olayı bildirir; pencere öndeyken bildirim gösterilmez (zaten ekranda).
const notifyStamps = [];
const clip = (v, n) => String(v == null ? "" : v).slice(0, n);
ipcMain.on("event:notify", (_e, ev) => {
  try {
    if (!ev || typeof ev !== "object" || !Notification.isSupported()) return;
    // Öndeki pencerede bildirim gereksiz; "Test bildirimi" ise kullanıcı komutu, her zaman gösterilir.
    if (ev.force !== true && win && !win.isDestroyed() && win.isVisible() && win.isFocused()) return;
    const now = Date.now();
    while (notifyStamps.length && now - notifyStamps[0] > 10000) notifyStamps.shift();
    if (notifyStamps.length >= 4) return; // sel olmasın: 10 sn'de en fazla 4
    notifyStamps.push(now);
    const targetPage =
      typeof ev.page === "string" && /^nexus-[a-z0-9-]+\.html(\?[\w=&%.-]*)?$/.test(ev.page)
        ? ev.page
        : "nexus-messages.html";
    // Windows'ta marka logosu bildirim başlığında zaten var (registerWindowsToastIdentity); gövdede olayın türünü
    // gösteren ikon durur, marka logosu ikinci kez konmaz.
    const n = new Notification({
      title: clip(ev.title, 80) || "NEXUS",
      body: clip(ev.detail, 200),
      icon: eventTypeIcon(ev.type) || (process.platform === "win32" ? undefined : notificationIcon() || undefined),
      silent: ev.silent === true,
    });
    n.on("click", () => showPage(targetPage));
    n.show();
  } catch {
    /* bildirim gösterilemezse sorun değil */
  }
});

ipcMain.on("tray:status", (_e, st) => {
  if (!tray || !st || typeof st !== "object") return;
  const num = (v) => Math.max(0, Math.min(9999, Math.floor(Number(v) || 0)));
  const d = num(st.devices),
    on = num(st.on),
    un = num(st.unread);
  lastTrayStatus = { devices: d, on, unread: un };
  const text = L(
    `NEXUS — ${d} cihaz · ${on} açık` + (un ? ` · ${un} okunmamış bildirim` : ""),
    `NEXUS — ${d} device${d === 1 ? "" : "s"} · ${on} on` + (un ? ` · ${un} unread` : ""),
  );
  try {
    tray.setToolTip(text);
    updateTrayMenu();
  } catch {
    /* tepsi kapanmış olabilir */
  }
});

// ---------- Windows görev çubuğu hızlı görevleri (JumpList) ----------
function setupJumpList() {
  if (process.platform !== "win32") return;
  const resolveTaskIcon = (key) => {
    if (app.isPackaged) {
      const unpacked = path.join(
        process.resourcesPath,
        "app.asar.unpacked",
        "resources",
        "icons",
        `${key}.ico`,
      );
      if (fs.existsSync(unpacked)) return unpacked;
    }
    const devPath = path.join(__dirname, "resources", "icons", `${key}.ico`);
    if (fs.existsSync(devPath)) return devPath;
    return process.execPath;
  };
  const task = (key, title, description) => ({
    program: process.execPath,
    arguments: `--go=${key}`,
    iconPath: resolveTaskIcon(key),
    iconIndex: 0,
    title,
    description,
  });
  try {
    app.setUserTasks(jumpListTasks(task));
  } catch {
    /* JumpList desteklenmiyorsa sorun değil */
  }
}

function jumpListTasks(task = (k, t, d) => ({ key: k, title: t, description: d })) {
  return [
    task("home", L("Ev", "Home"), L("Ana ekranı aç", "Open the home screen")),
    task("pair", L("Cihaz Ekle", "Add device"), L("Yeni cihaz ekle", "Add a new device")),
    task(
      "messages",
      L("Mesaj Merkezi", "Message Center"),
      L("Bildirimleri aç", "Open notifications"),
    ),
    task("settings", L("Ayarlar", "Settings"), L("Ayarları aç", "Open settings")),
  ];
}

// ---------- Ctrl+Alt+N: uygulamayı (tepsideyken bile) komut paletiyle aç ----------
function registerPaletteShortcut() {
  try {
    globalShortcut.register("CommandOrControl+Alt+N", () => {
      showMainWindow();
      if (win && !win.isDestroyed()) win.webContents.send("palette:open");
    });
  } catch {
    /* kısayol başka uygulamada kullanılıyorsa sessiz geç */
  }
}
app.on("will-quit", () => {
  try {
    globalShortcut.unregisterAll();
  } catch {
    /* yok */
  }
});

// Güncelleyici (quitAndInstall) ve diğer çıkış yolları gerçek kapanmaya işaret etmeli;
// aksi halde close işleyicisi pencereyi tekrar tepsiye gizler.
app.on("before-quit", () => {
  app.isQuitting = true;
});

asyncCheckGeoCountry();
app.whenReady().then(() => {
  uiLang = detectLang();
  registerWindowsToastIdentity();
  // QR tarama kamerayı, ev konumu da konumu ister. İkisi de programın içinde kalır.
  const deskPerm = {
    media: 1,
    geolocation: 1,
    "clipboard-sanitized-write": 1,
    fullscreen: 1,
    notifications: 1,
  };
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(!!deskPerm[permission]);
  });
  session.defaultSession.setPermissionCheckHandler((_wc, permission) => !!deskPerm[permission]);
  serveApp();
  buildMenu();
  createWindow();
  createTray();
  createAutomationWorker();
  setupJumpList();
  registerPaletteShortcut();
  screen.on("display-removed", rescueWindow);
  screen.on("display-metrics-changed", rescueWindow);
  setupUpdates();
  app.on("activate", () => {
    if (!win || win.isDestroyed()) createWindow();
    else showMainWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

module.exports = {
  detectLang,
  getUiLang: () => uiLang,
  setUiLang: (lang) => {
    uiLang = lang;
  },
  L,
  MENU_STRINGS,
  menuTemplate,
  trayTemplate,
  jumpListTasks,
};
