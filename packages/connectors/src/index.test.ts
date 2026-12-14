import { describe, expect, it } from "vitest";
import { DeviceManager, type UniversalDevice } from "@nexus/devices";
import { definePlugin, PluginRegistry } from "@nexus/plugins";
import { ConnectorStore, implemented, moduleName, StoreError } from "./index.js";

const freeDevice: UniversalDevice = {
  id: "free-lamp",
  name: "Basic Lamp",
  room: "living",
  capabilities: [{ kind: "switch", value: false }],
};

const premiumDevice: UniversalDevice = {
  id: "pro-thermostat",
  name: "Pro Thermostat",
  room: "living",
  capabilities: [{ kind: "brightness", value: 50, min: 0, max: 100 }],
};

function seededStore() {
  const registry = new PluginRegistry();
  registry.register(
    definePlugin(
      {
        id: "basic",
        name: "Basic",
        vendor: "lan",
        version: "1.0.0",
        protocol: "lan",
        capabilities: ["switch"],
        premium: false,
      },
      [freeDevice],
    ),
  );
  registry.register(
    definePlugin(
      {
        id: "pro",
        name: "Pro",
        vendor: "cloud",
        version: "1.0.0",
        protocol: "wifi",
        capabilities: ["brightness"],
        premium: true,
      },
      [premiumDevice],
    ),
  );
  const devices = new DeviceManager();
  return { store: new ConnectorStore(registry, devices), devices };
}

describe("ConnectorStore install/uninstall (FAZ 16)", () => {
  it("installs a free connector and wires its devices into the manager", () => {
    const { store, devices } = seededStore();
    store.install("basic", "free");
    expect(store.isInstalled("basic")).toBe(true);
    expect(devices.discoverAll().map((d) => d.id)).toContain("free-lamp");
  });

  it("uninstalls a connector and removes its devices", () => {
    const { store, devices } = seededStore();
    store.install("basic", "free");
    expect(store.uninstall("basic")).toBe(true);
    expect(store.isInstalled("basic")).toBe(false);
    expect(devices.discoverAll()).toHaveLength(0);
  });

  it("is idempotent on repeated install and no-op on unknown uninstall", () => {
    const { store } = seededStore();
    store.install("basic", "free");
    store.install("basic", "free");
    expect(store.listInstalled()).toEqual(["basic"]);
    expect(store.uninstall("nope")).toBe(false);
  });

  it("throws for an unknown connector id", () => {
    const { store } = seededStore();
    expect(() => store.install("ghost", "premium")).toThrow(StoreError);
  });
});

describe("premium entitlement gating (FAZ 15 x 16)", () => {
  it("blocks a premium connector on the Free plan", () => {
    const { store } = seededStore();
    expect(() => store.install("pro", "free")).toThrow(StoreError);
    expect(store.isInstalled("pro")).toBe(false);
  });

  it("allows a premium connector on paid plans", () => {
    const { store } = seededStore();
    store.install("pro", "premium");
    expect(store.isInstalled("pro")).toBe(true);
  });

  it("marks premium entries locked in the Free catalog but not on family", () => {
    const { store } = seededStore();
    const free = store.catalog("free");
    expect(free.find((e) => e.manifest.id === "pro")!.locked).toBe(true);
    expect(free.find((e) => e.manifest.id === "basic")!.locked).toBe(false);

    const family = store.catalog("family");
    expect(family.find((e) => e.manifest.id === "pro")!.locked).toBe(false);
  });
});

describe("connector tier gating (local / byok / cloud)", () => {
  function tieredStore() {
    const registry = new PluginRegistry();
    registry.register(
      definePlugin(
        {
          id: "local-zigbee",
          name: "Local Zigbee",
          vendor: "zigbee",
          version: "1.0.0",
          protocol: "zigbee",
          capabilities: ["switch"],
          premium: false,
          tier: "local",
        },
        [freeDevice],
      ),
    );
    registry.register(
      definePlugin(
        {
          id: "byok-tuya",
          name: "BYOK Tuya",
          vendor: "tuya",
          version: "1.0.0",
          protocol: "wifi",
          capabilities: ["switch"],
          premium: true,
          tier: "byok",
        },
        [freeDevice],
      ),
    );
    registry.register(
      definePlugin(
        {
          id: "cloud-nest",
          name: "Cloud Nest",
          vendor: "nest",
          version: "1.0.0",
          protocol: "wifi",
          capabilities: ["brightness"],
          premium: false,
          tier: "cloud",
        },
        [premiumDevice],
      ),
    );
    const devices = new DeviceManager();
    return new ConnectorStore(registry, devices);
  }

  it("installs local and byok connectors on the free plan", () => {
    const store = tieredStore();
    store.install("local-zigbee", "free");
    store.install("byok-tuya", "free");
    expect(store.isInstalled("local-zigbee")).toBe(true);
    expect(store.isInstalled("byok-tuya")).toBe(true);

    const freeCatalog = store.catalog("free");
    expect(freeCatalog.find((e) => e.manifest.id === "local-zigbee")!.locked).toBe(false);
    expect(freeCatalog.find((e) => e.manifest.id === "byok-tuya")!.locked).toBe(false);
  });

  it("locks cloud connectors on free and unlocks them on premium and family", () => {
    const store = tieredStore();
    expect(() => store.install("cloud-nest", "free")).toThrow(StoreError);
    expect(store.isInstalled("cloud-nest")).toBe(false);
    expect(store.catalog("free").find((e) => e.manifest.id === "cloud-nest")!.locked).toBe(true);

    expect(store.catalog("premium").find((e) => e.manifest.id === "cloud-nest")!.locked).toBe(
      false,
    );
    expect(store.catalog("family").find((e) => e.manifest.id === "cloud-nest")!.locked).toBe(false);

    store.install("cloud-nest", "premium");
    expect(store.isInstalled("cloud-nest")).toBe(true);

    const familyStore = tieredStore();
    familyStore.install("cloud-nest", "family");
    expect(familyStore.isInstalled("cloud-nest")).toBe(true);
  });
});

describe("@nexus/connectors module identity", () => {
  it("reports itself implemented", () => {
    expect(moduleName).toBe("connectors");
    expect(implemented).toBe(true);
  });
});
