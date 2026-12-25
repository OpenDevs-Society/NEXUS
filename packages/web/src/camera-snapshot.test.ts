import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Kamera canlı anlık görüntü (nexus-multi-video.html): HTTP anlık görüntü
 * yolları denenir; gizlilik modundaki kameradan ASLA görüntü çekilmez;
 * yol bulunamazsa dürüst etiket gösterilir (RTSP varmış gibi davranılmaz).
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");
const PAGE =
  readFileSync(resolve(APP, "nexus-multi-video.html"), "utf8") +
  readFileSync(resolve(APP, "nexus-multi-video-page.js"), "utf8");

describe("kamera anlık görüntü", () => {
  it("gizli moddaki kameradan görüntü çekilmez (host gizlilikte null)", () => {
    expect(PAGE).toContain("d.fields.privacy === true");
    expect(PAGE).toContain("snapHostOf");
    // snapAll gizlilik modunu atlar
    expect(PAGE).toMatch(/privacy === true\)\) snapTick|privacy === true\) snapTick/s);
  });

  it("yollar sırayla denenir; masaüstünde ikili köprü, web'de img kullanılır", () => {
    expect(PAGE).toContain("'/snapshot.jpg'");
    expect(PAGE).toContain("'/cgi-bin/snapshot.cgi'");
    expect(PAGE).toContain("binary: true");
    expect(PAGE).toContain("nexusDesktop");
    expect(PAGE).toContain("data-snap");
  });

  it("tüm yollar başarısızsa dürüst etiket; RTSP iddiası yok", () => {
    expect(PAGE).toContain("Görüntü alınamadı");
    expect(PAGE).not.toContain("RTSP akışı yakında");
    expect(PAGE).toContain("RTSP akışı cihaz uygulamasında");
  });
});
