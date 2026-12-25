import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Karşılama görselleri artık uygulamanın kendi arayüzlerinden çizilen üç mockup.
 * Kaynak testi, her adım için ayrı mockup üretildiğini ve slayt değişiminin bunları sürdürdüğünü doğrular.
 */
const APP = resolve(__dirname, "../../../src/app");
const ONBOARDING = readFileSync(resolve(APP, "nexus-onboarding.html"), "utf8");
const MOCKUPS = readFileSync(resolve(APP, "nexus-onboarding-mockups.js"), "utf8");

describe("karşılama görselleri", () => {
  it("üç ayrı uygulama mockup'ı üretir ve slayt geçişine bağlanır", () => {
    expect(ONBOARDING).toContain('<script src="nexus-onboarding-mockups.js"></script>');
    expect(MOCKUPS).toMatch(/var MOCKS = \[devices, scene, chat\]/);
    expect(MOCKUPS).toContain("function devices()");
    expect(MOCKUPS).toContain("function scene()");
    expect(MOCKUPS).toContain("function chat()");
    expect(MOCKUPS).toContain("window.renderSlide = function (i, immediate)");
  });

  it("örnek arayüzler erişilebilirlik ağacında yinelenmez", () => {
    expect(MOCKUPS).toContain("mock.setAttribute('aria-hidden', 'true')");
    expect(MOCKUPS).toContain("document.documentElement.classList.add('nx-ob-mocked')");
  });
});
