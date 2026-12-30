<p align="center">
  <img src="../../branding/banner-en.png" alt="NEXUS+ — akıllı eviniz için zekâ katmanı" width="880"/>
</p>

> **Dil:** Türkçe · [English](../../README.md) · [SSS](FAQ.tr.md)

# NEXUS — yerel öncelikli akıllı ev

Cihazlarınızla **doğrudan kendi yerel ağınızda** konuşan tek uygulama — hub yok, üretici bulutu yok, abonelik yok (ücretsiz NEXUS hesabı gerekir). Windows · Linux · macOS · Android. iOS: imzalanmamış IPA'yı sideload ederek kurun veya kaynaktan derleyin.

> **Proje kuralı: uygulama hiçbir şeyi varmış gibi göstermez.** Gerçek cihaz durumları, gerçekten çalışan otomasyonlar ve gerçeğe uygun enerji verileri. Henüz desteklenmeyen özellikler arayüzde açıkça belirtilir.

### Diğer diller

- [Polski](README.pl.md) ([FAQ](FAQ.pl.md))

<p align="center">
  <img src="../../docs/store/screenshots/tr/01-home.png" width="420" alt="Cihazlar ve canlı durumlarıyla masaüstü ana ekranı"/>
  <img src="../../docs/store/screenshots/tr/02-light.png" width="420" alt="Parlaklık, renk ve ton denetimleriyle ışık kontrolü"/>
  <img src="../../docs/store/screenshots/tr/05-leaving-home.png" width="420" alt="Evden çıkış özeti: açık kalan cihazlar"/>
  <img src="../../docs/store/screenshots/tr/07-home-dark.png" width="420" alt="Koyu temada ana ekran"/>
</p>
<p align="center"><sub>Örnek cihaz verileriyle çalışan NEXUS masaüstü uygulamasından alınan görüntüler.</sub></p>

<p align="center">
  <img src="../../www/public/images/shots/home.png" width="200" alt="Mobil ana ekran"/>
  <img src="../../www/public/images/shots/smart.png" width="200" alt="Akıllı uygulamalar"/>
  <img src="../../www/public/images/shots/lighting.png" width="200" alt="Aydınlatma ayarları"/>
  <img src="../../www/public/images/shots/dark/scenes.png" width="200" alt="Koyu temada film modu"/>
</p>

## Neden NEXUS

- **Yerel ağ öncelikli kontrol.** Shelly, Tasmota, WLED, ESPHome, Philips Hue, Home Assistant ve Sonoff (DIY) yerel HTTP ile; TP-Link Kasa ve Yeelight yerel TCP ile; WiZ, LIFX ve Govee UDP ile; Wake-on-LAN. Keşfedilen cihazlar LAN üzerinden cihaz başına hesap bilgisi olmadan eşleşir; ONVIF gibi elle yapılandırılan bağlayıcılar Device Service URL'sini ve gerekiyorsa kimlik bilgilerini açıkça ister. Bağlayıcılar herkese açık protokol belgelerine göre yazılmış ve benzetilmiş cihazlarla test edilmiştir; **çoğu henüz gerçek donanımda doğrulanmadı** — [docs/COMPATIBILITY.md](../COMPATIBILITY.md) sayfasına bakın ve kendi cihazınızı doğrulamamıza yardım edin.
- **Gerçek tepsi otomasyonlarına sahip masaüstü uygulaması.** Windows/Linux programı, yan menülü aynı arayüzü masaüstü kabuğunda çalıştırır; sistem tepsisinde kalır ve pencere kapalıyken de zamanlanmış ve gün batımı otomasyonlarını yürütür.
- **Ücretsiz kullanım kotası olan yerleşik yapay zekâ asistanı.** Sohbet, cihaz komutlarını yerel olarak çalıştırır ("salondaki ışıkları kapat", "klimayı 22 dereceye ayarla"); bulut yedeği günlük ücretsiz kredi kotasıyla birden fazla sağlayıcıyı sırayla kullanır (Cloudflare → Groq → Gemini → OpenRouter). Sesli giriş/çıkış API anahtarı veya sunucu gerektirmez: konuşma tanıma ve her dil için konuşma sentezi (68 arayüz dilinin tamamında, tam yerel ayar ve ses eşleşmesiyle; yanlış dilde konuşma olmadan) cihazın kendi seslerini kullanır ([docs/VOICE.md](../VOICE.md)).
- **Mimariden gelen gizlilik.** Cihaz komutları ağınızdan çıkmaz. Bulut eşitleme isteğe bağlıdır ve yalnızca profil/ayarları saklar — cihaz kimlik bilgilerini asla saklamaz. Bu bilgiler cihazda kalır ve işletim sistemi anahtarlığı / Android Keystore ile şifrelenir.
- **Otomasyonlar:** zaman, cihaz durumu, hava durumu, sensör, güvenlik modu ve eve geliş/evden ayrılma (telefon, uygulama açıkken) tetikleyicileri.
- **İndirme dosyanızı doğrulayın:** SHA-256 veya derleme kanıtı ile [docs/VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md). Sorular: [SSS](FAQ.tr.md) ([English FAQ](../FAQ.md)).
- **Küresel arayüz.** Uygulama ve tanıtım sitesi 68 dili hazır olarak destekler. Dil eklemek veya çeviriye katkıda bulunmak için [docs/TRANSLATING.md](../TRANSLATING.md) sayfasına bakın.

