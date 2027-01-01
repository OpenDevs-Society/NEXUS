import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ENGINE = readFileSync(resolve(ROOT, "src/app/automation-engine.js"), "utf8");
const CONTROLS = readFileSync(resolve(ROOT, "src/app/device-controls.js"), "utf8");
const NIGHT = "Gece bekleme tüketimini kes";
const LIMIT = "Yüksek tüketimde uyarı ver ve gücü kes";

type Dev = {
  id: string;
  name: string;
  host: string;
  protocol: string;
  kind: string;
  caps: string[];
  state: { switch?: boolean; power?: number };
  room?: string;
  endpointId?: number;
};
type Live = { power?: number; switch?: boolean; reachable?: boolean } | null | Error;

const plug = (id: string, name = id): Dev => ({
  id,
  name,
  host: `http://192.0.2.${id === "plug-1" ? 10 : 11}`,
  protocol: "shelly",
  kind: "energy",
  caps: ["switch", "energy"],
  state: { switch: true, power: 20 },
});
const ts = (hour: number, minute: number) => new Date(2026, 5, 10, hour, minute).getTime();

async function flush() {
  for (let i = 0; i < 20; i++) await Promise.resolve();
}

function setup(
  options: {
    devices?: Dev[];
    reads?: Live[];
    read?: ReturnType<typeof vi.fn>;
    write?: ReturnType<typeof vi.fn>;
    supports?: boolean;
  } = {},
) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(ts(12, 0));
  const store = new Map<string, string>();
  const devices = options.devices ?? [plug("plug-1"), plug("plug-2")];
  const get = (key: string) => store.get(key) ?? null;
  const put = (key: string, value: string) => void store.set(key, value);
  const win: Record<string, any> = {};
  const controlBlock = CONTROLS.slice(
    CONTROLS.indexOf("function pendingSetup("),
    CONTROLS.indexOf("// Son komutun"),
  );
  const controlApi = new Function(
    "readDevices",
    "isLan",
    "hasCap",
    "kindOf",
    "stateOf",
    "window",
    "nexusGetItem",
    `${controlBlock}; return { pendingSetup, energyEligible, energyTargets, availableForScene };`,
  )(
    () => devices,
    (d: Dev) => !!(d && d.host && d.protocol && d.protocol !== "unknown"),
    (d: Dev, cap: string) => d.caps.includes(cap),
    (d: Dev) => d.kind,
    (d: Dev) => d.state || {},
    win,
    get,
  );
  let readIndex = 0;
  const reads = options.reads ?? [];
  const read =
    options.read ??
    vi.fn(() => {
      const value = reads[Math.min(readIndex++, Math.max(0, reads.length - 1))] ?? null;
      return value instanceof Error ? Promise.reject(value) : Promise.resolve(value);
    });
  const write = options.write ?? vi.fn(() => Promise.resolve({ ok: true }));
  win.nexusLan = { supports: () => options.supports !== false, read, write };
  win.NX = {
    ...controlApi,
    runScene: vi.fn(() => ({ changed: 0, lanDevices: [], title: "Test" })),
    readDevices: () => devices,
    refreshFromDevice: vi.fn(() => Promise.resolve(null)),
  };
  const doc = {
    readyState: "loading",
    hidden: false,
    addEventListener: () => {},
    documentElement: { classList: { contains: () => false } },
    querySelector: () => null,
  };
  new Function("window", "document", "NX", "nexusGetItem", "nexusSetItem", "fetch", ENGINE)(
    win,
    doc,
    win.NX,
    get,
    put,
    () => Promise.reject(new Error("fetch yok")),
  );

  return {
    win,
    store,
    devices,
    read,
    write,
    engine: win.NexusAutomationEngine,
    setStrategy(title: string, cfg: Record<string, unknown>, enabled = true) {
      const settings = JSON.parse(store.get("nexusEnergySettingsMap") || "{}");
      const enabledMap = JSON.parse(store.get("nexusEnergyEnabledMap") || "{}");
      settings[title] = cfg;
      enabledMap[title] = enabled;
      store.set("nexusEnergySettingsMap", JSON.stringify(settings));
      store.set("nexusEnergyEnabledMap", JSON.stringify(enabledMap));
    },
    async evaluate() {
      win.NexusAutomationEngine.evaluate();
      await flush();
    },
    events() {
      return JSON.parse(store.get("nexusEvents") || "[]") as Array<Record<string, any>>;
    },
  };
}

afterEach(() => vi.useRealTimers());

