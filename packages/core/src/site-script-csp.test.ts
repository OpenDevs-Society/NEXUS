import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { getContent, getSiteLanguages } from "../../../scripts/site-content.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PUB = join(ROOT, "www", "public");
const staticScripts = ["site-head.js", "site-redirect.js", "site-app-auth.js"] as const;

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
  }));
}

const htmlFiles = htmlFilesUnder(PUB).sort();
const readPub = (path: string) => readFileSync(join(PUB, path), "utf8");
const fileName = (path: string) => path.slice(PUB.length + 1).replaceAll("\\", "/");

describe("generated marketing site static script CSP", () => {
  it("externalizes 1,089 static scripts and isolates non-executable JSON-LD data blocks", () => {
    expect(htmlFiles).toHaveLength(682);
    let inline = 0;
    let external = 0;
    let nxUi = 0;
    let jsonLd = 0;
    let handlers = 0;
    const offenders: string[] = [];

    for (const path of htmlFiles) {
      const html = readFileSync(path, "utf8");
      const file = fileName(path);
      for (const tag of scriptTags(html)) {
        if (tag.src) {
          external++;
          continue;
        }
        inline++;
        if (/\btype="application\/ld\+json"/i.test(tag.attrs)) jsonLd++;
        else if (tag.body.includes("window.nxUi=")) nxUi++;
        else offenders.push(`${file}: unexpected inline script`);
      }
      handlers += [...html.matchAll(/\s(on[a-zA-Z]+)\s*=\s*["']/g)].length;
    }

    expect(inline).toBe(476);
    expect(external).toBe(2517);
    expect(nxUi).toBe(0);
    expect(jsonLd).toBe(476);
    expect(handlers).toBe(0);
    expect(offenders).toEqual([]);
  });

  it("keeps the generated script policy strict and executable inline debt at zero", () => {
    const headers = readPub("_headers");
    const csp = headers.match(/Content-Security-Policy:\s*([^\n]+)/i)?.[1] || "";
    const scriptDirective = csp.match(/script-src\s+([^;]+)/i)?.[1].trim() || "";
    expect(scriptDirective).toBe("'self'");
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/i);

    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).toMatch(/^\s*"script-src 'self'",$/m);
    expect(source).not.toMatch(/script-src[^;\n]*'unsafe-inline'/i);

    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readFileSync(path, "utf8");
      const handlers = [...html.matchAll(/\s(on[a-zA-Z]+)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/g)];
      if (handlers.length) offenders.push(`${file}: ${handlers.length} inline handler`);
      if (/javascript:/i.test(html)) offenders.push(`${file}: javascript: URL`);
      if (/\ssrcdoc\s*=/i.test(html)) offenders.push(`${file}: srcdoc attribute`);
      if (
        /<meta\b[^>]*http-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy'|Content-Security-Policy(?=[\s>]))/i.test(
          html,
        )
      ) {
        offenders.push(`${file}: meta CSP`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("keeps all 476 inline JSON-LD data blocks valid and on the regular pages", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPaths = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    expect(expectedPaths.size).toBe(476);

    const references = new Map<string, number>();
    const bodies = new Set<string>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const tag of scriptTags(html)) {
        if (!/\btype="application\/ld\+json"/i.test(tag.attrs)) {
          if (!tag.src) offenders.push(`${file}: unexpected executable inline script`);
          continue;
        }
        total++;
        references.set(file, (references.get(file) || 0) + 1);
        bodies.add(tag.body);
        if (tag.src) offenders.push(`${file}: JSON-LD data block must not use external src`);
        if (tag.body.includes("<")) offenders.push(`${file}: unescaped < in JSON-LD body`);
        try {
          const parsed = JSON.parse(tag.body);
          if (parsed["@context"] !== "https://schema.org")
            offenders.push(`${file}: wrong JSON-LD @context`);
          if (
            parsed["@type"] !== "WebPage" &&
            (!Array.isArray(parsed["@graph"]) || parsed["@graph"].length === 0)
          ) {
            offenders.push(`${file}: JSON-LD has neither a WebPage nor a non-empty @graph`);
          }
        } catch (error) {
          offenders.push(`${file}: invalid JSON-LD: ${error}`);
        }
      }
    }
    for (const path of htmlFiles) {
      const file = fileName(path);
      const expected = expectedPaths.has(file) ? 1 : 0;
      if ((references.get(file) || 0) !== expected)
        offenders.push(`${file}: JSON-LD count ${references.get(file) || 0} != ${expected}`);
    }

    expect(total).toBe(476);
    expect(bodies.size).toBe(476);
    expect(offenders).toEqual([]);
  });

  it("keeps active JSON-LD generation escaped and inline as required for data blocks", () => {
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).toContain('<script type="application/ld+json">${JSON.stringify(opts.schema)');
    expect(source).toContain(".replace(/</g, '\\\\u003c')");
    expect(source).not.toMatch(/<script type="application\/ld\+json"[^>]*\bsrc\s*=/i);
  });

  it("mirrors all three script sources and gives every new reference a current content hash", () => {
    for (const name of staticScripts) {
      expect(readPub(join("assets", name)), name).toBe(
        readFileSync(join(ROOT, "scripts", name), "utf8"),
      );
    }

    const expectedRefs = {
      "site-head.js": 476,
      "site-redirect.js": 136,
      "site-app-auth.js": 1,
    };
    const actualRefs = Object.fromEntries(staticScripts.map((name) => [name, 0]));
    const offenders: string[] = [];

    for (const path of htmlFiles) {
      const html = readFileSync(path, "utf8");
      const file = fileName(path);
      for (const tag of scriptTags(html)) {
        const name = staticScripts.find((candidate) => tag.src.startsWith(`/assets/${candidate}?`));
        if (!name) continue;
        actualRefs[name]++;
        const assetPath = join(PUB, "assets", name);
        if (!existsSync(assetPath)) {
          offenders.push(`${file}: missing ${name}`);
          continue;
        }
        const expected = createHash("sha256")
          .update(readFileSync(assetPath))
          .digest("hex")
          .slice(0, 10);
        const url = new URL(tag.src, "https://nexus.local");
        if (url.searchParams.get("v") !== expected) {
          offenders.push(`${file}: stale ${name} hash ${tag.src} != ${expected}`);
        }
        if (tag.body) offenders.push(`${file}: external ${name} has an inline body`);
        if (name === "site-redirect.js") {
          const target = tag.attrs.match(/\bdata-nx-target="([^"]+)"/)?.[1] || "";
          const delay = tag.attrs.match(/\bdata-nx-delay="([^"]+)"/)?.[1] || "";
          if (!target) offenders.push(`${file}: redirect target missing`);
          const expectedDelay = file.endsWith("light.html")
            ? "0"
            : file.endsWith("login.html")
              ? "700"
              : "";
          if (delay !== expectedDelay) {
            offenders.push(`${file}: redirect delay ${delay} != ${expectedDelay}`);
          }
        }
      }
    }

    expect(actualRefs).toEqual(expectedRefs);
    expect(offenders).toEqual([]);
  });

  it("removes inline language clicks while preserving every language link", () => {
    let links = 0;
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const match of html.matchAll(/<a\b[^>]*class="lang-btn"[^>]*>/gi)) {
        links++;
        const tag = match[0];
        if (!/\bhref="[^"]+"/.test(tag)) offenders.push(`${file}: language link has no href`);
        if (!/\blang="[^"]+"/.test(tag)) offenders.push(`${file}: language link has no lang`);
        if (/\sonclick\s*=/i.test(tag)) offenders.push(`${file}: inline language click remains`);
      }
      if (html.includes('onclick="nxSetLang'))
        offenders.push(`${file}: nxSetLang inline handler remains`);
    }
    expect(links).toBe(31892);
    expect(offenders).toEqual([]);
  });

  it("removes inline FAQ clicks while preserving every FAQ button", () => {
    const counts = new Map<string, number>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const match of html.matchAll(/<button\b[^>]*class="faq-q"[^>]*>/gi)) {
        counts.set(file, (counts.get(file) || 0) + 1);
        const tag = match[0];
        if (!/\baria-expanded="false"/.test(tag))
          offenders.push(`${file}: FAQ button lost its initial aria-expanded state`);
        if (/\sonclick\s*=/i.test(tag)) offenders.push(`${file}: inline FAQ click remains`);
      }
      if (html.includes('onclick="nxToggleFaq')) offenders.push(`${file}: nxToggleFaq remains`);
    }
    expect(counts.size).toBe(68);
    for (const count of counts.values()) expect(count).toBe(12);
    expect([...counts.values()].reduce((total, count) => total + count, 0)).toBe(816);
    expect(offenders).toEqual([]);
  });

  it("maps every shared close control to an allowlisted action and preserves native links", () => {
    const expected: Record<string, { total: number; self: number }> = {
      contact: { total: 1428, self: 476 },
      auth: { total: 1904, self: 476 },
      checkout: { total: 952, self: 476 },
      dialog: { total: 952, self: 476 },
    };
    const actions = new Map<string, { total: number; self: number }>();
    const pages = new Map<string, { total: number; self: number }>();
    const offenders: string[] = [];
    let total = 0;
    let self = 0;
    let profileLinks = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      const page = { total: 0, self: 0 };
      for (const match of html.matchAll(/\bdata-nx-close="([^"]+)"(\s+data-nx-close-self)?/g)) {
        const action = match[1];
        const isSelf = !!match[2];
        total++;
        page.total++;
        if (isSelf) {
          self++;
          page.self++;
        }
        const current = actions.get(action) || { total: 0, self: 0 };
        current.total++;
        if (isSelf) current.self++;
        actions.set(action, current);
        if (!expected[action]) offenders.push(`${file}: unknown close action ${action}`);
      }
      if (page.total) pages.set(file, page);
      const oldHandlers = [
        ...html.matchAll(
          /\sonclick="(?:if\(event\.target===this\))?nxClose(?:ContactModal|AuthModal|Checkout|Dialog)\(\)"/g,
        ),
      ];
      if (oldHandlers.length)
        offenders.push(`${file}: ${oldHandlers.length} old close handlers remain`);
      const profile = html.match(/<a\b[^>]*id="nxProfileUpgrade"[^>]*>/)?.[0];
      if (profile) {
        profileLinks++;
        if (
          !/\bhref="[^"]+"/.test(profile) ||
          !/\bdata-nx-close="auth"/.test(profile) ||
          /\sonclick\s*=/.test(profile)
        ) {
          offenders.push(`${file}: profile upgrade lost native href or close mapping`);
        }
      }
    }
    expect(total).toBe(5236);
    expect(self).toBe(1904);
    expect(pages.size).toBe(476);
    for (const page of pages.values()) {
      expect(page.total).toBe(11);
      expect(page.self).toBe(4);
    }
    for (const [action, counts] of Object.entries(expected)) {
      expect(actions.get(action)).toEqual(counts);
    }
    expect(profileLinks).toBe(476);
    expect(offenders).toEqual([]);
  });

  it("removes javascript: footer URLs while preserving contact categories and fallbacks", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const categories = new Map<string, number>();
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (/javascript:/i.test(html)) offenders.push(`${file}: javascript: URL remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(/<a\b[^>]*data-nx-contact-category="([^"]*)"[^>]*>/gi)) {
        total++;
        pageTotal++;
        const category = match[1];
        const tag = match[0];
        categories.set(category, (categories.get(category) || 0) + 1);
        if (!/\bhref="#nxContactModal"/.test(tag))
          offenders.push(`${file}: contact fallback href changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: contact link still has an inline handler`);
        if (category !== "Technical Support" && category !== "Teknik Destek")
          offenders.push(`${file}: unknown contact category ${category}`);
      }
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(categories.get("Technical Support")).toBe(469);
    expect(categories.get("Teknik Destek")).toBe(7);
    expect(categories.size).toBe(2);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).toContain("if (/^javascript:/i.test(link)) throw new Error");
    expect(source).toContain("if(!a || e.defaultPrevented) return;");
  });

  it("removes inline auth open handlers while preserving every auth button", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxOpenAuthModal()'))
        offenders.push(`${file}: inline auth open handler remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(/<button\b[^>]*id="nxNavAuthBtn"[^>]*>/gi)) {
        total++;
        pageTotal++;
        const tag = match[0];
        if (!/\bdata-nx-action="open-auth"/.test(tag))
          offenders.push(`${file}: auth open action mapping missing`);
        if (!/\baria-label="[^"]+"/.test(tag))
          offenders.push(`${file}: auth accessible label changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: auth button still has an inline handler`);
      }
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxOpenAuthModal');
    expect(source).toContain('data-nx-action="open-auth"');
  });

  it("removes inline password toggles while preserving every password button", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxTogglePwVisible()'))
        offenders.push(`${file}: inline password toggle handler remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(/<button\b[^>]*class="nx-pw-toggle"[^>]*>/gi)) {
        total++;
        pageTotal++;
        const tag = match[0];
        if (!/\bdata-nx-action="toggle-password"/.test(tag))
          offenders.push(`${file}: password toggle action mapping missing`);
        if (!/\baria-label="[^"]+"/.test(tag))
          offenders.push(`${file}: password toggle accessible label changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: password button still has an inline handler`);
      }
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxTogglePwVisible');
    expect(source).toContain('data-nx-action="toggle-password"');
  });

  it("removes inline auth mode toggles while preserving every mode button", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxToggleAuthMode()'))
        offenders.push(`${file}: inline auth mode handler remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(/<button\b[^>]*class="nx-auth-link"[^>]*>/gi)) {
        total++;
        pageTotal++;
        const tag = match[0];
        if (!/\bdata-nx-action="toggle-auth-mode"/.test(tag))
          offenders.push(`${file}: auth mode action mapping missing`);
        if (!/\btype="button"/.test(tag))
          offenders.push(`${file}: auth mode native button type changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: auth mode button still has an inline handler`);
      }
      if (pageTotal && !/<span id="nxAuthSwitchPrompt">[^<]+<\/span>/.test(html))
        offenders.push(`${file}: auth mode accessible prompt changed`);
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxToggleAuthMode');
    expect(source).toContain('data-nx-action="toggle-auth-mode"');
  });

  it("removes inline forgot password handlers while preserving every prompt button", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxForgotPassword()'))
        offenders.push(`${file}: inline forgot password handler remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(
        /<button\b[^>]*class="nx-auth-link muted"[^>]*data-nx-action="forgot-password"[^>]*>\s*<span>([^<]+)<\/span>\s*<\/button>/gi,
      )) {
        total++;
        pageTotal++;
        const tag = match[0];
        if (!match[1].trim()) offenders.push(`${file}: forgot password accessible prompt is empty`);
        if (!/\btype="button"/.test(tag))
          offenders.push(`${file}: forgot password native button type changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: forgot password button still has an inline handler`);
      }
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxForgotPassword');
    expect(source).toContain('data-nx-action="forgot-password"');
  });

  it("removes inline billing handlers while preserving manage and cancel buttons", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, { manage: number; cancel: number }>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (
        html.includes('onclick="nxOpenBilling()') ||
        html.includes("onclick=\"nxLoadBilling('cancel')\"")
      )
        offenders.push(`${file}: inline billing handler remains`);
      const manage = [
        ...html.matchAll(
          /<button\b[^>]*class="nx-account-item"[^>]*data-nx-action="open-billing"[^>]*>/gi,
        ),
      ];
      const cancel = [
        ...html.matchAll(
          /<button\b[^>]*id="nxBillingCancel"[^>]*data-nx-action="cancel-billing"[^>]*>/gi,
        ),
      ];
      if (manage.length || cancel.length)
        pages.set(file, { manage: manage.length, cancel: cancel.length });
      for (const tag of [...manage, ...cancel].map((match) => match[0])) {
        if (!/\btype="button"/.test(tag))
          offenders.push(`${file}: billing native button type changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: billing button still has an inline handler`);
      }
      for (const match of cancel) {
        if (!/\bclass="[^"]*nx-site-hidden[^"]*"/.test(match[0]))
          offenders.push(`${file}: billing cancel initial hidden class changed`);
      }
    }
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toEqual({ manage: 1, cancel: 1 });
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxOpenBilling');
    expect(source).not.toContain("onclick=\"nxLoadBilling('cancel')\"");
    expect(source).toContain('data-nx-action="open-billing"');
    expect(source).toContain('data-nx-action="cancel-billing"');
  });

  it("removes inline pricing handlers while preserving billing and checkout controls", () => {
    const expectedPages = new Set(
      getSiteLanguages().map((lang: string) =>
        lang === "en" ? "index.html" : `${lang}/index.html`,
      ),
    );
    const pages = new Map<string, { monthly: number; yearly: number; checkout: number }>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (
        html.includes("onclick=\"nxSetBilling('monthly')\"") ||
        html.includes("onclick=\"nxSetBilling('yearly')\"") ||
        html.includes('onclick="return nxOpenCheckout(event)"')
      )
        offenders.push(`${file}: inline pricing handler remains`);
      const monthly = [
        ...html.matchAll(
          /<button\b[^>]*id="billingMonthly"[^>]*data-nx-action="billing-monthly"[^>]*>/gi,
        ),
      ];
      const yearly = [
        ...html.matchAll(
          /<button\b[^>]*id="billingYearly"[^>]*data-nx-action="billing-yearly"[^>]*>/gi,
        ),
      ];
      const checkout = [
        ...html.matchAll(/<a\b[^>]*id="nexusPlusCta"[^>]*data-nx-action="open-checkout"[^>]*>/gi),
      ];
      if (monthly.length || yearly.length || checkout.length)
        pages.set(file, {
          monthly: monthly.length,
          yearly: yearly.length,
          checkout: checkout.length,
        });
      for (const tag of [...monthly, ...yearly, ...checkout].map((match) => match[0])) {
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: pricing control still has an inline handler`);
      }
      if (monthly.length && !/\bclass="billing-btn active"/.test(monthly[0][0]))
        offenders.push(`${file}: monthly initial active class changed`);
      for (const match of checkout) {
        const tag = match[0];
        for (const attribute of [
          "href",
          "data-plan",
          "data-monthly-plan",
          "data-yearly-plan",
          "data-monthly-url",
          "data-yearly-url",
          "data-monthly-label",
          "data-yearly-label",
        ]) {
          if (!new RegExp(`\\b${attribute}="[^"]+"`).test(tag))
            offenders.push(`${file}: checkout ${attribute} changed`);
        }
      }
    }
    expect(pages.size).toBe(68);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values())
      expect(count).toEqual({ monthly: 1, yearly: 1, checkout: 1 });
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain("onclick=\"nxSetBilling('monthly')\"");
    expect(source).not.toContain("onclick=\"nxSetBilling('yearly')\"");
    expect(source).not.toContain('onclick="return nxOpenCheckout(event)"');
    expect(source).toContain('data-nx-action="billing-monthly"');
    expect(source).toContain('data-nx-action="billing-yearly"');
    expect(source).toContain('data-nx-action="open-checkout"');
  });

  it("removes localized contact handlers while preserving every connector category", () => {
    const expectedPages = new Set(
      getSiteLanguages().map((lang: string) =>
        lang === "en" ? "index.html" : `${lang}/index.html`,
      ),
    );
    const decode = (value: string) =>
      value
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
    const pages = new Map<string, number>();
    const categories = new Set<string>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxOpenContactModal('))
        offenders.push(`${file}: inline contact handler remains`);
      const buttons = [
        ...html.matchAll(
          /<button\b[^>]*\bclass="int-more"[^>]*\bdata-nx-action="open-contact"[^>]*>/gi,
        ),
      ];
      if (buttons.length) pages.set(file, buttons.length);
      const topics = html.match(/<select\b[^>]*id="nxContactCategory"[^>]*>([\s\S]*?)<\/select>/i);
      const optionValues = [...(topics?.[1] ?? "").matchAll(/<option value="([^"]*)">/g)].map(
        (match) => decode(match[1]),
      );
      for (const match of buttons) {
        const tag = match[0];
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: contact control still has an inline handler`);
        const value = tag.match(/\bdata-nx-contact-value="([^"]+)"/);
        if (!value) {
          offenders.push(`${file}: contact category value missing`);
          continue;
        }
        const category = decode(value[1]);
        categories.add(category);
        if (optionValues[1] !== category)
          offenders.push(`${file}: contact category does not match connector option`);
      }
    }
    expect(pages.size).toBe(68);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(categories.size).toBe(66);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxOpenContactModal(');
    expect(source).toContain(
      "const contactCategory = isTr ? 'Cihaz & Bağlayıcı İsteği' : tx('Connector Request');",
    );
    expect(source).toContain('data-nx-action="open-contact"');
    expect(source).toContain('data-nx-contact-value="${esc(contactCategory)}"');
  });

  it("removes inline account actions while preserving every account control", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const actions = [
      { action: "google-login", oldHandler: "nxGoogleLogin()", className: "nx-google-btn" },
      {
        action: "edit-profile-name",
        oldHandler: "nxEditProfileName()",
        className: "nx-edit-name-btn",
      },
      {
        action: "send-password-reset",
        oldHandler: "nxSendPasswordReset()",
        className: "nx-account-item",
      },
      { action: "change-email", oldHandler: "nxChangeEmailPrompt()", className: "nx-account-item" },
      {
        action: "sign-out",
        oldHandler: "nxSignOut()",
        className: "nx-account-item nx-account-signout",
      },
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const expectedKeys = new Set(
      [...expectedPages].flatMap((file) => actions.map((item) => `${file}:${item.action}`)),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const item of actions) {
        if (html.includes(`onclick="${item.oldHandler}"`))
          offenders.push(`${file}: inline ${item.action} handler remains`);
        const tags = [
          ...html.matchAll(
            new RegExp(`<button\\b[^>]*\\bdata-nx-action="${item.action}"[^>]*>`, "gi"),
          ),
        ];
        if (tags.length) pages.set(`${file}:${item.action}`, tags.length);
        for (const match of tags) {
          const tag = match[0];
          if (/\son[a-zA-Z]+\s*=/i.test(tag))
            offenders.push(`${file}: ${item.action} still has an inline handler`);
          if (!/\btype="button"/.test(tag) || !tag.includes(`class="${item.className}"`))
            offenders.push(`${file}: ${item.action} native type/class changed`);
          if (
            item.action === "edit-profile-name" &&
            (!/\btitle="[^"]+"/.test(tag) || !/\baria-label="[^"]+"/.test(tag))
          )
            offenders.push(`${file}: edit-name accessible labels changed`);
        }
      }
    }
    expect(expectedKeys.size).toBe(2380);
    expect(pages.size).toBe(2380);
    expect([...pages.keys()].sort()).toEqual([...expectedKeys].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    for (const item of actions) {
      expect(source).not.toContain(`onclick="${item.oldHandler}"`);
      expect(source).toContain(`data-nx-action="${item.action}"`);
    }
  });

  it("removes inline avatar actions while preserving every avatar control", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const actions = [
      {
        action: "pick-avatar",
        oldHandler: "nxSitePickAvatar()",
        event: "onclick",
        attribute: "data-nx-action",
        tagName: "button",
        id: "",
        className: "nx-avatar-change",
      },
      {
        action: "revert-google-avatar",
        oldHandler: "nxSiteRevertGoogleAvatar()",
        event: "onclick",
        attribute: "data-nx-action",
        tagName: "button",
        id: "nxAvatarRevertGoogle",
        className: "nx-site-hidden",
      },
      {
        action: "remove-avatar",
        oldHandler: "nxSiteRemoveAvatar()",
        event: "onclick",
        attribute: "data-nx-action",
        tagName: "button",
        id: "nxAvatarRemove",
        className: "is-danger nx-site-hidden",
      },
      {
        action: "avatar-file",
        oldHandler: "nxSiteAvatarFile(this)",
        event: "onchange",
        attribute: "data-nx-change",
        tagName: "input",
        id: "nxAvatarFileInput",
        className: "nx-site-hidden",
      },
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const expectedKeys = new Set(
      [...expectedPages].flatMap((file) => actions.map((item) => `${file}:${item.action}`)),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const item of actions) {
        if (html.includes(`${item.event}="${item.oldHandler}"`))
          offenders.push(`${file}: inline ${item.action} handler remains`);
        const tags = [
          ...html.matchAll(
            new RegExp(`<${item.tagName}\\b[^>]*\\b${item.attribute}="${item.action}"[^>]*>`, "gi"),
          ),
        ];
        if (tags.length) pages.set(`${file}:${item.action}`, tags.length);
        for (const match of tags) {
          const tag = match[0];
          if (/\son[a-zA-Z]+\s*=/i.test(tag))
            offenders.push(`${file}: ${item.action} still has an inline handler`);
          if (item.tagName === "button") {
            if (!/\btype="button"/.test(tag) || !tag.includes(`class="${item.className}"`))
              offenders.push(`${file}: ${item.action} native type/class changed`);
            if (item.id && !tag.includes(`id="${item.id}"`))
              offenders.push(`${file}: ${item.action} id changed`);
            if (
              item.action === "pick-avatar" &&
              (!/\btitle="[^"]+"/.test(tag) || !/\baria-label="[^"]+"/.test(tag))
            )
              offenders.push(`${file}: pick-avatar accessible labels changed`);
          } else if (
            !/\btype="file"/.test(tag) ||
            !tag.includes(`id="${item.id}"`) ||
            !tag.includes(`class="${item.className}"`) ||
            !/\baccept="image\/\*"/.test(tag)
          ) {
            offenders.push(`${file}: avatar-file native input contract changed`);
          }
        }
      }
    }
    expect(expectedKeys.size).toBe(1904);
    expect(pages.size).toBe(1904);
    expect([...pages.keys()].sort()).toEqual([...expectedKeys].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    for (const item of actions) {
      expect(source).not.toContain(`${item.event}="${item.oldHandler}"`);
      expect(source).toContain(`${item.attribute}="${item.action}"`);
    }
  });

  it("externalizes runtime avatar error fallback while preserving property handlers", () => {
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    const generated = readPub(join("assets", "site.js"));
    const head = readPub(join("assets", "site-head.js"));
    for (const content of [source, generated]) {
      expect(content).toContain("data-nx-avatar-fallback");
      expect(content).not.toContain("this.outerHTML=");
      expect(content).toContain("img.onerror=function(){ nxSiteApplyAvatar(raw); };");
    }
    expect([...generated.matchAll(/\sonerror\s*=\s*["']/gi)]).toHaveLength(0);
    expect(head).toMatch(/document\.addEventListener\(\s*"error"/);
    expect(head).toContain("image.outerHTML = nxUserSvgIcon");
  });

  it("removes inline submit handlers while preserving every form", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const forms = [
      { action: "auth", id: "nxAuthForm", oldHandler: "nxSubmitAuth(event)" },
      { action: "contact", id: "nxContactForm", oldHandler: "nxSubmitContact(event)" },
      { action: "recovery", id: "nxRecoveryForm", oldHandler: "nxSubmitRecovery(event)" },
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const expectedKeys = new Set(
      [...expectedPages].flatMap((file) => forms.map((item) => `${file}:${item.action}`)),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let markers = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      for (const item of forms) {
        if (html.includes(`onsubmit="${item.oldHandler}"`))
          offenders.push(`${file}: inline ${item.action} submit remains`);
        const tags = [...html.matchAll(new RegExp(`<form\\b[^>]*\\bid="${item.id}"[^>]*>`, "gi"))];
        if (tags.length) pages.set(`${file}:${item.action}`, tags.length);
        for (const match of tags) {
          const tag = match[0];
          if (!new RegExp(`\\bdata-nx-submit="${item.action}"`).test(tag))
            offenders.push(`${file}: ${item.action} submit mapping missing`);
          if (/\son[a-zA-Z]+\s*=/i.test(tag))
            offenders.push(`${file}: ${item.action} form still has an inline handler`);
          if (item.action === "contact" && !/\bdata-sending="[^"]+"/.test(tag))
            offenders.push(`${file}: contact data-sending changed`);
        }
      }
      for (const match of html.matchAll(/\bdata-nx-submit="([^"]+)"/g)) {
        markers++;
        if (!forms.some((item) => item.action === match[1]))
          offenders.push(`${file}: unknown submit mapping ${match[1]}`);
      }
    }
    expect(expectedKeys.size).toBe(1428);
    expect(pages.size).toBe(1428);
    expect([...pages.keys()].sort()).toEqual([...expectedKeys].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(markers).toBe(1428);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    for (const item of forms) {
      expect(source).not.toContain(`onsubmit="${item.oldHandler}"`);
      expect(source).toContain(`data-nx-submit="${item.action}"`);
    }
  });

  it("removes inline theme toggles while preserving every theme button", () => {
    const pageNames = [
      "index.html",
      "about.html",
      "privacy.html",
      "terms.html",
      "refund.html",
      "code-signing.html",
      "contribute.html",
    ];
    const expectedPages = new Set(
      getSiteLanguages().flatMap((lang: string) =>
        pageNames.map((page) => (lang === "en" ? page : `${lang}/${page}`)),
      ),
    );
    const pages = new Map<string, number>();
    const offenders: string[] = [];
    let total = 0;
    for (const path of htmlFiles) {
      const file = fileName(path);
      const html = readPub(file);
      if (html.includes('onclick="nxToggleTheme()'))
        offenders.push(`${file}: inline theme handler remains`);
      let pageTotal = 0;
      for (const match of html.matchAll(/<button\b[^>]*class="theme-t"[^>]*>/gi)) {
        total++;
        pageTotal++;
        const tag = match[0];
        if (!/\bdata-nx-action="toggle-theme"/.test(tag))
          offenders.push(`${file}: theme action mapping missing`);
        if (!/\baria-label="[^"]+"/.test(tag) || !/\btitle="[^"]+"/.test(tag))
          offenders.push(`${file}: theme accessible labels changed`);
        if (/\son[a-zA-Z]+\s*=/i.test(tag))
          offenders.push(`${file}: theme button still has an inline handler`);
      }
      if (pageTotal) pages.set(file, pageTotal);
    }
    expect(total).toBe(476);
    expect(pages.size).toBe(476);
    expect([...pages.keys()].sort()).toEqual([...expectedPages].sort());
    for (const count of pages.values()) expect(count).toBe(1);
    expect(offenders).toEqual([]);
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain('onclick="nxToggleTheme');
    expect(source).toContain('data-nx-action="toggle-theme"');
  });

  it("keeps every content contact link structured with exact categories", () => {
    const moreCategories = new Map<string, number>();
    const accountCategories = new Map<string, number>();
    const offenders: string[] = [];
    const languages = getSiteLanguages();
    const checkContact = (
      lang: string,
      kind: string,
      value: any,
      categories: Map<string, number>,
    ) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        offenders.push(`${lang}: ${kind} is not a structured object`);
        return;
      }
      if (
        Object.keys(value).length !== 1 ||
        typeof value.contactCategory !== "string" ||
        !value.contactCategory
      ) {
        offenders.push(`${lang}: ${kind} has an invalid contactCategory`);
        return;
      }
      const category = value.contactCategory as string;
      categories.set(category, (categories.get(category) || 0) + 1);
    };
    for (const lang of languages) {
      const content = getContent(lang);
      checkContact(lang, "moreHref", content.integrations?.moreHref, moreCategories);
      const contactEntries = (content.footer?.accountLinks || []).filter(
        (entry: any) => entry?.[1] && typeof entry[1] === "object",
      );
      if (contactEntries.length !== 1)
        offenders.push(
          `${lang}: expected one structured account contact, found ${contactEntries.length}`,
        );
      checkContact(lang, "accountLinks", contactEntries[0]?.[1], accountCategories);
      const source = readFileSync(join(ROOT, "scripts", `site-content.${lang}.mjs`), "utf8");
      if (/javascript:/i.test(source))
        offenders.push(`${lang}: executable URL data remains in content`);
    }
    expect(languages).toHaveLength(68);
    expect(Object.fromEntries(moreCategories)).toEqual({
      "Connector Request": 67,
      "Cihaz & Bağlayıcı İsteği": 1,
    });
    expect(Object.fromEntries(accountCategories)).toEqual({
      "Technical Support": 67,
      "Teknik Destek": 1,
    });
    expect(offenders).toEqual([]);
    const generator = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(generator).toContain("link.contactCategory");
    expect(generator).not.toContain("FOOTER_CONTACT_URLS");
  });

  it("keeps the migrated inline script templates out of the generator", () => {
    const source = readFileSync(join(ROOT, "scripts", "site-build.mjs"), "utf8");
    expect(source).not.toContain("scrollRestoration");
    expect(source).not.toContain("<script>window.nxUi=");
    expect(source).not.toContain("<script>location.replace(");
    expect(source).not.toContain("<script>setTimeout(function(){location.replace");
    expect(source).not.toContain("var appUrl = 'nexus://auth'");
    expect(source).not.toContain('onclick="nxSetLang');
    expect(source).not.toContain('onclick="nxToggleFaq');
    expect(source).not.toMatch(/onclick="if\(event\.target===this\)nxClose/);
    expect(source).not.toMatch(/onclick="nxClose(?:ContactModal|AuthModal|Checkout|Dialog)\(\)"/);
  });

  it("preserves head theme, reload, hash scrolling, language, FAQ, and close controls", () => {
    const runtime = readPub(join("assets", "site-head.js"));

    function runHead(
      options: {
        stored?: string | null;
        systemDark?: boolean;
        navType?: string;
        hash?: string;
      } = {},
    ) {
      const attributes = new Map<string, string>();
      const listeners = new Map<string, Array<(event?: any) => void>>();
      const listenerCaptures = new Map<string, any[]>();
      const avatarSvg = '<svg data-test="avatar"></svg>';
      const storageWrites: string[][] = [];
      const faqCalls: any[] = [];
      const closeCalls: string[] = [];
      const contactCalls: string[] = [];
      const themeCalls: string[] = [];
      const authOpenCalls: string[] = [];
      const passwordCalls: string[] = [];
      const authModeCalls: string[] = [];
      const forgotPasswordCalls: string[] = [];
      const openBillingCalls: string[] = [];
      const billingActionCalls: string[] = [];
      const setBillingCalls: string[] = [];
      const checkoutCalls: any[] = [];
      const accountActionCalls: string[] = [];
      const avatarActionCalls: string[] = [];
      const avatarFileCalls: any[] = [];
      const submitCalls: Array<{ name: string; event: any }> = [];
      const replaceCalls: any[][] = [];
      const scrollCalls: number[][] = [];
      let scrollIntoView = 0;
      const hash = options.hash || "";
      const history = {
        scrollRestoration: "auto",
        replaceState: (...args: any[]) => {
          replaceCalls.push(args);
        },
      };
      const context: Record<string, any> = {
        document: {
          documentElement: {
            setAttribute: (name: string, value: string) => attributes.set(name, value),
          },
          addEventListener: (type: string, callback: () => void, options?: any) => {
            const callbacks = listeners.get(type) || [];
            callbacks.push(callback);
            listeners.set(type, callbacks);
            const captures = listenerCaptures.get(type) || [];
            captures.push(options);
            listenerCaptures.set(type, captures);
          },
          getElementById: (id: string) =>
            id === hash.slice(1)
              ? {
                  scrollIntoView: () => {
                    scrollIntoView++;
                  },
                }
              : null,
        },
        nxToggleFaq: (element: any) => faqCalls.push(element),
        nxOpenContactModal: (category: string) => contactCalls.push(category),
        nxToggleTheme: () => themeCalls.push("toggle"),
        nxOpenAuthModal: () => authOpenCalls.push("open"),
        nxTogglePwVisible: () => passwordCalls.push("toggle"),
        nxToggleAuthMode: () => authModeCalls.push("toggle"),
        nxForgotPassword: () => forgotPasswordCalls.push("open"),
        nxOpenBilling: () => openBillingCalls.push("open"),
        nxLoadBilling: (action: string) => billingActionCalls.push(action),
        nxSetBilling: (period: string) => setBillingCalls.push(period),
        nxOpenCheckout: (event: any) => checkoutCalls.push(event),
        nxGoogleLogin: () => accountActionCalls.push("google-login"),
        nxEditProfileName: () => accountActionCalls.push("edit-profile-name"),
        nxSendPasswordReset: () => accountActionCalls.push("send-password-reset"),
        nxChangeEmailPrompt: () => accountActionCalls.push("change-email"),
        nxSignOut: () => accountActionCalls.push("sign-out"),
        nxSitePickAvatar: () => avatarActionCalls.push("pick-avatar"),
        nxSiteRevertGoogleAvatar: () => avatarActionCalls.push("revert-google-avatar"),
        nxSiteRemoveAvatar: () => avatarActionCalls.push("remove-avatar"),
        nxSiteAvatarFile: (input: any) => avatarFileCalls.push(input),
        nxSubmitAuth: (event: any) => submitCalls.push({ name: "auth", event }),
        nxSubmitContact: (event: any) => submitCalls.push({ name: "contact", event }),
        nxSubmitRecovery: (event: any) => submitCalls.push({ name: "recovery", event }),
        nxUserSvgIcon: avatarSvg,
        nxCloseContactModal: () => closeCalls.push("contact"),
        nxCloseAuthModal: () => closeCalls.push("auth"),
        nxCloseCheckout: () => closeCalls.push("checkout"),
        nxCloseDialog: () => closeCalls.push("dialog"),
        localStorage: {
          getItem: () => options.stored ?? null,
          setItem: (key: string, value: string) => storageWrites.push([key, value]),
        },
        window: {
          matchMedia: (query: string) => ({
            matches: !!options.systemDark && query.includes("dark"),
          }),
        },
        history,
        performance: {
          getEntriesByType: () => [{ type: options.navType || "navigate" }],
        },
        location: { hash, pathname: "/about", search: "" },
        scrollTo: (...args: number[]) => {
          scrollCalls.push(args);
        },
      };
      runInNewContext(runtime, context);
      return {
        attributes,
        listeners,
        listenerCaptures,
        avatarSvg,
        storageWrites,
        faqCalls,
        closeCalls,
        contactCalls,
        themeCalls,
        authOpenCalls,
        passwordCalls,
        authModeCalls,
        forgotPasswordCalls,
        openBillingCalls,
        billingActionCalls,
        setBillingCalls,
        checkoutCalls,
        accountActionCalls,
        avatarActionCalls,
        avatarFileCalls,
        submitCalls,
        replaceCalls,
        scrollCalls,
        history,
        scrollIntoView: () => scrollIntoView,
      };
    }

    const stored = runHead({ stored: "dark" });
    expect(stored.attributes.get("data-theme")).toBe("dark");
    expect(stored.history.scrollRestoration).toBe("manual");
    expect(runHead({ stored: "invalid", systemDark: true }).attributes.get("data-theme")).toBe(
      "dark",
    );
    expect(runHead({ stored: "light", systemDark: true }).attributes.get("data-theme")).toBe(
      "light",
    );

    const reload = runHead({ navType: "reload", hash: "#downloads" });
    expect(reload.replaceCalls).toEqual([[null, "", "/about"]]);
    expect(reload.scrollCalls).toEqual([[0, 0]]);
    expect(reload.listeners.get("DOMContentLoaded") || []).toHaveLength(0);

    const anchor = runHead({ hash: "#downloads" });
    expect(anchor.scrollIntoView()).toBe(0);
    const callbacks = anchor.listeners.get("DOMContentLoaded") || [];
    expect(callbacks).toHaveLength(1);
    callbacks[0]();
    expect(anchor.scrollIntoView()).toBe(1);

    const language = runHead();
    const clickListeners = language.listeners.get("click") || [];
    expect(clickListeners).toHaveLength(1);
    let prevented = false;
    const link = { getAttribute: (name: string) => (name === "lang" ? "tr" : null) };
    clickListeners[0]({
      target: {
        closest: (selector: string) => (selector === ".lang-btn[href][lang]" ? link : null),
      },
      preventDefault: () => {
        prevented = true;
      },
    });
    expect(language.storageWrites).toEqual([["nx-lang", "tr"]]);
    expect(prevented).toBe(false);

    clickListeners[0]({
      target: { closest: () => null },
      preventDefault: () => {
        prevented = true;
      },
    });
    expect(language.storageWrites).toHaveLength(1);
    expect(prevented).toBe(false);

    const faq = runHead();
    const faqListeners = faq.listeners.get("click") || [];
    expect(faqListeners).toHaveLength(1);
    const button = { id: "faq-button" };
    faqListeners[0]({
      target: { closest: (selector: string) => (selector === ".faq-q" ? button : null) },
      preventDefault: () => {
        prevented = true;
      },
    });
    expect(faq.faqCalls).toEqual([button]);
    expect(faq.storageWrites).toHaveLength(0);
    expect(prevented).toBe(false);

    const close = runHead();
    const closeListeners = close.listeners.get("click") || [];
    expect(closeListeners).toHaveLength(1);
    const closeElement = (action: string, self: boolean) => {
      const element: any = {
        getAttribute: (name: string) => (name === "data-nx-close" ? action : null),
        hasAttribute: (name: string) => name === "data-nx-close-self" && self,
      };
      element.closest = (selector: string) => (selector === "[data-nx-close]" ? element : null);
      return element;
    };
    const authElement = closeElement("auth", false);
    closeListeners[0]({
      target: authElement,
      preventDefault: () => {
        prevented = true;
      },
    });
    expect(close.closeCalls).toEqual(["auth"]);
    expect(prevented).toBe(false);

    const contactElement = closeElement("contact", true);
    closeListeners[0]({ target: contactElement });
    expect(close.closeCalls).toEqual(["auth", "contact"]);

    const checkoutElement = closeElement("checkout", true);
    const child = {
      closest: (selector: string) => (selector === "[data-nx-close]" ? checkoutElement : null),
    };
    closeListeners[0]({ target: child });
    expect(close.closeCalls).toEqual(["auth", "contact"]);

    closeListeners[0]({ target: closeElement("unknown", false) });
    expect(close.closeCalls).toEqual(["auth", "contact"]);
    expect(close.faqCalls).toHaveLength(0);
    expect(close.storageWrites).toHaveLength(0);

    const contact = runHead();
    const contactListeners = contact.listeners.get("click") || [];
    expect(contactListeners).toHaveLength(1);
    let contactPrevented = 0;
    const contactClick = (category: string) => {
      const element = {
        getAttribute: (name: string) => (name === "data-nx-contact-category" ? category : null),
      };
      const target = {
        closest: (selector: string) => (selector === "[data-nx-contact-category]" ? element : null),
      };
      contactListeners[0]({
        target,
        preventDefault: () => {
          contactPrevented++;
        },
      });
    };
    contactClick("Technical Support");
    contactClick("Teknik Destek");
    expect(contact.contactCalls).toEqual(["Technical Support", "Teknik Destek"]);
    expect(contactPrevented).toBe(2);
    contactClick("Unknown");
    expect(contact.contactCalls).toEqual(["Technical Support", "Teknik Destek"]);
    expect(contactPrevented).toBe(2);

    const localizedContact = runHead();
    const localizedContactListeners = localizedContact.listeners.get("click") || [];
    expect(localizedContactListeners).toHaveLength(1);
    let localizedContactPrevented = false;
    const localizedContactClick = (action: string, category: string) => {
      const element = {
        getAttribute: (name: string) =>
          name === "data-nx-action" ? action : name === "data-nx-contact-value" ? category : null,
      };
      const target = {
        closest: (selector: string) => (selector === "[data-nx-action]" ? element : null),
      };
      localizedContactListeners[0]({
        target,
        preventDefault: () => {
          localizedContactPrevented = true;
        },
      });
    };
    localizedContactClick("open-contact", "Cihaz & Bağlayıcı İsteği");
    localizedContactClick("open-contact", "طلب موصّل");
    expect(localizedContact.contactCalls).toEqual(["Cihaz & Bağlayıcı İsteği", "طلب موصّل"]);
    expect(localizedContactPrevented).toBe(false);
    localizedContactClick("unknown", "Ignored");
    expect(localizedContact.contactCalls).toEqual(["Cihaz & Bağlayıcı İsteği", "طلب موصّل"]);
    expect(localizedContactPrevented).toBe(false);

    const theme = runHead();
    const themeListeners = theme.listeners.get("click") || [];
    expect(themeListeners).toHaveLength(1);
    let themePrevented = false;
    const themeClick = (action: string) => {
      const element = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const child = {
        closest: (selector: string) => (selector === "[data-nx-action]" ? element : null),
      };
      themeListeners[0]({
        target: child,
        preventDefault: () => {
          themePrevented = true;
        },
      });
    };
    themeClick("toggle-theme");
    expect(theme.themeCalls).toEqual(["toggle"]);
    expect(themePrevented).toBe(false);
    themeClick("unknown");
    expect(theme.themeCalls).toEqual(["toggle"]);
    expect(themePrevented).toBe(false);

    const authOpen = runHead();
    const authListeners = authOpen.listeners.get("click") || [];
    expect(authListeners).toHaveLength(1);
    let authPrevented = false;
    const authActionElement = {
      getAttribute: (name: string) => (name === "data-nx-action" ? "open-auth" : null),
    };
    const authChild = {
      closest: (selector: string) => (selector === "[data-nx-action]" ? authActionElement : null),
    };
    authListeners[0]({
      target: authChild,
      preventDefault: () => {
        authPrevented = true;
      },
    });
    expect(authOpen.authOpenCalls).toEqual(["open"]);
    expect(authPrevented).toBe(false);

    const password = runHead();
    const passwordListeners = password.listeners.get("click") || [];
    expect(passwordListeners).toHaveLength(1);
    let passwordPrevented = false;
    const passwordClick = (action: string) => {
      const passwordActionElement = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const passwordChild = {
        closest: (selector: string) =>
          selector === "[data-nx-action]" ? passwordActionElement : null,
      };
      passwordListeners[0]({
        target: passwordChild,
        preventDefault: () => {
          passwordPrevented = true;
        },
      });
    };
    passwordClick("toggle-password");
    expect(password.passwordCalls).toEqual(["toggle"]);
    expect(passwordPrevented).toBe(false);
    passwordClick("unknown");
    expect(password.passwordCalls).toEqual(["toggle"]);
    expect(passwordPrevented).toBe(false);

    const authMode = runHead();
    const authModeListeners = authMode.listeners.get("click") || [];
    expect(authModeListeners).toHaveLength(1);
    let authModePrevented = false;
    const authModeClick = (action: string) => {
      const authModeActionElement = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const authModeChild = {
        closest: (selector: string) =>
          selector === "[data-nx-action]" ? authModeActionElement : null,
      };
      authModeListeners[0]({
        target: authModeChild,
        preventDefault: () => {
          authModePrevented = true;
        },
      });
    };
    authModeClick("toggle-auth-mode");
    expect(authMode.authModeCalls).toEqual(["toggle"]);
    expect(authModePrevented).toBe(false);
    authModeClick("unknown");
    expect(authMode.authModeCalls).toEqual(["toggle"]);
    expect(authModePrevented).toBe(false);

    const forgotPassword = runHead();
    const forgotPasswordListeners = forgotPassword.listeners.get("click") || [];
    expect(forgotPasswordListeners).toHaveLength(1);
    let forgotPasswordPrevented = false;
    const forgotPasswordClick = (action: string) => {
      const forgotPasswordActionElement = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const forgotPasswordChild = {
        closest: (selector: string) =>
          selector === "[data-nx-action]" ? forgotPasswordActionElement : null,
      };
      forgotPasswordListeners[0]({
        target: forgotPasswordChild,
        preventDefault: () => {
          forgotPasswordPrevented = true;
        },
      });
    };
    forgotPasswordClick("forgot-password");
    expect(forgotPassword.forgotPasswordCalls).toEqual(["open"]);
    expect(forgotPasswordPrevented).toBe(false);
    forgotPasswordClick("unknown");
    expect(forgotPassword.forgotPasswordCalls).toEqual(["open"]);
    expect(forgotPasswordPrevented).toBe(false);

    const billing = runHead();
    const billingListeners = billing.listeners.get("click") || [];
    expect(billingListeners).toHaveLength(1);
    let billingPrevented = false;
    const billingClick = (action: string) => {
      const billingActionElement = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const billingChild = {
        closest: (selector: string) =>
          selector === "[data-nx-action]" ? billingActionElement : null,
      };
      billingListeners[0]({
        target: billingChild,
        preventDefault: () => {
          billingPrevented = true;
        },
      });
    };
    billingClick("open-billing");
    billingClick("cancel-billing");
    expect(billing.openBillingCalls).toEqual(["open"]);
    expect(billing.billingActionCalls).toEqual(["cancel"]);
    expect(billingPrevented).toBe(false);
    billingClick("unknown");
    expect(billing.openBillingCalls).toEqual(["open"]);
    expect(billing.billingActionCalls).toEqual(["cancel"]);
    expect(billingPrevented).toBe(false);

    const pricing = runHead();
    const pricingListeners = pricing.listeners.get("click") || [];
    expect(pricingListeners).toHaveLength(1);
    let pricingPrevented = false;
    const pricingClick = (action: string) => {
      const pricingActionElement = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const pricingChild = {
        closest: (selector: string) =>
          selector === "[data-nx-action]" ? pricingActionElement : null,
      };
      const event = {
        target: pricingChild,
        preventDefault: () => {
          pricingPrevented = true;
        },
      };
      pricingListeners[0](event);
      return event;
    };
    pricingClick("billing-monthly");
    pricingClick("billing-yearly");
    const checkoutEvent = pricingClick("open-checkout");
    expect(pricing.setBillingCalls).toEqual(["monthly", "yearly"]);
    expect(pricing.checkoutCalls).toHaveLength(1);
    expect(pricing.checkoutCalls[0]).toBe(checkoutEvent);
    expect(pricingPrevented).toBe(false);
    pricingClick("unknown");
    expect(pricing.setBillingCalls).toEqual(["monthly", "yearly"]);
    expect(pricing.checkoutCalls).toEqual([checkoutEvent]);
    expect(pricingPrevented).toBe(false);

    const account = runHead();
    const accountListeners = account.listeners.get("click") || [];
    expect(accountListeners).toHaveLength(1);
    let accountPrevented = false;
    const accountClick = (action: string) => {
      const element = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const child = {
        closest: (selector: string) => (selector === "[data-nx-action]" ? element : null),
      };
      accountListeners[0]({
        target: child,
        preventDefault: () => {
          accountPrevented = true;
        },
      });
    };
    const accountActions = [
      "google-login",
      "edit-profile-name",
      "send-password-reset",
      "change-email",
      "sign-out",
    ];
    for (const action of accountActions) accountClick(action);
    expect(account.accountActionCalls).toEqual(accountActions);
    expect(accountPrevented).toBe(false);
    accountClick("unknown");
    expect(account.accountActionCalls).toEqual(accountActions);
    expect(accountPrevented).toBe(false);

    const avatar = runHead();
    const avatarClickListeners = avatar.listeners.get("click") || [];
    const avatarChangeListeners = avatar.listeners.get("change") || [];
    expect(avatarClickListeners).toHaveLength(1);
    expect(avatarChangeListeners).toHaveLength(1);
    let avatarPrevented = false;
    const preventAvatar = () => {
      avatarPrevented = true;
    };
    const avatarClick = (action: string) => {
      const element = {
        getAttribute: (name: string) => (name === "data-nx-action" ? action : null),
      };
      const child = {
        closest: (selector: string) => (selector === "[data-nx-action]" ? element : null),
      };
      avatarClickListeners[0]({ target: child, preventDefault: preventAvatar });
    };
    const avatarActions = ["pick-avatar", "revert-google-avatar", "remove-avatar"];
    for (const action of avatarActions) avatarClick(action);
    expect(avatar.avatarActionCalls).toEqual(avatarActions);
    avatarClick("unknown");
    expect(avatar.avatarActionCalls).toEqual(avatarActions);
    const avatarChange = (value: string) => {
      const element = {
        getAttribute: (name: string) => (name === "data-nx-change" ? value : null),
      };
      const child = {
        closest: (selector: string) => (selector === "[data-nx-change]" ? element : null),
      };
      avatarChangeListeners[0]({ target: child, preventDefault: preventAvatar });
      return element;
    };
    const input = avatarChange("avatar-file");
    expect(avatar.avatarFileCalls).toHaveLength(1);
    expect(avatar.avatarFileCalls[0]).toBe(input);
    avatarChange("unknown");
    expect(avatar.avatarFileCalls).toHaveLength(1);
    expect(avatarPrevented).toBe(false);

    const submits = runHead();
    const submitListeners = submits.listeners.get("submit") || [];
    expect(submitListeners).toHaveLength(1);
    expect(submits.listenerCaptures.get("submit")).toEqual([undefined]);
    let submitPrevented = false;
    const submit = (value: string | null, tagName = "FORM") => {
      const target = {
        tagName,
        getAttribute: (name: string) => (name === "data-nx-submit" ? value : null),
      };
      const event = {
        target,
        preventDefault: () => {
          submitPrevented = true;
        },
      };
      submitListeners[0](event);
      return event;
    };
    const authSubmit = submit("auth");
    const contactSubmit = submit("contact");
    const recoverySubmit = submit("recovery");
    expect(submits.submitCalls.map((call) => call.name)).toEqual(["auth", "contact", "recovery"]);
    expect(submits.submitCalls[0].event).toBe(authSubmit);
    expect(submits.submitCalls[1].event).toBe(contactSubmit);
    expect(submits.submitCalls[2].event).toBe(recoverySubmit);
    submit("unknown");
    submit(null);
    submit("auth", "DIV");
    submitListeners[0]({ target: null });
    expect(submits.submitCalls).toHaveLength(3);
    expect(submitPrevented).toBe(false);

    const runtimeAvatar = runHead();
    const errorListeners = runtimeAvatar.listeners.get("error") || [];
    expect(errorListeners).toHaveLength(1);
    expect(runtimeAvatar.listenerCaptures.get("error")).toEqual([true]);
    let errorPrevented = false;
    const preventError = () => {
      errorPrevented = true;
    };
    const image = {
      tagName: "IMG",
      hasAttribute: (name: string) => name === "data-nx-avatar-fallback",
      outerHTML: "",
    };
    errorListeners[0]({ target: image, preventDefault: preventError });
    expect(image.outerHTML).toBe(runtimeAvatar.avatarSvg);
    const unrelated = { tagName: "IMG", hasAttribute: () => false, outerHTML: "unchanged" };
    errorListeners[0]({ target: unrelated, preventDefault: preventError });
    expect(unrelated.outerHTML).toBe("unchanged");
    const nonImage = { tagName: "DIV", hasAttribute: () => true, outerHTML: "unchanged" };
    errorListeners[0]({ target: nonImage, preventDefault: preventError });
    expect(nonImage.outerHTML).toBe("unchanged");
    expect(errorPrevented).toBe(false);
  });

  it("preserves immediate and 700 ms redirects with a captured target", () => {
    const runtime = readPub(join("assets", "site-redirect.js"));

    function runRedirect(target: string | null, delay: string) {
      const replacements: string[] = [];
      const timers: Array<{ callback: () => void; ms: number }> = [];
      const attributes: Record<string, string | null> = {
        "data-nx-target": target,
        "data-nx-delay": delay,
      };
      const context: Record<string, any> = {
        document: {
          currentScript: { getAttribute: (name: string) => attributes[name] ?? null },
        },
        location: { replace: (value: string) => replacements.push(value) },
        setTimeout: (callback: () => void, ms: number) => {
          timers.push({ callback, ms });
          return 1;
        },
      };
      runInNewContext(runtime, context);
      return { replacements, timers, context };
    }

    const immediate = runRedirect("/tr/", "0");
    expect(immediate.replacements).toEqual(["/tr/"]);
    expect(immediate.timers).toHaveLength(0);

    const delayed = runRedirect("/de/#downloads", "700");
    expect(delayed.replacements).toEqual([]);
    expect(delayed.timers).toHaveLength(1);
    expect(delayed.timers[0].ms).toBe(700);
    delayed.context.document.currentScript = null;
    delayed.timers[0].callback();
    expect(delayed.replacements).toEqual(["/de/#downloads"]);

    for (const url of [
      "//example.org/",
      "https://example.org",
      "/../",
      "/tr/#unexpected",
      "/tr/\n",
    ]) {
      expect(runRedirect(url, "700").timers).toHaveLength(0);
    }
    expect(runRedirect("/zh-Hans/#downloads", "0").replacements).toEqual(["/zh-Hans/#downloads"]);
    const missing = runRedirect(null, "0");
    expect(missing.replacements).toEqual([]);
    expect(missing.timers).toHaveLength(0);
  });

  it("preserves app-auth token transfer, history cleanup, and failure rendering", () => {
    const runtime = readPub(join("assets", "site-app-auth.js"));

    function runAppAuth(options: { language: string; hash?: string; search?: string }) {
      const elements = new Map<string, any>();
      const document: Record<string, any> = {
        documentElement: { lang: "" },
        title: "",
        getElementById: (id: string) => {
          if (!elements.has(id)) {
            const classes = new Set(id === "ok" || id === "fail" ? ["hidden"] : []);
            const element: Record<string, any> = {
              textContent: "",
              href: "",
              classes,
              classList: {
                remove: (name: string) => classes.delete(name),
                add: (name: string) => classes.add(name),
              },
            };
            element.setAttribute = (name: string, value: string) => {
              element[name] = value;
            };
            elements.set(id, element);
          }
          return elements.get(id);
        },
      };
      const historyCalls: any[][] = [];
      const timers: Array<{ callback: () => void; ms: number }> = [];
      const location = {
        hash: options.hash || "",
        search: options.search || "",
        pathname: "/app-auth.html",
        href: "",
      };
      const context: Record<string, any> = {
        document,
        navigator: { language: options.language },
        location,
        history: {
          replaceState: (...args: any[]) => {
            historyCalls.push(args);
          },
        },
        URLSearchParams,
        setTimeout: (callback: () => void, ms: number) => {
          timers.push({ callback, ms });
          return 1;
        },
      };
      document.getElementById("ok");
      document.getElementById("fail");
      runInNewContext(runtime, context);
      return { document, elements, location, historyCalls, timers };
    }

    const raw = "access_token=fake-access&refresh_token=fake-refresh&expires_in=3600";
    const success = runAppAuth({ language: "tr-TR", hash: `#${raw}` });
    const appUrl = `nexus://auth#${raw}`;
    expect(success.document.documentElement.lang).toBe("tr");
    expect(success.document.title).toBe("NEXUS — Giriş tamamlandı");
    expect(success.elements.get("ok").classes.has("hidden")).toBe(false);
    expect(success.elements.get("fail").classes.has("hidden")).toBe(true);
    expect(success.elements.get("open-app").href).toBe(appUrl);
    expect(success.elements.get("download-link").href).toBe("/tr/#downloads");
    expect(success.historyCalls).toEqual([[null, "", "/app-auth.html"]]);
    expect(success.timers).toHaveLength(1);
    expect(success.timers[0].ms).toBe(450);
    success.timers[0].callback();
    expect(success.location.href).toBe(appUrl);

    const query = runAppAuth({
      language: "en-US",
      search: "?access_token=query-access&refresh_token=query-refresh",
    });
    expect(query.document.documentElement.lang).toBe("en");
    expect(query.elements.get("open-app").href).toBe(
      "nexus://auth#access_token=query-access&refresh_token=query-refresh",
    );
    expect(query.elements.get("download-link").href).toBe("/#downloads");

    const merged = runAppAuth({
      language: "en-US",
      search: "?nx_state=query-state&keep=query",
      hash: "#access_token=fake-access&refresh_token=fake-refresh&nx_state=fragment-state&keep=fragment",
    });
    expect(merged.elements.get("open-app").href).toBe(
      "nexus://auth#nx_state=query-state&keep=query&access_token=fake-access&refresh_token=fake-refresh&nx_state=fragment-state&keep=fragment",
    );
    expect(merged.historyCalls).toEqual([[null, "", "/app-auth.html?keep=query#keep=fragment"]]);

    const failure = runAppAuth({
      language: "en-US",
      hash: "#error=access_denied&error_description=Expired%20link",
    });
    expect(failure.document.title).toBe("NEXUS — Sign-in failed");
    expect(failure.elements.get("ok").classes.has("hidden")).toBe(true);
    expect(failure.elements.get("fail").classes.has("hidden")).toBe(false);
    expect(failure.elements.get("fail-text").textContent).toBe("Expired link");
    expect(failure.historyCalls).toEqual([[null, "", "/app-auth.html"]]);
    expect(failure.timers).toHaveLength(0);
  });
});
