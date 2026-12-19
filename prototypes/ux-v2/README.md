# NEXUS UX/UI v2 prototypes — ÜRETİM DEĞİL

> **Bu klasör bir prototype arşividir.** Buradaki kod `src/app` ve `www` production mirror'larına dahil değildir, uygulama sayfalarında yüklenmez ve yayınlanmış bir özellik olarak kabul edilmemelidir.

## Neden arşivlendi?

Arşivleme sırasında yapılan kod incelemesinde:

- 17 JavaScript modülü ve 4 CSS dosyasının production HTML/JS dosyalarında script/stylesheet referansı bulunmuyordu.
- `js/toast-manager.js` bare `lit` import'u kullanıyordu; projede `lit` runtime bağımlılığı veya sayfa import map'i yoktu.
- Production `src/app/theme.js` zaten `window.nexusToast` değerini bir fonksiyon olarak tanımlıyordu. Prototype `toast-manager.js` ise aynı global adı `.success()`, `.error()` vb. metotları olan bir nesneye dönüştürüyordu. İkisini birlikte yüklemek API çakışması yaratırdı.
- Arşivdeki raporlarda geçen “tamamlandı”, “WCAG AA”, “90+ performans” ve platform desteği ifadeleri bu çalışma tarafından doğrulanmış üretim sonuçları değildir. Bu ifadeler yalnızca tarihi prototype notları olarak okunmalıdır.

Production toast bildirimi `src/app/theme.js` içinde kalır; bu arşivdeki toast prototype'ı onun yerine geçmez.

## İçerik

- `js/`: 17 ayrı prototype JavaScript modülü. `src/app/toast-manager.js` ile `www/toast-manager.js` bayt özdeş olduğu için tek arşiv kopyasında birleştirildi.
- `css/`: 4 prototype stil dosyası.
- `docs/`: Tarihi UX analiz/implementasyon raporları ile WIP README ve CHANGELOG anlık görüntüleri. Buradaki “yayınlandı/tamamlandı” iddiaları güncel production durumunu temsil etmez.

## Üretime almak için gerekenler

Bu dosyalardan herhangi biri gerçek bir özelliğe dönüştürülecekse en az şu işler ayrıca yapılmalı ve kanıtlanmalı:

1. Production davranışını bozmayan bir API tasarımı; mevcut `nexusToast` çağrılarıyla uyumluluk.
2. `src/app` tek kaynak kuralı, `scripts/sync-www.mjs` allowlist kaydı ve tüm platform mirror'ları.
3. Projenin ES5/runtime hedefleriyle uyumluluk; gerekiyorsa bağımlılık ve import stratejisi.
4. Türkçe/İngilizce i18n kapsamı, offline service-worker SHELL kaydı ve erişimilebilirlik kontrolleri.
5. İlgili sayfalarda gerçek entegrasyon testleri, tam test suite'i ve gerektiğinde gerçek cihaz/kullanıcı doğrulaması.

Bu şartlar tamamlanmadan README, CHANGELOG veya release notes içinde arşivdeki bir prototype yayınlanmış özellik olarak sunulmamalıdır.
