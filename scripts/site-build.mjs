import { removeAll } from './script-utils.cjs';
import { bootJs } from './site-boot.mjs';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, existsSync, cpSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getSiteLanguages,
  content,
  brand,
  priceFor,
  PRICES,
  CHECKOUT_URLS,
  MANAGE_URL,
} from './site-content.mjs';

const SITE_LANGS = getSiteLanguages();

// Dil menüsündeki bayraklar (branding/flags, flag-icons MIT). Ülkesi olmayan/çok ülkeli diller en yaygın ülkeyle eşlenir;
// dil adı ve kodu yanında göründüğü için bayrak yalnızca görsel ipucudur.
const LANG_FLAG = {
  af: 'za', am: 'et', ar: 'sa', bg: 'bg', bn: 'bd', bs: 'ba', ca: 'es-ct', cs: 'cz', da: 'dk', de: 'de', el: 'gr',
  en: 'gb', es: 'es', et: 'ee', eu: 'es-pv', fa: 'ir', fi: 'fi', fil: 'ph', fr: 'fr', ga: 'ie', gl: 'es-ga', gu: 'in',
  he: 'il', hi: 'in', hr: 'hr', hu: 'hu', hy: 'am', id: 'id', is: 'is', it: 'it', ja: 'jp', ka: 'ge', km: 'kh',
  kn: 'in', ko: 'kr', lt: 'lt', lv: 'lv', mk: 'mk', ml: 'in', mn: 'mn', mr: 'in', ms: 'my', my: 'mm', nb: 'no',
  ne: 'np', nl: 'nl', pa: 'in', pl: 'pl', 'pt-BR': 'br', ro: 'ro', ru: 'ru', si: 'lk', sk: 'sk', sl: 'si', sq: 'al',
  sr: 'rs', sv: 'se', sw: 'tz', ta: 'in', te: 'in', th: 'th', tr: 'tr', uk: 'ua', ur: 'pk', vi: 'vn',
  'zh-Hans': 'cn', 'zh-Hant': 'tw', zu: 'za',
};
// Her dil bayrakla gösterilir: birkaç dil aynı bayrağı paylaşsa da (ör. Hindistan)
// listedeki bütün satırlar aynı biçimde durur; dili ayırt eden kendi adıdır.
function langFlag(l) {
  const c = LANG_FLAG[l];
  if (!c) return '';
  return `<img class="lang-flag" src="/assets/flags/${c}.svg" alt="" width="22" height="16" loading="lazy" decoding="async">`;
}
import { extractKeys, uiFor } from './site-ui.mjs';
import { LEGAL_DOCS, getLegalDoc as getSiteLegalDoc } from './site-legal-content.mjs';
import { createRequire } from 'node:module';

// Gizlilik / Şartlar / İade: TR ve EN site-legal-content.mjs'ten; diğer diller scripts/legal-translations/<kod>.json
// dosyalarından (kolaylık çevirisi; altında bunu belirten not yer alır). Çevirisi olmayan dil İngilizceye düşer.
const legalCjs = createRequire(import.meta.url)('./legal-content.cjs');
// Koda gömülü arayüz metinleri: TR kodun içinde, diğer diller scripts/site-ui/<kod>.json (bkz. scripts/site-ui.mjs).
let CUR_UI = {};
const tx = (s) => CUR_UI[s] ?? s;
// Tarayıcıdaki nxU() için sözlük: yalnız istemci anahtarları sayfaya gömülür.
const CLIENT_UI_KEYS = extractKeys().client;
const clientUi = () => {
  const o = {};
  for (const k of CLIENT_UI_KEYS) if (CUR_UI[k]) o[k] = CUR_UI[k];
  return JSON.stringify(o).replace(/</g, '\\u003c');
};
const OG_LOCALE = { en: 'en_US', tr: 'tr_TR', af: 'af_ZA', am: 'am_ET', ar: 'ar_AR', bg: 'bg_BG', bn: 'bn_IN', bs: 'bs_BA', ca: 'ca_ES', cs: 'cs_CZ', da: 'da_DK', de: 'de_DE', el: 'el_GR', es: 'es_ES', et: 'et_EE', eu: 'eu_ES', fa: 'fa_IR', fi: 'fi_FI', fil: 'fil_PH', fr: 'fr_FR', ga: 'ga_IE', gl: 'gl_ES', gu: 'gu_IN', he: 'he_IL', hi: 'hi_IN', hr: 'hr_HR', hu: 'hu_HU', hy: 'hy_AM', id: 'id_ID', is: 'is_IS', it: 'it_IT', ja: 'ja_JP', ka: 'ka_GE', km: 'km_KH', kn: 'kn_IN', ko: 'ko_KR', lt: 'lt_LT', lv: 'lv_LV', mk: 'mk_MK', ml: 'ml_IN', mn: 'mn_MN', mr: 'mr_IN', ms: 'ms_MY', my: 'my_MM', nb: 'nb_NO', ne: 'ne_NP', nl: 'nl_NL', pa: 'pa_IN', pl: 'pl_PL', 'pt-BR': 'pt_BR', ro: 'ro_RO', ru: 'ru_RU', si: 'si_LK', sk: 'sk_SK', sl: 'sl_SI', sq: 'sq_AL', sr: 'sr_RS', sv: 'sv_SE', sw: 'sw_KE', ta: 'ta_IN', te: 'te_IN', th: 'th_TH', uk: 'uk_UA', ur: 'ur_PK', vi: 'vi_VN', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW', zu: 'zu_ZA' };
const ogLocale = (lang) => OG_LOCALE[lang] || 'en_US';
// Sağdan sola yazılan diller: sayfa yönü <html dir> ile verilir.
const htmlDir = (lang) => (['ar', 'fa', 'he', 'ur'].includes(lang) ? ' dir="rtl"' : '');
const legalEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const legalLink = (s) => legalEsc(s).replace(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,})/g, '<a href="mailto:$1">$1</a>');
function getLegalDoc(name, lang = 'en') {
  const d = legalCjs.docs[name];
  if (d && lang !== 'en' && lang !== 'tr' && lang in d) {
    const t = d[lang];
    let body = `<p class="legal-updated">${legalEsc(legalCjs.UPDATED[lang])}</p>\n<p>${legalLink(t.intro)}</p>\n`;
    for (const s of t.sections) {
      body += `<h3>${legalEsc(s.h)}</h3>\n`;
      for (const p of s.p || []) body += `<p>${legalLink(p)}</p>\n`;
      if (s.ul) body += '<ul>\n' + s.ul.map((li) => `<li>${legalLink(li)}</li>`).join('\n') + '\n</ul>\n';
    }
    const notice = legalCjs.LABELS[lang] && legalCjs.LABELS[lang].notice;
    if (notice) body += `<p class="legal-updated">${legalEsc(notice)}</p>\n`;
    return { title: t.title, intro: t.intro, body };
  }
  return getSiteLegalDoc(name, lang);
}
import { siApple, siLinux, siRaspberrypi, siShelly, siTasmota, siEsphome, siPhilipshue, siHomeassistant, siTplink, siLifx, siZigbee, siMqtt } from 'simple-icons';

/* --- Platform logoları: resmi logo biçimleri (simple-icons) ---
   Apple ve Raspberry Pi kendi marka renkleriyle; Tux'un simple-icons marka
   rengi (#FCC624) açık zeminde okunmaz olduğundan gövde siyahı kullanılır. */
const OSI = (fill, path) =>
  `<svg viewBox="0 0 24 24" fill="${fill.startsWith('#') ? fill : '#' + fill}" width="15" height="15" aria-hidden="true"><path d="${path}"/></svg>`;
const LOGO_APPLE = OSI(siApple.hex, siApple.path);
const LOGO_LINUX = OSI('#1B1F24', siLinux.path);
const LOGO_RPI = OSI(siRaspberrypi.hex, siRaspberrypi.path);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'www', 'public');

/* --- Yıllık indirim oranı ---
   Eskiden her yerde elle "%33" yazıyordu; USD planında gerçek oran %37. Artık
   tek kaynak PRICES (cloud-sync.js ile birebir; packages/core/site-pricing.test.ts
   denetliyor) ve oran oradan hesaplanıyor. */
const priceNum = (v) => {
  const s = String(v).replace(/[^\d.,]/g, '');
  return s.includes(',') ? parseFloat(s.replace(/\./g, '').replace(',', '.')) : parseFloat(s);
};
const savePct = (cur) =>
  Math.round((1 - priceNum(PRICES[cur].yearly) / (priceNum(PRICES[cur].monthly) * 12)) * 100);
const SAVE = { TRY: savePct('TRY'), USD: savePct('USD') };

/* --- Sürüm rozetinin yedek değeri ---
   Kartlardaki sürüm canlıda api.github.com'dan geliyor; ziyaretçi IP'si hız sınırına
   takılırsa (60 istek/saat — ölçüldü) istek düşüyor ve HTML'deki değer görünüyor.
   Eskiden "v1.0.14" elle yazılıydı ve bayatlıyordu; artık masaüstü paketinin
   sürümünden (desktop/package.json) üretiliyor. */
const APP_VERSION = (() => {
  try {
    return 'v' + JSON.parse(readFileSync(join(ROOT, 'desktop', 'package.json'), 'utf8')).version;
  } catch {
    return 'v1.0.0';
  }
})();

/* --- Bulut yapılandırması: cloud-config.js gitignore'da, değerler depoya girmemeli ---
   Projemin URL'i ve anonim anahtarı eskiden üretilen site.js içine üç kez GÖMÜLÜYORDU ve
   www/public takipte olduğu için anahtar deponun kendisine girmişti. Artık build, anahtarı
   ayrı ve TAKİP EDİLMEYEN bir dosyaya (www/public/assets/cloud-config.js) yazıyor; site.js
   onu yalnızca çalışma zamanında window.NEXUS_CLOUD üzerinden okuyor. CI'da değerler
   ortamdan gelir (NEXUS_SUPABASE_URL / NEXUS_SUPABASE_ANON_KEY); dosya yoksa giriş
   modalları ağa gitmek yerine dürüstçe "kullanımda değil" diyor. */
const CLOUD = (() => {
  const env = { url: (process.env.NEXUS_SUPABASE_URL || '').trim(), anonKey: (process.env.NEXUS_SUPABASE_ANON_KEY || '').trim() };
  try {
    const src = readFileSync(join(ROOT, 'cloud-config.js'), 'utf8');
    const url = (src.match(/url:\s*"(https:\/\/[^"]+)"/) || [])[1] || '';
    const anonKey = (src.match(/anonKey:\s*"([^"]+)"/) || [])[1] || '';
    if (url && anonKey) return { url, anonKey };
  } catch {
    /* yerel dosya yok: CI'da ortam değişkenleri kullanılır */
  }
  return env;
})();

/* --- Cihaz matrisi: sitedeki "çalışır" listesi uygulamayla aynı kaynaktan ---
   Elle yazılan marka listesi zamanla uygulamadan saptı (HomeKit, Sonoff, WiZ, LIFX,
   Govee, Matter, Zigbee hiç yokken vaat ediliyordu). Artık supported-devices.js üretir. */
const DEVICE_MATRIX = (() => {
  try {
    const win = {};
    new Function('window', readFileSync(join(ROOT, 'src', 'app', 'supported-devices.js'), 'utf8'))(win);
    return win.NEXUS_SUPPORTED_DEVICES || [];
  } catch {
    return [];
  }
})();

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
  );

// ---------- Orijinal Marka ve Platform SVG Logoları ----------
const BRAND_LOGOS = {
  windows: `<svg viewBox="0 0 88 88" class="brand-svg" aria-hidden="true"><path fill="#0078D4" d="M0 12.402l35.688-4.86.016 34.423-35.67.203zm35.67 33.529l.028 34.453L.028 75.48.016 45.728zm4.326-39.025L87.914 0v41.527l-47.918.375zm47.918 43.465L40.014 88V46.527l47.904-.342z"/></svg>`,
  linux: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><path fill="#2B2B2B" d="M12.5 0.5C8.8 0.5 7.8 4.2 7.7 6.3c-.1 1.5-.4 2.4-1.2 3.6-.9 1.3-2.2 3-2.7 4.9-.5 1.7-.3 3.3.4 4.5.3.5.7.9 1.1 1.2.5.4 1.1.7 1.8.8.8.1 1.8 0 2.6-.5.8.7 1.8 1.1 2.8 1.1 1.2 0 2.2-.4 3-1.1.8.5 1.8.6 2.6.5.7-.1 1.3-.4 1.8-.8.4-.3.8-.7 1.1-1.2.7-1.2.9-2.8.4-4.5-.5-1.9-1.8-3.6-2.7-4.9-.8-1.2-1.1-2.1-1.2-3.6-.1-2.1-1.1-5.8-4.8-5.8z"/><ellipse cx="12.5" cy="14" rx="4.2" ry="5.5" fill="#FFFFFF"/><ellipse cx="10.8" cy="5.2" rx="0.8" ry="1.2" fill="#FFFFFF"/><ellipse cx="14.2" cy="5.2" rx="0.8" ry="1.2" fill="#FFFFFF"/><circle cx="11" cy="5.2" r="0.45" fill="#000000"/><circle cx="14" cy="5.2" r="0.45" fill="#000000"/><path fill="#FFB525" d="M12.5 6.5c-1.5 0-2 1.2-2 1.2s.8.5 2 .5 2-.5 2-.5-.5-1.2-2-1.2z"/><path fill="#F57900" d="M7 20c-1.5 0-2.5.8-2.5 1.8 0 .8.8 1.4 2 1.4 1.5 0 2.5-.8 3-1.8-.8-.9-1.7-1.4-2.5-1.4zm11 0c-.8 0-1.7.5-2.5 1.4.5 1 1.5 1.8 3 1.8 1.2 0 2-.6 2-1.4 0-1-1-1.8-2.5-1.8z"/></svg>`,
  android: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><path fill="#3DDC84" d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v6c0 .83.67 1.5 1.5 1.5S5 16.33 5 15.5v-6C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v6c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-6c0-.83-.67-1.5-1.5-1.5zm-4.97-4.84l1.3-1.3c.2-.2.2-.51 0-.71-.2-.2-.51-.2-.71 0l-1.48 1.48C13.85 2.23 12.95 2 12 2c-.96 0-1.86.23-2.66.63L7.85 1.15c-.2-.2-.51-.2-.71 0-.2.2-.2.51 0 .71l1.31 1.31C6.97 4.26 6 5.92 6 7.8h12c0-1.88-.97-3.54-2.47-4.64zM9 5.5c-.41 0-.75-.34-.75-.75s.34-.75.75-.75.75.34.75.75-.34.75-.75.75zm6 0c-.41 0-.75-.34-.75-.75s.34-.75.75-.75.75.34.75.75-.34.75-.75.75z"/></svg>`,
  shelly: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#4495D1"/><path fill="#fff" d="M12 4.5c-4.14 0-7.5 3.36-7.5 7.5 0 .58.07 1.15.2 1.69 1.42-.71 3.25-.94 5.3-.94h2.2c1.8 0 3.3.8 3.3 2.25 0 1.25-1.05 2.25-2.5 2.25H9.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h3.5c3.04 0 5.5-2.46 5.5-5.5 0-3.5-2.5-6-6.5-6.25z"/></svg>`,
  tasmota: `<svg viewBox="0 0 24 24" fill="#1FA3EC" class="brand-svg" aria-hidden="true"><path d="M12 0L0 12l1.371 1.372L12 2.743l10.629 10.629L24 12 12 0zm0 8.463a7.41 7.41 0 0 0-2.64 14.334v-2.133a5.464 5.464 0 0 1 1.671-10.17V24h1.94V10.494a5.464 5.464 0 0 1 1.669 10.171v2.133A7.41 7.41 0 0 0 12 8.463z"/></svg>`,
  esphome: `<svg viewBox="0 0 24 24" fill="#18BCF2" class="brand-svg" aria-hidden="true"><path d="M12 .311c-.384 0-.769.146-1.06.437l-9.878 9.88C.478 11.21 0 12.364 0 13.189v9c0 .825.675 1.5 1.5 1.5h5.899V8.755a.6.6 0 0 1 .6-.6h8a.6.6 0 0 1 .6.6v2.4a.6.6 0 0 1-.6.6h-5v1.2h5a.6.6 0 0 1 .6.6v2.4a.6.6 0 0 1-.6.6h-5v1.2h5a.6.6 0 0 1 .6.6v2.4a.6.6 0 0 1-.6.6h-5.6a.6.6 0 1 1 0-1.2h5v-1.2h-5a.6.6 0 0 1-.6-.6v-2.4a.6.6 0 0 1 .6-.6h5v-1.2h-5a.6.6 0 0 1-.6-.6v-2.4a.6.6 0 0 1 .6-.6h5v-1.2H8.6v14.334h13.9c.825 0 1.5-.675 1.5-1.5v-9c0-.825-.478-1.978-1.061-2.561l-9.88-9.88A1.5 1.5 0 0 0 12 .311"/></svg>`,
  philipshue: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#00A3E0"/><path fill="#fff" d="M12 4a5 5 0 0 0-5 5c0 1.95 1.12 3.64 2.76 4.47V16a1 1 0 0 0 1 1h2.48a1 1 0 0 0 1-1v-2.53A5.002 5.002 0 0 0 17 9a5 5 0 0 0-5-5zm-1.5 14h3v1.5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75V18z"/></svg>`,
  homeassistant: `<svg viewBox="0 0 24 24" fill="#41BDF5" class="brand-svg" aria-hidden="true"><path d="M12 .311c-.384 0-.769.146-1.06.437l-9.878 9.88C.478 11.21 0 12.364 0 13.189v9c0 .825.675 1.5 1.5 1.5h21c.825 0 1.5-.675 1.5-1.5v-9c0-.825-.478-1.978-1.061-2.561l-9.88-9.88A1.5 1.5 0 0 0 12 .311m0 2.444 8.75 8.75v8.995h-5.25v-4.5a3.5 3.5 0 0 0-7 0v4.5H3.25V11.5z"/></svg>`,
  sonoff: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#00B0A0"/><path d="M7 12h10M12 7v10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  tplink: `<svg viewBox="0 0 24 24" fill="#4ACBD6" class="brand-svg" aria-hidden="true"><path d="M15.185 0C10.218 0 6.25 3.984 6.25 8.903V10.8h4.99V8.903c0-2.135 1.736-3.863 3.946-3.863 2.187 0 3.708 1.536 3.708 3.815 0 2.257-1.64 3.912-3.827 3.912h-1.878v5.039h1.878c4.874 0 8.819-4.007 8.819-8.952C23.885 3.72 20.2 0 15.185 0zM.115 12.6v4.103c0 .624.523 1.248 1.236 1.248h4.753v4.801c0 .624.523 1.248 1.236 1.248h4.065V12.6Z"/></svg>`,
  yeelight: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#E60012"/><path d="M7 7l5 6 5-6M12 13v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  wiz: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#00A6D6"/><path d="M6 8l3 8 3-8 3 8 3-8" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  lifx: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#E5007D"/><path fill="#fff" d="M12 5a4.5 4.5 0 0 0-4.5 4.5c0 1.8 1.1 3.3 2.6 4v2.5a.9.9 0 0 0 .9.9h2a.9.9 0 0 0 .9-.9v-2.5c1.5-.7 2.6-2.2 2.6-4A4.5 4.5 0 0 0 12 5z"/></svg>`,
  govee: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#1B6EF3"/><path d="M16 8h-5a4 4 0 0 0 0 8h5v-4h-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  nanoleaf: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><path fill="#72BF44" d="M12 2.2c-1.1 0-2 .9-2 2v1.2C7.7 4.8 5.5 6.3 4.5 8.5l-1 .2c-1.2.2-1.9 1.4-1.5 2.5l.4 1.1c-.5 2.5.5 5.2 2.8 6.6l.3 1.1c.3 1.2 1.5 1.8 2.6 1.3l1-.5c2.4.6 5.1-.2 6.7-2.3l1.1-.2c1.2-.2 1.9-1.4 1.5-2.5l-.4-1.1c.5-2.5-.5-5.2-2.8-6.6l-.3-1.1c-.3-1.2-1.5-1.8-2.6-1.3l-1 .5z"/><circle cx="9" cy="9" r="1.25" fill="#fff"/><circle cx="14.5" cy="10.5" r="1.25" fill="#fff"/><circle cx="11.5" cy="15" r="1.25" fill="#fff"/></svg>`,
  matter: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#4B5562"/><path d="M12 6v6m0 0l-5 3m5-3l5 3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  zigbee: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#EB0443"/><path d="M7 8h10l-10 8h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  wled: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#E040FB"/><path fill="#fff" d="M12 4a5 5 0 0 0-5 5c0 1.95 1.12 3.64 2.76 4.47V16a1 1 0 0 0 1 1h2.48a1 1 0 0 0 1-1v-2.53A5 5 0 0 0 17 9a5 5 0 0 0-5-5zm-1.5 14h3v1.5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75V18z"/></svg>`,
  apple: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#FF9500"/><path fill="#fff" d="M12 4l-8 7h2.5v7.5h11V11H20z"/></svg>`,
  mqtt: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#660066"/><path d="M7 16a5 5 0 0 1 5-5m-5 5a8 8 0 0 1 8-8m-8 8h.01" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>`,
  tuya: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#FF5000"/><path fill="#fff" d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5H12V4.5z"/></svg>`,
  wol: `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#6366F1"/><path d="M12 3v9M6.3 7.3a8 8 0 1 0 11.4 0" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>`,
};

function getBrandLogo(name) {
  const n = String(name || '').toLowerCase();
  const official = n.includes('shelly') ? siShelly
    : n.includes('tasmota') ? siTasmota
    : n.includes('esphome') ? siEsphome
    : n.includes('hue') || n.includes('philips') ? siPhilipshue
    : n.includes('home assistant') ? siHomeassistant
    : n.includes('tp-link') || n.includes('kasa') ? siTplink
    : n.includes('lifx') ? siLifx
    : n.includes('zigbee') ? siZigbee
    : n.includes('mqtt') ? siMqtt : null;
  if (official) return `<svg viewBox="0 0 24 24" class="brand-svg" aria-hidden="true"><path fill="#${official.hex}" d="${official.path}"/></svg>`;
  // simple-icons bu üretici logolarını içermiyor; sitede tanımlı marka işaretlerini kullan.
  const local = n.includes('matter') ? BRAND_LOGOS.matter
    : n.includes('wled') ? BRAND_LOGOS.wled
    : n.includes('sonoff') ? BRAND_LOGOS.sonoff
    : n.includes('yeelight') ? BRAND_LOGOS.yeelight
    : n === 'wiz' ? BRAND_LOGOS.wiz
    : n.includes('govee') ? BRAND_LOGOS.govee
    : n.includes('nanoleaf') ? BRAND_LOGOS.nanoleaf
    : n.includes('wake-on-lan') ? BRAND_LOGOS.wol
    : null;
  if (local) return local;
  // Resmî vektör yoksa başka bir markanın logosunu andıran çizim gösterme.
  return icon('plug');
}

function getPlatformLogo(plat) {
  if (plat === 'windows') return BRAND_LOGOS.windows;
  if (plat === 'linux') return LOGO_LINUX;
  if (plat === 'macos') return LOGO_APPLE;
  if (plat === 'ios') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="1.5" width="14" height="21" rx="3"/><path d="M10 4h4m-4 16h4" stroke-linecap="round"/></svg>';
  if (plat === 'android') return BRAND_LOGOS.android;
  return BRAND_LOGOS.windows;
}

function platformMarks() {
  return `<span class="plat-marks" aria-hidden="true">${getPlatformLogo('windows')}${getPlatformLogo('macos')}${getPlatformLogo('linux')}${getPlatformLogo('android')}</span>`;
}

function platformDownloadBtn(href, btnClass = 'btn btn-primary', isTr = false) {
  // Düğme metni eylem odaklı: platformlar zaten ikonlarla ve güven listesinde söyleniyor.
  const label = isTr ? 'NEXUS\u2019u \u0130ndir' : tx('Download NEXUS');
  return `<a class="${btnClass} btn-platforms" href="${href}">${platformMarks()}<span>${label}</span></a>`;
}

function icon(name, cls = 'icon') {
  const I = {
    check: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M20 6L9 17l-5-5"/></svg>`,
    download: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3z"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-7-7 7 7-7 7"/></svg>`,
    external: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    plug: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 2v6m7 0H5a2 2 0 0 0-2 2v2a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5v-2a2 2 0 0 0-2-2zM9 22v-4m6 4v-4"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    gauge: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m12 14 4-4"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
    wifi: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3 5 6v6c0 4.5 2.8 7.6 7 9 4.2-1.4 7-4.5 7-9V6z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m22 12.5-9.4 4.3a1.4 1.4 0 0 1-1.2 0L2 12.5"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m22 17.5-9.4 4.3a1.4 1.4 0 0 1-1.2 0L2 17.5"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
    eyeOff: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/></svg>`,
    users: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    github: `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true"><path fill="currentColor" d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.37-3.87-1.37-.52-1.32-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.34.96.1-.75.4-1.26.73-1.54-2.55-.29-5.23-1.27-5.23-5.67 0-1.25.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.17a11 11 0 0 1 5.78 0c2.2-1.48 3.17-1.17 3.17-1.17.63 1.58.23 2.75.11 3.04.74.81 1.19 1.84 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12v3.14c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`,
  };
  return I[name] || '';
}

// ---------- Tasarım Sistemi CSS ----------
const CSS = readFileSync(join(ROOT, 'scripts', 'site-styles.css'), 'utf8');
const NOT_FOUND_CSS = readFileSync(join(ROOT, 'scripts', 'site-404.css'), 'utf8');
const SIGN_IN_CSS = readFileSync(join(ROOT, 'scripts', 'site-login.css'), 'utf8');
const APP_AUTH_CSS = readFileSync(join(ROOT, 'scripts', 'site-app-auth.css'), 'utf8');
const HEAD_JS = readFileSync(join(ROOT, 'scripts', 'site-head.js'), 'utf8');
const REDIRECT_JS = readFileSync(join(ROOT, 'scripts', 'site-redirect.js'), 'utf8');
const APP_AUTH_JS = readFileSync(join(ROOT, 'scripts', 'site-app-auth.js'), 'utf8');

