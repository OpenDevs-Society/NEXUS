# Store listing

Ready-to-paste texts for Microsoft Store (Partner Center). Rewritten 2026-12-23 against the current app; re-check them
when a feature, plan or connector changes. Nothing here is submitted automatically.

Product ID: `9NKF7SWW5RSN` | Package Identity: `NEXUSSmartHome.NEXUSSmartHome`

Claims that must stay out: "zero latency", "100% offline", "no subscription", "no account", "absolute privacy",
TP-Link Tapo, Tuya, or "verified" for hardware that has no report in `docs/HARDWARE-VERIFICATION.md`.

---

## Before submitting

1. **Publish a release that contains the current fixes**, then build the package from that tag
   (`gh workflow run msix-store.yml --ref vX.Y.Z`).
2. **Reviewer test account** (Submission options → notes for certification). Sign-in is required, so certification fails
   without one. Enter the credentials in Partner Center only, never in this repository.
3. Notes for certification (paste as is, then add the account):

```
NEXUS controls smart home devices on the user's local network. Sign-in is required; a test account is provided below.
Without smart devices on the network the app shows empty states. To see devices, connect any Home Assistant server
under Add Device > Connect with Home Assistant.
The optional NEXUS+ subscription is sold on our website through Whop (a third-party payment provider), not through
Microsoft Store. All local device control works without it.
```

4. Privacy policy URL: `https://nexus-smarthome.pages.dev/privacy`
5. Website: `https://nexus-smarthome.pages.dev` | Support: `https://github.com/OpenDevs-Society/NEXUS/issues`
6. Category: Utilities & tools.

---

## Screenshots

`docs/store/screenshots/en` and `.../tr` (1920×1080), produced by the `store-shots.yml` workflow from a real Home
Assistant server running its built-in demo devices. Upload in file order.

| File                  | Caption (en-US)                                     | Açıklama (tr-TR)                                   |
| --------------------- | --------------------------------------------------- | -------------------------------------------------- |
| `01-home.png`         | Your home at a glance (Home Assistant demo devices) | Evinize tek bakış (Home Assistant örnek cihazları) |
| `02-light.png`        | Brightness, colour and light tone                   | Parlaklık, renk ve ışık tonu                       |
| `03-climate.png`      | Climate mode and target temperature                 | İklim modu ve hedef sıcaklık                       |
| `04-room-scenes.png`  | Scenes built from the devices in each room          | Her odadaki cihazlardan oluşan sahneler            |
| `05-leaving-home.png` | See what is still on before you leave               | Çıkmadan önce neyin açık kaldığını görün           |
| `06-add-device.png`   | Connect your own Home Assistant server              | Kendi Home Assistant sunucunuzu bağlayın           |
| `07-home-dark.png`    | Dark theme                                          | Koyu tema                                          |

---

## English (en-US)

### Product title

```
NEXUS Smart Home
```

### Short description (max 270 characters)

```
Control your smart home from your Windows PC. NEXUS talks to Shelly, Philips Hue, Tasmota, WLED, ESPHome, Home Assistant and more directly over your local network. Free for local control, no device limit. Account required.
```

### Description (max 10,000 characters)

```
NEXUS puts the smart devices in your home on one screen on your Windows PC.

Device commands go directly from your computer to your devices over your local network. There is no NEXUS hub to buy.

WHAT YOU CAN DO
• Turn lights, plugs and switches on and off, set brightness, colour and light tone
• Set climate mode and target temperature, move curtains and blinds, check locks, control media players and robot vacuums, where your device supports it
• Group devices into rooms and run room scenes
• Create schedules and sensor-triggered automations that run while NEXUS is running
• See power readings from devices that report them and export them as CSV or JSON
• Check what is still on before you leave home

WORKS WITH
Shelly (Gen1 and Plus/Pro), Philips Hue, Tasmota, WLED, ESPHome, Home Assistant, Nanoleaf, Sonoff (DIY mode), TP-Link Kasa, Yeelight, WiZ, LIFX, Govee (LAN API) and Wake-on-LAN. Some devices need local control switched on in the maker's app first.

HONEST ABOUT TESTING
The Home Assistant connection is checked automatically against the official Home Assistant server. The other connectors follow the makers' published protocols and are covered by automated tests, but have not all been confirmed on physical hardware yet. NEXUS tells you when a device cannot be reached; it does not pretend a command worked.

ACCOUNT AND PRIVACY
You need a free NEXUS account to use the app. Device passwords and tokens are stored encrypted with Windows data protection on your PC and are not uploaded. See the privacy policy for what your account stores.

FREE AND PAID
Local device control is free, with no device limit, and includes daily NEXUS AI credits. NEXUS AI and account sync need an internet connection. An optional NEXUS+ subscription adds more AI credits and cloud connections; it is sold on our website through a third-party payment provider, not through Microsoft Store. Current prices are on the website.
```

### Product features (max 20, 200 characters each)

```
Direct control of your devices over your local network
No NEXUS hub to buy and no device limit
Shelly, Hue, Tasmota, WLED, ESPHome, Home Assistant and more
Rooms and one-tap room scenes
Schedules and sensor-triggered automations
Light brightness, colour and tone controls
Climate, curtain, lock, media and vacuum controls on supported devices
Power readings with CSV and JSON export
Device passwords and tokens stored encrypted on your PC
NEXUS AI assistant with free daily credits (needs internet)
Light and dark themes
Runs in the system tray with Windows notifications
```

### Search terms (max 7)

```
smart home
home automation
home assistant
shelly
philips hue
tasmota wled
esphome
```

### What's new (max 1,500 characters)

