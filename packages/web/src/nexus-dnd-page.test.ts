import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PAGE = readFileSync(join(REPO_ROOT, "src", "app", "nexus-dnd-page.js"), "utf8");

function runPage(values: Record<string, string>) {
  const elements: Record<string, any> = {
    "schedule-summary": { textContent: "", classList: { remove: vi.fn() } },
    "dnd-back": { addEventListener: vi.fn() },
    "dnd-options": { addEventListener: vi.fn() },
  };
  const document = {
    getElementById: (id: string) => elements[id] || null,
    querySelectorAll: () => [],
  };
  const window: Record<string, unknown> = {};
  const getItem = (key: string) => values[key] ?? null;

  new Function(
    "window",
    "document",
    "nexusGetItem",
    "nexusSetItem",
    "nexusRemoveItem",
    "history",
    "location",
    PAGE,
  )(window, document, getItem, vi.fn(), vi.fn(), { length: 0 }, { href: "" });

  return elements["schedule-summary"];
}

describe("DND schedule summary quiet hours", () => {
  it("shows the live Instant Notifications quiet-hours keys", () => {
    const el = runPage({
      "nexusInstantNotif:quietEnabled": "true",
      "nexusInstantNotif:quietStart": "22:15",
      "nexusInstantNotif:quietEnd": "06:45",
    });

    expect(el.textContent).toBe("Sessiz Saatler: 22:15 – 06:45");
    expect(el.classList.remove).toHaveBeenCalledWith("hidden");
  });

  it("does not treat the dead underscore key family as live quiet hours", () => {
    const el = runPage({
      nexusNotif_quietEnabled: "true",
      nexusNotif_quietStart: "22:15",
      nexusNotif_quietEnd: "06:45",
    });

    expect(el.textContent).toBe("");
    expect(el.classList.remove).not.toHaveBeenCalled();
  });

  it("keeps an explicit DND schedule ahead of shared quiet hours", () => {
    const el = runPage({
      nexusDndSchedule: JSON.stringify({
        start: "08:00",
        end: "09:00",
        repeat: "weekly",
        devices: "Salon",
      }),
      "nexusInstantNotif:quietEnabled": "true",
      "nexusInstantNotif:quietStart": "22:15",
      "nexusInstantNotif:quietEnd": "06:45",
    });

    expect(el.textContent).toBe("08:00 – 09:00 · weekly · Salon");
    expect(el.classList.remove).toHaveBeenCalledWith("hidden");
  });
});
