import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Yerel sanal cihaz laboratuvarı.
 *
 * Bu dosyadaki HTTP sunucuları gerçek donanım değildir. Gerçek `lan-connectors.js`
 * kodunu Node fetch üzerinden yerel 127.0.0.1 sunucularına karşı çalıştırır; böylece
 * istek biçimi, durum okuma, HTTP hata yönetimi ve LAN güvenlik sınırı birlikte sınanır.
 * Sonuçlar `docs/COMPATIBILITY.md` içindeki gerçek cihaz doğrulaması yerine geçmez.
 */
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SOURCE = readFileSync(resolve(REPO_ROOT, "src/app/lan-connectors.js"), "utf8");

type LabRequest = {
  method: string;
  url: string;
  headers: Record<string, string | string[] | undefined>;
  body: string;
};
type LabHandler = (req: LabRequest, res: any) => void | Promise<void>;
type LabServer = {
  origin: string;
  requests: LabRequest[];
  close: () => Promise<void>;
};

const running: LabServer[] = [];

afterEach(async () => {
  await Promise.all(running.splice(0).map((server) => server.close()));
});

async function startDevice(handler: LabHandler): Promise<LabServer> {
  const requests: LabRequest[] = [];
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const item: LabRequest = {
      method: req.method || "GET",
      url: req.url || "/",
      headers: req.headers,
      body,
    };
    requests.push(item);
    try {
      await handler(item, res);
    } catch (error) {
      if (!res.headersSent) res.writeHead(500, { "content-type": "application/json" });
      console.error(error);
      res.end(JSON.stringify({ error: "lab handler failed" }));
    }
  });
  await new Promise<void>((resolveListen) => server.listen(0, "127.0.0.1", resolveListen));
  const address = server.address() as AddressInfo;
  let closePromise: Promise<void> | null = null;
  const lab: LabServer = {
    origin: `http://127.0.0.1:${address.port}`,
    requests,
    close: () => {
      if (closePromise) return closePromise;
      closePromise = new Promise<void>((resolveClose, rejectClose) => {
        server.close((error) => (error ? rejectClose(error) : resolveClose()));
        // Keep a failed/timeout test from leaving an idle keep-alive socket behind.
        server.closeAllConnections();
      });
      return closePromise;
    },
  };
  running.push(lab);
  return lab;
}

function json(res: any, value: unknown, status = 200) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
}

function notFound(res: any) {
  json(res, { error: "not found" }, 404);
}

function loadLab(fetchImpl: typeof fetch = fetch) {
  const win: Record<string, unknown> = {};
  new Function("window", "fetch", SOURCE)(win, fetchImpl);
  return (win as { nexusLan: any }).nexusLan;
}

function command(req: LabRequest) {
  return new URL(req.url, "http://lab.local").searchParams.get("cmnd") || "";
}

