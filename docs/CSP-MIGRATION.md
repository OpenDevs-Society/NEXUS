# CSP Migration (`unsafe-inline` Borcu)

Durum: 2026-12-26. Tüm uygulama ekranlarında `script-src 'unsafe-inline'` kaldırıldı.
66 `nexus-*.html` kaynak sayfasında statik `style=` özniteliği kalmadı. `style-src
'unsafe-inline'` hâlâ gereklidir; sayfalardaki `<style>` blokları ve JavaScript'in
`element.style` ile uyguladığı dinamik stiller henüz harici CSS kurallarına veya durum
sınıflarına taşınmadı. Bu iki kaynak türü taşınmadan stil politikasını sıkılaştırmayın.

Statik öznitelik taşıması 2026-12-26'da tam doğrulandı: 2.907/2.907 test, tip kontrolü,
`measure-layout --check` (48/16 başlık standardı), masaüstü paket denetimi, i18n %100 ve
1.072 ölçümlük tam UI taraması. Tarama, taşıma sırasında oluşan iki tutarlılık sapmasını
yakaladı; ikisi de düzeltildi: `nexus-device-updates.html` başlığı gizli 15 px yerine
standart 16 px alt dolguya (`pb-4`) çekildi; `nexus-profile.html` içindeki `.content-area`
kuralının `padding-bottom: 20px` bildirimi kaldırıldı (satır içi stil varken eziliyordu,
sınıfa geçince ana alt dolguyu 128 px'ten 20 px'e düşürüyor ve alt menü HomeKit
bağlantısını örtüyordu). Düzeltme sonrası profile hedefli taraması 16 ölçümde sıfır
bulgu verdi; ayrıntılar [docs/QA.md](QA.md).

## Tamamlanan sayfalar (sıkı script-src)

- `nexus-profile.html` — misafir karşılama, ad, avatar ve HomeKit işlemleri `profile-page.js` üzerinden yükleniyor. `pnpm verify:layout` profil adını ve tarayıcıdaki CSP hatalarını denetler.

