import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const UNDO = readFileSync(join(REPO_ROOT, "src", "app", "nexus-undo.js"), "utf8");
const KEY = "nexusPairedDevices";

class FakeCustomEvent {
  type: string;
  detail: unknown;
  cancelable: boolean;

  constructor(type: string, options: { detail?: unknown; cancelable?: boolean } = {}) {
    this.type = type;
    this.detail = options.detail;
    this.cancelable = !!options.cancelable;
  }

  initCustomEvent(type: string, _bubbles: boolean, cancelable: boolean, detail: unknown) {
    this.type = type;
    this.cancelable = cancelable;
    this.detail = detail;
  }
}

function fakeElement(tag: string): any {
  const listeners: Record<string, Array<() => void>> = {};
  return {
    tagName: tag.toUpperCase(),
    children: [],
    parentNode: null,
    className: "",
    textContent: "",
    type: "",
    setAttribute(name: string, value: string) {
      this[name] = value;
    },
    appendChild(child: any) {
      this.children.push(child);
      child.parentNode = this;
      return child;
    },
    removeChild(child: any) {
      this.children = this.children.filter((item: any) => item !== child);
      child.parentNode = null;
      return child;
    },
    addEventListener(type: string, listener: () => void) {
      (listeners[type] || (listeners[type] = [])).push(listener);
    },
    click() {
      for (const listener of listeners.click || []) listener();
    },
  };
}

function harness(initial: Record<string, string>, options: { owner?: string } = {}) {
  const values = new Map<string, string>();
  if (options.owner) {
    values.set("nexusCurrentUser", options.owner);
    for (const [key, value] of Object.entries(initial))
      values.set(`${options.owner}_${key}`, value);
  } else {
    for (const [key, value] of Object.entries(initial)) values.set(key, value);
  }
  const fullKey = (key: string) =>
    options.owner && key !== "nexusCurrentUser"
      ? `${values.get("nexusCurrentUser") || "guest"}_${key}`
      : key;
  const writes: Array<{ key: string; value: string }> = [];
  let writeFailure: Error | null = null;
  const document: any = {
    body: fakeElement("body"),
    createElement: fakeElement,
    createEvent: () => new FakeCustomEvent(""),
  };
  const win: any = {
    nexusGetItem: (key: string) => values.get(fullKey(key)) ?? null,
    nexusSetItem: (key: string, value: unknown) => {
      if (writeFailure) {
        writeFailure = null;
        throw new Error("quota");
      }
      const raw = String(value);
      values.set(fullKey(key), raw);
      writes.push({ key: fullKey(key), value: raw });
    },
    nexusFeedback: { announce: vi.fn() },
    dispatchEvent: vi.fn(() => true),
    __nexusUndoNoReload: true,
  };
  const localStorage = {
    getItem: (key: string) => values.get(fullKey(key)) ?? null,
    setItem: (key: string, value: unknown) => void values.set(fullKey(key), String(value)),
    removeItem: (key: string) => void values.delete(fullKey(key)),
  };
  const location = { reload: vi.fn() };
  let nextTimer = 0;
  const timers = new Map<number, () => void>();
  const setTimeoutFake = (fn: () => void, _ms?: number) => {
    const id = ++nextTimer;
    timers.set(id, fn);
    return id;
  };
  const clearTimeoutFake = (id: number) => void timers.delete(id);

  new Function(
    "window",
    "document",
    "localStorage",
    "CustomEvent",
    "location",
    "setTimeout",
    "clearTimeout",
    UNDO,
  )(win, document, localStorage, FakeCustomEvent, location, setTimeoutFake, clearTimeoutFake);

  function clickUndo() {
    const bar = document.body.children[document.body.children.length - 1];
    expect(bar).toBeDefined();
    const button = bar.children.find((child: any) => child.className === "nx-undo-btn");
    expect(button).toBeDefined();
    button.click();
  }

  return {
    values,
    writes,
    win,
    document,
    location,
    clickUndo,
    failNextWrite: () => {
      writeFailure = new Error("quota");
    },
  };
}