describe("enerji stratejisi otomasyonu", () => {
  it("gece stratejisi 23:00 yerine kayıtlı saati kullanır ve yalnız seçili cihazı bir kez kapatır", async () => {
    const t = setup();
    t.setStrategy(NIGHT, { time: "11:58", deviceIds: ["plug-1"], enabledAt: ts(11, 57) });
    await t.evaluate();
    expect(t.write).toHaveBeenCalledExactlyOnceWith(t.devices[0], "switch", false);
    await t.evaluate();
    expect(t.write).toHaveBeenCalledTimes(1);
  });

  it("gelecek saatte veya stratejinin etkinleştirilmesinden önceki saatte komut göndermez", async () => {
    const future = setup();
    future.setStrategy(NIGHT, { time: "12:01", deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    await future.evaluate();
    expect(future.write).not.toHaveBeenCalled();

    const enabledLate = setup();
    enabledLate.setStrategy(NIGHT, { time: "11:58", deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    await enabledLate.evaluate();
    expect(enabledLate.write).not.toHaveBeenCalled();
  });

  it("90 dakikayı aşan gece çalışmasını çalıştıldı saymaz, kaçırıldı diye kaydeder", async () => {
    const t = setup();
    t.setStrategy(NIGHT, { time: "10:00", deviceIds: ["plug-1"], enabledAt: ts(9, 0) });
    await t.evaluate();
    expect(t.write).not.toHaveBeenCalled();
    expect(t.events().some((e) => e.detail === "Çalışma saati kaçırıldı.")).toBe(true);
    expect(JSON.parse(t.store.get("nexusAutomationRuns") || "{}")["energy-night"].missed).toBe(
      true,
    );
  });

  it("enabledAt olmayan eski güç sınırı kaydı okuma ve kapatma komutu başlatmaz", async () => {
    const t = setup();
    t.setStrategy(LIMIT, { watts: 100, deviceIds: ["plug-1"] });
    await t.evaluate();
    expect(t.read).not.toHaveBeenCalled();
    expect(t.write).not.toHaveBeenCalled();
  });

  it("gerçek eşik aşımını bir kez keser; ölçüm sınırlar içine dönünce kolu sıfırlar", async () => {
    const t = setup({
      reads: [
        { power: 150, switch: true },
        { power: 160, switch: true },
        { power: 80, switch: true },
        { power: 170, switch: true },
      ],
    });
    t.setStrategy(LIMIT, { watts: 100, deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    for (let i = 0; i < 4; i++) await t.evaluate();
    expect(t.read).toHaveBeenCalledTimes(4);
    expect(t.write).toHaveBeenCalledTimes(2);
    expect(t.events().filter((e) => e.title === "Güç sınırı aşıldı")).toHaveLength(2);
  });

  it("okuma yoksa, ölçüm geçersizse, cihaz kapalıysa veya okuma hata verirse komut göndermez", async () => {
    const t = setup({
      reads: [
        null,
        { power: NaN, switch: true },
        { power: 150, switch: false },
        new Error("offline"),
      ],
    });
    t.setStrategy(LIMIT, { watts: 100, deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    for (let i = 0; i < 4; i++) await t.evaluate();
    expect(t.write).not.toHaveBeenCalled();
  });

  it("okuma sürerken strateji kapatılırsa geciken yanıt komut göndermez", async () => {
    let resolveRead!: (value: Live) => void;
    const read = vi.fn(
      () =>
        new Promise<Live>((resolve) => {
          resolveRead = resolve;
        }),
    );
    const t = setup({ read });
    const cfg = { watts: 100, deviceIds: ["plug-1"], enabledAt: ts(11, 59) };
    t.setStrategy(LIMIT, cfg);
    t.engine.evaluate();
    await flush();
    expect(t.read).toHaveBeenCalledTimes(1);
    t.setStrategy(LIMIT, cfg, false);
    resolveRead({ power: 150, switch: true });
    await flush();
    expect(t.write).not.toHaveBeenCalled();
  });

  it("kapatma komutu hata verirse hatayı yazar ve sonraki tur yeniden dener", async () => {
    const write = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ ok: true });
    const t = setup({ reads: [{ power: 150, switch: true }], write });
    t.setStrategy(LIMIT, { watts: 100, deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    await t.evaluate();
    expect(t.write).toHaveBeenCalledTimes(1);
    expect(t.events().some((e) => String(e.detail).includes("Kapatma komutu başarısız"))).toBe(
      true,
    );
    await t.evaluate();
    expect(t.write).toHaveBeenCalledTimes(2);
  });

  it("tepsi çalışanı kısıtlı odayı okumaz veya kapatmaz", async () => {
    const t = setup({ devices: [{ ...plug("plug-1"), room: "Ofis" }] });
    t.store.set(
      "nexusHousehold",
      JSON.stringify([
        { cloud: true, myRole: "member", myPerms: { control: true, rooms: ["Salon"] } },
      ]),
    );
    t.setStrategy(LIMIT, { watts: 100, deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    t.setStrategy(NIGHT, { time: "12:00", deviceIds: ["plug-1"], enabledAt: ts(11, 59) });
    await t.evaluate();
    expect(t.read).not.toHaveBeenCalled();
    expect(t.write).not.toHaveBeenCalled();
  });

  it("enerji hedefleri tamamlanmamış bağlantıları ve belirsiz eski ad seçimini dışlar", () => {
    const pending = { ...plug("pending", "Priz"), state: {} };
    const t = setup({ devices: [plug("a", "Priz"), plug("b", "Priz"), pending] });
    t.store.set("nexusEnergySelectedDevices", JSON.stringify(["Priz"]));
    expect(t.win.NX.energyTargets({}, false)).toEqual([]);
    expect(t.win.NX.energyTargets({ deviceIds: ["a"] }, false).map((d: Dev) => d.id)).toEqual([
      "a",
    ]);
    expect(t.win.NX.energyTargets({ deviceIds: ["pending"] }, false)).toEqual([]);
  });
});
