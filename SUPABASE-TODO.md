# Supabase'de Yapılacaklar (tek seferlik, ~5 dakika)

_Son güncelleme: 2026-12-15. Bu adımlar kodda hazır olan her şeyi canlıya bağlar.
Sırayı bozmayın: önce 1 ve 2, en son 3._

## 1) Migration'ı çalıştır (1 yapıştırma)

1. [supabase.com/dashboard](https://supabase.com/dashboard) → projeniz (`flbctyolowzcizwwzbke`) → **SQL Editor** → New query.
2. Repodaki dosyayı açıp tamamını kopyalayın: `supabase/migrations/20261215_commercial_pack.sql`
3. **Run**a basın. Hata çıkarsa çıktıyı bana gönderin.

Bu dosya şunları kurar: `past_due_at` kolonu, gece bakım fonksiyonu (süresi dolan abonelikleri kapat + sayaç/hata saklama temizliği) ve günlük 04:00 UTC zamanlaması, Family ortak kredi havuzu RPC'leri (`nexus_ai_consume_family`, `nexus_family_status`).

## 2) Family secret'ını ekle

Project Settings → Edge Functions → Secrets → Add secret:

- Adı: `NEXUS_FAMILY_PLAN_IDS`
- Değeri: `plan_jA42UHlGUul9o:TRY,plan_uKQVApsbTWZaL:USD`

(Bu iki ID, Whop'ta oluşturulan Family **yıllık** planlarıdır. Aylık planlar Whop'ta hazır durur; ileride aylık satış istenirse değerin sonuna `,plan_Z4Pkewids5UFE:TRY,plan_jHQDMWIpedR1H:USD` eklenir — ancak o zaman uygulama arayüzü de aylık seçeneği sunmalıdır.)

## 3) Whop'ta Family ürününü görünür yap

1. Whop paneli → Ürünler → **NEXUS Family**.
2. Ürün ayarları → "Mağaza sayfanda görünür" anahtarını **açın** → Ürünü kaydet.

⚠️ Sıra önemli: Gizliyken yaparsanız satın alan ilk kullanıcı yetkisini alamaz (webhook planı tanıyamaz). Önce 1+2, sonra bu.

## 4) (İsteğe bağlı doğrulama)

- SQL Editor'da şunu çalıştırın: `select jobname, schedule, active from cron.job;` — `nexus-nightly-maintenance` satırının `active = true` olduğunu görün (projenin uyku duraklatmasını da bu engeller).
- Bir Family satın almasını kendi hesabınızla test edin (deneme süresi 7 gün, kart gerekebilir); yetkinin uygulamaya yansıdığını kontrol edin.

---

Bu adımlar tamamlanınca Supabase tarafında yapılacak başka iş kalmaz.
Kod tarafı (Worker kotası, webhook, uygulama) tamamı hazır ve canlıdadır.
