// Exercise the shipped UI without a server, real accounts or external requests.
import assert from "node:assert/strict";
import { join } from "node:path";
import { existsSync, statSync } from "node:fs";
import { chromium } from "playwright";
import { insideRoot } from "./script-utils.cjs";

const origin = "http://127.0.0.1:4860";
const root = join(import.meta.dirname, "..", "www");
const browser = await chromium.launch();
try {
  async function routeLocal(context) {
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = insideRoot(root, decodeURIComponent(url.pathname));
      return path && existsSync(path) && statSync(path).isFile()
        ? route.fulfill({ path })
        : route.fulfill({ status: 404 });
    });
  }
  const ctx = await browser.newContext({
    serviceWorkers: "block",
    locale: "tr-TR",
    hasTouch: true,
  });
  await routeLocal(ctx);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + "/robots.txt");
  async function account(user) {
    await page.evaluate((user) => {
      localStorage.setItem("nexusCurrentUser", user);
      localStorage.setItem(user + "_nexusUserEmail", user);
      localStorage.setItem(user + "_nexusUserName", "QA");
      localStorage.setItem(user + "_nexusNotifSetupDone", "1");
    }, user);
    await page.goto(origin + "/nexus-settings.html");
  }
  await account("setup@nexus.local");
  await page.setViewportSize({width: 1440, height: 900});
  await page.evaluate(() => {
    window.nexusSetItem("nexusPairedDevices", JSON.stringify([
      {id:"pc", host:"http://192.0.2.1", protocol:"wol",name:"PC",caps:["switch","energy"],state:{}},
      {id:"plug", host:"http://192.0.2.2", protocol:"shelly",name:"Test Priz",caps:["switch","energy","powerOn"],state:{}}
    ]));
    window.nexusSetItem("nexusDevicesCollapsed", "true");
    window.nexusSetItem("nexusHousehold", JSON.stringify([{id:"home1",name:"Evim",rooms:["Salon"],members:[]},{id:"home2",name:"Other",rooms:["Ofis"],members:[]}]));
  });
  await page.goto(origin+"/nexus-home.html");
  await page.waitForFunction(()=>document.querySelector("#nx-aside-dev-count")?.textContent==="0");
  assert.equal(await page.locator("#nx-status-strip").isVisible(),false);
  assert.equal(await page.locator("#nx-aside-status-text").textContent(),"Henüz cihaz eklenmedi");
  assert.equal(await page.locator("[id^=dyn-card-paired]").count(),0);
  assert.equal(await page.locator("#home-devices-add-link").isVisible(),true);
  await page.goto(origin+"/nexus-household.html");
  await page.waitForSelector(".nx-rail-stats");
  assert.deepEqual(await page.locator(".nx-rail-stat b").allTextContents(), ["0","1","0"]);
  await page.goto(origin+"/nexus-discover.html");
  const search = page.locator("#discover-search");
  await search.fill("qqqabc829");
  assert.equal(await page.locator(".nx-disc-cat:visible").count(),0);
  assert.equal(await page.locator("#discover-search-clear:visible").count(),1);
  await search.press("Escape");
  assert.ok(await page.locator(".nx-disc-cat:visible").count()>1);
  await page.goto(origin+"/nexus-energy.html");
  assert.equal(await page.locator("[data-strategy]").count(),0);
  await page.evaluate(()=>{
    const ds=window.NX.readDevices();
    ds[1].state.switch=true;
    window.nexusSetItem("nexusPairedDevices",JSON.stringify(ds));
  });
  for (const [strategy, type, value, width] of [["standby-night","time","21:35",390],["power-limit-guard","number","650",1366]]) {
    await page.setViewportSize({width, height:850});
    await page.goto(origin+"/nexus-energy.html");
    await page.locator('[data-strategy="'+strategy+'"]').click();
    await page.waitForURL("**/nexus-energy-strategy.html");
    await page.locator('[data-strategy-action="settings"]').first().click();
    await page.waitForSelector("#sheet-settings.open");
    const field=page.locator("#strategy-trigger");
    assert.equal(await field.getAttribute("type"),type);
    assert.ok((await field.boundingBox()).height >= 48, "Energy settings input is too short");
    await field.fill(value);
    await page.locator("#save-settings-btn").click();
    assert.ok((await page.locator("#settings-status").textContent()).includes(value));
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await page.locator('a[href="nexus-energy-devices.html"]').first().click();
    await page.waitForSelector("[data-energy-toggle]");
    assert.equal(await page.locator("[data-energy-toggle]").count(),1);
    await page.locator("[data-energy-toggle]").click();
    await page.locator("#energy-devices-back").click();
    // Wait for hydration, not just the static checkbox in the incoming HTML.
    await page.waitForURL("**/nexus-energy-strategy.html");
    await page.locator("#strategy-selected").filter({hasText:"Test Priz"}).waitFor();
    await page.locator("#strategy-enabled").focus();
    await page.keyboard.press("Space");
    assert.equal(await page.locator("#strategy-enabled").isChecked(),true);
    const isSaved = () => page.evaluate(() => {
      const title = JSON.parse(window.nexusGetItem("nexusEnergyStrategy")).title;
      const map = JSON.parse(window.nexusGetItem("nexusEnergyEnabledMap") || "{}");
      return map[title] === true;
    });
    assert.equal(await isSaved(),true,strategy+" saved");
    await page.reload();
    await page.locator("#strategy-selected").filter({hasText:"Test Priz"}).waitFor();
    assert.equal(await isSaved(),true,strategy+" persisted");
    assert.equal(await page.locator("#strategy-enabled").isChecked(),true);
    assert.ok((await page.locator("#settings-status").textContent()).includes(value));
  }
  await page.setViewportSize({width:1440,height:900});
  await page.evaluate(()=>{
    const ds=window.NX.readDevices();
    ds[1].state={};
    window.nexusSetItem("nexusEnergyEnabledMap","{}");
    window.nexusSetItem("nexusPairedDevices",JSON.stringify(ds));
  });
  console.log("PASS primary home, search, night and threshold settings");
  await page.goto(origin+"/nexus-skills.html?type=clickrun");
  assert.equal(await page.locator('[data-scene="device"]').count(),0);
  assert.equal(await page.locator("#click-save").isVisible(),false);
  await page.goto(origin+"/nexus-pair.html");
  assert.equal(await page.locator('details a[href^="nexus-device.html?i="]').count(),2);
  await page.evaluate(()=>{
    const ds=window.NX.readDevices();
    ds[0].mac="02:11:22:33:44:55";
    ds[1].state.switch=false;
    window.nexusSetItem("nexusPairedDevices",JSON.stringify(ds));
  });
  await page.goto(origin+"/nexus-skills.html?type=clickrun");
  await page.locator('[data-scene="device"]').click();
  assert.equal(await page.locator("[data-devact]").count(),2);
  assert.equal(await page.locator("[data-devval=off]").count(),0);
  await page.locator("[data-devact=plug]").click();
  await page.locator("[data-devval=off]").click();
  await page.locator("[data-devact=pc]").click();
  assert.equal(await page.locator("[data-devval=off]").count(),0);
  assert.equal(await page.locator("[data-devval=on].is-on").count(),1);
  await page.locator("#click-save").click();
  await page.waitForURL("**/nexus-smart.html?tab=tab-clickrun");
  const action=await page.evaluate(()=>JSON.parse(window.nexusGetItem("nexusCustomClickRun"))[0].actions[0]);
  assert.equal(action.deviceId,"pc");
  assert.equal(action.value,true);
  console.log("PASS home, pending, plug, wake, saved action");
  await account("panels@nexus.local");
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    for (const name of ["home", "smart"]) {
      await page.goto(origin + "/nexus-" + name + ".html");
      await page.getByRole("button", { name: "Hızlı ekle", exact: true }).click();
      const sheet = page.locator("#quick-add-menu.open");
      await sheet.waitFor();
      // A link must accept a tap, even where the fixed tab bar used to cover it.
      await sheet.locator("a").last().click({ trial: true, timeout: 5000 });
      await sheet.getByRole("button", { name: "Kapat" }).click();
      await sheet.waitFor({ state: "hidden" });
    }
    await page.goto(origin + "/nexus-room-scenes.html");
    const label = page.locator(".nx-scene-preview").getByText("Odaklanma", { exact: true });
    await label.waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.ok(await label.evaluate(el => el.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight))));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/nexus-household.html");
  await page.getByRole("button", { name: "Yeni Ev Oluştur" }).first().click();
  await page.locator("#sheet-input").waitFor();
  assert.equal(await page.locator(".nexus-ai-fab:visible").count(), 0);
  await page.goto(origin + "/nexus-device.html");
  await page.locator(".nx-dev-notfound").waitFor();
  assert.equal(await page.locator("#info-btn").isVisible(), false);
  for (const [name, field] of [["cards", "picker"], ["instant-notifications", "notif"]]) {
    await page.goto(origin + "/nexus-" + name + ".html");
    const input = page.locator("#" + field + "-search");
    await input.fill("zzxx");
    await page.locator("#" + field + "-search-clear").click();
    assert.equal(await input.inputValue(), "");
  }
  console.log("PASS quick actions, room labels, household dialog, missing device and search controls");
  await account("rooms@nexus.local");
  await page.goto(origin + "/nexus-scenario-settings.html", { waitUntil: "commit" });
  await page.waitForURL(origin + "/nexus-smart.html");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.evaluate(() => {
    window.nexusSetItem("nexusPairedDevices", JSON.stringify(["Salon", "Ofis", "Mutfak"].map((room, i) => ({
      room, id: "paired-" + i, name: "Lamba <A>", host: "192.0.2." + (i + 1),
      icon: "lightbulb", caps: ["switch", "brightness"], state: { switch: true },
    }))));
  });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(origin + "/nexus-home.html");
    await page.waitForSelector("#dyn-card-paired-2");
    assert.equal(await page.locator(".nx-room-head").count(), 3);
    assert.equal(await page.locator("#dyn-card-paired-2 h3").textContent(), "Lamba <A>");
    assert.doesNotMatch(await page.locator("#dyn-card-paired-2 .nx-dev-state").innerText(), /%/);
    for (const id of ["favorites", "devices"]) {
      const button = page.locator("#" + id + "-toggle-btn");
      const grid = page.locator("#" + await button.getAttribute("aria-controls"));
      await button.click();
      await grid.waitFor({ state: "hidden" });
      assert.equal(await button.getAttribute("aria-expanded"), "false");
      assert.equal(await grid.isVisible(), false);
      await button.click();
      await grid.waitFor({ state: "visible" });
      assert.equal(await button.getAttribute("aria-expanded"), "true");
    }
    await page.evaluate(() => {
      window.nexusHouseholdCloud = { roomGate: () => ["Salon", "Mutfak"] };
      window.NX.LAN_ONLINE[0] = false;
      window.renderNexusDevices();
    });
    assert.equal(await page.locator("#dyn-card-paired-1").count(), 0);
    assert.deepEqual(await page.locator("[data-nx-power]").evaluateAll(nodes => nodes.map(n => n.dataset.nxPower)), ["2"]);
    assert.equal(await page.locator("#nx-aside-dev-count").textContent(), "2");
    assert.equal(await page.locator("#nx-aside-active-count").textContent(), "1");
    assert.match(await page.locator("#nx-aside-status-text").textContent(), /1 cihaz bağlı değil/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  }
  async function checkDensity(value) {
    await page.waitForFunction(
      (value) =>
        (document.documentElement.dataset.nxDensity || "normal") === value &&
        document.querySelector('input[name="nx-density"]:checked')?.value === value,
      value,
    );
    assert.ok(await page.locator(".nx-density").isVisible());
  }
  async function choose(value) {
    await page.locator('input[name="nx-density"][value="' + value + '"]').check();
    await checkDensity(value);
  }
  async function assertSmartEmptyCard() {
    const layout = await page.locator('#tab-smart > [data-purpose="empty-state-card"]').evaluate((card) => {
      const box = (el) => {
        const rect = el.getBoundingClientRect();
        return { x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom };
      };
      const title = card.querySelector("h2");
      const subtitle = card.querySelector("p");
      const cta = card.querySelector("a");
      const cardBox = box(card);
      const titleBox = box(title);
      const subtitleBox = box(subtitle);
      const ctaBox = box(cta);
      const ctaStyle = getComputedStyle(cta);
      const ctaRadii = [
        ctaStyle.borderTopLeftRadius,
        ctaStyle.borderTopRightRadius,
        ctaStyle.borderBottomRightRadius,
        ctaStyle.borderBottomLeftRadius,
      ].map((value) => Number.parseFloat(value));
      const rtl = getComputedStyle(card).direction === "rtl";
      const textAlign = getComputedStyle(title).textAlign;
      const ctaSideNoOverlap = rtl
        ? ctaBox.right <= Math.min(titleBox.x, subtitleBox.x) + 1
        : ctaBox.x >= Math.max(titleBox.right, subtitleBox.right) - 1;
      const ctaBelow = ctaBox.y >= Math.max(titleBox.bottom, subtitleBox.bottom) - 1 &&
        (rtl ? Math.abs(ctaBox.right - titleBox.right) <= 1 : Math.abs(ctaBox.x - titleBox.x) <= 1);
      const ctaVerticalInside = ctaBox.y >= cardBox.y - 1 && ctaBox.bottom <= cardBox.bottom + 1;
      const textWidth = Math.max(titleBox.right - titleBox.x, subtitleBox.right - subtitleBox.x);
      return {
        case: `${document.documentElement.lang || "unknown"} ${innerWidth}px`,
        card: cardBox,
        title: titleBox,
        subtitle: subtitleBox,
        cta: ctaBox,
        sameTextX: Math.abs(titleBox.x - subtitleBox.x) <= 1,
        stacked: subtitleBox.y >= titleBox.bottom - 1,
        direction: rtl ? "rtl" : "ltr",
        textAlign,
        textAlignOk: textAlign === "start" || textAlign === (rtl ? "right" : "left"),
        ctaSideNoOverlap,
        ctaBelow,
        ctaPlacement: ctaVerticalInside && (ctaSideNoOverlap || ctaBelow),
        ctaVerticalInside,
        ctaRadii,
        textWidth,
        textNotSqueezed: innerWidth > 480 || textWidth >= 120,
        pageOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    assert.ok(
      layout.sameTextX &&
        layout.stacked &&
        layout.textAlignOk &&
        layout.ctaPlacement &&
        layout.ctaRadii.every((radius) => Math.abs(radius - 12) <= 0.5) &&
        layout.textNotSqueezed &&
        layout.pageOverflow <= 1,
      `Smart empty card layout: ${JSON.stringify(layout)}`,
    );
  }
  async function assertSmartTabs({ hover = false } = {}) {
    const tabs = page.locator('nav[data-purpose="tabs"]');
    const read = () =>
      tabs.evaluate((nav) => {
        const navStyle = getComputedStyle(nav);
        const navRect = nav.getBoundingClientRect();
        const buttons = [...nav.querySelectorAll("button")];
        const boxes = buttons.map((button) => {
          const rect = button.getBoundingClientRect();
          return { left: rect.left, right: rect.right };
        });
        const contentLeft = navRect.left + Number.parseFloat(navStyle.paddingLeft);
        const contentRight = navRect.right - Number.parseFloat(navStyle.paddingRight);
        const groupLeft = Math.min(...boxes.map((box) => box.left));
        const groupRight = Math.max(...boxes.map((box) => box.right));
        const ctaRadii = [
          document.querySelector('#tab-smart > [data-purpose="empty-state-card"] a'),
          ...document.querySelectorAll('html[data-nx-page="smart"] .nx-empty__cta'),
        ].map((cta) => {
          const style = getComputedStyle(cta);
          return [
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
            style.borderBottomRightRadius,
            style.borderBottomLeftRadius,
          ].map((value) => Number.parseFloat(value));
        });
        return {
          overflow: nav.scrollWidth - nav.clientWidth,
          pageOverflow: document.documentElement.scrollWidth - innerWidth,
          centerDelta: (groupLeft + groupRight - contentLeft - contentRight) / 2,
          hoverMedia: matchMedia("(hover: hover)").matches,
          ctaRadii,
          buttons: buttons.map((button) => {
            const style = getComputedStyle(button);
            const range = document.createRange();
            range.selectNodeContents(button);
            return {
              id: button.id,
              lineCount: range.getClientRects().length,
              clipped: button.scrollWidth > button.clientWidth + 1,
              background: style.backgroundColor,
              radii: [
                style.borderTopLeftRadius,
                style.borderTopRightRadius,
                style.borderBottomRightRadius,
                style.borderBottomLeftRadius,
              ].map((value) => Number.parseFloat(value)),
            };
          }),
        };
      });
    const layout = await read();
    const normalRadii = (button) => button.radii.every((radius) => Math.abs(radius - 12) <= 0.5);
    assert.ok(layout.pageOverflow <= 1, `Smart tabs page overflow: ${JSON.stringify(layout)}`);
    assert.ok(
      layout.buttons.length === 3 &&
        layout.buttons.every((button) => button.lineCount === 1 && !button.clipped && normalRadii(button)),
      `Smart tab labels and button shape: ${JSON.stringify(layout)}`,
    );
    assert.ok(
      layout.buttons.every(
        (button) => button.background !== "transparent" && button.background !== "rgba(0, 0, 0, 0)",
      ),
      `Smart tabs must look like normal buttons: ${JSON.stringify(layout)}`,
    );
    assert.ok(
      layout.ctaRadii.length >= 3 &&
        layout.ctaRadii.every((radii) => radii.every((radius) => Math.abs(radius - 12) <= 0.5)),
      `Smart empty-state CTAs must be normal rectangular buttons: ${JSON.stringify(layout.ctaRadii)}`,
    );
    if (layout.overflow <= 1) {
      assert.ok(
        Math.abs(layout.centerDelta) <= 1.5,
        `Smart tabs group is not centered: ${JSON.stringify(layout)}`,
      );
    } else {
      const reach = await tabs.evaluate(async (nav) => {
        const buttons = [...nav.querySelectorAll("button")];
        const visible = (button) => {
          const box = button.getBoundingClientRect();
          const container = nav.getBoundingClientRect();
          return box.left >= container.left - 1 && box.right <= container.right + 1;
        };
        const reveal = async (button) => {
          button.scrollIntoView({ block: "nearest", inline: "nearest" });
          await new Promise((resolve) => requestAnimationFrame(resolve));
          return visible(button);
        };
        const first = await reveal(buttons[0]);
        const last = await reveal(buttons[buttons.length - 1]);
        return { first, last, pageOverflow: document.documentElement.scrollWidth - innerWidth };
      });
      assert.ok(
        reach.first && reach.last && reach.pageOverflow <= 1,
        `Smart tabs overflow must preserve both ends: ${JSON.stringify({ layout, reach })}`,
      );
    }
    if (hover) {
      const before = layout.buttons[1];
      await page.locator("#btn-tab-clickrun").hover();
      await tabs.evaluate((nav) =>
        Promise.all(nav.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => {}))),
      );
      const after = (await read()).buttons[1];
      assert.ok(normalRadii(after), `Smart tab hover changed the button shape: ${JSON.stringify(after)}`);
      if (layout.hoverMedia) {
        assert.notEqual(after.background, before.background, "Smart tab hover must give normal button feedback");
      }
      await page.mouse.move(0, 0);
    }
    return layout;
  }
  async function assertDesktopHover() {
    const hoverCtx = await browser.newContext({ serviceWorkers: "block", locale: "tr-TR", hasTouch: false });
    try {
      await routeLocal(hoverCtx);
      const hoverPage = await hoverCtx.newPage();
      hoverPage.setDefaultTimeout(15000);
      hoverPage.on("pageerror", (error) => errors.push(error.message));
      await hoverPage.goto(origin + "/robots.txt");
      await hoverPage.evaluate(() => {
        localStorage.setItem("nexusCurrentUser", "a@nexus.local");
        localStorage.setItem("a@nexus.local_nexusUserEmail", "a@nexus.local");
        localStorage.setItem("a@nexus.local_nexusUserName", "QA");
        localStorage.setItem("a@nexus.local_nexusNotifSetupDone", "1");
        localStorage.setItem("nexusLanguage", "tr");
        localStorage.setItem("nexusLanguageManual", "1");
      });
      for (const width of [390, 1280]) {
        await hoverPage.setViewportSize({ width, height: 900 });
        await hoverPage.goto(origin + "/nexus-smart.html");
        await hoverPage.evaluate(() => document.fonts.ready.then(() => true));
        const read = () =>
          hoverPage.evaluate(() => {
            const snapshot = (element) => {
              const style = getComputedStyle(element);
              const rect = element.getBoundingClientRect();
              return {
                background: style.backgroundColor,
                radii: [
                  style.borderTopLeftRadius,
                  style.borderTopRightRadius,
                  style.borderBottomRightRadius,
                  style.borderBottomLeftRadius,
                ].map((value) => Number.parseFloat(value)),
                width: rect.width,
                height: rect.height,
              };
            };
            return {
              hoverMedia: matchMedia("(hover: hover)").matches,
              tab: snapshot(document.getElementById("btn-tab-clickrun")),
              cta: snapshot(document.querySelector('#tab-smart > [data-purpose="empty-state-card"] a')),
            };
          });
        const before = await read();
        assert.ok(before.hoverMedia, `Desktop hover media missing at ${width}px`);
        await hoverPage.locator("#btn-tab-clickrun").hover();
        await hoverPage.locator('nav[data-purpose="tabs"]').evaluate((nav) =>
          Promise.all(nav.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => {}))),
        );
        const after = await read();
        assert.notEqual(after.tab.background, before.tab.background, `Tab hover feedback missing at ${width}px`);
        assert.deepEqual(after.tab.radii, [12, 12, 12, 12]);
        assert.ok(Math.abs(after.tab.width - before.tab.width) <= 0.5 && Math.abs(after.tab.height - before.tab.height) <= 0.5);
        const ctaBefore = after.cta;
        const cta = hoverPage.locator('#tab-smart > [data-purpose="empty-state-card"] a');
        await cta.hover();
        await cta.evaluate((element) =>
          Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => {}))),
        );
        const ctaAfter = (await read()).cta;
        assert.notEqual(ctaAfter.background, ctaBefore.background, `CTA hover feedback missing at ${width}px`);
        assert.deepEqual(ctaAfter.radii, [12, 12, 12, 12]);
        assert.ok(Math.abs(ctaAfter.width - ctaBefore.width) <= 0.5 && Math.abs(ctaAfter.height - ctaBefore.height) <= 0.5);
      }
    } finally {
      await hoverCtx.close();
    }
  }
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await account("a@nexus.local");
    for (const [name, prefix] of [
      ["settings", "settings"],
      ["instant-notifications", "notif"],
    ]) {
      if (prefix === "notif") await page.goto(origin + "/nexus-" + name + ".html");
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const gap = await page.evaluate((prefix) => {
        const search = document.getElementById(prefix + "-search");
        const tab = document.querySelector("#" + prefix + "-jump button");
        return tab.getBoundingClientRect().top - search.getBoundingClientRect().bottom;
      }, prefix);
      console.log(width, name, "search gap", gap);
      assert.ok(gap >= 6 && gap <= 16);
      if (process.env.NEXUS_UI_PREVIEW)
        await page.screenshot({ path: join(process.env.NEXUS_UI_PREVIEW, name + width + ".png") });
    }
    await page.goto(origin + "/nexus-smart.html");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await assertSmartEmptyCard();
    const tabs = page.locator('nav[data-purpose="tabs"]');
    assert.equal(await page.locator("#btn-tab-clickrun").innerText(), "Tıkla ve çalıştır");
    for (const id of ["smart", "clickrun", "automation"]) {
      await page.locator("#btn-tab-" + id).click();
      const delta = await tabs.evaluate((nav) => nav.scrollWidth - nav.clientWidth);
      console.log(width, id, "tabs overflow", delta);
      assert.ok(delta <= 1);
      assert.ok(
        await tabs.locator("button").evaluateAll(
          (buttons) =>
            buttons.length === 3 &&
            buttons.every((b) => {
              const range = document.createRange();
              range.selectNodeContents(b);
              return range.getClientRects().length === 1 && b.scrollWidth <= b.clientWidth + 1;
            }),
        ),
      );
      await assertSmartTabs({ hover: id === "clickrun" && width === 390 });
      if (id === "clickrun" && process.env.NEXUS_UI_PREVIEW) {
        await tabs.evaluate((nav) =>
          Promise.all(nav.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))),
        );
        await page.screenshot({
          path: join(process.env.NEXUS_UI_PREVIEW, "smart" + width + ".png"),
        });
      }
    }
  }
  for (const [language, label] of [
    ["tr", "Tıkla ve çalıştır"],
    ["en", "Tap to run"],
    ["de", "Zum Ausführen tippen"],
    ["es", "Toca para ejecutar"],
  ]) {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.evaluate((language) => {
      localStorage.setItem("nexusLanguage", language);
      localStorage.setItem("nexusLanguageManual", "1");
    }, language);
    await page.goto(origin + "/nexus-smart.html");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await assertSmartEmptyCard();
    const tabs = page.locator('nav[data-purpose="tabs"]');
    assert.equal(await page.locator("#btn-tab-clickrun").innerText(), label);
    const layout = await tabs.evaluate((nav) => ({
      overflow: nav.scrollWidth - nav.clientWidth,
      pageOverflow: document.documentElement.scrollWidth - innerWidth,
      viewport: innerWidth,
      rootFont: getComputedStyle(document.documentElement).fontSize,
      labels: [...nav.querySelectorAll("button")].map((button) => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return {
          lineCount: range.getClientRects().length,
          clipped: button.scrollWidth > button.clientWidth + 1,
          label: button.innerText,
          fontSize: getComputedStyle(button).fontSize,
          textWidth: Math.ceil(range.getBoundingClientRect().width),
          width: button.clientWidth,
          padding: getComputedStyle(button).paddingInline,
        };
      }),
    }));
    console.log(language, "smart tab layout", layout);
    assert.ok(layout.overflow <= 1);
    assert.ok(layout.pageOverflow <= 1);
    assert.ok(
      layout.labels.length === 3 &&
        layout.labels.every((item) => item.lineCount === 1 && !item.clipped),
    );
    await assertSmartTabs({ hover: language === "en" });
  }
  for (const direction of ["ltr", "rtl"]) {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.evaluate(() => {
      localStorage.setItem("nexusLanguage", "tr");
      localStorage.setItem("nexusLanguageManual", "1");
    });
    await page.goto(origin + "/nexus-smart.html");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.evaluate((direction) => {
      document.documentElement.dir = direction;
      const labels = [
        "Uygulamalar ve tüm ev cihazları",
        "Tıkla ve çalıştır otomasyon senaryoları",
        "Otomasyonlar ve zamanlanmış görevler",
      ];
      document.querySelectorAll('nav[data-purpose="tabs"] > button').forEach((button, index) => {
        button.textContent = labels[index];
      });
    }, direction);
    const stressed = await assertSmartTabs();
    assert.ok(stressed.overflow > 1, `Smart tabs stress case must exercise scrolling: ${direction}`);
  }
  for (const width of [480, 481, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await account("a@nexus.local");
    await page.goto(origin + "/nexus-smart.html");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await assertSmartEmptyCard();
    for (const id of ["smart", "clickrun", "automation"]) {
      await page.locator("#btn-tab-" + id).click();
      await assertSmartTabs();
    }
  }
  for (const language of ["ar", "fa", "he", "ur"]) {
    for (const width of [320, 481, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((language) => {
        localStorage.setItem("nexusLanguage", language);
        localStorage.setItem("nexusLanguageManual", "1");
      }, language);
      await page.goto(origin + "/nexus-smart.html");
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await assertSmartEmptyCard();
      await assertSmartTabs();
    }
  }
  await page.evaluate(() => {
    localStorage.setItem("nexusLanguage", "tr");
    localStorage.setItem("nexusLanguageManual", "1");
  });
  await assertDesktopHover();
  for (const [width, height, columns] of [
    [390, 844, 1],
    [768, 1024, 2],
    [1920, 1080, 3],
  ]) {
    await page.setViewportSize({ width, height });
    await account("a@nexus.local");
    for (const value of ["compact", "roomy", "normal"]) {
      await choose(value);
      await page.reload();
      await checkDensity(value);
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const layout = await page.evaluate(() => ({
        columns:
          Number.parseInt(
            getComputedStyle(document.querySelector(".nx-settings-masonry")).columnCount,
          ) || 1,
        overflow: document.documentElement.scrollWidth - innerWidth,
      }));
      const loadMs = await page.evaluate(() =>
        Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),
      );
      console.log(width, value, layout, { loadMs });
      assert.equal(layout.columns, columns);
      assert.ok(layout.overflow <= 1);
    }
    if (width === 390) {
      const input = page.locator("#settings-search");
      const bar = page.locator("#settings-jump");
      await bar.waitFor({ state: "visible" });
      const first = bar.locator('[role="tab"]').first();
      assert.ok((await first.boundingBox()).height >= 44);
      await first.press("ArrowRight");
      assert.equal(await bar.locator(":focus").getAttribute("aria-selected"), "true");
      assert.equal(await bar.locator(":focus").getAttribute("data-filter"), "account");
      await bar.locator(":focus").press("Home");
      assert.equal(await first.getAttribute("aria-selected"), "true");
      const term = await page.locator(".nx-density legend").innerText();
      assert.ok(term.trim());
      await input.fill(term);
      await bar.waitFor({ state: "hidden" });
      await checkDensity("normal");
      await input.fill("");
      await bar.waitFor({ state: "visible" });
    }
  }
  await choose("compact");
  await page.reload();
  await checkDensity("compact");
  await account("b@nexus.local");
  await checkDensity("normal");
  await choose("roomy");
  await account("a@nexus.local");
  await checkDensity("compact");
  const backup = await page.evaluate(() => {
    window.nexusSetItem(
      "nexusCustomAutomations",
      JSON.stringify([{ id: "qa-restore", enabled: false }]),
    );
    window.nexusSetItem(
      "nexusPairedDevices",
      JSON.stringify([
        { name: "QA", host: "http://192.0.2.1", options: { localKey: "qa-private" } },
      ]),
    );
    return window.nexusCloud.exportBackup();
  });
  assert.ok(!JSON.stringify(backup).includes("qa-private"));
  assert.ok(!Object.hasOwn(backup.keys, "nexusDensity"));
  await account("restore@nexus.local");
  const restored = await page.evaluate((backup) => {
    const first = window.nexusCloud.importBackup(backup);
    const second = window.nexusCloud.importBackup(backup);
    return [
      first.devices,
      second.devices,
      window.nexusGetItem("nexusUserEmail"),
      JSON.parse(window.nexusGetItem("nexusCustomAutomations"))[0].id,
    ];
  }, backup);
  assert.deepEqual(restored, [1, 0, "restore@nexus.local", "qa-restore"]);
  await account("a@nexus.local");
  const violations = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && /content security policy/i.test(msg.text()))
      violations.push(msg.text());
  });
  await page.goto(origin + "/nexus-profile.html");
  await page.waitForFunction(() => document.getElementById("profile-name")?.textContent === "QA");
  assert.deepEqual(violations, []);
  assert.ok(!(await page.locator("script:not([src])").count()));
  await page.goto(origin + "/nexus-account-security.html");
  const toggle = page.locator('button[aria-controls="password-section"]');
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  await toggle.click();
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  const panel = page.locator("#password-section");
  await panel.waitFor({ state: "visible" });
  assert.equal(
    await panel.evaluate((el) => getComputedStyle(el.closest("section")).gridColumn),
    "2 / -1",
  );
  await page.goto(origin + "/nexus-settings.html?preview=1");
  await choose("roomy");
  assert.equal(await page.evaluate(() => sessionStorage.getItem("nxp_nexusDensity")), "roomy");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("a@nexus.local_nexusDensity")),
    "compact",
  );
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(origin + "/nexus-program.html");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForTimeout(1800);
  const programHeader = await page.evaluate(() => {
    const header = document.querySelector("body > header");
    const title = document.querySelector("h2");
    const head = header.getBoundingClientRect();
    const heading = title.getBoundingClientRect();
    return {
      headerBottom: Math.round(head.bottom),
      titleTop: Math.round(heading.top),
      headerTransform: getComputedStyle(header).transform,
    };
  });
  console.log("landscape DND program header", programHeader);
  assert.ok(
    programHeader.titleTop >= programHeader.headerBottom - 3 || programHeader.headerBottom <= 0,
  );
  assert.deepEqual(errors, []);
  console.log("PASS layout, search, reload, account and preview isolation");
} finally {
  await browser.close();
}
