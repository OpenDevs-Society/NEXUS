// Tek seferlik: kullanıcının istediği test maillerini mevcut canlı şablonlarla gönderir.
// cloud-config.js'teki anon anahtarı yalnızca burada kullanılır, asla yazdırılmaz.
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

// Alıcı adresi depoda tutulmaz (depo açık): MAIL_TEST_TO ortam değişkeniyle verilir.
const [name, domain] = (process.env.MAIL_TEST_TO || "").split("@");
if (!name || !domain) { console.log("MAIL_TEST_TO tanımlı değil"); process.exit(1); }

const src = readFileSync("cloud-config.js", "utf8");
const url = (src.match(/url\s*[:=]\s*['"]([^'"]+)['"]/i) || [])[1];
const key = (src.match(/anonKey\s*[:=]\s*['"]([^'"]+)['"]/i) || [])[1];
if (!url || !key) { console.log("cloud-config okunamadı"); process.exit(1); }

const base = url.replace(/\/+$/, "");
const headers = { apikey: key, "Content-Type": "application/json" };

async function post(path, body) {
  const r = await fetch(base + path, { method: "POST", headers, body: JSON.stringify(body) });
  let text = "";
  try { text = await r.text(); } catch {}
  // Yanıt gövdesinde anahtar benzeri bir şey yoktur; sadece hata kodu ve mesaj özeti yazdırılır.
  const err = text ? text.slice(0, 120) : "";
  console.log(path, "->", r.status, err);
}

// 1) Parola sıfırlama maili: hesap varsa "Reset Password" şablonu gider.
await post("/auth/v1/recover", { email: `${name}@${domain}` });

// 2) Kayıt onay maili: yeni +mailtest adresine "Confirm signup" şablonu gider
//    (Gmail + takma adları ana gelen kutusuna düşürür). Adres zaten kayıtlıysa mail gitmez.
await post("/auth/v1/signup", {
  email: `${name}+mailtest@${domain}`,
  password: `${randomBytes(18).toString("base64url")}aA9!`,
});
