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
  ["08-smart", () => "nexus-smart.html"],
  ["09-lighting", () => "nexus-lighting-master.html"],
  ["10-settings", () => "nexus-settings.html", { dark: true }],
];

// Local design review without Docker. Only this explicit mode intercepts the
// demo service. Keep the real Home Assistant workflow as the default.
const sample = process.argv.includes("--sample");
const sampleStates = [
  ["Ceiling lights", "on", { brightness: 191, supported_color_modes: ["hs", "color_temp"], hs_color: [40, 62], color_temp: 310 }],
  ["Kitchen lights", "on", { brightness: 150 }],
  ["Bed light", "off", { brightness: 100 }],
  ["Air conditioner", "cool", { current_temperature: 24, temperature: 22, hvac_modes: ["off", "cool", "heat", "auto"], fan_modes: ["low", "medium", "high", "auto"], fan_mode: "auto" }],
  ["Living room window", "closed", { current_position: 0 }],
  ["Front door", "locked"],
  ["Television", "off"],
  ["Fan", "off"],
  ["Decorative lights", "on"],
  ["Robot vacuum", "docked"],
  ["Outside temperature", "18", { device_class: "temperature", unit_of_measurement: "°C" }],
  ["Outside humidity", "54", { device_class: "humidity", unit_of_measurement: "%" }],
].map(([friendly_name, state, attrs], i) => ({
  entity_id: Object.keys(PICK)[i], state, attributes: { friendly_name, ...attrs },
}));
const token = sample ? "nexus-local-shot-fixture" : await onboard();
const host = sample ? "http://127.0.0.1:8123" : HA;
const browser = await chromium.launch();
for (const lang of ["en", "tr"]) {
  const out = join(ROOT, sample ? ".shot-store-sample" : "store-out", lang);
  // Keep the demo authorization in this runner. The page only handles a fixture.
  mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({
    // 1440×810 × 4/3 = 1920×1080: içerik kareyi doldurur, mağazanın küçük önizlemesinde de okunur.
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 4 / 3,
    serviceWorkers: "block",
    locale: lang === "tr" ? "tr-TR" : "en-US",
  });
  await ctx.addInitScript((lang) => {
    // Simulate the native vault only inside this isolated screenshot context.
    // No Home Assistant credential is persisted in the browser.
    const memory = new Map();
    window.NexusSecure = {
      available: () => true,
      encrypt: (text) => {
        const key = crypto.randomUUID();
        memory.set(key, text);
        return key;
      },
      decrypt: (key) => memory.get(key) || null,
    };
    const u = "store@nexus.local";
    localStorage.setItem("nexusLanguage", lang);
    localStorage.setItem("nexusLanguageManual", "1");
    localStorage.setItem("nexusCurrentUser", u);
    localStorage.setItem(u + "_nexusUserEmail", u);
    localStorage.setItem(u + "_nexusUserName", "Alex");
    localStorage.setItem(u + "_nexusNotifSetupDone", "1");
    localStorage.setItem(u + "_nexusThemeSystem", "false");
  }, lang);
  // Yalnız yerel sunucu ve Home Assistant: hiçbir dış servise gidilmez.
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  if (!sample) await ctx.route(host + "/api/**", async (route) => {
    const response = await route.fetch({
      headers: { ...route.request().headers(), authorization: "Bearer " + token },
      maxRedirects: 0,
    });
    await route.fulfill({ response });
  });
  if (sample) await ctx.route(host + "/**", (r) => {
    const path = new URL(r.request().url()).pathname;
    const json = path === "/api/states" ? sampleStates :
      sampleStates.find((s) => path === "/api/states/" + s.entity_id);
    return r.fulfill({
      headers: { "Access-Control-Allow-Origin": "http://127.0.0.1:" + PORT, "Access-Control-Allow-Headers": "Authorization, Content-Type" },
      status: json ? 200 : 404,
      json: json || {},
    });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const base = `http://127.0.0.1:${PORT}/`;

  await page.goto(base + "nexus-pair.html");
  await page.fill("#ha-direct-host", host);
  await page.fill("#ha-direct-token", "nexus-local-shot-fixture");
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
  if (order.length < 8) throw new Error("Demo devices not saved");
  const at = (id) => order.indexOf(id);

  for (const [name, path, opts] of SHOTS) {
    await page.evaluate((dark) => {
      window.nexusSetItem("nexusDarkMode", String(dark));
      localStorage.setItem("nexusDarkMode", String(dark));
      localStorage.setItem("nexusThemeSystem", "false");
    }, !!opts?.dark);
    await page.goto(base + path(at));
    await page.waitForTimeout(sample ? 1300 : 4000);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    if (new URL(page.url()).pathname !== "/" + path(at).split("?")[0]) throw new Error(page.url());
    // Tıklamadan kalan imleç bir düğmeyi üzerine gelinmiş gibi boyamasın.
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    if (await page.locator("html.dark").count() !== Number(!!opts?.dark)) throw new Error("Tema: " + name);
    await page.screenshot({ path: join(out, `${name}.png`), animations: "disabled" });
    console.log(`${lang}/${name} çekildi`);
  }
  if (errors.length) throw new Error(`${lang} sayfa hataları: ${[...new Set(errors)].join(" | ")}`);
  await ctx.close();
}
await browser.close();
server.close();
