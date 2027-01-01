// Exercise the packaged application with a synthetic account. No live server,
// credentials, camera access or network requests are required.
import { chromium } from "playwright";
import { join } from "node:path";
import { existsSync, statSync } from "node:fs";
import { insideRoot } from "./script-utils.cjs";
import assert from "node:assert/strict";

export async function checkApp(test, width = 390) {
  const root = join(import.meta.dirname, "..", "www");
  const origin = "http://127.0.0.1:4861";
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ locale: "tr-TR", serviceWorkers: "block", viewport: { width, height: 844 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = insideRoot(root, decodeURIComponent(url.pathname));
      return path && existsSync(path) && statSync(path).isFile() ? route.fulfill({path}) : route.fulfill({status:404});
    });
    await page.addInitScript(() => {
      const user = "qa@nexus.local";
      localStorage.setItem("nexusCurrentUser", user);
      localStorage.setItem(user + "_nexusUserEmail", user);
      localStorage.setItem(user + "_nexusUserName", "QA");
      localStorage.setItem(user + "_nexusNotifSetupDone", "1");
      if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("Test", "NotAllowedError"));
    });
    page.setDefaultTimeout(8000);
    const visit = file => page.goto(origin + "/" + file);
    await test(page, visit);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
