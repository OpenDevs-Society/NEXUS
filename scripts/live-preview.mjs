#!/usr/bin/env node
/**
 * NEXUS Canlı Mobil Ön İzleme Sunucusu
 * ------------------------------------
 * - www klasörünü yerel ağda sunar (0.0.0.0)
 * - HTML sayfalarına otomatik-yenileme scripti enjekte eder (SSE + EventSource)
 * - Kaynak kod değişince otomatik `pnpm sync:www` çalıştırır
 * - Derleme bitince tüm bağlı cihazlara (iPhone Safari dahil) "yenile" sinyali gönderir
 *
 * Kullanım:  node scripts/live-preview.mjs  (veya: pnpm preview)
 * Telefonundan aynı Wi-Fi'da http://<bilgisayar-IP>:8137 adresini aç.
 * Port doluysa sunucu otomatik olarak sıradaki boş portu seçer.
 */

import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const WWW = path.join(ROOT, "www");
const PORT = Number(process.env.PORT || 8137);
const BUILD_LOG = path.join(ROOT, ".audit-shots", "preview-build.log");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".pdf": "application/pdf",
};

const RELOAD_SNIPPET = `<script>(function(){
  function connect(){
    var es = new EventSource('/__reload');
    es.onmessage = function(e){ if(e.data==='reload') location.reload(); };
    es.onerror = function(){ setTimeout(connect, 1500); es.close(); };
  }
  connect();
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden && (performance.now() - (window.__nxLastNudge||0)) > 15000){
      window.__nxLastNudge = performance.now();
      fetch('/__nudge').catch(function(){});
    }
  });
})();</script>`;

const clients = new Set(); // SSE responses
let building = false;
let buildQueued = false;
let rebuildTimer = null;
// sync:www kendi calisirken src icine de yaziyor (sw damgasi); bu yazmalari
// "kullanici degisikligi" saymayalim, yoksa sonsuz derleme dongusu olusur.
let suppressSrcUntil = 0;

const SERVER_LOG = path.join(ROOT, ".audit-shots", "preview-server.log");
function log(...a) {
  const line = new Date().toLocaleTimeString("tr-TR") + " " + a.join(" ");
  console.log(line);
  try {
    fs.mkdirSync(path.dirname(SERVER_LOG), { recursive: true });
    fs.appendFileSync(SERVER_LOG, line + "\r\n");
  } catch {}
}
process.on("uncaughtException", (e) => {
  log("BEKLENMEDIK HATA: " + (e && e.stack ? e.stack : e));
});
process.on("unhandledRejection", (e) => {
  log("BEKLENMEDIK PROMISE HATASI: " + (e && e.stack ? e.stack : e));
});

function localIPs() {
  const res = [];
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const i of ifaces || []) {
      if (i.family === "IPv4" && !i.internal) res.push(i.address);
    }
  }
  return res;
}

function injectReload(html) {
  if (/<\/body>/i.test(html)) return html.replace(/<\/body>/i, RELOAD_SNIPPET + "</body>");
  return html + RELOAD_SNIPPET;
}

function send(res, status, type, body, extra = {}) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store", ...extra });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");

  // SSE kanali
  if (url.pathname === "/__reload") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
      Connection: "keep-alive",
    });
    res.write("retry: 1000\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }
  if (url.pathname === "/__nudge") return send(res, 204, "text/plain", "");

  // Statik dosya servisi
  let p;
  try {
    p = decodeURIComponent(url.pathname);
  } catch {
    return send(res, 400, "text/plain", "Gecersiz adres");
  }
  if (p === "/") p = "/index.html";
  const file = path.normalize(path.join(WWW, p));
  const relative = path.relative(WWW, file);
  if (relative.startsWith("..") || path.isAbsolute(relative))
    return send(res, 403, "text/plain", "Forbidden");

  try {
    const stat = await fsp.stat(file);
    const full = stat.isDirectory() ? path.join(file, "index.html") : file;
    const data = await fsp.readFile(full);
    const ext = path.extname(full).toLowerCase();
    if (ext === ".html" || ext === ".htm") {
      return send(res, 200, MIME[".html"], injectReload(data.toString("utf-8")));
    }
    const etag = '"' + crypto.createHash("md5").update(data).digest("hex").slice(0, 16) + '"';
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304);
      return res.end();
    }
    return send(res, 200, MIME[ext] || "application/octet-stream", data, { ETag: etag });
  } catch {
    return send(res, 404, "text/plain", "Bulunamadi: " + p);
  }
});