- `nexus-login.html` — inline betikler `login-page.js`'e taşındı, `onclick` → dinleyici (pilot, Playwright ile sıfır ihlal doğrulandı).
- `nexus-settings.html` — inline betikler `settings-page.js`'e taşındı, 9 `onclick` → dinleyici; uzaktan erişim bölümü `nexus-settings-remote.html` alt sayfasına ayrıldı (sıkı CSP ile doğrulandı).
- `nexus-leave-home-summary.html` — geri düğmesi ve simge başlatma `nexus-leave-home-summary-page.js` dosyasına taşındı; cihaz satırlarında dinamik `onerror` da normal olay dinleyicisine dönüştürüldü. `node scripts/ui-audit.mjs --only=nexus-leave-home-summary --profiles=phone --no-shots` ile yeni, cihazlı, karanlık ve çevrimdışı durumlarda CSP/console/page hatası sıfır doğrulandı.
- `nexus-away-home.html`, `nexus-good-morning.html`, `nexus-leave-home.html`, `nexus-night-security.html`, `nexus-sleep-mode.html` ve `nexus-cleaning-start.html` — geri düğmeleri `smart-scene-page.js` dinleyicisine bağlandı, simge başlatma `scene-page-icons.js` içine taşındı ve senaryo kartlarındaki görsel fallback dinleyiciye dönüştürüldü. Gerekli betikler service worker kabuğunda çevrimdışı ilk açılış için önbelleğe alınıyor.
- `nexus-home-health.html`, `nexus-privacy-mode.html`, `nexus-room-comfort.html` ve `nexus-sleep-prep.html` — geri ve simge işlemleri dış betiğe taşındı; cihaz ve ürün görseli fallback'leri olay dinleyicisi kullanıyor.
- `nexus-welcome-home.html` — geri ve simge işlemleri ortak sahne betiklerine taşındı.
- `nexus-board.html` — pano etkileşimleri ve geri davranışı `nexus-board-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-logs.html` — olay günlüğü çizimi ve geri davranışı `nexus-logs-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-services.html` — hizmet durumları ve geri davranışı `nexus-services-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-smart-app-detail.html` — uygulama ayrıntısı ve geri davranışı `nexus-smart-app-detail-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-orders.html` — sipariş çizimi ve geri davranışı `nexus-orders-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-family-chat.html` — özet kapatma, boş durum eylemleri ve avatar fallback'i satır içi özniteliklerden olay dinleyicilerine taşındı.
- `nexus-home-schedule.html` — otomasyon programı ve geri davranışı `nexus-home-schedule-page.js` dosyasına taşındı; script çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-movie-mode.html` — sayfa renk yapılandırması ve simge kurulumu dış betiklere taşındı; sahne geri düğmesi mevcut dinleyiciyle çalışıyor.
- `nexus-air-quality.html` — ölçüm ve temizleyici durumu ile geri davranışı dış betiklere taşındı.
- `nexus-carplay.html` — özellik kapısı, geri davranışı ve simge kurulumu `nexus-carplay-page.js` dosyasına taşındı.
- `nexus-ai-protect.html` — cihaz güvenlik taraması ve geri davranışı dış betiğe taşındı.
- `nexus-guest-mode.html` — sayfa teması dış betiğe taşındı; geri/simge davranışları ortak dinleyicilerde.
- `nexus-home-network.html` — yerel ağ taraması, “Tümünü Kontrol Et” ve geri davranışı dış betiğe taşındı.
- `nexus-cards.html` — kart seçici düğmeleri ve dinamik satır seçimi olay dinleyicilerine taşındı; çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-forgot-password.html` — sıfırlama, şifre kaydetme ve geri davranışı dış betik dinleyicilerine taşındı; betik çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-energy-devices.html` — cihaz seçimi, sıfırlama ve geri davranışı dış betik ve delegasyon dinleyicisine taşındı; betik çevrimdışı kabukta önbelleğe alınıyor.
- `nexus-dnd.html` — tema yapılandırması ve DND seçeneklerinin click/klavye davranışı dış betiklere taşındı; seçenekler Enter ve Space ile de etkinleşiyor.
- `nexus-menu.html` — menü yapılandırması ve geri davranışı dış betiklere taşındı.
- `nexus-web.html` — masaüstü yönlendirme kapısı, geri ve adres kopyalama dinleyicileri dış betiklere taşındı.
- `nexus-homekit.html` — platform algılama, masaüstü köprüsü, simge ve geri davranışı dış betiklere taşındı.
- `nexus-room-scenes.html` — depolama uyumluluğu, sahne çizimi, simge başlatma ve geri davranışı dış betiklere taşındı.
- `nexus-feedback.html` — SSS aç/kapat, geri bildirim gönderme ve geri davranışı olay dinleyicilerine taşındı.
- `nexus-instant-notifications.html` — bildirim ayarları ve arama davranışı dış betiklere taşındı; geri davranışı dinleyiciye bağlandı.
- `nexus-scenario-settings.html` — senaryo verisi uyumluluğu ve kaydet/sil/geri eylemleri dış betiklere taşındı.
- `nexus-setup-code.html` — kurulum kodu doğrulama, LAN eşleştirme ve geri eylemleri dinleyicilere taşındı.
- `nexus-multi-video.html` — kamera görünümü, simge başlatma ve geri davranışı dış betiklere taşındı.
- `nexus-onboarding.html` — tanıtım slaytları ve adım görselleri dış betiklere taşındı.
- `nexus-billing.html` — abonelik yönetimi, iptal onayı ve geri davranışı dış dinleyicilere taşındı.
- `nexus-messages.html` — sekmeler, tümünü okundu işaretleme ve avatar fallback'i dinleyicilere taşındı.
- `nexus-device-updates.html` — firmware kontrol düğmeleri ve cihaz görsel fallback'i delegasyon dinleyicilerine taşındı.
- `nexus-map.html` — adres temizleme, konum, iptal ve kaydetme davranışları dış betik dinleyicilerine taşındı.
- `nexus-discover.html` — erken görünüm hazırlama, ev seçici, kategori atlama ve arama dış betiklere taşındı.
- `nexus-lighting-master.html` — oda, renk ve sahne seçimleri delegasyon dinleyicilerine taşındı; oda adları HTML olarak kaçırılıyor ve özel renkler doğrulanıyor.
- `nexus-siri-shortcuts.html` — platform kapısı, depolama uyumluluğu, kılavuz davranışı ve logo fallback'i dış dinleyicilere taşındı; dinamik senaryo kartları klavyeyle de çalışıyor.
- `nexus-energy-strategy.html` — ayar ve mini uygulama menüsü işlemleri olay dinleyicilerine taşındı; kaydetme, geri ve sayfa kapatma davranışları dış betikten yönetiliyor.
- `nexus-energy.html` — sayaç, geçmiş, dışa aktarım ve enerji planı mantığı dış betiklere taşındı; dinamik plan düğmeleri tek delegasyon dinleyicisiyle çalışıyor.
- `nexus-register.html` — kayıt ve OAuth işlemleri, parola gücü göstergesi ve geri davranışı dış betiklere taşındı.
- `nexus-user-info.html` — ad, avatar ve saat dilimi düzenlemeleri dış dinleyicilere taşındı; IANA bölge seçimi filtrelenebilir ve klavye/dokunma dinleyicisiyle çalışıyor.
- `nexus-skills.html` — tetikleyici ayarı, hızlı öneri ve kayıt eylemleri ortak otomasyon dosyasından sonra yüklenen dış betik dinleyicilerine bağlandı.
- `nexus-plus.html` — plan seçimi, klavye erişimi ve ödeme onay panelleri dış dinleyicilere taşındı; onay panelleri Escape, odak ve arka plan kaydırmasını yönetiyor.
- `nexus-integrations.html` — arama, kurulum ve ağ tarama eylemleri delegasyon dinleyicisine taşındı; katalog kartları ve ürün görseli fallback'i de CSP uyumlu.
- `nexus-scan.html` — kamera/QR akışı, fener, yardım penceresi ve dinamik tarama eylemleri dış betikte; yardım penceresi klavye odağını yönetiyor.
- `nexus-program.html` — saat tekerlekleri, tekrar günleri, cihaz seçimi ve kaydetme dinleyicilere taşındı; cihaz adları güvenli metin olarak çiziliyor.
- `nexus-pair.html` — sayfa kontrolleri `nexus-pair-page.js` dinleyicilerine; tarama ve cihaz eşleştirme sonuçlarındaki dinamik eylemler `pair-page.js` delegasyonuna taşındı. CSP sıkılaştırıldı ve sayfa betiği çevrimdışı kabuğa eklendi.
- `nexus-account-security.html` — parola, e-posta, oturum, iki adımlı doğrulama ve hesap işlemleri dış betiğe taşındı; dinamik oturum düğmeleri olay delegasyonu kullanıyor.
- `nexus-household.html` — ev, davet, üye, oda ve izin eylemleri `household-page.js` delegasyonuna taşındı; avatar fallback'i olay dinleyicisiyle çalışıyor. CSP sıkılaştırıldı.
- `nexus-chat.html` — sohbet sayacı/geçmişi ve Tailwind tema ayarı dış betiklere taşındı; hızlı mesaj, ses ve ek eylemleri delegasyonla çalışıyor. CSP sıkılaştırıldı ve iki betik çevrimdışı kabuğa eklendi.
- `nexus-home.html` — ilk boyama hidrasyonu ayrı dış betikte korundu; favori/cihaz daraltma, ev seçici, hızlı ekle ve asistan açma kontrolleri delegasyona taşındı. CSP sıkılaştırıldı.
- `nexus-smart.html` — ilk ekran hidrasyonu korunup kalan sayfa mantığı dış betiğe taşındı; sekmeler, hızlı ekle, AI girişi ve senaryo silme delegasyona geçti. Senaryo satırları da güvenli metin olarak çiziliyor. CSP sıkılaştırıldı.
- `nexus-device.html` — cihaz kontrol alanları, bilgi sayfası, fotoğraf akışı ve ana eylemler dış betik delegasyonuna taşındı; CSP sıkılaştırıldı ve script çevrimdışı kabuğa eklendi.

## Desen (yeni sayfada aynen uygula)

1. Inline `<script>` bloklarını sayfanın kendi JS dosyasına taşı (örn. `<ad>-page.js`); sırayı koru, yüklemeyi sayfa sonunda yap.
2. `onclick="fn(...)"` özniteliklerini kaldır; öğeye `id` ver ve dosyada `addEventListener` ile bağla. Dinamik üretilen HTML'deki `onclick="..."` dizgelerini de `data-action` + tek delegasyon dinleyicisine çevir.
3. CSP meta'da `script-src`ten `'unsafe-inline'`ı kaldır (`style-src` dokunma).
4. `scripts/sync-www.mjs` APP_JS listesine + `sw.js` SHELL'e dosyayı ekle, `node scripts/sync-www.mjs` koş.
5. Doğrula: `node scripts/ui-audit.mjs --only=nexus-<sayfa> --profiles=phone` → CSP ihlali/console hatası 0 (cloud-config 404'ü yerel sunumda normaldir) ve ilgili testler yeşil.

## Durum

Son kaynak taramasında gevşek `script-src` kullanan uygulama ekranı kalmadı. Paylaşılan cihaz kartları, senaryo kartları, sayfa gezinmesi ve dinamik görsel fallback'leri de tarandı; inline handler gerektiren kalan bir ekran yok.
Tam yerel denetimde tüm `nexus-*.html` sayfaları `script-src` içindeki `unsafe-inline` ve satır içi olay özniteliklerine karşı tarandı. 1.072 tam arayüz ölçümünde CSP, konsol veya sayfa hatası kaydı çıkmadı; bkz. [docs/QA.md](QA.md).

### Stil taşıma ilerlemesi (2026-12-26)

Statik `style=` öznitelikleri HTML kaynaklarında 0'a indirildikten sonra JavaScript tarafındaki satır içi stiller de taşındı:

- **`cssText`/`setProperty` envanteri: 26 → 12.** Kalanlar gerçek dinamik CSS özel mülkleridir: tema vurgu değişkenleri (`--nx-accent` vb., theme.js), ölçülen yükseklik (`--nx-filter-top`), input yüzdesi (`--fill`), halo, toast ömrü (`--nx-toast-life`) ve settings-page.js'teki iki yarı-dinamik vurgu örneği (kullanıcı rengi). Statik cssText'lerin tamamı sınıflara taşındı (dialog/overlay, update banner, desktop rail, aile rozeti, saat sarmalayıcısı, kurulum kodu sonucu, vurgu sıfırlama düğmesi, Electron sürükleme çubuğu, arka plan taşıma).
- **JS template `style="` envanteri: ~106 → 13.** Kalan 13'ün tamamı gerçek dinamik değerlerdir: kamera sayısına bağlı grid kolonları, AQI genişlik %, olay çubuğu yükseklikleri, cihaz sayfası CSS değişkenleri (`--fill`, `--halo`), renk örneği arka planı, pencere panel genişlikleri, settings özel renk düğmesi, kullanıcı genişletebilir lighting-master vurgu paleti, enerji planı genişlik %. Statik olanların tamamı sınıflara/Tailwind yardımcılarına taşındı (qs ailesi, senaryo meta ikonları, cihaz sayfası, presence noktaları, mesaj/logs/scan kartlar, room-scenes katalog renkleri, data.js kart görselleri).
- **Regresyon düzeltmesi:** 97ed7dea sırasında `enhance()` select'i `hidden` sınıfıyla gizlemeye geçmişti; sınıf listesi `data-nx-class`'ı zehirlediği için tüm özel select düğmeleri uygulama genelinde gizli doğuyordu (saat tekerlekleri, enerji planı, feedback, household rol). `acb13c9a` ile gizleme `hidden` özniteliğine döndü (preflight `[hidden]{display:none!important}`); fonksiyonel probe'larla saat tekerlekleri, panel açma ve değer yazma uçtan uca doğrulandı.
- Her dilimde kaskad analizi yapıldı: katmansız (unlayered) kuralların Tailwind katmanlı yardımcılarını ezdiği durumlar için bileşik seçiciler ve dark-mode override'ları eklendi (örn. `.nx-scene-meta__row span`, `button.nx-reset`, `html.dark .nx-btn.primary`).
- **Statik `.style.*` özellik atamaları: 98 → 76 (slice 15).** Opaklık/renk/pointer-events toggle'ları ve tek seferlik statik atamalar sınıflara taşındı (`.nx-error-show`, `.nx-fade-out`, `.nx-status-bad`, `.nx-btn-faded`, `.nx-pe-none`, `.nx-dlg-opt.is-selected`, `#two-factor-qr`, `body.nx-no-scroll`, smart-scene CTA için `whitespace-normal`/`min-w-0` Tailwind sınıfları). Kalan 76 atama gerçek dinamiktir: sürükleme transform'ları (sheet-gestures), panel konumlandırma (nexus-select, nexus-dialog), ölçülen layout değerleri (desktop.js, ai-fab), pull-to-refresh (home), textarea otomatik yükseklik (family-chat), ilerleme yüzdeleri (pair-page, settings, menu-page) ve tema CSS değişkenleri. Not: CSSOM `.style.*` atamaları CSP `style-src` tarafından engellenmez; CSP sıkılaştırmasının asıl engelleri `<style>` blokları ve innerHTML ile parse edilen style öznitelikleridir.

