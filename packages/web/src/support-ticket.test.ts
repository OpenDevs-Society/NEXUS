import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildNotificationMail,
  buildResendRequest,
  buildTicketRow,
  createRateLimiter,
  DEFAULT_FROM,
  escapeHtml,
  isValidEmail,
  MAX_PER_WINDOW,
  parseInput,
  RESEND_URL,
  SUPPORT_TO,
  validate,
} from "../../../supabase/functions/support-ticket/logic";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const FN = readFileSync(
  join(REPO_ROOT, "supabase", "functions", "support-ticket", "index.ts"),
  "utf8",
);

const valid = {
  name: "Ayşe",
  email: "Ayse@Example.COM",
  category: "Technical Support",
  message: "Cihaz bulunamıyor",
};

describe("support-ticket — girdi ayrıştırma", () => {
  it("dört alan alınır, e-posta küçük harfe çevrilir, ekstra alanlar yok sayılır", () => {
    const t = parseInput({ ...valid, to: "victim@x.com", role: "admin" });
    expect(t).toEqual({
      name: "Ayşe",
      email: "ayse@example.com",
      category: "Technical Support",
      message: "Cihaz bulunamıyor",
    });
    expect(Object.keys(t).sort()).toEqual(["category", "email", "message", "name"]);
  });

  it("alan uzunlukları sınırlanır; kategori boşsa General olur", () => {
    const t = parseInput({
      name: "n".repeat(5000),
      email: "a@b.co",
      category: "",
      message: "m".repeat(9000),
    });
    expect(t.name.length).toBeLessThanOrEqual(120);
    expect(t.message.length).toBeLessThanOrEqual(4000);
    expect(t.category).toBe("General");
  });

  it("null/undefined gövde çökmez", () => {
    expect(() => parseInput(null)).not.toThrow();
    expect(() => parseInput(undefined)).not.toThrow();
  });
});

describe("support-ticket — doğrulama", () => {
  it("geçerli e-posta biçimleri kabul, bozuklar reddedilir", () => {
    expect(isValidEmail("a@b.co")).toBe(true);
    expect(isValidEmail("user+tag@example.com")).toBe(true);
    expect(isValidEmail("bok")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a b@c.com")).toBe(false);
    expect(isValidEmail("@c.com")).toBe(false);
  });

  it("isim, e-posta ve mesaj zorunlu; kategori opsiyonel", () => {
    expect(validate(parseInput(valid))).toBeNull();
    expect(validate(parseInput({ ...valid, name: "" }))).toBe("name");
    expect(validate(parseInput({ ...valid, email: "bozuk" }))).toBe("email");
    expect(validate(parseInput({ ...valid, message: "  " }))).toBe("message");
    expect(validate(parseInput({ ...valid, category: "" }))).toBeNull();
  });
});

describe("support-ticket — veritabanı satırı", () => {
  it("status new ile başlar, alanlar kırpılmış gelir", () => {
    const row = buildTicketRow(parseInput(valid));
    expect(row.status).toBe("new");
    expect(row.email).toBe("ayse@example.com");
    expect(row.category).toBe("Technical Support");
  });
});

describe("support-ticket — bildirim e-postası", () => {
  it("konu '[NEXUS Destek] kategori — isim' biçiminde ve tek satır", () => {
    const m = buildNotificationMail(parseInput(valid));
    expect(m.subject).toBe("[NEXUS Destek] Technical Support — Ayşe");
    const evil = buildNotificationMail(parseInput({ ...valid, name: "A\r\nBcc: victim@x.com" }));
    expect(evil.subject).not.toMatch(/[\r\n]/);
  });

  it("HTML enjeksiyonu etkisizleşir (isim ve mesaj)", () => {
    const m = buildNotificationMail(
      parseInput({
        ...valid,
        name: "<script>alert(1)</script>",
        message: '<img src=x onerror="alert(2)">',
      }),
    );
    expect(m.html).not.toContain("<script>");
    // Payload spesifik kontrol — sablin kendi meşru logo <img>'si var, payload'i arıyoruz.
    expect(m.html).not.toContain("<img src=x");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.html).toContain("&lt;img src=x onerror=&quot;alert(2)&quot;&gt;");
    expect(m.html).toContain("icon-192.png"); // meşru marka logosu yerinde
  });

  it("düz metin gövde tüm alanları taşır", () => {
    const m = buildNotificationMail(parseInput(valid));
    expect(m.text).toContain("Ayşe");
    expect(m.text).toContain("ayse@example.com");
    expect(m.text).toContain("Cihaz bulunamıyor");
  });

  it("marka şablonu: NEXUS wordmark ve gradient accent var", () => {
    const m = buildNotificationMail(parseInput(valid));
    expect(m.html).toContain("NEXUS");
    expect(m.html).toContain("#4C7DFF");
  });
});

