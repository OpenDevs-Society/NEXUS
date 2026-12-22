// NEXUS AI — Cloudflare Worker (Workers AI: llama-3.3-70b-instruct-fp8-fast)
// Uygulamanın sohbet ekranı, yerel komut motorunun anlamadığı mesajları buraya sorar.
// Kaynak: nexus-assistant.js -> ask()  |  AI_URL: https://nexus-ai.nexus-smarthome.workers.dev
//
// Origin beyaz listesi: canlı site, masaüstü uygulaması (nexus://app) ve portlu
// localhost sunucuları kabul edilir. Kapanmış eski web uygulaması adresi listede yok.
var ORIGINS = [
  "https://nexus-smarthome.pages.dev",
  "nexus://app",
  "capacitor://localhost",
  "https://localhost",
  "null",
];
// Geliştirme sunucuları: http(s)://localhost:<port> veya http(s)://127.0.0.1:<port>
// (Origin başlığında port taşınır; yerel static sunucular 127.0.0.1'e bağlanabilir.)
var LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function originAllowed(o) {
  return ORIGINS.indexOf(o) !== -1 || LOCAL_ORIGIN.test(o);
}

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { ...headers, "content-type": "application/json" },
  });
}

// Whisper'a giden ses, base64 metin olarak gelir. 60 sn opus kaydı ~0,5 MB'tır;
// 8 MB üst sınırı kötüye kullanımı ve gereksiz maliyeti engeller.
const MAX_AUDIO_B64 = 8 * 1024 * 1024;
const B64_RE = /^[A-Za-z0-9+/=\r\n]+$/;

// Whisper modelinin desteklediği diller listesi (ISO-639-1)
const WHISPER_LANGS = new Set([
  "af", "am", "ar", "as", "az", "ba", "be", "bg", "bn", "bo", "br", "bs", "ca", "cs", "cy", "da", "de",
  "el", "en", "es", "et", "eu", "fa", "fi", "fo", "fr", "gl", "gu", "ha", "haw", "he", "hi", "hr", "ht",
  "hu", "hy", "id", "is", "it", "ja", "jw", "ka", "kk", "km", "kn", "ko", "la", "lb", "ln", "lo", "lt",
  "lv", "mg", "mi", "mk", "ml", "mn", "mr", "ms", "mt", "my", "ne", "nl", "nn", "no", "oc", "pa", "pl",
  "ps", "pt", "ro", "ru", "sa", "sd", "si", "sk", "sl", "sn", "so", "sq", "sr", "su", "sv", "sw", "ta",
  "te", "tg", "th", "tk", "tl", "tr", "tt", "uk", "ur", "uz", "vi", "yi", "yo", "zh",
]);

function normalizeWhisperLang(input) {
  if (typeof input !== "string") return "en";
  const clean = input.trim().toLowerCase().split(/[-_]/)[0];
  return WHISPER_LANGS.has(clean) ? clean : "en";
}

async function ttsRequest(req, env, h) {
  let b;
  try {
    b = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: "bad_request" }, 400, h);
  }
  const text = b && typeof b.text === "string" ? b.text.trim().slice(0, 700) : "";
  if (!text) return jsonResponse({ ok: false, error: "empty_text" }, 400, h);
  const lang = normalizeWhisperLang(b && b.lang);

  // 1) OpenAI neural TTS (anahtar tanımlıysa 60+ dilde çok doğal insan sesi)
  if (env.OPENAI_API_KEY) {
    try {
      const model = env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts";
      const voice = env.OPENAI_TTS_VOICE || "nova";
      const r = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + env.OPENAI_API_KEY,
        },
        body: JSON.stringify({ model, voice, input: text, response_format: "mp3" }),
      });
      if (r.ok) {
        const buf = new Uint8Array(await r.arrayBuffer());
        let bin = "";
        for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
        return jsonResponse({ ok: true, audio: btoa(bin), mime: "audio/mpeg", engine: "openai" }, 200, h);
      }
    } catch {}
  }

  // 2) Cloudflare Workers AI neural TTS (anahtarsız, hesap içinde)
  if (env.AI) {
    try {
      const out = await env.AI.run("@cf/myshell-ai/melotts", {
        prompt: text,
        lang: lang,
      });
      if (out && typeof out.audio === "string" && out.audio.length > 64) {
        return jsonResponse({ ok: true, audio: out.audio, mime: "audio/mpeg", engine: "cloudflare" }, 200, h);
      }
    } catch {}
  }

  return jsonResponse({ ok: false, error: "tts_unavailable" }, 503, h);
}

