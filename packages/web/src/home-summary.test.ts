import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const DATA = readFileSync(resolve(ROOT, "src/app/data.js"), "utf8");
const RAIL = readFileSync(resolve(ROOT, "src/app/desktop-rail.js"), "utf8");
const CONTROLS = readFileSync(resolve(ROOT, "src/app/device-controls.js"), "utf8");

function block(source: string, from: string, to: string) {
  const start = source.indexOf(from);
  const end = source.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`block not found: ${from}`);
  return source.slice(start, end);
}

type Dev = {
  id: string;
  name: string;
  host?: string;
  protocol: string;
  room?: string;
  caps: string[];
  state: { switch?: boolean };
};

function setup(devices: Dev[], homes: Array<Record<string, unknown>>, gate: string[] | null) {
  const store = new Map<string, string>([
    ["nexusPairedDevices", JSON.stringify(devices)],
    ["nexusHousehold", JSON.stringify(homes)],
    ["nexusCustomClickRun", JSON.stringify([{ id: "scene-1" }])],
  ]);
  const get = (key: string) => store.get(key) ?? null;
  const put = (key: string, value: string) => void store.set(key, value);
  const win: Record<string, any> = {
    nexusGetItem: get,
    nexusHouseholdCloud: { roomGate: () => gate },
  };
  const pendingSource = block(CONTROLS, "  function pendingSetup(", "  function energyEligible(");
  win.NX = {
    pendingSetup: new Function("stateOf", "hasCap", `${pendingSource}; return pendingSetup;`)(
      (d: Dev) => d.state || {},
      (d: Dev, cap: string) => d.caps.includes(cap),
    ),
    readDevices: () => devices,
    LAN_ONLINE: {},
  };

  const dataSource = block(DATA, "function getLocalDevices()", "// Eşleşmiş cihazın gerçek türü");
  const dataApi = new Function(
    "window",
    "nexusGetItem",
    "nexusSetItem",
    "navigator",
    "document",
    `${dataSource}; return { getLocalDevices, getMergedDevices, forEachHomeDevice, uniqueNexusEvents };`,
  )(win, get, put, { onLine: true }, { getElementById: () => null });

  const readListSource = block(RAIL, "  function readList(key) {", "  function el(");
  const readList = new Function("window", "localStorage", `${readListSource}; return readList;`)(
    win,
    { getItem: get },
  );
  const summarySource = block(
    RAIL,
    '    var devices = readList("nexusPairedDevices").filter',
    "    if (home || devices.length > 0",
  );
  const summary = new Function(
    "readList",
    "window",
    `${summarySource}; return { devices: devices.length, rooms: rooms, scenes: scenes, home: home };`,
  )(readList, win);

  return { dataApi, summary };
}

const device = (id: string, room: string, connected = true): Dev => ({
  id,
  name: id,
  host: connected ? `http://192.0.2.${id === "salon" ? 10 : 11}` : undefined,
  protocol: "shelly",
  room,
  caps: ["switch"],
  state: connected ? { switch: false } : {},
});

