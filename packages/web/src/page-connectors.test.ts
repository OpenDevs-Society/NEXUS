import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * device-controls.js komutu `window.nexusLan` üzerinden gönderir; yoksa sessizce hiçbir şey göndermez.
 * Ana ekran bağlayıcıları yüklemediği için güç düğmesi kartı "Açık" yapıp cihaza komut yollamıyordu.
 */
const APP = resolve(__dirname, "../../../src/app");

describe("cihaz kontrolü olan her ekran bağlayıcıları yükler", () => {
  const pages = readdirSync(APP).filter(
    (f) =>
      f.endsWith(".html") &&
      /src="device-controls\.js"/.test(readFileSync(resolve(APP, f), "utf8")),
  );

  it("en az ana ekran denetlenir", () => {
    expect(pages).toContain("nexus-home.html");
  });

  it.each(pages)("%s: lan-connectors.js, device-controls.js'ten önce yüklenir", (page) => {
    const html = readFileSync(resolve(APP, page), "utf8");
    const lan = html.indexOf('src="lan-connectors.js"');
    expect(lan).toBeGreaterThan(-1);
    expect(lan).toBeLessThan(html.indexOf('src="device-controls.js"'));
  });
});
