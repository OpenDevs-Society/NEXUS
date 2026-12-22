# Supabase'de Yapılacaklar (elle, ~5 dakika)

_Son güncelleme: 2026-12-22._

## Yapıldı (tekrar çalıştırmayın)

- `20261215_commercial_pack.sql` ve `20261220_household_transfer_creator.sql` canlıya uygulandı.
  Gece bakım işi `nexus-nightly-maintenance` (her gün 04:00 UTC) etkin.
- `delete-account`, `whop-webhook`, `whop-checkout`, `client-error`, `daily-stats`, `push-send`
  fonksiyonları güncel kodla yayınlandı.
- `20261222_function_hardening.sql` canlıya uygulandı (arama yolu sabitlendi, gereksiz çağrı yetkileri
  kapatıldı). Sızdırılmış parola koruması ücretli plan istediği için açılmadı.

## Sizde kalan (sırayı bozmayın)

### 1) Family secret'ını ekle

[supabase.com/dashboard](https://supabase.com/dashboard) → projeniz (`flbctyolowzcizwwzbke`) →
Project Settings → Edge Functions → Secrets → Add secret:

- Adı: `NEXUS_FAMILY_PLAN_IDS`
- Değeri: `plan_jA42UHlGUul9o:TRY,plan_uKQVApsbTWZaL:USD`

(Bu iki ID, Whop'ta oluşturulan Family **yıllık** planlarıdır. Aylık planlar Whop'ta hazır durur; ileride aylık satış istenirse değerin sonuna `,plan_Z4Pkewids5UFE:TRY,plan_jHQDMWIpedR1H:USD` eklenir — ancak o zaman uygulama arayüzü de aylık seçeneği sunmalıdır.)

### 2) Whop'ta Family ürününü görünür yap

1. Whop paneli → Ürünler → **NEXUS Family**.
2. Ürün ayarları → "Mağaza sayfanda görünür" anahtarını **açın** → Ürünü kaydet.

⚠️ Sıra önemli: Secret eklenmeden görünür yaparsanız satın alan ilk kullanıcı yetkisini alamaz (webhook planı tanıyamaz). Önce 1, sonra 2.

### 3) Satın almayı bir kez deneyin

Family'yi kendi hesabınızla satın alın (deneme süresi 7 gün, kart gerekebilir); yetkinin uygulamaya yansıdığını kontrol edin.
