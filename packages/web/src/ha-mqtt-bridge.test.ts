import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Home Assistant iki-yönlü köprüsü (lan-connectors.js `ha`): MQTT keşif kayıtları,
 * durum yayınları ve HA komutlarının uygulanması. Broker tarafı, MQTT 3.1.1 bayt
 * biçimine göre yazılmış SAHTE bir broker'dır (lan-mqtt-connector.test.ts kalıbı).
 * GERÇEK broker/HA ile doğrulama değildir.
 */
const REPO_ROOT = resolve(__dirname, "../../..");
const CONNECTORS = readFileSync(resolve(REPO_ROOT, "src/app/lan-connectors.js"), "utf8");
const MQTT = readFileSync(resolve(REPO_ROOT, "src/app/lan-mqtt.js"), "utf8");

type Pkt = { type: number; topic?: string; payload?: string; packetId?: number; retain?: boolean };

function decodeClient(bytes: number[]): Pkt[] {
  const out: Pkt[] = [];
  let i = 0;
  while (i < bytes.length) {
    const type = bytes[i] >> 4;
    const flags = bytes[i] & 15;
    let mul = 1,
      len = 0,
      j = i + 1,
      b: number;
    do {
      b = bytes[j++];
      len += (b & 127) * mul;
      mul *= 128;
    } while (b & 128);
    const body = bytes.slice(j, j + len);
    i = j + len;
    const str = (o: number) => {
      const n = (body[o] << 8) | body[o + 1];
      return { s: Buffer.from(body.slice(o + 2, o + 2 + n)).toString("utf8"), next: o + 2 + n };
    };
    if (type === 1) out.push({ type });
    else if (type === 8) out.push({ type, packetId: (body[0] << 8) | body[1], topic: str(2).s });
    else if (type === 3) {
      const t = str(0);
      out.push({
        type,
        topic: t.s,
        payload: Buffer.from(body.slice(t.next)).toString("utf8"),
        retain: (flags & 1) === 1,
      });
    } else out.push({ type });
  }
  return out;
}

function fakeBroker(injectAfterSubscribe?: { topic: string; payload: string }) {
  const seen: Pkt[] = [];
  let pending: number[] = [];
  let open = 0;
  let encodePublish: (o: { topic: string; payload: string }) => Uint8Array;
  const bridge = {
    open: () => {
      open++;
      return Promise.resolve(open);
    },
    send: ({ bytes }: { id: number; bytes: number[] }) => {
      for (const p of decodeClient(bytes)) {
        seen.push(p);
        if (p.type === 1) pending.push(0x20, 2, 0, 0);
        if (p.type === 8) {
          pending.push(0x90, 3, p.packetId! >> 8, p.packetId! & 255, 0);
          if (injectAfterSubscribe && p.topic === "nexus/+/set") {
            pending.push(
              ...encodePublish({
                topic: injectAfterSubscribe.topic,
                payload: injectAfterSubscribe.payload,
              }),
            );
          }
        }
      }
      return Promise.resolve(true);
    },
    recv: () =>
      new Promise((r) =>
        setTimeout(() => {
          const out = pending;
          pending = [];
          r(out);
        }, 1),
      ),
    close: () => Promise.resolve(true),
  };
  return { bridge, seen, setEncoder: (fn: typeof encodePublish) => (encodePublish = fn) };
}

function load(mqttSession: unknown, nx: any) {
  const store = new Map<string, string>();
  const win: any = {
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => void store.set(k, v),
    nexusDesktop: { http: () => Promise.reject(new Error("http yok")), mqttSession },
    NX: nx,
  };
  new Function("window", MQTT)(win);
  new Function("window", "fetch", CONNECTORS)(win, () => Promise.reject(new Error("fetch yok")));
  return win;
}

const DEVICES = [
  {
    name: "Salon Lambası",
    kind: "light",
    protocol: "shelly",
    host: "192.168.1.50",
    fields: { switch: true, brightness: 60 },
  },
  {
    name: "Klima",
    kind: "ac",
    protocol: "shelly",
    host: "192.168.1.51",
    fields: { switch: false, target: 22, temperature: 24 },
  },
  {
    name: "Kapı Kilidi",
    kind: "lock",
    protocol: "shelly",
    host: "192.168.1.52",
    fields: { locked: true },
  },
  { name: "Hareket Sensörü", kind: "motion", protocol: "shelly", host: "192.168.1.53", fields: {} },
  { name: "Adresiz Lamba", kind: "light", protocol: "shelly", fields: { switch: false } },
];

function nxStub(calls: Array<[number, string, unknown]>) {
  return {
    kindOf: (d: any) => d.kind,
    hasPower: (d: any) => ["light", "ac", "plug", "media"].includes(d.kind),
    setField: (i: number, f: string, v: unknown) => {
      calls.push([i, f, v]);
      (DEVICES[i] as any).fields = { ...(DEVICES[i] as any).fields, [f]: v };
    },
  };
}