```
• Large screens: pages use the space better, and headings and boxes side by side now line up
• Clearer, centred buttons and tidier spacing on phone, tablet and computer
• NEXUS AI answers now have a button to report a reply
• Movie mode also finds speakers and TVs with English names
• Translations: misplaced and garbled labels fixed, many more screens translated
• Buttons that had nothing to act on are now hidden
• Store version: updates and start with Windows are handled by Windows
• Damaged device pictures repaired
• Night preparation and summary pages now show your devices on the first open
```

---

## Türkçe (tr-TR)

### Ürün başlığı

```
NEXUS Smart Home
```

### Kısa açıklama (en fazla 270 karakter)

```
Akıllı evinizi Windows bilgisayarınızdan yönetin. NEXUS; Shelly, Philips Hue, Tasmota, WLED, ESPHome, Home Assistant ve daha fazlasıyla doğrudan yerel ağınızdan konuşur. Yerel kontrol ücretsiz, cihaz sınırı yok. Hesap gerekir.
```

### Açıklama (en fazla 10.000 karakter)

```
NEXUS, evinizdeki akıllı cihazları Windows bilgisayarınızda tek ekranda toplar.

Cihaz komutları bilgisayarınızdan cihazlarınıza doğrudan yerel ağınız üzerinden gider. Satın almanız gereken bir NEXUS köprüsü yoktur.

NELER YAPABİLİRSİNİZ
• Işık, priz ve anahtarları açıp kapatın; parlaklık, renk ve ışık tonunu ayarlayın
• Cihazınız destekliyorsa klima modu ve hedef sıcaklığı ayarlayın, perde ve panjurları hareket ettirin, kilitleri kontrol edin, medya oynatıcıları ve robot süpürgeleri yönetin
• Cihazları odalara ayırın, oda sahnelerini çalıştırın
• NEXUS açıkken çalışan zamanlı ve sensör tetiklemeli otomasyonlar kurun
• Güç ölçümü veren cihazların değerlerini görün, CSV ya da JSON olarak dışa aktarın
• Evden çıkmadan önce neyin açık kaldığını görün

UYUMLU SİSTEMLER
Shelly (Gen1 ve Plus/Pro), Philips Hue, Tasmota, WLED, ESPHome, Home Assistant, Nanoleaf, Sonoff (DIY modu), TP-Link Kasa, Yeelight, WiZ, LIFX, Govee (LAN API) ve Wake-on-LAN. Bazı cihazlarda önce üreticinin uygulamasından yerel kontrolü açmanız gerekir.

TEST DURUMU
Home Assistant bağlantısı resmî Home Assistant sunucusuna karşı otomatik olarak sınanır. Diğer bağlayıcılar üreticilerin yayımladığı protokollere göre yazılmış ve otomatik testlerden geçmiştir; hepsi henüz fiziksel cihazda doğrulanmadı. NEXUS bir cihaza ulaşamadığında bunu söyler; komut çalışmış gibi göstermez.

HESAP VE GİZLİLİK
Uygulamayı kullanmak için ücretsiz bir NEXUS hesabı gerekir. Cihaz şifreleri ve anahtarları bilgisayarınızda Windows veri korumasıyla şifreli saklanır ve yüklenmez. Hesabınızda nelerin tutulduğunu gizlilik politikasında görebilirsiniz.

ÜCRETSİZ VE ÜCRETLİ
Yerel cihaz kontrolü ücretsizdir, cihaz sınırı yoktur ve günlük NEXUS AI kredisi içerir. NEXUS AI ve hesap eşitlemesi internet ister. İsteğe bağlı NEXUS+ aboneliği daha fazla AI kredisi ve bulut bağlantıları ekler; Microsoft Store üzerinden değil, web sitemizde üçüncü taraf bir ödeme sağlayıcısı aracılığıyla satılır. Güncel fiyatlar web sitesindedir.
```

### Ürün özellikleri (en fazla 20 madde, her biri 200 karakter)

```
Cihazlarınızın yerel ağ üzerinden doğrudan kontrolü
Satın alınacak NEXUS köprüsü ve cihaz sınırı yok
Shelly, Hue, Tasmota, WLED, ESPHome, Home Assistant ve daha fazlası
Odalar ve tek dokunuşla oda sahneleri
Zamanlı ve sensör tetiklemeli otomasyonlar
Işık parlaklığı, renk ve ton ayarı
Destekleyen cihazlarda klima, perde, kilit, medya ve süpürge kontrolü
CSV ve JSON dışa aktarımlı güç ölçümleri
Cihaz şifreleri bilgisayarınızda şifreli saklanır
Günlük ücretsiz kredili NEXUS AI asistanı (internet ister)
Açık ve koyu tema
Sistem tepsisinde çalışır, Windows bildirimi gönderir
```

### Arama terimleri (en fazla 7)

```
akıllı ev
ev otomasyonu
home assistant
shelly
philips hue
tasmota wled
esphome
```

### Yenilikler (en fazla 1.500 karakter)

```
• Büyük ekranlarda sayfalar alanı daha iyi kullanıyor, yan yana başlık ve kutular aynı hizada
• Telefon, tablet ve bilgisayarda daha belirgin, ortalı düğmeler ve düzenli aralıklar
• NEXUS AI yanıtlarını bildirme düğmesi eklendi
• Film modu İngilizce adlı hoparlör ve televizyonları da buluyor
• Çeviriler: kaymış ve bozuk yazılar düzeltildi, çok daha fazla ekran çevrildi
• Yapacak bir şeyi olmayan düğmeler artık gizli
• Mağaza sürümünde güncellemeleri ve açılışta başlatmayı Windows yönetiyor
• Bozuk görünen cihaz resimleri onarıldı
• Gece hazırlığı ve özet sayfaları cihazlarınızı ilk açılışta gösteriyor
```
