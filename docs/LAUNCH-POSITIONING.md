# NEXUS public beta konumlandırma ve yayın planı

Son güncelleme: 2026-12-19. `v1.0.62` direct beta adayının yerel gate’leri tamamlanmıştır; tag/release henüz oluşturulmamıştır. Site deploy’u, topluluk paylaşımı veya Store başvurusu yapılmamıştır.

## Karar

Kullanıcı bulmayı yayın için ön şart yapmayalım. Önce **dürüst bir direct public beta** yayınlayıp cihaz bazlı test çağrısını dağıtalım. Microsoft Store/Google Play/App Store başvurusu ve geniş çaplı launch ise gerçek kurulum, cihaz raporu ve aktivasyon kanıtı sonrasında gelsin.

Bunun iki şartı var:

1. Yayınlanacak kurulum dosyası ve destek yolu gerçekten test edilmeli.
2. Site/Store metinleri mevcut kanıtı aşmamalı.

## Eldeki kanıt

Commit `e2a37dc` itibarıyla tam suite **2726/2726**, typecheck ve E2E **10/10** geçti. Repo public. `v1.0.61` release’ında Windows, Linux, macOS ve Android asset’leri bulunuyor.

`v1.0.62` adayında son kontrol **2730/2730 test** ve typecheck ile geçti. Windows x64/ARM64 payload’ları, izole temiz kurulum ve uygulama başlangıcı doğrulandı; installer SHA-256 `3AA0675C190965B469A0338CC791571FAA8AEBF04F0A793C910FD524EABC163B`. Android; Capacitor 9.2.0, AGP 9.4.1, Gradle 9.8.2 ve API 37 ile derlendi. APK v2 imzası, `versionCode 10062`, `versionName 1.0.62`, `ACCESS_LOCAL_NETWORK` izni ve paket içi web asset hash’leri doğrulandı; APK SHA-256 `D1F3D172B7DB40200CAC7F462C58B04E71881E41A1E74F40B8A22601E0FB7A3C`. Fiziksel Android cihaz kurulumu yapılmadı.

2026-12-19 kontrolünde GitHub’ın bildirdiği asset `downloadCount` değerleri:

| Asset                        | downloadCount | Nasıl okunmalı                                     |
| ---------------------------- | ------------: | -------------------------------------------------- |
| `NEXUS-Setup.exe`            |           127 | Tekil Windows kullanıcısı değildir                 |
| `NEXUS-Android.apk`          |           130 | Tekil Android kullanıcısı veya aktivasyon değildir |
| `NEXUS-linux.AppImage`       |           826 | Updater/tekrar indirme dahil olabilir              |
| `NEXUS-linux.deb`            |           821 | Updater/tekrar indirme dahil olabilir              |
| `NEXUS-linux-arm64.AppImage` |             9 | Tekil kullanıcı değildir                           |
| `NEXUS-mac.dmg`              |             3 | Tekil kullanıcı değildir                           |
| `NEXUS-mac.zip`              |             4 | Tekil kullanıcı değildir                           |

Bu sayılar sıfır ilgi olmadığını gösterebilir; fakat **aktivasyon, elde tutma veya gelir kanıtı değildir**. Öncelik daha çok indirme sayısı değil, ilk başarılı cihaz komutu ve 7. gün dönüşü olmalıdır.

`docs/COMPATIBILITY.md` içinde hâlâ gerçek cihaz raporu yok. Bu nedenle “doğrulanmış geniş cihaz desteği” iddiası kullanılamaz.

## Önerilen ana mesaj

Rakipleri özellik sayısında geçtiğimizi iddia etmeyelim. Tek ve doğrulanabilir vaat:

> **Desteklenen cihaz komutların ev ağında kalsın. Hangi cihazların gerçekten test edildiğini açıkça gösterelim.**

Uygulama için hesap gerektiğini gizlemeyelim. Hesap/cloud sync ile cihaz komutunun yerel ağda kalması ayrı konulardır.

### Türkçe hero taslağı

- **Eyebrow:** `Public beta · Yerel ağdan cihaz kontrolü`
- **Başlık:** `Cihazlarınla doğrudan konuş.`
- **Lead:** `NEXUS; desteklenen Shelly, Tasmota, WLED, ESPHome, Hue ve Home Assistant cihazlarına ev ağından komut gönderir. Uygulama için hesap gerekir; desteklenen cihaz komutları yerel ağda kalır. Beta sürecinde hangi modellerin gerçek cihazla doğrulandığını açıkça gösteririz.`
- **Birincil CTA:** `Public beta'yı indir`
- **İkincil CTA:** `Cihazımla test etmek istiyorum`
- **Güven satırları:** `Temel yerel kontrol ücretsiz` · `Uygulama için hesap gerekli` · `Gerçek cihaz raporları açık`

### English hero draft

- **Eyebrow:** `Public beta · Local-network device control`
- **Headline:** `Talk directly to your devices.`
- **Lead:** `NEXUS sends commands to supported Shelly, Tasmota, WLED, ESPHome, Hue and Home Assistant devices over your own network. An account is required for the app and cloud sync; supported device commands stay on your LAN. During beta, we publish which models have actually been verified on real hardware.`
- **Primary CTA:** `Download public beta`
- **Secondary CTA:** `Test it with my device`
- **Trust lines:** `Core local control is free` · `Account required` · `Public hardware reports`

