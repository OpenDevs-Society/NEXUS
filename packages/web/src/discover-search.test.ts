import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const SOURCE = readFileSync(resolve(ROOT, "src/app/nexus-discover-page.js"), "utf8");
const HTML = readFileSync(resolve(ROOT, "src/app/nexus-discover.html"), "utf8");

function classList(initial: string[] = []) {
  const values = new Set(initial);
  return {
    toggle(name: string, force?: boolean) {
      const enabled = force === undefined ? !values.has(name) : force;
      if (enabled) values.add(name);
      else values.delete(name);
      return enabled;
    },
    contains(name: string) {
      return values.has(name);
    },
  };
}

function setup(initialValue = "") {
  const handlers: Record<string, (event: any) => void> = {};
  const clearHandlers: Record<string, (event: any) => void> = {};
  const input = {
    value: initialValue,
    addEventListener: (type: string, fn: (event: any) => void) => {
      handlers[type] = fn;
    },
    focus: vi.fn(),
  };
  const clearBtn = {
    classList: classList(["hidden"]),
    addEventListener: (type: string, fn: (event: any) => void) => {
      clearHandlers[type] = fn;
    },
  };
  const emptyMsg = { classList: classList(["hidden"]) };
  const makeRow = (names: string[]) => {
    const cards = names.map((name) => ({ textContent: name, classList: classList() }));
    const heading = { tagName: "H3", classList: classList() };
    const row = {
      previousElementSibling: heading,
      classList: classList(),
      querySelectorAll: (selector: string) => {
        expect(selector).toBe(":scope > a");
        return cards;
      },
      _nxUpdateDiscDots: vi.fn(),
    };
    return { row, cards, heading };
  };
  const first = makeRow(["Alfa aydınlatma", "Beta priz"]);
  const second = makeRow(["Gama kamera"]);
  const rows = [first.row, second.row];
  const elements: Record<string, any> = {
    "discover-search": input,
    "discover-search-clear": clearBtn,
    "discover-search-empty": emptyMsg,
  };
  const document = {
    getElementById: (id: string) => elements[id] ?? null,
    querySelectorAll: (selector: string) => {
      expect(selector).toBe(".nx-disc-row");
      return rows;
    },
  };
  const start = SOURCE.indexOf("  var input = document.getElementById('discover-search');");
  const end = SOURCE.indexOf("\n})();\n\n// Telefonda Discover", start);
  if (start < 0 || end < 0) throw new Error("Discover search block not found");
  const apply = new Function("document", `${SOURCE.slice(start, end)}; return apply;`)(
    document,
  ) as () => void;
  return { apply, handlers, clearHandlers, input, clearBtn, emptyMsg, first, second };
}

describe("Keşfet araması", () => {
  it("restore edilmiş dolu aramayı başlangıçta uygular", () => {
    const t = setup("alfa");
    expect(t.first.row.classList.contains("hidden")).toBe(false);
    expect(t.second.row.classList.contains("hidden")).toBe(true);
    expect(t.second.heading.classList.contains("hidden")).toBe(true);
    expect(t.clearBtn.classList.contains("hidden")).toBe(false);
  });

  it("sonuç yokken satırları ve kategori başlıklarını gizler, boş durumu gösterir", () => {
    const t = setup();
    t.input.value = "bulunamayan";
    t.apply();
    for (const part of [t.first, t.second]) {
      expect(part.row.classList.contains("hidden")).toBe(true);
      expect(part.heading.classList.contains("hidden")).toBe(true);
      expect(part.row._nxUpdateDiscDots).toHaveBeenCalledTimes(2);
    }
    expect(t.emptyMsg.classList.contains("hidden")).toBe(false);
    expect(t.clearBtn.classList.contains("hidden")).toBe(false);
    expect(t.clearBtn.classList.contains("flex")).toBe(true);
  });

  it("aramayı temizleyince kartları ve başlıkları geri getirir", () => {
    const t = setup();
    t.input.value = "alfa";
    t.apply();
    expect(t.first.row.classList.contains("hidden")).toBe(false);
    expect(t.first.heading.classList.contains("hidden")).toBe(false);
    expect(t.first.cards[0].classList.contains("hidden")).toBe(false);
    expect(t.first.cards[1].classList.contains("hidden")).toBe(true);
    expect(t.second.row.classList.contains("hidden")).toBe(true);
    expect(t.second.heading.classList.contains("hidden")).toBe(true);
    expect(t.emptyMsg.classList.contains("hidden")).toBe(true);

    t.clearHandlers.click({});
    expect(t.input.value).toBe("");
    expect(t.input.focus).toHaveBeenCalledTimes(1);
    for (const part of [t.first, t.second]) {
      expect(part.row.classList.contains("hidden")).toBe(false);
      expect(part.heading.classList.contains("hidden")).toBe(false);
      part.cards.forEach((card) => expect(card.classList.contains("hidden")).toBe(false));
    }
    expect(t.clearBtn.classList.contains("hidden")).toBe(true);
    expect(t.clearBtn.classList.contains("flex")).toBe(false);
  });

  it("Escape dolu aramayı temizler", () => {
    const t = setup();
    t.input.value = "alfa";
    t.handlers.keydown({ key: "Escape" });
    expect(t.input.value).toBe("");
    expect(t.first.row.classList.contains("hidden")).toBe(false);
    expect(t.second.row.classList.contains("hidden")).toBe(false);
  });

  it("yalnız bir özel temizleme düğmesi vardır; native search temizleme düğmesi çakışmaz", () => {
    expect(HTML.match(/id="discover-search-clear"/g)).toHaveLength(1);
    const input = HTML.match(/<input id="discover-search"[^>]*>/)?.[0] || "";
    expect(input).toContain('type="text"');
    expect(input).toContain('role="searchbox"');
    expect(input).not.toContain('type="search"');
  });
});
