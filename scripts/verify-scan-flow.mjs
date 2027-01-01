import assert from "node:assert/strict";
import { checkApp } from "./check-app.mjs";

await checkApp(async (page, visit) => {
  await visit("nexus-scan.html");
  assert.equal(await page.locator("#camera-preview").count(), 1);
  assert.equal(await page.locator("#code-sheet").count(), 0);
  assert.ok(await page.evaluate(() => typeof window.jsQR === "function"));
  await page.locator('a[href="nexus-setup-code.html"]').first().click();
  await page.waitForURL("**/nexus-setup-code.html");
  assert.ok(await page.locator("#verify-btn").isVisible());
  assert.ok(await page.locator('a[href="nexus-scan.html"]').count());
});
console.log("verify-scan-flow: PASS");
