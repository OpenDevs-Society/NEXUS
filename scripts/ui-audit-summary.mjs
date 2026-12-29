// NEXUS arayüz denetimi özeti — ui-audit.mjs çıktısını (report.json) insan okur bulgu
// listesine çevirir. Kullanım: SERVE_DIR=www node scripts/ui-audit-summary.mjs  (pnpm audit:ui:summary)
// ADVISORY: Exit 0 tüm kategorilerin temiz olduğunu garanti etmez; yalnızca bu dosyada açıkça
// process.exitCode = 1 atanan kapılar fail-closed'dır. Category A dahil bulgular human review gerektirir.
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = `.shot-ui-audit-${process.env.SERVE_DIR || "www"}`;
const R = JSON.parse(await readFile(join(ROOT, DIR, "report.json"), "utf8"));
const RTL_LANGS = new Set(["ar", "fa", "he", "ur"]);
const AUTH_PAGES = ["nexus-login.html", "nexus-register.html", "nexus-forgot-password.html", "nexus-onboarding.html", "index.html"];

const PLABEL = {
  phone_xs: "Telefon-320",
  phone: "Telefon-390",
  phone_land: "Telefon-Yatay",
  tablet: "Tablet-834",
  tablet_land: "Tablet-Yatay",
  deskmin: "Electron-900",
  desktop: "Bilgisayar-1440",
  desk_uw: "Geniş-1920",
};
const SLABEL = { fresh: "cihazsız", devices: "cihazlı", dark: "koyu", offline: "çevrimdışı", anonim: "anonim" };
const key = (r) => `${r.page}`;
const byPage = new Map();
for (const r of R) {
  if (!byPage.has(key(r))) byPage.set(key(r), []);
  byPage.get(key(r)).push(r);
}

const buckets = {
  hardError: [], mode: [], overflow: [], navCover: [], headerCover: [], clipped: [],
  brokenAsset: [], icons: [], tinyTarget: [], tinyFont: [], overlap: [], empty: [],
  jsError: [], netFail: [], redirect: [], cls: [], deskWidth: [], direction: [],
};
const expectedRedirects = [];

