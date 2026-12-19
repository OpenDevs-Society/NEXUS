# NEXUS sanal cihaz laboratuvarı

Bu belge, test kullanıcısı veya fiziksel cihaz bulunmadan çalıştırılabilen **yazılım doğrulama** katmanını açıklar.

> **Sınır:** Buradaki cihazlar gerçek donanım değildir. Yerel `127.0.0.1` HTTP sunucuları, yayımlanmış protokol biçimlerine göre test yanıtı verir. Sonuçlar `docs/COMPATIBILITY.md` içindeki “Verified on real hardware” alanını değiştirmez ve gerçek cihaz desteği iddiası yerine geçmez. Popülerlik, elde tutma ve gerçek kurulum deneyimi de bu testlerle ölçülmez.

## Komutlar

Repo kökünden:

```sh
pnpm verify:virtual-lab
pnpm verify:lan-e2e
pnpm typecheck
```

- `verify:virtual-lab`: Gerçek `src/app/lan-connectors.js` kodunu Node fetch ile yerel HTTP sunucularına karşı çalıştırır.
- `verify:lan-e2e`: Tarayıcıda `device-controls.js` + `lan-connectors.js` akışını yerel sahte Shelly ile uçtan uca sınar.
- E2E scripti `NEXUS_CHROME_PATH` veya `CHROME_PATH` değişkenini, ardından sistemdeki Chrome/Edge kurulumunu, son olarak Playwright Chromium'ı kullanır. Tarayıcı indirmek gerekiyorsa disk alanı gerekir.

## Kapsam

| Alan           | Sanal laboratuvarda sınanan davranış                                                           |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Shelly Gen1    | Keşif, `/status` okuma, `/relay/0` aç/kapat, güç değeri                                        |
| Tasmota        | `Status 0`, `Status 11`, `Power On/Off` komut biçimi ve durum dönüşümü                         |
| WLED           | `/json/info`, efekt/preset keşfi, `/json/state` okuma ve parlaklık POST gövdesi                |
| ESPHome        | Web server imzası, entity çıkarımı, durum okuma ve ışık aç/kapat POST'u                        |
| Home Assistant | Varlık listesi, Bearer yetkisi, durum okuma ve servis çağrısı                                  |
| Hata yönetimi  | HTTP 500, bozuk JSON, HA 401, çevrimdışı uç, yanıt zaman aşımı                                 |
| Güvenlik       | Genel internet adresine komut göndermeden `not-lan` engeli                                     |
| Tarayıcı E2E   | Komutun yerel uca ulaşması, hata durumunda başarı gösterilmemesi, canlı durum ve LAN allowlist |

## Bu çalışma oturumundaki sonuçlar

- `pnpm verify:virtual-lab`: **11/11 geçti**.
- `pnpm verify:lan-e2e`: **10/10 geçti**.
- Yeni laboratuvar + 17 mevcut LAN test dosyası: **187/187 geçti** (18 dosya).
- `pnpm typecheck`: **geçti**.
- Hedefli regression dosyaları (`error-log`, `connector-matrix`, `i18n-coverage`, `cloud-sync`, `sw-version`): **101/101 geçti**.
- `pnpm audit:i18n:coverage`: **1192/1192 metin, %100; 0 yinelenen anahtar**.
- Yeni laboratuvar ve error-log testlerinin Prettier kontrolü: **geçti**.

Bu sayılar yalnızca belirtilen komutların o çalıştırmadaki sonucudur; gerçek donanım veya gerçek kullanıcı kanıtı değildir.

### Tam suite sonucu

Son `pnpm test` çalıştırması **2726/2726 test ve 159/159 dosya geçti** ile sonuçlandı. Önceki hatalar kapatıldı: error-log testinin anonim raporlama opt-in'i açıkça kuruldu; `docs/CONNECTORS.md` mevcut katalogdan yeniden üretildi; 34 eksik İngilizce metin eklendi; Android'in ignore'lı generated `cloud-sync.js` kopyası tek kaynakla eşitlendi. Son iki WIP hatası için production HTML/JS tarafından referanslanmayan ve mevcut toast API'siyle çakışan prototype dosyaları silinmek yerine `prototypes/ux-v2/` altına arşivlendi; kök README/CHANGELOG'daki doğrulanmamış yayın iddiaları geri alındı. Production `theme.js` toast implementasyonu değiştirilmedi. Arşiv, production özelliği veya gerçek cihaz/kullanıcı kanıtı değildir; durum ve entegrasyon şartları `prototypes/ux-v2/README.md` içinde belgelenir. Sanal laboratuvar dosyası matrix taramasına dahil edilmemesi için `virtual-lab.test.ts` adıyla tutulur.

## Gerçek doğrulama için kalan iş

`docs/COMPATIBILITY.md` ve `docs/HARDWARE-VERIFICATION.md` güncel durumu tutar. Bu çalışma sırasında hiçbir bağlayıcı için gerçek cihaz raporu eklenmedi; dolayısıyla “doğrulandı” rozeti açılmamalıdır.

En küçük anlamlı fiziksel doğrulama seti:

