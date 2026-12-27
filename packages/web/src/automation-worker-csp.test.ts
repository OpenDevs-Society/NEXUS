import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const APP = join(ROOT, "src", "app");
const WWW = join(ROOT, "www");
const htmlFiles = readdirSync(APP)
  .filter((file) => file.endsWith(".html"))
  .sort();
const readApp = (file: string) => readFileSync(join(APP, file), "utf8");
const workerHtml = readApp("automation-worker.html");
const indexHtml = readApp("index.html");
const storageSource = readApp("automation-worker-storage.js");
const haSource = readApp("automation-worker-ha-bridge.js");
const workerScripts = ["automation-worker-storage.js", "automation-worker-ha-bridge.js"];

function scriptDirective(html: string): string {
  return html.match(/script-src\s+([^;"]*)/i)?.[1] || "";
}

type HaOptions = { lan?: boolean; nx?: boolean; throwOnCall?: boolean };

function runHa(enabled: boolean, devices: Array<Record<string, unknown>>, options: HaOptions = {}) {
  const calls: unknown[][] = [];
  const window: Record<string, any> = {
    nexusGetItem: () => (enabled ? "true" : null),
  };
  if (options.lan !== false) {
    window.nexusLan = {
      ha: {
        bridgeFromDevices: (items: unknown[]) => {
          calls.push(items);
          if (options.throwOnCall) throw new Error("probe: expected bridge failure");
        },
      },
    };
  }
  if (options.nx !== false) window.NX = { readDevices: () => devices };
  expect(() => runInNewContext(haSource, { window })).not.toThrow();
  return calls;
}

describe("final src/app script CSP and automation worker", () => {
  it("keeps every src and www HTML script policy strict and every script external", () => {
    expect(htmlFiles).toHaveLength(68);
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      for (const [surface, html] of [
        ["src/app", readApp(file)],
        ["www", readFileSync(join(WWW, file), "utf8")],
      ] as const) {
        if (
          !scriptDirective(html).includes("'self'") ||
          scriptDirective(html).includes("'unsafe-inline'")
        ) {
          offenders.push(`${surface}/${file} -> ${scriptDirective(html)}`);
        }
        if (/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i.test(html))
          offenders.push(`${surface}/${file} -> inline script`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("preserves the worker dependency order and the index external auth script", () => {
    const ordered = [
      'src="automation-worker-storage.js"',
      'src="supported-devices.js"',
      'src="lan-connectors.js"',
      'src="device-controls.js"',
      'src="data.js"',
      'src="automation-engine.js"',
      'src="automation-worker-ha-bridge.js"',
    ];
    const positions = ordered.map((tag) => workerHtml.indexOf(tag));
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(workerHtml.match(/<script\b/g)).toHaveLength(7);
    expect(indexHtml).toContain('src="auth.js"');
    expect(indexHtml.match(/<script\b/g)).toHaveLength(1);
  });

  it("preserves guest and per-user storage prefixes, removal, and source-language translation", () => {
    const values = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, String(value)),
      removeItem: (key: string) => values.delete(key),
    };
    const window: Record<string, any> = {};
    runInNewContext(storageSource, { window, localStorage });
    const api = window as {
      nexusGetItem: (key: string) => string | null;
      nexusSetItem: (key: string, value: string) => void;
      nexusRemoveItem: (key: string) => void;
      nexusT: (text: string) => string;
    };

    api.nexusSetItem("nexusTheme", "dark");
    expect(values.get("guest_nexusTheme")).toBe("dark");
    api.nexusSetItem("nexusCurrentUser", "alice");
    api.nexusSetItem("nexusTheme", "light");
    expect(values.get("nexusCurrentUser")).toBe("alice");
    expect(values.get("alice_nexusTheme")).toBe("light");
    expect(values.get("guest_nexusTheme")).toBe("dark");
    expect(api.nexusGetItem("nexusTheme")).toBe("light");
    api.nexusRemoveItem("nexusTheme");
    expect(values.has("alice_nexusTheme")).toBe(false);
    api.nexusRemoveItem("nexusCurrentUser");
    expect(api.nexusGetItem("nexusTheme")).toBe("dark");
    expect(api.nexusT("Kaynak metin")).toBe("Kaynak metin");
  });

  it("keeps HA bridge disabled, missing-bridge, and non-MQTT gates silent", () => {
    expect(runHa(false, [{ protocol: "mqtt" }])).toHaveLength(0);
    expect(runHa(true, [{ protocol: "hue" }])).toHaveLength(0);
    expect(runHa(true, [{ protocol: "mqtt" }], { lan: false })).toHaveLength(0);
    expect(runHa(true, [{ protocol: "mqtt" }], { nx: false })).toHaveLength(0);
  });

  it("starts HA bridge once for MQTT devices and contains bridge failures", () => {
    const devices = [{ protocol: "mqtt", name: "Broker" }];
    const calls = runHa(true, devices);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toBe(devices);
    expect(runHa(true, devices, { throwOnCall: true })).toHaveLength(1);
  });

  it("mirrors worker files to every shell and registers both modules for packaging", () => {
    const files = ["index.html", "automation-worker.html", ...workerScripts];
    const shells = [
      join(ROOT, "desktop", "app"),
      join(ROOT, "android", "app", "src", "main", "assets", "public"),
      join(ROOT, "ios", "App", "App", "public"),
    ];
    for (const file of files) {
      const source = readApp(file);
      expect(readFileSync(join(WWW, file), "utf8"), `www/${file}`).toBe(source);
      for (const shell of shells) {
        if (!existsSync(shell)) continue;
        expect(readFileSync(join(shell, file), "utf8"), `${shell}/${file}`).toBe(source);
      }
    }
    const sync = readFileSync(join(ROOT, "scripts", "sync-www.mjs"), "utf8");
    const prepare = readFileSync(join(ROOT, "desktop", "scripts", "prepare-app.cjs"), "utf8");
    for (const file of workerScripts) {
      expect(sync).toContain(`"${file}"`);
      expect(prepare).toContain(`"${file}"`);
    }
  });
});
