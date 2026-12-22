# Supabase'de Yapılacaklar (elle, ~5 dakika)

_Son güncelleme: 2026-12-22._

## Yapıldı (tekrar çalıştırmayın)

- `20261215_commercial_pack.sql` ve `20261220_household_transfer_creator.sql` canlıya uygulandı.
  Gece bakım işi `nexus-nightly-maintenance` (her gün 04:00 UTC) etkin.
- `delete-account`, `whop-webhook`, `whop-checkout`, `client-error`, `daily-stats`, `push-send`
  fonksiyonları güncel kodla yayınlandı.
- `20261222_function_hardening.sql` canlıya uygulandı (arama yolu sabitlendi, gereksiz çağrı yetkileri
  kapatıldı). Sızdırılmış parola koruması ücretli plan istediği için açılmadı.

- `20261223_family_plan_allowed.sql` uygulandı: yetki tablosu artık `Aile` planını kabul ediyor.
- `whop-webhook` ve `whop-account` Family plan kimliklerini tanıyacak şekilde yayınlandı.
  Plan kimlikleri kodda yazılı olduğu için secret eklemek gerekmiyor.

## Family satışını açmak için kalan (sırayı bozmayın)

1. Family düzeltmelerini içeren uygulama sürümünü (1.0.68) yayınlayın. Eski sürümlerde abonelik
   ekranı Family sahibini tanımaz ve uygulamadan iptal edilemez.
2. `whop-checkout` fonksiyonunu yayınlayın (satışı açan adım budur).
3. Whop paneli → Ürünler → **NEXUS Family** → "Mağaza sayfanda görünür" anahtarını açın.
4. Family'yi bir kez kendi hesabınızla satın alın (7 gün deneme); yetkinin uygulamaya yansıdığını kontrol edin.
