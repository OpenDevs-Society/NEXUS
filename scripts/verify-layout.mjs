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
  const ctx = await browser.newContext({
    serviceWorkers: "block",
    locale: "tr-TR",
    hasTouch: true,
  });
  await ctx.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = insideRoot(root, decodeURIComponent(url.pathname));
    return path && existsSync(path) && statSync(path).isFile()
      ? route.fulfill({ path })
      : route.fulfill({ status: 404 });
  });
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
      const rtl = getComputedStyle(card).direction === "rtl";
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
        ctaSideNoOverlap,
        ctaBelow,
        ctaPlacement: ctaVerticalInside && (ctaSideNoOverlap || ctaBelow),
        ctaVerticalInside,
        textWidth,
        textNotSqueezed: innerWidth > 480 || textWidth >= 120,
        pageOverflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    assert.ok(
      layout.sameTextX && layout.stacked && layout.ctaPlacement && layout.textNotSqueezed && layout.pageOverflow <= 1,
      `Smart empty card layout: ${JSON.stringify(layout)}`,
    );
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
  }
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
