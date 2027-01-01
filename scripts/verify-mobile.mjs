import assert from "node:assert/strict";
import { checkApp } from "./check-app.mjs";

await checkApp(async (page, visit) => {
  for (const file of ["nexus-home.html","nexus-smart.html","nexus-discover.html","nexus-energy.html","nexus-settings.html"]) {
    await visit(file);
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true,file);
    assert.ok(await page.locator("main").first().isVisible(), file);
    assert.equal(await page.locator(".nx-rail:visible").count(),0,file);
  }
});
console.log("verify-mobile: PASS");