for (const r of R) {
  // Oturum açıkken public sayfalar eve yönlendirir; ölçüm home'un olur, atla.
  const isPublicPage = ["nexus-login.html", "nexus-onboarding.html", "nexus-forgot-password.html", "nexus-register.html"].includes(r.page);
  if (isPublicPage && r.state !== "anonim") continue;
  const tag = `${r.page} · ${PLABEL[r.profile]} · ${SLABEL[r.state]}`;
  const m = r.metrics || {};
  const language = r.language || "tr";
  const languageBase = language.split("-")[0];
  const expectedDirection = RTL_LANGS.has(languageBase) ? "rtl" : "ltr";
  const actualDirection = m.dir || "ltr";
  if (r.language) {
    if (actualDirection !== expectedDirection) {
      buckets.direction.push(`${tag}: ${language} beklenen ${expectedDirection}, gerçek ${actualDirection}`);
    }
    if (!m.htmlLang || m.htmlLang.split("-")[0] !== languageBase) {
      buckets.direction.push(`${tag}: html lang=${m.htmlLang || "(eksik)"}, seçili dil=${language}`);
    }
  }
  if (r.error) buckets.hardError.push(`${tag}: YÜKLENEMEDİ — ${r.error}`);
  if (r.httpStatus && r.httpStatus !== 200) buckets.hardError.push(`${tag}: HTTP ${r.httpStatus}`);
  if (r.landedOn && r.landedOn !== r.page && !r.error) {
    const isPublic = ["nexus-login.html", "nexus-onboarding.html", "nexus-forgot-password.html", "nexus-register.html"].includes(r.page);
    const isDeskWebRedirect = r.page === "nexus-web.html" && r.profile === "deskmin" && r.landedOn === "nexus-settings.html";
    const isExpectedProductRedirect =
      (r.page === "nexus-carplay.html" && r.landedOn === "nexus-home.html") ||
      (r.page === "nexus-scenario-settings.html" && r.landedOn === "nexus-smart.html" && !/[?&](?:id|type)=/.test(r.url)) ||
      (r.page === "nexus-siri-shortcuts.html" && r.landedOn === "nexus-smart.html" && ["deskmin", "desktop", "desk_uw"].includes(r.profile));
    // Oturum açıkken public sayfadan eve yönlendirmek ve Electron'da web erişimi ayarlara yönlendirmek tasarım gereği.
    if (isExpectedProductRedirect) expectedRedirects.push(`${tag}: → ${r.landedOn}`);
    else if (!(isPublic && r.state !== "anonim") && !isDeskWebRedirect) buckets.redirect.push(`${tag}: → ${r.landedOn}`);
  }

  // Mod beklentileri: telefon profilleri her yönde mobil kalmalı; tablet dikey=nx-tab, yatay=nx-desk; Electron 900+=nx-desk
  if (["desktop", "desk_uw", "deskmin", "tablet_land"].includes(r.profile)) {
    if (!m.isDesk) buckets.mode.push(`${tag}: nx-desk AÇILMADI (masaüstü/yatay-tablet düzeni yok)`);
    if (m.isTab) buckets.mode.push(`${tag}: nx-desk açıkken nx-tab da aktif`);
  }
  if (r.profile === "tablet") {
    if (!m.isTab) buckets.mode.push(`${tag}: nx-tab açılmadı`);
    if (m.isDesk) buckets.mode.push(`${tag}: dikey tablette nx-desk açıldı`);
  }
  if (["phone_xs", "phone", "phone_land"].includes(r.profile) && (m.isDesk || m.isTab)) {
    buckets.mode.push(`${tag}: telefonda masaüstü/tablet sınıfı var`);
  }

  if (m.hOverflowPx > 1) buckets.overflow.push(`${tag}: yatay taşma ${m.hOverflowPx}px (scrollW ${m.docScrollW} > ${m.docClientW})`);
  else if ((m.overflow || []).length) buckets.overflow.push(`${tag}: taşan öğe var ama belge kaydırmıyor → ${(m.overflow || []).map((o) => `${o.tag}${o.id ? "#" + o.id : ""}.${o.cls.split(" ")[0] || ""}(sağ ${o.right})`).slice(0, 3).join(", ")}`);

  if ((m.navCovered || []).length) buckets.navCover.push(`${tag}: alt menü içeriğin üstünde → ${(m.navCovered || []).map((c) => `${c.tag}${c.id ? "#" + c.id : ""} "${c.txt}" (${c.hidden}px gizli)`).slice(0, 3).join(" | ")}`);
  if ((m.headerCovered || []).length) buckets.headerCover.push(`${tag}: sabit başlık içeriğin üstünde → ${(m.headerCovered || []).map((c) => `${c.tag}${c.id ? "#" + c.id : ""} "${c.txt}"`).slice(0, 3).join(" | ")}`);
  if ((m.clipped || []).length) buckets.clipped.push(`${tag}: kesik metin → ${(m.clipped || []).map((c) => `"${c.txt}" ${c.kind} +${Math.round(c.over)}px${c.ellipsis ? " (ellipsis)" : ""}`).slice(0, 4).join(" | ")}`);
  if (m.vClippedRoot) buckets.clipped.push(`${tag}: kök taşma kesiliyor (overflow-y hidden + scrollH ${m.scrollH} > ${m.vh})`);
  if ((m.brokenImg || []).length) buckets.brokenAsset.push(`${tag}: kırık görsel → ${(m.brokenImg || []).map((b) => b.src).slice(0, 4).join(", ")}`);
  if (m.unresolvedIcons > 0) buckets.icons.push(`${tag}: ${m.unresolvedIcons} lucide ikonu çözümlenmemiş (ham <i data-lucide>)`);
  const tt = (m.tinyTargets || []).map((t) => `${t.tag}${t.id ? "#" + t.id : ""} "${t.txt}" isabet ${t.w}×${t.h}${t.visW !== t.w || t.visH !== t.h ? ` (görünen ${t.visW}×${t.visH})` : ""}${t.level === "aa" ? " [AA ALTINDA]" : ""}`);
  if (tt.length) buckets.tinyTarget.push(`${tag}: küçük dokunma hedefi → ${tt.slice(0, 4).join(" | ")}`);
  if ((m.tinyFont || []).length) buckets.tinyFont.push(`${tag}: çok küçük yazı → ${(m.tinyFont || []).map((t) => `"${t.txt}" ${t.fs}px`).slice(0, 4).join(" | ")}`);
  if ((m.overlap || []).length) buckets.overlap.push(`${tag}: üst üste binen metin → ${(m.overlap || []).map((o) => `"${o.a.txt}" × "${o.b.txt}" %${o.pct}`).slice(0, 3).join(" | ")}`);
  if (m.bodyTextLen !== undefined && m.bodyTextLen < 25) buckets.empty.push(`${tag}: sayfa neredeyse boş (${m.bodyTextLen} karakter metin)`);
  if (m.cls > 0.05) buckets.cls.push(`${tag}: CLS ${m.cls}`);
  if ((r.pageErrors || []).length) buckets.jsError.push(`${tag}: JS HATASI → ${r.pageErrors.join(" || ")}`);
  if ((r.consoleErrors || []).length) buckets.jsError.push(`${tag}: console.error → ${r.consoleErrors.slice(0, 3).join(" || ")}`);
  if ((r.failedReqs || []).length) buckets.netFail.push(`${tag}: istek başarısız → ${r.failedReqs.slice(0, 6).join(", ")}`);
  if (["settings", "account-security", "instant-notifications"].includes(m.nxPage) && m.mainColW) {
    const available = m.vw - (m.sidebar?.w || 0);
    if ((m.isTab || (m.isDesk && m.vw >= 1600)) && m.mainColW < Math.min(available, 2000) * 0.9) {
      buckets.deskWidth.push(`${tag}: çalışma alanı dar (${m.mainColW}/${available}px)`);
      process.exitCode = 1;
    }
    if (m.mainTopMargin > 80) {
      buckets.deskWidth.push(`${tag}: içerik üstünde ${m.mainTopMargin}px boşluk`);
      process.exitCode = 1;
    }
  }
  if (["desktop", "desk_uw", "deskmin", "tablet_land"].includes(r.profile) && m.isDesk && !AUTH_PAGES.includes(r.page)) {
    if (!m.sidebar) buckets.deskWidth.push(`${tag}: sol menü bulunamadı/görünmüyor`);
    if (m.mainColW && m.mainColW > (String(m.htmlClass).includes("nx-workspace") ? 2080 : 1420) && m.nxPage !== "scan" && !String(m.htmlClass || "").includes("nx-desk-fill")) buckets.deskWidth.push(`${tag}: içerik sütunu çok geniş (${m.mainColW}px)`);
  }
}

