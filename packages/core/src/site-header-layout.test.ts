import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getSiteLanguages } from "../../../scripts/site-content.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PUB = join(ROOT, "www", "public");
const EXPECTED_LANGUAGES = [
  "bn",
  "ca",
  "da",
  "el",
  "es",
  "eu",
  "fil",
  "fr",
  "ga",
  "gl",
  "hy",
  "is",
  "ka",
  "kn",
  "ml",
  "mn",
  "my",
  "nb",
  "nl",
  "pt-BR",
  "ro",
  "si",
  "sk",
  "sq",
  "ta",
  "te",
  "uk",
  "zu",
] as const;
const PAGE_NAMES = [
  "index.html",
  "about.html",
  "privacy.html",
  "terms.html",
  "refund.html",
  "code-signing.html",
  "contribute.html",
] as const;

const readPub = (path: string) => readFileSync(join(PUB, path), "utf8");
const pagePath = (lang: string, page: string) => (lang === "en" ? page : `${lang}/${page}`);

function htmlFilesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

describe("localized marketing site header layout", () => {
  it("scopes compact rules to the measured languages and mirrors the generated CSS", () => {
    const source = readFileSync(join(ROOT, "scripts", "site-styles.css"), "utf8");
    const compact = source.match(
      /@media \(min-width: 960px\) and \(max-width: 1699px\) \{([\s\S]*?)\n\}/,
    );
    if (!compact) throw new Error("Compact header media rule missing");
    const languages = [
      ...new Set([...compact[1].matchAll(/:lang\(([^)]+)\) \.nav(?!-)/g)].map((match) => match[1])),
    ].sort();
    expect(languages).toEqual(EXPECTED_LANGUAGES);
    for (const lang of EXPECTED_LANGUAGES) {
      expect(compact[1]).toContain(`:lang(${lang}) .nav-mobile`);
      expect(compact[1]).toContain(`:lang(${lang}) .nav-controls`);
      expect(source).toContain(`:lang(${lang}) .hd .wrap`);
    }
    expect(source).toContain("@media (min-width: 1700px)");
    expect(readPub(join("assets", "site.css"))).toBe(source);
  });

  it("keeps exactly one current site.css hash in each of the 476 regular pages", () => {
    const languages = getSiteLanguages();
    const expectedPaths = new Set(
      languages.flatMap((lang: string) => PAGE_NAMES.map((page) => pagePath(lang, page))),
    );
    expect(expectedPaths.size).toBe(476);
    const asset = readFileSync(join(PUB, "assets", "site.css"));
    const expectedHash = createHash("sha256").update(asset).digest("hex").slice(0, 10);
    const references = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;

    for (const path of htmlFilesUnder(PUB)) {
      const file = path.slice(PUB.length + 1).replaceAll("\\", "/");
      const html = readFileSync(path, "utf8");
      for (const match of html.matchAll(/href="(\/assets\/site\.css\?v=([^"]+))"/g)) {
        total++;
        references.set(file, (references.get(file) || 0) + 1);
        if (!expectedPaths.has(file)) offenders.push(`${file}: unexpected site.css reference`);
        if (match[2] !== expectedHash)
          offenders.push(`${file}: stale site.css hash ${match[2]} != ${expectedHash}`);
      }
    }
    for (const file of expectedPaths) {
      if (references.get(file) !== 1)
        offenders.push(`${file}: ${references.get(file) || 0} site.css references != 1`);
    }
    expect(total).toBe(476);
    expect(offenders).toEqual([]);
  });
});