describe("HA köprüsü: keşif kayıtları (saf işlevler)", () => {
  it("slug Türkçe karakterleri ASCII'ye çevirir", () => {
    const win = load(fakeBroker().bridge, nxStub([]));
    const ha = win.nexusLan.ha;
    expect(ha.slug("Salon Lambası")).toBe("salon-lambasi");
    expect(ha.slug("Çocuk Odası Işığı")).toBe("cocuk-odasi-isigi");
  });

  it("light → HA light keşfi (json şema, retained konu), climate ayrı, lock/sensör/adresiz dışarıda", () => {
    const win = load(fakeBroker().bridge, nxStub([]));
    const ha = win.nexusLan.ha;
    const light = ha.discoveryFor(DEVICES[0], 0);
    expect(light.topic).toBe("homeassistant/light/nexus_salon-lambasi/config");
    expect(light.payload.schema).toBe("json");
    expect(light.payload.brightness_scale).toBe(100);
    expect(light.payload.command_topic).toBe("nexus/salon-lambasi/set");
    const clim = ha.discoveryFor(DEVICES[1], 1);
    expect(clim.topic).toBe("homeassistant/climate/nexus_klima/config");
    expect(clim.payload.current_temperature_topic).toBe("nexus/klima/state");
    expect(ha.discoveryFor(DEVICES[2], 2)).toBeNull(); // kilit sunulmaz
    expect(ha.discoveryFor(DEVICES[3], 3)).toBeNull(); // sensör sunulmaz
    expect(ha.statePayload(DEVICES[0], 0)).toBe(JSON.stringify({ state: "ON", brightness: 60 }));
    expect(JSON.parse(ha.statePayload(DEVICES[1], 1))).toEqual({
      state: "off",
      temperature: 22,
      current_temperature: 24,
    });
  });

  it("komut ayrıştırma: JSON light/climate ve düz ON/OFF; geçersiz null", () => {
    const win = load(fakeBroker().bridge, nxStub([]));
    const ha = win.nexusLan.ha;
    expect(ha.parseCommand("light", '{"state":"OFF"}')).toEqual({ switch: false });
    expect(ha.parseCommand("light", '{"brightness":40}')).toEqual({ brightness: 40 });
    expect(ha.parseCommand("ac", '{"state":"heat","temperature":25}')).toEqual({
      switch: true,
      target: 25,
    });
    expect(ha.parseCommand("plug", "ON")).toEqual({ switch: true });
    expect(ha.parseCommand("plug", "OFF")).toEqual({ switch: false });
    expect(ha.parseCommand("light", "saçmalık")).toBeNull();
    expect(ha.parseCommand("light", '{"brightness":999}')).toEqual({ brightness: 100 });
  });
});

describe("HA köprüsü: oturum akışı (sahte broker)", () => {
  it("publishDiscovery retained keşif + durum + availability yayımlar; kilit/sensör yok", async () => {
    const broker = fakeBroker();
    const win = load(broker.bridge, nxStub([]));
    broker.setEncoder((o) => win.nexusMqtt.packets.encodePublish(o));
    const n = await win.nexusLan.ha.publishDiscovery(
      { host: "192.168.1.10", port: 1883 },
      {},
      DEVICES,
    );
    expect(n).toBe(2);
    const pubs = broker.seen.filter((p) => p.type === 3);
    const topics = pubs.map((p) => p.topic);
    expect(topics).toContain("homeassistant/light/nexus_salon-lambasi/config");
    expect(topics).toContain("homeassistant/climate/nexus_klima/config");
    expect(topics).not.toContain("homeassistant/lock/nexus_kapi-kilidi/config");
    expect(pubs.every((p) => p.retain)).toBe(true);
    const state = pubs.find((p) => p.topic === "nexus/salon-lambasi/state");
    expect(state?.payload).toBe(JSON.stringify({ state: "ON", brightness: 60 }));
  });

  it("bridgeStart: HA komutu cihaza uygulanır, durum ve çevrimdışı yayınlanır", async () => {
    const broker = fakeBroker({
      topic: "nexus/salon-lambasi/set",
      payload: '{"state":"OFF","brightness":30}',
    });
    const calls: Array<[number, string, unknown]> = [];
    const win = load(broker.bridge, nxStub(calls));
    broker.setEncoder((o) => win.nexusMqtt.packets.encodePublish(o));
    const handle = win.nexusLan.ha.bridgeStart({ host: "192.168.1.10", port: 1883 }, {}, DEVICES);
    // Komutun uygulanmasını bekle (recv döngüleri mikro görevlerde ilerler).
    for (let i = 0; i < 200 && calls.length < 2; i++) await new Promise((r) => setTimeout(r, 5));
    expect(calls).toEqual([
      [0, "switch", false],
      [0, "brightness", 30],
    ]);
    handle.stop();
    await handle.ready;
    const off = broker.seen.filter(
      (p) =>
        p.type === 3 && p.topic === "nexus/salon-lambasi/availability" && p.payload === "offline",
    );
    expect(off.length).toBeGreaterThan(0);
    const stateAfter = broker.seen
      .filter((p) => p.type === 3 && p.topic === "nexus/salon-lambasi/state")
      .at(-1);
    expect(JSON.parse(stateAfter!.payload!)).toEqual({ state: "OFF", brightness: 30 });
  });
});