// ---------- Sayfa Davranış Betiği (site.js) ----------
function pageJs() {
  return `
window.nxU=window.nxU||function(k){var d=window.nxUi;return (d&&d[k])||k};
function nxSyncPhoneTheme(){
  var dark=document.documentElement.getAttribute('data-theme')==='dark';
  document.querySelectorAll('.shot-slide img[data-dark]').forEach(function(img){
    var target=dark?img.getAttribute('data-dark'):img.getAttribute('data-light');
    if(target && img.getAttribute('src')!==target) img.setAttribute('src',target);
  });
}
function nxToggleTheme(){
  var d=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',d);
  try{localStorage.setItem('nx-site-theme',d)}catch(e){}
  nxSyncPhoneTheme();
}

// Dil menüsü: konumu ekrana sığdırır, arama filtresi ve klavye gezinmesini yönetir
function nxFilterLangMenu(d, q){
  if(!d)return;
  var term=(q||'').trim().toLowerCase(),list=d.querySelector('.lang-list'),empty=d.querySelector('.lang-empty'),cnt=d.querySelector('.lang-menu-count'),clr=d.querySelector('.lang-search-clear');
  if(clr)clr.hidden=!term;
  if(!list)return;
  list.classList.toggle('searching',!!term);
  var btns=list.querySelectorAll('.lang-btn'),total=btns.length,shown=0;
  for(var i=0;i<total;i++){
    var b=btns[i],hay=b.getAttribute('data-q')||b.textContent.toLowerCase();
    var ok=!term||hay.indexOf(term)!==-1;
    b.hidden=!ok;
    if(ok)shown++;
  }
  if(cnt)cnt.textContent=term?(shown+' / '+total):String(total);
  var groups=list.querySelectorAll('.lang-group');
  for(var g=0;g<groups.length;g++){
    var gb=groups[g].querySelectorAll('.lang-btn'),any=false;
    for(var j=0;j<gb.length;j++){if(!gb[j].hidden){any=true;break}}
    groups[g].hidden=!any;
  }
  if(empty){empty.hidden=shown>0;if(!shown)empty.textContent='"'+q.trim()+'" — 0'}
}
document.addEventListener('toggle',function(ev){
  var d=ev.target;if(!d||!d.classList||!d.classList.contains('lang-switch'))return;
  document.documentElement.classList.toggle('nx-lang-open',!!d.open);
  var m=d.querySelector('.lang-menu'),inp=d.querySelector('.lang-search');
  if(!d.open){d.classList.remove('show-all');if(inp&&inp.value){inp.value='';nxFilterLangMenu(d,'')}return}
  if(m){
    if(innerWidth<=600){
      m.style.setProperty('--lang-shift','0px');
    }else{
      m.style.setProperty('--lang-shift','0px');
      var navc=d.closest('.nav-controls'),s=0;
      if(navc){
        var nr=navc.getBoundingClientRect(),mr=m.getBoundingClientRect();
        s=nr.right-mr.right;
      }
      var r=m.getBoundingClientRect();
      if(r.left+s<12)s=12-r.left;
      else if(r.right+s>innerWidth-12)s=innerWidth-12-r.right;
      m.style.setProperty('--lang-shift',Math.round(s)+'px');
    }
    var list=d.querySelector('.lang-list');if(list)list.scrollTop=0;
  }
  if(inp){inp.value='';nxFilterLangMenu(d,'');if(innerWidth>600)setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},20)}
},true);
document.addEventListener('input',function(ev){
  var inp=ev.target;if(!inp||!inp.classList||!inp.classList.contains('lang-search'))return;
  nxFilterLangMenu(inp.closest('.lang-switch'),inp.value);
});
// Dil menüsü: dışarı, kapat düğmesi, temizle düğmesi veya Esc/Enter ile kontrol edilir
document.addEventListener('click',function(ev){
  var clr=ev.target.closest?ev.target.closest('.lang-search-clear'):null;
  if(clr){
    var sw=clr.closest('.lang-switch'),inp=sw&&sw.querySelector('.lang-search');
    if(inp){inp.value='';nxFilterLangMenu(sw,'');inp.focus();}
    return;
  }
  var more=ev.target.closest?ev.target.closest('.lang-more'):null;
  if(more){
    var swm=more.closest('.lang-switch');
    if(swm){swm.classList.add('show-all');var nxt=swm.querySelector('.lang-rest .lang-btn');if(nxt)try{nxt.focus({preventScroll:true})}catch(e){}}
    return;
  }
  var cls=ev.target.closest?ev.target.closest('.lang-close,.lang-backdrop'):null;
  if(cls){
    var swc=cls.closest('.lang-switch');
    if(swc){swc.removeAttribute('open');var sm=swc.querySelector('summary');if(sm)sm.focus();}
    return;
  }
  var d=document.querySelector('.lang-switch[open]');if(d&&!d.contains(ev.target))d.removeAttribute('open');
});
document.addEventListener('keydown',function(ev){
  var d=document.querySelector('.lang-switch[open]');if(!d)return;
  var inp=d.querySelector('.lang-search');
  if(ev.key==='Enter'&&inp&&document.activeElement===inp){
    var first=d.querySelector('.lang-btn[href]:not([hidden])');
    if(first){ev.preventDefault();first.click()}
    return;
  }
  if(ev.key==='Escape'){
    if(inp&&document.activeElement===inp&&inp.value){ev.preventDefault();inp.value='';nxFilterLangMenu(d,'');return}
    d.removeAttribute('open');var s=d.querySelector('summary');if(s)s.focus();
  }
});

// Dil değiştirme: seçimi kaydet ve doğru sayfaya git
function nxSetLang(lang){
  try{localStorage.setItem('nx-lang',lang)}catch(e){}
  var p=location.pathname;
  var parts=p.split('/').filter(Boolean);
  if(parts.length>0&&parts[0]!=='assets'&&parts[0]!=='fonts'&&parts[0]!=='images'&&!parts[0].endsWith('.html')&&parts[0]!=='app-auth.html'){
    parts.shift();
  }
  var sub=parts.join('/');
  if(lang==='en'){
    location.href='/'+sub+(sub?'':'?lang=en')+location.hash;
  }else{
    location.href='/'+lang+'/'+sub+(sub?'':'?lang='+lang)+location.hash;
  }
}

// Modal açıkken sayfa kaymasın: gövde sabitlenir, tekerlek arka plana gitmez.
var nxScrollY=0;
var nxScrollLocked=false;
// Kilit sırasında kutusu piksele sabitlenen öğeler (gövde + sabit başlık).
// Kaydırma çubuğunun şeridi kilitte serbest kaldığı için sabit kutu genişler;
// bu öğeler eski genişliklerinde tutulmazsa navbar ve içerik kayar.
var nxPinned=[];
function nxPinBox(el,w){
  if(!el||!(w>0))return;
  el.style.left='0';
  el.style.right='auto';
  el.style.width=w+'px';
  nxPinned.push(el);
}
function nxUnpinBoxes(){
  while(nxPinned.length){
    var el=nxPinned.pop();
    el.style.left=''; el.style.right=''; el.style.width='';
  }
}
function nxGuardModalScroll(e){
  var node=e.target;
  while(node && node!==document.body){
    if(node.classList && (node.classList.contains('nx-modal-card') || node.classList.contains('nx-dialog-card'))){
      if(node.scrollHeight<=node.clientHeight+1){ e.preventDefault(); return; }
      if(e.touches) return;
      var dy=e.deltaY||0;
      if((dy<0 && node.scrollTop<=0) || (dy>0 && node.scrollTop+node.clientHeight>=node.scrollHeight-1)) e.preventDefault();
      return;
    }
    node=node.parentNode;
  }
  e.preventDefault();
}
function nxLockScroll(){
  // KİLİTLEMEDEN ÖNCE gövde ve başlığın gerçek genişliği ölçülür. Neden padding değil
  // de piksel genişlik: html overflow:hidden olunca kaydırma çubuğu VE ayırdığı şerit
  // kayboluyor (clientWidth 505 -> 520 ölçüldü). Sabit gövdenin containing block'u bu
  // şeridi zaten dışlıyor; üstüne bir de paddingRight=çubuk eklenince kutu iki kez
  // daralıyor ve margin:auto ile ortalanan içerik ~7.5px sola kayıyordu — sabit navbar
  // bundan etkilenmediği için kaymazdı, "sadece içerik kayıyor" görüntüsü buydu.
  // Şerit artık kilitte serbest (html.nx-modal-open{scrollbar-gutter:auto}), o yüzden
  // sabit kutu da genişliyor: gövde ve başlık kilit anındaki kutularına kilitlenir.
  var b=document.body;
  var nxBodyW=b.getBoundingClientRect().width;
  var nxHdr=document.querySelector('.hd');
  var nxHdrW=nxHdr?nxHdr.getBoundingClientRect().width:0;
  document.documentElement.classList.add('nx-modal-open');
  if(nxScrollLocked) return;
  nxScrollLocked=true;
  nxScrollY=window.scrollY||document.documentElement.scrollTop||0;
  b.style.position='fixed';
  b.style.top='-'+nxScrollY+'px';
  b.style.paddingRight='';
  nxPinBox(b,nxBodyW);
  nxPinBox(nxHdr,nxHdrW);
  document.addEventListener('wheel',nxGuardModalScroll,{passive:false,capture:true});
  document.addEventListener('touchmove',nxGuardModalScroll,{passive:false,capture:true});
}
function nxUnlockScroll(){
  var anyOpen=document.querySelectorAll('.nx-modal-backdrop.open,.nx-dialog-backdrop.open').length>0;
  if(anyOpen) return;
  document.documentElement.classList.remove('nx-modal-open');
  if(!nxScrollLocked) return;
  nxScrollLocked=false;
  document.removeEventListener('wheel',nxGuardModalScroll,true);
  document.removeEventListener('touchmove',nxGuardModalScroll,true);
  var b=document.body;
  b.style.position='';
  b.style.top='';
  b.style.paddingRight='';
  nxUnpinBoxes();
  // html{scroll-behavior:smooth} yüzünden bu geri yazma animasyonlu olurdu:
  // kapanışta istemsiz kaydırma animasyonu tetiklenmesin diye anında, sert geri yazılır.
  var de=document.documentElement;
  var prevBehavior=de.style.scrollBehavior;
  de.style.scrollBehavior='auto';
  window.scrollTo(0,nxScrollY);
  de.style.scrollBehavior=prevBehavior;
}

// İletişim & Destek Modülü Kontrolleri
function nxOpenContactModal(category){
  var m=document.getElementById('nxContactModal');
  if(!m)return;
  var form=document.getElementById('nxContactForm');
  var successEl=document.getElementById('nxContactSuccess');
  if(form)form.style.display='block';
  if(successEl)successEl.style.display='none';
  if(category){
    var sel=document.getElementById('nxContactCategory');
    if(sel)sel.value=category;
  }
  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

// Mojibake Karakter Düzeltici & UTF-8 JWT Çözücü
function nxFixMojibake(str){
  if(!str)return '';
  try{
    if(/[\u00C2-\u00C5]/.test(str)){
      var bytes=new Uint8Array(str.length);
      for(var i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)&0xff;
      // NOTE: pageJs() is one big template literal. An unescaped hex escape would
      // be parsed at generation time into a REAL U+FFFD and land in site.js,
      // tripping the encoding guard. Doubling the backslash keeps it as text;
      // the browser parses the escape identically at runtime.
      var decoded=new TextDecoder('utf-8').decode(bytes);
      if(decoded && !decoded.includes('\\uFFFD'))return decoded;
    }
  }catch(e){}
  return str;
}
function nxDecodeJwt(token){
  try{
    var base64Url=token.split('.')[1];
    var base64=base64Url.replace(/-/g,'+').replace(/_/g,'/');
    while(base64.length%4)base64+='=';
    var binary=atob(base64);
    var bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    return JSON.parse(new TextDecoder('utf-8').decode(bytes));
  }catch(e){
    try{return JSON.parse(atob(token.split('.')[1]));}catch(err){return {};}
  }
}

function nxCloseContactModal(){
  var m=document.getElementById('nxContactModal');
  if(!m)return;
  m.classList.remove('open');
  setTimeout(function(){
    m.style.display='none';
    nxUnlockScroll();
  },250);
}

function nxSubmitContact(e){
  e.preventDefault();
  var form=document.getElementById('nxContactForm');
  var btn=document.getElementById('nxContactSubmitBtn');
  var successEl=document.getElementById('nxContactSuccess');
  if(!form||!btn)return;

  var name=(document.getElementById('nxContactName').value||'').trim();
  var email=(document.getElementById('nxContactEmail').value||'').trim();
  var cat=document.getElementById('nxContactCategory').value;
  var msg=(document.getElementById('nxContactMsg').value||'').trim();

  if(!name||!email||!msg)return;

  btn.disabled=true;
  var origText=btn.innerHTML;
  btn.innerHTML=form.getAttribute('data-sending')||'Gönderiliyor…';

  // Destek talebi artık kendi Supabase function'ımıza gider (formsubmit.co yok —
  // aktivasyon/spam sorunu kalkar). Talep önce veritabanına yazılır, sonra e-posta.
  var base=(window.NEXUS_CLOUD&&NEXUS_CLOUD.url)?String(NEXUS_CLOUD.url).replace(/[/]+$/,''):'';
  function fallback(){
    // Ağ/sunucu hatası: başarı GÖSTERME (house rule) — kullanıcıya honest alternatif sun.
    btn.disabled=false;
    btn.innerHTML=origText;
    var mailto='mailto:nexus.smarthome.app@gmail.com?subject='+encodeURIComponent('[NEXUS Destek] '+cat+' — '+name)+'&body='+encodeURIComponent('İsim: '+name+'\\nE-posta: '+email+'\\n\\nMesaj:\\n'+msg);
    location.href=mailto;
  }
  if(!base){fallback();return;}
  fetch(base+'/functions/v1/support-ticket',{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify({name:name,email:email,category:cat,message:msg})
  })
  .then(function(r){return r.json().catch(function(){return{};}).then(function(d){return{ok:r.ok&&!!d&&d.ok===true};});})
  .then(function(res){
    btn.disabled=false;
    btn.innerHTML=origText;
    if(res.ok){
      form.style.display='none';
      if(successEl)successEl.style.display='block';
    }else{
      fallback();
    }
  })
  .catch(function(err){fallback();});
}

// Auth & Giriş Kontrolleri
var nxAuthMode='login';
var nxDialogCallback=null;

// Özel NEXUS Dialog (Alert & Prompt) Fonksiyonları
function nxShowAlert(msg, title, type, onOk){
  var isTr=document.documentElement.lang==='tr';
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  var iconEl=document.getElementById('nxDialogIcon');
  var titleEl=document.getElementById('nxDialogTitle');
  var msgEl=document.getElementById('nxDialogMsg');
  var inputWrap=document.getElementById('nxDialogInputWrap');
  var cancelBtn=document.getElementById('nxDialogCancelBtn');
  var confirmBtn=document.getElementById('nxDialogConfirmBtn');

  if(inputWrap)inputWrap.style.display='none';
  if(cancelBtn)cancelBtn.style.display='none';
  if(confirmBtn){
    confirmBtn.textContent = isTr ? 'Anladım' : nxU('Got it');
    confirmBtn.className = 'btn btn-primary w-full';
  }

  type = type || 'info';
  if(iconEl){
    iconEl.className = 'nx-dialog-icon ' + type;
    if(type==='success'){
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    }else if(type==='warning'){
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>';
    }else{
      iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>';
    }
  }

  if(titleEl)titleEl.textContent = title || (isTr ? 'Bilgilendirme' : nxU('Notice'));
  if(msgEl)msgEl.textContent = msg || '';

  nxDialogCallback = onOk || null;
  if(confirmBtn){
    confirmBtn.onclick = function(){
      nxCloseDialog();
      if(nxDialogCallback) nxDialogCallback();
    };
  }

  dlg.style.display='flex';
  setTimeout(function(){dlg.classList.add('open')},10);
  nxLockScroll();
}

function nxShowPrompt(title, msg, defaultValue, onConfirm){
  var isTr=document.documentElement.lang==='tr';
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  var iconEl=document.getElementById('nxDialogIcon');
  var titleEl=document.getElementById('nxDialogTitle');
  var msgEl=document.getElementById('nxDialogMsg');
  var inputWrap=document.getElementById('nxDialogInputWrap');
  var input=document.getElementById('nxDialogInput');
  var cancelBtn=document.getElementById('nxDialogCancelBtn');
  var confirmBtn=document.getElementById('nxDialogConfirmBtn');

  if(inputWrap)inputWrap.style.display='block';
  if(input){
    input.value = defaultValue || '';
    setTimeout(function(){ input.focus(); input.select(); }, 100);
  }
  if(cancelBtn){
    cancelBtn.style.display='inline-flex';
    cancelBtn.textContent = isTr ? 'İptal' : nxU('Cancel');
  }
  if(confirmBtn){
    confirmBtn.textContent = isTr ? 'Kaydet' : nxU('Save');
    confirmBtn.className = 'btn btn-primary';
  }

  if(iconEl){
    iconEl.className = 'nx-dialog-icon edit';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
  }

  if(titleEl)titleEl.textContent = title || '';
  if(msgEl)msgEl.textContent = msg || '';

  nxDialogCallback = onConfirm || null;
  if(confirmBtn){
    confirmBtn.onclick = function(){
      var val = input ? input.value.trim() : '';
      nxCloseDialog();
      if(nxDialogCallback) nxDialogCallback(val);
    };
  }

  dlg.style.display='flex';
  setTimeout(function(){dlg.classList.add('open')},10);
  nxLockScroll();
}

function nxCloseDialog(){
  var dlg=document.getElementById('nxCustomDialog');
  if(!dlg)return;
  dlg.classList.remove('open');
  setTimeout(function(){
    dlg.style.display='none';
    nxUnlockScroll();
  },200);
}

// Avatar ve Kullanıcı Rozeti Yardımcısı (Fotoğraf Varsa Fotoğraf, Yoksa Modern Standart İkon)
var nxUserSvgIcon = '<svg viewBox="0 0 24 24" class="nx-user-icon" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>';

function nxGetAvatarHtml(isLarge){
  var avatarUrl = null;
  try{ avatarUrl = localStorage.getItem('nexusUserAvatar'); }catch(e){}
  if(avatarUrl){
    /* Runtime fallback site-head.js capture-phase error listener tarafindan
       delegated edilir; error event bubble olmadigi icin capture=true sarttir.
       Inline onerror yeniden eklenmeyelidir: eski template literal kacisi iki kere
       kacislanmali (\\') idi; tek kere yazilinca uretilen site.js'te syntax hatasi
       olusuyor ve sitedeki TUM JavaScript oliyordu (olculdu: canli
       nexus-smarthome.pages.dev/assets/site.js "Unexpected string"). */
    return '<img src="' + avatarUrl + '" alt="Avatar" class="nx-avatar-photo" data-nx-avatar-fallback>';
  }
  return nxUserSvgIcon;
}

// Uygulamada değiştirilen profil fotoğrafı (nexus_user_state → nexusAvatar) sitede de
// görünsün: giriş oturumu varsa hesabın senkronlu avatar değeri çekilir ve Google
// metadata avatarının önüne geçer. Uygulama ile aynı görünüm — avatar her yerde aynı.
// Satır yoksa (kullanıcı hiç uygulamadan giriş yapmadıysa) metadata avatarı kalır;
// satır varsa ve boşsa fotoğraf kaldırılmış demektir, varsayılan ikon gösterilir.
function nxFetchSyncedAvatar(){
  try{
    if(window.nxAvatarSaving) return; // yerel kayıt sürüyor: eski uzak değer geri çekilmesin
    var pending=null;
    try{ pending=localStorage.getItem('nxAvatarPending'); }catch(e){}
    if(pending){
      var pv='';
      try{ pv=(JSON.parse(pending)||{}).v; if(typeof pv!=='string') pv=''; }catch(e){}
      nxSiteSaveAvatar(pv); // önceki kayıt buluta gidemedi: önce onu tamamla
      return;
    }
    var s=nxCloudSession();
    if(!s||!s.accessToken||!s.userId) return;
    var cfg=nxCloudConfig();
    if(!cfg.url||!cfg.anonKey) return;
    var url=cfg.url+'/rest/v1/nexus_user_state?select=value&key=eq.nexusAvatar&user_id=eq.'+encodeURIComponent(s.userId);
    fetch(url,{headers:{apikey:cfg.anonKey,Authorization:'Bearer '+s.accessToken}})
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        var now=nxCloudSession();
        if(!now||!now.userId||now.userId!==s.userId) return; // çıkış yapıldı ya da başka hesaba geçildi
        if(!rows||!rows.length) return; // hiç senkronlanmamış: metadata avatarı geçerli
        var v=(rows[0]&&typeof rows[0].value==='string')?rows[0].value:'';
        var cur=null;
        try{ cur=localStorage.getItem('nexusUserAvatar'); }catch(e){}
        if(v===cur) return;
        try{ localStorage.setItem('nexusUserAvatar', v); }catch(e){}
        nxUpdateNavAuth();
        var profileWrap=document.getElementById('nxProfileAvatarWrap');
        if(profileWrap) profileWrap.innerHTML = nxGetAvatarHtml(true);
      })
      .catch(function(){ /* çevrimdışı / erişilemedi: metadata avatarı kalır */ });
  }catch(e){}
}

// --- Sitede avatar değiştirme (uygulamadaki akışın karşılığı) -----------------
// Seçilen dosya 256px JPEG'e sıkıştırılır, yerelde uygulanır ve nexus_user_state
// (key=nexusAvatar) satırına yazılır; uygulama aynı satırdan okuduğu için avatar
// her yerde değişmiş olur. Kayıt buluta gidemezse kuyrukta bekler ve
// nxFetchSyncedAvatar bir sonraki açılışta önce onu tamamlar.
function nxSitePickAvatar(){
  var inp=document.getElementById('nxAvatarFileInput');
  if(inp) inp.click();
}

function nxSiteAvatarFile(input){
  var file=input.files&&input.files[0];
  if(!file) return;
  var reader=new FileReader();
  reader.onload=function(e){
    var raw=e.target.result;
    var img=new Image();
    img.onload=function(){
      try{
        var canvas=document.createElement('canvas');
        var maxDim=256;
        var scale=Math.min(maxDim/img.width,maxDim/img.height,1);
        canvas.width=Math.round(img.width*scale);
        canvas.height=Math.round(img.height*scale);
        var ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        nxSiteApplyAvatar(canvas.toDataURL('image/jpeg',0.85));
      }catch(err){ nxSiteApplyAvatar(raw); }
    };
    img.onerror=function(){ nxSiteApplyAvatar(raw); };
    img.src=raw;
  };
  reader.readAsDataURL(file);
  input.value='';
}

function nxSiteAvatarUpsert(val){
  try{
    var s=nxCloudSession();
    if(!s||!s.accessToken||!s.userId) return Promise.resolve(false);
    var cfg=nxCloudConfig();
    if(!cfg.url||!cfg.anonKey) return Promise.resolve(false);
    return fetch(cfg.url+'/rest/v1/nexus_user_state',{
      method:'POST',
      headers:{
        apikey:cfg.anonKey,
        Authorization:'Bearer '+s.accessToken,
        'Content-Type':'application/json',
        Prefer:'resolution=merge-duplicates'
      },
      body:JSON.stringify({user_id:s.userId,key:'nexusAvatar',value:val,updated_at:new Date().toISOString()})
    }).then(function(r){ return r.ok; },function(){ return false; });
  }catch(e){ return Promise.resolve(false); }
}

function nxSiteSaveAvatar(val){
  window.nxAvatarSaving=true;
  nxSiteAvatarUpsert(val).then(function(ok){
    window.nxAvatarSaving=false;
    try{
      if(ok) localStorage.removeItem('nxAvatarPending');
      else localStorage.setItem('nxAvatarPending', JSON.stringify({v:val}));
    }catch(e){}
  });
}

function nxSiteApplyAvatar(val){
  // "Google fotoğrafına dön" YALNIZCA Google girişinden gelen fotoğrafı saklar:
  // Google hesap avatarı her zaman googleusercontent.com'da barınır. Başka bir
  // https adresi (elle atanmış metadata vb.) geri dönüş kaynağı sayılmaz, böylece
  // seçenek e-posta ile giren kullanıcılara asla görünmez.
  var cur=null;
  try{ cur=localStorage.getItem('nexusUserAvatar'); }catch(e){}
  if(cur && cur.indexOf('data:')!==0 && cur!==val && /googleusercontent\.com|ggpht\.com/i.test(cur)){
    try{ localStorage.setItem('nexusUserGoogleAvatar', cur); }catch(e){}
  }
  try{ localStorage.setItem('nexusUserAvatar', val); }catch(e){}
  nxSiteSaveAvatar(val);
  nxUpdateNavAuth();
  var profileWrap=document.getElementById('nxProfileAvatarWrap');
  if(profileWrap) profileWrap.innerHTML = nxGetAvatarHtml(true);
  nxSiteAvatarActions();
}

function nxSiteRevertGoogleAvatar(){
  var g=null;
  try{ g=localStorage.getItem('nexusUserGoogleAvatar'); }catch(e){}
  if(g) nxSiteApplyAvatar(g);
}

function nxSiteRemoveAvatar(){
  nxSiteApplyAvatar('');
}

function nxSiteAvatarActions(){
  var cur='';
  try{ cur=localStorage.getItem('nexusUserAvatar')||''; }catch(e){}
  var g='';
  try{ g=localStorage.getItem('nexusUserGoogleAvatar')||''; }catch(e){}
  var rev=document.getElementById('nxAvatarRevertGoogle');
  var rm=document.getElementById('nxAvatarRemove');
  if(rev) { rev.style.display = (g && cur!==g) ? '' : 'none'; rev.classList.toggle('nx-site-hidden', !(g && cur!==g)); }
  if(rm) { rm.style.display = (cur.indexOf('data:')===0) ? '' : 'none'; rm.classList.toggle('nx-site-hidden', cur.indexOf('data:')!==0); }
}

// --- Hesap e-postası değiştirme ----------------------------------------------
// Supabase Auth: yeni adrese doğrulama bağlantısı gider; bağlantı onaylanana
// kadar giriş için eski adres geçerli kalır. Eski adres yerelde saklanmaya devam
// eder (oturum hâlâ o hesabın belirteciyle çalışır).
function nxChangeEmailPrompt(){
  var isTr=document.documentElement.lang==='tr';
  var s=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!s||!s.accessToken||!cfg.url||!cfg.anonKey){ nxAuthUnavailable(); return; }
  var cur='';
  try{ cur=localStorage.getItem('nexusCurrentUser')||''; }catch(e){}
  nxShowPrompt(
    isTr?'E-posta Adresini Değiştir':nxU('Change Email Address'),
    isTr
      ? ('Mevcut adres: '+(cur||'—')+'. Yeni adrese bir doğrulama bağlantısı gönderilir; bağlantıyı onaylayana kadar girişte eski adres kullanılır.')
      : ('Current address: '+(cur||'—')+'. A confirmation link will be sent to the new address; the old one keeps working for sign-in until you confirm.'),
    '',
    nxSubmitEmailChange
  );
}

function nxSubmitEmailChange(val){
  var isTr=document.documentElement.lang==='tr';
  if(!val){ nxShowAlert(isTr?'Yeni e-posta adresini girin.':nxU('Enter the new email address.'),isTr?'Eksik bilgi':nxU('Missing info'),'warning'); return; }
  if(val.indexOf('@')<1 || !/^\\S+@\\S+\\.\\S+$/.test(val)){ nxShowAlert(isTr?'Geçerli bir e-posta adresi girin.':nxU('Enter a valid email address.'),isTr?'Geçersiz adres':nxU('Invalid address'),'warning'); return; }
  var s=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!s||!s.accessToken||!cfg.url||!cfg.anonKey){ nxAuthUnavailable(); return; }
  fetch(cfg.url+'/auth/v1/user',{
    method:'PUT',
    headers:{
      'apikey':cfg.anonKey,
      'Authorization':'Bearer '+s.accessToken,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({email:val})
  })
  .then(function(res){
    return res.json().then(function(data){
      if(!res.ok){ throw new Error(data.msg||data.message||data.error_description||(isTr?'E-posta değiştirilemedi.':nxU('Could not change the email.'))); }
      return data;
    });
  })
  .then(function(){
    nxShowAlert(
      isTr
        ? ('Doğrulama bağlantısı '+val+' adresine gönderildi. Bağlantıya tıkladığında adresin değişir; o zamana kadar girişte eski adres geçerli kalır.')
        : ('A confirmation link was sent to '+val+'. Your address changes once you click it; until then the old address keeps working for sign-in.'),
      isTr?'Bağlantı gönderildi':nxU('Link sent'),'success');
  })
  .catch(function(err){
    var msg=String((err&&err.message)||'');
    var text=msg;
    if(/already registered|already been registered|already exists|duplicate/i.test(msg)) text=isTr?'Bu e-posta zaten bir hesaba bağlı.':nxU('That email is already registered.');
    else if(/not allowed|not authorized/i.test(msg)) text=isTr?'Bu e-posta sağlayıcısıyla kayıt yapılamıyor.':nxU('Signups with this email provider are not allowed.');
    else if(/oturum/i.test(msg)) text=isTr?'Oturum bulunamadı. Çıkış yapıp tekrar giriş yap.':nxU('Session not found. Sign out and sign in again.');
    nxShowAlert(text,isTr?'Değiştirilemedi':nxU('Not changed'),'warning');
  });
}

function nxUpdateNavAuth(){
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  var btn=document.getElementById('nxNavAuthBtn');
  var label=document.getElementById('nxNavAuthLabel');
  var avatarWrap=document.getElementById('nxNavAuthAvatar');
  if(!btn||!label)return;
  var isTr=document.documentElement.lang==='tr';
  if(user){
    btn.classList.add('logged-in');
    var customName=null;
    try{
      customName=localStorage.getItem('nexusUserName');
      if(customName){
        var fixed=nxFixMojibake(customName);
        if(fixed!==customName){customName=fixed;localStorage.setItem('nexusUserName',fixed);}
      }
    }catch(e){}
    var displayName = customName || user.split('@')[0];
    label.textContent = displayName;
    label.title = displayName + ' (' + user + ')';
    if(avatarWrap){
      avatarWrap.innerHTML='<div class="nx-nav-avatar">' + nxGetAvatarHtml(false) + '<span class="dot-online"></span></div>';
    }
    // Uygulamada seçilen profil fotoğrafı sitede de görünsün (senkronlu avatar).
    nxFetchSyncedAvatar();
  }else{
    btn.classList.remove('logged-in');
    label.textContent = isTr ? 'Giriş Yap' : nxU('Sign In');
    label.title = '';
    if(avatarWrap){
      avatarWrap.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 21a8 8 0 0 0-16 0"/></svg>';
    }
  }
}

function nxOpenAuthModal(){
  var m=document.getElementById('nxAuthModal');
  if(!m)return;
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  var formView=document.getElementById('nxAuthFormView');
  var profileView=document.getElementById('nxAuthProfileView');
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  var isTr=document.documentElement.lang==='tr';
  if(recoveryView)recoveryView.style.display='none';

  if(user){
    if(formView)formView.style.display='none';
    if(profileView)profileView.style.display='flex';
    var customName=null;
    try{
      customName=localStorage.getItem('nexusUserName');
      if(customName){
        var fixed=nxFixMojibake(customName);
        if(fixed!==customName){customName=fixed;localStorage.setItem('nexusUserName',fixed);}
      }
    }catch(e){}
    var displayName = customName || user.split('@')[0];
    
    var avatarWrap=document.getElementById('nxProfileAvatarWrap');
    var nameEl=document.getElementById('nxProfileNameDisplay');
    var emailEl=document.getElementById('nxProfileEmail');
    if(avatarWrap) avatarWrap.innerHTML = nxGetAvatarHtml(true);
    if(nameEl)nameEl.textContent = displayName;
    if(emailEl)emailEl.textContent = user;
    nxSiteAvatarActions();
    
    var plusPlan = '';
    try {
      plusPlan = localStorage.getItem('nexusPlusPlan') || '';
      if (!plusPlan && window.nexusGetItem) plusPlan = window.nexusGetItem('nexusPlusPlan') || '';
    } catch (e) {}
    var plusActive = plusPlan === 'Aylık' || plusPlan === 'Yıllık';
    if (!plusActive) {
      try { plusActive = localStorage.getItem('nexusPlusActive') === 'true'; } catch (e) {}
    }
    var planTag=document.getElementById('nxProfilePlanTag');
    if(planTag){
      planTag.classList.toggle('is-free', !plusActive);
      if(!plusActive) planTag.textContent = isTr ? 'Ücretsiz' : nxU('Free');
      else if(plusPlan === 'Yıllık') planTag.textContent = isTr ? 'NEXUS+ · Yıllık' : nxU('NEXUS+ · Yearly');
      else if(plusPlan === 'Aylık') planTag.textContent = isTr ? 'NEXUS+ · Aylık' : nxU('NEXUS+ · Monthly');
      else planTag.textContent = 'NEXUS+';
    }
    var perksFree=document.getElementById('nxProfilePerksFree');
    var perksPlus=document.getElementById('nxProfilePerksPlus');
    if(perksFree)perksFree.classList.toggle('is-hidden', plusActive);
    if(perksPlus)perksPlus.classList.toggle('is-hidden', !plusActive);
    var upgrade=document.getElementById('nxProfileUpgrade');
    if(upgrade)upgrade.classList.toggle('is-hidden', plusActive);
    m.classList.add('nx-account-open');
    m.setAttribute('aria-labelledby','nxProfileNameDisplay');
  }else{
    if(formView)formView.style.display='block';
    if(profileView)profileView.style.display='none';
    m.classList.remove('nx-account-open');
    m.setAttribute('aria-labelledby','nxAuthTitle');
    var alertEl=document.getElementById('nxAuthAlert');
    if(alertEl)alertEl.style.display='none';
  }

  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

function nxEditProfileName(){
  var isTr=document.documentElement.lang==='tr';
  var curName='';
  try{curName=nxFixMojibake(localStorage.getItem('nexusUserName')||'');}catch(e){}
  nxShowPrompt(
    isTr ? 'İsmi Düzenle' : nxU('Edit Display Name'),
    isTr ? 'Hesabınız için görünecek yeni bir isim girin:' : nxU('Enter your new display name:'),
    curName,
    function(newName){
      if(!newName)return;
      try{localStorage.setItem('nexusUserName', nxFixMojibake(newName));}catch(e){}
      nxUpdateNavAuth();
      nxOpenAuthModal();
    }
  );
}

// cloud-config.js CI'da üretilir; değer yoksa ağa gitmek yerine nedeni söylenir.
/* Bulut adresi + anonim anahtar build çıktısına gömülmez; sayfa /assets/cloud-config.js
   üzerinden gelir (gitignore'dur, CI/site yayınıda üretilir). Yoksa auth 'unavailable' der. */
function nxCloudConfig(){
  var c = (typeof window !== 'undefined' && window.NEXUS_CLOUD) || {};
  return { url: c.url || '', anonKey: c.anonKey || '' };
}
function nxAuthUnavailableMsg(){
  var isTr=document.documentElement.lang==='tr';
  return isTr?'Hesap işlemleri bu sürümde kapalı (bulut yapılandırması yok). Uygulamayı indirip oradan giriş yapabilirsin.':nxU('Account actions are off in this build (no cloud config). Download the app and sign in there.');
}
function nxAuthUnavailable(){
  var isTr=document.documentElement.lang==='tr';
  nxShowAlert(nxAuthUnavailableMsg(),isTr?'Kullanımda değil':nxU('Not available'),'warning');
}

function nxSendPasswordReset(){
  var isTr=document.documentElement.lang==='tr';
  var user=null;
  try{user=localStorage.getItem('nexusCurrentUser');}catch(e){}
  if(!user)return;
  var SUPABASE_URL=nxCloudConfig().url;
  var SUPABASE_KEY=nxCloudConfig().anonKey;
  if(!SUPABASE_URL||!SUPABASE_KEY){nxAuthUnavailable();return;}
  return fetch(SUPABASE_URL+'/auth/v1/recover?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname),{
    method:'POST',
    headers:{'apikey':SUPABASE_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({email:user})
  })
  .then(function(res){
    if(!res.ok)throw new Error('Recovery email rejected');
    nxShowAlert(
      isTr ? 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi ('+user+').' : nxU('Password reset link sent to your email ({0}).').replace('{0}',user),
      isTr ? 'Bağlantı Gönderildi' : nxU('Reset Link Sent'),
      'success'
    );
  })
  .catch(function(){
    nxShowAlert(
      isTr ? 'Şifre sıfırlama e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.' : nxU('Could not send reset email. Please try again later.'),
      isTr ? 'Hata' : nxU('Error'),
      'warning'
    );
  });
}

function nxCloseAuthModal(){
  var m=document.getElementById('nxAuthModal');
  if(!m)return;
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  if(recoveryView && recoveryView.style.display!=='none'){
    recoveryView.style.display='none';
    nxRecoveryToken=null;nxRecoveryRefresh=null;nxRecoveryEmail='';nxRecoveryImage=null;nxRecoveryUserId='';
  }
  m.classList.remove('open');
  setTimeout(function(){
    m.style.display='none';
    nxUnlockScroll();
  },250);
}

function nxToggleAuthMode(){
  var isTr=document.documentElement.lang==='tr';
  var title=document.getElementById('nxAuthTitle');
  var sub=document.getElementById('nxAuthSubtitle');
  var submitBtn=document.getElementById('nxAuthSubmitBtn');
  var switchPrompt=document.getElementById('nxAuthSwitchPrompt');
  var alertEl=document.getElementById('nxAuthAlert');
  if(alertEl)alertEl.style.display='none';

  if(nxAuthMode==='login'){
    nxAuthMode='signup';
    if(title)title.textContent=isTr?'Yeni Hesap Oluştur':nxU('Create Account');
    if(sub)sub.textContent=isTr?'Evini tek merkezden yönetmek için hemen ücretsiz kaydol.':nxU('Sign up free to control your home with zero lock-in.');
    if(submitBtn)submitBtn.innerHTML='<span>'+(isTr?'Kayıt Ol':nxU('Sign Up'))+'</span>';
    if(switchPrompt)switchPrompt.textContent=isTr?'Zaten hesabınız var mı? Giriş Yap':nxU('Already have an account? Sign In');
  }else{
    nxAuthMode='login';
    if(title)title.textContent=isTr?'Tekrar Hoş Geldin':nxU('Welcome Back');
    if(sub)sub.textContent=isTr?'Evini tek merkezden yönetmek için giriş yap.':nxU('Sign in to manage your smart home.');
    if(submitBtn)submitBtn.innerHTML='<span>'+(isTr?'Giriş Yap':nxU('Sign In'))+'</span>';
    if(switchPrompt)switchPrompt.textContent=isTr?'Hesabın yok mu? Yeni Hesap Oluştur':nxU("Don't have an account? Sign up");
  }
}

function nxTogglePwVisible(){
  var input=document.getElementById('nxAuthPassword');
  var iconEl=document.getElementById('nxPwEyeIcon');
  if(!input||!iconEl)return;
  if(input.type==='password'){
    input.type='text';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  }else{
    input.type='password';
    iconEl.innerHTML='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/></svg>';
  }
}

// Hosted site OAuth: app/Desktop akışından ayrı bu paket için de aynı fail-closed kuralları.
// JWT decode yalnızca cross-check'tir; oturum/parola yazmanın kanıtı exact Bearer GET sonucudur.
function nxOAuthError(code,message){
  var error=new Error(message||code);
  error.code=code;
  return error;
}
function nxOAuthRandomState(){
  try{
    var cryptoObj=(typeof window!=='undefined'&&window.crypto)||(typeof crypto!=='undefined'?crypto:null);
    if(!cryptoObj||typeof cryptoObj.getRandomValues!=='function'||typeof btoa!=='function')return '';
    var bytes=new Uint8Array(32);
    cryptoObj.getRandomValues(bytes);
    var binary='';
    for(var i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
    return btoa(binary).split('+').join('-').split('/').join('_').replace(/=+$/,'');
  }catch(e){return '';}
}
function nxOAuthStoreState(state){
  if(!state)return false;
  var raw=JSON.stringify({value:state,at:Date.now()});
  try{
    localStorage.setItem('nexusSiteOAuthState',raw);
    return localStorage.getItem('nexusSiteOAuthState')===raw;
  }catch(e){return false;}
}
// await ÖNCESİ synchronous read+remove: mismatch/replay de saklanan state'i tüketir.
function nxOAuthConsumeState(expected){
  var raw=null;
  try{
    raw=localStorage.getItem('nexusSiteOAuthState');
    localStorage.removeItem('nexusSiteOAuthState');
  }catch(e){return false;}
  if(!raw||!expected)return false;
  try{
    var record=JSON.parse(raw);
    var at=record&&Number(record.at);
    var age=Date.now()-at;
    return !!(record&&typeof record.value==='string'&&record.value===expected&&isFinite(at)&&age>=0&&age<=600000);
  }catch(e){return false;}
}
function nxOAuthUrlWithState(url,state){
  var value=String(url||'');
  var hashIdx=value.indexOf('#');
  var hash=hashIdx>=0?value.slice(hashIdx):'';
  var base=hashIdx>=0?value.slice(0,hashIdx):value;
  var queryIdx=base.indexOf('?');
  var path=queryIdx>=0?base.slice(0,queryIdx):base;
  var params=new URLSearchParams(queryIdx>=0?base.slice(queryIdx+1):'');
  params.delete('nx_state');
  params.append('nx_state',state);
  return path+'?'+params.toString()+hash;
}
function nxOAuthCallbackKeys(){
  return {
    access_token:1,refresh_token:1,expires_in:1,expires_at:1,token_type:1,
    provider_token:1,provider_refresh_token:1,type:1,code:1,error:1,error_code:1,
    error_description:1,nx_state:1
  };
}
function nxOAuthSecurityKeys(){
  return ['access_token','refresh_token','expires_in','expires_at','token_type','type','code','error','error_code','error_description','provider_token','provider_refresh_token','nx_state'];
}
function nxOAuthUnique(values){
  var out=[];
  for(var i=0;i<values.length;i++)if(out.indexOf(values[i])===-1)out.push(values[i]);
  return out;
}
function nxOAuthCallbackPresent(){
  // site.js her pazarlama sayfasında çalışır: sıradan type/code parametreleri OAuth sayılmaz.
  var markers=['access_token','error','error_description','error_code','nx_state'];
  var query=new URLSearchParams(String(window.location.search||'').replace(/^[?]/,''));
  var hash=new URLSearchParams(String(window.location.hash||'').replace(/^#/,''));
  for(var i=0;i<markers.length;i++){
    if(query.getAll(markers[i]).length||hash.getAll(markers[i]).length)return true;
  }
  return false;
}
function nxOAuthReadCallback(){
  var queryRaw=String(window.location.search||'').replace(/^[?]/,'');
  var hashRaw=String(window.location.hash||'').replace(/^#/,'');
  var query=new URLSearchParams(queryRaw);
  var hash=new URLSearchParams(hashRaw);
  var keys=nxOAuthSecurityKeys();
  for(var i=0;i<keys.length;i++){
    var key=keys[i];
    var values=query.getAll(key).concat(hash.getAll(key));
    if(nxOAuthUnique(values).length>1){
      throw nxOAuthError(key==='nx_state'?'oauth_state_invalid':'oauth_callback_invalid','Conflicting OAuth callback parameters');
    }
  }
  var merged=new URLSearchParams(queryRaw);
  hash.forEach(function(value,key){merged.append(key,value);});
  return {params:merged,query:query,hash:hash};
}
function nxOAuthCleanComponent(raw){
  var params=new URLSearchParams(String(raw||'').replace(/^[?#]/,''));
  var keys=nxOAuthCallbackKeys();
  Object.keys(keys).forEach(function(key){params.delete(key);});
  return params.toString();
}
function nxOAuthCleanLocation(){
  if(typeof history==='undefined'||!history.replaceState)return null;
  try{
    var search=nxOAuthCleanComponent(window.location.search);
    var hash=nxOAuthCleanComponent(window.location.hash);
    var url=String(window.location.pathname||'/')+(search?'?'+search:'')+(hash?'#'+hash:'');
    history.replaceState(null,'',url);
    return url;
  }catch(e){return null;}
}
function nxOAuthCaptureImage(){
  var keys=['nexusCurrentUser','nexus_cloud_session','nexusUserName','nexusUserAvatar'];
  var image=[];
  try{
    for(var i=0;i<keys.length;i++)image.push({key:keys[i],value:localStorage.getItem(keys[i])});
    return image;
  }catch(e){return null;}
}
function nxOAuthImageMatches(image){
  if(!image)return false;
  try{
    for(var i=0;i<image.length;i++){
      if(localStorage.getItem(image[i].key)!==image[i].value)return false;
    }
    return true;
  }catch(e){return false;}
}
function nxOAuthUserForToken(access,cfg){
  if(!access||!cfg||!cfg.url||!cfg.anonKey)return Promise.reject(nxOAuthError('oauth_identity_mismatch','OAuth cloud configuration is missing'));
  return fetch(cfg.url+'/auth/v1/user',{
    method:'GET',
    headers:{'apikey':cfg.anonKey,'Authorization':'Bearer '+access,'Accept':'application/json'}
  }).then(function(res){
    return res.json().catch(function(){return {};}).then(function(user){
      if(!res.ok||!user||!user.id)throw nxOAuthError('oauth_identity_mismatch','Bearer token was not accepted by the server');
      var claims=nxDecodeJwt(access);
      if(!claims||!claims.sub||String(claims.sub)!==String(user.id)){
        throw nxOAuthError('oauth_identity_mismatch','Bearer token identity does not match the server user');
      }
      return user;
    });
  });
}
// Önce entry image hâlâ güncel mi diye bakar; yazma hatasında yalnız kendi journal kayıtlarını
// best-effort geri alır. localStorage compare-and-set atomikliği ayrı bilinen platform sınırıdır.
function nxOAuthWriteSession(user,access,refresh,image,fallbackEmail){
  if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed before the write');
  var meta=(user&&user.user_metadata)||{};
  var email=String((user&&user.email)||fallbackEmail||'');
  var name=String(meta.full_name||meta.name||'');
  var avatar=String(meta.avatar_url||meta.picture||'');
  var session=JSON.stringify({accessToken:access,refreshToken:refresh||'',userId:user.id,email:email});
  var writes=[
    {key:'nexusCurrentUser',value:email||null},
    {key:'nexusUserName',value:name?nxFixMojibake(name):null},
    {key:'nexusUserAvatar',value:avatar||null},
    {key:'nexus_cloud_session',value:session}
  ];
  var journal=[];
  try{
    for(var i=0;i<writes.length;i++){
      var item=writes[i];
      var record={key:item.key,before:localStorage.getItem(item.key),after:null};
      record.after=record.before;
      journal.push(record);
      if(item.value===null)localStorage.removeItem(item.key);
      else localStorage.setItem(item.key,item.value);
      record.after=localStorage.getItem(item.key);
      if(record.after!==item.value)throw nxOAuthError('oauth_storage_conflict','OAuth storage write could not be verified');
    }
  }catch(error){
    for(var j=journal.length-1;j>=0;j--){
      var entry=journal[j];
      try{
        if(localStorage.getItem(entry.key)!==entry.after)continue;
        if(entry.before===null)localStorage.removeItem(entry.key);
        else localStorage.setItem(entry.key,entry.before);
      }catch(ignore){}
    }
    throw error;
  }
  return JSON.parse(session);
}
function nxOAuthConfirm(type){
  var isTr=document.documentElement.lang==='tr';
  var message=isTr?'Bu e-posta bağlantısı doğrulanıp NEXUS hesabınızda işlem açacak. Bu bağlantıyı siz istediniz ve devam etmek istiyor musunuz?':nxU('This email link will be validated and open a NEXUS account action. Did you request this link and do you want to continue?');
  if(type==='invite')message=isTr?'Bu davet bağlantısı doğrulanıp zorunlu parola kurulumunu açacak. Devam etmek istiyor musunuz?':nxU('This invite link will be validated and open the required password setup. Do you want to continue?');
  else if(type==='recovery')message=isTr?'Bu bağlantı doğrulanıp parola sıfırlama ekranını açacak. Bu sıfırlamayı siz istediniz ve devam etmek istiyor musunuz?':nxU('This link will be validated and open password reset. Did you request this reset and do you want to continue?');
  else if(type==='email_change')message=isTr?'Bu bağlantı e-posta adresi değişikliğini onaylayıp NEXUS hesabında yeni bir oturum açacak. Devam etmek istiyor musunuz?':nxU('This link will confirm the email change and open a new NEXUS session. Do you want to continue?');
  try{return typeof window.confirm==='function'&&window.confirm(message)===true;}catch(e){return false;}
}
function nxOAuthShowError(error){
  var isTr=document.documentElement.lang==='tr';
  var code=String((error&&error.code)||'');
  var message=isTr?'Oturum bağlantısı doğrulanamadı. Lütfen yeniden deneyin.':nxU('The sign-in link could not be validated. Please try again.');
  if(code==='oauth_state_invalid'||code==='oauth_identity_mismatch')message=isTr?'Oturum bağlantısı geçersiz, süresi dolmuş veya zaten kullanılmış. Yeniden deneyin.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
  else if(code==='oauth_state_conflict'||code==='oauth_storage_conflict')message=isTr?'Hesap oturumu başka bir sekmede değişti. Lütfen tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
  else if(code==='oauth_cleanup_failed')message=isTr?'Bağlantı adres çubuğundan temizlenemedi; oturum açılmadı. Sayfayı yenileyip tekrar deneyin.':nxU('The link could not be removed from the address bar, so no session was opened. Reload the page and try again.');
  nxShowAlert(message,isTr?'Hata':nxU('Error'),'warning');
}
function nxHandleOAuthCallback(){
  // Before-image state/confirm/cleanup ÖNCESİ entry'de alınır; response-first yeni hesap absorb edilmez.
  var image=nxOAuthCaptureImage();
  if(!nxOAuthCallbackPresent())return Promise.resolve(null);
  var callback;
  try{callback=nxOAuthReadCallback();}catch(error){
    nxOAuthConsumeState('');
    nxOAuthCleanLocation();
    nxOAuthShowError(error);
    return Promise.resolve(null);
  }
  var params=callback.params;
  if(!image){
    nxOAuthCleanLocation();
    nxOAuthShowError(nxOAuthError('oauth_storage_conflict','OAuth storage is unavailable'));
    return Promise.resolve(null);
  }
  var access=params.get('access_token')||'';
  if(!access){
    var callbackState=params.get('nx_state')||'';
    var hasError=!!(params.get('error_description')||params.get('error')||params.get('error_code'));
    if(callbackState&&!nxOAuthConsumeState(callbackState)){
      nxOAuthCleanLocation();
      nxOAuthShowError(nxOAuthError('oauth_state_invalid','OAuth error state is invalid or already used'));
      return Promise.resolve(null);
    }
    // State'siz hata pending provider state'i yakmaz; ham error metni genuine NEXUS dialogunda
    // saldırgan metni olarak yansıtılmaz. Yalnız lokalize genel hata gösterilir.
    nxOAuthCleanLocation();
    if(hasError||callbackState)nxOAuthShowError(nxOAuthError(hasError?'oauth_callback_invalid':'oauth_state_invalid','OAuth callback returned an error'));
    return Promise.resolve(null);
  }
  var type=String(params.get('type')||'').toLowerCase();
  var state=params.get('nx_state')||'';
  var refresh=params.get('refresh_token')||'';
  var stateless=['signup','magiclink','email','email_change','invite','recovery'].indexOf(type)>=0;
  if(state||!stateless){
    // Provider/no-type/unknown type state'siz kabul edilmez; consume karşılaştırmadan önce remove yapar.
    if(!nxOAuthConsumeState(state)){
      nxOAuthCleanLocation();
      nxOAuthShowError(nxOAuthError('oauth_state_invalid','OAuth state is invalid or already used'));
      return Promise.resolve(null);
    }
  }else if(!nxOAuthConfirm(type)){
    // Relabel edilmiş provider token'ı da type etiketiyle muaf tutulmaz; confirm zorunludur.
    nxOAuthCleanLocation();
    return Promise.resolve(null);
  }
  var cleaned=nxOAuthCleanLocation();
  if(cleaned===null){
    nxOAuthShowError(nxOAuthError('oauth_cleanup_failed','OAuth callback URL could not be cleaned'));
    return Promise.resolve(null);
  }
  if(!nxOAuthImageMatches(image)){
    nxOAuthShowError(nxOAuthError('oauth_state_conflict','OAuth session changed during callback cleanup'));
    return Promise.resolve(null);
  }
  var cfg=nxCloudConfig();
  if(!cfg.url||!cfg.anonKey){nxAuthUnavailable();return Promise.resolve(null);}
  if(type==='invite'||type==='recovery'){
    // Davet/kurtarma session YAZMAZ; exact Bearer GET + sub cross-check sonrası zorunlu parola formu açar.
    return nxOAuthUserForToken(access,cfg).then(function(user){
      if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed during validation');
      nxRecoveryToken=access;
      nxRecoveryRefresh=refresh;
      nxRecoveryEmail=String(user.email||'');
      nxRecoveryImage=image;
      nxRecoveryUserId=String(user.id);
      nxShowRecovery();
      return null;
    }).catch(function(error){nxOAuthShowError(error);return null;});
  }
  return nxOAuthUserForToken(access,cfg).then(function(user){
    if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','OAuth session changed during validation');
    nxOAuthWriteSession(user,access,refresh,image,'');
    nxUpdateNavAuth();
    if(type==='signup'||type==='magiclink'||type==='email'||type==='email_change'){
      var isTr=document.documentElement.lang==='tr';
      nxShowAlert(isTr?'E-posta adresiniz doğrulandı ve giriş yapıldı.':nxU('Your email is verified and you are signed in.'),isTr?'Giriş Yapıldı':nxU('Sign In'),'success');
    }
    return user;
  }).catch(function(error){nxOAuthShowError(error);return null;});
}

function nxGoogleLogin(){
  var cfg=nxCloudConfig();
  if(!cfg.url||!cfg.anonKey){nxAuthUnavailable();return;}
  var state=nxOAuthRandomState();
  if(!state||!nxOAuthStoreState(state)){
    var isTr=document.documentElement.lang==='tr';
    nxShowAlert(isTr?'Güvenli oturum bu tarayıcıda başlatılamadı. Lütfen tekrar deneyin.':nxU('Secure sign-in could not be started in this browser. Please try again.'),isTr?'Hata':nxU('Error'),'warning');
    return;
  }
  var redir=nxOAuthUrlWithState(window.location.origin+window.location.pathname,state);
  window.location.href=cfg.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(redir);
}

function nxForgotPassword(){
  var isTr=document.documentElement.lang==='tr';
  var email=(document.getElementById('nxAuthEmail').value||'').trim();
  nxShowPrompt(
    isTr ? 'Şifremi Unuttum' : nxU('Forgot Password'),
    isTr ? 'Şifre sıfırlama bağlantısı gönderilecek e-posta adresinizi girin:' : nxU('Enter your email address to receive a password reset link:'),
    email,
    function(inputEmail){
      if(!inputEmail)return;
      var alertEl=document.getElementById('nxAuthAlert');
      var SUPABASE_URL=nxCloudConfig().url;
      var SUPABASE_KEY=nxCloudConfig().anonKey;
      if(!SUPABASE_URL||!SUPABASE_KEY){if(alertEl){alertEl.textContent=nxAuthUnavailableMsg();alertEl.style.display='block';}return;}
      return fetch(SUPABASE_URL+'/auth/v1/recover?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname),{
        method:'POST',
        headers:{'apikey':SUPABASE_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({email:inputEmail})
      })
      .then(function(res){
        if(!res.ok)throw new Error('Recovery email rejected');
        nxShowAlert(
          isTr ? 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi ('+inputEmail+').' : nxU('Password reset link sent to your email ({0}).').replace('{0}',inputEmail),
          isTr ? 'Bağlantı Gönderildi' : nxU('Reset Link Sent'),
          'success'
        );
      })
      .catch(function(){
        nxShowAlert(
          isTr ? 'Şifre sıfırlama e-postası gönderilemedi.' : nxU('Could not send reset email.'),
          isTr ? 'Hata' : nxU('Error'),
          'warning'
        );
      });
    }
  );
}

/* ---------- Şifre sıfırlama bağlantısı (site köküne dönen recovery akışı) ----------
   Supabase bağlantısı #access_token=…&type=recovery ile döner. Token oturum olarak
   yazılmaz; kullanıcı yeni şifresini kaydedince oturum açılır. */
var nxRecoveryToken=null;
var nxRecoveryRefresh=null;
var nxRecoveryEmail='';
var nxRecoveryImage=null;
var nxRecoveryUserId='';

function nxShowRecovery(){
  var m=document.getElementById('nxAuthModal');
  var formView=document.getElementById('nxAuthFormView');
  var profileView=document.getElementById('nxAuthProfileView');
  var recoveryView=document.getElementById('nxAuthRecoveryView');
  if(!m||!recoveryView)return;
  if(formView)formView.style.display='none';
  if(profileView)profileView.style.display='none';
  recoveryView.style.display='block';
  m.classList.remove('nx-account-open');
  m.setAttribute('aria-labelledby','nxRecoveryTitle');
  var emailEl=document.getElementById('nxRecoveryEmail');
  if(emailEl)emailEl.textContent=nxRecoveryEmail||'';
  var alertEl=document.getElementById('nxRecoveryAlert');
  if(alertEl)alertEl.style.display='none';
  m.style.display='flex';
  setTimeout(function(){m.classList.add('open')},10);
  nxLockScroll();
}

function nxSubmitRecovery(e){
  e.preventDefault();
  var isTr=document.documentElement.lang==='tr';
  var a=(document.getElementById('nxRecoveryPassword')||{}).value||'';
  var b=(document.getElementById('nxRecoveryPassword2')||{}).value||'';
  var btn=document.getElementById('nxRecoverySubmitBtn');
  var alertEl=document.getElementById('nxRecoveryAlert');
  var cfg=nxCloudConfig();
  var token=nxRecoveryToken;
  var refresh=nxRecoveryRefresh;
  var image=nxRecoveryImage||nxOAuthCaptureImage();
  var expectedUserId=String(nxRecoveryUserId||'');

  function fail(msg){
    if(alertEl){alertEl.textContent=msg;alertEl.style.display='block';}
  }
  if(!token){fail(isTr?'Sıfırlama bağlantısı geçersiz. Yeni bir bağlantı isteyin.':nxU('This reset link is invalid. Please request a new one.'));return;}
  if(a.length<6){fail(isTr?'Şifre en az 6 karakter olmalıdır.':nxU('Password must be at least 6 characters.'));return;}
  if(a!==b){fail(isTr?'Şifreler eşleşmiyor.':nxU('Passwords do not match.'));return;}
  if(!cfg.url||!cfg.anonKey){fail(nxAuthUnavailableMsg());return;}
  if(!image){fail(isTr?'Oturum depolaması okunamıyor. Bağlantıyı yeniden açın.':nxU('The sign-in link could not be validated. Please try again.'));return;}

  var origText=btn?btn.innerHTML:'';
  if(btn){btn.disabled=true;btn.innerHTML=isTr?'Kaydediliyor…':nxU('Saving…');}
  if(alertEl)alertEl.style.display='none';
  var validatedUser=null;
  var putAttempted=false;
  var putRejected=false;
  var passwordUpdated=false;

  // Parola PUT ÖNCESİ exact Bearer GET + sub cross-check; session yazmadan ÖNCE PUT sonrası yeniden GET.
  return nxOAuthUserForToken(token,cfg).then(function(user){
    validatedUser=user;
    if(!nxOAuthImageMatches(image))throw nxOAuthError('oauth_state_conflict','Recovery session changed before password write');
    putAttempted=true;
    return fetch(cfg.url+'/auth/v1/user',{
      method:'PUT',
      headers:{
        'apikey':cfg.anonKey,
        'Authorization':'Bearer '+token,
        'Content-Type':'application/json'
      },
      body:JSON.stringify({password:a})
    });
  })
  .then(function(res){
    if(res.ok)passwordUpdated=true;
    else putRejected=true;
    return res.json().catch(function(){return {};}).then(function(data){
      if(!res.ok)throw new Error(data.msg||data.message||data.error_description||(isTr?'Şifre kaydedilemedi.':nxU('Could not save the password.')));
      return data;
    });
  })
  .then(function(){return nxOAuthUserForToken(token,cfg);})
  .then(function(user){
    if(validatedUser&&String(user.id)!==String(validatedUser.id))throw nxOAuthError('oauth_identity_mismatch','Recovery identity changed during password setup');
    if(expectedUserId&&String(user.id)!==expectedUserId)throw nxOAuthError('oauth_identity_mismatch','Recovery identity does not match the validated callback');
    nxOAuthWriteSession(user,token,refresh,image,nxRecoveryEmail);
    if(btn){btn.disabled=false;btn.innerHTML=origText;}
    nxRecoveryToken=null;nxRecoveryRefresh=null;nxRecoveryEmail='';nxRecoveryImage=null;nxRecoveryUserId='';
    nxCloseAuthModal();
    nxUpdateNavAuth();
    nxShowAlert(
      isTr?'Şifreniz güncellendi ve hesabınıza giriş yapıldı.':nxU('Your password has been updated and you are signed in.'),
      isTr?'Şifre Güncellendi':nxU('Password Updated'),
      'success'
    );
    return user;
  })
  .catch(function(err){
    if(btn){btn.disabled=false;btn.innerHTML=origText;}
    if(passwordUpdated){
      fail(isTr?'Şifreniz güncellendi; ancak oturum açılamadı. Lütfen yeni şifrenizle giriş yapın.':nxU('Your password was updated, but the session could not be opened. Please sign in with your new password.'));
      return null;
    }
    if(putAttempted&&!putRejected){
      fail(isTr?'Şifre güncellemesinin sonucu doğrulanamadı. Yeni şifrenizle giriş yapmayı deneyin; eski şifreniz hâlâ çalışıyorsa yeni bir bağlantı isteyin.':nxU('The password update result could not be confirmed. Try signing in with the new password; if the old password still works, request a new link.'));
      return null;
    }
    var code=String((err&&err.code)||'');
    var msg=String((err&&err.message)||'');
    if(code==='oauth_state_conflict'||code==='oauth_storage_conflict')msg=isTr?'Hesap oturumu başka bir sekmede değişti. Bağlantıyı yeniden açıp tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
    else if(code==='oauth_identity_mismatch')msg=isTr?'Bağlantı sunucudaki hesapla eşleşmiyor. Yeni bir bağlantı isteyin.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
    else if(/expired|invalid|jwt/i.test(msg))msg=isTr?'Bağlantının süresi dolmuş. Yeni bir sıfırlama bağlantısı isteyin.':nxU('This link has expired. Please request a new reset link.');
    else if(/same|different/i.test(msg))msg=isTr?'Yeni şifre eskisinden farklı olmalı.':nxU('The new password must be different from the old one.');
    fail(msg||(isTr?'Şifre kaydedilemedi.':nxU('Could not save the password.')));
    return null;
  });
}

function nxSubmitAuth(e){
  e.preventDefault();
  var image=nxOAuthCaptureImage();
  var isTr=document.documentElement.lang==='tr';
  var email=(document.getElementById('nxAuthEmail').value||'').trim();
  var pass=document.getElementById('nxAuthPassword').value||'';
  var btn=document.getElementById('nxAuthSubmitBtn');
  var alertEl=document.getElementById('nxAuthAlert');

  if(!email||!pass)return;

  btn.disabled=true;
  var origText=btn.innerHTML;
  btn.innerHTML=isTr?'İşleniyor…':nxU('Processing…');
  if(alertEl)alertEl.style.display='none';

  var cfg=nxCloudConfig();
  var SUPABASE_URL=cfg.url;
  var SUPABASE_KEY=cfg.anonKey;
  if(!SUPABASE_URL||!SUPABASE_KEY){
    btn.disabled=false;btn.innerHTML=origText;
    if(alertEl){alertEl.textContent=nxAuthUnavailableMsg();alertEl.style.display='block';}
    return;
  }

  var endpoint=nxAuthMode==='signup'
    ? SUPABASE_URL+'/auth/v1/signup?redirect_to='+encodeURIComponent(window.location.origin+window.location.pathname)
    : SUPABASE_URL+'/auth/v1/token?grant_type=password';

  return fetch(endpoint,{
    method:'POST',
    headers:{
      'apikey':SUPABASE_KEY,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({email:email,password:pass})
  })
  .then(function(res){
    return res.json().catch(function(){return {};}).then(function(data){
      if(!res.ok)throw new Error(data.error_description||data.msg||data.message||'İşlem başarısız');
      return data;
    });
  })
  .then(function(data){
    if(!data.access_token){
      /* E-posta doğrulaması açık: oturum yok. Kullanıcıyı giriş yapmış gibi
         göstermek yanıltıcıydı; doğrulama bağlantısına yönlendiriyoruz. */
      btn.disabled=false;btn.innerHTML=origText;
      nxShowAlert(
        isTr ? 'Kayıt alındı. Giriş yapabilmek için e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.' : nxU('Account created. Click the verification link we sent to your email to sign in.'),
        isTr ? 'E-postanızı Kontrol Edin' : nxU('Check Your Email'),
        'success'
      );
      return null;
    }
    if(!image)throw nxOAuthError('oauth_storage_conflict','OAuth storage is unavailable');
    // Grant yanıtı tek başına yerel session kanıtı değildir: exact Bearer GET + sub cross-check.
    return nxOAuthUserForToken(data.access_token,cfg).then(function(user){
      nxOAuthWriteSession(user,data.access_token,data.refresh_token||'',image,email);
      btn.disabled=false;btn.innerHTML=origText;
      nxUpdateNavAuth();
      nxOpenAuthModal();
      return user;
    });
  })
  .catch(function(err){
    btn.disabled=false;
    btn.innerHTML=origText;
    if(alertEl){
      var code=String((err&&err.code)||'');
      var msg=String((err&&err.message)||'');
      if(code==='oauth_state_conflict'||code==='oauth_storage_conflict'){
        msg=isTr?'Hesap oturumu başka bir sekmede değişti. Lütfen tekrar deneyin.':nxU('The account session changed in another tab. Please try again.');
      }else if(code==='oauth_identity_mismatch'){
        msg=isTr?'Oturum belirteci sunucudaki hesapla eşleşmiyor. Lütfen tekrar giriş yapın.':nxU('This sign-in link is invalid, expired or already used. Please try again.');
      }else if(/invalid login credentials/i.test(msg)){
        msg=isTr?'E-posta adresi veya şifre hatalı.':nxU('Invalid email or password.');
      }else if(/already registered/i.test(msg)){
        msg=isTr?'Bu e-posta adresi zaten kayıtlı. Lütfen giriş yapın.':nxU('This email is already registered. Please sign in.');
      }else if(/Password should be at least/i.test(msg)){
        msg=isTr?'Şifre en az 6 karakter olmalıdır.':nxU('Password must be at least 6 characters.');
      }
      alertEl.textContent=msg;
      alertEl.style.display='block';
    }
    return null;
  });
}

function nxSignOut(){
  try{
    localStorage.removeItem('nexusCurrentUser');
    localStorage.removeItem('nexusUserName');
    localStorage.removeItem('nexusUserAvatar');
    localStorage.removeItem('nexus_cloud_session');
  }catch(e){}
  nxUpdateNavAuth();
  nxCloseAuthModal();
}

// Fiyatlandırma: Aylık / Yıllık geçişi
// Rakamlar ve indirim oranı build'de PRICES'tan enjekte edilir (tek kaynak cloud-sync.js);
// elle yazılan fiyatlar zam geldiğinde yalan söylüyordu. site.js tek dosya olduğu için
// para birimi sayfanın dilinden seçilir (TR → TL, diğerleri → USD; cloud-sync.js de öyle yapıyor).
var NX_BILLING = ${JSON.stringify({
  tr: { price: PRICES.TRY, save: SAVE.TRY },
  en: { price: PRICES.USD, save: SAVE.USD },
})};
function nxSetBilling(period){
  var isYearly=period==='yearly';
  var btnM=document.getElementById('billingMonthly');
  var btnY=document.getElementById('billingYearly');
  if(btnM)btnM.classList.toggle('active',!isYearly);
  if(btnY)btnY.classList.toggle('active',isYearly);

  var isTr=document.documentElement.lang==='tr';
  var bundle=NX_BILLING[isTr?'tr':'en'];
  var priceVal=document.getElementById('planPriceVal');
  var periodVal=document.getElementById('planPeriodVal');
  var priceNote=document.getElementById('planPriceNote');
  var cta=document.getElementById('nexusPlusCta');

  if(isYearly){
    if(priceVal)priceVal.textContent=bundle.price.perMonthOfYear;
    if(periodVal)periodVal.textContent=isTr?'/ay, yıllık':nxU('/mo, billed yearly');
    if(priceNote)priceNote.textContent=isTr
      ? ('Yıllık ' + bundle.price.yearly + ' olarak faturalandırılır (%' + bundle.save + ' tasarruf)')
      : nxU('Billed as {0}/yr (Save {1}%)').replace('{0}', bundle.price.yearly).replace('{1}', bundle.save);
    if(cta){
      cta.dataset.plan=isYearly?cta.dataset.yearlyPlan:cta.dataset.monthlyPlan;
      if(cta.dataset.yearlyUrl && isYearly)cta.href=cta.dataset.yearlyUrl;
      if(cta.dataset.yearlyLabel && isYearly)cta.textContent=cta.dataset.yearlyLabel;
      if(cta.dataset.monthlyLabel && !isYearly)cta.textContent=cta.dataset.monthlyLabel;
    }
  }else{
    if(priceVal)priceVal.textContent=bundle.price.monthly;
    if(periodVal)periodVal.textContent=isTr?'/ay':nxU('/mo');
    if(priceNote)priceNote.textContent=isTr?'Aylık faturalandırma':nxU('Billed monthly');
    if(cta){
      cta.dataset.plan=cta.dataset.monthlyPlan;
      if(cta.dataset.monthlyUrl)cta.href=cta.dataset.monthlyUrl;
      if(cta.dataset.monthlyLabel)cta.textContent=cta.dataset.monthlyLabel;
    }
  }
}

function nxOpenCheckout(e){
  var cta=document.getElementById('nexusPlusCta');
  if(!cta) return true;
  var yearly=document.getElementById('billingYearly');
  var isYearly=yearly && yearly.classList.contains('active');
  var url = isYearly ? (cta.dataset.yearlyUrl || ('https://whop.com/checkout/' + cta.dataset.yearlyPlan))
                     : (cta.dataset.monthlyUrl || ('https://whop.com/checkout/' + (cta.dataset.plan || cta.dataset.monthlyPlan)));
  if(url){
    if(e && e.preventDefault) e.preventDefault();
    // Abonelik, ödemede yazılan e-postaya tanımlanır (whop-webhook → nexus_entitlements.email).
    // Hesapsız satın alma o e-postayla bir hesap açılana kadar hiçbir yerde görünmez; bu yüzden
    // önce giriş/kayıt istenir ve ödeme e-postası hesabınkiyle doldurulur.
    var sess = nxCloudSession();
    if(!sess || !sess.accessToken || !sess.email){
      nxRequireAccountForCheckout();
      return false;
    }
    var returnUrl = window.location.origin + window.location.pathname + '?payment=success';
    var sep = url.indexOf('?') >= 0 ? '&' : (url.endsWith('/') ? '?' : '/?');
    window.location.href = url + sep + 'email=' + encodeURIComponent(sess.email) + '&redirect_url=' + encodeURIComponent(returnUrl);
    return false;
  }
  return true;
}
function nxRequireAccountForCheckout(){
  var isTr=document.documentElement.lang==='tr';
  nxOpenAuthModal();
  if(nxAuthMode==='login') nxToggleAuthMode();
  // Bilgi, hata kutusuna değil alt başlığa yazılır (hata renkleri karışmasın); modu değiştirince eski metne döner.
  var sub=document.getElementById('nxAuthSubtitle');
  if(sub) sub.textContent=isTr
    ? 'NEXUS+ aboneliği hesabına tanımlanır. Önce ücretsiz hesap oluştur ya da giriş yap, sonra ödemeye geç.'
    : nxU('NEXUS+ is attached to your account. Create a free account or sign in first, then continue to checkout.');
}
function nxCloseCheckout(){
  var modal=document.getElementById('nxCheckoutModal');
  if(!modal) return;
  modal.classList.remove('open');
  setTimeout(function(){
    modal.style.display='none';
    var box=document.getElementById('nxCheckoutMount');
    if(box) box.innerHTML='';
    nxUnlockScroll();
  }, 220);
}
function nxCloudSession(){
  try { return JSON.parse(localStorage.getItem('nexus_cloud_session')||'null'); } catch(err){ return null; }
}
function nxOpenBilling(){
  var panel=document.getElementById('nxBillingPanel');
  if(panel) panel.style.display='block';
  nxLoadBilling('status');
}
function nxLoadBilling(action){
  var status=document.getElementById('nxBillingStatus');
  var pays=document.getElementById('nxBillingPays');
  var cancelBtn=document.getElementById('nxBillingCancel');
  var isTr=document.documentElement.lang==='tr';
  var session=nxCloudSession();
  var cfg=nxCloudConfig();
  if(!session||!session.accessToken||!cfg.url||!cfg.anonKey){
    if(status) status.textContent=isTr?'Aboneliği görmek için yeniden giriş yap.':nxU('Sign in again to see the subscription.');
    if(cancelBtn) cancelBtn.style.display='none';
    return;
  }
  if(status) status.textContent=isTr?'Yükleniyor…':nxU('Loading…');
  fetch(cfg.url+'/functions/v1/whop-account',{
    method:'POST',
    headers:{ Authorization:'Bearer '+session.accessToken, apikey:cfg.anonKey, 'Content-Type':'application/json' },
    body:JSON.stringify({ action: action==='cancel'?'cancel':'status' })
  }).then(function(r){
    return r.json().then(function(d){ return { ok:r.ok, d:d }; });
  }).then(function(res){
    if(!res.ok){
      if(status) status.textContent=isTr?'Abonelik bilgisi alınamadı.':nxU('Could not load the subscription.');
      if(cancelBtn) cancelBtn.style.display='none';
      return;
    }
    var m=res.d.membership;
    if(!m){
      if(status) status.textContent=isTr?'Bu hesapta NEXUS+ aboneliği yok.':nxU('This account has no NEXUS+ subscription.');
      if(cancelBtn) cancelBtn.style.display='none';
    }else{
      var when=m.periodEnd ? new Date(m.periodEnd).toLocaleDateString(isTr?'tr-TR':'en-US') : '';
      if(status) status.textContent=(m.plan||'NEXUS+')+(m.cancelAtPeriodEnd?(isTr?' · dönem sonunda bitecek':nxU(' · ends at period end')):'')+(when?(isTr?' · yenileme ':nxU(' · renews '))+when:'');
      if(cancelBtn) cancelBtn.style.display=m.cancelAtPeriodEnd?'none':'flex';
    }
    if(pays){
      pays.innerHTML='';
      (res.d.payments||[]).forEach(function(pmt){
        var li=document.createElement('li');
        li.textContent=[pmt.amount, pmt.currency, pmt.status].filter(Boolean).join(' · ');
        pays.appendChild(li);
      });
    }
  }).catch(function(){
    if(status) status.textContent=isTr?'Abonelik bilgisi alınamadı.':nxU('Could not load the subscription.');
  });
}

// SSS tek-açıklık davranışı
function nxToggleFaq(btn){
  var item=btn.closest('.faq-item');
  var isOpen=item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(function(el){
    el.classList.remove('open');
    var b=el.querySelector('.faq-q');
    if(b)b.setAttribute('aria-expanded','false');
  });
  if(!isOpen){item.classList.add('open');btn.setAttribute('aria-expanded','true');}
}

// Gerçekçi Akıllı Telefon Ön İzleme Kontrolleri
var nxCurrentShot=0;
var nxShotTimer=null;

function nxShowShot(idx){
  var slides=document.querySelectorAll('.shot-slide');
  var dots=document.querySelectorAll('.phone-dot');
  if(!slides.length)return;
  if(idx<0)idx=slides.length-1;
  if(idx>=slides.length)idx=0;
  nxCurrentShot=idx;

  slides.forEach(function(s,i){
    s.classList.toggle('active',i===idx);
  });
  dots.forEach(function(d,i){
    d.classList.toggle('active',i===idx);
    d.setAttribute('aria-selected',i===idx?'true':'false');
  });

  var titleEl=document.getElementById('phoneSlideTitle');
  var numEl=document.getElementById('phoneSlideNum');
  var activeSlide=slides[idx];
  if(activeSlide){
    var label=activeSlide.getAttribute('data-label')||activeSlide.getAttribute('data-shot')||'';
    if(titleEl)titleEl.textContent=label;
    if(numEl)numEl.textContent=(idx+1)+'/'+slides.length;
  }
}

function nxNextShot(){
  nxShowShot(nxCurrentShot+1);
  nxHoldShotTimer(8000);
}

function nxPrevShot(){
  nxShowShot(nxCurrentShot-1);
  nxHoldShotTimer(8000);
}

function nxResetShotTimer(){
  if(nxShotTimer){ clearInterval(nxShotTimer); nxShotTimer=null; }
}

/* Otomatik tanıtım: hero görünürken 4 sn'de bir sonraki ekran. Kullanıcı
   dokunursa kısa süre durur, sonra kendiliğinden devam eder; sekme arka
   plana geçince veya maket görünmezken saymaz. */
var nxShotHold=null;
var nxPhoneInView=true;
function nxShotTick(){
  if(document.hidden || !nxPhoneInView || nxPreviewOn) return;
  nxShowShot(nxCurrentShot+1);
}
function nxStartShotTimer(){
  if(nxShotTimer || nxPreviewOn || nxShotHold) return;
  if(document.hidden || !nxPhoneInView) return;
  nxShotTimer=setInterval(nxShotTick,4000);
}
function nxHoldShotTimer(ms){
  nxResetShotTimer();
  if(nxShotHold){ clearTimeout(nxShotHold); nxShotHold=null; }
  if(nxPreviewOn) return;
  nxShotHold=setTimeout(function(){ nxShotHold=null; nxStartShotTimer(); }, ms||8000);
}

// Web uygulaması yayında değil. Telefon, uygulama ve programla aynı ekranların görsellerini gösterir.
var nxPreviewOn=false;

function nxScalePreview(){
  var box=document.querySelector('.phone-inner-screen');
  if(!box)return;
  var w=box.clientWidth||390;
  box.style.setProperty('--nx-preview-scale',(w/390).toFixed(4));
}

function nxUseShotFallback(){
  var prev=document.getElementById('phonePreview');
  var shots=document.querySelector('.phone-screen-content');
  var mock=document.getElementById('phoneMockup');
  if(prev) prev.style.display='none';
  if(shots){ shots.style.display='block'; shots.removeAttribute('aria-hidden'); }
  if(mock) mock.classList.remove('previewing');
  nxPreviewOn=false;
  nxResetShotTimer();
}
function nxPreviewLooksEmpty(frame){
  try{
    var href=frame.contentWindow && frame.contentWindow.location && frame.contentWindow.location.href;
    return !href || href==='about:blank';
  }catch(e){
    return false;
  }
}
function nxPreviewPage(){
  var page='nexus-home.html';
  var extra='';
  try{
    var saved=sessionStorage.getItem('nxPreviewPage')||'';
    if(/^nexus-[a-z0-9-]+\\.html$/.test(saved)) page=saved;
    var idx=sessionStorage.getItem('nxPreviewIndex')||'';
    if(/^\\d+$/.test(idx)) extra='&i='+idx;
  }catch(e){}
  return page+'?preview=1'+extra;
}
var nxPreviewBooted=false;
function nxBootPreview(){
  if(nxPreviewBooted) return;
  nxPreviewBooted=true;
  nxUseShotFallback();
}
window.addEventListener('message',function(e){
  var frame=document.getElementById('phonePreviewFrame');
  if(!frame) return;
  var base=frame.getAttribute('data-src')||'';
  var root=base.replace(/nexus-[a-z0-9-]+\\.html.*$/,'');
  if(!root || e.origin!==root.replace(/\\/$/,'')) return;
  var data=e.data||{};
  if(data.source!=='nexus-preview') return;
  var page=String(data.page||'');
  if(!/^nexus-[a-z0-9-]+\\.html$/.test(page)) return;
  var idx=String(data.index||'');
  if(idx && !/^\\d+$/.test(idx)) return;
  try{
    sessionStorage.setItem('nxPreviewPage', page);
    if(idx) sessionStorage.setItem('nxPreviewIndex', idx);
    else sessionStorage.removeItem('nxPreviewIndex');
  }catch(err){}
});

function nxSetPhoneMode(mode){
  nxBootPreview();
}

window.addEventListener('resize',nxScalePreview);
document.addEventListener('DOMContentLoaded',nxBootPreview);

// Telefon dokunma, sürükleme ve tıklama yönetimi
document.addEventListener('DOMContentLoaded',function(){
  var mockup=document.getElementById('phoneMockup');
  if(mockup){
    mockup.addEventListener('mouseenter',function(){if(nxPreviewOn)return;nxResetShotTimer();if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;}});
    mockup.addEventListener('mouseleave',function(){if(nxPreviewOn)return;nxHoldShotTimer(3000);});

    mockup.addEventListener('click',function(e){
      if(nxPreviewOn)return;
      if(e.target.closest('.phone-arrow')) return;
      var rect=mockup.getBoundingClientRect();
      var x=e.clientX-rect.left;
      if(x<rect.width*0.35){
        nxPrevShot();
      }else{
        nxNextShot();
      }
    });

    var touchStartX=0;
    var touchEndX=0;
    mockup.addEventListener('touchstart',function(e){
      if(nxPreviewOn)return;
      touchStartX=e.changedTouches[0].screenX;
      nxResetShotTimer();
      if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;}
    },{passive:true});
    mockup.addEventListener('touchend',function(e){
      if(nxPreviewOn)return;
      touchEndX=e.changedTouches[0].screenX;
      var diff=touchEndX-touchStartX;
      if(diff>40) nxPrevShot();
      else if(diff<-40) nxNextShot();
      nxHoldShotTimer(8000);
    },{passive:true});
  }

  /* Sekme gizliyken sayma, maket görünmezken de durur; geri gelince kısa bir
     aralıkla devam eder. Ok/dot ve nxNext/Prev çağrıları 8 sn'lik bekleme koyar. */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){ nxResetShotTimer(); if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;} }
    else if(nxPhoneInView){ nxHoldShotTimer(1200); }
  });
  var phoneWrap=document.querySelector('.phone-wrapper');
  if(phoneWrap && 'IntersectionObserver' in window){
    var phoneIo=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        nxPhoneInView=en.isIntersecting;
        if(nxPhoneInView){ nxHoldShotTimer(900); }
        else { nxResetShotTimer(); if(nxShotHold){clearTimeout(nxShotHold);nxShotHold=null;} }
      });
    },{ threshold:0.25 });
    phoneIo.observe(phoneWrap);
  }
  /* Koşulsuz başlangıç: IO arka plan sekmesinde ertelenirse bile tanıtım kalksın.
     nxShotTick zaten document.hidden ve görünüm kontrolü yapıyor. */
  nxSyncPhoneTheme();
  var phoneCaseEl=document.getElementById('phoneMockup');
  if(phoneCaseEl){
    var touchX0=null;
    phoneCaseEl.addEventListener('touchstart',function(e){ if(e.touches&&e.touches.length===1) touchX0=e.touches[0].clientX; },{passive:true});
    phoneCaseEl.addEventListener('touchend',function(e){
      if(touchX0===null||!e.changedTouches||!e.changedTouches.length)return;
      var dx=e.changedTouches[0].clientX-touchX0; touchX0=null;
      if(Math.abs(dx)>36){ if(dx<0) nxNextShot(); else nxPrevShot(); }
    },{passive:true});
  }
  nxStartShotTimer();

  /* OAuth / Google, e-posta, davet ve kurtarma dönüşleri.
     Query+hash birlikte okunur; state, explicit confirmation ve exact Bearer server
     doğrulaması nxHandleOAuthCallback içinde zorunludur. Auth anahtarları temizlenirken
     unrelated query/hash parametreleri korunur; invite/recovery session yazmaz. */
  nxHandleOAuthCallback();

  // Whop Ödeme Dönüşü Kontrolü (Success / Cancel / Failed)
  try {
    var searchParams = new URLSearchParams(window.location.search);
    var payStatus = searchParams.get('payment') || searchParams.get('checkout') || searchParams.get('status');
    if(payStatus){
      var isTr = document.documentElement.lang === 'tr';
      if(payStatus === 'success'){
        nxShowAlert(
          isTr
            ? 'NEXUS+ ayrıcalıklarınız hesabınıza başarıyla tanımlandı. Uygulamayı indirip giriş yaparak tüm özelliklerin ve NEXUS AI yapay zekâsının tadını çıkarabilirsiniz.'
            : nxU('Your NEXUS+ privileges are now active on your account. Download the app and sign in to enjoy all premium features and NEXUS AI.'),
          isTr ? 'Aboneliğiniz Başlatıldı!' : nxU('Subscription Activated!'),
          'success',
          function(){
            var dl = document.getElementById('downloads');
            if(dl) dl.scrollIntoView({ behavior: 'smooth' });
          }
        );
      } else if(payStatus === 'failed' || payStatus === 'error'){
        nxShowAlert(
          isTr
            ? 'Ödeme işlemi tamamlanamadı veya kartınız onaylanmadı. Lütfen kart bilgilerinizi kontrol edip tekrar deneyin veya bankanızla görüşün.'
            : nxU('Payment could not be completed. Please check your card information and try again, or contact your issuing bank.'),
          isTr ? 'Ödeme Gerçekleştirilemedi' : nxU('Payment Failed'),
          'warning'
        );
      } else if(payStatus === 'cancel' || payStatus === 'canceled' || payStatus === 'cancelled'){
        nxShowAlert(
          isTr
            ? 'Ödeme adımı tamamlanmadan sonlandırıldı. İstediğiniz zaman planınızı seçip ücretsiz denemenizi başlatabilirsiniz.'
            : nxU('Checkout was not completed. You can start your free trial whenever you are ready.'),
          isTr ? 'Ödeme İptal Edildi' : nxU('Checkout Canceled'),
          'info'
        );
      }
      var cleanUrl = window.location.pathname + (window.location.hash || '');
      history.replaceState(null, document.title, cleanUrl);
    }
  } catch(e) {}

  // Giriş Durumu Güncelleme
  nxUpdateNavAuth();

  // İndirme: GitHub sürümü kaynak sürümüne yetişmişse oradan, değilse geçici kayıttan.
  // Etiket yine açılınca (Actions) latest bağlantıları kendiliğinden kullanılır.
  var NX_VER=${JSON.stringify(APP_VERSION.replace(/^v/, ''))};
  function nxVerLess(a,b){
    var pa=String(a).replace(/^v/,'').split('.').map(function(n){return parseInt(n,10)||0;});
    var pb=String(b).replace(/^v/,'').split('.').map(function(n){return parseInt(n,10)||0;});
    for(var i=0;i<3;i++){var da=pa[i]||0,db=pb[i]||0;if(da!==db)return da<db;}
    return false;
  }
  function nxApplyVer(tag){
    var v=String(tag||'');
    if(v.indexOf('v')===0)v=v.slice(1);
    if(!v)return;
    document.querySelectorAll('[data-nexus-ver]').forEach(function(el){el.textContent='v'+v;});
  }
  Promise.all([
    fetch('https://api.github.com/repos/Enard52/nexus-releases/releases/latest').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}),
    fetch('/downloads/current.json').then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})
  ]).then(function(pair){
    var gh=pair[0], mirror=pair[1];
    var ghVer=gh&&gh.tag_name?String(gh.tag_name).replace(/^v/,''):'';
    var ghReady=!!ghVer && !nxVerLess(ghVer, NX_VER);
    if(ghReady) nxApplyVer(gh.tag_name);
    if(ghReady || !mirror || !mirror.files) return;
    /* current.json = acil durum freni; dokunulmadığı sürece HİÇBİR bağlantı yazılmaz.
       'releases/latest/download/…' zaten GitHub'in en yeni YAYINLANMIŞ sürümüne döner,
       yani sürüm yükseltmek için bu dosyayı güncellemek gerekmez.
       Neden varsayılan kapalı — 29 Ekim'de iki ayrı başarısızlık modu da ölçüldü:
         a) dosya bayat kaldı (1.0.27 çıktı, JSON 1.0.26'da kaldı) → API'ya ulaşamayan
            ziyaretçi SESSİZCE ESKİ — o vakada çöken — kurucuya yönlendi;
         b) dosya öne düştü (sürüm basıldı, CI kurucusu henüz yüklenmedi) → pinli adres
            404 verir; 'latest' ise çalışmaya devam ederdi.
       Fren gerçekten gerekirse (bozuk bir sürüm yayımlandıysa) bakımcı "pinned": true
         ve doğrulanmış iyi sürümü elle yazar; bilinçli tek hamle, sessiz varsayılan değil. */
    if(mirror.pinned !== true) return;
    var names=mirror.files;
    document.querySelectorAll('a[href*="nexus-releases/releases/latest/download/"]').forEach(function(a){
      var file=decodeURIComponent((a.getAttribute('href')||'').split('/').pop().split('?')[0]);
      if(names[file]) a.href=names[file];
    });
  });

  // ESC Tuşu ile Modal Kapatma
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      nxCloseContactModal();
      nxCloseAuthModal();
    }
  });

  // Nav ve sayfa içi bağlantılarda akıcı animasyonlu kaydırma ve ScrollSpy
  function nxInitSmoothNav(){
    var navLinks = document.querySelectorAll('.nav a, .nav-mobile a');
    var isAutoScrolling = false;

    function nxNormalizePath(p){
      if(!p) return '/';
      var s = String(p).split('?')[0].split('#')[0];
      if(s.slice(-11) === '/index.html') s = s.slice(0, -10);
      while(s.length > 1 && s.charAt(s.length - 1) === '/') s = s.slice(0, -1);
      return s || '/';
    }

    function nxSmoothScrollTo(targetEl, callback){
      if(!targetEl) return;
      var header = document.querySelector('.hd');
      var headerH = header ? header.offsetHeight : 68;
      var targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.pageYOffset - headerH - 14);

      if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        window.scrollTo(0, targetY);
        if(callback) callback();
        return;
      }

      // Sekme görünmüyorken animasyon kareleri işletilmez: gizli sekmede doğrudan atla.
      if(document.hidden){
        window.scrollTo(0, targetY);
        if(callback) callback();
        return;
      }

      var startY = window.pageYOffset;
      var diff = targetY - startY;
      if(Math.abs(diff) < 2){
        if(callback) callback();
        return;
      }

      isAutoScrolling = true;
      var duration = Math.min(650, Math.max(340, Math.abs(diff) * 0.42));
      var startTime = null;
      var isCancelled = false;

      function onInterrupt(){
        isCancelled = true;
        isAutoScrolling = false;
        cleanup();
      }
      function cleanup(){
        window.removeEventListener('wheel', onInterrupt);
        window.removeEventListener('touchstart', onInterrupt);
      }
      window.addEventListener('wheel', onInterrupt, { passive: true });
      window.addEventListener('touchstart', onInterrupt, { passive: true });

      function easeOutQuart(x){
        return 1 - Math.pow(1 - x, 4);
      }

      function step(currentTime){
        if(isCancelled) return;
        if(!startTime) startTime = currentTime;
        var elapsed = currentTime - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = easeOutQuart(progress);
        window.scrollTo(0, startY + diff * eased);

        if(progress < 1){
          requestAnimationFrame(step);
        } else {
          cleanup();
          setTimeout(function(){
            isAutoScrolling = false;
            if(callback) callback();
          }, 60);
        }
      }

      requestAnimationFrame(step);
    }

    // Click dinleyicisi: Nav butonları ve sayfa içi bağlantılar
    document.addEventListener('click', function(e){
      var menu = document.querySelector('.nav-mobile');
      if(menu && menu.open && !e.target.closest('.nav-mobile summary')) menu.open = false;
      var a = e.target.closest('a');
      if(!a || e.defaultPrevented) return;
      var rawHref = a.getAttribute('href');
      if(!rawHref) return;

      var url;
      try {
        url = new URL(a.href, window.location.href);
      } catch(err){
        return;
      }

      if(nxNormalizePath(url.pathname) === nxNormalizePath(window.location.pathname) && url.hash){
        var id = url.hash.replace(/^#/, '');
        var target = id ? document.getElementById(id) : null;
        if(target){
          e.preventDefault();
          if(history.pushState){
            history.pushState(null, '', url.hash);
          }

          if(a.closest('.nav, .nav-mobile')){
            navLinks.forEach(function(l){ l.classList.remove('active'); });
            a.classList.add('active');
          }

          nxSmoothScrollTo(target, function(){
            updateScrollSpy();
          });
        }
      }
    });

    // ScrollSpy
    var sections = [];
    navLinks.forEach(function(a){
      var href = a.getAttribute('href') || '';
      var id = href.replace(/^.*#/, '');
      var sec = id ? document.getElementById(id) : null;
      if(sec) sections.push({ id: id, el: sec, link: a });
    });

    function updateScrollSpy(){
      if(isAutoScrolling || !sections.length) return;
      var header = document.querySelector('.hd');
      var headerH = (header ? header.offsetHeight : 68) + 80;
      var scrollPos = window.pageYOffset + headerH;
      var atBottom = (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 60);
      var currentId = null;

      if(atBottom){
        currentId = sections[sections.length - 1].id;
      } else if(window.pageYOffset < 140){
        currentId = null;
      } else {
        for(var i = sections.length - 1; i >= 0; i--){
          var top = sections[i].el.getBoundingClientRect().top + window.pageYOffset;
          if(scrollPos >= top){
            currentId = sections[i].id;
            break;
          }
        }
      }

      sections.forEach(function(item){
        if(item.id === currentId){
          item.link.classList.add('active');
        } else {
          item.link.classList.remove('active');
        }
      });
    }

    if(sections.length){
      var ticking = false;
      window.addEventListener('scroll', function(){
        if(!ticking && !isAutoScrolling){
          requestAnimationFrame(function(){
            updateScrollSpy();
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });

      updateScrollSpy();
    }
  }

  /* ---------- Premium mikro-etkileşimler (kademeli açılış, platform vurgusu, yukarı çık) ---------- */
  (function nxPolish(){
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tr = document.documentElement.lang === 'tr';
    window.__nxSiteReady = true;

    // 1) Scroll-reveal (AOS örüntüsü): .rv öğeleri görünüme girince belirir.
    //    Kademeli gecikme: aynı kapsayıcıdaki .rv kardeşler sırayla gelir (en fazla 5 adım).
    var rvEls = Array.prototype.slice.call(document.querySelectorAll('.rv'));
    if(rvEls.length){
      rvEls.forEach(function(el){
        var i = 0, sib = el.parentElement ? el.parentElement.children : [];
        for(var k = 0; k < sib.length && sib[k] !== el; k++){
          if(sib[k].classList && sib[k].classList.contains('rv')) i++;
        }
        el.style.setProperty('--rv-i', String(Math.min(i, 5)));
      });
      if(document.documentElement.classList.contains('nx-io') && 'IntersectionObserver' in window){
        var io = new IntersectionObserver(function(entries){
          entries.forEach(function(en){
            if(en.isIntersecting){ en.target.classList.add('rv-in'); io.unobserve(en.target); }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
        rvEls.forEach(function(el){ io.observe(el); });
        /* Güvenlik ağı: arka plan sekmesinde IO geri çağrıları ertelenebilir.
           Görünür pencerede IO zaten anındadır; gecikse bile ilk ekrandaki öğeler
           1.2 sn içinde zorunlu belirir — kullanıcı asla boş bölüm görmez. */
        setTimeout(function(){
          Array.prototype.forEach.call(rvEls, function(el){
            if(el.classList.contains('rv-in')) return;
            var r = el.getBoundingClientRect();
            if(r.top < window.innerHeight && r.bottom > 0) el.classList.add('rv-in');
          });
        }, 1200);
      }
    }

    // 2) Yukarı çık düğmesi: kaydırınca belirir, var olan yumuşak kaydırmayı kullanır.
    var topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'nx-to-top';
    topBtn.setAttribute('aria-label', tr ? 'Sayfa başına dön' : nxU('Back to top'));
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(topBtn);
    topBtn.addEventListener('click', function(){
      var target = document.getElementById('top');
      if(target && typeof nxSmoothScrollTo === 'function') nxSmoothScrollTo(target);
      else window.scrollTo(0, 0);
    });

    // 3) Kaydırma durumu: başlık gölgesi + yukarı çık düğmesinin görünürlüğü.
    //    Yalnızca iki sınıf togglesi: rAF'siz de ucuz; sekme arka plandayken bile doğru kalır.
    function nxOnScroll(){
      var y = window.pageYOffset || 0;
      document.documentElement.classList.toggle('nx-scrolled', y > 10);
      topBtn.classList.toggle('show', y > 640);
    }
    window.addEventListener('scroll', nxOnScroll, { passive: true });
    nxOnScroll();

    // Put the detected device first in both reading and keyboard order.
    var grid = document.querySelector('.dl-grid');
    if(grid){
      var ua = navigator.userAgent || '';
      var device = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
      var plat = '';
      if(/iPhone|iPad|iPod|Macintosh.*Mobile/i.test(ua) || (/Mac/i.test(device) && navigator.maxTouchPoints > 1)) plat = 'ios';
      else if(/Android/i.test(ua) || device === 'Android') plat = 'android';
      else if(/Windows/i.test(ua)) plat = 'windows';
      else if(/Macintosh|Mac OS X/i.test(ua)) plat = 'macos';
      else if(/Linux/i.test(ua) && !/CrOS/i.test(ua)) plat = 'linux';
      var match = plat && grid.querySelector('[data-platform="' + plat + '"]');
      if(match){
        match.classList.add('dl-you');
        grid.prepend(match);
      }
      // Keep an inline details fallback for browsers without modal dialogs.
      var linux = grid.querySelector('.dl-linux');
      if(linux && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal){
        var picker = linux.querySelector('.dl-picker');
        var dialog = document.createElement('dialog');
        dialog.className = 'dl-dialog';
        dialog.id = 'linux-packages';
        dialog.setAttribute('aria-labelledby', 'linux-title');
        var trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'btn btn-primary dl-linux-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-controls', dialog.id);
        trigger.append(...linux.querySelector('summary').childNodes);
        dialog.appendChild(picker);
        document.body.appendChild(dialog);
        linux.replaceWith(trigger);
        if(plat === 'linux' && /aarch64|arm64/i.test(ua + ' ' + device)){
          picker.querySelector('#linux-arm64').checked = true;
        }
        trigger.addEventListener('click', function(){
          dialog.showModal();
          picker.querySelector('input:checked').focus({preventScroll:true});
        });
        dialog.addEventListener('click', function(e){
          if(e.target === dialog || e.target.closest('.dl-dismiss')) dialog.close();
        });
        dialog.addEventListener('close', function(){ trigger.focus({preventScroll:true}); });
      }
    }

    // 5) Telefon maketi fare takibi (vanilla-tilt örüntüsü): yalnızca hassas imleçte,
    //    harekete duyarlılık kapalıysa hiç. Yumuşak takip: hedefe lerp'lenir, bırakınca
    //    kendiliğinden sıfıra iner ve transform temizlenir.
    var canTilt = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
    var caseEl = document.getElementById('phoneMockup');
    if(canTilt && caseEl){
      var tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = null, hovering = false;
      var nxTiltFrame = function(){
        cx += (tx - cx) * 0.14;
        cy += (ty - cy) * 0.14;
        caseEl.style.transform = 'rotateX(' + cy.toFixed(2) + 'deg) rotateY(' + cx.toFixed(2) + 'deg)';
        if(hovering || Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05){
          tiltRaf = requestAnimationFrame(nxTiltFrame);
        } else {
          tiltRaf = null;
          caseEl.style.transform = '';
        }
      };
      var stage = caseEl.closest('.phone-wrapper') || caseEl.parentElement;
      stage.addEventListener('mousemove', function(e){
        var r = caseEl.getBoundingClientRect();
        if(!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        tx = Math.max(-1, Math.min(1, px)) * 9;
        ty = Math.max(-1, Math.min(1, py)) * -9;
        if(!tiltRaf){ hovering = true; tiltRaf = requestAnimationFrame(nxTiltFrame); }
      });
      stage.addEventListener('mouseleave', function(){
        tx = 0; ty = 0; hovering = false;
        if(!tiltRaf) tiltRaf = requestAnimationFrame(nxTiltFrame);
      });
    }
  })();

  nxInitSmoothNav();
});
`.trim();
}

