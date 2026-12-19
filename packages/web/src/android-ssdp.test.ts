import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Android SSDP keşif köprüsü (lan-connectors.js ssdpHosts → Capacitor NexusLan):
 * eklenti varsa adresler tekilleştirilip döner; yoksa boş liste (süpürme yedeği).
 * Native Java tarafı bu ortamda derlenemez; JS sözleşmesi burada sınanır.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const CONNECTORS = readFileSync(resolve(ROOT, "src/app/lan-connectors.js"), "utf8");
const MQTT = readFileSync(resolve(ROOT, "src/app/lan-mqtt.js"), "utf8");

function load(win: Record<string, any>) {
  const store = new Map<string, string>();
  win.nexusGetItem = (k: string) => store.get(k) ?? null;
  win.nexusSetItem = (k: string, v: string) => {
    store.set(k, v);
  };
  new Function("window", MQTT)(win);
  new Function("window", "fetch", CONNECTORS)(win, () => Promise.reject(new Error("fetch yok")));
  return win.nexusLan;
}

describe("Android SSDP köprüsü (JS sözleşmesi)", () => {
  it("NexusLan.discover sonuçları tekilleştirilerek ssdpHosts'a döner", async () => {
    const lan = load({
      Capacitor: {
        Plugins: {
          NexusLan: {
            discover: async (o: any) => {
              expect(o.timeoutMs).toBeGreaterThan(0);
              return [
                { address: "192.168.1.77", st: "ssdp:all" },
                { address: "192.168.1.77", st: "ssdp:all" },
                { address: "192.168.1.88", st: "upnp:rootdevice" },
              ];
            },
          },
        },
      },
    });
    expect(await lan.ssdpHosts(2000)).toEqual(["192.168.1.77", "192.168.1.88"]);
  });

  it("Capacitor JSObject devices zarfını kabul eder", async () => {
    const lan = load({
      Capacitor: {
        Plugins: {
          NexusLan: {
            discover: async () => ({
              devices: [
                { address: "192.168.1.90", st: "ssdp:all" },
                { address: "192.168.1.90", st: "ssdp:all" },
                { address: "192.168.1.91", st: "upnp:rootdevice" },
              ],
            }),
          },
        },
      },
    });
    expect(await lan.ssdpHosts(2000)).toEqual(["192.168.1.90", "192.168.1.91"]);
  });

  it("eklenti yoksa boş liste (alt ağ süpürmesi yedeği)", async () => {
    const lan = load({});
    expect(await lan.ssdpHosts(1000)).toEqual([]);
  });

  it("eklenti hata verirse boş liste (çökme yok)", async () => {
    const lan = load({
      Capacitor: {
        Plugins: {
          NexusLan: {
            discover: async () => {
              throw new Error("izin yok");
            },
          },
        },
      },
    });
    expect(await lan.ssdpHosts(1000)).toEqual([]);
  });
});
