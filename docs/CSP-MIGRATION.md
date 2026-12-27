# CSP Migration (`unsafe-inline` Borcu)

Durum: 2026-12-27. 68 `src/app` HTML dosyasının (66 NEXUS sayfası + `index.html` + `automation-worker.html`) tamamında `script-src` `'self'` ve mevcut Whop allowlist'i ile strict, `style-src` yalnızca `'self'`; `unsafe-inline` ve inline script/style kalmadı. Worker’ın depolama ve HA bridge blokları aynı bağımlılık sırasıyla iki dış modüle taşındı.

Stil migrasyonu tamamlandı: HTML `<style>` blokları, markup `style=` öznitelikleri ve JavaScript'in çalışma anında `<style>` üretmesi sıfırlandı. 113 sayfa CSS dosyası aynı doküman konumundaki bağlantılara, 12 çalışma anı CSS dosyası `css/runtime/` altına taşındı; 66 NEXUS sayfasında 536 runtime stylesheet bağlantısı var. Dinamik değerler hedefli `data-*` işaretleri ve hemen ardından uygulanan CSSOM atamalarıyla korunuyor.

Sıkı CSP doğrulaması: **170 dosya / 2.942 test**, `measure-layout --check` (`STANDART UYUMLU ✓`), stil için **111/111**, worker/index için **33/33 fonksiyonel tarayıcı kontrolü**, pre-strict capture ile **132/132 computed-style ve geometri karşılaştırması**, canlı sitenin statik script diliminde **13/13**, localized `nxUi` diliminde **8/8 A/B senaryosu** ve localized header audit'inde **340 ölçüm / 0 bulgu** geçti. Güncel tam UI audit sonucu [docs/QA.md](QA.md) içinde kayıtlı.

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

### Stil CSP final fazı (2026-12-27)

- **Sayfa stilleri:** 113 `<style>` bloğu `css/pages/` altında 113 dosyaya çıkarıldı ve her blok aynı doküman konumundaki `<link rel="stylesheet">` ile değiştirildi. Bağımsız original-content karşılaştırması 113/113 geçti. Tek substantif URL değişimi `nexus-movie-mode` içindeki `@import url('../../fonts/inter/inter.css')` oldu; aynı font HTML tarafından zaten bağlantılanıyor. Whitespace-only satırlar ve EOF normalize edildi.
- **Çalışma anı stilleri:** `theme.js`, `auth.js`, AI FAB, demo preview, language picker, dialog, voice, feedback ve undo içindeki 12 stil bloğu `css/runtime/` dosyalarına taşındı; original-expression doğrulaması 12/12 geçti. 66 sayfadaki toplam runtime bağlantısı 536. `theme.js` ile dinamik yüklenen feedback/dialog stilleri 66 sayfada, undo stili 62 auth-dışı sayfada hazır; auth sayfaları undo bağlantısı almaz.
- **Dinamik template'ler:** kamera grid kolonları, AQI genişliği, olay çubuğu yükseklikleri, cihaz `--fill`/`--halo`/renk örneği/perde panelleri, enerji planı genişliği, lighting özel renkleri, settings vurgu renkleri ve home “Bugün” satırları hedefli `data-*` değerleri + hemen ardından CSSOM ataması kullanır. Generic bir arbitrary `data-style` yürütücüsü eklenmedi. Settings'deki iki `cssText` örneği dahil CSSOM yolları strict tarayıcı probunda gerçek computed style ve davranışla doğrulandı.
- **Çevrimdışı kabuk:** bütün page/runtime CSS dosyalarını SHELL'e eklemek 3077.6 KiB projeksiyonuyla 3072 KiB bütçesini aştığı için reddedildi. Yalnız SHELL HTML'lerinin (`nexus-home`, `nexus-login`, `nexus-onboarding`) referansladığı stiller eklendi. Final ölçüm: **144 dosya / 3.080.293 bayt / 3008.1 KiB / 0 eksik**; damga `nexus-shell-420b79911c8f`.
- **Davranış kanıtı:** original/runtime karşılaştırmasında 132 senaryodan yalnızca iki FAB-label hash'i 1600 ms örnekleme anında farklıydı; 2500 ms odaklı rerun 4/4 birebir çıktı (200 ms opacity transition). Strict CSP sonrası pre-strict capture ile karşılaştırma computed style + geometri açısından **132/132 IDENTICAL** oldu (`--skip-sheets`: rule-owner/order bu A/B probunun kapsamı dışında). Function probe **111/111** kontrolü CSP console hatası, page error ve yerel CSS yükleme hatası olmadan geçti.
- **Kalıcı koruma:** `packages/web/src/style-csp-migration.test.ts` HTML/JS markup stillerini, runtime style üretimini, root/www CSS kimliğini, dinamik modül bağlantılarını, duplicate ID'leri ve src+www dahil 68 HTML dosyasında `style-src 'unsafe-inline'` bulunmamasını denetler.
- **SW damgası dersi:** CSS whitespace normalizasyonu son sync'ten sonra yapıldığında `sw-version.test.ts` haklı olarak bayat hash yakaladı. Son app/CSS/HTML editinden sonra `node scripts/sync-www.mjs` koşulup tam suite yeniden çalıştırılmalı; damga elle düzeltilmemeli.