// ---------- HTML Üretim Fonksiyonları ----------
function langNames(l) {
  let native = l.toUpperCase();
  let en = l.toUpperCase();
  try {
    const n = new Intl.DisplayNames([l], { type: 'language' }).of(l);
    const short = n ? n.replace(/\s*[(（].*[)）]\s*$/, '') : n;
    if (short) native = short.charAt(0).toLocaleUpperCase(l) + short.slice(1);
  } catch {}
  try {
    en = new Intl.DisplayNames(['en'], { type: 'language' }).of(l) || l;
  } catch {}
  return { native, en };
}

function renderHeader(c, currentPath = '') {
  const isTr = c.lang === 'tr';
  const clean = currentPath.replace(/^\/?[a-zA-Z0-9_-]+\//i, '').replace(/\.html$/i, '');
  const pathPart = clean && clean !== 'index' ? `${clean}.html` : '';

  // Açılışta görünen diller: aktif dil + en yaygınlar. Kalanı alfabetik, "Tüm diller" ile.
  const SUGGESTED = [c.lang, 'en', 'tr', 'de', 'es', 'fr', 'ru'];
  const suggested = [...new Set(SUGGESTED)].filter((l) => SITE_LANGS.includes(l)).slice(0, 6);
  const rest = SITE_LANGS.filter((l) => !suggested.includes(l)).sort((a, b) =>
    langNames(a).native.localeCompare(langNames(b).native, 'en', { sensitivity: 'base' }),
  );

  const langBtn = (l) => {
    const lUpper = l.toUpperCase();
    const { native, en } = langNames(l);
    const q = esc(`${l} ${native} ${en}`.toLowerCase());
    if (l === c.lang) {
      return `<span class="lang-btn active" aria-current="true" lang="${l}" data-q="${q}">${langFlag(l)}<span class="lang-meta"><span class="lang-native">${esc(native)}</span><small>${lUpper}</small></span><span class="lang-check-wrap" aria-hidden="true"><svg class="lang-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span></span>`;
    }
    const href =
      l === 'en'
        ? pathPart
          ? `/${pathPart}?lang=en`
          : `/?lang=en`
        : pathPart
          ? `/${l}/${pathPart}?lang=${l}`
          : `/${l}/?lang=${l}`;
    return `<a href="${href}" class="lang-btn" lang="${l}" hreflang="${l}" data-q="${q}">${langFlag(l)}<span class="lang-meta"><span class="lang-native">${esc(native)}</span><small>${lUpper}</small></span></a>`;
  };

  const langBtns =
    `<div class="lang-group">${suggested.map(langBtn).join('')}</div>` +
    `<button type="button" class="lang-more">${isTr ? 'Tüm diller' : tx('All languages')} (${SITE_LANGS.length})</button>` +
    `<div class="lang-group lang-rest">${rest.map(langBtn).join('')}</div>`;

  const searchPh = isTr ? 'Dil ara…' : tx('Search languages…');

  const navLinks = c.nav
    .map(([href, label]) => {
      const h = currentPath && href.startsWith('#') ? c.canonical + href : href;
      return `<a href="${h}">${esc(label)}</a>`;
    })
    .join('\n      ');

  const uiAsset = `site-ui-${c.lang}.js`;
  return `<script src="${assetSrc(uiAsset)}"></script><a class="skip" href="#main">${isTr ? 'İçeriğe geç' : tx('Skip to content')}</a>
<header class="hd">
  <div class="wrap">
    <a class="logo" href="${c.canonical}">${brand.logoSvg}<span>NEXUS</span></a>
    <nav class="nav" aria-label="${isTr ? 'Ana menü' : tx('Main menu')}">
      ${navLinks}
    </nav>
    <div class="nav-controls">
      <a class="gh-link" href="https://github.com/OpenDevs-Society/NEXUS" target="_blank" rel="noopener" aria-label="${isTr ? 'GitHub deposu' : tx('GitHub repository')}" title="${isTr ? "Kaynak kodu GitHub'da" : tx('Source on GitHub')}">${icon('github')}</a>
      <details class="lang-switch">
        <summary aria-label="${isTr ? 'Dil seçimi' : tx('Language selection')}">${langFlag(c.lang).replace(' loading="lazy"', '')}<span class="lang-code">${c.lang.toUpperCase()}</span><svg class="lang-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="lang-backdrop" aria-hidden="true"></div>
        <div class="lang-menu" role="region" aria-label="${isTr ? 'Dil seçimi' : tx('Language selection')}">
          <div class="lang-menu-head">
            <div class="lang-menu-title">
              <span class="lang-menu-brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/></svg><span>${isTr ? 'Dil seçimi' : tx('Language selection')}</span></span>
              <button type="button" class="lang-close" aria-label="${isTr ? 'Kapat' : tx('Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
            </div>
            <div class="lang-search-wrap"><svg class="lang-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input type="search" class="lang-search" autocomplete="off" spellcheck="false" placeholder="${esc(searchPh)}" aria-label="${isTr ? 'Dil seçimi' : tx('Language selection')}"><button type="button" class="lang-search-clear" hidden aria-label="${isTr ? 'Kapat' : tx('Close')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
          </div>
          <div class="lang-list">${langBtns}</div>
          <div class="lang-empty" hidden></div>
        </div>
      </details>
      <button class="nx-auth-btn" id="nxNavAuthBtn" data-nx-action="open-auth" aria-label="${isTr ? 'Giriş Yap veya Hesap' : tx('Sign In or Account')}">
        <span id="nxNavAuthAvatar"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M20 21a8 8 0 0 0-16 0"/></svg></span>
        <span id="nxNavAuthLabel" class="nx-nav-label">${isTr ? 'Giriş Yap' : tx('Sign In')}</span>
      </button>
      <button class="theme-t" data-nx-action="toggle-theme" aria-label="${isTr ? 'Tema değiştir' : tx('Toggle theme')}" title="${isTr ? 'Karanlık/Aydınlık Tema' : tx('Toggle theme')}">
        <span class="ic-sun">${icon('sun')}</span>
        <span class="ic-moon">${icon('moon')}</span>
      </button>
      <details class="nav-mobile">
        <summary aria-label="${isTr ? 'Ana menü' : tx('Main menu')}"><svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></summary>
        <nav aria-label="${isTr ? 'Ana menü' : tx('Main menu')}">${navLinks}</nav>
      </details>
    </div>
  </div>
</header>`;
}

// Ekran görüntüleri de içerikleriyle sürümlenir: /images/* yedi gün cache'lendiği
// için yeni capture, eski PNG'yi önbellekte bırakmış bir ziyaretçide görünmez kalmasın.
const SHOT_SRC = new Map();
function shotSrc(relativePath) {
  if (!SHOT_SRC.has(relativePath)) {
    const file = join(PUB, 'images', 'shots', ...relativePath.split('/'));
    const stamp = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
    SHOT_SRC.set(relativePath, `/images/shots/${relativePath}?v=${stamp}`);
  }
  return SHOT_SRC.get(relativePath);
}

function renderHero(c, hasShots) {
  const isTr = c.lang === 'tr';
  // Etiketler uygulamadaki gercek ekran basliklarindan yaziilir (verify-site bunu
  // site-shots.mjs'in kaynak listesiyle karsilastiriyor). Eskiden ikinci sekme
  // "Cihazlar & Odalar" idi ama kaynagi cihaz DETAY sayfasiydi: cihaz secilmeden
  // acildigi icin hero'da "Cihaz bulunamadi" hata karti gorunuyordu (olculdu).
  const shots = hasShots
    ? [
        { file: 'home', label: isTr ? 'Ana Ekran' : tx('Home Screen'), short: isTr ? 'Ana Ekran' : tx('Home') },
        { file: 'pair', label: isTr ? 'Cihaz Ekleme Merkezi' : tx('Add-Device Hub'), short: isTr ? 'Cihaz Ekle' : tx('Add') },
        { file: 'energy', label: isTr ? 'AI Enerji Tasarrufu' : tx('AI Energy Saving'), short: isTr ? 'Enerji' : tx('Energy') },
        { file: 'smart', label: isTr ? 'Akıllı Senaryolar' : tx('Smart Automations'), short: isTr ? 'Senaryolar' : tx('Automations') },
        { file: 'chat', label: isTr ? 'NEXUS AI Asistan' : tx('NEXUS AI Assistant'), short: isTr ? 'AI Sohbet' : tx('AI Chat') },
        { file: 'lighting', label: isTr ? 'Aydınlatma Ustası' : tx('Lighting Master'), short: isTr ? 'Aydınlatma' : tx('Lighting') },
        { file: 'scenes', label: isTr ? 'Film Modu' : tx('Movie Mode'), short: isTr ? 'Sinema' : tx('Scenes') },
        { file: 'settings', label: isTr ? 'Ayarlar' : tx('Settings'), short: isTr ? 'Ayarlar' : tx('Settings') },
      ]
    : [];

  const leadBits = String(c.hero.lead).match(/^(.+?(?:[.!?։۔।။។](?=\s)|。))\s*(.+)$/);
  const leadMain = leadBits ? leadBits[1] : c.hero.lead;
  const leadSub = leadBits ? leadBits[2] : '';

  return `<section class="hero" id="top">
  <div class="wrap">
    <div class="hero-copy">
      <div class="hero-display rv">
        <span class="eyebrow">${icon('sparkles', 'icon')}${esc(c.hero.eyebrow)}</span>
        <h1>${esc(c.hero.h1a)} <span class="grad">${esc(c.hero.h1b)}</span></h1>
      </div>
      <p class="lead rv">${esc(leadMain)}</p>
      ${leadSub ? `<p class="lead-sub rv">${esc(leadSub)}</p>` : ''}
      <div class="hero-cta rv">
        ${platformDownloadBtn(c.hero.primary.href, 'btn btn-primary', isTr)}
        <p class="ver-chip"><span class="dot"></span><span>${esc(c.hero.versionNote)}</span><b class="ver-num" data-nexus-ver>${APP_VERSION}</b></p>
      </div>
      <ul class="trust rv">
        ${c.hero.trust.map((t) => `<li>${icon('check')}${esc(t)}</li>`).join('\n        ')}
      </ul>
    </div>
    ${
      hasShots
        ? `
    <div class="phone-wrapper rv">
      <div class="phone-glow" aria-hidden="true"></div>
      <div class="phone-case" id="phoneMockup" title="${isTr ? 'NEXUS ekranları' : tx('NEXUS screens')}">
        <div class="phone-inner-screen">
          <div class="phone-screen-content">
            ${shots.map((s, i) => {
              const light = `${isTr ? '' : 'en/'}${s.file}.png`;
              const dark = `${isTr ? '' : 'en/'}dark/${s.file}.png`;
              return `<div class="shot-slide${i === 0 ? ' active' : ''}" data-shot="${s.file}" data-label="${esc(s.label)}"><img src="${shotSrc(light)}" data-light="${shotSrc(light)}" data-dark="${shotSrc(dark)}" alt="${esc(c.hero.shotAlt)} — ${esc(s.label)}" width="390" height="844"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}></div>`;
            }).join('\n            ')}
          </div>
          <div class="phone-glass-shine"></div>
        </div>
      </div>
      <span id="phonePreviewNote" class="sr-only">${isTr ? 'NEXUS arayüz ekranları' : tx('NEXUS interface screens')}</span>
    </div>`
        : ''
    }
  </div>
</section>`;
}

function renderFeatures(c) {
  return `<section id="features">
  <div class="wrap">
    <div class="sec-head rv"><h2>${esc(c.features.heading)}</h2><p>${esc(c.features.lead)}</p></div>
    <div class="grid c3">
      ${c.features.items.map(([ic, title, desc]) => `<div class="card rv"><div class="f-ic">${icon(ic)}</div><h3>${esc(title)}</h3><p>${esc(desc)}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function renderHow(c) {
  const isTr = c.lang === 'tr';
  const stepIcons = ['wifi', 'zap', 'home'];
  const stepBadges = isTr
    ? ['01 • CİHAZ BUL', '02 • ANINDA EŞLE', '03 • YEREL ÇALIŞTIR']
    : [tx('01 • FIND DEVICES'), tx('02 • INSTANT PAIR'), tx('03 • LOCAL RUN')];
  return `<section id="how">
  <div class="wrap">
    <div class="sec-head rv"><h2>${esc(c.how.heading)}</h2><p>${esc(c.how.lead)}</p></div>
    <div class="steps">
      ${c.how.steps.map(([n, title, desc], idx) => `<div class="step rv">
        <div class="step-top-row">
          <span class="step-n">${n}</span>
          <span class="step-micro-pill">${stepBadges[idx] || ('ADIM ' + n)}</span>
          <div class="step-icon-bubble">${icon(stepIcons[idx] || 'check')}</div>
        </div>
        <h3>${esc(title)}</h3>
        <p>${esc(desc)}</p>
      </div>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

/* Entegrasyon listesi artık supported-devices.js'ten geliyor. Elle yazıldığı dönemde
   site, uygulamanın hiç bağlayıcısı olmayan markaları (HomeKit, Sonoff DIY, WiZ, LIFX,
   Govee LAN) ve Matter/Zigbee'yi doğrudan destek gibi gösteriyordu. */
function integrationGroups(c) {
  const isTr = c.lang === 'tr';
  if (!DEVICE_MATRIX.length) return c.integrations.groups;
  // supported-devices.js'teki marka adlarında Türkçe parantezli notlar var
  // ("Tuya (yerel mod)"); ikisinde de yalnızca marka görünür.
  const label = (b) => String(b).replace(/\s*\([^)]*\)\s*/g, '').trim();
  const brands = (av) => DEVICE_MATRIX.filter((d) => d.availability === av).map((d) => label(d.brand));
  const groups = [];
  if (brands('all').length) {
    groups.push({
      kind: 'http',
      kicker: isTr ? 'Tüm uygulamalar' : tx('All apps'),
      title: isTr ? 'Bilgisayar ve telefon' : tx('Computer and phone'),
      hint: isTr
        ? 'Bu markalar hem bilgisayar programında hem Android uygulamasında çalışır.'
        : tx('These brands work in both the computer program and the Android app.'),
      items: brands('all'),
    });
  }
  if (brands('desktop').length) {
    groups.push({
      kind: 'desktop',
      kicker: isTr ? 'Masaüstü programında ekstra' : tx('Extra on the desktop program'),
      title: isTr ? 'Bilgisayarda fazlası' : tx('More on computer'),
      hint: isTr
        ? 'Bilgisayar programı yukarıdaki markaların hepsini ve ayrıca bunları destekler. Ek bir hesap gerekmez.'
        : tx('The computer program works with all the brands above and also these. No extra account is needed.'),
      items: brands('desktop'),
    });
  }
  if (brands('soon').length) {
    groups.push({
      kind: 'soon',
      kicker: isTr ? 'Yakında' : tx('Coming soon'),
      title: isTr ? 'Doğrudan destek yakında' : tx('Direct support coming soon'),
      hint: '',
      items: brands('soon'),
    });
  }
  return groups;
}

function renderIntGroup(g) {
  const chips = `<div class="chips">${g.items.map((i) => `<span class="chip">${getBrandLogo(i)}${esc(i)}</span>`).join('')}</div>`;
  const logos =
    g.kind === 'desktop'
      ? `${getPlatformLogo('windows')}${getPlatformLogo('linux')}`
      : '';
  const mark = logos ? `<div class="int-logo-row" aria-hidden="true">${logos}</div>` : '';
  if (g.kind === 'desktop') {
    return `<div class="int-desktop rv">
      <div>
        ${mark}
        <span class="int-kicker">${esc(g.kicker)}</span>
        <h3>${esc(g.title)}</h3>
        <p class="int-hint">${esc(g.hint)}</p>
      </div>
      ${chips}
    </div>`;
  }
  return `<div class="card rv">${mark}<span class="int-kicker">${esc(g.kicker)}</span><h3>${esc(g.title)}</h3>${g.hint ? `<p class="int-hint">${esc(g.hint)}</p>` : ''}${chips}</div>`;
}

function renderIntegrations(c) {
  const isTr = c.lang === 'tr';
  const contactCategory = isTr ? 'Cihaz & Bağlayıcı İsteği' : tx('Connector Request');
  return `<section id="integrations">
  <div class="wrap">
    <div class="sec-head rv"><h2>${esc(c.integrations.heading)}</h2><p>${esc(c.integrations.lead)}</p></div>
    <div class="int-groups">
      ${integrationGroups(c).map(renderIntGroup).join('\n      ')}
    </div>
    <div class="int-note int-bridge rv">
      <div>
        <p class="int-bridge-kicker">${icon('layers')} ${isTr ? 'Home Assistant ile eklenenler' : tx('Added through Home Assistant')}</p>
        <h3>${isTr ? 'Matter ve Zigbee' : tx('Matter and Zigbee')}</h3>
        <p>${isTr
          ? 'NEXUS, Matter ve Zigbee cihazlarına doğrudan bağlanmaz. Onları kendi Home Assistant’ın üzerinden kullanabilirsin.'
          : tx('NEXUS does not connect to Matter or Zigbee devices directly. You can use them through your own Home Assistant.')}</p>
      </div>
      <ul class="int-bridge-points">
        <li>${getBrandLogo('Matter')}<span><b>Matter / Zigbee</b> — ${isTr ? 'yalnızca kendi Home Assistant sunucun üzerinden' : tx('only through your own Home Assistant server')}</span></li>
        <li>${icon('wifi')}<span><b>${isTr ? 'Diğer markalar' : tx('Other brands')}</b> — ${isTr ? 'evindeki ağdan doğrudan bağlanır' : tx('connected straight over your home network')}</span></li>
      </ul>
    </div>
    <button type="button" class="int-more" data-nx-action="open-contact" data-nx-contact-value="${esc(contactCategory)}">${esc(c.integrations.more)} ${icon('arrow')}</button>
  </div>
</section>`;
}

function renderPricing(c) {
  const p = priceFor(c.lang);
  const isTr = c.lang === 'tr';
  const monthlyCheckout = isTr ? CHECKOUT_URLS.TRY.monthly : CHECKOUT_URLS.USD.monthly;
  const yearlyCheckout = isTr ? CHECKOUT_URLS.TRY.yearly : CHECKOUT_URLS.USD.yearly;
  const save = isTr ? SAVE.TRY : SAVE.USD;

  return `<section id="pricing">
  <div class="wrap">
    <div class="sec-head center rv nx-pricing-head${c.pricing.lead ? ' has-lead' : ''}">
      <div class="sec-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><defs><linearGradient id="nx-pricing-lg" x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#6f9bff"/><stop offset=".55" stop-color="#5b8dff"/><stop offset="1" stop-color="#8b7bff"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#nx-pricing-lg)"/><path d="M10.5 22.5V10.5L21.5 22.5V10.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <h2${c.pricing.lead ? '' : ' class="nx-pricing-heading"'}>${esc(c.pricing.heading)}</h2>${c.pricing.lead ? `\n      <p>${esc(c.pricing.lead)}</p>` : ''}
    </div>

    <!-- Aylık / Yıllık Geçiş Düğmesi -->
    <div class="billing-toggle-wrap rv">
      <div class="billing-toggle" role="group" aria-label="${isTr ? 'Faturalandırma dönemi' : tx('Billing period')}">
        <button id="billingMonthly" class="billing-btn active" data-nx-action="billing-monthly">
          ${isTr ? 'Aylık' : tx('Monthly')}
        </button>
        <button id="billingYearly" class="billing-btn" data-nx-action="billing-yearly">
          ${isTr ? 'Yıllık' : tx('Yearly')}
          <span class="save-badge">${isTr ? `%${save} Tasarruf` : tx('Save {0}%').replace('{0}', save)}</span>
        </button>
      </div>
    </div>

    <div class="plans">
      <!-- 1. Ücretsiz Plan -->
      <div class="plan rv">
        <span class="plan-badge is-free">${isTr ? 'Temel Başlangıç' : tx('Starter')}</span>
        <div class="plan-head">
          <h3>${esc(c.pricing.plans[0].name)}</h3>
          <div class="price">${c.pricing.plans[0].price} <small>/ ${esc(c.pricing.plans[0].period)}</small></div>
          <p class="price-note">${isTr ? 'Cihaz veya oda sınırı yok' : tx('No device or room limits')}</p>
        </div>
        <ul>
          ${c.pricing.plans[0].features.map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('\n          ')}
        </ul>
        ${platformDownloadBtn(c.pricing.plans[0].cta.href, 'btn btn-ghost', isTr)}
      </div>

      <!-- 2. NEXUS+ Plan (Popüler) -->
      <div class="plan hot rv" id="nexusPlusPlan">
        <span class="plan-badge">${esc(c.pricing.plans[1].badge)}</span>
        <div class="plan-head">
          <h3>${esc(c.pricing.plans[1].name)}</h3>
          <div class="price"><span id="planPriceVal">${p.monthly}</span> <small id="planPeriodVal">${isTr ? '/ay' : tx('/mo')}</small></div>
          <p class="price-note" id="planPriceNote">${isTr ? 'Aylık faturalandırma' : tx('Billed monthly')}</p>
        </div>
        <ul>
          ${c.pricing.plans[1].features.map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('\n          ')}
        </ul>
        <a class="btn btn-primary plan-cta" id="nexusPlusCta" href="${monthlyCheckout}" data-plan="${monthlyCheckout.split('/').pop()}" data-monthly-plan="${monthlyCheckout.split('/').pop()}" data-yearly-plan="${yearlyCheckout.split('/').pop()}" data-monthly-url="${monthlyCheckout}" data-yearly-url="${yearlyCheckout}" data-monthly-label="${esc(c.pricing.plans[1].cta.monthlyLabel || c.pricing.plans[1].cta.label)}" data-yearly-label="${esc(c.pricing.plans[1].cta.yearlyLabel || c.pricing.plans[1].cta.label)}" data-nx-action="open-checkout">
          ${esc(c.pricing.plans[1].cta.monthlyLabel || c.pricing.plans[1].cta.label)}
        </a>
      </div>

      <!-- 3. Aile Planı: ücretli paket üstte, herkese ücretsiz olanlar ayrı başlık altında -->
      <div class="plan rv">
        <span class="plan-badge is-plus">${esc(c.pricing.plans[2].badge)}</span>
        <div class="plan-head">
          <h3>NEXUS Family</h3>
          <div class="price">${p.familyYearly} <small>${isTr ? '/yıl' : tx('/yr')}</small></div>
          <p class="price-note">${isTr ? 'Tüm aile fertleri için hazır' : tx('Ready for the whole family')}</p>
        </div>
        <p class="price-note nx-family-note">${esc((isTr ? 'NEXUS Family: NEXUS+ özellikleri ve ev halkının ortak kullandığı ayda 2.000 AI yanıtı. Yıllık {0}, 7 gün ücretsiz deneme. Uygulamanın içinden alınır.' : tx('NEXUS Family: NEXUS+ features and 2,000 AI replies a month shared by your household, {0} a year with a 7-day free trial. Bought inside the app.')).replace('{0}', p.familyYearly))}</p>
        <p class="price-note nx-free-note"><strong>${esc(isTr ? 'Her evde zaten ücretsiz:' : tx('Already free in every home:'))}</strong></p>
        <ul>
          ${c.pricing.plans[2].features.slice(0, -1).map((f) => `<li>${icon('check')}${esc(f)}</li>`).join('\n          ')}
        </ul>
        <a class="btn btn-ghost" href="${c.pricing.plans[2].cta.href}">${esc(c.pricing.plans[2].cta.label)}</a>
      </div>
    </div>
    <p class="cur-note rv">${esc(c.pricing.currencyNote)} · ${esc(c.pricing.manageNote)}</p>
  </div>
</section>`;
}

// Windows için birincil indirme Microsoft Store (Microsoft imzalar, Store günceller). Doğrudan .exe ikinci seçenek.
const WINDOWS_STORE_URL = 'https://apps.microsoft.com/detail/9NKF7SWW5RSN';
const WINDOWS_STORE_URL_TR = 'https://apps.microsoft.com/detail/9NKF7SWW5RSN?hl=tr-tr&gl=TR';
const INSTALLER_REPO = 'https://github.com/Enard52/nexus-releases';

const DL_BASE = 'https://github.com/Enard52/nexus-releases/releases/latest/download';
const SUMS = {
  windows: 'SHA256SUMS-Windows.txt',
  macos: 'SHA256SUMS-macOS.txt',
  linux: 'SHA256SUMS-Linux.txt',
  android: 'NEXUS-Android.apk.sha256.txt',
  ios: 'SHA256SUMS-iOS.txt',
};

function renderDownloads(c) {
  const tr = c.lang === 'tr';
  const download = (format) => tr ? format + ' indir' : tx('Download') + ' ' + format;
  const verify = tr ? 'Dosyayı doğrula' : tx('Verify file');
  const checksum = (file, label) =>
    `<a class="dl-sums" href="${DL_BASE}/${file}" target="_blank" rel="noopener" title="${esc(verify)}" aria-label="${esc(label)} · SHA-256 · ${esc(verify)}">${icon('shield')}SHA-256</a>`;
  const linux = () => `<details class="dl-linux">
    <summary class="btn btn-primary">${icon('download')}${tr ? 'Linux indir' : esc(tx('Download'))}</summary>
    <div class="dl-picker">
      <div class="dl-picker-head">
        <span class="dl-ic">${LOGO_LINUX}</span>
        <h3 id="linux-title">${tr ? 'Linux paketleri' : 'Linux'} <small data-nexus-ver>${APP_VERSION}</small></h3>
        <button type="button" class="dl-dismiss" aria-label="${tr ? 'Kapat' : esc(tx('Close'))}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="dl-cpus" role="radiogroup" aria-label="${tr ? 'İşlemci' : 'CPU'}">
        <label><input type="radio" name="linux-cpu" id="linux-x64" checked><b>x64</b><span>Intel / AMD</span></label>
        <label><input type="radio" name="linux-cpu" id="linux-arm64"><b>ARM64</b><span>Raspberry Pi</span></label>
      </div>
    ${['x64', 'arm64'].map(arch => {
      const arm = arch === 'arm64';
      const suffix = arm ? '-arm64' : '';
      const formats = [['deb', 'DEB', 'Ubuntu · Debian · Mint'], ['rpm', 'RPM', 'Fedora · openSUSE'],
        ['AppImage', 'AppImage', tr ? 'Tek dosya' : c.lang === 'en' ? 'Portable' : 'Linux · ' + (arm ? 'ARM64' : 'x64')]];
      return `<div class="dl-arch" data-cpu="${arch}">
        <strong>${arm ? LOGO_RPI + 'ARM64 · Raspberry Pi' : 'x64 · Intel / AMD'}</strong>
        <div>${formats.map(([ext, label, hint]) => {
          return `<a href="${DL_BASE}/NEXUS-linux${suffix}.${ext}" download aria-label="${esc(download(label))} · ${hint} · Linux ${arch}"><span><b>${label}</b><small>${hint}</small></span>${icon('download')}</a>`;
        }).join('')}</div>
        ${checksum('SHA256SUMS-Linux' + suffix + '.txt', 'Linux ' + arch)}
      </div>`;
    }).join('')}
    </div>
  </details>`;
  return `<section id="downloads">
  <div class="wrap">
    <div class="sec-head rv"><h2>${esc(c.downloads.heading)}</h2><p>${esc(c.downloads.lead)}</p></div>
    <div class="dl-grid">
      ${c.downloads.cards.map(([plat, , name, sub, file, ext]) => {
        const win = plat === 'windows';
        const url = win ? (tr ? WINDOWS_STORE_URL_TR : WINDOWS_STORE_URL) : DL_BASE + '/' + file;
        const attrs = win ? 'target="_blank" rel="noopener"' : 'download';
        const label = win ? 'Microsoft Store' : download(ext.slice(1).toUpperCase());
        const alternative = win ? file : plat === 'macos' ? 'NEXUS-mac.zip' : '';
        const format = win ? 'EXE' : 'ZIP';
        const altLink = alternative
          ? `<a class="dl-alt" ${win ? 'data-direct-exe ' : ''}href="${DL_BASE}/${alternative}" download aria-label="${esc(download(format))}">${icon('download')}${format}</a>`
          : '';
        return `<div class="dl-card rv" data-platform="${plat}">
        <div class="dl-top">
          <div class="dl-ic">${getPlatformLogo(plat)}</div>
          <span class="dl-you-badge">${icon('check')}${tr ? 'Sizin için' : tx('For you')}</span>
        </div>
        <div class="dl-title"><h3>${esc(name)}</h3><span data-nexus-ver>${APP_VERSION}</span></div>
        <span class="plat">${esc(sub)}</span>
        ${plat === 'linux' ? linux() : `<a class="btn btn-primary" href="${url}" ${attrs}>${icon('download')}${esc(label)}</a>`}
        <div class="dl-meta">
          ${plat === 'linux' ? '<span>DEB · RPM · AppImage</span>' : [altLink, checksum(SUMS[plat], name)].filter(Boolean).join('\n          ')}
        </div>
      </div>`;
      }).join('\n      ')}
    </div>
    <p class="dl-note">${esc(c.downloads.smartScreenNote)}</p>
    <div class="dl-gh"><a class="btn btn-ghost" href="https://github.com/Enard52/nexus-releases" target="_blank" rel="noopener" title="${tr ? 'Tüm indirme dosyaları burada' : tx('All download files are here')}">${icon('github')}${tr ? 'Tüm indirme dosyalarını gör' : tx('See all download files')}</a></div>
  </div>
</section>`;
}

function renderFaq(c) {
  const ipa = c.downloads.cards.find(([platform]) => platform === 'ios')[4];
  const ipaLink = `<a class="dl-ipa" href="${DL_BASE}/${ipa}" download>${icon('download')}${c.lang === 'tr' ? 'IPA indir' : esc(tx('Download')) + ' IPA'}</a>`;
  return `<section id="faq">
  <div class="wrap">
    <div class="sec-head center rv nx-faq-head"><h2>${esc(c.faq.heading)}</h2></div>
    <div class="faq-list">
      ${c.faq.items.map(([q, a]) => `<div class="faq-item rv"><button class="faq-q" aria-expanded="false"><span>${esc(q)}</span>${icon('arrow')}</button><div class="faq-a"><div class="faq-a-in"><p>${esc(a)}</p>${a.includes('IPA') ? ipaLink : ''}</div></div></div>`).join('\n      ')}
    </div>
  </div>
</section>`;
}

function footerContactCategory(link) {
  if (link && typeof link === 'object' && !Array.isArray(link)) {
    if (Object.keys(link).length === 1 && typeof link.contactCategory === 'string' && link.contactCategory) {
      return link.contactCategory;
    }
    throw new Error('Invalid structured footer contact link');
  }
  if (typeof link !== 'string') throw new Error('Invalid footer link');
  if (/^javascript:/i.test(link)) throw new Error(`Unsupported javascript: footer URL: ${link}`);
  return null;
}

function renderFooter(c) {
  const col = (title, links) =>
    `<div class="ft-col"><h4>${esc(title)}</h4>${links.map(([l, h]) => {
      const category = footerContactCategory(h);
      let href = category === null ? h : '#nxContactModal';
      if (category === null && href.startsWith('#')) href = c.canonical + href;
      const contactAttribute = category === null ? '' : ` data-nx-contact-category="${esc(category)}"`;
      return `<a href="${href}"${contactAttribute}${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(l)}</a>`;
    }).join('')}</div>`;

  return `<footer class="ft">
  <div class="wrap">
    <div class="ft-grid">
      <div class="ft-brand">
        <a class="logo" href="${c.canonical}">${brand.logoSvg}<span>NEXUS</span></a>
        <p>${esc(c.footer.tagline)}</p>
        <div class="ft-meta">
          <span class="ft-version">${icon('layers')}<bdi dir="ltr">NEXUS <span data-nexus-ver>${esc(APP_VERSION)}</span></bdi></span>
          <a href="${esc(c.canonical)}privacy">${icon('shield')}${esc(c.footer.legalLinks[0][0])}</a>
        </div>
      </div>
      <div class="ft-links-group">
        ${col(c.footer.product, c.footer.productLinks)}
        ${col(c.footer.account, c.footer.accountLinks)}
        ${col(c.footer.legal, c.footer.legalLinks)}
      </div>
    </div>
    <div class="ft-bottom">
      <span>© ${new Date().getFullYear()} NEXUS. ${esc(c.footer.rights)}</span>
    </div>
  </div>
</footer>`;
}

function renderContactModal(c) {
  const isTr = c.lang === 'tr';
  return `
<div id="nxContactModal" class="nx-modal-backdrop" data-nx-close="contact" data-nx-close-self role="dialog" aria-modal="true" aria-labelledby="nxContactTitle">
  <div class="nx-modal-card">
    <button class="nx-modal-close" data-nx-close="contact" aria-label="${isTr ? 'Kapat' : tx('Close')}">&times;</button>
    
    <!-- Marka Rozeti & Başlık (Giriş Modülü ile Birebir Marka Kimliği) -->
    <div class="nx-auth-brand-badge">
      <div class="nx-app-logo">${brand.logoSvg}</div>
      <h3 id="nxContactTitle">${isTr ? 'NEXUS Destek & İletişim' : tx('NEXUS Support & Inquiries')}</h3>
      <p id="nxContactSubtitle">${isTr ? 'Teknik destek, cihaz entegrasyonu ve tüm sorularınız için doğrudan ekibimize yazın.' : tx('Reach out for technical inquiries, device connectors, and questions.')}</p>
    </div>

    <form id="nxContactForm" data-nx-submit="contact" data-sending="${isTr ? 'Gönderiliyor…' : tx('Sending…')}">
      <div class="nx-auth-field-wrap">
        <label for="nxContactName" class="nx-field-label">${isTr ? 'Adınız Soyadınız' : tx('Your Name')}</label>
        <input type="text" id="nxContactName" class="nx-app-input" required placeholder="${isTr ? 'Ad ve soyad' : tx('Full name')}" autocomplete="name">
      </div>
      <div class="nx-auth-field-wrap">
        <label for="nxContactEmail" class="nx-field-label">${isTr ? 'E-posta Adresiniz (Yanıt bu adrese iletilecektir)' : tx('Your Email (We will reply here)')}</label>
        <input type="email" id="nxContactEmail" class="nx-app-input" required placeholder="${isTr ? 'ornek@eposta.com' : tx('name@example.com')}" autocomplete="email">
      </div>
      <div class="nx-auth-field-wrap">
        <label for="nxContactCategory" class="nx-field-label">${isTr ? 'Konu / Talep Türü' : tx('Subject / Topic')}</label>
        <select id="nxContactCategory" class="nx-app-input nx-app-select">
          <option value="${isTr ? 'Teknik Destek' : tx('Technical Support')}">${isTr ? 'Teknik Destek ve Kurulum' : tx('Technical Support & Setup')}</option>
          <option value="${isTr ? 'Cihaz & Bağlayıcı İsteği' : tx('Connector Request')}">${isTr ? 'Yeni Cihaz İsteği' : tx('New Device Request')}</option>
          <option value="${isTr ? 'NEXUS+ ve Abonelik' : tx('NEXUS+ & Billing')}">${isTr ? 'NEXUS+ ve Fatura / Abonelik' : tx('NEXUS+ & Billing Questions')}</option>
          <option value="${isTr ? 'Geri Bildirim & Öneri' : tx('Feedback & Suggestion')}">${isTr ? 'Geri Bildirim veya Öneri' : tx('General Feedback or Suggestion')}</option>
        </select>
      </div>
      <div class="nx-auth-field-wrap">
        <label for="nxContactMsg" class="nx-field-label">${isTr ? 'Mesajınız' : tx('Your Message')}</label>
        <textarea id="nxContactMsg" class="nx-app-input nx-app-textarea" required rows="3" placeholder="${isTr ? 'Nasıl yardımcı olabiliriz? Lütfen detayları paylaşın…' : tx('How can we help? Please describe your request in detail…')}"></textarea>
      </div>
      <button type="submit" id="nxContactSubmitBtn" class="btn btn-primary w-full nx-app-submit">
        <svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m22 2-7 20-4-9-9-4Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M22 2 11 13"/></svg>
        <span>${isTr ? 'Mesajı Gönder' : tx('Send Message')}</span>
      </button>
    </form>
    <div id="nxContactSuccess" class="nx-form-success nx-site-hidden">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
      <h4>${isTr ? 'Mesajınız Başarıyla İletildi!' : tx('Message Received!')}</h4>
      <p>${isTr ? 'Talebiniz ekibimize ulaştı. Belirttiğiniz e-posta adresi üzerinden en kısa sürede sizinle iletişime geçeceğiz.' : tx('Thank you for reaching out. Our team will review your message and reply to your email address shortly.')}</p>
      <button type="button" class="btn btn-outline" data-nx-close="contact">${isTr ? 'Kapat' : tx('Close')}</button>
    </div>
  </div>
</div>`;
}

function renderAuthModal(c) {
  const isTr = c.lang === 'tr';
  const p = priceFor(c.lang);
  const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m5 12 5 5L20 7"/></svg>`;
  const freeLines = isTr
    ? [
        'Sınırsız cihaz ve oda',
        'Yerel otomasyon ve sahneler',
        'Günde 30 AI komutu',
        'Cihazlar arasında eşitleme',
      ]
    : [
        tx('Unlimited devices and rooms'),
        tx('Local automations and scenes'),
        tx('30 AI commands a day'),
        tx('Sync across your devices'),
      ];
  const offerLines = isTr
    ? [
        'Günde 30 yerine ayda 2.000 AI yanıtı',
        'NEXUS AI ile doğal dille senaryo ve soru',
        'Tek hesap, tüm cihazlarında geçerli',
        'Dönem sonunda iptal',
      ]
    : [
        tx('2,000 AI replies a month instead of 30 a day'),
        tx('Ask NEXUS AI to set scenes and answer in plain language'),
        tx('One account, valid on every device'),
        tx('Cancel at period end'),
      ];
  return `
<div id="nxAuthModal" class="nx-modal-backdrop" data-nx-close="auth" data-nx-close-self role="dialog" aria-modal="true" aria-labelledby="nxAuthTitle">
  <div class="nx-modal-card">
    <button class="nx-modal-close" data-nx-close="auth" aria-label="${isTr ? 'Kapat' : tx('Close')}">&times;</button>
    
    <!-- Giriş / Kayıt Görünümü -->
    <div id="nxAuthFormView">
      <div class="nx-auth-brand-badge">
        <div class="nx-app-logo">${brand.logoSvg}</div>
        <h3 id="nxAuthTitle">${isTr ? 'Tekrar Hoş Geldin' : tx('Welcome Back')}</h3>
        <p id="nxAuthSubtitle">${isTr ? 'Evini tek merkezden yönetmek için giriş yap.' : tx('Sign in to manage your smart home.')}</p>
      </div>
      <form id="nxAuthForm" data-nx-submit="auth">
        <div id="nxAuthAlert" class="nx-auth-alert nx-site-hidden"></div>
        <div class="nx-auth-field-wrap">
          <label for="nxAuthEmail" class="nx-field-label">${isTr ? 'E-posta Adresi' : tx('Email Address')}</label>
          <input type="email" id="nxAuthEmail" class="nx-app-input" required placeholder="${isTr ? 'ornek@eposta.com' : tx('name@example.com')}" autocomplete="email">
        </div>
        <div class="nx-auth-field-wrap">
          <label for="nxAuthPassword" class="nx-field-label">${isTr ? 'Şifre' : tx('Password')}</label>
          <div class="nx-password-wrap">
            <input type="password" id="nxAuthPassword" class="nx-app-input nx-password-input" required placeholder="${isTr ? '••••••••' : '••••••••'}" autocomplete="current-password">
            <button type="button" class="nx-pw-toggle" data-nx-action="toggle-password" aria-label="${isTr ? 'Şifreyi Göster' : tx('Show password')}">
              <span id="nxPwEyeIcon">${icon('eyeOff')}</span>
            </button>
          </div>
        </div>
        <button type="submit" id="nxAuthSubmitBtn" class="btn btn-primary w-full nx-app-submit">
          <span>${isTr ? 'Giriş Yap' : tx('Sign In')}</span>
        </button>
        <button type="button" class="nx-google-btn" data-nx-action="google-login">
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>
          <span>${isTr ? 'Google ile devam et' : tx('Continue with Google')}</span>
        </button>
      </form>
      <div class="nx-auth-links">
        <button type="button" class="nx-auth-link" data-nx-action="toggle-auth-mode">
          <span id="nxAuthSwitchPrompt">${isTr ? 'Hesabın yok mu? Yeni Hesap Oluştur' : tx("Don't have an account? Sign up")}</span>
        </button>
        <button type="button" class="nx-auth-link muted" data-nx-action="forgot-password">
          <span>${isTr ? 'Şifremi Unuttum' : tx('Forgot Password?')}</span>
        </button>
      </div>
    </div>

    <!-- Şifre sıfırlama bağlantısından gelen görünüm -->
    <div id="nxAuthRecoveryView" class="nx-site-hidden">
      <div class="nx-auth-brand-badge">
        <div class="nx-app-logo">${brand.logoSvg}</div>
        <h3 id="nxRecoveryTitle">${isTr ? 'Yeni Şifre Belirle' : tx('Set a New Password')}</h3>
        <p id="nxRecoverySubtitle">${isTr ? 'Hesabınız için yeni bir şifre girin.' : tx('Choose a new password for your account.')}</p>
        <p id="nxRecoveryEmail" class="nx-profile-email-chip nx-recovery-email"></p>
      </div>
      <form id="nxRecoveryForm" data-nx-submit="recovery">
        <div id="nxRecoveryAlert" class="nx-auth-alert nx-site-hidden"></div>
        <div class="nx-auth-field-wrap">
          <label for="nxRecoveryPassword" class="nx-field-label">${isTr ? 'Yeni Şifre' : tx('New Password')}</label>
          <input type="password" id="nxRecoveryPassword" class="nx-app-input" required placeholder="${isTr ? 'En az 6 karakter' : tx('At least 6 characters')}" autocomplete="new-password">
        </div>
        <div class="nx-auth-field-wrap">
          <label for="nxRecoveryPassword2" class="nx-field-label">${isTr ? 'Yeni Şifre (tekrar)' : tx('New Password (again)')}</label>
          <input type="password" id="nxRecoveryPassword2" class="nx-app-input" required placeholder="${isTr ? '••••••••' : '••••••••'}" autocomplete="new-password">
        </div>
        <button type="submit" id="nxRecoverySubmitBtn" class="btn btn-primary w-full nx-app-submit">
          <span>${isTr ? 'Şifreyi Kaydet' : tx('Save Password')}</span>
        </button>
      </form>
      <div class="nx-auth-links">
        <button type="button" class="nx-auth-link muted" data-nx-close="auth">
          <span>${isTr ? 'Kapat' : tx('Close')}</span>
        </button>
      </div>
    </div>

    <div id="nxAuthProfileView" class="nx-account nx-site-hidden">
      <div class="nx-account-person">
        <div class="nx-profile-avatar-large" id="nxProfileAvatarWrap">
          <svg viewBox="0 0 24 24" class="nx-user-icon" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
        </div>
        <div class="nx-avatar-actions" id="nxAvatarActions">
          <button type="button" class="nx-avatar-change" data-nx-action="pick-avatar" aria-label="${isTr ? 'Profil fotoğrafını değiştir' : tx('Change profile photo')}" title="${isTr ? 'Profil fotoğrafını değiştir' : tx('Change profile photo')}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            <span>${isTr ? 'Fotoğrafı değiştir' : tx('Change photo')}</span>
          </button>
          <button type="button" id="nxAvatarRevertGoogle" class="nx-site-hidden" data-nx-action="revert-google-avatar">${isTr ? 'Google fotoğrafına dön' : tx('Back to Google photo')}</button>
          <button type="button" class="is-danger nx-site-hidden" id="nxAvatarRemove" data-nx-action="remove-avatar">${isTr ? 'Fotoğrafı kaldır' : tx('Remove photo')}</button>
        </div>
        <input type="file" id="nxAvatarFileInput" class="nx-site-hidden" accept="image/*" data-nx-change="avatar-file">
        <div class="nx-profile-name-wrap">
          <div class="nx-profile-name-row">
            <h3 id="nxProfileNameDisplay">${isTr ? 'Kullanıcı' : tx('Account')}</h3>
            <button type="button" class="nx-edit-name-btn" data-nx-action="edit-profile-name" title="${isTr ? 'İsmi düzenle' : tx('Edit name')}" aria-label="${isTr ? 'İsmi düzenle' : tx('Edit name')}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
          </div>
          <span id="nxProfileEmail" class="nx-profile-email-chip"></span>
        </div>
      </div>

      <section class="nx-offer" aria-label="${isTr ? 'Plan' : tx('Plan')}">
        <div class="nx-offer-inner">
          <div class="nx-offer-top">
            <span class="nx-plan-tag is-free" id="nxProfilePlanTag">${isTr ? 'Ücretsiz' : tx('Free')}</span>
          </div>
          <ul class="nx-offer-list" id="nxProfilePerksFree">
            ${freeLines.map((line) => `<li>${tick}<span>${line}</span></li>`).join('')}
          </ul>
          <ul class="nx-offer-list is-hidden" id="nxProfilePerksPlus">
            ${offerLines.map((line) => `<li>${tick}<span>${line}</span></li>`).join('')}
          </ul>
        </div>
      </section>

      <div id="nxBillingPanel" class="nx-offer nx-site-hidden">
        <div class="nx-offer-inner">
          <p id="nxBillingStatus" class="nx-account-now nx-billing-status"></p>
          <ul id="nxBillingPays" class="nx-offer-list"></ul>
          <button type="button" id="nxBillingCancel" class="nx-account-upgrade nx-site-hidden" data-nx-action="cancel-billing">${isTr ? 'Dönem sonunda iptal et' : tx('Cancel at period end')}</button>
        </div>
      </div>

      <div class="nx-account-menu">
        <a id="nxProfileUpgrade" class="nx-account-item" href="${c.canonical}#pricing" data-nx-close="auth">
          <span class="nx-account-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 8v8M8 12h8"/></svg></span>
          <span class="nx-account-item-copy">
            <b>${isTr ? "NEXUS+'a geç" : tx('Upgrade to NEXUS+')}</b>
            <small>${isTr ? `Aylık ${p.monthly} · Yıllık ${p.yearly}` : tx('Monthly {0} · Yearly {1}').replace('{0}', p.monthly).replace('{1}', p.yearly)}</small>
          </span>
          <span class="nx-account-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg></span>
        </a>
        <button type="button" class="nx-account-item" data-nx-action="open-billing">
          <span class="nx-account-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" d="M2 10h20"/></svg></span>
          <span class="nx-account-item-copy">
            <b>${isTr ? 'Aboneliği yönet' : tx('Manage subscription')}</b>
            <small>${isTr ? 'Durum, ödemeler ve iptal' : tx('Status, payments, and cancellation')}</small>
          </span>
          <span class="nx-account-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg></span>
        </button>
        <button type="button" class="nx-account-item" data-nx-action="send-password-reset">
          <span class="nx-account-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m4 7 8 6 8-6"/></svg></span>
          <span class="nx-account-item-copy">
            <b>${isTr ? 'Şifreyi sıfırla' : tx('Reset password')}</b>
            <small>${isTr ? 'Bağlantı e-postana gider' : tx('A link goes to your email')}</small>
          </span>
          <span class="nx-account-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg></span>
        </button>
        <button type="button" class="nx-account-item" data-nx-action="change-email">
          <span class="nx-account-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
          <span class="nx-account-item-copy">
            <b>${isTr ? 'E-posta adresini değiştir' : tx('Change email address')}</b>
            <small>${isTr ? 'Doğrulama bağlantısı yeni adresine gider' : tx('A confirmation link goes to the new address')}</small>
          </span>
          <span class="nx-account-chevron" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg></span>
        </button>
        <button type="button" class="nx-account-item nx-account-signout" data-nx-action="sign-out">
          <span class="nx-account-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></span>
          <span class="nx-account-item-copy"><b>${isTr ? 'Oturumu kapat' : tx('Sign out')}</b></span>
        </button>
      </div>
    </div>

  </div>
</div>
<div id="nxCheckoutModal" class="nx-modal-backdrop" data-nx-close="checkout" data-nx-close-self role="dialog" aria-modal="true" aria-label="${isTr ? 'Ödeme' : tx('Checkout')}">
  <div class="nx-modal-card nx-checkout-card">
    <button class="nx-modal-close" data-nx-close="checkout" aria-label="${isTr ? 'Kapat' : tx('Close')}">&times;</button>
    <div id="nxCheckoutMount" class="nx-checkout-mount"></div>
  </div>
</div>`;
}

function renderCustomDialog(c) {
  const isTr = c.lang === 'tr';
  return `
<div id="nxCustomDialog" class="nx-dialog-backdrop nx-site-hidden" data-nx-close="dialog" data-nx-close-self role="dialog" aria-modal="true" aria-labelledby="nxDialogTitle">
  <div class="nx-dialog-card">
    <div class="nx-dialog-icon" id="nxDialogIcon"></div>
    <h3 id="nxDialogTitle"></h3>
    <p id="nxDialogMsg"></p>
    <div id="nxDialogInputWrap" class="nx-site-hidden nx-dialog-input-wrap">
      <input type="text" id="nxDialogInput" class="nx-app-input" autocomplete="off">
    </div>
    <div class="nx-dialog-actions">
      <button type="button" class="btn btn-outline" id="nxDialogCancelBtn" data-nx-close="dialog">${isTr ? 'İptal' : tx('Cancel')}</button>
      <button type="button" class="btn btn-primary" id="nxDialogConfirmBtn">${isTr ? 'Tamam' : tx('OK')}</button>
    </div>
  </div>
</div>`;
}

const SITE_ORIGIN = 'https://nexus-smarthome.pages.dev';

/* Cloudflare Pages, about.html isteğini 308 ile /about'a yönendirir. Kanonik adres
   .html'li bırakılıyordu: arama motoru iki kopya görüyor, og:url da yanlış çıkıyordu.
   Aynı hata hreflang'da da vardı: her sayfa EN/TR karşılığı olarak ana sayfayı gösteriyordu. */
function cleanPath(path) {
  let p = String(path || '/').replace(/index\.html$/i, '').replace(/\.html$/i, '');
  for (const l of SITE_LANGS) {
    if (l !== 'en' && (p === `/${l}` || p === `/${l}/`)) return `/${l}/`;
  }
  p = p.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

function routeForAll(path) {
  const clean = cleanPath(path);
  const parts = clean.split('/').filter(Boolean);
  let slug = '/';
  if (parts.length > 0 && SITE_LANGS.includes(parts[0])) {
    const rest = parts.slice(1).join('/');
    slug = rest ? `/${rest}` : '/';
  } else if (parts.length > 0) {
    slug = `/${parts.join('/')}`;
  }
  const routes = {};
  for (const l of SITE_LANGS) {
    routes[l] = l === 'en' ? (slug === '/' ? '/' : slug) : (slug === '/' ? `/${l}/` : `/${l}${slug}`);
  }
  return { clean, slug, routes };
}

function baseHead(c, path, opts = {}) {
  const r = routeForAll(path);
  const url = SITE_ORIGIN + r.clean;
  // Marka kapağı: TR sayfalarda TR, geri kalanlarda EN banner (branding/ tek kaynak).
  // Kök de EN sayfadır: EN kapak. TR sayfalar TR kapak gösterir.
  const ogImage = SITE_ORIGIN + (c.lang === 'tr' ? '/og-cover-tr.jpg' : '/og-cover-en.jpg');
  const jsonLd = opts.schema
    ? `\n<script type="application/ld+json">${JSON.stringify(opts.schema).replace(/</g, '\\u003c')}</script>`
    : '';
  const hreflangs = SITE_LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}${r.routes[l]}"/>`
  ).join('\n');
  const xDefault = `<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${r.routes.en}"/>`;
  return `<meta charset="utf-8"/>
<script src="${assetSrc('site-head.js')}"></script>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(opts.title || c.title)}</title>
<meta name="description" content="${esc(opts.description || c.description)}"/>
<link rel="canonical" href="${url}"/>
${hreflangs}
${xDefault}
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link rel="apple-touch-icon" href="/icons/icon-192.png"/>
<link rel="manifest" href="/manifest.webmanifest"/>
<meta name="theme-color" content="#ECE9FD"/>
<meta property="og:type" content="${opts.ogType || 'website'}"/>
<meta property="og:site_name" content="NEXUS"/>
<meta property="og:locale" content="${ogLocale(c.lang)}"/>
<meta property="og:title" content="${esc(opts.title || c.title)}"/>
<meta property="og:description" content="${esc(opts.description || c.description)}"/>
<meta property="og:url" content="${url}"/>
<meta property="og:image" content="${ogImage}"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta property="og:image:alt" content="${esc(c.ogImageAlt)}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${esc(opts.title || c.title)}"/>
<meta name="twitter:description" content="${esc(opts.description || c.description)}"/>
<meta name="twitter:image" content="${ogImage}"/>
<link href="/fonts/inter/inter.css" rel="stylesheet"/>${jsonLd}`;
}

/* Yapılandırılmış veri: arama sonuçlarında yazılım + SSS olarak çıkması için.
   Yalnızca gerçekten var olan alanlar doldurulur (indirme bağlantıları, gerçek SSS). */
function landingSchema(c) {
  const isTr = c.lang === 'tr';
  const dl = (file) => `${DL_BASE}/${file}`;
  const apps = (c.downloads.cards || [])
    .filter(([, , , , file]) => !!file)
    .map(([plat, , name, , file]) => ({
      '@type': 'SoftwareApplication',
      name: 'NEXUS' + (isTr ? ' — ' + name : ' — ' + name),
      applicationCategory: 'HomeApplication',
      operatingSystem: name,
      url: plat === 'windows' ? (isTr ? WINDOWS_STORE_URL_TR : WINDOWS_STORE_URL) : dl(file),
      ...(plat === 'windows' ? { downloadUrl: dl(file) } : {}),
      offers: { '@type': 'Offer', price: '0', priceCurrency: isTr ? 'TRY' : 'USD' },
    }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'NEXUS',
        url: SITE_ORIGIN + c.canonical,
        logo: SITE_ORIGIN + '/icon.svg',
        email: 'nexus.smarthome.app@gmail.com',
      },
      {
        '@type': 'WebSite',
        name: 'NEXUS',
        url: SITE_ORIGIN + c.canonical,
        inLanguage: c.htmlLang,
      },
      ...apps,
      {
        '@type': 'FAQPage',
        mainEntity: ((c.faq && c.faq.items) || []).map(([q, a]) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: removeAll(String(a), /<[^>]+>/g) },
        })),
      },
    ],
  };
}