describe("sanal cihaz laboratuvarı · gerçek HTTP taşıması", () => {
  it("Shelly keşfi, durum okuma ve aç/kapat komutunu uçtan uca doğrular", async () => {
    let on = false;
    const device = await startDevice((req, res) => {
      const path = new URL(req.url, "http://lab.local").pathname;
      if (path === "/settings") {
        return json(res, {
          device: { type: "SHPLG-S", hostname: "lab-shelly" },
          name: "Lab Shelly",
        });
      }
      if (path === "/status") {
        return json(res, { relays: [{ ison: on }], meters: [{ power: 12.4 }] });
      }
      if (path === "/relay/0") {
        on = new URL(req.url, "http://lab.local").searchParams.get("turn") === "on";
        return json(res, { ison: on });
      }
      return notFound(res);
    });
    const lan = loadLab();
    const found = await lan.identify(device.origin);
    expect(found).toMatchObject({ protocol: "shelly", kind: "plug", name: "Lab Shelly" });
    const paired = { host: device.origin, protocol: "shelly", kind: "plug" };
    expect(await lan.read(paired)).toMatchObject({ switch: false, power: 12.4 });
    await lan.write(paired, "switch", true);
    expect(await lan.read(paired)).toMatchObject({ switch: true });
    expect(device.requests.some((req) => req.url === "/relay/0?turn=on")).toBe(true);
  });

  it("Tasmota Status ve Power komutlarını gerçek HTTP üzerinden uygular", async () => {
    let on = false;
    const device = await startDevice((req, res) => {
      const cmd = command(req);
      if (cmd === "Status 0") {
        return json(res, {
          Status: { DeviceName: "Lab Tasmota" },
          StatusFWR: { Version: "14.0.0" },
          StatusSTS: { POWER: on ? "ON" : "OFF" },
        });
      }
      if (cmd === "Status 11") return json(res, { StatusSTS: { POWER: on ? "ON" : "OFF" } });
      if (cmd === "Power On" || cmd === "Power Off") {
        on = cmd === "Power On";
        return json(res, { POWER: on ? "ON" : "OFF" });
      }
      return notFound(res);
    });
    const lan = loadLab();
    const paired = { host: device.origin, protocol: "tasmota", kind: "switch" };
    expect(await lan.protocolFor("tasmota").probe(paired)).toMatchObject({
      protocol: "tasmota",
      name: "Lab Tasmota",
    });
    await lan.write(paired, "switch", true);
    expect(await lan.read(paired)).toMatchObject({ switch: true });
    expect(device.requests.some((req) => command(req) === "Power On")).toBe(true);
  });

  it("WLED bilgi, durum ve parlaklık JSON API'sini doğrular", async () => {
    let state = { on: false, bri: 0, seg: [{ col: [[0, 0, 0]] }] };
    const device = await startDevice((req, res) => {
      const path = new URL(req.url, "http://lab.local").pathname;
      if (path === "/json/info")
        return json(res, { ver: "0.14.2", name: "Lab WLED", leds: { count: 30 } });
      if (path === "/json/effects") return json(res, ["Solid", "Blink"]);
      if (path === "/presets.json") return json(res, { "1": { n: "Lab scene" } });
      if (path === "/json/state" && req.method === "GET") return json(res, state);
      if (path === "/json/state" && req.method === "POST") {
        const body = JSON.parse(req.body);
        state = { ...state, ...body, seg: body.seg || state.seg };
        return json(res, { success: true });
      }
      return notFound(res);
    });
    const lan = loadLab();
    const paired = { host: device.origin, protocol: "wled", kind: "light" };
    expect(await lan.protocolFor("wled").probe(paired)).toMatchObject({
      protocol: "wled",
      model: "WLED 0.14.2",
    });
    await lan.write(paired, "brightness", 50);
    expect(await lan.read(paired)).toMatchObject({ switch: true, brightness: 50 });
    const post = device.requests.find((req) => req.method === "POST" && req.url === "/json/state");
    expect(JSON.parse(post?.body || "{}").bri).toBe(128);
  });

  it("ESPHome web_server imzasını, durumunu ve ışık komutunu doğrular", async () => {
    let on = true;
    const device = await startDevice((req, res) => {
      const path = new URL(req.url, "http://lab.local").pathname;
      if (path === "/") {
        res.writeHead(200, { "content-type": "text/html" });
        return res.end('<html><title>ESPHome Lab</title><a href="/light/lamba">Lamba</a></html>');
      }
      if (path === "/light/lamba" && req.method === "GET") {
        return json(res, { state: on ? "ON" : "OFF", brightness: 128 });
      }
      if (path === "/light/lamba/turn_on" || path === "/light/lamba/turn_off") {
        on = path.endsWith("turn_on");
        return json(res, { state: on ? "ON" : "OFF" });
      }
      return notFound(res);
    });
    const lan = loadLab();
    const paired = { host: device.origin, protocol: "esphome", kind: "light", entity: "lamba" };
    expect(await lan.protocolFor("esphome").probe(paired)).toMatchObject({
      protocol: "esphome",
      kind: "light",
      entity: "lamba",
    });
    await lan.write(paired, "switch", false);
    expect(await lan.read(paired)).toMatchObject({ switch: false, brightness: 50 });
    expect(
      device.requests.some((req) => req.method === "POST" && req.url === "/light/lamba/turn_off"),
    ).toBe(true);
  });

  it("Home Assistant varlıklarını, yetkisini, durumunu ve servis çağrısını doğrular", async () => {
    let on = false;
    const state = () => ({
      entity_id: "light.lamba",
      state: on ? "on" : "off",
      attributes: {
        friendly_name: "Lab HA Light",
        supported_color_modes: ["onoff"],
        brightness: on ? 255 : 0,
      },
    });
    const device = await startDevice((req, res) => {
      const path = new URL(req.url, "http://lab.local").pathname;
      if (req.headers.authorization !== "Bearer lab-token")
        return json(res, { error: "unauthorized" }, 401);
      if (path === "/api/states" && req.method === "GET") return json(res, [state()]);
      if (path === "/api/states/light.lamba" && req.method === "GET") return json(res, state());
      if (path === "/api/services/light/turn_on" && req.method === "POST") {
        on = true;
        return json(res, []);
      }
      if (path === "/api/services/light/turn_off" && req.method === "POST") {
        on = false;
        return json(res, []);
      }
      return notFound(res);
    });
    const lan = loadLab();
    const entities = await lan.homeassistant.entities(device.origin, "lab-token");
    expect(entities).toHaveLength(1);
    expect(entities[0]).toMatchObject({ entity: "light.lamba", kind: "light" });
    const paired = {
      host: device.origin,
      protocol: "homeassistant",
      entity: "light.lamba",
      haToken: "lab-token",
    };
    await lan.write(paired, "switch", true);
    expect(await lan.read(paired)).toMatchObject({ switch: true, reachable: true });
    const service = device.requests.find((req) => req.url === "/api/services/light/turn_on");
    expect(JSON.parse(service?.body || "{}")).toEqual({ entity_id: "light.lamba" });
  });
});

