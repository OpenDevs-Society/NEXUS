import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getContent, getSiteLanguages } from "../../../scripts/site-content.mjs";

describe("marketing site multi-language generation (Issue #190)", () => {
  const root = process.cwd();
  const pubDir = join(root, "www", "public");

  it("registers at least en and tr as default site languages", () => {
    const langs = getSiteLanguages();
    expect(langs).toContain("en");
    expect(langs).toContain("tr");
    expect(langs[0]).toBe("en");
  });

  it("provides complete content structure for en and tr", () => {
    const en = getContent("en");
    const tr = getContent("tr");

    expect(en.features.heading).toBe("Make everyday routines easier");
    expect(tr.features.heading).toBe("Günlük işlerini kolaylaştır");

    expect(en.pricing.currencyNote).toBe("Prices in USD");
    expect(tr.pricing.currencyNote).toBe("Fiyatlar TL cinsinden");
  });

  it("falls back gracefully to English with USD pricing for any unregistered language", () => {
    const unk = getContent("unregistered");
    // Deep fallback should provide all keys from English
    expect(unk.features.heading).toBe(getContent("en").features.heading);
    expect(unk.pricing.currencyNote).toBe("Prices in USD");
    expect(unk.footer.rights).toContain("All rights reserved");
  });

  it("keeps localized FAQ answers consistent with pricing, downloads and search results", () => {
    for (const lang of getSiteLanguages()) {
      const page = getContent(lang);
      const items: [string, string][] = page.faq.items;
      const html = readFileSync(join(pubDir, page.canonical, "index.html"), "utf8");
      const data = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      const graph = JSON.parse(data![1]!)["@graph"];
      const faq = graph.find((node: Record<string, unknown>) => node["@type"] === "FAQPage");
      expect(faq.mainEntity, lang).toEqual(
        items.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      );
      expect(html.match(/class="faq-q"/g), lang).toHaveLength(items.length);
      expect(page.downloads.smartScreenNote, lang).toContain("Microsoft Store");
      const plan = items[2]![1];
      if (lang === "tr" || lang === "en") {
        expect(plan).toMatch(/Home Assistant.*30.*2[.,]000/);
        expect(plan).toMatch(/Ücretsiz planda|The free plan includes/);
      } else {
        expect(plan, lang).toContain(page.pricing.plans[1].features[1]);
      }
    }
  });

  it("provides translated content for community languages like de", () => {
    const de = getContent("de");
    expect(de.features.heading).toBe("Schnell, einfach und in deiner Hand.");
  });

  it("builds pages for all registered site languages with correct canonical and hreflang tags", () => {
    const langs = getSiteLanguages();

    for (const lang of langs) {
      const isEn = lang === "en";
      const indexHtmlPath = isEn ? join(pubDir, "index.html") : join(pubDir, lang, "index.html");

      expect(existsSync(indexHtmlPath), `${indexHtmlPath} should exist`).toBe(true);
      const html = readFileSync(indexHtmlPath, "utf8");

      // Canonical link must match language
      const expectedCanonical = isEn
        ? "https://nexus-smarthome.pages.dev/"
        : `https://nexus-smarthome.pages.dev/${lang}/`;
      expect(html).toContain(`rel="canonical" href="${expectedCanonical}"`);

      // hreflang alternate links must be present for all registered languages + x-default
      for (const targetLang of langs) {
        expect(html).toContain(`hreflang="${targetLang}"`);
      }
      expect(html).toContain('hreflang="x-default" href="https://nexus-smarthome.pages.dev/"');
    }
  });

  it("sitemap contains all registered language routes", () => {
    const sitemapPath = join(pubDir, "sitemap.xml");
    expect(existsSync(sitemapPath)).toBe(true);
    const sitemap = readFileSync(sitemapPath, "utf8");

    const langs = getSiteLanguages();
    for (const lang of langs) {
      const prefix =
        lang === "en"
          ? "https://nexus-smarthome.pages.dev"
          : `https://nexus-smarthome.pages.dev/${lang}`;
      expect(sitemap).toContain(`<loc>${prefix}/</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/about</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/privacy</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/terms</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/refund</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/contribute</loc>`);
      expect(sitemap).toContain(`<loc>${prefix}/code-signing</loc>`);
    }
  });
});