// Betik ve stil adresi içeriğiyle sürümlenir: önbellekteki eski varlık yeni sayfayla eşleşmesin.
const ASSET_SRC = {};
const ASSET_BODIES = {
  'site-boot.js': () => bootJs(SITE_LANGS),
  'site-head.js': () => HEAD_JS,
  'site-redirect.js': () => REDIRECT_JS,
  'site-app-auth.js': () => APP_AUTH_JS,
  'site.js': () => pageJs(),
  'site.css': () => CSS,
  'site-404.css': () => NOT_FOUND_CSS,
  'site-login.css': () => SIGN_IN_CSS,
  'site-app-auth.css': () => APP_AUTH_CSS,
};
function assetSrc(name) {
  if (!ASSET_SRC[name]) {
    const body = ASSET_BODIES[name]();
    ASSET_SRC[name] = `/assets/${name}?v=${createHash('sha256').update(body).digest('hex').slice(0, 10)}`;
  }
  return ASSET_SRC[name];
}

function renderLanding(c, hasShots) {
  const landingPath = c.lang === 'en' ? '/' : `/${c.lang}/`;
  return `<!DOCTYPE html>
<html lang="${c.htmlLang}"${htmlDir(c.lang)} data-theme="light">
<head>
${baseHead(c, landingPath, { schema: landingSchema(c) })}
<link rel="stylesheet" href="${assetSrc('site.css')}"/>
<script src="${assetSrc('site-boot.js')}"></script>
</head>
<body>
${renderHeader(c)}
<main id="main">
${renderHero(c, hasShots)}
${renderFeatures(c)}
${renderHow(c)}
${renderIntegrations(c)}
${renderPricing(c)}
${renderDownloads(c)}
${renderFaq(c)}
</main>
${renderFooter(c)}
${renderContactModal(c)}
${renderAuthModal(c)}
${renderCustomDialog(c)}
<script src="/assets/cloud-config.js"></script>
<script src="${assetSrc('site.js')}"></script>
</body>
</html>`;
}

