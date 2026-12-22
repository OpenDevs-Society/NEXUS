// NEXUS bağlayıcılarını GERÇEK yazılımlara karşı doğrular: resmi Home Assistant (kendi "demo"
// entegrasyonunun sanal varlıklarıyla) ve Eclipse Mosquitto. .github/workflows/real-software.yml
// ikisini de konteynerde başlatır. Fiziksel cihaz doğrulaması DEĞİLDİR
// (docs/HARDWARE-VERIFICATION.md): Zigbee2MQTT tarafı burada belgesine göre taklit edilir.
//   HA_URL (vars. http://127.0.0.1:8123), MQTT_PORT (1883), MQTT_USER, MQTT_PASS
import { readFileSync } from "node:fs";
import net from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const HA = process.env.HA_URL || "http://127.0.0.1:8123";
const MQTT_HOST = "127.0.0.1";
const MQTT_PORT = Number(process.env.MQTT_PORT || 1883);
const MQTT_USER = process.env.MQTT_USER || "";
const MQTT_PASS = process.env.MQTT_PASS || "";

const results = [];
const ok = (name) => results.push({ name, ok: true });
const fail = (name, why) => results.push({ name, ok: false, why: String(why).slice(0, 220) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function until(fn, ms = 12000) {
  const end = Date.now() + ms;
  let last;
  for (;;) {
    try {
      last = await fn();
      if (last.done) return last;
    } catch (e) {
      last = { done: false, seen: e.message };
    }
    if (Date.now() > end) return last;
    await sleep(300);
  }
}
async function check(name, action, verify, ms) {
  try {
    await action();
  } catch (e) {
    return fail(name, `komut hatası: ${e.message}`);
  }
  if (!verify) return ok(name);
  const r = await until(verify, ms);
  return r.done ? ok(name) : fail(name, `durum değişmedi, görülen: ${JSON.stringify(r.seen)}`);
}

// ---- masaüstü köprüsü: desktop/main.cjs içindeki gerçek MQTT işleyicileri ----------------------
function desktopMqtt() {
  const main = read("desktop/main.cjs");
  const start = main.indexOf("const mqttSessions = new Map();");
  const endMark = 'ipcMain.handle("lan:mqtt-close"';
  const end = main.indexOf("\n", main.indexOf(endMark));
  if (start < 0 || end <= start) throw new Error("desktop/main.cjs MQTT bölümü bulunamadı");
  const handlers = {};
  const ipcMain = { handle: (name, fn) => (handlers[name] = fn) };
  new Function("ipcMain", "tcp", "isPrivateHost", main.slice(start, end))(
    ipcMain,
    net,
    (host) => host === MQTT_HOST,
  );
  const call = async (name, arg) => handlers[name](null, arg);
  return {
    open: (o) => call("lan:mqtt-open", o),
    send: (o) => call("lan:mqtt-send", o),
    recv: (o) => call("lan:mqtt-recv", o),
    close: (id) => call("lan:mqtt-close", id),
  };
}

function loadApp({ desktop = false, nx } = {}) {
  const store = new Map();
  const win = {
    nexusGetItem: (k) => store.get(k) ?? null,
    nexusSetItem: (k, v) => void store.set(k, v),
    NX: nx,
  };
  if (desktop) {
    win.nexusDesktop = {
      http: () => Promise.reject(new Error("bu testte http köprüsü yok")),
      mqttSession: desktopMqtt(),
    };
  }
  new Function("window", read("src/app/lan-mqtt.js"))(win);
  new Function("window", "fetch", read("src/app/lan-connectors.js"))(win, fetch);
  return win;
}

// ---- Home Assistant kurulumu ------------------------------------------------------------------
async function api(path, { token, method = "GET", body, form } = {}) {
  const res = await fetch(HA + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: form ? new URLSearchParams(form) : body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 120)}`);
  return text ? JSON.parse(text) : null;
}

async function onboard() {
  const client = `${HA}/`;
  const { auth_code } = await api("/api/onboarding/users", {
    method: "POST",
    body: {
      client_id: client,
      name: "NEXUS CI",
      username: "nexus",
      password: "nexus-ci-only",
      language: "en",
    },
  });
  const t = await api("/auth/token", {
    method: "POST",
    form: { grant_type: "authorization_code", code: auth_code, client_id: client },
  });
  return t.access_token;
}

async function setupMqtt(token) {
  const flow = await api("/api/config/config_entries/flow", {
    token,
    method: "POST",
    body: { handler: "mqtt" },
  });
  const body = { broker: MQTT_HOST, port: MQTT_PORT, username: MQTT_USER, password: MQTT_PASS };
  // Yeni HA sürümleri gelişmiş alanları açılır bölümlerde bekler; bölüm adları şemadan okunur.
  for (const field of flow.data_schema || []) {
    if (field.type !== "expandable") continue;
    body[field.name] = {};
    for (const sub of field.schema || []) {
      if (sub.default !== undefined) body[field.name][sub.name] = sub.default;
      else if (sub.required) body[field.name][sub.name] = sub.selector?.boolean ? false : "off";
    }
    console.log(`MQTT akışı ${field.name}: ${JSON.stringify(field.schema).slice(0, 900)}`);
  }
  const done = await api(`/api/config/config_entries/flow/${flow.flow_id}`, {
    token,
    method: "POST",
    body,
  });
  if (done.type !== "create_entry")
    throw new Error("MQTT entegrasyonu kurulamadı: " + JSON.stringify(done));
}

const stateOf = (token, id) => api(`/api/states/${id}`, { token });
const expectState = (token, id, pick, want) => async () => {
  const s = await stateOf(token, id);
  const seen = pick(s);
  return { done: want(seen), seen };
};
const near = (target, tol = 1) => (v) => typeof v === "number" && Math.abs(v - target) <= tol;

// ---- 1) NEXUS → Home Assistant: her varlık, her yetenek ---------------------------------------
async function homeAssistantConnector(token) {
  const lan = loadApp().nexusLan;

  const found = await lan.identify(HA).catch((e) => ({ error: e.message }));
  if (found && found.protocol === "homeassistant") ok("ha: adresten tanıma");
  else fail("ha: adresten tanıma", JSON.stringify(found));

  try {
    await lan.homeassistant.entities(HA, "gecersiz-jeton");
    fail("ha: yanlış jeton reddedilir", "liste döndü");
  } catch (e) {
    if (e.code === "auth") ok("ha: yanlış jeton reddedilir");
    else fail("ha: yanlış jeton reddedilir", e.message);
  }

  const list = await lan.homeassistant.entities(HA, token);
  console.log(`HA varlığı: ${list.length}`);
  if (!list.length) return fail("ha: varlık listesi", "boş");
  ok("ha: varlık listesi");

  for (const item of list) {
    const device = {
      host: HA,
      protocol: "homeassistant",
      haToken: token,
      entity: item.entity,
      kind: item.kind,
      caps: item.caps,
      options: item.options || {},
    };
    const id = item.entity;
    const domain = id.split(".")[0];
    const label = (cap) => `ha ${id}: ${cap}`;
    const write = (cap, v) => () => lan.write(device, cap, v);
    const has = (cap) => item.caps.includes(cap);
    // Uygulamanın gerçekten gösterdiği kontroller: cihazın gizlettiği özellikler denenmez.
    const shown = (feature) => !(device.options.hide || []).includes(feature);

    try {
      await lan.read(device);
      ok(label("okuma"));
    } catch (e) {
      fail(label("okuma"), e.message);
      continue;
    }
    const before = await stateOf(token, id);
    if (before.state === "unavailable") continue;

    if (has("switch")) {
      const readSwitch = async () => (await lan.read(device)).switch;
      for (const value of [!(await readSwitch()), await readSwitch()]) {
        await check(label(`aç/kapat → ${value}`), write("switch", value), async () => {
          const seen = await readSwitch();
          return { done: seen === value, seen: { switch: seen, ha: (await stateOf(token, id)).state } };
        }, domain === "cover" ? 30000 : 12000);
      }
    }
    if (domain === "light" && has("brightness"))
      await check(label("parlaklık 40"), write("brightness", 40),
        expectState(token, id, (s) => Math.round((s.attributes.brightness / 255) * 100), near(40)));
    if (has("color"))
      await check(label("renk kırmızı"), write("color", "#ff0000"),
        expectState(token, id, (s) => s.attributes.rgb_color,
          (c) => Array.isArray(c) && c[0] > 240 && c[1] < 40 && c[2] < 40));
    if (has("colorTemp"))
      await check(label("renk sıcaklığı 3000K"), write("colorTemp", 3000),
        expectState(token, id, (s) => s.attributes.color_temp_kelvin, near(3000, 60)));
    if (domain === "cover" && shown("position"))
      await check(label("konum 40"), write("position", 40),
        expectState(token, id, (s) => s.attributes.current_position, near(40, 10)), 30000);
    if (has("tilt"))
      await check(label("eğim 60"), write("tilt", 60),
        expectState(token, id, (s) => s.attributes.current_tilt_position, near(60, 10)), 30000);
    if (domain === "cover" && shown("coverStop")) await check(label("durdur"), write("coverStop", true));
    // Demo'nun "poorly_installed_door" kilidi kasıtlı olarak sıkışır (jammed); kilitlenmesi beklenmez.
    if (domain === "lock" && !id.includes("poorly_installed"))
      for (const value of [false, true])
        await check(label(value ? "kilitle" : "aç"), write("lock", value),
          async () => {
            const seen = (await lan.read(device)).locked;
            return { done: seen === value, seen };
          });
    if (domain === "climate") {
      const a = before.attributes;
      if (has("hvacMode"))
        for (const [key, mode] of Object.entries(device.options.hvacMap || {}))
          await check(label(`mod ${key}`), write("hvacMode", key),
            expectState(token, id, (s) => s.state, (v) => v === mode));
      if (typeof a.temperature === "number" && shown("target")) {
        const target = Math.min((a.max_temp || 30) - 1, Math.max((a.min_temp || 16) + 1, 23));
        await check(label(`hedef ${target}`), write("target", target),
          expectState(token, id, (s) => s.attributes.temperature, near(target, 0.6)));
      }
      if (has("fanMode"))
        for (const [key, mode] of Object.entries(device.options.fanMap || {}))
          await check(label(`fan ${key}`), write("fanMode", key),
            expectState(token, id, (s) => s.attributes.fan_mode, (v) => v === mode));
      if (has("swing"))
        await check(label("salınım aç"), write("swing", true),
          expectState(token, id, (s) => s.attributes.swing_mode, (v) => v === device.options.swing.on));
    }
    if (domain === "fan") {
      if (has("fanMode"))
        await check(label("hız orta"), write("fanMode", "mid"),
          expectState(token, id, (s) => s.attributes.percentage, (v) => v > 33 && v <= 67));
      if (has("swing"))
        await check(label("salınım aç"), write("swing", true),
          expectState(token, id, (s) => s.attributes.oscillating, (v) => v === true));
    }
    if (domain === "humidifier" && has("targetHumidity"))
      await check(label("hedef nem 45"), write("targetHumidity", 45),
        expectState(token, id, (s) => s.attributes.humidity, near(45)));
    if (domain === "media_player") {
      if (has("volume"))
        await check(label("ses 30"), write("volume", 30),
          expectState(token, id, (s) => Math.round(s.attributes.volume_level * 100), near(30)));
      if (has("mute"))
        await check(label("sessiz"), write("mute", true),
          expectState(token, id, (s) => s.attributes.is_volume_muted, (v) => v === true));
      if (has("source")) {
        const source = device.options.source.at(-1);
        await check(label(`kaynak ${source}`), write("source", source),
          expectState(token, id, (s) => s.attributes.source, (v) => v === source));
      }
      for (const t of device.options.transport || [])
        await check(label(`medya ${t}`), write("transport", t));
    }
    if (domain === "vacuum") {
      if (has("suction")) {
        const speed = device.options.suction.at(-1);
        await check(label(`emiş ${speed}`), write("suction", speed),
          expectState(token, id, (s) => s.attributes.fan_speed, (v) => v === speed));
      }
      const modes = device.options.vacuumModes || ["cleaning", "paused", "docked"];
      if (modes.includes("cleaning"))
        await check(label("temizlemeye başla"), write("vacuum", "cleaning"), async () => {
          const seen = (await lan.read(device)).mode;
          return { done: seen === "cleaning", seen };
        });
      if (modes.includes("paused")) await check(label("duraklat"), write("vacuum", "paused"));
      if (modes.includes("docked")) await check(label("istasyona dön"), write("vacuum", "docked"));
    }
  }
}

// ---- 2) NEXUS → Home Assistant köprüsü (MQTT keşfi) -------------------------------------------
async function homeAssistantBridge(token) {
  const devices = [
    { name: "CI Lamba", kind: "light", protocol: "shelly", host: "192.168.1.50", fields: { switch: true, brightness: 60 } },
    { name: "CI Priz", kind: "plug", protocol: "shelly", host: "192.168.1.51", fields: { switch: false } },
    { name: "CI Klima", kind: "ac", protocol: "shelly", host: "192.168.1.52", fields: { switch: true, target: 22, temperature: 24 } },
  ];
  const calls = [];
  const nx = {
    kindOf: (d) => d.kind,
    hasPower: (d) => ["light", "ac", "plug"].includes(d.kind),
    setField: (i, field, value) => {
      calls.push(`${devices[i].name}.${field}=${value}`);
      devices[i].fields = { ...devices[i].fields, [field]: value };
    },
  };
  const lan = loadApp({ desktop: true, nx }).nexusLan;
  const creds = { mqttUser: MQTT_USER, mqttPass: MQTT_PASS };
  const addr = { host: MQTT_HOST, port: MQTT_PORT };
  const handle = lan.ha.bridgeStart(addr, creds, devices);

  const find = async (domain, name) =>
    (await api("/api/states", { token })).find(
      (s) => s.entity_id.startsWith(domain + ".") && String(s.attributes.friendly_name).startsWith(name),
    );
  const ids = {};
  for (const [domain, name] of [["light", "CI Lamba"], ["switch", "CI Priz"], ["climate", "CI Klima"]]) {
    const r = await until(async () => {
      const s = await find(domain, name);
      return { done: !!s && s.state !== "unavailable", seen: s ? s.state : "yok", id: s && s.entity_id };
    }, 20000);
    if (r.done) {
      ids[domain] = r.id;
      ok(`köprü: ${domain} HA'da göründü`);
    } else fail(`köprü: ${domain} HA'da göründü`, r.seen);
  }
  const service = (path, body) => api(`/api/services/${path}`, { token, method: "POST", body });
  const got = (entry) => async () => ({ done: calls.includes(entry), seen: calls.slice(-4) });

  if (ids.light) {
    await check("köprü: lamba durumu ve parlaklığı HA'da", async () => {},
      expectState(token, ids.light, (s) => [s.state, s.attributes.brightness],
        ([st, b]) => st === "on" && near(153, 3)(b)));
    await check("köprü: HA lambayı kapatır",
      () => service("light/turn_off", { entity_id: ids.light }), got("CI Lamba.switch=false"));
    await check("köprü: HA parlaklık 30 gönderir",
      () => service("light/turn_on", { entity_id: ids.light, brightness_pct: 30 }),
      got("CI Lamba.brightness=30"));
  }
  if (ids.switch) {
    await check("köprü: HA prizi açar",
      () => service("switch/turn_on", { entity_id: ids.switch }), got("CI Priz.switch=true"));
    await check("köprü: priz durumu HA'ya döner", async () => {},
      expectState(token, ids.switch, (s) => s.state, (v) => v === "on"));
  }
  if (ids.climate) {
    await check("köprü: klima hedefi ve oda sıcaklığı HA'da", async () => {},
      expectState(token, ids.climate,
        (s) => [s.state, s.attributes.temperature, s.attributes.current_temperature],
        ([st, t, c]) => st === "auto" && t === 22 && c === 24));
    await check("köprü: HA klima hedefini 25 yapar",
      () => service("climate/set_temperature", { entity_id: ids.climate, temperature: 25 }),
      got("CI Klima.target=25"));
    await check("köprü: HA klimayı kapatır",
      () => service("climate/set_hvac_mode", { entity_id: ids.climate, hvac_mode: "off" }),
      got("CI Klima.switch=false"));
  }
  handle.stop();
  await handle.ready;
  if (ids.light)
    await check("köprü: kapanınca HA'da çevrimdışı", async () => {},
      expectState(token, ids.light, (s) => s.state, (v) => v === "unavailable"));
}

