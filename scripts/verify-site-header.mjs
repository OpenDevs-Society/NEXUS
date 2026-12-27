// Pazarlama sitesi header geometrisi: 68 dil × beş viewport.
// Gerçek generated CSS/HTML kullanılır; dış HTTPS istekleri deterministik fixture'a alınır.
// JSON kanıtı için: NEXUS_HEADER_AUDIT_JSON=/path/results.json node scripts/verify-site-header.mjs
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PUB = path.join(ROOT, "www", "public");
const RESULT = process.env.NEXUS_HEADER_AUDIT_JSON || "";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { getSiteLanguages } = await import(
  pathToFileURL(path.join(ROOT, "scripts", "site-content.mjs")).href
);
const appVersion = JSON.parse(
  fs.readFileSync(path.join(ROOT, "desktop", "package.json"), "utf8"),
).version;
const css = fs.readFileSync(path.join(ROOT, "scripts", "site-styles.css"), "utf8");
const compact = css.match(/@media \(min-width: 960px\) and \(max-width: 1699px\) \{([\s\S]*?)\n\}/);
if (!compact) throw new Error("Compact header media rule missing");
const affected = [
  ...new Set([...compact[1].matchAll(/:lang\(([^)]+)\) \.nav(?!-)/g)].map((match) => match[1])),
].sort();
if (!affected.length) throw new Error("No scoped header languages found");
for (const lang of affected) {
  if (
    !compact[1].includes(`:lang(${lang}) .nav-mobile`) ||
    !compact[1].includes(`:lang(${lang}) .nav-controls`)
  ) {
    throw new Error(`Incomplete compact header rules for ${lang}`);
  }
  if (!css.includes(`:lang(${lang}) .hd .wrap`))
    throw new Error(`Missing full-width header rule for ${lang}`);
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
};

async function startServer() {
  const csp = fs
    .readFileSync(path.join(PUB, "_headers"), "utf8")
    .match(/Content-Security-Policy:\s*([^\n]+)/i)[1]
    .trim();
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      pathname = url.pathname;
    }
    const headers = {
      "Content-Security-Policy": csp,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };
    if (pathname === "/favicon.ico") {
      res.writeHead(204, headers);
      res.end();
      return;
    }
    let relative = pathname;
    if (relative.endsWith("/")) relative += "index.html";
    const file = path.resolve(PUB, `.${relative}`);
    if (file !== PUB && !file.startsWith(PUB + path.sep)) {
      res.writeHead(403, headers);
      res.end("forbidden");
      return;
    }
    fs.readFile(file, (error, body) => {
      if (error) {
        res.writeHead(404, { ...headers, "Content-Type": "text/plain; charset=utf-8" });
        res.end("not found");
        return;
      }
      res.writeHead(200, {
        ...headers,
        "Content-Type": contentTypes[path.extname(file)] || "application/octet-stream",
      });
      res.end(body);
    });
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

