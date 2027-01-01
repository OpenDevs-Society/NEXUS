import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Enerji CSV dışa aktarımı (nexus-energy-plan.js buildCsv): gerçek ölçüm örnekleri
 * (nexusEnergyHistory: {t, w, d:[[name,w]]}) değişmez kaynaktan CSV'ye dökülür.
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");

function load() {
  const store = new Map<string, string>();
  const win: Record<string, any> = {
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };
  const doc = {
    documentElement: { lang: "tr" },
    readyState: "loading",
    getElementById: () => null,
    addEventListener: () => {},
  };
  new Function(
    "window",
    "document",
    "nexusGetItem",
    "nexusSetItem",
    readFileSync(resolve(APP, "nexus-energy-plan.js"), "utf8"),
  )(win, doc, win.nexusGetItem, win.nexusSetItem);
  return win.nexusEnergyPlan;
}

describe("enerji CSV dışa aktarımı", () => {
  it("örnekleri başlık + cihaz sütunlarıyla CSV'ye döker; virgül/tırnak kaçışlıdır", () => {
    const plan = load();
    const t0 = Date.UTC(2026, 11, 15, 10, 0, 0);
    const csv = plan.buildCsv([
      {
        t: t0,
        w: 150,
        d: [
          ["Salon", 100],
          ["Klima", 50],
        ],
      },
      { t: t0 + 60000, w: 80, d: [["Salon", 80]] },
      {
        t: t0 + 120000,
        w: 200,
        d: [
          ["Klima", 200],
          ['A,"B"', 0],
        ],
      },
    ]);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toBe('"time_iso","epoch_ms","total_w","w:Salon","w:Klima","w:A,""B"""');
    expect(lines[1]).toContain('"150"');
    expect(lines[1]).toContain('"100"');
    expect(lines[1]).toContain('"50"');
    // İkinci örnekte Klima ölçümü yok → boş hücre (uydurma sıfır YOK).
    const cells2 = lines[2].split(",");
    expect(cells2[4]).toBe('""');
    expect(csv.endsWith("\r\n")).toBe(true);
  });

  it("boş liste yalnızca başlık üretir", () => {
    const plan = load();
    const csv = plan.buildCsv([]);
    expect(csv.trim()).toBe('"time_iso","epoch_ms","total_w"');
  });
});

describe("enerji son okuma dışa aktarımı", () => {
  it("yalnız timestamp taşıyan state.power ölçümünü gerçek okuma zamanıyla verir", () => {
    const page = readFileSync(resolve(APP, "nexus-energy-page.js"), "utf8");
    const source = page.split("// >>> energy-export")[1]?.split("// <<< energy-export")[0] ?? "";
    const api = new Function(`${source}; return { energyRows };`)() as {
      energyRows: (devices: any[]) => Array<Record<string, unknown>>;
    };
    const readAt = "2026-06-10T09:30:00.000Z";
    expect(
      api.energyRows([
        { name: "Gerçek", state: { power: 42, powerReadAt: readAt } },
        { name: "Eski timestamp siz", state: { power: 99 } },
        { name: "HA komut durumu", fields: { power: 123 }, state: {} },
        { name: "Geçersiz", state: { power: -1, powerReadAt: readAt } },
      ]),
    ).toEqual([{ device: "Gerçek", power_w: 42, read_at: readAt }]);
  });
});
