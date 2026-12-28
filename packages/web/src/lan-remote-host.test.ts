import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Uzak erişim adresi (lan-connectors.js remoteHosts): yerel adres başarısız olunca ikinci adres denenir.
 * Burada aygıt yanıtı bir HTTP taklidiyle verilir; gerçek VPN/uzak ağ ile doğrulama DEĞİLDİR.
 */
const CONNECTORS = readFileSync(resolve(__dirname, "../../../src/app/lan-connectors.js"), "utf8");

function setup(reachable: string[]) {
  const store = new Map<string, string>();
  const hits: string[] = [];
  const win: any = {
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => void store.set(k, v),
    nexusDesktop: {
      http: (o: { url: string }) => {
        hits.push(o.url);
        const host = reachable.find((h) => o.url.startsWith(h));
        if (!host) return Promise.reject(new Error("ulaşılamadı"));
        return Promise.resolve({
          status: 200,
          text: JSON.stringify({ relays: [{ ison: true }] }),
        });
      },
    },
  };
  new Function("window", "fetch", CONNECTORS)(win, () => Promise.reject(new Error("fetch yok")));
  return { lan: win.nexusLan, hits, store };
}

function setupResponder(
  responder: (o: {
    url: string;
    method?: string;
    body?: string;
  }) => Promise<{ status: number; text: string }>,
) {
  const store = new Map<string, string>();
  const hits: Array<{ url: string; method?: string; body?: string }> = [];
  const win: any = {
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => void store.set(k, v),
    nexusDesktop: {
      http: (o: { url: string; method?: string; body?: string }) => {
        hits.push(o);
        return responder(o);
      },
    },
  };
  new Function("window", "fetch", CONNECTORS)(win, () => Promise.reject(new Error("fetch yok")));
  return { lan: win.nexusLan, hits, store };
}

const DEVICE = {
  id: "d1",
  host: "http://192.168.1.50",
  protocol: "shelly",
  caps: ["switch"],
};