describe("nexus-undo stale snapshot protection", () => {
  it("ordinary Undo still restores the deleted value and emits one applied event", () => {
    const oldValue = JSON.stringify([{ id: "a" }, { id: "b" }]);
    const afterDelete = JSON.stringify([{ id: "b" }]);
    const env = harness({ [KEY]: oldValue });
    env.win.nexusSetItem(KEY, afterDelete);
    expect(env.win.nexusUndo.isArmed()).toBe(true);
    env.writes.length = 0;

    env.clickUndo();

    expect(env.values.get(KEY)).toBe(oldValue);
    expect(env.writes).toEqual([{ key: KEY, value: oldValue }]);
    expect(env.win.dispatchEvent).toHaveBeenCalledTimes(1);
    expect(env.win.dispatchEvent.mock.calls[0][0].type).toBe("nexusUndoApplied");
    expect(env.win.nexusUndo.isArmed()).toBe(false);
  });

  it("a concurrent array addition survives and stale Undo emits no success", () => {
    const oldValue = JSON.stringify([{ id: "a" }, { id: "b" }]);
    const afterDelete = JSON.stringify([{ id: "b" }]);
    const concurrent = JSON.stringify([{ id: "b" }, { id: "c" }]);
    const env = harness({ [KEY]: oldValue });
    env.win.nexusSetItem(KEY, afterDelete);
    env.values.set(KEY, concurrent); // diğer sekme: bu pencerede wrapper/storage event yok
    env.writes.length = 0;

    env.clickUndo();

    expect(env.values.get(KEY)).toBe(concurrent);
    expect(env.writes).toEqual([]);
    expect(env.win.dispatchEvent).not.toHaveBeenCalled();
    expect(env.win.nexusUndo.isArmed()).toBe(false);
    expect(env.win.nexusFeedback.announce).toHaveBeenLastCalledWith(
      expect.stringContaining("korundu"),
      expect.anything(),
    );
  });

  it("a concurrent object-map addition also survives stale Undo", () => {
    const key = "nexusConnectedServices";
    const oldValue = JSON.stringify({ a: { on: true }, b: { on: false } });
    const afterDelete = JSON.stringify({ b: { on: false } });
    const concurrent = JSON.stringify({ b: { on: false }, c: { on: true } });
    const env = harness({ [key]: oldValue });
    env.win.nexusSetItem(key, afterDelete);
    env.values.set(key, concurrent);
    env.writes.length = 0;

    env.clickUndo();

    expect(env.values.get(key)).toBe(concurrent);
    expect(env.writes).toEqual([]);
    expect(env.win.dispatchEvent).not.toHaveBeenCalled();
  });

  it("a storage read failure during Undo fails safe without writing", () => {
    const oldValue = JSON.stringify([{ id: "a" }, { id: "b" }]);
    const afterDelete = JSON.stringify([{ id: "b" }]);
    const env = harness({ [KEY]: oldValue });
    env.win.nexusSetItem(KEY, afterDelete);
    env.win.nexusGetItem = () => {
      throw new Error("storage denied");
    };
    env.writes.length = 0;

    env.clickUndo();

    expect(env.values.get(KEY)).toBe(afterDelete);
    expect(env.writes).toEqual([]);
    expect(env.win.dispatchEvent).not.toHaveBeenCalled();
    expect(env.win.nexusUndo.isArmed()).toBe(false);
  });

  it("a restore write failure never announces success or emits applied", () => {
    const oldValue = JSON.stringify([{ id: "a" }, { id: "b" }]);
    const afterDelete = JSON.stringify([{ id: "b" }]);
    const env = harness({ [KEY]: oldValue });
    env.win.nexusSetItem(KEY, afterDelete);
    env.writes.length = 0;
    env.failNextWrite();

    env.clickUndo();

    expect(env.values.get(KEY)).toBe(afterDelete);
    expect(env.writes).toEqual([]);
    expect(env.win.dispatchEvent).not.toHaveBeenCalled();
    expect(env.win.nexusFeedback.announce).toHaveBeenLastCalledWith(
      expect.stringContaining("yazılamadı"),
      expect.anything(),
    );
  });

  it("an account switch cannot inject the old owner's snapshot into an identical new-owner value", () => {
    const oldValue = JSON.stringify([{ id: "a", private: "A" }, { id: "b" }]);
    const afterDelete = JSON.stringify([{ id: "b" }]);
    const env = harness({ [KEY]: oldValue }, { owner: "A" });
    env.win.nexusSetItem(KEY, afterDelete);
    expect(env.win.nexusUndo.isArmed()).toBe(true);
    env.values.set("nexusCurrentUser", "B");
    env.values.set(`B_${KEY}`, afterDelete); // aynı metin: yalnız raw karşılaştırması yetmez
    env.writes.length = 0;

    env.clickUndo();

    expect(env.values.get(`B_${KEY}`)).toBe(afterDelete);
    expect(env.values.get(`A_${KEY}`)).toBe(afterDelete);
    expect(env.writes).toEqual([]);
    expect(env.win.dispatchEvent).not.toHaveBeenCalled();
    expect(env.win.nexusUndo.isArmed()).toBe(false);
  });

  it("object-map bulk clear does not arm Undo", () => {
    const key = "nexusConnectedServices";
    const env = harness({ [key]: JSON.stringify({ a: { on: true } }) });

    env.win.nexusSetItem(key, "{}");

    expect(env.values.get(key)).toBe("{}");
    expect(env.win.nexusUndo.isArmed()).toBe(false);
    expect(env.document.body.children).toHaveLength(0);
  });
});
