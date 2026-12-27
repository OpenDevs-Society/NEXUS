import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PUB = join(ROOT, "www", "public");
const cssSources = {
  "site.css": "site-styles.css",
  "site-404.css": "site-404.css",
  "site-login.css": "site-login.css",
  "site-app-auth.css": "site-app-auth.css",
};

function htmlFilesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFilesUnder(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

const htmlFiles = htmlFilesUnder(PUB).sort();
const readPub = (path: string) => readFileSync(join(PUB, path), "utf8");

describe("generated marketing site style CSP", () => {
  it("keeps every generated HTML file free of inline styles and the header strict", () => {
    expect(htmlFiles).toHaveLength(682);
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const html = readFileSync(path, "utf8");
      const file = path.slice(PUB.length + 1).replaceAll("\\", "/");
      if (/<style\b/i.test(html)) offenders.push(`${file}: <style> block`);
      if (/\sstyle\s*=/i.test(html)) offenders.push(`${file}: style attribute`);
    }
    expect(offenders).toEqual([]);

    const headers = readPub("_headers");
    const csp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] || "";
    expect(csp).toContain("style-src 'self'");
    expect(csp).not.toMatch(/style-src[^;]*'unsafe-inline'/i);
  });

  it("keeps inline style templates out of the generator", () => {
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toMatch(/<style\b/i);
    expect(source).not.toMatch(/\sstyle\s*=/i);
  });

  it("mirrors all CSS sources and resolves every stylesheet with a current content hash", () => {
    for (const [asset, source] of Object.entries(cssSources)) {
      expect(readPub(join("assets", asset)), asset).toBe(
        readFileSync(join(ROOT, "scripts", source), "utf8"),
      );
    }

    let hashedCssLinks = 0;
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const html = readFileSync(path, "utf8");
      const file = path.slice(PUB.length + 1).replaceAll("\\", "/");
      for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
        const tag = match[0];
        if (!/\brel="stylesheet"/i.test(tag)) continue;
        const href = tag.match(/\bhref="([^"]+)"/i)?.[1] || "";
        if (!href.startsWith("/")) {
          offenders.push(`${file}: non-local stylesheet ${href}`);
          continue;
        }
        const pathname = href.split("?")[0];
        const assetPath = join(PUB, ...pathname.split("/").filter(Boolean));
        if (!existsSync(assetPath)) {
          offenders.push(`${file}: missing stylesheet ${href}`);
          continue;
        }
        if (pathname.startsWith("/assets/") && pathname.endsWith(".css")) {
          hashedCssLinks++;
          const expected = createHash("sha256")
            .update(readFileSync(assetPath))
            .digest("hex")
            .slice(0, 10);
          const actual = new URL(href, "https://nexus.local").searchParams.get("v");
          if (actual !== expected) offenders.push(`${file}: stale CSS hash ${href} != ${expected}`);
        }
      }
    }
    expect(hashedCssLinks).toBe(613);
    expect(offenders).toEqual([]);
  });

  it("preserves avatar action visibility when initial hiding moves from style to class", () => {
    const runtime = readPub(join("assets", "site.js"));
    const start = runtime.indexOf("function nxSiteAvatarActions(){");
    const end = runtime.indexOf("\n}\n\n// --- Hesap", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
    const source = runtime.slice(start, end + 2);

    function run(current: string, google: string) {
      const values = new Map([
        ["nexusUserAvatar", current],
        ["nexusUserGoogleAvatar", google],
      ]);
      const makeElement = () => {
        const classes = new Set(["nx-site-hidden"]);
        return {
          style: { display: "" },
          classes,
          classList: {
            toggle: (name: string, force: boolean) => {
              if (force) classes.add(name);
              else classes.delete(name);
            },
          },
        };
      };
      const elements = { nxAvatarRevertGoogle: makeElement(), nxAvatarRemove: makeElement() };
      const context: Record<string, any> = {
        document: { getElementById: (id: keyof typeof elements) => elements[id] || null },
        localStorage: { getItem: (key: string) => values.get(key) ?? null },
      };
      runInNewContext(source, context);
      context.nxSiteAvatarActions();
      return elements;
    }

    const hidden = run("", "");
    expect(hidden.nxAvatarRevertGoogle.style.display).toBe("none");
    expect(hidden.nxAvatarRevertGoogle.classes.has("nx-site-hidden")).toBe(true);
    expect(hidden.nxAvatarRemove.style.display).toBe("none");
    expect(hidden.nxAvatarRemove.classes.has("nx-site-hidden")).toBe(true);

    const customData = run("data:image/png;base64,AA==", "https://example.com/google.png");
    expect(customData.nxAvatarRevertGoogle.style.display).toBe("");
    expect(customData.nxAvatarRevertGoogle.classes.has("nx-site-hidden")).toBe(false);
    expect(customData.nxAvatarRemove.style.display).toBe("");
    expect(customData.nxAvatarRemove.classes.has("nx-site-hidden")).toBe(false);

    const customRemote = run("https://example.com/custom.png", "https://example.com/google.png");
    expect(customRemote.nxAvatarRevertGoogle.classes.has("nx-site-hidden")).toBe(false);
    expect(customRemote.nxAvatarRemove.style.display).toBe("none");
    expect(customRemote.nxAvatarRemove.classes.has("nx-site-hidden")).toBe(true);

    const same = run("https://example.com/same.png", "https://example.com/same.png");
    expect(same.nxAvatarRevertGoogle.style.display).toBe("none");
    expect(same.nxAvatarRevertGoogle.classes.has("nx-site-hidden")).toBe(true);
  });
});