### Sonraki faz: `<style>` blokları (113 blok / 65 sayfa)

Mekanik çıkarma deseni (kaskad sırasını bozmamak için): her `<style>` bloğunun içeriği `css/pages/<sayfa>-<n>.css` dosyasına taşınır ve blok, **aynı doküman konumunda** `<link rel="stylesheet" href="css/pages/<sayfa>-<n>.css">` ile değiştirilir. Tarayıcılar body içindeki link stillerini de uygular; aynı konum = aynı kaskad sırası. Ardından `node scripts/sync-www.mjs` (css/ alt klasörlerinin kopyalandığını doğrula) + tam suite + tüm sayfa UI taraması. innerHTML template'lerindeki 13 dinamik `style="` özniteliği için desen: template data-öznitelik taşısın, ekleme sonrası döngü CSSOM `el.style.setProperty` ile değişkeni uygulasın (CSP CSSOM'u engellemez).

Kalan CSP işi: (1) sayfalardaki `<style>` bloklarını dışarı almak, (2) dinamik `.style.*` özellik atamalarını (desktop.js arka plan taşıma, notify yüksekliği, setup-code hata opaklığı vb.) durum sınıflarına veya CSS değişkenlerine taşımak. Ardından tüm ekranları CSP ihlali, görsel ve işlev açısından yeniden tarayın. Yeni kaynak denetimi: 2026-12-26, `src/app/nexus-*.html` (statik `style=` özniteliği: 0), `src/app/*.js` (template `style="`: 13 dinamik, `cssText`/`setProperty`: 12 dinamik).