## Masaüstü

Masaüstü programı, pencere içine sarılmış bir web sayfasından ibaret değildir — geniş ekrana özel düzeni, yan gezinme menüsü, sistem tepsisi ve arka planda çalışan otomasyon işçisi vardır:

<p align="center">
  <img src="../../docs/store/screenshots/tr/04-room-scenes.png" width="640" alt="Masaüstünde oda sahneleri"/>
</p>

## Ekranlar ve uygulamalar

| Platform | Kurulum |
| --- | --- |
| Windows x64 + arm64 | [Doğrudan yükleyici](https://github.com/Enard52/nexus-releases/releases/latest) (otomatik güncelleme yerleşik; imzasız olduğu için SmartScreen uyarısı çıkabilir) |
| Linux x64 + ARM64 (Raspberry Pi) | Aynı sürümler sayfasında AppImage + deb + rpm (`NEXUS-linux*`, `NEXUS-linux-arm64*`) |
| Android | Aynı sürümler sayfasında imzalı APK |
| macOS | Aynı sürümler sayfasında `.dmg` / `.zip` |
| iOS | Ücretsiz Apple ID ile sideload edilebilen imzasız `.ipa` (AltStore / Sideloadly; hazır olduğunda sürüme eklenir) veya kaynaktan derleme — [docs/BUILD-ALL-PLATFORMS.md](../BUILD-ALL-PLATFORMS.md). iOS'ta anlık bildirim yoktur; bunun için ücretli Apple hesabı gerekir. |
| Web | [nexus-smarthome.pages.dev](https://nexus-smarthome.pages.dev) — tanıtım sitesi, hesap, indirme ve faturalandırma |

## Mimari (tek kaynak, üç kabuk)

```text
src/app (tek kaynak)                 elle düzenlenmeyen üretilmiş kopyalar
├─ nexus-*.html   66 ekran  →  www/  (sync-www.mjs)        → masaüstü ve Android'de aynı arayüz
├─ *.js (tema, veri, cihaz-      → desktop/app (prepare-app) → Electron (nexus:// protokolü)
│  denetimleri, LAN bağlayıcıları, → android assets (cap sync) → Capacitor APK (imzalı)
│  automation-engine.js)
├─ css/            tasarım sistemi ve kabuk ölçüleri (--nx-header-h/--nx-nav-h)
├─ www/public/     tanıtım sitesi (site-content.mjs + site-build.mjs) → nexus-smarthome.pages.dev
├─ supabase/       Edge Functions ve geçişler (hesaplar, faturalama webhook'ları, davetler)
├─ scripts/        derleme/doğrulama araçları (measure-layout, verify-site, site-*, legal-pdf…)
├─ packages/       birim testli modüller (vitest: 2,978 test) — ayna ve hijyen korumaları dâhil
└─ desktop/        Electron main/preload (tepsi, otomatik güncelleme, otomasyon işçisi)
```

- **Hesaplar ve eşitleme:** Supabase (e-posta + Google); cihaz verileri yerelde kalır.
- **Faturalandırma:** Whop (NEXUS+ aylık/yıllık, TRY/USD) → imzalı webhook → yetkiler.
- **Otomasyonlar:** `automation-engine.js` cihazda çalışır; masaüstünde pencere kapalıyken `automation-worker.html` ile devam eder.

## Geliştirme

> Aşağıdaki komutlar **katkıda bulunanlar** içindir. Son kullanıcılar bunları (`npm start` dâhil) çalıştırmaz: yukarıdaki tablodan masaüstü uygulamasını veya APK'yı kurun — yükleyici kısayol oluşturur ve uygulamayı başlatır; her şey (LAN köprüsü, otomasyonlar, ses) uygulamanın içinde çalışır.

```bash
pnpm install
pnpm test                              # tam paket (birim + koruma testleri)
node scripts/sync-www.mjs              # root → www
node desktop/scripts/prepare-app.cjs   # → desktop/app
npx cap sync android                   # → android (sürüm APK'sını yeniden derle)
npm run audit:ui                       # 66 ekran × 8 görüntü alanı profili denetimi
npm run audit:i18n:coverage            # çeviri kapsamı kapısı
```

Sürüm akışı: `main` dalına gönderme → tanıtım sitesi yayımlanır; `v*` etiketi → imzalı masaüstü ve Android derlemeleri [nexus-releases](https://github.com/Enard52/nexus-releases) deposuna ulaşır (checksum + SBOM).

## Belgeler

- `docs/ARCHITECTURE.md` — mimarinin tam haritası (tek kaynak, kabuklar, güvenlik duruşu, sürüm akışı)
- `docs/QA.md` — doğrulama basamakları: CI kapıları, kaydedilmiş arayüz/akış denetimleri ve gerçek donanım gerektiren işler
- `docs/BUILD-ALL-PLATFORMS.md` — tüm platformların derleme tablosu
- `docs/INTEGRATIONS.md` — entegrasyon yol haritası (önce ücretsiz seçenekler)
- `docs/USABILITY.md` — kullanılabilirlik denetimi sonuçları ve sıradaki hızlı iyileştirmeler
- `ROADMAP.md` — tamamlananlar, sürmekte olanlar ve topluluğun katkıda bulunabileceği işler
- `docs/CONNECTORS.md` — üretilmiş bağlayıcı destek tablosu (taşıma yöntemi, testler, donanım doğrulaması; `node scripts/gen-connector-matrix.mjs`)
- `docs/COMPATIBILITY.md` — cihaz uyumluluğu ve gerçek cihaz raporları ([cihaz raporu açın](https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml))
- `docs/REMOTE-ACCESS.md` — ücretsiz VPN ile eve uzaktan erişim
- `GOVERNANCE.md` — karar ve inceleme süreçleri
- `CLAUDE.md` — katkı kuralları (dürüstlük, sırlar, tek kaynaktan fiyatlandırma)
- Hukuki belgeler: `legal-pdf/` (başvuru PDF'leri) ve `www/public/<lang>/` altında üretilen 68 yerelleştirilmiş sürüm (gizlilik, koşullar, iade)

## Lisans

[Apache-2.0](../../LICENSE) — Home Assistant'ın da kullandığı lisans: herkes NEXUS'u kullanabilir, değiştirebilir ve dağıtabilir; açık patent lisansı da verir. NEXUS adı ve logosu projeye aittir (bkz. `TRADEMARKS.md`).
