import assert from "node:assert/strict";
import { checkApp } from "./check-app.mjs";

await checkApp(async (page, visit) => {
  await visit("nexus-smart.html");
  await page.evaluate(() => {
    for (const [key,title] of [["nexusCustomAutomations","Otomasyon %80"],["nexusCustomClickRun","Film %40"]]) {
      window.nexusSetItem(key,JSON.stringify([{id:"same",title,desc:"Test",icon:"zap",enabled:true,actions:[]}]));
    }
  });
  for (const [type,container,title] of [["clickrun","custom-clickrun-container","Film %40"],["automation","custom-automations-container","Otomasyon %80"]]) {
    await visit("nexus-smart.html?tab=tab-" + type);
    const card = page.locator("#" + container + " > div").filter({hasText:title}).first();
    await card.waitFor();
    await card.focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/nexus-scenario-settings.html?*");
    assert.equal(await page.locator("#scenario-title-edit").textContent(), title);
  }
},1280);
console.log("verify-smart-detail-flow: PASS");