// ---- 3) MQTT bağlayıcısı: gerçek broker, Zigbee2MQTT belgesine göre taklit cihaz --------------
async function mqttConnector() {
  const app = loadApp({ desktop: true });
  const lan = app.nexusLan;
  const P = app.nexusMqtt.packets;
  const bridge = desktopMqtt();
  const id = await bridge.open({ host: MQTT_HOST, port: MQTT_PORT });
  const send = (bytes) => bridge.send({ id, bytes: Array.from(bytes) });
  const parser = P.createParser();
  const lamp = { state: "OFF", brightness: 127 };
  let running = true;
  await send(P.encodeConnect({ clientId: "fake-z2m", keepAlive: 60, username: MQTT_USER, password: MQTT_PASS }));
  await send(P.encodePublish({
    topic: "zigbee2mqtt/bridge/devices",
    retain: true,
    payload: JSON.stringify([
      { type: "Coordinator", friendly_name: "Coordinator" },
      {
        type: "Router",
        friendly_name: "ci_lamba",
        supported: true,
        definition: {
          exposes: [{ type: "light", features: [{ name: "state" }, { name: "brightness", value_max: 254 }] }],
        },
      },
    ]),
  }));
  await send(P.encodeSubscribe({ packetId: 1, topics: ["zigbee2mqtt/ci_lamba/+"] }));
  const device = (async () => {
    while (running) {
      const bytes = await bridge.recv({ id, timeoutMs: 1000 });
      for (const p of bytes.length ? parser.feed(bytes) : []) {
        if (p.type !== "publish") continue;
        if (p.topic.endsWith("/set")) Object.assign(lamp, JSON.parse(P.text(p.payload)));
        await send(P.encodePublish({ topic: "zigbee2mqtt/ci_lamba", payload: JSON.stringify(lamp) }));
      }
    }
  })();

  const creds = { mqttUser: MQTT_USER, mqttPass: MQTT_PASS };
  try {
    const found = await lan.mqtt.listDevices(MQTT_HOST, MQTT_PORT, creds);
    if (found.devices.length === 1) ok("mqtt: cihaz listesi");
    else fail("mqtt: cihaz listesi", JSON.stringify(found));
  } catch (e) {
    fail("mqtt: cihaz listesi", e.message);
  }
  try {
    await lan.mqtt.listDevices(MQTT_HOST, MQTT_PORT, { mqttUser: MQTT_USER, mqttPass: "yanlis" });
    fail("mqtt: yanlış parola reddedilir", "bağlandı");
  } catch (e) {
    if (e.code === "auth") ok("mqtt: yanlış parola reddedilir");
    else fail("mqtt: yanlış parola reddedilir", `${e.code} ${e.message}`);
  }
  const dev = { host: `${MQTT_HOST}:${MQTT_PORT}`, protocol: "mqtt", entity: "ci_lamba", kind: "light", lanSecret: creds };
  await check("mqtt: aç", () => lan.write(dev, "switch", true),
    async () => ({ done: lamp.state === "ON", seen: lamp.state }));
  await check("mqtt: parlaklık 50", () => lan.write(dev, "brightness", 50),
    async () => ({ done: lamp.brightness === 127, seen: lamp.brightness }));
  await check("mqtt: durum okuma", async () => {}, async () => {
    const s = await lan.read(dev);
    return { done: s.switch === true && near(50)(s.brightness), seen: s };
  });
  running = false;
  await device;
  await bridge.close(id);
}

// -----------------------------------------------------------------------------------------------
const token = await onboard();
await setupMqtt(token);
for (const [name, run] of [
  ["ha-bağlayıcı", () => homeAssistantConnector(token)],
  ["ha-köprü", () => homeAssistantBridge(token)],
  ["mqtt", mqttConnector],
]) {
  try {
    await run();
  } catch (e) {
    fail(`${name}: beklenmeyen hata`, e.stack || e.message);
  }
}
const version = (await api("/api/config", { token })).version;
const bad = results.filter((r) => !r.ok);
console.log(`\nHome Assistant ${version} — ${results.length} denetim, ${bad.length} hata`);
for (const r of results) console.log(`${r.ok ? "GEÇTİ " : "KALDI "} ${r.name}${r.ok ? "" : ` — ${r.why}`}`);
process.exit(bad.length ? 1 : 0);
