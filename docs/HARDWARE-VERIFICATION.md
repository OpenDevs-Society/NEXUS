# Gerçek cihazla doğrulama durumu

Sürüm notlarına ve commit mesajına aynen taşınacak satır:

> Tuya (yerel, 3.3/3.4) ve TP-Link Tapo (KLAP / securePassthrough) bağlayıcıları gerçek cihazla doğrulanmadı.
> Paket biçimleri yayımlanmış belgelere (tinytuya, python-kasa) göre yazıldı ve `packages/web/src/lan-secure.test.ts` içinde
> kendi içinde sınanıyor; bu test donanım doğrulaması değildir.

Cihaz Ekle'deki şifreli cihaz adayı taraması (Tuya 6668 / MQTT 1883 kapısı açık adresleri listeler, hiçbir veri göndermez;
`secureScan` / `secureProbe`) da gerçek ağda denenmedi; `packages/web/src/lan-secure-scan.test.ts` sahte köprüyle sınar.

Siri kestirmesi (`nexus://run/<kimlik>`, iOS Kestirmeler "URL'leri Aç" → `cloud-sync.js` → `nexus-home.html?run=`)
gerçek iPhone'da denenmedi; yönlendirme `packages/web/src/cloud-sync.test.ts`, çalıştırma `run-item.test.ts` ile sınanır.
Apple Watch'tan doğrudan çalıştırma desteklenmiyor (ayrı bir watchOS uygulaması / App Intents derlemesi gerekir).

Doğrulama bekleyen bağlayıcılar: `tuya-local`, `tapo`. Gerçek bir cihaz eşleştirilip komut/durum okuması
başarılı olduğunda bu dosya güncellenir.

## Gerçek yazılımla doğrulananlar (fiziksel cihaz değil)

`.github/workflows/real-software.yml` → `scripts/verify-real-software.mjs` (haftada bir ve bağlayıcı her
değiştiğinde): bağlayıcı kodu resmi **Home Assistant** (kendi demo entegrasyonunun sanal varlıkları) ve
**Eclipse Mosquitto** konteynerlerine karşı çalışır. İlk tam geçiş 2026-12-23, Home Assistant 2026.12.3:
215 denetim, 0 hata.

- `homeassistant`: tanıma, jeton reddi, varlık listesi; ışık, priz, perde, klima, kilit, fan, nemlendirici,
  medya, süpürge ve sensör varlıklarında okuma ve komutlar.
- NEXUS → Home Assistant köprüsü (MQTT keşfi): lamba, priz, klima; iki yönlü komut ve çevrimdışı durumu.
- `mqtt`: broker oturumu ve parola reddi gerçek; Zigbee2MQTT cihazı belgesine göre **taklit** edildi.

Bu, aşağıdaki tablodaki "Doğrulandı" rozetini vermez: rozet yalnız fiziksel cihazla verilir.

ONVIF HTTP anlık görüntü bağlayıcısı da gerçek IP kamerayla doğrulanmadı. `packages/web/src/lan-onvif.test.ts`
kayıtlı SOAP zarflarını, bağımsız digest hesabını ve gerçek loopback HTTP/JPEG akışını sınar; bu donanım
doğrulaması değildir. RTSP canlı yayın ve HTTP Digest-only kimlik doğrulaması bu dilimde desteklenmez.

## Bağlayıcı tablosu

Uygulamadaki "Doğrulandı / Henüz doğrulanmadı" rozeti `src/app/supported-devices.js` içindeki grubun
`verified` alanından gelir. Alan yalnız aşağıdaki tabloda **Doğrulandı** satırı (tarih + cihaz modeli + kim
denedi) olduktan sonra `verified: true` yapılır. Paket testleri (`packages/web/src/lan-*.test.ts`) donanım
doğrulaması sayılmaz.

