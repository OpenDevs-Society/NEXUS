import assert from "node:assert/strict";
import { checkApp } from "./check-app.mjs";

await checkApp(async (page, visit) => {
  await visit("nexus-smart.html");
  await page.evaluate(() => {
    window.nexusSetItem("nexusPairedDevices",JSON.stringify([
      {id:"climate",name:"Salon Klima", protocol:"homeassistant",host:"http://192.0.2.55",caps:["switch","temperature"]},
      {id:"lamp",name:"Salon Işık", protocol:"homeassistant",host:"http://192.0.2.55",caps:["switch","brightness"]}
    ]));
  });
  await page.reload();
  const cards = page.locator("#smart-recommendations-container a");
  await cards.first().waitFor();
  const ids = await cards.evaluateAll(nodes=>nodes.map(n=>new URL(n.href).searchParams.get("id")));
  assert.equal(ids.length,6);
  assert.equal(new Set(ids).size,6);
  assert.deepEqual(ids,await page.evaluate(()=>window.getRecommendedSmartApps(6).map(item=>item.id)));
  assert.ok(await page.locator("#smart-ai-input").isVisible());
  await cards.first().click();
  await page.waitForURL("**/nexus-smart-app-detail.html?*");
  assert.equal(new URL(page.url()).searchParams.get("id"),ids[0]);
});
console.log("verify-smart-recommendations: PASS");