// Port doluysa siradaki boş portu otomatik seç (başka projeyle çakışmaz)
let activePort = PORT;
server.on("error", (err) => {
  if (err.code === "EADDRINUSE" && activePort < PORT + 20) {
    activePort++;
    log(`Port ${activePort - 1} dolu, ${activePort} deneniyor...`);
    setTimeout(() => server.listen(activePort, "0.0.0.0"), 100);
  } else {
    log("Sunucu hatası: " + err.message);
    process.exit(1);
  }
});
server.listen(activePort, "0.0.0.0", () => {
  log(`NEXUS canlı ön izleme hazır → http://localhost:${activePort}`);
  for (const ip of localIPs()) log(`Telefonundan aç  →  http://${ip}:${activePort}`);
  reportMirrorDrift();
  // PC'de varsayilan tarayiciyi dogru adresle otomatik ac
  if (process.platform === "win32" && !process.env.NO_AUTOPEN) {
    spawn("cmd.exe", ["/c", "start", "", `http://localhost:${activePort}`], { stdio: "ignore" });
  }
});

/**
 * Ayna sapması uyarısı: bu sunucu yalnızca www/ sunar, ama uygulama dört kabuktan
 * (www, desktop/app, android/public, ios/public) dağıtılır. Kabuklardan biri bayatsa
 * ön izleme yeşil görünürken mağaza derlemesi eski kodu taşır — Android'de tam bu
 * oldu (30 dosya geride). Açılışta tek satır uyarı basıyoruz.
 */
function reportMirrorDrift() {
  const shells = [
    ["desktop/app", path.join(ROOT, "desktop", "app")],
    ["android", path.join(ROOT, "android", "app", "src", "main", "assets", "public")],
    ["ios", path.join(ROOT, "ios", "App", "App", "public")],
  ];
  const skip = new Set(["cloud-config.js"]);
  for (const [label, dir] of shells) {
    if (!fs.existsSync(dir)) continue;
    let drift = 0;
    for (const name of fs.readdirSync(WWW)) {
      if (name === "public" || skip.has(name)) continue;
      const a = path.join(WWW, name);
      const b = path.join(dir, name);
      if (!fs.existsSync(b)) { drift++; continue; }
      try {
        if (fs.statSync(a).isFile() && !fs.readFileSync(a).equals(fs.readFileSync(b))) drift++;
      } catch { /* kilitli dosya: sapma sayılmaz */ }
    }
    if (drift > 0) log(`UYARI: ${label} kabuğu ${drift} dosyada bayat — 'node scripts/sync-www.mjs' çalıştırın.`);
  }
}

let reloadTimer = null;
function broadcastReload() {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    for (const res of clients) res.write("data: reload\n\n");
    log(`↻ ${clients.size} cihaza yenileme sinyali gönderildi`);
  }, 800);
}

function runBuild() {
  if (building) {
    buildQueued = true;
    return;
  }
  building = true;
  suppressSrcUntil = Date.now() + 120000; // derleme suresince kendi yazmalarini yoksay
  log("Kaynak değişti → www/ senkronize ediliyor (pnpm sync:www)...");
  const child =
    process.platform === "win32"
      ? spawn("cmd.exe", ["/c", "pnpm", "sync:www"], {
          cwd: ROOT,
          stdio: ["ignore", "pipe", "pipe"],
        })
      : spawn("pnpm", ["sync:www"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  const stamp = (d) => (out += d.toString());
  child.stdout.on("data", stamp);
  child.stderr.on("data", stamp);
  child.on("exit", (code) => {
    building = false;
    suppressSrcUntil = Date.now() + 2500; // derleme sonrasi kalan yazma olaylarini da yoksay
    try {
      fs.mkdirSync(path.dirname(BUILD_LOG), { recursive: true });
      fs.writeFileSync(BUILD_LOG, out);
    } catch {}
    if (code === 0) {
      log("Derleme tamam ✓");
      broadcastReload();
    } else {
      log("Derleme HATASI (kod " + code + ") — son satırlar:");
      const tail = out.trimEnd().split("\n").slice(-15).join("\n");
      console.log(tail);
      log("Tam günlük: .audit-shots/preview-build.log");
    }
    if (buildQueued) {
      buildQueued = false;
      runBuild();
    }
  });
}

function scheduleRebuild() {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(runBuild, 400);
}

// Kaynak klasörlerini izle (www degisince aninda, kaynak degisince derle)
function watch(dir, isSource) {
  let ready = false;
  fs.watch(dir, { recursive: true }, (ev, file) => {
    if (!ready || !file) return;
    if (/node_modules|\.git|dist/.test(file)) return;
    if (isSource) {
      if (Date.now() < suppressSrcUntil) return; // sync:www'nin kendi yazmasi
      scheduleRebuild();
    } else if (!building) broadcastReload(); // derleme sirasinda ara yenileme yapma
  });
  ready = true;
}

(async () => {
  // Ilk acilista bir kez derle ki telefon hep en gunceli gorsun
  runBuild();
  if (fs.existsSync(WWW)) watch(WWW, false);
  else log("UYARI: www klasörü yok — önce build:static çalışacak");
  const srcDir = path.join(ROOT, "src");
  if (fs.existsSync(srcDir)) watch(srcDir, true);
  for (const pkg of ["web", "interface", "design-system", "i18n", "mobile", "devices"]) {
    const d = path.join(ROOT, "packages", pkg, "src");
    if (fs.existsSync(d)) watch(d, true);
  }
})();
