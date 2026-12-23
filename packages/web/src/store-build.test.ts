import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Microsoft Store paketi kendini güncelleyemez ve açılışta başlatma kaydı çalışmaz:
// uygulama bu iki ayarı o pakette sunmamalıdır.
const root = join(__dirname, "..", "..", "..");
const main = readFileSync(join(root, "desktop", "main.cjs"), "utf8");
const settings = readFileSync(join(root, "src", "app", "settings-page.js"), "utf8");

describe("Microsoft Store build", () => {
  it("never starts the self updater", () => {
    expect(main).toMatch(/function getAutoUpdater\(\) \{\s*if \(STORE_BUILD\) return null;/);
  });

  it("offers no start-with-Windows switch", () => {
    expect(main).toContain('process.platform !== "linux" && !STORE_BUILD');
    expect(main).toContain("store: STORE_BUILD");
    expect(settings).toContain("if (ds && ds.store)");
  });
});