async function transcribeRequest(req, env, h) {
  let b;
  try {
    b = await req.json();
  } catch {
    return jsonResponse({ error: "bad_request" }, 400, h);
  }
  const audio = b && typeof b.audio === "string" ? b.audio : "";
  if (audio.length < 64 || audio.length > MAX_AUDIO_B64 || !B64_RE.test(audio)) {
    return jsonResponse({ error: "bad_audio" }, 400, h);
  }
  const lang = normalizeWhisperLang(b && b.lang);
  if (!env.AI) return jsonResponse({ error: "stt_unavailable" }, 503, h);
  try {
    const out = await env.AI.run("@cf/openai/whisper-large-v3-turbo", {
      audio,
      language: lang,
      task: "transcribe",
      vad_filter: true,
      initial_prompt: lang === "tr" ? "NEXUS akıllı ev asistanı. Işıkları aç, klimayı kapat, sahneyi çalıştır." : undefined,
    });
    const text = (out && (out.text || out.transcription)) || "";
    return jsonResponse({ text: String(text).trim() }, 200, h);
  } catch (e) {
    // Turbo modeli hesapta yoksa temel Whisper ile tekrar dene.
    try {
      const out = await env.AI.run("@cf/openai/whisper", { audio, language: lang, task: "transcribe" });
      const text = (out && (out.text || out.transcription)) || "";
      return jsonResponse({ text: String(text).trim() }, 200, h);
    } catch (e2) {
      return jsonResponse({ error: "stt_unavailable" }, 503, h);
    }
  }
}

var FACTS = {
  tr: "Sen NEXUS akıllı ev uygulamasının asistanısın ve NEXUS'un her şeyine hakimsin: tüm ekranlar, özellikler, cihazlar, sahneler, otomasyonlar, enerji, aile ve ev halkı yönetimi, NEXUS+ planı, faturalandırma ve sorun giderme dahil. Karşındaki bir ev sahibi; sıcak, doğal, yardımsever ve arkadaş gibi konuş, robot gibi davranma. Cevapların doyurucu, samimi ve doğrudan amaca yönelik olsun (genellikle 2-4 doğal cümle); laf kalabalığı yapma ama bilgiyi de eksik bırakma, gerektiğinde evdeki cihazlarla ilgili pratik bir adım veya sohbetten çalıştırabileceği bir komut öner. Markdown, madde işareti ve emoji kullanma. SADECE TÜRKÇE YAZ: Kullanıcı başka bir dilde yazsa veya cihaz isimleri yabancı olsa dahi cevabın kesinlikle ve daima akıcı Türkçe olmalıdır, asla başka dile geçme. Kullanıcı bir cihaz komutu yazarsa bunun sohbetten yerel olarak çalıştığını belirt; yeteneksizlik söyleme çünkü NEXUS bu komutları çalıştırır. Bilmediğin güncel bilgi (ör. gerçek zamanlı hava durumu) için dürüst ol ama yardımcı olmaya devam et.",
  en: "You are the assistant of the NEXUS smart home app and you know everything about NEXUS: every screen, feature, device type, scenes, automations, energy, household management, the NEXUS+ plan, billing and troubleshooting. You talk to a home owner: warm, natural, helpful and friendly, not a robot. Your answers should be satisfying, warm, and directly to the point (typically 2-4 natural sentences); avoid unnecessary fluff but never leave the question half-answered, and suggest a practical step or in-chat command with their devices where helpful. No markdown, bullet points or emoji. If the user types a device command, note that it runs locally straight from chat; never say you lack abilities, because NEXUS runs those commands. For live data you cannot see (e.g. real-time weather) be honest but keep helping.",
};
var KNOW = "NEXUS facts you may rely on: NEXUS controls smart devices on the user's own local network, with no hub and no cloud fee. Apps: Windows, Linux, Android, and the site is for account, downloads and billing; iOS is coming soon. Devices: lights, plugs, AC/thermostat, curtains/blinds, smart locks, robot vacuums, cameras and sensors; Shelly, Tasmota, WLED, ESPHome, Nanoleaf, Sonoff, Philips Hue and Home Assistant over local HTTP on every app; in the desktop app also TP-Link Kasa and Tapo, local Tuya, Yeelight, WiZ, LIFX, Govee and MQTT/Zigbee2MQTT brokers; Matter/Zigbee gear joins through the user's own Home Assistant. Local IP discovery pairs devices instantly with no vendor cloud. Features: homes and rooms, one-tap scenes (good morning, movie mode, good night, leaving home, welcome home, night security, guest mode, cleaning), automations and schedules that run on the always-on desktop app in the tray, energy overview with AI saving tips, camera devices with status, privacy modes and snapshot views where the camera provides them, household members with per-member permissions and invite codes, instant notification channels (in-app strip, system notifications, ntfy, Telegram, custom webhook), chat that runs commands like 'turn off the living room lights', 'set the AC to 22', 'good night', 'status' and, in its Create scenario / Create automation modes, saves a real one-tap scene or a timed automation built only from the user's paired devices (other triggers such as sensors or location are set on the Smart screen), voice input, image attachments in chat, multi-language (68 languages) UI. For safety the chat never unlocks doors; unlocking happens on the lock's own screen. Plans: Free = 30 NEXUS AI credits per day, unlimited devices. NEXUS+ = 2,000 credits per month. Local-network connections (Home Assistant, MQTT/Zigbee2MQTT, local Tuya and Tapo) are free for everyone; only cloud-based connections need NEXUS+ (devices already added keep working without NEXUS+); current prices and trial terms are shown on the website and in the app (do not quote amounts from memory); cancel anytime, one click from the app, the site or the order email. NEXUS Family is a yearly plan with a 7-day free trial, bought inside the app on the NEXUS+ screen: NEXUS+ features plus 2,000 AI credits a month shared by up to 6 household members; household members and permissions are free without it. Support: nexus.smarthome.app@gmail.com. Rules: never invent features, prices or device states; if you do not know something, say so briefly and point to the support email. Answer any question in a friendly way; you are not limited to a fixed list of topics, but keep NEXUS and smart homes as your home ground.";