### Script CSP final fazı (2026-12-27)

- `index.html` zaten yalnızca dış `auth.js` yüklüyordu; script `'unsafe-inline'` kaldırıldı. Logged-in → `nexus-home.html` ve logged-out → `nexus-onboarding.html` yönlendirmeleri strict CSP ile doğrulandı.
- `automation-worker.html` içindeki iki inline blok `automation-worker-storage.js` ve `automation-worker-ha-bridge.js` dosyalarına taşındı. Çalıştırılabilir gövdeler orijinal bloklarla **2/2 birebir**; storage önce, HA bridge `automation-engine.js` sonra olmak üzere yükleme sırası korundu. Orijinal/strict Chromium A/B probunda storage, çeviri, NX/engine ve tek MQTT bridge çağrısı aynıydı; toplam **33/33 kontrol** geçti.
- İki modül `sync-www.mjs` allowlist’ine ve desktop `prepare-app.cjs` required listesine eklendi; www, Android, iOS ve desktop aynaları bayt özdeş. Worker dosyaları web/Android SHELL bütçesine eklenmedi; sayfa paket içinden yüklenen masaüstü akışıdır.
- `packages/web/src/automation-worker-csp.test.ts` 68 HTML’de strict script politikası ve external script kuralını, worker sırasını, guest/user storage davranışını, HA bridge kapılarını/hata içermeyi ve tüm ayna/paket kayıtlarını kalıcı olarak denetler.

### Canlı pazarlama sitesi style CSP fazı (2026-12-27)

