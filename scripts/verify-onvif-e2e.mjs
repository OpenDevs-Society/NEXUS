// ONVIF snapshot browser E2E: real Chromium + real loopback HTTP, no external service.
// Usage: node scripts/verify-onvif-e2e.mjs
// This is a protocol/UI check, NOT real-camera certification. RTSP live view and
// HTTP Digest-only authentication are intentionally outside this vertical slice.
import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WWW = path.join(ROOT, "www");
const USER = "qa@nexus.local";
const OUT = path.join(tmpdir(), "nexus-onvif-browser-e2e.json");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};
const envelope = (body) =>
  `<?xml version="1.0"?><s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope"><s:Body>${body}</s:Body></s:Envelope>`;
const listen = (server) => new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const close = (server) =>
  new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  });

async function main() {
  const browser = await chromium.launch({ headless: true });
  let staticServer, cameraServer, context;
  const result = { passed: false, pageErrors: [], cspErrors: [], checks: {} };
  try {
    const setupPage = await browser.newPage();
    const jpegBase64 = await setupPage.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 2;
      canvas.height = 2;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ff0000";
      ctx.fillRect(0, 0, 2, 2);
      return canvas.toDataURL("image/jpeg", 0.9).split(",")[1];
    });
    await setupPage.close();
    const jpeg = Buffer.from(jpegBase64, "base64");
    if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error("Canvas JPEG üretilemedi");

    staticServer = http.createServer((req, res) => {
      const pathname = decodeURIComponent(new URL(req.url, "http://local").pathname);
      if (pathname === "/cloud-config.js") {
        res.writeHead(200, { "content-type": "text/javascript" });
        res.end('window.NEXUS_CLOUD = { url: "", anonKey: "" };');
        return;
      }
      const file = path.resolve(WWW, "." + pathname);
      if (
        !file.startsWith(WWW + path.sep) ||
        !fs.existsSync(file) ||
        fs.statSync(file).isDirectory()
      ) {
        res.writeHead(404);
        res.end("not found");
        return;
      }
      res.writeHead(200, {
        "content-type": MIME[path.extname(file)] || "application/octet-stream",
      });
      res.end(fs.readFileSync(file));
    });
    await listen(staticServer);
    const staticOrigin = `http://127.0.0.1:${staticServer.address().port}`;

    const cameraRequests = [];
    let cameraOrigin = "";
    const expectedAuth = `Basic ${Buffer.from("user:pass").toString("base64")}`;
    cameraServer = http.createServer(async (req, res) => {
      const cors = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Authorization, Content-Type, SOAPAction, Accept",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      };
      if (req.method === "OPTIONS") {
        res.writeHead(204, cors);
        res.end();
        return;
      }
      let body = "";
      for await (const chunk of req) body += chunk;
      const action = String(req.headers.soapaction || "")
        .replace(/"/g, "")
        .split("/")
        .pop();
      cameraRequests.push({ method: req.method, url: req.url, action });
      if (req.headers.authorization !== expectedAuth) {
        res.writeHead(401, cors);
        res.end();
        return;
      }
      if (req.method === "GET" && req.url === "/snapshot.jpg?channel=1") {
        res.writeHead(200, { ...cors, "content-type": "image/jpeg" });
        res.end(jpeg);
        return;
      }
      let text = "";
      if (action === "GetDeviceInformation")
        text = envelope(
          '<tds:GetDeviceInformationResponse xmlns:tds="http://www.onvif.org/ver10/device/wsdl"><tds:Manufacturer>Browser</tds:Manufacturer><tds:Model>Loopback Cam</tds:Model></tds:GetDeviceInformationResponse>',
        );
      else if (action === "GetCapabilities")
        text = envelope(
          `<tds:GetCapabilitiesResponse xmlns:tds="http://www.onvif.org/ver10/device/wsdl" xmlns:tt="http://www.onvif.org/ver10/schema"><tds:Capabilities><tt:Media><tt:XAddr>${cameraOrigin}/onvif/media_service</tt:XAddr></tt:Media></tds:Capabilities></tds:GetCapabilitiesResponse>`,
        );
      else if (action === "GetProfiles")
        text = envelope(
          '<trt:GetProfilesResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl"><trt:Profiles token="browser-profile"></trt:Profiles></trt:GetProfilesResponse>',
        );
      else if (action === "GetSnapshotUri")
        text = envelope(
          `<trt:GetSnapshotUriResponse xmlns:trt="http://www.onvif.org/ver10/media/wsdl"><trt:MediaUri><trt:Uri>${cameraOrigin}/snapshot.jpg?channel=1</trt:Uri></trt:MediaUri></trt:GetSnapshotUriResponse>`,
        );
      res.writeHead(action ? 200 : 404, { ...cors, "content-type": "application/soap+xml" });
      res.end(text);
    });
    await listen(cameraServer);
    cameraOrigin = `http://127.0.0.1:${cameraServer.address().port}`;

    context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript((user) => {
      localStorage.setItem("nexusCurrentUser", user);
      localStorage.setItem(user + "_nexusUserEmail", user);
      localStorage.setItem(user + "_nexusUserName", "QA");
      localStorage.setItem(user + "_nexusNotifSetupDone", "1");
      localStorage.setItem("nexusLanguage", "tr");
      localStorage.setItem("nexusLanguageManual", "1");
    }, USER);
    await context.route(/^https?:\/\//, (route) => {
      const url = route.request().url();
      if (url.startsWith(staticOrigin) || url.startsWith(cameraOrigin)) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    page.on("pageerror", (error) => result.pageErrors.push(error.message));
    page.on("console", (message) => {
      if (/content security policy|refused to (script|connect|load)/i.test(message.text()))
        result.cspErrors.push(message.text());
    });

    await page.goto(`${staticOrigin}/nexus-pair.html`, { waitUntil: "load" });
    await page.locator("#onvif-direct-host").waitFor({ state: "visible" });
    await page.fill("#onvif-direct-host", cameraOrigin);
    await page.fill("#onvif-direct-username", "user");
    await page.fill("#onvif-direct-password", "pass");
    await page.click("#onvif-direct-connect-btn");
    await page
      .locator('[data-pair-action="add-onvif-device"]')
      .waitFor({ state: "visible", timeout: 15000 });
    result.checks.passwordClearedAfterDiscovery =
      (await page.inputValue("#onvif-direct-password")) === "";
    await page.click('[data-pair-action="add-onvif-device"]');
    await page.waitForFunction(() =>
      document.querySelector("#onvif-direct-status")?.textContent.includes("Kamera eklendi"),
    );

    const stored = await page.evaluate((user) => {
      const devices = JSON.parse(localStorage.getItem(user + "_nexusPairedDevices") || "[]");
      const secrets = JSON.parse(localStorage.getItem(user + "_nexusLanSecrets") || "{}");
      return { devices, secrets };
    }, USER);
    const record = stored.devices.find((device) => device.protocol === "onvif");
    result.checks.pairedOnce =
      stored.devices.filter((device) => device.protocol === "onvif").length === 1;
    result.checks.recordHasSnapshot =
      !!record && record.options.snapshotUri === `${cameraOrigin}/snapshot.jpg?channel=1`;
    result.checks.recordHasNoCredentials =
      !!record &&
      !JSON.stringify(record).includes("pass") &&
      !JSON.stringify(record).includes("onvifUser");
    result.checks.secretStoreHasCredentials =
      !!record &&
      stored.secrets[record.id]?.onvifUser === "user" &&
      stored.secrets[record.id]?.onvifPass === "pass";

    await page.goto(`${staticOrigin}/nexus-multi-video.html`, { waitUntil: "load" });
    await page.waitForFunction(
      () => {
        const img = document.querySelector("img[data-snap]");
        const label = document.querySelector("[data-snap-label]");
        return (
          img &&
          !img.classList.contains("hidden") &&
          img.naturalWidth === 2 &&
          label?.textContent === "Canlı anlık görüntü"
        );
      },
      null,
      { timeout: 15000 },
    );
    result.checks.jpeg = await page.evaluate(() => {
      const img = document.querySelector("img[data-snap]");
      return {
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        blob: img.src.startsWith("blob:"),
        label: document.querySelector("[data-snap-label]").textContent,
      };
    });
    const getsBeforePrivacy = cameraRequests.filter((request) => request.method === "GET").length;
    await page.evaluate((user) => {
      const key = user + "_nexusPairedDevices";
      const devices = JSON.parse(localStorage.getItem(key) || "[]");
      devices[0].fields = { ...(devices[0].fields || {}), privacy: true };
      localStorage.setItem(key, JSON.stringify(devices));
    }, USER);
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(800);
    result.checks.privacyLabel = await page
      .locator("body")
      .innerText()
      .then((text) => text.includes("GİZLİLİK MODU"));
    result.checks.privacyGetDelta =
      cameraRequests.filter((request) => request.method === "GET").length - getsBeforePrivacy;
    result.checks.soapActions = cameraRequests
      .filter((request) => request.method === "POST")
      .map((request) => request.action);
    result.checks.passed =
      result.checks.pairedOnce &&
      result.checks.recordHasSnapshot &&
      result.checks.recordHasNoCredentials &&
      result.checks.secretStoreHasCredentials &&
      result.checks.passwordClearedAfterDiscovery &&
      result.checks.jpeg.naturalWidth === 2 &&
      result.checks.jpeg.blob &&
      result.checks.privacyLabel &&
      result.checks.privacyGetDelta === 0 &&
      result.pageErrors.length === 0 &&
      result.cspErrors.length === 0;
    result.passed = result.checks.passed;
  } catch (error) {
    result.error = error.stack || String(error);
  } finally {
    if (context) await context.close();
    await browser.close();
    if (staticServer) await close(staticServer);
    if (cameraServer) await close(cameraServer);
    fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + "\n", "utf8");
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.passed ? 0 : 1;
  }
}

await main();