describe("Ev ve masaüstü özeti aynı kapsamı sayar", () => {
  it("yalnız birincil evin izin verilen odasını ve tamamlanmış cihazları sayar", () => {
    const devices = [
      device("salon", "Salon"),
      device("pending", "Salon", false),
      device("mutfak", "Mutfak"),
      { ...device("host-siz", "Salon"), host: undefined },
    ];
    const homes = [
      { name: "Evim", rooms: ["Salon"], cloud: true },
      { name: "Yazlık", rooms: ["Mutfak", "Balkon"], cloud: true },
    ];
    const t = setup(devices, homes, ["Salon"]);
    expect(t.summary).toMatchObject({ devices: 1, rooms: 1, scenes: 1 });
    expect(t.summary.home.name).toBe("Evim");

    const homeDevices: Dev[] = [];
    t.dataApi.forEachHomeDevice((d: Dev) => homeDevices.push(d));
    expect(homeDevices.map((d) => d.id)).toEqual(["salon"]);
    expect(t.dataApi.getMergedDevices([]).map((d: Dev) => d.name)).toEqual(["salon"]);
  });

  it("oda kısıtı yokken diğer evlerin odalarını birleştirmez", () => {
    const t = setup(
      [device("salon", "Salon"), device("mutfak", "Mutfak"), device("pending", "Salon", false)],
      [
        { name: "Evim", rooms: ["Salon"] },
        { name: "Yazlık", rooms: ["Mutfak", "Balkon"] },
      ],
      null,
    );
    expect(t.summary).toMatchObject({ devices: 2, rooms: 1 });
    const homeDevices: Dev[] = [];
    t.dataApi.forEachHomeDevice((d: Dev) => homeDevices.push(d));
    expect(homeDevices).toHaveLength(2);
    expect(t.dataApi.getMergedDevices([])).toHaveLength(2);
  });

  it("olay kimliğini yinelenen kopyada birleştirir, ayrı olayları ve kimliksiz kayıtları silmez", () => {
    const t = setup([], [], null);
    const events = [
      { id: "same", title: "Uyarı", detail: "A", ts: 1 },
      { id: "same", title: "Uyarı", detail: "A", ts: 1 },
      { id: "different", title: "Uyarı", detail: "A", ts: 1 },
      { title: "Kimliksiz", ts: 2 },
      { title: "Kimliksiz", ts: 2 },
    ];
    expect(t.dataApi.uniqueNexusEvents(events)).toEqual([
      events[0],
      events[2],
      events[3],
      events[4],
    ]);
    expect(t.dataApi.uniqueNexusEvents(null)).toEqual([]);
  });

  it("rail yenilenmesi NX hazır değilken filtrelenmemiş özeti yeniden kurmaz", () => {
    const start = RAIL.indexOf("  function mount()");
    const end = RAIL.indexOf('  window.addEventListener("nexusHouseholdChanged"', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    let hasRail = true;
    let removed = 0;
    let builds = 0;
    const appended: any[] = [];
    const rail = {
      remove: () => {
        hasRail = false;
        removed++;
      },
      replaceWith: () => {},
    };
    const main = {
      querySelector: () => (hasRail ? rail : null),
      classList: { add: () => {} },
      appendChild: () => {},
    };
    const document = {
      querySelector: (selector: string) => {
        if (selector === "body main") return main;
        if (selector === "body main > .nx-rail") return hasRail ? rail : null;
        return null;
      },
      createElement: () => ({}),
      head: { appendChild: (node: any) => appended.push(node) },
    };
    const root = { classList: { contains: (name: string) => name === "nx-desk" } };
    const api = new Function(
      "root",
      "page",
      "PAGES",
      "readList",
      "document",
      "window",
      "build",
      `${RAIL.slice(start, end)}; return { refreshRail };`,
    )(
      root,
      "logs",
      { logs: {} },
      (key: string) => (key === "nexusPairedDevices" ? [{}] : []),
      document,
      { NX: {} },
      () => {
        builds++;
        return {};
      },
    ) as { refreshRail: () => void };
    api.refreshRail();
    expect(builds).toBe(0);
    expect(removed).toBe(1);
    expect(appended[0]?.src).toBe("device-controls.js");
  });

  it("oda sahnesi başlığı yalnız kontrol edilebilir cihazları sayar", () => {
    const source = readFileSync(resolve(ROOT, "src/app/nexus-room-scenes-page.js"), "utf8");
    const start = source.indexOf("  function render()");
    const end = source.indexOf("  document.addEventListener('click'", start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const body = { innerHTML: "" };
    const devices = [
      { name: "valid", room: "Salon", valid: true },
      { name: "pending", room: "Salon", valid: false },
      { name: "other", room: "Mutfak", valid: false },
    ];
    const NX = {
      readDevices: () => devices,
      availableForScene: (d: any) => d.valid,
      roomKey: (room: string) => room.toLocaleLowerCase("tr"),
      sceneActsOf: (_scene: string, d: any) => (d.valid ? [{}] : []),
    };
    new Function(
      "SCENES",
      "iconFor",
      "readState",
      "esc",
      "rsHexCls",
      "NX",
      "document",
      "lucide",
      `${source.slice(start, end)}; render();`,
    )(
      [["movie-mode", "Sinema", "clapperboard", "#e11d48"]],
      () => "house",
      () => ({}),
      (value: unknown) => String(value),
      (value: string) => value.replace("#", ""),
      NX,
      { getElementById: () => body },
      { createIcons: () => {} },
    );
    expect(body.innerHTML).toContain("1 cihaz");
    expect(body.innerHTML).not.toContain("2 cihaz");
    expect(body.innerHTML).not.toContain("Mutfak");
  });
});