function renderAbout(c) {
  const isTr = c.lang === 'tr';
  const path = c.lang === 'en' ? '/about.html' : `/${c.lang}/about.html`;
  const ab = c.about;
  return `<!DOCTYPE html>
<html lang="${c.htmlLang}"${htmlDir(c.lang)} data-theme="light">
<head>
${baseHead(c, path, {
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', name: c.about.title, url: SITE_ORIGIN + cleanPath(path), inLanguage: c.htmlLang },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: isTr ? 'Ana sayfa' : tx('Home'), item: SITE_ORIGIN + c.canonical },
            { '@type': 'ListItem', position: 2, name: c.about.title, item: SITE_ORIGIN + cleanPath(path) },
          ],
        },
      ],
    },
  })}
<link rel="stylesheet" href="${assetSrc('site.css')}"/>
<script src="${assetSrc('site-boot.js')}"></script>
</head>
<body>
${renderHeader(c, path)}
<main id="main" class="wrap nx-about-main">
  <div class="about-hero rv">
    <a class="int-more about-back" href="${c.canonical}">${icon('arrow', 'icon')} ${isTr ? 'Ana sayfaya dön' : tx('Back to home')}</a>
    <p class="about-kicker">${isTr ? 'Ürün' : tx('Product')}</p>
    <h1>${esc(ab.title)}</h1>
    <p class="lead">${esc(ab.lead)}</p>
  </div>

  <div class="about-card rv">
    <h2>${esc(ab.manifesto.heading)}</h2>
    <p>${esc(ab.manifesto.text)}</p>
  </div>

  <div class="about-section">
    <h2>${isTr ? 'Dört temel ilke' : tx('Four principles')}</h2>
    <p>${isTr ? 'NEXUS mimarisini şekillendiren kurallar.' : tx('The rules that shape how NEXUS is built.')}</p>
    <div class="grid c2 nx-about-grid">
      ${ab.pillars.map((p, i) => `
        <div class="card rv nx-about-pillar">
          <div class="f-ic">${icon(['zap', 'shield', 'plug', 'sparkles'][i])}</div>
          <h3 class="nx-about-pillar-title">${esc(p.title)}</h3>
          <p class="nx-about-pillar-copy">${esc(p.desc)}</p>
        </div>
      `).join('')}
    </div>
  </div>

  <div class="about-section">
    <h2>${esc(ab.architecture.heading)}</h2>
    <p>${esc(ab.architecture.lead)}</p>
    <div class="about-arch">
      ${(ab.architecture.items || []).map((item) => `
        <div class="card rv">
          <div class="f-ic">${icon(item.icon)}</div>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.desc)}</p>
        </div>
      `).join('')}
    </div>
  </div>

  <div class="about-card about-cta rv">
    <h2>${isTr ? 'Kurulum dosyaları' : tx('Get the apps')}</h2>
    <p class="nx-about-cta-copy">${esc(c.hero.trust.at(-1))}</p>
    <div class="about-cta-actions">
      ${platformDownloadBtn(`${c.canonical}#downloads`, 'btn btn-primary', isTr)}
      <a href="${c.canonical}#features" class="btn btn-ghost">${isTr ? 'Özellikler' : tx('Features')}</a>
      <a href="${c.canonical}#pricing" class="btn btn-ghost">${isTr ? 'Fiyatlar' : tx('Pricing')}</a>
    </div>
  </div>