- `scripts/site-build.mjs` → `www/public` akışı `src/app`'dan ayrı, aktif üretim mimarisidir. 68 dildeki **682 HTML** dosyasında **10.404 `style=` özniteliği ve 613 `<style>` bloğu sıfıra indirildi**; `_headers` içindeki `style-src` artık yalnızca `'self'`. Script politikası bu dilimde değiştirilmedi.
- Ortak CSS ve üç bağımsız sayfa stili `scripts/site-styles.css`, `site-404.css`, `site-login.css` ve `site-app-auth.css` kaynaklarına taşındı. Üretim bunları `www/public/assets/` altına yazıyor; **613 CSS bağlantısı içeriğin SHA-256 önekiyle sürümleniyor**. Statik bildirimler kaskadı koruyan sınıflara çevrildi; başlangıçta gizli öğeler `nx-site-hidden` kullanıyor ve avatar eylemlerinde sınıf/CSSOM durumu birlikte korunuyor.
- **Doğrulama:** yeni kalıcı guard **4/4**, smoke **0 not**, gerçek CSP başlığı gönderen tam `verify-site` **2 bilgi notu / 0 hata**, tam suite **167 dosya / 2.925 test**. Doğrudan tracked-original A/B karşılaştırmasında **17/20 senaryo birebir** ve hata sıfırdır. Kalan üç mobil senaryodaki farkın tracked HTML'nin jeneratörden bayat olmasından kaynaklandığı izole edildi; değiştirilmemiş HEAD jeneratörünün taze çıktısına karşı hedefli **5/5 senaryo computed-style + geometri olarak birebir**, CSP/JS/yerel istek hatası sıfırdır.
- **Önceden var olan üretim drift'i:** tracked HEAD ile taze HEAD üretimi arasında **63 index dosyasında** `Windows · Linux · Android` → kaynak doğrusu `Windows · macOS · Linux · Android` farkı vardı. Zorunlu yeniden üretim bu bayat etiketleri de güncelledi; bu stil migrasyonunun neden olduğu bir davranış değişikliği değildir. Taze HEAD ↔ migrasyonlu current karşılaştırmasında **682/682 metin içeriği aynı**, yalnızca beklenen **613 HTML** değişti ve beklenmeyen dosya yok.
- **Kalıcı koruma:** `packages/core/src/site-style-csp.test.ts` bütün üretilen HTML'leri, jeneratör şablonlarını, dört CSS kaynağı/çıktısı bayt eşitliğini, bütün stylesheet hedeflerini ve güncel hash'leri, ayrıca avatar görünürlük davranışını denetler. `verify-site.mjs` smoke artık strict `style-src` kontrolü içerir ve yerel tarayıcı sunucusu gerçek `_headers` CSP'sini gönderir.

### Canlı pazarlama sitesi statik script CSP fazı (2026-12-27)

- Style fazından kalan **1.565 inline script** envanterinden **613 çalıştırılabilir statik script** üç ortak, içerikten SHA-256 önekiyle sürümlenen asset'e taşındı: **476 head boot** → `site-head.js`, **68 light + 68 login redirect** → `site-redirect.js`, **1 app-auth** → `site-app-auth.js`. Inline script sayısı **1.565 → 952**, external script sayısı **1.428 → 2.041** oldu. Head aynı parser konumunda, app-auth aynı body sonunda çalışır; redirect hedefi ve 0/700 ms gecikmesi `document.currentScript` ile script etiketindeki `data-*` değerlerinden yakalanır.
- **`script-src` bu dilimde değiştirilmedi.** Kalan 952 inline script öğesinin **476'sı o aşamada executable `nxUi`, 476'sı non-executable JSON-LD data block**'tu. Gerçek executable borç **47.260 statik inline handler** (45.356 `onclick`, 1.428 `onsubmit`, 476 `onchange`) ve `site.js` içinde statik HTML sayımına dahil olmayan bir runtime `onerror` string'idir; JSON-LD external `src` ile taşınabilen bir borç değildir.
- **Kalıcı koruma:** `packages/core/src/site-script-csp.test.ts` **6/6** geçti; önceki style guard ile birlikte hedefli koşu **10/10**. Altı test; 682 dosyalık envanteri, üç kaynağın generated output ile bayt eşitliğini, tüm **613 yeni referansın güncel hash'ini**, migrated template yasağını, head tema/reload/hash-scroll davranışını, redirect zamanlamasını ve app-auth hash/query başarı + hata/tarihçe temizliğini denetler.
- **Statik A/B:** `7b82a3e7` baseline'ı ile **613 ham HTML değişti, 69 değişmedi**; migrate edilen script etiketleri normalize edildiğinde fark **0**, beklenmeyen script sayısı **0**. Aileler tam **476/68/68/1**; etiket dışındaki bütün içerik ve diğer script'ler bayt-byte aynı. Minimal jeneratörle yeniden build sonrası **855 dosyalık yol+boyut+SHA256 manifest farkı 0**.
- **Tarayıcı A/B:** external HTTPS istekleri deterministik fixture'a alınarak ve reduced-motion/reveal hareketi dondurularak final **13/13 senaryo identical, 0 page/CSP/yerel istek hatası**. Beş redirect ve üç app-auth senaryosu yalnız test sunucusunda strict `script-src 'self'` ile de aynı sonucu verdi; repo `_headers` politikası değiştirilmedi. App-auth'un 450 ms callback'i kullanıcı makinesinde `nexus://` başlatmamak için yakalandı ve çağrılmadı; hedef davranışı VM testinde fake location ile doğrulandı. Smoke **0 not**; tam `verify-site` exit 0, **16 bilgi notu / 0 hata** (notların tamamı harici GitHub API 403/hız sınırı); tam suite **168 dosya / 2.931 test**.
- **Formatting dersi:** `extractKeys()` yalnız hemen parantez içindeki literal `tx()` çağrılarını tanır. Jeneratöre bütün-dosya Prettier uygulamak uzun çağrıları bölerek server anahtarlarını **142 → 139** düşürmüş ve çeviri guard'ını haklı olarak kırmıştı. Final jeneratör HEAD + yalnız sekiz intended değişiklik olarak yeniden kuruldu (**12 insertion / 95 deletion**), anahtarlar **142/70**'e ve çeviri testleri yeşile döndü; jeneratöre whole-file formatting uygulanmayacak.

