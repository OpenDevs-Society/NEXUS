import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SOURCE = readFileSync(resolve(ROOT, "src/app/nexus-energy-metrics.js"), "utf8");

function setup(devices: Array<Record<string, unknown>>) {
  const rootClasses: Record<string, boolean> = {};
  const elements: Record<string, any> = {
    "live-power": { textContent: "—" },
    "eh-today": { textContent: "—" },
    "eh-week": { textContent: "—" },
    "eh-body": { classList: { contains: () => true } },
    "energy-empty": { hidden: false },
  };
  const document = {
    documentElement: {
      classList: {
        toggle: (name: string, force: boolean) => {
          rootClasses[name] = force;
        },
      },
    },
    getElementById: (id: string) => elements[id] ?? null,
  };
  const NX = {
    hasPower: () => true,
    hasCap: (d: any, cap: string) => d.caps.includes(cap),
    availableForScene: (d: any) => d.available !== false,
  };
  const win = { NX };
  new Function("window", "document", "nexusGetItem", "NX", "setTimeout", SOURCE)(
    win,
    document,
    () => JSON.stringify(devices),
    NX,
    () => {},
  );
  return { rootClasses, card: elements["energy-empty"] };
}

describe("enerji ölçer varlığı", () => {
  it("yalnız aç/kapa yeteneğini veya uygun olmayan cihazı ölçer saymaz", () => {
    const t = setup([
      { caps: ["switch"], available: true },
      { caps: ["switch", "energy"], available: false },
    ]);
    expect(t.card.hidden).toBe(false);
    expect(t.rootClasses["nx-energy-has-meters"]).toBe(false);
  });

  it("uygun energy yeteneği olan cihazı ölçer sayar", () => {
    const t = setup([{ caps: ["switch", "energy"], available: true }]);
    expect(t.card.hidden).toBe(true);
    expect(t.rootClasses["nx-energy-has-meters"]).toBe(true);
  });
});
