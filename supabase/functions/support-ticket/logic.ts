// NEXUS — support-ticket saf mantığı (Deno'ya özgü import YOK; Vitest'te doğrudan test edilir).
// index.ts yalnızca HTTP/Supabase/Resend yapıştırıcısıdır; kararlar burada.
// Destek formu: site ziyaretçisi → nexus_support_tickets tablosu + destek adresine e-posta.
// formsubmit.co bağımlılığı yoktur (aktivasyon/spam sorunu kökten kalkar).

export const MAX_PER_WINDOW = 5;
export const WINDOW_MS = 10 * 60 * 1000;
export const NAME_MAX = 120;
export const EMAIL_MAX = 200;
export const CATEGORY_MAX = 80;
export const MESSAGE_MAX = 4000;
export const RESEND_URL = "https://api.resend.com/emails";
export const DEFAULT_FROM = "NEXUS <onboarding@resend.dev>";
// Publik NEXUS destek adresi. Resend hesap e-postasi bu adrese cevrildi
// (18 Aralik 2026) — test modu artik bu adrese izin veriyor (direkt API testi: 200 OK).
// Domain dogrulanirsa FROM adresi de markalanir; SUPPORT_TO degismez.
export const SUPPORT_TO = "nexus.smarthome.app@gmail.com";

/** Basit bellek-içi hız sınırı: IP başına pencere içinde en çok MAX_PER_WINDOW kayıt. */
export function createRateLimiter(): (ip: string, now?: number) => boolean {
  const hits = new Map<string, number[]>();
  return (ip, now = Date.now()) => {
    const arr = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    if (arr.length >= MAX_PER_WINDOW) {
      hits.set(ip, arr);
      return false;
    }
    arr.push(now);
    hits.set(ip, arr);
    return true;
  };
}

export function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

/** Pratik e-posta doğrulaması: tek @, nokta içeren domain, boşluk yok. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= EMAIL_MAX;
}

export interface TicketInput {
  name: string;
  email: string;
  category: string;
  message: string;
}

/** Gövdeden yalnızca dört alan alınır; uzunluklar sınırlanır, ekstra alanlar yok sayılır. */
export function parseInput(body: any): TicketInput {
  const s = (v: any, max: number) => String(v ?? "").trim().slice(0, max);
  return {
    name: s(body?.name, NAME_MAX),
    email: s(body?.email, EMAIL_MAX).toLowerCase(),
    category: s(body?.category, CATEGORY_MAX) || "General",
    message: s(body?.message, MESSAGE_MAX),
  };
}

/** Zorunlu alanlar ve e-posta biçimi sağlanmıyorsa hata dizesi, sağlanıyorsa null. */
export function validate(t: TicketInput): string | null {
  if (!t.name) return "name";
  if (!isValidEmail(t.email)) return "email";
  if (!t.message) return "message";
  return null;
}

/** Veritabanı satırı. Kişi verisi yalnızca kullanıcının kendi girdiği kadardır. */
export function buildTicketRow(t: TicketInput) {
  return {
    name: t.name,
    email: t.email,
    category: t.category,
    message: t.message,
    status: "new",
  };
}

/** Destek adresine giden bildirim e-postası (marka tutarlı şablon, notify-email ile aynı dil). */
export function buildNotificationMail(t: TicketInput) {
  // Konu satırı tek satırdır: CR/LF boşluğa çevrilir (başlık enjeksiyonu savunması).
  const safeCat = t.category.replace(/[\r\n\u2028\u2029]+/g, " ");
  const safeName = t.name.replace(/[\r\n\u2028\u2029]+/g, " ");
  const subject = "[NEXUS Destek] " + safeCat + " — " + safeName;
  const text = ["İsim: " + t.name, "E-posta: " + t.email, "Kategori: " + t.category, "", t.message].join("\n");
  const row = (label: string, value: string) =>
    '<tr><td style="padding:6px 12px 6px 0;font-size:12px;color:#64748b;vertical-align:top;white-space:nowrap">' +
    label +
    '</td><td style="padding:6px 0;font-size:14px;color:#0f172a">' +
    escapeHtml(value) +
    "</td></tr>";
  const html =
    '<div style="margin:0;padding:0;background:#f4f6fb">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 12px">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e6e8f0;border-radius:16px;overflow:hidden">' +
    '<tr><td style="height:4px;background:linear-gradient(90deg,#8b7bff,#4C7DFF,#22d3ee);font-size:0;line-height:0">&nbsp;</td></tr>' +
    '<tr><td style="padding:28px 32px 8px;font-family:Inter,Arial,sans-serif">' +
    '<table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="padding-right:12px;vertical-align:middle"><img src="https://nexus-smarthome.pages.dev/icons/icon-192.png" width="48" height="48" alt="NEXUS" style="display:block;border:0;border-radius:12px" /></td>' +
    '<td style="vertical-align:middle"><p style="margin:0;font-size:22px;font-weight:800;letter-spacing:.02em;color:#4C7DFF">NEXUS</p>' +
    '<p style="margin:2px 0 0;font-size:11px;color:#64748b">Akıllı ev, senin ağında</p></td>' +
    "</tr></table>" +
    '<p style="margin:0 0 20px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#64748b">Destek Talebi · ' +
    escapeHtml(t.category) +
    "</p>" +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px">' +
    row("İsim", t.name) +
    row("E-posta", t.email) +
    "</table>" +
    '<p style="margin:0 0 6px;font-size:12px;color:#64748b">Mesaj</p>' +
    '<p style="margin:0;font-size:14px;line-height:1.6;color:#334155;white-space:pre-wrap">' +
    escapeHtml(t.message) +
    "</p>" +
    "</td></tr>" +
    '<tr><td style="padding:16px 32px 24px;font-family:Inter,Arial,sans-serif;border-top:1px solid #eef0f6">' +
    '<p style="margin:0;font-size:12px;line-height:1.6;color:#64748b">Bu talep nexus_support_tickets tablosuna da kaydedildi. Yanıtlarken kullanıcının e-posta adresine doğrudan yanıt atabilirsin.</p>' +
    "</td></tr>" +
    "</table>" +
    "</td></tr>" +
    "</table>" +
    "</div>";
  return { subject, text, html };
}

/** Resend isteği: tek alıcı (destek adresi), anahtar yalnızca Authorization başlığında.
 *  replyTo verilirse destek adresine gelen mailde "yanıtla" doğrudan kullanıcıya gider. */
export function buildResendRequest(
  apiKey: string,
  from: string | undefined,
  msg: { subject: string; text: string; html: string },
  replyTo?: string,
) {
  const payload: Record<string, unknown> = {
    from: from || DEFAULT_FROM,
    to: [SUPPORT_TO],
    subject: msg.subject,
    text: msg.text,
    html: msg.html,
  };
  if (replyTo && isValidEmail(replyTo)) payload.reply_to = replyTo;
  return {
    url: RESEND_URL,
    init: {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  };
}
