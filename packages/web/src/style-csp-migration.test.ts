import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const APP = join(ROOT, "src", "app");
const WWW = join(ROOT, "www");
const htmlFiles = readdirSync(APP)
  .filter((file) => file.endsWith(".html"))
  .sort();
const jsFiles = readdirSync(APP)
  .filter((file) => file.endsWith(".js"))
  .sort();
const readApp = (file: string) => readFileSync(join(APP, file), "utf8");

describe("style CSP migration guards", () => {
  it("uygulama HTML kaynaklarında style elemanı veya style özniteliği bırakmaz", () => {
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const html = readApp(file);
      if (/<style\b/i.test(html) || /<[a-z][^>]*\sstyle\s*=\s*["']/i.test(html))
        offenders.push(file);
    }
    expect(offenders).toEqual([]);
  });

  it("JavaScript markup şablonlarında parse edilen stil bırakmaz", () => {
    const offenders: string[] = [];
    for (const file of jsFiles) {
      const source = readApp(file);
      if (
        /<style\b/i.test(source) ||
        /style\s*=\s*(?:\\)*["']/i.test(source) ||
        /createElement\(\s*["'`]style["'`]\s*\)/i.test(source)
      ) {
        offenders.push(file);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("sayfa ve runtime stylesheet bağlantılarının kaynağı ve www aynası birebir aynı", () => {
    const missing: string[] = [];
    const stale: string[] = [];
    for (const file of htmlFiles) {
      const html = readApp(file);
      for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
        if (!/\brel\s*=\s*["']stylesheet["']/i.test(tag[0])) continue;
        const href = tag[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
        if (!href || !/^css\/(?:pages|runtime)\//.test(href)) continue;
        const source = join(ROOT, ...href.split("/"));
        const mirror = join(WWW, ...href.split("/"));
        if (!existsSync(source) || !existsSync(mirror)) missing.push(`${file} -> ${href}`);
        else if (readFileSync(source, "utf8") !== readFileSync(mirror, "utf8"))
          stale.push(`${file} -> ${href}`);
      }
    }
    expect(missing).toEqual([]);
    expect(stale).toEqual([]);
  });

  it("theme ile dinamik yüklenen modüllerin stilleri gerekli sayfalarda hazır", () => {
    const auth = new Set([
      "nexus-login.html",
      "nexus-register.html",
      "nexus-forgot-password.html",
      "nexus-onboarding.html",
    ]);
    const offenders: string[] = [];
    for (const file of htmlFiles.filter((name) => name.startsWith("nexus-"))) {
      const html = readApp(file);
      for (const id of ["nx-feedback-style", "nx-dialog-style"]) {
        if (!html.includes(`id="${id}"`)) offenders.push(`${file} -> ${id}`);
      }
      const undo = html.includes('id="nx-undo-style"');
      if (!auth.has(file) && !undo) offenders.push(`${file} -> nx-undo-style`);
      if (auth.has(file) && undo) offenders.push(`${file} -> beklenmeyen nx-undo-style`);
    }
    expect(offenders).toEqual([]);
  });

  it("src ve www HTML style-src politikaları satır içi stil izni içermez", () => {
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const surfaces = [
        ["src/app", readApp(file)],
        ["www", readFileSync(join(WWW, file), "utf8")],
      ] as const;
      for (const [surface, html] of surfaces) {
        const directives = [...html.matchAll(/style-src\s+([^;"]*)/gi)];
        if (directives.length === 0) offenders.push(`${surface}/${file} -> style-src yok`);
        for (const directive of directives) {
          if (directive[1].includes("'unsafe-inline'"))
            offenders.push(`${surface}/${file} -> style-src unsafe-inline`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("bir sayfada aynı runtime stylesheet ID'si yinelenmez", () => {
    const offenders: string[] = [];
    for (const file of htmlFiles) {
      const html = readApp(file);
      const ids = [...html.matchAll(/<link\b[^>]*\bid="([^"]+)"[^>]*\bhref="css\/runtime\//g)].map(
        (match) => match[1],
      );
      if (new Set(ids).size !== ids.length) offenders.push(file);
    }
    expect(offenders).toEqual([]);
  });
});
