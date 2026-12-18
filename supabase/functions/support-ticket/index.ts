// NEXUS — Destek Talebi Edge Function
// -------------------------------------
// Site iletişim formunun yeni ucu (formsubmit.co'nun yerini alır — aktivasyon
// gerekmez). Ziyaretçi mesajı önce nexus_support_tickets tablosuna KAYDEDİLİR,
// sonra destek adresine Resend ile bildirim atılır. E-posta gönderimi başarısız
// olsa bile talep veritabanında durur (kayıp olmaz); yanıt ok:true + mailSent:false.
//
// Dağıtım (MANUEL):
//   1) Migration: supabase/migrations/20261218_support_tickets.sql SQL Editor'da çalıştır
//   2) supabase functions deploy support-ticket
//   3) E-posta bildirimi için RESEND_API_KEY secret'ı gerekir (notify-email ile aynı anahtar);
//      yoksa talep yine kaydedilir, yalnızca e-posta atılmaz.

import {
  buildNotificationMail,
  buildResendRequest,
  buildTicketRow,
  createRateLimiter,
  parseInput,
  validate,
} from "./logic.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
};

const allowed = createRateLimiter();

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return new Response("method", { status: 405, headers: CORS });

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "local";
  if (!allowed(ip)) return new Response("rate", { status: 429, headers: CORS });

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response("bad json", { status: 400, headers: CORS });
  }

  const ticket = parseInput(body);
  const invalid = validate(ticket);
  if (invalid) return new Response(invalid, { status: 400, headers: CORS });

  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // 1) Önce veritabanı: talep asla kaybolmasın.
  const { data: row, error } = await db
    .from("nexus_support_tickets")
    .insert(buildTicketRow(ticket))
    .select("id")
    .single();
  if (error) return new Response("db", { status: 500, headers: CORS });

  // 2) Sonra e-posta bildirimi (best effort — hata talebi etkilemez).
  // Anahtar: once function secret, yoksa Vault RPC (projedeki whop key pattern'i).
  let mailSent = false;
  let apiKey = Deno.env.get("RESEND_API_KEY") || "";
  if (!apiKey) {
    try {
      const { data } = await db.rpc("nexus_resend_api_key");
      apiKey = typeof data === "string" ? data : "";
    } catch {
      /* vault erisilemezse mail atlanir — talep yine kaydedildi */
    }
  }
  if (apiKey) {
    try {
      const mail = buildResendRequest(
        apiKey,
        Deno.env.get("RESEND_FROM") || undefined,
        buildNotificationMail(ticket),
        ticket.email,
      );
      const res = await fetch(mail.url, mail.init);
      mailSent = res.ok;
    } catch {
      mailSent = false;
    }
  }

  return new Response(JSON.stringify({ ok: true, id: row?.id, mailSent }), {
    headers: { ...CORS, "Content-Type": "application/json" },
  });
});
