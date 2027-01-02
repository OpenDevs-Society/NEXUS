import assert from "node:assert/strict";
import { checkApp } from "./check-app.mjs";

await checkApp(async (page, visit) => {
  await visit("nexus-smart.html");
  await page.evaluate(() => {
    for (const [key, title] of [
      ["nexusCustomAutomations", "Otomasyon %80"],
      ["nexusCustomClickRun", "Film %40"],
    ]) {
      window.nexusSetItem(
        key,
        JSON.stringify([
          { id: "same", title, desc: "Test", icon: "zap", enabled: true, actions: [] },
        ]),
      );
    }
  });
  for (const key of ["Enter", "Space"]) {
    for (const [type, container, title] of [
      ["clickrun", "custom-clickrun-container", "Film %40"],
      ["automation", "custom-automations-container", "Otomasyon %80"],
    ]) {
      await visit("nexus-smart.html?tab=tab-" + type);
      const card = page
        .locator("#" + container + " > div")
        .filter({ hasText: title })
        .first();
      await card.waitFor();
      await card.evaluate((el) => {
        sessionStorage.setItem("cardClicks", "0");
        el.addEventListener("click", () => {
          sessionStorage.setItem(
            "cardClicks",
            String(Number(sessionStorage.getItem("cardClicks")) + 1),
          );
        });
      });
      await card.focus();
      await Promise.all([
        page.waitForURL("**/nexus-scenario-settings.html?*"),
        page.keyboard.press(key),
      ]);
      assert.equal(
        await page.evaluate(() => sessionStorage.getItem("cardClicks")),
        "1",
        type + " " + key,
      );
      assert.equal(await page.locator("#scenario-title-edit").textContent(), title);
    }
    await visit("nexus-smart.html?tab=tab-automation");
    await page.locator("[data-ai-smart-input]").focus();
    await Promise.all([
      page.waitForURL("**/nexus-chat.html?type=automation"),
      page.keyboard.press(key),
    ]);
    assert.equal(await page.locator("#chat-input").inputValue(), "");
  }
}, 1280);
console.log("verify-smart-detail-flow: PASS");
