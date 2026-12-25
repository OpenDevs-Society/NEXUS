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

  it("leaves the app identity to the package", () => {
    expect(main).toContain('process.platform === "win32" && !STORE_BUILD) app.setAppUserModelId');
    expect(main).toContain('process.platform !== "win32" || STORE_BUILD) return;');
  });

  // Mağaza kuralı 11.16: üretken yapay zekâ yanıtı geliştiriciye bildirilebilmeli.
  it("lets people report an AI reply", () => {
    const chat = readFileSync(join(root, "src", "app", "nexus-chat.html"), "utf8");
    const page = readFileSync(join(root, "src", "app", "nexus-chat-page.js"), "utf8");
    expect(chat).toContain('src="nexus-chat-page.js"');
    expect(page).toContain("aiResponse.querySelector('.ai-bubble').appendChild(report);");
    expect(page).toContain("window.NEXUS_SUPPORT_EMAIL");
  });
});