const TITLES = {
  hardError: "A) AÇILMAYAN / HATA VEREN EKRAN",
  jsError: "B) JAVASCRIPT HATALARI",
  mode: "C) YANLIŞ DÜZEN MODU (telefon/tablet/masaüstü)",
  overflow: "D) YATAY TAŞMA",
  navCover: "E) ALT MENÜ İÇERİĞİ YUTUYOR",
  headerCover: "F) SABİT BAŞLIK İÇERİĞİ YUTUYOR",
  overlap: "G) ÜST ÜSTE BİNEN METİN",
  clipped: "H) KESİK METİN",
  brokenAsset: "I) KIRIK GÖRSEL",
  icons: "J) ÇÖZÜMLENMEMİŞ İKON",
  netFail: "K) BAŞARISIZ İSTEK (yerel dosya 404 vb.)",
  tinyTarget: "L) KÜÇÜK DOKUNMA HEDEFİ (gerçek isabet alanı <32px; AA sınırı 24px)",
  tinyFont: "M) ÇOK KÜÇÜK YAZI (<10.5px)",
  empty: "N) BOŞ EKRAN",
  cls: "O) YÜKSEK CLS",
  deskWidth: "P) MASAÜSTÜ KABUK SORUNU",
  direction: "Q) DİL VE YAZI YÖNÜ UYUMSUZLUĞU",
  redirect: "R) BEKLENMEDİK YÖNLENDİRME",
};

let total = 0;
const lines = [];
lines.push(`TOPLAM ÖLÇÜM: ${R.length}  ·  SAYFA: ${byPage.size}`);
lines.push(`DİLLER: ${[...new Set(R.map((r) => r.language || "tr"))].join(", ")}`);
lines.push(`PROFİLLER: ${[...new Set(R.map((r) => r.profile))].join(", ")}`);
lines.push("");
for (const k of Object.keys(TITLES)) {
  const b = buckets[k];
  if (!b.length) continue;
  total += b.length;
  lines.push(`### ${TITLES[k]} — ${b.length} kayıt`);
  for (const x of b) lines.push(`  • ${x}`);
  lines.push("");
}
lines.push(`TOPLAM BULGU KAYDI: ${total}`);
lines.push(`BEKLENEN YÖNLENDİRME: ${expectedRedirects.length} kayıt (CarPlay kapalı, kimliksiz senaryo, masaüstünde iOS'a özel Siri)`);

/* KALICI KAPI — WCAG 2.2 AA (SC 2.5.8): 24px altında GERÇEK dokunma hedefi bırakılamaz.
   Ölçüm isabet alanıdır (::after taşması ve eylemi yürüten ata kapsayıcı dahil), bu
   yüzden "görünen kutu küçük" tek başına ihlal sayılmaz; 24–31px arası konfor uyarısıdır.
   AA altı kayıt varsa betik 1 ile çıkar → pnpm audit:all durur, düzeltme unutulamaz. */
const aaTargets = [];
for (const r of R) {
  for (const t of (r.metrics || {}).tinyTargets || []) {
    if (t.level !== "aa") continue;
    aaTargets.push(`${r.page} · ${PLABEL[r.profile]} · ${SLABEL[r.state]}: ${t.tag}${t.id ? "#" + t.id : ""} "${t.txt}" isabet ${t.w}×${t.h} (görünen ${t.visW}×${t.visH})`);
  }
}
const uniq = [...new Set(aaTargets.map((x) => x.split(": ")[1]))];
lines.push("");
lines.push(`AA ALTINDA DOKUNMA HEDEFİ: ${uniq.length} kontrol${uniq.length ? " → " + uniq.join(" | ") : " (yok)"}`);
if (uniq.length) process.exitCode = 1;
lines.push("");
lines.push("NOT: Exit 0 tüm bulguların temiz olduğunu garanti etmez; summary.txt human review gerektirir.");
const out = lines.join("\n");
console.log(out);
await (await import("node:fs/promises")).writeFile(join(ROOT, DIR, "summary.txt"), out);
