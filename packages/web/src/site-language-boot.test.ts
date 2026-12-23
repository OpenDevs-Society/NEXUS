import { describe, expect, it } from "vitest";
import { getSiteLanguages } from "../../../scripts/site-content.mjs";
// @ts-expect-error plain ES module without type declarations
import { bootJs } from "../../../scripts/site-boot.mjs";

const SCRIPT: string = bootJs(getSiteLanguages());

/** Runs the boot script against a fake browser and returns where it redirected to. */
function visit(
  url: string,
  languages: string[],
  stored: Record<string, string> = {},
): { redirect: string | null; stored: Record<string, string> } {
  const parsed = new URL(url);
  let redirect: string | null = null;
  const location = {
    hostname: parsed.hostname,
    pathname: parsed.pathname,
    search: parsed.search,
    hash: parsed.hash,
    replace: (to: string) => {
      redirect = to;
    },
  };
  const localStorage = {
    getItem: (k: string) => stored[k] ?? null,
    setItem: (k: string, v: string) => {
      stored[k] = v;
    },
  };
  const document = { documentElement: { setAttribute() {}, classList: { add() {}, remove() {} } } };
  new Function("location", "localStorage", "navigator", "document", "window", SCRIPT)(
    location,
    localStorage,
    { languages, language: languages[0] },
    document,
    {},
  );
  return { redirect, stored };
}

const SITE = "https://nexus-smarthome.pages.dev";

describe("site language redirect", () => {
  it("never moves a visitor away from a page whose address already names it", () => {
    for (const path of [
      "/de/",
      "/tr/privacy",
      "/privacy",
      "/about",
      "/code-signing",
      "/terms.html",
    ]) {
      expect(visit(SITE + path, ["en-US"]).redirect, path).toBeNull();
      expect(visit(SITE + path, ["tr-TR"]).redirect, path).toBeNull();
    }
  });

  it("opens the browser's language on the home address only", () => {
    expect(visit(`${SITE}/`, ["tr-TR", "en"]).redirect).toBe("/tr/");
    expect(visit(`${SITE}/`, ["de-AT"]).redirect).toBe("/de/");
    expect(visit(`${SITE}/`, ["pt-PT"]).redirect).toBe("/pt-BR/");
    expect(visit(`${SITE}/`, ["zh-TW"]).redirect).toBe("/zh-Hant/");
    expect(visit(`${SITE}/`, ["en-US", "tr"]).redirect).toBeNull();
    expect(visit(`${SITE}/`, ["xx"]).redirect).toBeNull();
  });

  it("keeps the language picked in the menu, whatever the browser says", () => {
    const picked = visit(`${SITE}/tr/?lang=tr`, ["de-DE"]);
    expect(picked.redirect).toBeNull();
    expect(visit(`${SITE}/`, ["de-DE"], picked.stored).redirect).toBe("/tr/");
    const english = visit(`${SITE}/?lang=en`, ["tr-TR"]);
    expect(english.redirect).toBeNull();
    expect(visit(`${SITE}/`, ["tr-TR"], english.stored).redirect).toBeNull();
  });

  it("ignores a language the site does not have", () => {
    expect(visit(`${SITE}/?lang=../evil`, ["en"]).stored["nx-lang"]).toBeUndefined();
  });
});
