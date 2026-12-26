import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Performans bütçesi: service worker'ın ilk kurulumda önbelleğe aldığı kabuk dosyalarının toplam boyutu
 * (kablosuz ağda ilk açılışı belirler). Bütçeyi aşan değişiklik bilinçli olarak bütçeyi artırmalı.
 */
const ROOT = resolve(__dirname, "../../..");
// 135 dosyalı çevrimdışı kabuk yaklaşık 3.015 KiB. Bütün sayfaların CSS'i yerine
// yalnız SHELL'deki HTML'lerin stilleri kuruluma girer; diğer varlıklar runtime cache ile gelir.
const SHELL_BUDGET_KB = 3 * 1024;

function shellFiles(): string[] {
  const sw = readFileSync(resolve(ROOT, "src/app/sw.js"), "utf8");
  const block = /var SHELL = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? "";
  return [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

describe("performans bütçesi", () => {
  it("kabuk listesi okunabilir ve dosyaların hepsi mevcut", () => {
    const files = shellFiles();
    expect(files.length).toBeGreaterThan(20);
    const missing = files.filter((f) => !existsSync(resolve(ROOT, "www", f)));
    expect(missing).toEqual([]);
  });

  it("kabuktaki HTML'lerin referansladığı stil sayfaları da önbellekte", () => {
    const files = shellFiles();
    const cached = new Set(files);
    const missing: string[] = [];
    for (const page of files.filter((file) => file.endsWith(".html"))) {
      const html = readFileSync(resolve(ROOT, "www", page), "utf8");
      for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
        if (!/\brel\s*=\s*["']stylesheet["']/i.test(tag[0])) continue;
        const href = tag[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
        if (!href || /^(?:https?:)?\/\//i.test(href) || href.startsWith("data:")) continue;
        const clean = decodeURIComponent(href.split(/[?#]/)[0]).replace(/^\.?\//, "");
        if (!cached.has(clean)) missing.push(`${page} -> ${clean}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it(`önbellek kabuğu ${SHELL_BUDGET_KB} KB'ı aşmaz`, () => {
    const bytes = shellFiles().reduce((n, f) => n + statSync(resolve(ROOT, "www", f)).size, 0);
    expect(Math.round(bytes / 1024)).toBeLessThanOrEqual(SHELL_BUDGET_KB);
  });
});