</main>
${renderFooter(c)}
${renderContactModal(c)}
${renderAuthModal(c)}
${renderCustomDialog(c)}
<script src="/assets/cloud-config.js"></script>
<script src="${assetSrc('site.js')}"></script>
</body>
</html>`;
}

function renderLegalDoc(c, slug, doc) {
  // Site genelinde RTL düzeni yok; hukuki metinler sağdan sola yazılan dillerde en azından kendi içinde doğru hizalansın.
  const legalDir = ['ar', 'fa', 'he', 'ur'].includes(c.lang) ? ' dir="rtl"' : '';
  const isTr = c.lang === 'tr';
  const path = c.lang === 'en' ? `/${slug}.html` : `/${c.lang}/${slug}.html`;
  const canonicalUrl = `${SITE_ORIGIN}${c.lang === 'en' ? '/' + slug : '/' + c.lang + '/' + slug}`;
  const enUrl = `${SITE_ORIGIN}/${slug}`;
  const trUrl = `${SITE_ORIGIN}/tr/${slug}`;

  return `<!DOCTYPE html>
<html lang="${c.htmlLang}"${htmlDir(c.lang)} data-theme="light">
<head>
${baseHead(c, path, {
    title: doc.title + ' — NEXUS',
    description: (doc.intro || doc.title) + ' — NEXUS',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: doc.title,
      url: canonicalUrl,
      inLanguage: c.htmlLang,
      isPartOf: { '@type': 'WebSite', url: SITE_ORIGIN + c.canonical },
    },
  })}