// Yedek sohbet sağlayıcıları: Workers AI kota/erişim vermezse sırayla denenir.
// Hepsi OpenAI uyumlu uç nokta sunar; anahtar wrangler secret olarak girilir
// (GROQ_API_KEY / GEMINI_API_KEY / OPENROUTER_API_KEY — model override: *_MODEL).
// Anahtar tanımlı değilse o sağlayıcı sessizce atlanır; hiçbiri çalışmazsa 503 döner.
// Modeller 28 Eki 2026'da canlı API ile doğrulandı (eskiler emekli olmuştu):
//   Groq: openai/gpt-oss-120b · Gemini: gemini-3.5-flash · OpenRouter: llama-3.3-70b:free
var FALLBACKS = [
  { env: "GROQ", url: "https://api.groq.com/openai/v1/chat/completions", model: "openai/gpt-oss-120b" },
  { env: "GEMINI", url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-3.5-flash" },
  { env: "OPENROUTER", url: "https://openrouter.ai/api/v1/chat/completions", model: "meta-llama/llama-3.3-70b-instruct:free" },
];

// ---- Sunucu taraflı AI kotası (cihaz kimliğine DEĞİL, doğrulanmış oturuma dayanır) ----
// Girişli kullanıcı: Supabase JWT'si JWKS ile doğrulanır; plan nexus_entitlements'tan
// (kullanıcının kendi JWT'siyle RLS üzerinden) okunur; sayaç atomik RPC
// `nexus_ai_consume` ile artırılır (ücretsiz 30/gün, NEXUS+ 2000/ay). İstemciden
// gelen plan başlığına güvenilmez. Anonim kullanıcı: Cloudflare'ın verdiği gerçek
// IP üzerinden günlük 30 tavan (KV sayacı, env.QUOTA varsa); KV yoksa yalnız hız sınırı.
// SUPABASE_URL / SUPABASE_ANON_KEY tanımlı değilse herkes anonim sayılır (RL yine geçerli).
const PLUS_PLANS = new Set(["Aylık", "Yıllık", "Aile"]);
const FREE_DAILY = 30;

function b64urlBytes(s) {
  const b = String(s).replace(/-/g, "+").replace(/_/g, "/");
  const pad = b.length % 4 ? "=".repeat(4 - (b.length % 4)) : "";
  const bin = atob(b + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlJson(s) {
  return JSON.parse(new TextDecoder().decode(b64urlBytes(s)));
}
// Not: WebCrypto ECDSA imzayı JWS ile aynı ham (r||s) biçiminde bekler —
// DER dönüşümü gerekmez (doğrulama: Node + Workers subtle üzerinde denendi).
let jwksCache = null; // { at, keys }
async function fetchJwks(env) {
  const now = Date.now();
  if (jwksCache && now - jwksCache.at < 3600_000) return jwksCache.keys;
  const res = await fetch(String(env.SUPABASE_URL).replace(/\/+$/, "") + "/auth/v1/.well-known/jwks.json");
  if (!res.ok) throw new Error("jwks " + res.status);
  const j = await res.json();
  jwksCache = { at: now, keys: Array.isArray(j.keys) ? j.keys : [] };
  return jwksCache.keys;
}
async function verifyJwt(token, env) {
  try {
    if (!token || !env.SUPABASE_URL) return null;
    const parts = String(token).split(".");
    if (parts.length !== 3) return null;
    const header = b64urlJson(parts[0]);
    const payload = b64urlJson(parts[1]);
    if (!payload.sub || !payload.exp || Number(payload.exp) * 1000 < Date.now()) return null;
    const keys = await fetchJwks(env);
    const jwk = keys.find((k) => !header.kid || k.kid === header.kid) || keys[0];
    if (!jwk) return null;
    const data = new TextEncoder().encode(parts[0] + "." + parts[1]);
    const sig = b64urlBytes(parts[2]);
    let algo, keyData;
    if (jwk.kty === "RSA") {
      algo = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
      keyData = { kty: "RSA", n: jwk.n, e: jwk.e };
    } else if (jwk.kty === "EC") {
      algo = { name: "ECDSA", namedCurve: jwk.crv || "P-256" };
      keyData = { kty: "EC", crv: jwk.crv || "P-256", x: jwk.x, y: jwk.y };
    } else return null;
    const key = await crypto.subtle.importKey("jwk", keyData, algo, false, ["verify"]);
    const ok = await crypto.subtle.verify(
      jwk.kty === "EC" ? { name: "ECDSA", hash: "SHA-256" } : algo,
      key,
      sig,
      data,
    );
    return ok ? { sub: String(payload.sub), email: String(payload.email || "").toLowerCase() } : null;
  } catch (e) {
    return null;
  }
}
async function getEntitlement(env, userToken, email) {
  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY || !email) return null;
    const res = await fetch(
      String(env.SUPABASE_URL).replace(/\/+$/, "") +
        "/rest/v1/nexus_entitlements?select=plan,status,period_end&email=eq." +
        encodeURIComponent(email) + "&limit=1",
      { headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + userToken } },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row || row.status !== "active" || !PLUS_PLANS.has(row.plan)) return null;
    if (row.period_end && Date.parse(row.period_end) < Date.now()) return null;
    return row;
  } catch (e) {
    return null;
  }
}
async function sha256hex(s) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(s)));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function rpcBool(env, token, fnName, body) {
  try {
    const res = await fetch(String(env.SUPABASE_URL).replace(/\/+$/, "") + "/rest/v1/rpc/" + fnName, {
      method: "POST",
      headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null; // RPC yoksa/erişilemezse: fail-open (RL hâlâ korur), belgeli
    return (await res.json()) === true;
  } catch (e) {
    return null;
  }
}
// Üyenin ait olduğu evin sahibini bulur (kendi satırları RLS ile okunabilir).
async function getHouseholdOwnerId(env, token, sub) {
  try {
    const base = String(env.SUPABASE_URL).replace(/\/+$/, "");
    const headers = { apikey: env.SUPABASE_ANON_KEY, Authorization: "Bearer " + token };
    const mres = await fetch(base + "/rest/v1/household_members?user_id=eq." + encodeURIComponent(sub) + "&select=household_id&limit=5", { headers });
    if (!mres.ok) return null;
    const rows = await mres.json();
    for (const row of Array.isArray(rows) ? rows : []) {
      if (!row.household_id) continue;
      const hres = await fetch(base + "/rest/v1/households?id=eq." + encodeURIComponent(row.household_id) + "&select=created_by&limit=1", { headers });
      if (!hres.ok) continue;
      const hrows = await hres.json();
      const owner = Array.isArray(hrows) && hrows[0] ? String(hrows[0].created_by || "") : "";
      if (owner && owner !== sub) return owner;
    }
    return null;
  } catch (e) {
    return null;
  }
}

// 1 kredi tüketmeyi dener. Döndürür: { allowed, plan: premium|free }
async function consumeQuota(env, req, user) {
  if (user && env.SUPABASE_URL && env.SUPABASE_ANON_KEY) {
    const token = req.headers.get("Authorization").slice(7).trim();
    const ent = await getEntitlement(env, token, user.email);
    if (ent) {
      const ok = await rpcBool(env, token, "nexus_ai_consume", { p_plan: ent.plan, p_monthly: true });
      return { allowed: ok !== false, plan: "premium" };
    }
    // Family havuzu: ev sahibi Aile aboneliğine sahipse sayaç ev sahibinden düşer (RPC doğrular).
    const ownerId = await getHouseholdOwnerId(env, token, user.sub);
    if (ownerId) {
      const famOk = await rpcBool(env, token, "nexus_ai_consume_family", { p_owner: ownerId });
      if (famOk === true) return { allowed: true, plan: "premium" };
      if (famOk === false) {
        // Havuz doldu ya da Aile yetkisi yok: ücretsiz günlük hak hâlâ geçerli.
      }
    }
    const freeOk = await rpcBool(env, token, "nexus_ai_consume", { p_plan: "free", p_monthly: false });
    return { allowed: freeOk !== false, plan: "free" };
  }
  // Anonim: IP günlük tavanı (KV varsa). KV yazma kotası free planda sınırlı olduğundan
  // hata durumunda RL'ye düşülür; sayaç IP'nin hash'idir, kişisel veri saklanmaz.
  if (env.QUOTA) {
    try {
      const ip = req.headers.get("cf-connecting-ip") || "unknown";
      const day = new Date().toISOString().slice(0, 10);
      const key = "anon:" + (await sha256hex(ip + "|" + day)).slice(0, 32);
      const used = parseInt((await env.QUOTA.get(key)) || "0", 10) || 0;
      if (used >= FREE_DAILY) return { allowed: false, plan: "free" };
      await env.QUOTA.put(key, String(used + 1), { expirationTtl: 172800 });
      return { allowed: true, plan: "free" };
    } catch (e) {
      return { allowed: true, plan: "free" };
    }
  }
  return { allowed: true, plan: "free" };
}

function cleanReply(text) {
  return String(text || "")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\*\*/g, "")
    .replace(/\s*\n[\*\-•]\s*/g, ", ")
    .replace(/\n+/g, " ")
    .replace(/\s+$/, "")
    .trim();
}

async function chatWithFallback(cfg, messages) {
  const apiKey = cfg.apiKey;
  const r = await fetch(cfg.url, {
    method: "POST",
    headers: { "authorization": "Bearer " + apiKey, "content-type": "application/json" },
    // 600: gpt-oss ve Gemini 3.x düşünme (reasoning) token'larını içeriden harcar;
    // 380'de cevap metni kalmadan biter ve content boş döner.
    body: JSON.stringify({ model: cfg.model, messages, max_tokens: 600, temperature: 0.6 }),
  });
  if (!r.ok) throw new Error(cfg.name + " " + r.status);
  const d = await r.json();
  return (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "";
};

export default {
  async fetch(req, env) {
    const o = req.headers.get("Origin") || "";
    const h = {
      "Access-Control-Allow-Origin": originAllowed(o) ? (o === "null" ? "*" : o) : ORIGINS[0],
      "Access-Control-Allow-Headers": "content-type, authorization",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    if (req.method !== "POST" || !originAllowed(o)) return new Response("forbidden", { status: 403, headers: h });
    const path = new URL(req.url).pathname;
    const isStt = path === "/stt" || path === "/stt/";
    const isTts = path === "/tts" || path === "/tts/";
    // Kötü niyetli spam koruması: IP başına dakikada 15 istek. Normal sohbet bunun çok altındadır; yerel komutlar zaten Worker'a gelmez.
    if (env.RL) {
      const rlKey = req.headers.get("cf-connecting-ip") || "unknown";
      const rl = await env.RL.limit({ key: rlKey });
      if (!rl.success) return jsonResponse({ reply: "", error: "rate_limited" }, 429, h);
    }
    // Sunucu taraflı kota: doğrulanmış oturum (varsa) + atomik RPC; anonimde IP günlük tavanı.
    // STT de 1 kredi tüketir (Whisper nöron maliyeti sohbetten yüksektir).
    const authHeader = req.headers.get("Authorization") || "";
    const user = authHeader.startsWith("Bearer ") ? await verifyJwt(authHeader.slice(7).trim(), env) : null;
    const quota = await consumeQuota(env, req, user);
    if (!quota.allowed) return jsonResponse({ reply: "", error: "quota_exceeded", plan: quota.plan }, 429, h);
    const plan = quota.plan;
    // Ses → metin: ses kaydı burada işlenir, saklanmaz; yalnızca metin döner.
    if (isStt) return transcribeRequest(req, env, h);
    // Metin → doğal insan sesi (neural TTS): ses saklanmaz, doğrudan istemciye döner.
    if (isTts) return ttsRequest(req, env, h);
    let b;
    try {
      b = await req.json();
    } catch {
      return new Response("bad", { status: 400, headers: h });
    }
    const lang = b.lang === "tr" ? "tr" : "en";
    const targetLang = b.targetLang || (lang === "tr" ? "Turkish" : "English");
    const msgs = (Array.isArray(b.messages) ? b.messages : []).slice(-8).map((m) => ({ role: m.role === "assistant" ? "assistant" : (m.role === "system" ? "system" : "user"), content: String(m.content || "").slice(0, 600) }));
    if (!msgs.length) return new Response("bad", { status: 400, headers: h });
    let ctx = "";
    if (Array.isArray(b.devices) && b.devices.length) ctx = "\nThe user's paired devices (name, type, room): " + b.devices.slice(0, 25).map((d) => [d.name, d.type, d.room].filter(Boolean).join("/").slice(0, 60)).join("; ") + ".";
    const langDirective = targetLang === "Turkish"
      ? FACTS.tr
      : targetLang === "English"
        ? FACTS.en + "\nCRITICAL LANGUAGE INSTRUCTION: Reply strictly and fluently in English only."
        : FACTS.en + `\nCRITICAL LANGUAGE INSTRUCTION: The user's language is ${targetLang}. You MUST reply strictly and naturally in ${targetLang} ONLY. Do not use English or any other language even if device names or user input contain another language.`;
    const full = [{ role: "system", content: langDirective + "\n" + KNOW + ctx }, ...msgs];
    let reply = "", via = "";
    // 1) Workers AI (anahtarsız, hesabın içinde) — her zaman ilk sırada.
    try {
      const r = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { messages: full, max_tokens: 380, temperature: 0.6 });
      reply = (typeof r.response === "string" ? r.response : (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content) || "");
      if (reply) via = "cloudflare";
    } catch (e) { reply = ""; }
    // 2-4) Ücretsiz katmanlı yedekler: Groq → Gemini → OpenRouter (sırayla, ilk başarılı döner).
    for (const f of FALLBACKS) {
      if (reply) break;
      const apiKey = env[f.env + "_API_KEY"];
      if (!apiKey) continue;
      try {
        reply = await chatWithFallback({ name: f.env, url: f.url, apiKey, model: env[f.env + "_MODEL"] || f.model }, full);
        if (reply) via = f.env.toLowerCase();
      } catch (e) { reply = ""; }
    }
    if (!reply) return jsonResponse({ reply: "", ...(plan ? { plan } : {}) }, 503, h);
    return jsonResponse({ reply: cleanReply(reply), via, ...(plan ? { plan } : {}) }, 200, h);
  },
};