async function main() {
  const languages = getSiteLanguages();
  const local = await startServer();
  let browser;
  const measurements = [];
  const probeErrors = [];
  const displayIssues = [];
  try {
    browser = await chromium.launch({ headless: true });
    for (const viewport of [
      { name: "mobile-390", width: 390, height: 844, mobile: true },
      { name: "tablet-820", width: 820, height: 1180, mobile: false },
      { name: "desktop-1280", width: 1280, height: 900, mobile: false },
      { name: "desktop-1600", width: 1600, height: 1000, mobile: false },
      { name: "desktop-1920", width: 1920, height: 1080, mobile: false },
    ]) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.mobile,
        hasTouch: viewport.mobile,
        reducedMotion: "reduce",
        colorScheme: "light",
      });
      await context.addInitScript(() => {
        try {
          localStorage.setItem("nx-site-theme", "light");
        } catch (error) {}
      });
      await context.route(/^https:\/\//, async (route) => {
        const url = route.request().url();
        const known = url === "https://api.github.com/repos/Enard52/nexus-releases/releases/latest";
        if (!known) probeErrors.push(`unexpected external ${url}`);
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          headers: { "Access-Control-Allow-Origin": "*" },
          body: known ? JSON.stringify({ tag_name: `v${appVersion}` }) : "{}",
        });
      });
      const page = await context.newPage();
      let current = "";
      page.on("pageerror", (error) => probeErrors.push(`${current}: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error")
          probeErrors.push(`${current}: ${message.text()} @ ${JSON.stringify(message.location())}`);
      });
      page.on("response", (response) => {
        if (response.url().startsWith(local.base) && response.status() >= 400) {
          probeErrors.push(`${current}: HTTP ${response.status()} ${response.url()}`);
        }
      });
      for (const lang of languages) {
        current = `${viewport.name}/${lang}`;
        const relative = lang === "en" ? "/index.html" : `/${lang}/index.html`;
        // Bir sonraki navigasyonun fetch/lazy-image isteklerini iptal edip yanıltıcı
        // ERR_NETWORK_IO_SUSPENDED console kaydı üretmemesi için ağı gerçekten bitir.
        await page.goto(local.base + relative, { waitUntil: "networkidle", timeout: 20000 });
        await page.evaluate(async () => {
          if (document.fonts) await document.fonts.ready;
        });
        const measurement = await page.evaluate(() => {
          const usable = document.documentElement.clientWidth;
          const wrapElement = document.querySelector(".hd .wrap");
          const wrap = wrapElement.getBoundingClientRect();
          const selectors = {
            logo: ".hd .logo",
            nav: ".hd .nav",
            navMobile: ".hd .nav-mobile",
            controls: ".hd .nav-controls",
            github: ".hd .gh-link",
            language: ".hd .lang-switch",
            auth: ".hd .nx-auth-btn",
            theme: ".hd .theme-t",
          };
          const boxes = {};
          for (const [name, selector] of Object.entries(selectors)) {
            const element = document.querySelector(selector);
            if (!element) {
              boxes[name] = null;
              continue;
            }
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            const visible =
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              rect.width > 0 &&
              rect.height > 0;
            boxes[name] = {
              left: Math.round(rect.left * 100) / 100,
              right: Math.round(rect.right * 100) / 100,
              top: Math.round(rect.top * 100) / 100,
              bottom: Math.round(rect.bottom * 100) / 100,
              width: Math.round(rect.width * 100) / 100,
              height: Math.round(rect.height * 100) / 100,
              display: style.display,
              visible,
              outsideViewport: visible && (rect.left < -0.5 || rect.right > usable + 0.5),
              outsideWrap:
                visible && (rect.left < wrap.left - 0.5 || rect.right > wrap.right + 0.5),
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
            };
          }
          const overlaps = [];
          const top = ["logo", "nav", "controls"];
          for (let i = 0; i < top.length; i++)
            for (let j = i + 1; j < top.length; j++) {
              const a = boxes[top[i]],
                b = boxes[top[j]];
              if (!a || !b || !a.visible || !b.visible) continue;
              const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (width > 1 && height > 1) {
                overlaps.push({
                  pair: `${top[i]}/${top[j]}`,
                  width: Math.round(width * 100) / 100,
                  height: Math.round(height * 100) / 100,
                });
              }
            }
          return {
            innerWidth,
            usable,
            documentWidth: document.documentElement.scrollWidth,
            wrap: {
              left: wrap.left,
              right: wrap.right,
              width: wrap.width,
              scrollWidth: wrapElement.scrollWidth,
              clientWidth: wrapElement.clientWidth,
              maxWidth: getComputedStyle(wrapElement).maxWidth,
            },
            boxes,
            overlaps,
          };
        });
        const outsideViewport = Object.entries(measurement.boxes)
          .filter(([, box]) => box && box.outsideViewport)
          .map(([name]) => name);
        const outsideWrap = Object.entries(measurement.boxes)
          .filter(([, box]) => box && box.outsideWrap)
          .map(([name]) => name);
        if (affected.includes(lang) && viewport.width >= 960) {
          if (viewport.width < 1700) {
            if (
              measurement.boxes.nav.display !== "none" ||
              measurement.boxes.navMobile.display === "none"
            ) {
              displayIssues.push(`${current}: compact nav rule did not apply`);
            }
          } else if (
            measurement.boxes.nav.display === "none" ||
            measurement.boxes.navMobile.display !== "none" ||
            measurement.wrap.maxWidth !== "none"
          ) {
            displayIssues.push(`${current}: full nav/wrap rule did not apply`);
          }
        }
        measurements.push({
          viewport: viewport.name,
          lang,
          ...measurement,
          outsideViewport,
          outsideWrap,
        });
      }
      await context.close();
      const count = measurements.filter((item) => item.viewport === viewport.name).length;
      console.log(`✓ ${viewport.name}: ${count} ölçüm tamam`);
    }

    const findings = measurements.filter(
      (item) => item.outsideViewport.length || item.outsideWrap.length || item.overlaps.length,
    );
    for (const item of findings) {
      console.error(
        `✗ ${item.viewport}/${item.lang}: viewport=[${item.outsideViewport}] wrap=[${item.outsideWrap}] overlaps=${JSON.stringify(item.overlaps)}`,
      );
    }
    for (const issue of displayIssues) console.error(`✗ ${issue}`);
    for (const error of probeErrors) console.error(`✗ ${error}`);
    const summary = {
      languages: languages.length,
      affectedLanguages: affected,
      measurements: measurements.length,
      findings: findings.length,
      displayIssues,
      probeErrors,
      byViewport: Object.fromEntries(
        [...new Set(measurements.map((item) => item.viewport))].map((viewport) => [
          viewport,
          findings.filter((item) => item.viewport === viewport).length,
        ]),
      ),
    };
    if (RESULT)
      fs.writeFileSync(RESULT, JSON.stringify({ summary, measurements }, null, 2), "utf8");
    if (findings.length || displayIssues.length || probeErrors.length) {
      console.error(
        `HEADER AUDIT FAILED ✗ (${measurements.length} ölçüm, ${findings.length} bulgu)`,
      );
      process.exitCode = 1;
    } else {
      console.log(`HEADER AUDIT PASSED ✓ (${measurements.length} ölçüm, 0 bulgu)`);
    }
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => local.server.close(resolve));
  }
}

main().catch((error) => {
  console.error((error && error.stack) || error);
  process.exitCode = 1;
});
