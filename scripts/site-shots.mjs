// Gerçek uygulama ekran görüntüleri (issue #2 — sahte/stok görsel yok).
// Uygulamanın KENDİ SAYFALARINDAN Playwright ile yakalanır:
//   node scripts/site-shots.mjs
// Çıktı: www/public/images/shots/<ad>.png (Türkçe) + images/shots/en/<ad>.png (İngilizce).
// Ekranların hangi sayfadan geldiği site-build'in hero etiketleriyle birebir aynı olmalı;
// scripts/verify-site.mjs bu listeyi okuyup karşılaştırıyor.
import { insideRoot } from "./script-utils.cjs";
import http from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_TR = join(ROOT, "www", "public", "images", "shots");
const OUT_EN = join(ROOT, "www", "public", "images", "shots", "en");
const OUT_TR_DARK = join(OUT_TR, "dark");
const OUT_EN_DARK = join(OUT_EN, "dark");
const PORT = 4833;
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent((req.url || "/").split("?")[0]);
    const data = await readFile(insideRoot(join(ROOT, "www"), p));
    res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
mkdirSync(OUT_TR, { recursive: true });
mkdirSync(OUT_EN, { recursive: true });
mkdirSync(OUT_TR_DARK, { recursive: true });
mkdirSync(OUT_EN_DARK, { recursive: true });

// Hava durumu kartı ağ isteğini beklemesin: açık-meteo'ya kısa süre tanınır.
const PAGES = [
  { name: "home", path: "nexus-home.html", wait: 1400 },
  // "Cihaz Ekleme Merkezi": uygulamanin gercek cihaz ekleme/protokol secim ekrani.
  // Onceki "devices" kaynagi nexus-device.html (tek cihaz DETAYI) idi; kimlik secilmeden
  // acildiginda "Cihaz bulunamadi" hata karti yakalaniyordu (canli sitede olculdu).
  { name: "pair", path: "nexus-pair.html", wait: 1000 },
  { name: "energy", path: "nexus-energy.html", wait: 800 },
  { name: "smart", path: "nexus-smart.html", wait: 800 },
  { name: "chat", path: "nexus-chat.html", wait: 900 },
  { name: "lighting", path: "nexus-lighting-master.html", wait: 800 },
  // Sahne adımları yalnız ağ protokolü bilinen cihazlar için listelenir (telefon/masaüstü
  // uygulamasındaki durum). Protokol yalnız bu sayfada verilir: diğer ekranlar ağa ping atmaz.
  { name: "scenes", path: "nexus-movie-mode.html", wait: 1200, protocol: "shelly" },
  { name: "settings", path: "nexus-settings.html", wait: 800 },
];

// Pazarlama sitesinin hero'su bu görselleri "şu ekran" diye etiketliyor. Bazı uygulama
// sayfaları kimlik/parametre olmadan açıldığında boşluk veya HATA kartı gösteriyor
// (nexus-device.html → "Cihaz bulunamadı"): canlı sitede o hata kartı "Cihazlar &
// Odalar" etiketiyle yayınlanmıştı. Ekran görüntüsü hata/boş durum yakalarsa betik
// durur — bayat ya da yanlış görsel üretim hattına giremez.
// Aşağıdaki diziler UYGULAMANIN KENDİ metinleridir (ölçüldü), uydurma değil.
const BANNED = [
  // kırık/hatalı durum
  "cihaz bulunamadı", "device not found",
  // cihaz bekleyen boş durumlar: hero'da "boş ekran" pazarlanmaz
  "aydınlatma cihazı yok", "no lighting devices",
  "önce cihaz ekle", "add a device first",
  "henüz eklenmiş cihaz yok", "henüz kayıtlı cihaz yok",
  "uygun cihaz yok", "no suitable device",
];

