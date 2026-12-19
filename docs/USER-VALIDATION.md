# NEXUS kullanıcı ve cihaz doğrulama paketi

Son güncelleme: 2026-12-19. Bu belge yerel hazırlıktır; herhangi bir topluluğa mesaj gönderilmemiştir.

## Amaç ve dürüst başlangıç

Amaç “mümkün olan en çok indirme” değil, **gerçek bir kullanıcının ilk cihazını başarıyla kontrol etmesini** görmek. Mevcut kanıt durumumuz:

- Yazılım testleri yeşil; fakat `docs/COMPATIBILITY.md` içinde gerçek cihaz raporu yok.
- GitHub asset indirme sayıları tekil kullanıcı veya aktif kullanıcı değildir; updater ve tekrar indirmeler dahil olabilir.
- “Rakipler daha iyi olduğu için kimse bizi seçmiyor” henüz kanıtlanmış bir neden değil. Dağıtım, marka güveni, kurulum sürtünmesi ve özellik eksikliği ayrı hipotezlerdir; görüşmelerle ayrıştırılmalıdır.

## Kullanıcıyı senin bulmanı beklemeyen kanal planı

Önce yalnızca üç kanal seç; her yere aynı duyuruyu yapıştırma. Her paylaşımdan önce güncel kuralları ve self-promotion uygunluğunu kontrol et.

