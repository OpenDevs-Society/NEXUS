# Supabase ve Family yayın kontrolleri

## 1.0.84 için doğrulama durumu

- Kamera ve kilit izinleri için `20261231_household_fine_perms.sql` depoda.
  Geçişi `pnpm verify:family-db` ile geçici PostgreSQL üzerinde sınayın.
  Canlı veritabanına uygulandığı henüz doğrulanmadı. Canlıda
  `household_device_access_defaults` tetikleyicisini ve
  `set_household_member_access` işlevinin iki izni ayrı ayrı koruduğunu kontrol edin.
- V2 ad alanı geçişi bu sürümün parçası değil. [Geçiş planı](docs/OWNER-SCHEMA-CUTOVER.md)
  etkinleştirme koşullarını açıklıyor.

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

- `whop-checkout` Family planlarıyla yayınlandı: uygulama içinden satış açık.

## Family satış doğrulaması

1. Whop mağazasında **NEXUS Family** görünürlüğünü kontrol edin.
2. Satın alma sonrasında yetkinin uygulamaya yansıması gerçek ödemeyle doğrulanmadı.