describe("sanal cihaz laboratuvarı · hata ve güvenlik sınırları", () => {
  it("HTTP 500 yanıtını başarılı komut saymaz", async () => {
    const device = await startDevice((_req, res) => json(res, { error: "lab failure" }, 500));
    const lan = loadLab();
    await expect(
      lan.write({ host: device.origin, protocol: "shelly", kind: "plug" }, "switch", true),
    ).rejects.toThrow("http 500");
  });

  it("Bozuk JSON yanıtında durum uydurmaz", async () => {
    const device = await startDevice((_req, res) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end("{not-json");
    });
    const lan = loadLab();
    await expect(
      lan.read({ host: device.origin, protocol: "wled", kind: "light" }),
    ).rejects.toBeTruthy();
  });

  it("Home Assistant 401 yanıtını kimlik hatası olarak yüzeye çıkarır", async () => {
    const device = await startDevice((_req, res) => json(res, { error: "unauthorized" }, 401));
    const lan = loadLab();
    await expect(lan.homeassistant.entities(device.origin, "wrong-token")).rejects.toMatchObject({
      code: "auth",
    });
  });

  it("Çevrimdışı cihazda başarılı durum döndürmez", async () => {
    const device = await startDevice((_req, res) => json(res, {}));
    const origin = device.origin;
    await device.close();
    const lan = loadLab();
    await expect(lan.read({ host: origin, protocol: "shelly", kind: "plug" })).rejects.toBeTruthy();
  });

  it("Genel internet adresine komut göndermeden önce engeller", async () => {
    let fetchCalled = false;
    const lan = loadLab((() => {
      fetchCalled = true;
      return Promise.reject(new Error("network must not be called"));
    }) as typeof fetch);
    await expect(
      lan.write({ host: "http://example.com", protocol: "shelly", kind: "plug" }, "switch", true),
    ).rejects.toMatchObject({ code: "not-lan" });
    expect(fetchCalled).toBe(false);
  });

  it("Yanıt vermeyen yerel uçta yapılandırılan zaman aşımını uygular", async () => {
    const device = await startDevice(() => {
      // Deliberately leave the response open; the connector must abort it.
    });
    const lan = loadLab();
    await expect(lan.request({ url: device.origin, timeoutMs: 40 })).rejects.toBeTruthy();
  });
});