describe("uzak erişim adresi", () => {
  it("adres biçimi doğrulanır ve normalleştirilir", () => {
    const { lan } = setup([]);
    const n = lan.remoteHosts.normalize;
    expect(n("100.64.0.5:8123")).toBe("http://100.64.0.5:8123");
    expect(n("https://nas.example.com")).toBe("https://nas.example.com");
    expect(n("")).toBeNull();
    expect(n("not a host")).toBeNull();
    expect(n("1.2.3.4:99999")).toBeNull();
    expect(n("javascript:alert(1)")).toBeNull();
  });

  it("geçersiz adres kaydedilmez, boş değer eşlemeyi siler", () => {
    const { lan, store } = setup([]);
    expect(lan.remoteHosts.set("http://192.168.1.50", "???")).toBe(false);
    expect(lan.remoteHosts.set("http://192.168.1.50", "100.64.0.5")).toBe(true);
    expect(JSON.parse(store.get("nexusRemoteHosts")!)).toEqual({
      "http://192.168.1.50": "http://100.64.0.5",
    });
    expect(lan.remoteHosts.set("http://192.168.1.50", "")).toBe(true);
    expect(JSON.parse(store.get("nexusRemoteHosts")!)).toEqual({});
  });

  it("yerel adres yanıt vermezse uzak adres denenir", async () => {
    const t = setup(["http://100.64.0.5"]);
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    const st = await t.lan.read(DEVICE);
    expect(st.switch).toBe(true);
    expect(t.hits[0].startsWith("http://192.168.1.50")).toBe(true);
    expect(t.hits[t.hits.length - 1].startsWith("http://100.64.0.5")).toBe(true);
  });

  it("uzak adres tanımlı değilse yerel hata aynen döner", async () => {
    const t = setup([]);
    await expect(t.lan.read(DEVICE)).rejects.toThrow();
    expect(t.hits.every((u) => u.startsWith("http://192.168.1.50"))).toBe(true);
  });

  it("ikisi de ulaşılamazsa başarılı gösterilmez", async () => {
    const t = setup([]);
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.read(DEVICE)).rejects.toThrow();
  });

  it("genel uzak adres kaydedilmez; VPN adresi kabul edilir", () => {
    const t = setup([]);
    expect(t.lan.remoteHosts.set(DEVICE.host, "https://nas.example.com")).toBe(false);
    expect(t.store.has("nexusRemoteHosts")).toBe(false);
    expect(t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5:8123")).toBe(true);
    expect(JSON.parse(t.store.get("nexusRemoteHosts")!)).toEqual({
      [DEVICE.host]: "http://100.64.0.5:8123",
    });
  });

  for (const status of [401, 403, 404, 500]) {
    it(`yerel HTTP ${status} yanıtında uzak adrese ikinci istek gitmez`, async () => {
      const t = setupResponder((o) => {
        if (o.url.startsWith(DEVICE.host))
          return Promise.resolve({
            status,
            text: status === 401 || status === 403 ? "auth" : "error",
          });
        return Promise.resolve({ status: 200, text: JSON.stringify({ relays: [{ ison: true }] }) });
      });
      t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
      await expect(t.lan.read(DEVICE)).rejects.toThrow(`http ${status}`);
      expect(t.hits).toHaveLength(1);
      expect(t.hits[0].url.startsWith(DEVICE.host)).toBe(true);
    });
  }

  it("yerel yazma HTTP 500 olduğunda komut uzak adrese yeniden gönderilmez", async () => {
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.resolve({ status: 500, text: "error" });
      return Promise.resolve({ status: 200, text: "{}" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.write(DEVICE, "switch", true)).rejects.toThrow("http 500");
    expect(t.hits).toHaveLength(1);
    expect(t.hits[0].url.startsWith(DEVICE.host)).toBe(true);
  });

  it("bozuk JSON protokol hatası sayılır ve uzak adres denenmez", async () => {
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.resolve({ status: 200, text: "not-json" });
      return Promise.resolve({ status: 200, text: JSON.stringify({ relays: [{ ison: true }] }) });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.read(DEVICE)).rejects.toThrow();
    expect(t.hits).toHaveLength(1);
  });

  it("kimlik doğrulama hatası uzak adrese kimlik bilgisi yeniden göndermez", async () => {
    const localError = Object.assign(new Error("Jeton geçersiz"), { code: "auth" });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      return Promise.resolve({ status: 200, text: JSON.stringify({ relays: [{ ison: true }] }) });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.read(DEVICE)).rejects.toBe(localError);
    expect(t.hits).toHaveLength(1);
  });

  it("sınıflandırılamayan protokol hatasında varsayılan olarak yeniden deneme yapılmaz", async () => {
    const localError = new Error("cihaz komutu uygulanamadı");
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      return Promise.resolve({ status: 200, text: JSON.stringify({ relays: [{ ison: true }] }) });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.read(DEVICE)).rejects.toBe(localError);
    expect(t.hits).toHaveLength(1);
  });

  it("iki adres de bağlantı hatası verirse ilk yerel hata korunur", async () => {
    const localError = new Error("yerel bağlantı reddedildi");
    const remoteError = new Error("uzak bağlantı reddedildi");
    const t = setupResponder((o) =>
      Promise.reject(o.url.startsWith(DEVICE.host) ? localError : remoteError),
    );
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");
    await expect(t.lan.read(DEVICE)).rejects.toBe(localError);
    expect(t.hits).toHaveLength(2);
  });

  it("belirsiz yerel yazma timeout'unda komut uzak adrese otomatik yeniden gönderilmez", async () => {
    const applied: string[] = [];
    const localError = Object.assign(new Error("response timeout"), { name: "TimeoutError" });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) {
        applied.push("local-write-applied-before-timeout");
        return Promise.reject(localError);
      }
      applied.push("remote-write-applied");
      return Promise.resolve({ status: 200, text: "{}" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).rejects.toMatchObject({
      code: "WRITE_UNCERTAIN",
    });
    expect(t.hits.map((hit) => hit.url)).toEqual(["http://192.168.1.50/relay/0?turn=on"]);
    expect(applied).toEqual(["local-write-applied-before-timeout"]);
  });

  it("kesin bağlantı reddinde yazma için uzak adres fallback'i korunur", async () => {
    const applied: string[] = [];
    const localError = Object.assign(new Error("connect refused"), { code: "ECONNREFUSED" });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      applied.push("remote-write-applied");
      return Promise.resolve({ status: 200, text: "{}" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).resolves.toMatchObject({ status: 200 });
    expect(t.hits.map((hit) => hit.url)).toEqual([
      "http://192.168.1.50/relay/0?turn=on",
      "http://100.64.0.5/relay/0?turn=on",
    ]);
    expect(applied).toEqual(["remote-write-applied"]);
  });

  it("uzak yazma timeout'u da belirsiz sonuç döndürür ve ilk hatayı gizlemez", async () => {
    const applied: string[] = [];
    const localError = Object.assign(new Error("connect refused"), { code: "ECONNREFUSED" });
    const remoteError = Object.assign(new Error("remote response timeout"), {
      name: "TimeoutError",
    });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      applied.push("remote-write-applied-before-timeout");
      return Promise.reject(remoteError);
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).rejects.toMatchObject({
      code: "WRITE_UNCERTAIN",
      cause: remoteError,
    });
    expect(t.hits).toHaveLength(2);
    expect(applied).toEqual(["remote-write-applied-before-timeout"]);
  });

  it("salt-okunur timeout fallback'i yazma koruması yüzünden devre dışı kalmaz", async () => {
    const localError = Object.assign(new Error("read timeout"), { name: "TimeoutError" });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      return Promise.resolve({ status: 200, text: JSON.stringify({ relays: [{ ison: true }] }) });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.read(DEVICE)).resolves.toMatchObject({ switch: true });
    expect(t.hits).toHaveLength(2);
  });

  it("remoteWriteSafe kanıtı sınıflanamayan pre-send hatasında fallback'i açar", async () => {
    const localError = Object.assign(new Error("proxy: request not sent"), {
      remoteWriteSafe: true,
    });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      return Promise.resolve({ status: 200, text: "{}" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).resolves.toMatchObject({ status: 200 });
    expect(t.hits).toHaveLength(2);
  });

  it("remoteWriteSafe bilinen belirsiz timeout'u fallback kanıtına dönüştüremez", async () => {
    const applied: string[] = [];
    const localError = Object.assign(new Error("response timeout"), {
      name: "TimeoutError",
      remoteWriteSafe: true,
    });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) {
        applied.push("local-write-applied-before-timeout");
        return Promise.reject(localError);
      }
      applied.push("remote-write-must-not-run");
      return Promise.resolve({ status: 200, text: "{}" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).rejects.toMatchObject({
      code: "WRITE_UNCERTAIN",
    });
    expect(t.hits).toHaveLength(1);
    expect(applied).toEqual(["local-write-applied-before-timeout"]);
  });

  it("kesin yerel hatadan sonraki remote HTTP hatası yerel hatanın altında gizlenmez", async () => {
    const localError = Object.assign(new Error("connect refused"), { code: "ECONNREFUSED" });
    const t = setupResponder((o) => {
      if (o.url.startsWith(DEVICE.host)) return Promise.reject(localError);
      return Promise.resolve({ status: 500, text: "remote rejected" });
    });
    t.lan.remoteHosts.set(DEVICE.host, "100.64.0.5");

    await expect(t.lan.write(DEVICE, "switch", true)).rejects.toMatchObject({
      code: "http",
      status: 500,
    });
    expect(t.hits).toHaveLength(2);
  });
});