| Öncelik | Aday kanal                                                                                                                                                       | Neden uygun                                                                                          | Yapılacak iş                                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1       | [Home Assistant Community — Share your Projects](https://community.home-assistant.io/c/projects/9)                                                               | NEXUS’un Home Assistant köprüsü var; gerçek ev testi isteyen proje paylaşımları bu alanda görülüyor. | “HA kullanıcısıysan köprüyü test eder misin?” diyen İngilizce çağrıyı paylaş. HA’den daha iyi olduğumuzu iddia etme.              |
| 2       | [Shelly Community — General](https://community.shelly.cloud/forum/69-general/)                                                                                   | Doğrudan Shelly bağlayıcımız var ve cihaz sahipleri spesifik geri bildirim verebilir.                | Shelly modelini soran kısa çağrıyı paylaş; önce forum kurallarını oku.                                                            |
| 3       | [hasforum.tr](https://hasforum.tr/) veya [DonanımHaber Home Assistant konusu](https://forum.donanimhaber.com/home-assistant-ve-akilli-evler-ana-konu--151020627) | Türkçe cihaz sahiplerine ulaşma ihtimali var.                                                        | Önce moderatörlere/kurallara sor. DonanımHaber’de doğrudan reklam yasağı bulunduğundan uygun proje konusu olmadan paylaşım yapma. |
| 4       | [r/homeautomation](https://www.reddit.com/r/homeautomation/) veya [r/selfhosted](https://www.reddit.com/r/selfhosted/)                                           | Local-first ve self-hosted kitleye ulaşır.                                                           | Subreddit’in self-promotion kurallarını kontrol et; tek ve dürüst bir beta çağrısı yap, tekrar post atma.                         |
| 5       | [Shelly Türkiye YouTube](https://www.youtube.com/@ShellyTurkiye) ve benzer küçük üreticiler                                                                      | Cihaz gösterimi ve güven oluşturabilir.                                                              | Yorum spam’i yerine tek, kişiselleştirilmiş iş birliği/test mesajı gönder. Olumlu inceleme şartı koyma.                           |

Kurallar değişebilir. Kaynaklar: [Home Assistant guidelines](https://community.home-assistant.io/guidelines), [DonanımHaber forum kuralları](https://forum.donanimhaber.com/forum-kurallari--117386117). Paylaşım anında yeniden kontrol edilmelidir.

## Kişisel davet mesajı

Toplu liste yerine beş kişiye ayrı ayrı, cihazını bildiğin için yaz:

> Merhaba <AD>, <CİHAZ MODELİ> kullandığını görmüştüm. NEXUS’ta bu cihaz için yerel bağlayıcı var ama henüz gerçek cihaz raporu yok. 15 dakikanı ayırıp cihazı ekleyip bir aç/kapat ve durum okuması dener misin? Sonucu “çalıştı / kısmen / çalışmadı” olarak şu forma yazman yeterli: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml. Şifre, token veya IP adresi istemiyorum. Olumsuz sonuç da çok değerli; raporunu düzelteceğim işe göre kullanacağız.

## Gönüllü cihaz testi çağrısı

> NEXUS’un public beta sürecinde **Shelly, Tasmota, WLED, ESPHome veya Home Assistant** cihazı olan gönüllüler arıyoruz. Otomatik protokol testlerimiz var; fakat çoğu bağlayıcı henüz gerçek donanımda doğrulanmadı. Sizden istediğimiz yaklaşık 15 dakika: cihazı ekleyin, durumunu okuyun, bir aç/kapat komutu deneyin ve sonucu bildirin. “Kısmen çalıştı” ve “çalışmadı” raporları da doğrulama kaydını iyileştirir. Parola, yerel anahtar, token, hesap e-postası veya IP adresi paylaşmayın. Form: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml.

## Test formu

Hazır GitHub formunu kullan:

**Device test report:** https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml

Formda şu alanlar bulunmalı:

- Marka ve tam model; firmware/hardware sürümü (biliniyorsa)
- NEXUS sürümü ve platform
- Kullanılan bağlayıcı
- Genel sonuç: çalıştı / kısmen / çalışmadı
- Eşleştirme, durum okuma, aç/kapat, parlaklık/renk, sensör, enerji ve otomasyon sonuçları
- Yapılan adım, beklenen sonuç, gözlemlenen sonuç ve hata mesajı

IP adresi, parola, yerel anahtar, token veya hesap e-postası **istenmemelidir**. Takip için GitHub issue sahibi yeterlidir; ayrıca kişisel telefon/adres toplanmamalıdır.

## Görüşme soruları

Kullanıcıya ekranı göstermeden önce:

1. Son akıllı cihaz kurulumunda hangi uygulamayı kullandın? En çok nerede zorlandın?
2. Yeni bir uygulamaya geçmeni sağlayacak tek şey ne olurdu?
3. Mevcut uygulanda seni en çok sinirlendiren nedir?
4. Yerel ağdan kontrol ve bulut senkronu senin için ne kadar önemli?
5. Temel cihaz kontrolü için ücret öder misin? Hangi gelişmiş özellik için ödersin?

Sonra sadece izle:

6. “Bu sayfada ilk cihazını eklemeye çalış; ben yardımcı olmayacağım, düşüncelerini sesli söyleyebilirsin.”
7. Takıldığı her adımı ve hata mesajını not et; yönlendirme yapma.
8. Sonunda “Bu deneyimi 10 üzerinden kaç puanırsın ve neden?” diye sor.

## Ölçülecek metrikler

| Metrik              | Tanım                                                          | Vanity metric değil                                          |
| ------------------- | -------------------------------------------------------------- | ------------------------------------------------------------ |
| Aktivasyon          | İlk cihaz eklenip en az bir komut başarıyla tamamlandığında    | Evet                                                         |
| Kurulum süresi      | İndirmeden ilk başarılı komuta kadar geçen süre                | Evet                                                         |
| Komut başarı oranı  | Başarılı cihaz komutları / denenen cihaz komutları             | Evet                                                         |
| 7. gün dönüşü       | Aktivasyondan 7 gün sonra uygulamayı yeniden kullanan hesaplar | Evet                                                         |
| Kurulum terk nedeni | Kullanıcının takıldığı adım ve hata mesajı                     | Evet                                                         |
| Cihaz raporu        | Model/firmware içeren works/partly/fails raporları             | Evet                                                         |
| Asset indirme       | GitHub downloadCount                                           | Tekil kullanıcı değildir; tek başına başarı metriği değildir |
| Star/takipçi        | GitHub veya sosyal medya sayısı                                | Tek başına aktivasyon veya gelir kanıtı değildir             |

## Kayıt şablonu

| Tarih | Kanal | Cihaz/model | Platform | Aktivasyon | İlk komut süresi | Sonuç | Tekrar eden sorun | Sonraki iş |
| ----- | ----- | ----------- | -------- | ---------- | ---------------- | ----- | ----------------- | ---------- |
|       |       |             |          |            |                  |       |                   |            |

## Rapor geldikten sonra

1. Teşekkür et ve gerekiyorsa aynı adımları tekrar üret.
2. Sonucu model/firmware ile `docs/HARDWARE-VERIFICATION.md` ve `docs/COMPATIBILITY.md` içine işle.
3. Yalnızca gerçek rapor olan bağlayıcıyı “verified” işaretle; simulated testle rozet açma.
4. Olumsuz raporu saklama veya kullanıcıyı olumlu yorum için zorlama.
5. Yanıt gelmezse aynı mesajı defalarca gönderme; hedefi, cihazı ve ricayı değiştir. Ücretli teşvik ancak sahibinin ayrıca onayladığı, olumlu yorum şartı olmayan bir bütçeyle düşünülür.
