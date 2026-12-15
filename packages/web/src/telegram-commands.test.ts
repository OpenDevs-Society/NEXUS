import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Telegram iki-yönlü komutlar (notify.js): yalnızca yapılandırılmış sohbetten
 * gelen komutlar işlenir; kilitler Telegram'dan çalıştırılmaz; bilinmeyen
 * cihazda dürüst yanıt döner. Ağ, sahte fetch ile sınanır (gerçek bot DEĞİL).
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");

type Call = [number, string, unknown];

function load(nx?: any) {
  const store = new Map<string, string>();
  const local = new Map<string, string>();
  const win: Record<string, any> = {
    nexusLang: "tr",
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => {
      store.set(k, v);
    },
    addEventListener: () => {},
    location: { href: "https://localhost/nexus-home.html" },
  };
  if (nx) win.NX = nx;
  const doc = { readyState: "loading", addEventListener: () => {}, hidden: false };
  const localStorage = {
    getItem: (k: string) => local.get(k) ?? null,
    setItem: (k: string, v: string) => {
      local.set(k, String(v));
    },
    removeItem: (k: string) => {
      local.delete(k);
    },
  };
  new Function(
    "window",
    "document",
    "localStorage",
    readFileSync(resolve(APP, "notify.js"), "utf8"),
  )(win, doc, localStorage);
  return { notify: win.nexusNotify, store, win };
}

function nxStub(calls: Call[]) {
  const devices = [
    { name: "Salon Lambası", kind: "light", fields: { switch: true } },
    { name: "Kapı Kilidi", kind: "lock", fields: { locked: true } },
  ];
  return {
    readDevices: () => devices,
    kindOf: (d: any) => d.kind,
    hasPower: (d: any) => d.kind !== "lock",
    statusOf: (d: any) => ({ badge: d.fields.switch ? "on" : "off" }),
    setField: (i: number, f: string, v: unknown) => {
      calls.push([i, f, v]);
    },
  };
}

describe("Telegram komutları (ağsız)", () => {
  it("/durum özeti verir; kilit Telegram'dan çalıştırılmaz; yanlış isim dürüstçe söylenir", () => {
    const calls: Call[] = [];
    const { notify } = load(nxStub(calls));
    expect(notify.telegramCommand("/durum")).toMatch(/2 cihaz/);
    expect(notify.telegramCommand("/kapat Salon")).toMatch(/kapandı|kapatıldı/);
    expect(calls).toEqual([[0, "switch", false]]);
    expect(notify.telegramCommand("/ac Kapı")).toMatch(/Telegram/);
    expect(calls).toHaveLength(1);
    expect(notify.telegramCommand("/ac Yok Cihaz")).toMatch(/bulunamadı|bulamadım/);
    expect(notify.telegramCommand("merhaba")).toMatch(/Komutlar/);
  });

  it("NX yokken komut uydurulmadan dürüstçe kapanır", () => {
    const { notify } = load(undefined);
    expect(notify.telegramCommand("/durum")).toMatch(/yok/);
  });
});

describe("Telegram yoklama: yalnızca yapılandırılmış sohbet", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("başka sohbetin komutu işlenmez; offset ilerler; yanıt yalnızca sahibine gider", async () => {
    const calls: Call[] = [];
    const { notify } = load(nxStub(calls));
    notify.save({ telegram: { enabled: true, token: "TOKEN", chat: "42" } });

    const sent: Array<{ chat_id: string; text: string }> = [];
    const fetchMock = vi.fn(async (url: any, init?: any) => {
      const u = String(url);
      if (u.includes("/getUpdates")) {
        const off = Number(new URL(u).searchParams.get("offset") || 0);
        const all = [
          { update_id: 7, message: { chat: { id: 42 }, text: "/kapat Salon" } },
          { update_id: 8, message: { chat: { id: 999 }, text: "/kapat Salon" } },
        ];
        return {
          ok: true,
          json: async () => ({ ok: true, result: all.filter((x) => x.update_id >= off) }),
        };
      }
      if (u.includes("/sendMessage")) {
        sent.push(JSON.parse(init.body));
        return { ok: true, json: async () => ({ ok: true }) };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    });
    vi.stubGlobal("fetch", fetchMock);

    const handled = await notify.telegramPollOnce();
    expect(handled).toBe(1); // yalnız 42 işlendi
    expect(calls).toEqual([[0, "switch", false]]);
    expect(sent).toHaveLength(1);
    expect(sent[0].chat_id).toBe("42");

    // İkinci yoklama offset=9 ile başlar (aynı güncellemeler tekrar işlenmez).
    await notify.telegramPollOnce();
    const getUrls = fetchMock.mock.calls
      .map((c: any) => String(c[0]))
      .filter((u: string) => u.includes("/getUpdates"));
    expect(getUrls.at(-1)).toContain("offset=9");
    expect(calls).toHaveLength(1);
  });

  it("kanal kapalıyken ağ çağrısı yapılmaz", async () => {
    const { notify } = load(nxStub([]));
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({}) }));
    vi.stubGlobal("fetch", fetchMock);
    await notify.telegramPollOnce();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
