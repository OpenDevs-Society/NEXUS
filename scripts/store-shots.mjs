// Mağaza ekran görüntüleri (1920×1080). Uygulama, CI'daki resmi Home Assistant'ın "demo" cihazlarına
// kendi eşleştirme ekranından gerçekten bağlanır; ekrandaki her durum o örnekten okunur, hiçbiri elle
// yazılmaz. Görüntüler yayımlanırken "Home Assistant demo cihazlarıyla" notu eklenmelidir.
// .github/workflows/store-shots.yml çalıştırır; çıktı store-out/<dil>/.
import { createRequire } from "node:module";
import http from "node:http";
import { mkdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HA, onboard } from "./ha-ci.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { insideRoot } = require("./script-utils.cjs");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WWW = join(ROOT, "www");
const PORT = 4455;
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".webp": "image/webp" };

const server = http.createServer((req, res) => {
  const file = insideRoot(WWW, decodeURIComponent(req.url.split("?")[0]));
  if (!file || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

// Eklenecek demo varlıkları ve kullanıcının vereceği oda adları.
const PICK = {
  "light.ceiling_lights": "living",
  "light.kitchen_lights": "kitchen",
  "light.bed_light": "bedroom",
  "climate.hvac": "living",
  "cover.living_room_window": "living",
  "lock.front_door": "entrance",
  "media_player.living_room": "living",
  "fan.living_room_fan": "living",
  "switch.decorative_lights": "entrance",
  "vacuum.demo_vacuum_0_ground_floor": "living",
  "sensor.outside_temperature": "entrance",
  "sensor.outside_humidity": "entrance",
};
const ROOMS = {
  en: { living: "Living room", kitchen: "Kitchen", bedroom: "Bedroom", entrance: "Entrance" },
  tr: { living: "Salon", kitchen: "Mutfak", bedroom: "Yatak odası", entrance: "Giriş" },
};
// Cihazlara kullanıcının vereceği adlar (Home Assistant demo adları İngilizce gelir).
const NAMES = {
  en: { "climate.hvac": "Air conditioner" },
  tr: {
    "light.ceiling_lights": "Tavan lambası",
    "light.kitchen_lights": "Mutfak lambası",
    "light.bed_light": "Yatak lambası",
    "climate.hvac": "Klima",
    "cover.living_room_window": "Salon penceresi",
    "lock.front_door": "Giriş kapısı",
    "media_player.living_room": "Televizyon",
    "fan.living_room_fan": "Vantilatör",
    "switch.decorative_lights": "Dekor ışığı",
    "vacuum.demo_vacuum_0_ground_floor": "Robot süpürge",
    "sensor.outside_temperature": "Dış sıcaklık",
    "sensor.outside_humidity": "Dış nem",
  },
};
const SHOTS = [
  ["01-home", () => "nexus-home.html"],
  ["02-light", (at) => `nexus-device.html?i=${at("light.ceiling_lights")}`],
  ["03-climate", (at) => `nexus-device.html?i=${at("climate.hvac")}`],
  ["04-room-scenes", () => "nexus-room-scenes.html"],
  ["05-leaving-home", () => "nexus-leave-home-summary.html"],
  ["06-add-device", () => "nexus-pair.html"],
  ["07-home-dark", () => "nexus-home.html", { dark: true }],
];

const token = await onboard();
const browser = await chromium.launch();
for (const lang of ["en", "tr"]) {
  const out = join(ROOT, "store-out", lang);
  mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({
    // 1440×810 × 4/3 = 1920×1080: içerik kareyi doldurur, mağazanın küçük önizlemesinde de okunur.
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 4 / 3,
    locale: lang === "tr" ? "tr-TR" : "en-US",
  });
  await ctx.addInitScript((lang) => {
    const u = "store@nexus.local";
    localStorage.setItem("nexusLanguage", lang);
    localStorage.setItem("nexusLanguageManual", "1");
    localStorage.setItem("nexusCurrentUser", u);
    localStorage.setItem(u + "_nexusUserEmail", u);
    localStorage.setItem(u + "_nexusUserName", "Alex");
    localStorage.setItem(u + "_nexusNotifSetupDone", "1");
  }, lang);
  // Yalnız yerel sunucu ve Home Assistant: hiçbir dış servise gidilmez.
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = `http://127.0.0.1:${PORT}/`;

  await page.goto(base + "nexus-pair.html");
  await page.fill("#ha-direct-host", HA);
  await page.fill("#ha-direct-token", token);
  await page.click("#ha-direct-connect-btn");
  await page.waitForSelector("#ha-list button", { timeout: 30000 });
  const added = await page.evaluate((wanted) => {
    /* global haEntities, addHaEntity */
    let n = 0;
    for (const id of wanted) {
      const i = haEntities.findIndex((e) => e.entity === id);
      if (i !== -1) {
        addHaEntity(i);
        n++;
      }
    }
    return n;
  }, Object.keys(PICK));
  console.log(`${lang}: ${added}/${Object.keys(PICK).length} demo cihazı eklendi`);
  if (added < 8) throw new Error("demo cihazları eklenemedi");

  // Kullanıcının yapacağı gibi cihazlara oda ve ad ver.
  const order = await page.evaluate(
    ({ pick, rooms, names }) => {
      const list = JSON.parse(window.nexusGetItem("nexusPairedDevices") || "[]");
      for (const d of list) {
        if (pick[d.entity]) d.room = rooms[pick[d.entity]];
        if (names[d.entity]) d.name = names[d.entity];
      }
      window.nexusSetItem("nexusPairedDevices", JSON.stringify(list));
      return list.map((d) => d.entity);
    },
    { pick: PICK, rooms: ROOMS[lang], names: NAMES[lang] },
  );
  const at = (id) => order.indexOf(id);

  for (const [name, path, opts] of SHOTS) {
    if (opts?.dark) await page.evaluate(() => window.nexusSetItem("nexusDarkMode", "true"));
    await page.goto(base + path(at));
    await page.waitForTimeout(4000);
    // Tıklamadan kalan imleç bir düğmeyi üzerine gelinmiş gibi boyamasın.
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    await page.screenshot({ path: join(out, `${name}.png`) });
    console.log(`${lang}/${name} çekildi`);
  }
  if (errors.length) console.log(`${lang} sayfa hataları: ${[...new Set(errors)].join(" | ")}`);
  await ctx.close();
}
await browser.close();
server.close();
