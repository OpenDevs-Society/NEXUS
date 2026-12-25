import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Service worker kabuk sürümü, SHELL içeriğinin hash'i olmak zorunda
 * (scripts/sync-www.mjs damgalar). Kabuk dosyası değişip sync koşulmazsa
 * bu test düşer — bayat kabuk sessizce kullanıcıda kalmaz.
 */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

function parseShell(swText: string): string[] {
  const m = swText.match(/var SHELL = \[([\s\S]*?)\];/);
  if (!m) throw new Error("SHELL listesi bulunamadı");
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}

function computeStamp(wwwDir: string, entries: string[]): string {
  const hash = createHash("sha256");
  for (const entry of entries) {
    hash.update(entry + "\n");
    const f = join(wwwDir, entry);
    if (existsSync(f)) {
      const contents = readFileSync(f);
      if (/\.(?:css|html|js)$/i.test(entry)) {
        hash.update(contents.toString("utf8").replace(/\r\n?/g, "\n"));
      } else {
        hash.update(contents);
      }
    }
    hash.update("\n");
  }
  return "nexus-shell-" + hash.digest("hex").slice(0, 12);
}

describe("sw.js kabuk sürümü", () => {
  it("src/app ve www damgaları aynı ve içerik hash'iyle eşleşiyor", () => {
    const www = join(ROOT, "www");
    const srcSw = readFileSync(join(ROOT, "src", "app", "sw.js"), "utf8");
    const wwwSw = readFileSync(join(www, "sw.js"), "utf8");
    const nameOf = (t: string) => (t.match(/var CACHE = '(nexus-shell-[^']+)'/) || [])[1];
    expect(nameOf(srcSw)).toBe(nameOf(wwwSw));
    expect(nameOf(wwwSw)).toMatch(/^nexus-shell-[0-9a-f]{12}$/);
    const expected = computeStamp(www, parseShell(wwwSw));
    expect(nameOf(wwwSw)).toBe(expected);
  });

  it("sesli yanıt modülü kabukta (çevrimdışı sohbette düğme çalışsın)", () => {
    const sw = readFileSync(join(ROOT, "src", "app", "sw.js"), "utf8");
    expect(parseShell(sw)).toContain("nexus-speech.js");
  });
});