| Bağlayıcı (`protocol`) | Marka | Platform | Durum | Denenen cihaz / tarih |
| --- | --- | --- | --- | --- |
| `shelly` | Shelly Gen1 | tümü | Henüz doğrulanmadı | — |
| `shelly-rpc` | Shelly Plus / Pro | tümü | Henüz doğrulanmadı | — |
| `tasmota` | Tasmota | tümü | Henüz doğrulanmadı | — |
| `wled` | WLED | tümü | Henüz doğrulanmadı | — |
| `hue` | Philips Hue köprüsü | tümü | Henüz doğrulanmadı | — |
| `homeassistant` | Home Assistant | tümü | Henüz doğrulanmadı | — |
| `onvif` | ONVIF Camera | tümü | Henüz doğrulanmadı | — |
| `esphome` | ESPHome | tümü | Henüz doğrulanmadı | — |
| `nanoleaf` | Nanoleaf | tümü | Henüz doğrulanmadı | — |
| `sonoff` | Sonoff (DIY / LAN) | tümü | Henüz doğrulanmadı | — |
| `wol` | Wake-on-LAN | tümü | Henüz doğrulanmadı | — |
| `mqtt` | MQTT / Zigbee2MQTT | masaüstü | Henüz doğrulanmadı | — |
| `tapo` | TP-Link Tapo | masaüstü | Henüz doğrulanmadı | — |
| `kasa` | TP-Link Kasa | masaüstü | Henüz doğrulanmadı | — |
| `tuya-local` | Tuya (yerel) | masaüstü | Henüz doğrulanmadı | — |
| `yeelight` | Yeelight | masaüstü | Henüz doğrulanmadı | — |
| `wiz` | WiZ | masaüstü | Henüz doğrulanmadı | — |
| `lifx` | LIFX | masaüstü | Henüz doğrulanmadı | — |
| `govee` | Govee (LAN API) | masaüstü | Henüz doğrulanmadı | — |

## Topluluk doğrulama programı (sıfır bütçe)

Proje donanım satın almadan doğrulama yapar: cihazı olan herkes aşağıdaki akışla
rozetin gerçek kanıta dayanmasını sağlar. Satın alma, abonelik geliri oluşunca
yalnızca eksik aileleri doldurmak için kullanılır (bkz. ticari yol haritası).

1. **Cihazı eşleştir:** Cihaz Ekle ekranından cihazı ekle ve en az bir aç/kapat
   (varsa parlaklık/sıcaklık) komutunu çalıştır.
2. **Raporu aç:** [cihaz raporu şablonu](https://github.com/Enard52/NEXUS/issues/new?template=device_report.yml)
   ile modeli, firmware sürümünü, platformu (masaüstü/Android/web) ve komut
   sonuçlarını yaz. **IP adresi, parola, token gibi hiçbir gizli bilgiyi yazma.**
3. **Kanıtı ekle:** Uygulama içi hata günlüğünün (Ayarlar → Hata Raporu) kopyası
   veya ekran kaydı yeterli; komutun cihaza ulaştığı görünmeli.
4. **Rozet:** Rapor kabul edilirse yukarıdaki tabloya tarih + model + deneyen
   yazılır ve ilgili grubun `verified: true` alanı açılır. Rozet, tabloda
   "Doğrulandı" satırı olmadan asla açılmaz.
5. **Teşekkür:** Kabul edilen ilk doğrulamalar için proje sahibi, Whop üzerinden
   promosyon kodu ile ücretsiz NEXUS+ dönemi hediye edebilir (kodlar sahip
   tarafından üretilir; hediye, raporun içeriğine göre verilir ve rozetin
   koşulu değildir).

Öncelikli ihtiyaç (en çok kullanılan aileler): `shelly` (örn. Plug S), `tasmota`
(adreslenebilir priz), `wled`, `hue` (köprü), `kasa`, `mqtt` (broker + bir
Zigbee2MQTT cihazı). İkinci el cihaz da aynı kanıtı sağlar.

Fiziksel cihaz/test kullanıcısı bulunmadan çalıştırılabilen yazılım kontrolleri ve
bunların kanıt sınırları için bak: `docs/VIRTUAL-LAB.md`. Sanal laboratuvar sonuçları
bu dosyadaki gerçek cihaz doğrulama tablosunu değiştirmez.