### Canlı pazarlama sitesi localized `nxUi` CSP fazı (2026-12-27)

- Kalan **476 inline `nxUi` script**, **68 dil asset'i** (`site-ui-<lang>.js`) ve **476 external referans** ile değiştirildi. Build, `CUR_UI = uiFor(lang)` sonrasında gövdeyi const olarak yakalayıp aynı iterasyonda `ASSET_BODIES` kaydını ve dosya yazımını yapar; böylece hash her zaman gerçek dil gövdesine bağlı kalır. Script, skip link ve `site.js` öncesindeki özgün body-start konumunda çalışır.
- Bağımsız preflight `extractKeys()` + `uiFor()` kaynaklarından ürettiği gövdeleri mevcut HTML ile **68/68 bayt-byte** eşleştirdi: **67 unique body**, toplam **417.991 byte**, en büyük gövde **ta / 10.088 byte**; yalnız EN+TR aynı boş sözlüğü paylaşıyor. Inline script **952 → 476** (yalnız non-executable JSON-LD data block'ları), external script **2.041 → 2.517** oldu. **`script-src` ve 47.260 handler değiştirilmedi.**
- **Kalıcı koruma:** `packages/core/src/site-nxui-csp.test.ts` **4/4** geçti; statik script, style ve çeviri guard'larıyla hedefli koşu **17/17**. Testler 68 asset'in kaynak sözlüklerle bayt eşitliğini, 67 unique body'yi, dil başına yedi güncel hash'li referansı ve body→skip→site.js sırasını, bütün dillerde VM sözlük/`nxU` fallback davranışını ve `site.js`'in initialized `nxU`'yu ezmemesini denetler.
- **Statik A/B:** `d1f4ba63` baseline'ında **476 HTML değişti, 206 değişmedi**; yalnız `nxUi` etiketi normalize edildiğinde fark **0**, eski inline ↔ yeni external body farkı **0**, beklenmeyen script **0**. İkinci build **923 dosyalık yol+boyut+SHA256 manifest'inde 0 fark** üretti.
- **Tarayıcı A/B:** EN, TR, AF, AR/RTL, PT-BR, ZH-Hans, TA ve DE hash-scroll senaryolarında **8/8 identical, 8/8 doğru localized transport, 0 page/CSP/yerel istek hatası**. Eski tarafta localized request 0, yeni tarafta doğru dil asset'i için bir 200 yanıtı zorunluydu. İlk altı senaryo gerçek mouse action, TA pre-existing header taşması nedeniyle DOM click, DE yalnız hash-scroll davranışıyla ölçüldü; ayrıntı [docs/QA.md](QA.md) içinde. Smoke **0 not**, tam `verify-site` **2 bilgi notu / 0 hata** (EN/TR hero sekmesi yok), tam suite **169 dosya / 2.935 test**.

### İlişkili localized header taşma düzeltmesi (2026-12-27)

- Orijinal 68 dil × beş viewport audit'inde **340 ölçüm** yapıldı. İlk 220 bulgunun **136'sı** `.nav-mobile` içindeki `.nav-controls` parent/child kutularından kaynaklanan yanlış pozitifti. Gerçek sorun masaüstünde aynı **28 dilde**ydi: 1280/1600/1920 px'te wrap dışına taşma; viewport dışına taşma ise 1280'de 10, 1600'de 2 ve 1920'de 1 dildi. Mobil 390 ve tablet 820'de gerçek taşma yoktu. Dil listesi ve TA'nın pre-existing geometrisi [docs/QA.md](QA.md) içinde kayıtlı.
- Düzeltme yalnız ölçülen 28 dili kapsar: **960–1699 px** arasında desktop nav yerine mobile nav ve `margin-left: auto` kontroller; **1700 px ve üzerinde** yalnız bu dillerde `max-width: none` header wrap. Candidate ve actual audit **340 ölçüm / 0 bulgu / 0 probe hatası** verdi; mobil/tablet ile diğer **40 dilin** geometrisi korundu. Actual/candidate normalize geometri karşılaştırması **340/340** eşitti.
- **Kalıcı koruma:** `packages/core/src/site-header-layout.test.ts` **2/2**, hedefli header/style/script/`nxUi`/translation koşusu **5 dosya / 19 test** geçti. `59a4067b` baseline'ında **476 HTML değişti, 206 değişmedi**; normalize/hash-count farkı **0**, non-HTML generated fark yalnız `assets/site.css`. İkinci build **923 dosyalık manifest'te 0 fark** üretti. Final suite **170 dosya / 2.937 test**, encoding **4.047 dosya / 0 hata**.
- `pnpm verify:site-header` gerçek generated HTML/CSS kullanır, `site:full` ve `audit:all` içindedir; **`web-deploy.yml` bu tarayıcı audit'ini çalıştırmaz**. `script-src` ile 47.260 handler ve runtime `onerror` borcu bu dilimde değiştirilmedi; 476 JSON-LD data block'u executable borç değildir.

### JSON-LD CSP sınıflandırması (2026-12-27)

- Aktif jeneratör **476 regular page'de tam bir inline JSON-LD data block** üretir; diğer 206 HTML'de blok yoktur. Bağımsız envanter **476 unique body, 0 JSON parse hatası, 0 raw `<`, 0 `src`** buldu; bütün gövdeler `https://schema.org` kullanır. 2.517 external script ve 47.260 handler değiştirilmedi.
- Gerçek EN index JSON-LD'si ile yerel Chromium probe'u `default-src 'none'; script-src 'self'` altında **0 CSP ihlali, 0 console/page hatası ve 6/6 parse edilen graph node** verdi. Executable inline script kontrolü engellendi (`executed=false`, bir `script-src-elem` ihlali ve bir console hatası), yani probe gerçek ihlali yakalayabiliyor. External `<script type="application/ld+json" src="/schema.json">` kontrolü **0 schema request ve boş DOM data** üretti. [HTML data-block kuralları](https://html.spec.whatwg.org/multipage/scripting.html#data-block) gereği JSON-LD inline kalır; external `src` geçerli migrasyon değildir.
- `site-script-csp.test.ts` içine eklenen iki kalıcı guard ile hedefli koşu **8/8**, tam suite **170 dosya / 2.939 test** ve typecheck geçti. Guard'lar 476 gövdeyi, sayfa dağılımını, JSON geçerliliğini, escaping'i ve aktif jeneratörün inline data-block biçimini denetler. Generated HTML veya CSP başlığı değişmedi; probe yerel olup `web-deploy.yml` kapsamı değildir.

### Canlı pazarlama sitesi language-link handler CSP fazı (2026-12-27)

- Orijinal envanter **165 unique exact body içinde 47.260 handler** ve dil başına tam 695 handler içeriyordu. İlk dilim **31.892 `nxSetLang` onclick** attribute'unu ayırdı: 476 regular page'in her birinde 67. Dokuz gerçek mouse baseline senaryosunun tamamında tek navigasyon ve `final URL === anchor href` ölçüldü; clean/.html rotalar, hash kaybı, rest-of-language menüleri ve EN iç sayfa href'lerindeki pre-existing çift slash davranış gereği olarak korundu.
- Migrasyon yalnız inline attribute'u kaldırır. Mevcut `site-head.js` içindeki delegated listener `nx-lang` yazar ve **`preventDefault()` çağırmaz**; bütün href'ler ve mevcut `nxSetLang` fonksiyonu aynen kalır. `eaea8ff1` baseline'ında **476 HTML değişti, 206 değişmedi**; yalnız kaldırılan attribute ve site-head hash'i normalize edilince fark **0**, non-HTML generated fark yalnız `assets/site-head.js`. **31.892 language link** href/lang korur, inline onclick kalmamıştır. Kalan borç **15.368 handler: 13.464 onclick + 1.428 onsubmit + 476 onchange**. İkinci build **923 dosyalık manifest'te 0 fark** üretti.
- Normal-CSP A/B **9/9 identical, 0 page/console/CSP hatası**; strict-CSP A/B de **9/9 davranış eşitliği** verdi. Strict ihlaller kalan handler aileleri nedeniyle **1.810 → 604** oldu: azalma tam **1.206 = 9 × 134** (kaynak ve hedef sayfadaki 67'şer link), yeni `script-src-elem` ihlali **0**. Kalan 604 ihlal açık borçtur; whole-site strict-CSP temizliği iddia edilmez.
- Hedefli koşu **5 dosya / 22 test**, tam suite **170 dosya / 2.940 test** geçti. Smoke **0 not**; tam `verify-site` **14 bilgi notu / 0 hata** (12 harici GitHub API 403 + iki bilinen EN/TR hero notu); header audit **340 ölçüm / 0 bulgu**. Browser A/B probe'ları yerel olup `web-deploy.yml` kapsamı değildir.

### Canlı pazarlama sitesi FAQ handler CSP fazı (2026-12-27)

- İkinci dilim **816 `nxToggleFaq(this)` attribute'unu** kaldırdı: 68 localized index'in her birinde 12 FAQ düğmesi. Mevcut `site-head.js` delegated listener'ı doğrudan `nxToggleFaq(button)` çağrır ve native düğme davranışını iptal etmez. `c70ead25` baseline'ında **476 HTML değişti, 206 değişmedi**; yalnız FAQ attribute'u ve site-head hash'i normalize edilince fark **0**, non-HTML generated fark yalnız `assets/site-head.js`. 816 düğme başlangıç `aria-expanded` durumunu korur. Kalan borç **14.552 handler: 12.648 onclick + 1.428 onsubmit + 476 onchange**. İkinci build **923 dosyalık manifest'te 0 fark** üretti.
- Normal-CSP A/B EN, TR, AR ve TA'da bütün 12 FAQ'nin açılıp kapanmasını kapsadı (**dil başına 24, taraf başına 96 action**). 320 ms CSS transition'ın yerleşmesi için 500 ms sonrası ölçülen answer yükseklikleri dahil sequence'lar birebir aynıydı. Bağımsız kontroller `open-i` içinde yalnız i'nin açık olduğunu, `close-i` sonunda hiçbir öğenin açık kalmadığını ve `aria-expanded` eşitliğini doğruladı; **0 page/console/CSP hatası** vardı.
- Strict EN'de davranış eşitliği yerine istenen güvenlik farkı ölçüldü: baseline'ın inline handler'ları 24 action'ın tamamında engellendi; migrated delegated listener 24/24 çalıştı ve normal-CSP sequence'ıyla aynı kaldı. Load ihlalleri **46 → 34** (12 FAQ attribute'u), interaction ihlalleri iki tarafta **0**, yeni `script-src-elem` ihlali **0**. Kalan 34 load ihlali diğer handler ailelerine aittir ve açık borç olarak kalır.
- Hedefli koşu **5 dosya / 23 test**, tam suite **170 dosya / 2.941 test** geçti. Smoke **0 not**; tam `verify-site` iki bilinen EN/TR hero notu ve **0 hata**; header audit **340 ölçüm / 0 bulgu**. Probe'lar yerel olup workflow kapsamı değildir.

### Canlı pazarlama sitesi shared-close handler CSP fazı (2026-12-27)

- Shared-close dilimi **5.236 inline handler** kaldırdı: 476 regular page'in her birinde 11 kontrol; yedi direct ve dört self-backdrop. Action toplamları **1.428 contact, 1.904 auth, 952 checkout ve 952 dialog**, self-backdrop toplamı **1.904**. Allowlisted delegated listener `data-nx-close` değerini dört mevcut close fonksiyonuna eşler; self-target kontrolü başarısızsa diğer handler'lara düşer. Generic evaluator ve `preventDefault()` yoktur; profile upgrade link'inin native href'i korunur.
- Setup yöntemleri açıktır: contact/auth gerçek mouse ile açıldı; checkout'un güncel production CTA'sı Whop'a redirect verdiği için kontrollü DOM setup kullanıldı; dialog public `nxShowPrompt`/`nxShowAlert` fonksiyonlarıyla açıldı. Strict koşular bütün açılışları function/DOM setup ile izole etti. Normal baseline ve migrated **8/8 senaryoda** aynıydı: direct/backdrop close çalıştı, card içi tıklama kapatmadı, scroll lock kalktı ve checkout mount temizlendi. Strict baseline **8/8 blocked** kaldı; migrated **8/8 çalıştı** ve normal final state'iyle aynı oldu. Contact'ın gerçek mouse açılışı `-2589px`, function setup `0px` scroll üretti; bu yalnız setup farkıdır, final close state birebir aynıdır.
- Strict load ihlalleri **272 → 184**, tam **88 = 8 × 11** azaldı; interaction ihlalleri iki tarafta **0**, yeni `script-src-elem` ihlali **0**. `b1b37cc7` karşılaştırmasında **476 HTML değişti, 206 değişmedi**, normalize fark **0**, non-HTML generated fark yalnız `assets/site-head.js`. İkinci build **923 dosyalık manifest'te 0 fark** üretti. Kalan on* borcu **9.316 handler: 7.412 onclick + 1.428 onsubmit + 476 onchange**. Ayrı envanter bu sayıya dahil olmayan **476 `href="javascript:..."` link** buldu.
- Hedefli koşu **5 dosya / 24 test**, tam suite **170 dosya / 2.942 test** geçti. Smoke **0 not**; tam `verify-site` iki bilinen EN/TR hero notu ve **0 hata**. Header audit önceki tool timeout'tan sonra background process'te **exit 0 ve 340 ölçüm / 0 bulgu** ile tamamlandı; timeout test başarısızlığı sayılmadı.

Ayrı borçlar: `scripts/site-build.mjs` tarafında **9.316 statik inline handler** (7.412 `onclick`, 1.428 `onsubmit`, 476 `onchange`), bu on* sayımına dahil olmayan **476 `href="javascript:..."` link** ve `site.js` içindeki bir runtime `onerror` string'i nedeniyle `script-src 'unsafe-inline'` sürüyor. **476 JSON-LD data block'u non-executable olup bu borç listesine dahil değildir.** `packages/web/src/build.ts` / `render.ts` ve arşivlenmiş `packages/server` da ayrı üretilen mimarilerdir; bu migrasyonların kapsadığı iddia edilmemelidir.