// Örnek ev: ekranlar uygulamanın KENDİ depolama biçimiyle doldurulur (nexusPairedDevices /
// nexusHousehold), yani görseldeki arayüz gerçek arayüzün ta kendisidir; yalnızca içindeki
// veri bir kullanıcının kurulu evi gibi görünür. protocol alanı BİLEREK yazılmaz:
// device-controls.js isLan() protocol istediği için hiçbir cihaz ağa pinglenmez —
// yakalama çevrimdışı da aynı çıkar ve ağ bekleyerek zaman kaybedilmez.
const SAMPLE_HOME = {
  tr: {
    rooms: ["Salon", "Yatak Odası", "Mutfak"],
    devices: [
      { id: "paired-0", name: "Salon Ampulü", host: "192.168.1.21", icon: "lightbulb", img: "generic-led-bulb.png", room: "Salon", caps: ["switch", "brightness"], state: { switch: true, brightness: 85 } },
      { id: "paired-1", name: "Tavan Lambası", host: "192.168.1.22", icon: "lightbulb", img: "generic-ceiling-light.png", room: "Salon", caps: ["switch", "brightness"], state: { switch: true, brightness: 70 } },
      { id: "paired-2", name: "Yatak Odası Lambası", host: "192.168.1.23", icon: "lightbulb", img: "generic-table-lamp.png", room: "Yatak Odası", caps: ["switch", "brightness"], state: { switch: false, brightness: 50 } },
      { id: "paired-3", name: "Mutfak Prizi", host: "192.168.1.24", icon: "plug", img: "generic-smart-plug.png", room: "Mutfak", state: { switch: true } },
      { id: "paired-4", name: "Salon Hoparlörü", host: "192.168.1.25", icon: "speaker", img: "generic-smart-speaker.png", room: "Salon", state: { switch: false } },
    ],
  },
  en: {
    rooms: ["Living Room", "Bedroom", "Kitchen"],
    devices: [
      { id: "paired-0", name: "Living Room Light", host: "192.168.1.21", icon: "lightbulb", img: "generic-led-bulb.png", room: "Living Room", caps: ["switch", "brightness"], state: { switch: true, brightness: 85 } },
      { id: "paired-1", name: "Ceiling Light", host: "192.168.1.22", icon: "lightbulb", img: "generic-ceiling-light.png", room: "Living Room", caps: ["switch", "brightness"], state: { switch: true, brightness: 70 } },
      { id: "paired-2", name: "Bedroom Lamp", host: "192.168.1.23", icon: "lightbulb", img: "generic-table-lamp.png", room: "Bedroom", caps: ["switch", "brightness"], state: { switch: false, brightness: 50 } },
      { id: "paired-3", name: "Kitchen Plug", host: "192.168.1.24", icon: "plug", img: "generic-smart-plug.png", room: "Kitchen", state: { switch: true } },
      { id: "paired-4", name: "Living Room Speaker", host: "192.168.1.25", icon: "speaker", img: "generic-smart-speaker.png", room: "Living Room", state: { switch: false } },
    ],
  },
};

// addInitScript fonksiyonu seri hale getirildiği için kapanış kullanamaz: veriler
// ikinci argümanla (SEED_ARG) geçilir.
const seedFn = (h) => {
  localStorage.setItem("nexusLanguage", h.lang);
  localStorage.setItem("nexusLanguageManual", "1");
  localStorage.setItem("nexusThemeSystem", "false");
  localStorage.setItem("nexusDarkMode", h.dark ? "true" : "false");
  localStorage.setItem("nexusCurrentUser", "shots@nexus.local");
  localStorage.setItem("nexusEverLoggedIn", "1");
  localStorage.setItem("shots@nexus.local_nexusThemeSystem", "false");
  localStorage.setItem("shots@nexus.local_nexusDarkMode", h.dark ? "true" : "false");
  localStorage.setItem("shots@nexus.local_nexusUserEmail", "shots@nexus.local");
  localStorage.setItem("shots@nexus.local_nexusUserName", "Alex");
  localStorage.setItem("shots@nexus.local_nexusNotifSetupDone", "1");
  localStorage.setItem("shots@nexus.local_nexusOnboarded", "true");
  localStorage.setItem("shots@nexus.local_nexusPairedDevices", JSON.stringify(h.devices));
  localStorage.setItem("shots@nexus.local_nexusHousehold", JSON.stringify([{ name: h.lang === "tr" ? "Evim" : "My Home", rooms: h.rooms }]));
};
const SEED_ARG = {
  tr: { lang: "tr", dark: false, devices: SAMPLE_HOME.tr.devices, rooms: SAMPLE_HOME.tr.rooms },
  en: { lang: "en", dark: false, devices: SAMPLE_HOME.en.devices, rooms: SAMPLE_HOME.en.rooms },
  trDark: { lang: "tr", dark: true, devices: SAMPLE_HOME.tr.devices, rooms: SAMPLE_HOME.tr.rooms },
  enDark: { lang: "en", dark: true, devices: SAMPLE_HOME.en.devices, rooms: SAMPLE_HOME.en.rooms },
};

