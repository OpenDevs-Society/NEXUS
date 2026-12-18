// NEXUS — notify-email saf mantığı (Deno'ya özgü import YOK; Vitest'te doğrudan test edilir).
// index.ts yalnızca HTTP/Supabase/Resend yapıştırıcısıdır; kararlar burada.

export const MAX_PER_HOUR = 6;
export const HOUR_MS = 3600_000;
export const TITLE_MAX = 120;
export const DETAIL_MAX = 800;
export const PROVIDER_ERROR_MAX = 160;
export const RESEND_URL = "https://api.resend.com/emails";
export const DEFAULT_FROM = "NEXUS <onboarding@resend.dev>";

/** Alıcı HER ZAMAN çağıran oturumun kendi e-postasıdır; gövdedeki adres alanları yok sayılır. */
export function recipientOf(user: { email?: unknown } | null | undefined): string | null {
  if (!user?.email) return null;
  return String(user.email).toLowerCase();
}

/** Saatlik yumuşak tavan. `stamps` değiştirilir; kabul edilirse true. */
export function withinLimit(
  stamps: Map<string, number[]>,
  userId: string,
  now: number,
  max = MAX_PER_HOUR,
): boolean {
  const list = (stamps.get(userId) || []).filter((t) => now - t < HOUR_MS);
  if (list.length >= max) return false;
  list.push(now);
  stamps.set(userId, list);
  return true;
}

/** Gövdeden yalnızca başlık / ayrıntı / dil alınır (uzunluk sınırlı). */
export function parseInput(body: any): { title: string; detail: string; lang: "en" | "tr" } {
  const title = String(body.title || "Uyarı").slice(0, TITLE_MAX);
  const detail = String(body.detail || "").slice(0, DETAIL_MAX);
  const lang = body.lang === "en" ? "en" : "tr";
  return { title, detail, lang };
}

export function escapeHtml(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  );
}

export function buildMessage(title: string, detail: string, lang: "en" | "tr") {
  const label = lang === "en" ? "Alert" : "Uyarı";
  const footer =
    lang === "en"
      ? "This is an automatic notification from NEXUS. Device commands always stay on your local network."
      : "Bu, NEXUS'tan gönderilen otomatik bir bildirimdir. Cihaz komutları her zaman yerel ağınızda kalır.";
  const siteLabel = lang === "en" ? "Open nexus-smarthome.pages.dev" : "nexus-smarthome.pages.dev'i aç";
  // Konu satırı tek satırdır: CR/LF (ve U+2028/2029) boşluğa çevrilir (başlık enjeksiyonu savunması).
  const subject = "NEXUS · " + title.replace(/[\r\n\u2028\u2029]+/g, " ");
  const text = [title, detail].filter(Boolean).join("\n") || label;
  // Marka tutarlı şablon: tablo düzeni + satır içi CSS (e-posta istemcisi uyumluluğu),
  // marka rengi #4C7DFF, üstte NEXUS söz markası, altta açıklama + site bağlantısı.
  // Not: SVG logo bilinçli kullanılmaz — Gmail/Outlook SVG'yi engeller.
  const html =
    '<div style="margin:0;padding:0;background:#f4f6fb">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb;padding:24px 12px">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e6e8f0;border-radius:16px;overflow:hidden">' +
    '<tr><td style="height:4px;background:linear-gradient(90deg,#8b7bff,#4C7DFF,#22d3ee);font-size:0;line-height:0">&nbsp;</td></tr>' +
    '<tr><td style="padding:28px 32px 8px;font-family:Inter,Arial,sans-serif">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 16px"><tr>' +
    '<td style="padding-right:12px;vertical-align:middle"><img src="https://nexus-smarthome.pages.dev/icons/icon-192.png" width="48" height="48" alt="NEXUS" style="display:block;border:0;border-radius:12px" /></td>' +
    '<td style="vertical-align:middle"><p style="margin:0;font-size:22px;font-weight:800;letter-spacing:.02em;color:#4C7DFF">NEXUS</p></td>' +
    "</tr></table>" +
    '<p style="margin:0 0 20px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#64748b">' +
    label +
    "</p>" +
    '<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#0f172a">' +
    escapeHtml(title) +
    "</h1>" +
    (detail
      ? '<p class="nx-detail" style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#334155">' +
        escapeHtml(detail) +
        "</p>"
      : "") +
    "</td></tr>" +
    '<tr><td style="padding:16px 32px 24px;font-family:Inter,Arial,sans-serif;border-top:1px solid #eef0f6">' +
    '<p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#64748b">' +
    footer +
    "</p>" +
    '<p style="margin:0;font-size:12px"><a href="https://nexus-smarthome.pages.dev" style="color:#4C7DFF;text-decoration:none;font-weight:600">' +
    siteLabel +
    "</a></p>" +
    "</td></tr>" +
    "</table>" +
    "</td></tr>" +
    "</table>" +
    "</div>";
  return { subject, text, html };
}

/** Resend isteği: tek alıcı, anahtar yalnızca Authorization başlığında. */
export function buildResendRequest(
  apiKey: string,
  from: string | undefined,
  to: string,
  msg: { subject: string; text: string; html: string },
) {
  return {
    url: RESEND_URL,
    init: {
      method: "POST",
      headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from || DEFAULT_FROM,
        to: [to],
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      }),
    },
  };
}

/** Sağlayıcı hata gövdesi istemciye kısaltılarak dürüstçe iletilir. */
export function providerError(bodyText: string): string {
  return bodyText.slice(0, PROVIDER_ERROR_MAX);
}