<link rel="stylesheet" href="${assetSrc('site.css')}"/>
<script src="${assetSrc('site-boot.js')}"></script>
</head>
<body>
${renderHeader(c, path)}
<main id="main" class="wrap">
  <div class="doc-hero rv">
    <a class="int-more nx-doc-back" href="${c.canonical}">${icon('arrow', 'icon')} ${isTr ? 'Ana sayfaya dön' : tx('Back to home')}</a>
    <h1${legalDir}>${esc(doc.title)}</h1>
  </div>
  <div class="doc-body rv"${legalDir}>
    ${doc.body}
  </div>
</main>
${renderFooter(c)}
${renderContactModal(c)}
${renderAuthModal(c)}
${renderCustomDialog(c)}
<script src="/assets/cloud-config.js"></script>
<script src="${assetSrc('site.js')}"></script>
</body>
</html>`;
}

/* 404 sayfası üretimin parçasıydı ama uzun süre elle kalmış bayat bir kopyaydı:
   253 KB, içinde var olmayan #bölüm bağlantıları, yayınlanmayan "iOS (yakında)"
   iddiası ve çalışmayan tema/dil düğmeleri vardı. Artık üretiliyor: JS yok, dolayısıyla
   ölü düğme yok; iki dilde karşılıklı bağlantı ve gerçek hedeflere giden iki bağlantı. */
function renderNotFound(c) {
  const isTr = c.lang === 'tr';
  const other = isTr ? content.en : content.tr;
  const home = c.canonical;
  return `<!DOCTYPE html>