const browser = await chromium.launch();

// Ortak: sayfayı aç, hata/boş durum var mı diye metnine bak, sonra yakala.
async function shoot(context, p, outDir, tag) {
  const pg = await context.newPage();
  // End the preview between sections, clear of the phone's rounded corners.
  if (["energy", "lighting"].includes(p.name)) {
    await pg.setViewportSize({ width: 375, height: 812 });
  }
  const errors = [];
  pg.on("pageerror", (e) => errors.push(e.message));
  await pg.route("**/*", (route) => new URL(route.request().url()).origin === `http://127.0.0.1:${PORT}`
    ? route.continue() : route.abort());
  if (p.protocol) {
    await pg.addInitScript((protocol) => {
      const key = "shots@nexus.local_nexusPairedDevices";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      // Use three devices so both the Start and Last run rows fit in the shot.
      localStorage.setItem(key, JSON.stringify(list.slice(0, 3).map((d) => ({ ...d, protocol }))));
    }, p.protocol);
    // Örnek adreslere gerçek istek çıkmasın.
    await pg.route(/^https?:\/\/192\.168\./, (route) => route.abort());
  }
  await pg.goto(`http://127.0.0.1:${PORT}/${p.path}`, { waitUntil: "domcontentloaded", timeout: 20000 });
  await pg.waitForTimeout(p.wait);
  await pg.evaluate(async () => {
    await document.fonts.ready;
    const visible = [...document.images].filter((img) => {
      const r = img.getBoundingClientRect();
      return r.width && r.height && r.bottom > 0 && r.top < innerHeight;
    });
    await Promise.all(visible.map(async (img) => {
      try {
        await img.decode();
      } catch {
        throw new Error("Image decode failed: " + (img.currentSrc || img.src).slice(0, 180) + " " + img.className);
      }
    }));
  });
  if (errors.length || new URL(pg.url()).pathname !== "/" + p.path) {
    throw new Error(`${tag}/${p.name} ${pg.url()} ${errors.join(", ")}`);
  }
  // FAB gerçek telefonda sağ kenara yapışık (right:0, sol köşeleri yuvarlak). Kaydırma
  // çubuğu ve dock animasyonu onu içeride yüzer gibi gösteriyordu.
  // CSP style-src 'self' inline <style> bloklarını reddeder; aynı capture stilini
  // CSSOM üzerinden uygula ki üretici güncel uygulama sayfalarıyla da çalışsın.
  await pg.evaluate(() => {
    for (const el of [document.documentElement, document.body]) {
      el.style.setProperty("overflow", "hidden", "important");
      el.style.setProperty("margin", "0", "important");
    }
    const fab = document.querySelector(".nexus-ai-fab");
    if (fab) {
      fab.style.setProperty("transform", "none", "important");
      fab.style.setProperty("opacity", "1", "important");
      fab.style.setProperty("right", "0", "important");
      fab.classList.remove("docked", "show-label", "pulse");
      const label = fab.querySelector(".fab-label");
      if (label) label.style.setProperty("display", "none", "important");
    }
  });
  if (p.name === "home") {
    const readable = await pg.locator(".nx-room-head").evaluateAll((rooms) =>
      rooms.length > 0 && rooms.every((room) =>
        parseFloat(getComputedStyle(room).columnGap) >= 10 &&
        room.querySelector("span")?.getBoundingClientRect().height >= 22));
    if (!readable) throw new Error(tag + ": room name or device count too cramped");
  }
  if (p.name === "scenes") {
    const rows = await pg.locator(".nx-scene-meta__row").evaluateAll((nodes) =>
      nodes.map((node) => {
        const label = node.querySelector(".nx-scene-meta__label > span:last-child").getBoundingClientRect();
        const value = node.querySelector("b").getBoundingClientRect();
        return value.top >= label.bottom && Math.abs(value.left - label.left) < 1 &&
          node.getBoundingClientRect().bottom <= innerHeight - 32;
      }));
    if (rows.length !== 2 || !rows.every(Boolean)) throw new Error(tag + ": scene details clipped");
  }
  if (p.name === "chat") {
    const gap = await pg.locator("#nx-chat-chips-note").evaluate((title) =>
      title.nextElementSibling.querySelector("button").getBoundingClientRect().top -
      title.getBoundingClientRect().bottom);
    if (gap < 15) throw new Error(tag + ": shortcut heading too close to buttons");
  }
  const body = (await pg.evaluate(() => document.body.innerText)).toLowerCase();
  if (body.trim().length < 20) {
    console.error(`✗ ${tag} ${p.name}: boş sayfa yakalandı (metin < 20 karakter) — ${p.path}`);
    process.exitCode = 1;
    await pg.close();
    return false;
  }
  const bad = BANNED.filter((b) => body.includes(b));
  if (bad.length) {
    console.error(`✗ ${tag} ${p.name}: kaynakta hata/boş durum var (${bad.join(" | ")}) — ${p.path}`);
    console.error("  Hero'da bu ekran pazarlanamaz: ya örnek evi genişlet (SAMPLE_HOME),\n  ya da PAGES listesinden dolu bir ekran seç.");
    process.exitCode = 1;
    await pg.close();
    return false;
  }
  // animations:"disabled": giriş animasyonunun ortasında yakalanan soluk kareyi
  // engeller (sonsuz animasyonlar iptal, sonlu olanlar son durumuna atlanır).
  await pg.screenshot({ path: join(outDir, `${p.name}.png`), animations: "disabled" });
  console.log(`✓ ${tag}: ${p.name}.png`);
  await pg.close();
  return true;
}