Bu metinler henüz `scripts/site-content.*` dosyalarına uygulanmamıştır. Diğer dillere yaymadan önce İngilizce ve Türkçe kaynak metin birlikte gözden geçirilmelidir.

## Yayın öncesi düzeltilmesi gereken iddialar

| Yer                                        | Sorun                                                                                                                 | Yapılacak iş                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `docs/FAQ.md`                              | “Hesapsız çalışır” diyor; `src/app/auth.js` ise preview dışında auth guard uyguluyor. Site “hesap gerekli” diyor.     | FAQ bu paketle kaynak davranışa göre düzeltilir.                                       |
| `scripts/site-content.en.mjs` ve `.tr.mjs` | Açıklamada iOS geçiyor; release’da iOS asset’i yok. macOS asset’leri var fakat download kartları macOS’u göstermiyor. | Platform listesini gerçek asset ve kurulum kanıtına göre hizala.                       |
| Aynı site metinleri                        | “Dakikalar içinde bağlan”, “tüm otomasyonlar internet kesilse de çalışır” gibi ölçülmemiş genellemeler var.           | Desteklenen LAN komutlarıyla sınırla; kurulum süresini gerçek kullanıcıyla ölç.        |
| `docs/STORE-LISTING.md`                    | “Zero latency”, “sub-millisecond”, “100% offline”, mutlak gizlilik ve bazı platform iddiaları var.                    | Bu taslak olduğu gibi Store’a gönderilmemeli; kanıtlanan ifadelerle yeniden yazılmalı. |
| `docs/OSS-LAUNCH-PLAN.md`                  | Repo hâlâ private gibi duran eski durum notları var.                                                                  | Tarihi plan olarak işaretle; güncel gate için bu belgeyi kullan.                       |

## Demo senaryosu — yalnızca gerçek cihazla

Amaç parlak bir ürün videosu değil, güven oluşturan kanıt.

1. **0–5 sn:** Fiziksel cihazı, marka/modeli ve mümkünse firmware sürümünü göster.
2. **5–12 sn:** NEXUS sürümünü ve platformu göster.
3. **12–25 sn:** Cihazı ekle; keşif veya manuel IP adımını olduğu gibi göster.
4. **25–40 sn:** Uygulamadan aç/kapat; fiziksel cihazın gerçek tepkisini kesintisiz göster.
5. **40–50 sn:** Cihazdan durumu geri oku.
6. **50–60 sn:** Model/firmware ile rapor formunu göster: `Cihazımla test etmek istiyorum`.

Hata olursa hatayı da göster; başarılı gibi kurgulama. IP, parola, token veya hesap e-postası ekranda olmamalı.

**Gerçek cihaz yoksa gerçek cihaz demosu yayınlama.** Simulated virtual-lab sonucunu pazarlama kanıtı yapma. Geçici olarak yalnızca gerçek uygulama ekran görüntüsü kullanılabilir; altına `Arayüz görüntüsü — gerçek cihaz doğrulaması değildir` notu konmalıdır.

## Yayın gate’leri

| Gate                           | Durum       | Kanıt / kalan iş                                                                         |
| ------------------------------ | ----------- | ---------------------------------------------------------------------------------------- |
| Yazılım testleri               | ✅          | `v1.0.62` adayı: 2730/2730, typecheck                                                    |
| Public repo                    | ✅          | `OpenDevs-Society/NEXUS` public                                                          |
| Release asset’leri var         | ⬜          | `v1.0.61` mevcut; `v1.0.62` CI asset’leri indirilip exact biçimde doğrulanacak           |
| Temiz kurulum (Windows)        | ✅          | Final installer izole dizine kuruldu; payload, sürüm ve uygulama başlangıcı geçti        |
| Android cihaz kurulumu         | ⬜          | İmzalı APK ve paket içeriği doğrulandı; fiziksel cihaz/emulator kurulumu yapılmadı       |
| SHA-256 eşleşmesi              | 🟡 yerel    | Yerel Windows/Android binary hash’leri alındı; release checksum karşılaştırması bekliyor |
| Gerçek cihaz raporu            | ⬜          | Henüz rapor yok; beta etiketi ve compatibility metni bunu açıkça söylemeli               |
| Hesap/platform/iddia metinleri | 🟡 kısmi    | FAQ düzeltildi; site ve Store metinleri ayrıca uygulanmalı                               |
| Destek yolu                    | ✅          | TEST ticket `7ba0d495-1877-4985-b1c3-2f3eae39bdfd`: `ok:true`, `mailSent:true`           |
| Kullanıcı bulma paketi         | ✅ yerel    | `USER-VALIDATION.md` ve `OUTREACH-DRAFTS.md` hazır; hiçbir yere gönderilmedi             |
| Store başvurusu                | ⛔ şimdilik | Yukarıdaki P0 kontrolleri ve gerçek kullanım kanıtı olmadan gönderme                     |

## Dışarı açılacak işler için ayrı onay gerekir

- Site içerik değişikliği ve deploy
- Yeni tag/release ve binary yükleme (bu oturumda yalnızca `v1.0.62` direct beta için onaylandı)
- Topluluk/Reddit/Discord/YouTube mesajları
- Store başvurusu
- Ücretli veya NEXUS+ kodlu teşvik programı

Önerilen ilk dış adım: **P0 kurulum/checksum/metin/destek kontrolleri tamamlandıktan sonra direct public beta release + cihaz raporu CTA’sı.** Store bunu izlemeli, önce gelmemeli.
