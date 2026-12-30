import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { getSiteLanguages } from "../../../scripts/site-content.mjs";
// @ts-expect-error -- .mjs tool file without type declarations
import { extractKeys, uiFor } from "../../../scripts/site-ui.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PUB = join(ROOT, "www", "public");
const languages = getSiteLanguages();
const clientKeys = extractKeys().client;
const pageNames = [
  "index.html",
  "about.html",
  "privacy.html",
  "terms.html",
  "refund.html",
  "code-signing.html",
  "contribute.html",
] as const;

function expectedFor(lang: string) {
  const dictionary = uiFor(lang);
  const selected: Record<string, string> = {};
  for (const key of clientKeys) if (dictionary[key]) selected[key] = dictionary[key];
  const json = JSON.stringify(selected).replace(/</g, "\\u003c");
  return {
    name: `site-ui-${lang}.js`,
    selected,
    body: `window.nxUi=${json};window.nxU=function(k){var d=window.nxUi;return (d&&d[k])||k};`,
  };
}

type ExpectedUi = ReturnType<typeof expectedFor>;
const expected = new Map<string, ExpectedUi>(
  languages.map((lang: string) => [lang, expectedFor(lang)]),
);
const forLang = (lang: string): ExpectedUi => {
  const item = expected.get(lang);
  if (!item) throw new Error(`Missing expected nxUi dictionary for ${lang}`);
  return item;
};
const readPub = (path: string) => readFileSync(join(PUB, path), "utf8");
const pagePath = (lang: string, page: string) => (lang === "en" ? page : `${lang}/${page}`);

function htmlFilesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

function scriptTags(html: string) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi)].map((match) => ({
    attrs: match[1],
    body: match[2],
    src: match[1].match(/\bsrc="([^"]+)"/i)?.[1] || "",
    index: match.index ?? 0,
  }));
}

describe("generated marketing site localized nxUi CSP", () => {
  it("mirrors every language body from source dictionaries into exactly 68 assets", () => {
    expect(languages).toHaveLength(68);
    const expectedNames = languages.map((lang: string) => forLang(lang).name).sort();
    const actualNames = readdirSync(join(PUB, "assets"))
      .filter((name) => /^site-ui-.*\.js$/.test(name))
      .sort();
    expect(actualNames).toEqual(expectedNames);

    const actualBodies = new Set<string>();
    const expectedBodies = new Set<string>();
    const offenders: string[] = [];
    for (const lang of languages) {
      const item = forLang(lang);
      const actual = readPub(join("assets", item.name));
      actualBodies.add(actual);
      expectedBodies.add(item.body);
      if (actual !== item.body)
        offenders.push(`${lang}: localized body differs from source dictionary`);
    }
    expect(actualBodies.size).toBe(67);
    expect(expectedBodies.size).toBe(67);
    expect(offenders).toEqual([]);
  });

  it("resolves seven current-hash references per language at the original execution position", () => {
    const files = htmlFilesUnder(PUB);
    expect(files).toHaveLength(682);
    const references = new Map(languages.map((lang: string) => [lang, 0]));
    const offenders: string[] = [];
    let total = 0;

    for (const path of files) {
      const file = path.slice(PUB.length + 1).replaceAll("\\", "/");
      const html = readFileSync(path, "utf8");
      const localized = scriptTags(html).filter((tag) => tag.src.startsWith("/assets/site-ui-"));
      if (!localized.length) continue;
      const owner = languages.find((lang: string) =>
        pageNames.some((page) => pagePath(lang, page) === file),
      );
      if (!owner) {
        offenders.push(`${file}: unexpected localized script`);
        continue;
      }
      const item = forLang(owner);
      const assetBody = readPub(join("assets", item.name));
      const expectedHash = createHash("sha256").update(assetBody).digest("hex").slice(0, 10);
      if (localized.length !== 1) offenders.push(`${file}: expected one localized script`);
      for (const tag of localized) {
        total++;
        references.set(owner, (references.get(owner) || 0) + 1);
        const url = new URL(tag.src, "https://nexus.local");
        if (url.pathname !== `/assets/${item.name}`)
          offenders.push(`${file}: wrong language asset ${tag.src}`);
        if (url.searchParams.get("v") !== expectedHash)
          offenders.push(`${file}: stale localized hash`);
        if (tag.body) offenders.push(`${file}: localized external script has an inline body`);
        const bodyIndex = html.indexOf("<body>");
        const skipIndex = html.indexOf('<a class="skip"');
        const siteJsIndex = html.indexOf("/assets/site.js?");
        if (!(
          bodyIndex >= 0 &&
          bodyIndex < tag.index &&
          tag.index < skipIndex &&
          skipIndex < siteJsIndex
        )) {
          offenders.push(`${file}: localized execution order changed`);
        }
      }
    }

    expect(total).toBe(476);
    for (const lang of languages) {
      const count = references.get(lang) || 0;
      if (count !== 7) offenders.push(`${lang}: ${count} references != 7`);
    }
    expect(offenders).toEqual([]);
  });

  it("preserves every localized dictionary and nxU fallback in a real JS VM", () => {
    const offenders: string[] = [];
    for (const lang of languages) {
      const item = forLang(lang);
      const context: Record<string, any> = { window: {} };
      runInNewContext(readPub(join("assets", item.name)), context);
      if (JSON.stringify(context.window.nxUi) !== JSON.stringify(item.selected)) {
        offenders.push(`${lang}: nxUi dictionary changed`);
      }
      for (const [key, value] of Object.entries(item.selected)) {
        if (context.window.nxU(key) !== value) offenders.push(`${lang}: nxU(${key}) changed`);
      }
      if (context.window.nxU("__nx_missing__") !== "__nx_missing__") {
        offenders.push(`${lang}: nxU unknown-key fallback changed`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("keeps the later site.js fallback from replacing an initialized nxU", () => {
    const siteJs = readPub(join("assets", "site.js"));
    const fallback = siteJs
      .split(/\r?\n/)
      .find((line) => line.includes("window.nxU=window.nxU||function"));
    if (!fallback) throw new Error("site.js nxU fallback missing");

    const item = forLang("af");
    const context: Record<string, any> = { window: {} };
    runInNewContext(readPub(join("assets", item.name)), context);
    const localizedNxU = context.window.nxU;
    runInNewContext(fallback, context);
    expect(context.window.nxU).toBe(localizedNxU);

    const fresh: Record<string, any> = { window: { nxUi: { Known: "Değer" } } };
    runInNewContext(fallback, fresh);
    expect(fresh.window.nxU("Known")).toBe("Değer");
    expect(fresh.window.nxU("Unknown")).toBe("Unknown");
  });
});