// 1. Türkçe Ekran Görüntüleri
const ctxTr = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "tr-TR",
});
await ctxTr.addInitScript(seedFn, SEED_ARG.tr);

console.log("→ Türkçe ekran görüntüleri yakalanıyor…");
for (const p of PAGES) await shoot(ctxTr, p, OUT_TR, "TR");
await ctxTr.close();

// 2. İngilizce Ekran Görüntüleri
const ctxEn = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  colorScheme: "light",
});
await ctxEn.addInitScript(seedFn, SEED_ARG.en);

console.log("→ İngilizce ekran görüntüleri yakalanıyor…");
for (const p of PAGES) await shoot(ctxEn, p, OUT_EN, "EN");
await ctxEn.close();

// 3. Türkçe Koyu Tema Ekran Görüntüleri
const ctxTrDark = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "tr-TR",
  colorScheme: "dark",
});
await ctxTrDark.addInitScript(seedFn, SEED_ARG.trDark);

console.log("→ Türkçe (koyu tema) ekran görüntüleri yakalanıyor…");
for (const p of PAGES) await shoot(ctxTrDark, p, OUT_TR_DARK, "TR-DARK");
await ctxTrDark.close();

// 4. İngilizce Koyu Tema Ekran Görüntüleri
const ctxEnDark = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "en-US",
  colorScheme: "dark",
});
await ctxEnDark.addInitScript(seedFn, SEED_ARG.enDark);

console.log("→ İngilizce (koyu tema) ekran görüntüleri yakalanıyor…");
for (const p of PAGES) await shoot(ctxEnDark, p, OUT_EN_DARK, "EN-DARK");
await ctxEnDark.close();

await browser.close();
server.close();
if (process.exitCode) {
  console.error("✗ Ekran görüntüleri eksik: yukarıdaki hata/boş durum sayfalarını düzelt.");
} else {
  console.log("Tüm ekran görüntüleri (TR & EN) hazır:", OUT_TR);
}