1. Bir Shelly Gen1 veya Shelly Plus/Pro cihazı: keşif, aç/kapat, durum ve elektrik kesintisi sonrası davranış.
2. Tasmota yüklü bir priz/röle: `Status` ve `Power` komutları.
3. ESP32 + WLED veya ESPHome cihazı: JSON/HTTP yanıtları ve ışık kontrolü.
4. Mümkünse yerel Home Assistant örneği: uzun ömürlü token, varlık keşfi ve servis çağrısı.
5. Her cihaz için aynı ağda masaüstü ve mümkünse Android/web; cihaz modeli, firmware, tarih, komut sonucu ve hata günlüğü kaydı.

Cihaz raporu gönderirken IP adresi, parola, yerel anahtar, token veya hesap e-postası paylaşılmamalıdır. Gerçek cihaz raporu geldikten sonra ancak `docs/HARDWARE-VERIFICATION.md` içindeki tablo güncellenir ve ilgili `verified` alanı açılabilir.

## Test kullanıcısı bulunamadığında yapılabilecekler

- Sanal laboratuvarı CI ve her bağlayıcı değişikliğinde çalıştırmak.
- Yeni protokol/pratik cihaz yanıtları eklendikçe buraya regresyon senaryosu eklemek.
- Düşük maliyetli cihaz kiti ve ödünç cihaz planı hazırlamak; satın alma ayrıca proje sahibinin onayına tabidir.
- Cihazı olan gönüllüler için ilan metni ve test formu hazırlamak; dışarıya paylaşım ayrıca onay gerektirir.
- Gerçek kullanıcı olmadan “popüler oluruz” veya “elde tutma şöyledir” sonucu üretmemek.

## Yerel cihaz kiti ve gönüllü çağrısı taslağı

Aşağıdaki plan yalnızca yerel bir hazırlıktır; cihaz satın alınmadı, ilan paylaşılmadı ve gönüllü yanıtı toplanmadı.

### Öncelik sırası

1. **Shelly Plug S veya Shelly Plus:** Yerel HTTP/RPC akışını en az değişkenle sınar; ilk doğrulama adayı.
2. **Tasmota yüklü priz/röle:** `Status` ve `Power` komutlarını gerçek firmware üzerinde sınar. Ödünç veya ikinci el cihaz da kabul edilir.
3. **ESP32 + WLED veya ESPHome:** JSON/HTTP ışık kontrolünü ve durum okumayı kapsar.
4. **Mevcut bir Home Assistant örneği:** Yeni donanım gerektirmeden varlık keşfi, token ve servis çağrılarını sınar. Token rapora değil, yalnızca test ortamına girer.
5. **Sonraki tur:** Hue köprüsü, Kasa/Tapo, MQTT/Zigbee2MQTT ve UDP/TCP gerektiren diğer aileler. Bunları ilk küçük kitte zorunlu tutma.

Satın alma kararı öncesinde güncel fiyat ve kargo araştırması ayrıca yapılmalıdır; bu belgeye tahmini fiyat yazılmamıştır.

### Gönüllü test formu alanları

- Cihaz markası, tam model ve firmware sürümü
- NEXUS sürümü ve test edilen platform (masaüstü/Android/web)
- Bağlayıcı/protocol ve cihazın aynı ağda olup olmadığı
- Yapılan adımlar, beklenen sonuç ve gözlemlenen sonuç
- Tarih/saat, hata mesajı ve varsa anonimleştirilmiş ekran kaydı/günlük
- Gönüllünün raporun compatibility kaydında model/firmware adıyla paylaşılmasına onayı

IP adresi, parola, yerel anahtar, token, hesap e-postası veya ev ağının hassas ayrıntıları istenmemelidir.

### Paylaşılmamış çağrı metni taslağı

> NEXUS, cihazları yerel ağdan kontrol eden bir akıllı ev uygulaması. Shelly, Tasmota, WLED, ESPHome veya Home Assistant cihazınız varsa küçük bir uyumluluk testine gönüllü olabilir misiniz? Test yaklaşık 20–30 dakika sürer; cihazı aç/kapatma, durum okuma ve varsa parlaklık kontrolünü kapsar. IP adresi, parola, token veya hesap bilginizi paylaşmanız gerekmez. Sonuç yalnızca cihaz modeli, firmware ve komut davranışıyla compatibility kaydına eklenir; yayınlanmadan önce sizin onayınız alınır.

## Bilinen ortam notu

Oturumun başında Windows `C:` sürücüsünde yaklaşık **0,03 GB**, `D:` sürücüsünde yaklaşık **0,87 GB** boş alan vardı; Playwright Chromium indirmesi bu nedenle tamamlanamadı ve E2E kurulu Chrome ile çalıştırıldı. Ayrı onaylanan disk temizliği sonrasında son kontrolde `C:` yaklaşık **25,34 GB**, `D:` yaklaşık **0,87 GB** boş alan gösterdi. Temizlik yalnızca bilinen cache/temp öğelerini kapsadı; proje WIP dosyaları ve uygulama verileri silinmedi.