describe("support-ticket — Resend isteği", () => {
  const msg = { subject: "s", text: "t", html: "<p>h</p>" };

  it("alıcı HER ZAMAN destek adresidir; gövdeden alıcı alınmaz", () => {
    const req = buildResendRequest("re_dummy", undefined, msg, "ayse@example.com");
    const sent = JSON.parse(req.init.body);
    expect(sent.to).toEqual([SUPPORT_TO]);
    expect(req.url).toBe(RESEND_URL);
    expect(req.init.headers.Authorization).toBe("Bearer re_dummy");
    expect(req.init.body).not.toContain("re_dummy");
  });

  it("FROM verilmezse varsayılan kullanılır", () => {
    expect(JSON.parse(buildResendRequest("k", undefined, msg).init.body).from).toBe(DEFAULT_FROM);
  });

  it("reply_to yalnızca geçerli e-posta ise eklenir (yanıtla doğrudan kullanıcıya gider)", () => {
    const ok = JSON.parse(buildResendRequest("k", undefined, msg, "ayse@example.com").init.body);
    expect(ok.reply_to).toBe("ayse@example.com");
    const bad = JSON.parse(buildResendRequest("k", undefined, msg, "bozuk-adres").init.body);
    expect(bad.reply_to).toBeUndefined();
    const none = JSON.parse(buildResendRequest("k", undefined, msg).init.body);
    expect(none.reply_to).toBeUndefined();
  });
});

describe("support-ticket — hız sınırı", () => {
  it("IP başına pencerede en fazla MAX_PER_WINDOW kayıt", () => {
    const allowed = createRateLimiter();
    const t = 1_000_000;
    for (let i = 0; i < MAX_PER_WINDOW; i++) expect(allowed("1.2.3.4", t + i)).toBe(true);
    expect(allowed("1.2.3.4", t + 100)).toBe(false);
    expect(allowed("5.6.7.8", t + 100)).toBe(true); // başka IP etkilenmez
  });

  it("pencere geçince kota yenilenir", () => {
    const allowed = createRateLimiter();
    for (let i = 0; i < MAX_PER_WINDOW; i++) allowed("1.2.3.4", 0);
    expect(allowed("1.2.3.4", 10 * 60 * 1000 + 1)).toBe(true);
  });
});

describe("support-ticket — index.ts dürüstlük kontrolleri", () => {
  it("önce veritabanına yazar, e-posta best effort (hata talebi kaybetmez)", () => {
    const dbAt = FN.indexOf('.from("nexus_support_tickets")');
    const mailAt = FN.indexOf("fetch(mail.url");
    expect(dbAt).toBeGreaterThan(-1);
    expect(mailAt).toBeGreaterThan(dbAt);
    expect(FN).toContain("mailSent");
  });

  it("RESEND_API_KEY yoksa e-posta atlamaz ama talep yine kaydedilir; kodda anahtar gömülü değildir", () => {
    expect(FN).toContain('Deno.env.get("RESEND_API_KEY")');
    expect(FN).not.toMatch(/re_[A-Za-z0-9]{8,}/);
  });

  it("rate limit ve metot kontrolü var", () => {
    expect(FN).toContain("429");
    expect(FN).toContain("405");
  });
});

describe("support-ticket — escapeHtml", () => {
  it("beş özel karakteri kaçırır", () => {
    expect(escapeHtml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&#39;");
  });
});