<html lang="${c.htmlLang}"${htmlDir(c.lang)} data-theme="light">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${isTr ? 'Sayfa bulunamadı — NEXUS' : tx('Page not found — NEXUS')}</title>
<meta name="robots" content="noindex"/>
<link rel="canonical" href="${SITE_ORIGIN}${home}"/>
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${isTr ? '/' : '/tr/'}"/>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link href="/fonts/inter/inter.css" rel="stylesheet"/>
<link rel="stylesheet" href="${assetSrc('site-404.css')}"/>
</head>
<body>
  <main class="box">
    <svg class="mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><defs><linearGradient id="lg" x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse"><stop stop-color="#6f9bff"/><stop offset=".55" stop-color="#5b8dff"/><stop offset="1" stop-color="#8b7bff"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#lg)"/><path d="M10.5 22.5V10.5L21.5 22.5V10.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <p class="code">404</p>
    <h1>${isTr ? 'Bu adres NEXUS’ta yok' : tx('This page isn’t part of NEXUS')}</h1>
    <p>${isTr
      ? 'Bağlantı taşınmış ya da yanlış yazılmış olabilir. Uygulama indirme ve fiyatlandırma ana sayfada.'
      : tx('The link may have moved or been mistyped. Downloads and pricing live on the home page.')}</p>
    <div class="row">
      <a class="btn primary" href="${home}">${isTr ? 'Ana sayfaya dön' : tx('Back to home')}</a>
      ${platformDownloadBtn(`${home}#downloads`, 'btn', isTr)}
    </div>
    <p class="lang">${isTr
      ? `Bu sayfayı İngilizce okumak istersen: <a href="/404.html">English</a>`
      : `${tx('Read this page in Turkish:')} <a href="/tr/404.html">Türkçe</a>`}</p>
  </main>
</body>
</html>`;
}

function renderLightRedirect(tr) {
  const target = tr ? '/tr/' : '/';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="robots" content="noindex"/><meta http-equiv="refresh" content="0;url=${target}"/><script src="${assetSrc('site-redirect.js')}" data-nx-target="${target}" data-nx-delay="0"></script></head><body></body></html>`;
}

/* Giriş kısa yolu tanıtım sitesinin indirme bölümüne gider. Ayrı bir tarayıcı
   uygulaması yayınlanmıyor; hesap masaüstü programında ve Android'de açılır. */
function renderSignInRedirect(tr, lang = (tr ? 'tr' : 'en')) {
  const home = lang === 'en' ? '/#downloads' : `/${lang}/#downloads`;
  const t = tr
    ? { lang: 'tr', title: 'NEXUS — Uygulamadan Giriş', h1: 'NEXUS uygulamasına yönlendiriliyorsun', p: 'Hesabın masaüstü programı ve Android uygulamasında güvenle açılır. İndirme bölümüne yönlendiriliyorsun.', link: 'Kurulum dosyalarını gör' }
    : { lang: lang, title: 'NEXUS — Sign In', h1: 'Taking you to NEXUS', p: 'Your account opens securely in the desktop and Android apps. Redirecting you to the downloads section.', link: 'View downloads' };
  return `<!DOCTYPE html><html lang="${t.lang}"${htmlDir(t.lang)}>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${t.title}</title>
<meta name="robots" content="noindex"/>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link href="/fonts/inter/inter.css" rel="stylesheet"/>
<meta http-equiv="refresh" content="1;url=${home}"/>
<link rel="stylesheet" href="${assetSrc('site-login.css')}"/>
</head>
<body>
  <main class="card">
    <div class="brand"><img src="/icon.svg" alt="NEXUS" width="36" height="36"/><span>NEXUS</span></div>
    <div class="bar" aria-hidden="true"><i></i></div>
    <h1>${t.h1}</h1>
    <p>${t.p}</p>
    <a class="btn" href="${home}">${t.link}</a>
  </main>
  <script src="${assetSrc('site-redirect.js')}" data-nx-target="${home}" data-nx-delay="700"></script>
</body></html>`;
}

/* Mobil uygulamada Google girişi sistem tarayıcısında yapılır. Supabase yalnız
   site alan adına dönüşe izin verdiği için belirteçler önce buraya gelir; sayfa
   onları nexus://auth adresine taşır ve tarayıcı geçmişinde bırakmaz. */
function renderAppAuth() {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>NEXUS — Giriş aktarımı</title>
<meta name="robots" content="noindex, nofollow"/>
<meta name="referrer" content="no-referrer"/>
<link rel="icon" href="/icon.svg" type="image/svg+xml"/>
<link href="/fonts/inter/inter.css" rel="stylesheet"/>
<link rel="stylesheet" href="${assetSrc('site-app-auth.css')}"/>
</head>
<body>
  <main class="wrap">
    <section class="card" aria-live="polite">
      <div class="brand">
        <img src="/icon.svg" alt="NEXUS" width="34" height="34"/>
        <span>NEXUS</span>
      </div>
      <div id="ok" class="hidden">
        <div class="orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>
        <h1 id="ok-title">Giriş tamamlandı</h1>
        <p class="desc" id="ok-text">NEXUS uygulaması açılıyor. Açılmazsa aşağıdaki düğmeye dokun.</p>
        <div class="steps" role="list">
          <div class="step done" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg><span id="ok-s1">Google</span></div>
          <div class="step done" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg><span id="ok-s2">Aktarım</span></div>
          <div class="step done" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg><span id="ok-s3">Uygulama</span></div>
        </div>
        <a class="btn" id="open-app" href="nexus://auth">NEXUS’u aç</a>
        <p class="hint"><span id="no-app">Uygulama yüklü değil mi?</span> <a href="/tr/#downloads" id="download-link">Android sürümünü indir</a></p>
      </div>
      <div id="fail" class="hidden">
        <div class="orb warn" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg></div>
        <h1 id="fail-title">Giriş tamamlanamadı</h1>
        <p class="desc" id="fail-text">Bağlantının süresi dolmuş olabilir. NEXUS’a dönüp yeniden dene.</p>
        <div class="steps" role="list">
          <div class="step done" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg><span id="fl-s1">Google</span></div>
          <div class="step err" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg><span id="fl-s2">Aktarım</span></div>
          <div class="step" role="listitem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg><span id="fl-s3">Uygulama</span></div>
        </div>
        <a class="btn" id="back-app" href="nexus://auth">NEXUS’a dön</a>
      </div>
    </section>
    <div class="foot">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      <span id="sec-note">Güvenli yönlendirme · Giriş bilgisi tarayıcı geçmişine kaydedilmez</span>
    </div>
  </main>
  <script src="${assetSrc('site-app-auth.js')}"></script>
</body>
</html>`;
}

/* Eskiden robots/sitemap/manifest'i scripts/site-seo.cjs sayfa çıktısının üstünde
   dolaşıp yazıyordu; artık tek üretici bu dosya. Böylece elle sürüm kopyası,
   bayat enard52.github.io adresi ve sayfa listesi ile gerçek arasındaki fark kalmıyor.
   Adres biçimi canonical'lerle birebir aynı: / , /tr/ , /about , /tr/about. */
const SEO_ROUTES = [
  ['/', 1.0, 'weekly'],
  ['/about', 0.5, 'monthly'],
  ['/privacy', 0.3, 'monthly'],
  ['/terms', 0.3, 'monthly'],
  ['/refund', 0.3, 'monthly'],
  ['/code-signing', 0.3, 'monthly'],
  ['/contribute', 0.4, 'monthly'],
];
const urlFor = (route, lang) => (lang === 'en' ? route : (route === '/' ? `/${lang}/` : `/${lang}${route}`));

function renderRobots() {
  const disallows = [];
  for (const l of SITE_LANGS) {
    const prefix = l === 'en' ? '' : `/${l}`;
    disallows.push(`Disallow: ${prefix}/login`);
    disallows.push(`Disallow: ${prefix}/light`);
  }
  return `User-agent: *
Allow: /
${disallows.join('\n')}
Disallow: /app-auth.html

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

function renderSitemap(today) {
  const rows = [];
  for (const [route, pr, cf] of SEO_ROUTES) {
    for (const lang of SITE_LANGS) {
      const loc = SITE_ORIGIN + urlFor(route, lang);
      const prio = lang !== 'en' ? Math.max(pr - 0.1, 0.2).toFixed(1) : pr.toFixed(1);
      const alternates = SITE_LANGS.map(
        (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}${urlFor(route, l)}" />`
      ).join('\n');
      const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${urlFor(route, 'en')}" />`;
      rows.push(
        `  <url>\n` +
          `    <loc>${loc}</loc>\n` +
          `${alternates}\n` +
          `${xDefault}\n` +
          `    <lastmod>${today}</lastmod>\n` +
          `    <changefreq>${cf}</changefreq>\n` +
          `    <priority>${prio}</priority>\n` +
          `  </url>`
      );
    }
  }
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    rows.join('\n') +
    `\n</urlset>\n`
  );
}

function renderManifest() {
  return (
    JSON.stringify(
      {
        name: 'NEXUS',
        short_name: 'NEXUS',
        description: 'Local-first smart home control for Windows, macOS, Linux, Android and iOS (unsigned IPA).',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#4C7DFF',
        background_color: '#09090b',
        // PNG'ler scripts/site-icons.mjs ile icon.svg'den üretilir (apple-touch-icon
        // ve Android kurulum ikonu SVG'yi kullanamaz; /icons/*.png 404 olmasın).
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      null,
      2
    ) + '\n'
  );
}

// ---------- Build Yürütme ----------
/* HTTP başlıkları da üretilir: telefon çerçevesindeki canlı önizleme, uygulamanın
   origin'ini frame-src olarak ister. Elle tutulan _headers bu bağı takipte bayat
   kalıyordu; artık APP_URL'den türüyor (verify-site yayınlanan başlığı da denetliyor). */
function renderHeaders() {
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "frame-src 'self'",
    'connect-src \'self\' https://api.github.com https://formsubmit.co https://*.supabase.co',
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
    "form-action 'self'",
  ].join('; ');
  return `# scripts/site-build.mjs → renderHeaders() üretir; elle düzenlemeyin.
/*
  X-Frame-Options: SAMEORIGIN
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  Content-Security-Policy: ${csp}

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=86400

/assets/site.js
  ! Cache-Control
  Cache-Control: public, max-age=0, must-revalidate

/assets/site-boot.js
  ! Cache-Control
  Cache-Control: public, max-age=0, must-revalidate

/images/*
  Cache-Control: public, max-age=604800

/*.svg
  Cache-Control: public, max-age=86400

/*.png
  Cache-Control: public, max-age=86400
`;
}

function build() {
  const hasShots = existsSync(join(PUB, 'images', 'shots', 'home.png'));
  const today = new Date().toISOString().slice(0, 10);

  mkdirSync(join(PUB, 'assets'), { recursive: true });
  mkdirSync(join(PUB, 'fonts', 'inter'), { recursive: true });
  if (existsSync(join(ROOT, 'branding', 'flags'))) {
    cpSync(join(ROOT, 'branding', 'flags'), join(PUB, 'assets', 'flags'), { recursive: true });
  }

  if (existsSync(join(ROOT, 'fonts', 'inter', 'inter.css'))) {
    cpSync(join(ROOT, 'fonts', 'inter'), join(PUB, 'fonts', 'inter'), { recursive: true });
  }

  writeFileSync(join(PUB, 'assets', 'site.js'), pageJs(), 'utf8');
  writeFileSync(join(PUB, 'assets', 'contributors.json'), CONTRIBUTORS_JSON, 'utf8');
  writeFileSync(join(PUB, 'assets', 'site-boot.js'), bootJs(SITE_LANGS), 'utf8');
  for (const name of ['site.css', 'site-404.css', 'site-login.css', 'site-app-auth.css', 'site-head.js', 'site-redirect.js', 'site-app-auth.js']) {
    writeFileSync(join(PUB, 'assets', name), ASSET_BODIES[name](), 'utf8');
  }
  // Anahtar takipteki derleme çıktısına geri dönmesin: bu dosya .gitignore'da.
  writeFileSync(
    join(PUB, 'assets', 'cloud-config.js'),
    `// NEXUS site bulut yapilandirmasi — scripts/site-build.mjs tarafindan uretildi.
// Depoya girmez (.gitignore); site yayininda cloud-config.js veya NEXUS_SUPABASE_* saglanir.
window.NEXUS_CLOUD = {
  url: ${JSON.stringify(CLOUD.url)},
  anonKey: ${JSON.stringify(CLOUD.anonKey)},
};
`,
    'utf8'
  );

  for (const lang of SITE_LANGS) {
    const isEn = lang === 'en';
    const langDir = isEn ? PUB : join(PUB, lang);
    mkdirSync(langDir, { recursive: true });
    const c = content[lang];
    CUR_UI = uiFor(lang);
    // clientUi() CUR_UI'ye bağlıdır; hash ve çıktı aynı dil iterasyonunda sabitlenir.
    const uiAsset = `site-ui-${lang}.js`;
    const uiBody = `window.nxUi=${clientUi()};window.nxU=function(k){var d=window.nxUi;return (d&&d[k])||k};`;
    ASSET_BODIES[uiAsset] = () => uiBody;
    writeFileSync(join(PUB, 'assets', uiAsset), uiBody, 'utf8');

    writeFileSync(join(langDir, 'index.html'), renderLanding(c, hasShots), 'utf8');
    writeFileSync(join(langDir, 'about.html'), renderAbout(c), 'utf8');

    // Legal docs
    const privacyDoc = getLegalDoc('privacy', lang);
    const termsDoc = getLegalDoc('terms', lang);
    const refundDoc = getLegalDoc('refund', lang);
    const codeSigningDoc = getLegalDoc('codeSigning', lang);
    const contributeDoc = getLegalDoc('contribute', lang);

    writeFileSync(join(langDir, 'privacy.html'), renderLegalDoc(c, 'privacy', privacyDoc), 'utf8');
    writeFileSync(join(langDir, 'terms.html'), renderLegalDoc(c, 'terms', termsDoc), 'utf8');
    writeFileSync(join(langDir, 'refund.html'), renderLegalDoc(c, 'refund', refundDoc), 'utf8');
    writeFileSync(join(langDir, 'code-signing.html'), renderLegalDoc(c, 'code-signing', codeSigningDoc), 'utf8');
    writeFileSync(join(langDir, 'contribute.html'), renderLegalDoc(c, 'contribute', contributeDoc), 'utf8');

    writeFileSync(join(langDir, 'light.html'), renderLightRedirect(lang === 'tr'), 'utf8');
    writeFileSync(join(langDir, 'login.html'), renderSignInRedirect(lang === 'tr', lang), 'utf8');
    writeFileSync(join(langDir, '404.html'), renderNotFound(c), 'utf8');
  }

  // Mobil Google giriş dönüşü: belirteçleri uygulamanın nexus://auth adresine taşır.
  writeFileSync(join(PUB, 'app-auth.html'), renderAppAuth(), 'utf8');

  // Keşif dosyaları da üretime dahil (index.html <link rel="manifest"> bunlara işaret ediyor).
  // Marka görselleri: og kapakları (1200×630) + e-posta üst banner türevleri (~40 KB JPEG).
  mkdirSync(join(PUB, 'images', 'mail'), { recursive: true });
  for (const bf of ['og-cover-en.jpg', 'og-cover-tr.jpg', 'og-cover-neutral.jpg']) {
    if (existsSync(join(ROOT, 'branding', bf))) cpSync(join(ROOT, 'branding', bf), join(PUB, bf));
  }
  for (const bf of ['mail-banner-tr.jpg', 'mail-banner-en.jpg']) {
    if (existsSync(join(ROOT, 'branding', bf))) cpSync(join(ROOT, 'branding', bf), join(PUB, 'images', 'mail', bf));
  }
  writeFileSync(join(PUB, 'robots.txt'), renderRobots(), 'utf8');
  writeFileSync(join(PUB, 'sitemap.xml'), renderSitemap(today), 'utf8');
  writeFileSync(join(PUB, 'manifest.webmanifest'), renderManifest(), 'utf8');
  writeFileSync(join(PUB, '_headers'), renderHeaders(), 'utf8');

  console.log(`✓ site pages built for languages: ${SITE_LANGS.join(', ')}`);
  console.log('✓ app-auth.html');
  console.log('✓ assets/site.js');
  console.log('✓ assets/site-boot.js');
  console.log('✓ assets/site-head.js · site-redirect.js · site-app-auth.js');
  console.log(`✓ assets/site-ui-*.js (${SITE_LANGS.length} languages)`);
  console.log('✓ robots.txt & sitemap.xml & manifest.webmanifest & _headers');
  console.log('Ekran görüntüleri:', hasShots ? 'VAR (images/shots/)' : 'YOK');
}

// Topluluk sıralaması: commit + açılan issue/PR + yorum. GitHub'ın contributors uç noktası yalnızca commit
// saydığı için issue'da yardım edenler orada hiç görünmüyordu. Ağ/sınır hatasında `people` null kalır ve
// sayfa canlı API'ye (yalnız commit) düşer; dosya yine de yazılır, yayın bozulmaz.
const REPO_API = 'https://api.github.com/repos/OpenDevs-Society/NEXUS';
const RANKING_EXCLUDED = new Set(['Enard52']);
async function ghPages(path, maxPages = 6) {
  const headers = { 'User-Agent': 'nexus-site-build', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const out = [];
  for (let page = 1; page <= maxPages; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const r = await fetch(`${REPO_API}${path}${sep}per_page=100&page=${page}`, { headers, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`GitHub ${r.status} ${path}`);
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < 100) break;
  }
  return out;
}
async function loadContributors() {
  try {
    const who = new Map();
    const touch = (u, key, n = 1) => {
      if (!u || !u.login || u.type === 'Bot' || /\[bot\]$/i.test(u.login) || RANKING_EXCLUDED.has(u.login)) return;
      const p = who.get(u.login) || { login: u.login, html_url: u.html_url, avatar_url: u.avatar_url, commits: 0, issues: 0, comments: 0 };
      p[key] += n;
      who.set(u.login, p);
    };
    for (const u of await ghPages('/contributors')) touch(u, 'commits', u.contributions || 0);
    for (const i of await ghPages('/issues?state=all')) touch(i.user, 'issues');
    for (const c of await ghPages('/issues/comments')) touch(c.user, 'comments');
    const people = [...who.values()]
      .map((p) => ({ ...p, contributions: p.commits + p.issues + p.comments }))
      .sort((a, b) => b.contributions - a.contributions);
    return JSON.stringify({ generated: new Date().toISOString(), people });
  } catch (e) {
    console.warn(`Katkıcı listesi üretilemedi (${e.message}); sayfa canlı API'ye düşecek.`);
    return JSON.stringify({ generated: null, people: null });
  }
}
const CONTRIBUTORS_JSON = await loadContributors();

build();
