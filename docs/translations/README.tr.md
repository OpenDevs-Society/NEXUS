<p align="center">
  <img src="../../branding/banner-en.png" alt="NEXUS+ — akıllı eviniz için zekâ katmanı" width="880"/>
</p>

> **Dil:** Türkçe · [English](../../README.md) · [SSS](FAQ.tr.md)

# NEXUS — yerel öncelikli akıllı ev

Işıkları, prizleri, perdeleri ve klimayı **ev ağınız üzerinden tek ekrandan** yönetin. Windows, macOS, Linux, Android veya iOS uygulamasında ücretsiz hesabınızla oturum açın. Yerel kontrol ve Home Assistant bağlantısı ücretsizdir. Bazı cihazlarda köprü kullanmanız veya üreticinin uygulamasından yerel erişimi açmanız gerekir.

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

- **Yerel kontrol.** Farklı markaların uyumlu cihazlarını doğrudan veya Home Assistant üzerinden bağlayın. Modeliniz için [özelliklere ve test sonuçlarına](../COMPATIBILITY.md) bakabilirsiniz.
- **Masaüstü zamanlamaları.** Pencere kapalıyken de zamanlamaların ve gün batımı kurallarının çalışması için NEXUS’u sistem tepsisinde açık bırakın.
- **NEXUS AI.** “Salon ışıklarını kapat” veya “Klimayı 22 dereceye ayarla” gibi komutlar yerel ağınızda çalışır. Bulut tabanlı AI için ücretsiz planda günde 30, NEXUS+ ile ayda 2.000 yanıt alabilirsiniz. [Ses desteği](../VOICE.md) cihazınıza göre değişir.
- **Hesap ve gizlilik.** Odalar, cihazlar ve sahneler hesabınızla eşitlenir. Cihaz parolaları onları girdiğiniz cihazda kalır. Bulut tabanlı AI hizmeti kullandığınızda mesajınız ve ilgili cihaz bilgileri bu hizmete iletilir.
- **Otomasyonlar:** zaman, cihaz durumu, hava durumu, sensör, güvenlik modu ve eve geliş/evden ayrılma (telefon, uygulama açıkken) tetikleyicileri.
- **İndirme dosyanızı doğrulayın:** SHA-256 veya derleme kanıtı ile [docs/VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md). Sorular: [SSS](FAQ.tr.md) ([English FAQ](../FAQ.md)).
- **Küresel arayüz.** Uygulama ve tanıtım sitesi 68 dili hazır olarak destekler. Dil eklemek veya çeviriye katkıda bulunmak için [docs/TRANSLATING.md](../TRANSLATING.md) sayfasına bakın.

## Masaüstü

Masaüstü uygulamasında geniş ekran düzeni ve yan gezinme menüsü bulunur. NEXUS sistem tepsisinde açık kaldığı sürece otomasyonlar arka planda çalışır.

<p align="center">
  <img src="../../docs/store/screenshots/tr/04-room-scenes.png" width="640" alt="Masaüstünde oda sahneleri"/>
</p>

## Ekranlar ve uygulamalar

| Platform | Kurulum |
| --- | --- |
| Windows 10/11 | [Microsoft Store (x64)](https://apps.microsoft.com/detail/9NKF7SWW5RSN) · [EXE (x64 + ARM64)](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Setup.exe) |
| macOS (Intel + Apple Silicon) | [DMG](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.dmg) · [ZIP](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.zip) |
| Linux x64 | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.rpm) |
| Linux ARM64 (Raspberry Pi) | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.rpm) |
| Android 8.0+ | [APK](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Android.apk) |
| iOS | [IPA indir](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-ios-unsigned.ipa) · Kurulum için IPA dosyasını imzalayın. [Kurulum rehberi](../IOS-BUILD.md) |
| Web | [nexus-smarthome.pages.dev](https://nexus-smarthome.pages.dev) — tanıtım sitesi, hesap, indirme ve faturalandırma |

Windows ve macOS dosyaları imzasızdır. [SHA-256](https://github.com/Enard52/nexus-releases/releases/latest)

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
