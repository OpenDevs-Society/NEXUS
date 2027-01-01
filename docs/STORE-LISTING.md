# Store listing

Ready-to-paste texts for Microsoft Store (Partner Center). Updated for 1.0.84. Re-check them when a feature, plan or connector changes. Nothing here is submitted automatically.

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

`docs/store/screenshots/en` and `.../tr` (1920×1080), captured with simulated Home Assistant responses via
`node scripts/store-shots.mjs --sample`. The default workflow uses a live demo server. Upload in file order.

| File                  | Caption (en-US)                                     | Açıklama (tr-TR)                                   |
| --------------------- | --------------------------------------------------- | -------------------------------------------------- |
| `01-home.png`         | Your home at a glance (sample devices)              | Evinize tek bakış (örnek cihazlar)                 |
| `02-light.png`        | Brightness, colour and light tone                   | Parlaklık, renk ve ışık tonu                       |
| `03-climate.png`      | Climate mode and target temperature                 | İklim modu ve hedef sıcaklık                       |
| `04-room-scenes.png`  | Scenes built from the devices in each room          | Her odadaki cihazlardan oluşan sahneler            |
| `05-leaving-home.png` | See what is still on before you leave               | Çıkmadan önce neyin açık kaldığını görün           |
| `06-add-device.png`   | Connect your own Home Assistant server              | Kendi Home Assistant sunucunuzu bağlayın           |
| `07-home-dark.png`    | Dark theme                                          | Koyu tema                                          |
| `08-smart.png`        | Smart apps, shortcuts and automations               | Akıllı uygulamalar, kısayollar ve otomasyonlar      |
| `09-lighting.png`     | Manage lighting by room                            | Aydınlatmayı odaya göre yönetin                    |
| `10-settings.png`     | Personalize NEXUS in Settings                       | Ayarlardan NEXUS’u kişiselleştirin                 |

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

DEVICE COMPATIBILITY
Available controls depend on the model, firmware and local access settings. NEXUS shows when a device is unreachable so you can distinguish a lost connection from a device that is off.

ACCOUNT AND PRIVACY
You need a free NEXUS account to use the app. Device passwords and tokens are stored encrypted with Windows data protection on your PC and are not uploaded. See the privacy policy for what your account stores.

FREE AND PAID
A free account includes unlimited local devices and 30 NEXUS AI replies per day. Cloud AI and account sync need an internet connection. NEXUS AI replies are written by generative AI, and you can report any reply from inside the app. An optional NEXUS+ subscription includes 2,000 monthly replies and supported cloud connections. A third-party payment provider handles purchases on our website. Microsoft Store does not process these payments. Current prices are on the website.
```

### Product features (max 20, 200 characters each)

```
Direct control of your devices over your local network
Unlimited devices and rooms with a free account
Shelly, Hue, Tasmota, WLED, ESPHome, Home Assistant and more
Rooms and one-tap room scenes
Schedules and sensor-triggered automations
Light brightness, colour and tone controls
Climate, curtain, lock, media and vacuum controls on supported devices
Power readings with CSV and JSON export
Device passwords and tokens stored encrypted on your PC
30 free NEXUS AI replies per day with an internet connection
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
• Fixed a sign-in error when checking two-step verification.
• Incomplete device pairings now appear in Add Device, separate from home counts and scene choices.
• Wake-on-LAN devices offer a wake action. Scenes distinguish devices with the same name in different rooms.
• After signing in with Google, the browser directs you back to NEXUS and shows how to close the tab if it stays open.
• Compact favorites leave more room for device controls on the home screen.
• Devices keep their rooms, even when two lights have the same name.
• The home summary distinguishes disconnected devices from devices that are off.
• The selected Smart tab now has a solid blue background. Extra spacing separates Quick shortcuts from the buttons below.
• Room names are easier to read, with a separate badge showing the number of devices in each room.
```

---

## Türkçe (tr-TR)

### Ürün başlığı

```
NEXUS Smart Home
```

### Kısa açıklama (en fazla 270 karakter)

```
Işıkları, prizleri ve perdeleri Windows bilgisayarınızdan yönetin. Shelly, Philips Hue, Home Assistant ve diğer uyumlu cihazları ev ağınız üzerinden bağlayın. Ücretsiz hesapla sınırsız sayıda cihaz ekleyebilirsiniz.
```

### Açıklama (en fazla 10.000 karakter)

```
NEXUS, evinizdeki akıllı cihazları Windows bilgisayarınızda tek ekranda toplar.

Yerel komutlar bilgisayarınızdan ev ağınızdaki uyumlu cihazlara doğrudan ulaşır.

NELER YAPABİLİRSİNİZ
• Işık, priz ve anahtarları açıp kapatın; parlaklık, renk ve ışık tonunu ayarlayın
• Cihazınız destekliyorsa klima modu ve hedef sıcaklığı ayarlayın, perde ve panjurları hareket ettirin, kilitleri kontrol edin, medya oynatıcıları ve robot süpürgeleri yönetin
• Cihazları odalara ayırın, oda sahnelerini çalıştırın
• NEXUS açıkken çalışan zamanlı ve sensör tetiklemeli otomasyonlar kurun
• Güç ölçümü veren cihazların değerlerini görün, CSV ya da JSON olarak dışa aktarın
• Evden çıkmadan önce neyin açık kaldığını görün

UYUMLU SİSTEMLER
Shelly (Gen1 ve Plus/Pro), Philips Hue, Tasmota, WLED, ESPHome, Home Assistant, Nanoleaf, Sonoff (DIY modu), TP-Link Kasa, Yeelight, WiZ, LIFX, Govee (LAN API) ve Wake-on-LAN. Bazı cihazlarda önce üreticinin uygulamasından yerel kontrolü açmanız gerekir.

CİHAZ UYUMLULUĞU
Kullanabileceğiniz özellikler modele, cihaz yazılımına ve yerel erişim ayarlarına göre değişir. NEXUS bağlantı durumunu gösterir. Böylece hangi cihazın kapalı olduğunu ve hangisine ulaşılamadığını ayırt edebilirsiniz.

HESAP VE GİZLİLİK
Uygulamayı kullanmak için ücretsiz bir NEXUS hesabı gerekir. Cihaz şifreleri ve anahtarları bilgisayarınızda Windows veri korumasıyla şifreli saklanır ve yüklenmez. Hesabınızda nelerin tutulduğunu gizlilik politikasında görebilirsiniz.

ÜCRETSİZ VE ÜCRETLİ
Ücretsiz hesapla sınırsız cihaz yönetebilir ve günde 30 NEXUS AI yanıtı alabilirsiniz. Bulut tabanlı AI ve hesap eşitleme için internet gerekir. NEXUS AI yanıtlarını üretken yapay zekâ oluşturur. Sorunlu yanıtları uygulama içinden bildirebilirsiniz. İsteğe bağlı NEXUS+ aboneliği ayda 2.000 yanıt ve desteklenen bulut bağlantılarını içerir. Abonelik web sitemizde üçüncü taraf bir ödeme sağlayıcısı üzerinden satın alınır. Microsoft Store bu ödemeyi işlemez. Güncel fiyatlar web sitesindedir.
```

### Ürün özellikleri (en fazla 20 madde, her biri 200 karakter)

```
Cihazlarınızın yerel ağ üzerinden doğrudan kontrolü
Ücretsiz hesapla sınırsız cihaz ve oda
Shelly, Hue, Tasmota, WLED, ESPHome, Home Assistant ve daha fazlası
Odalar ve tek dokunuşla oda sahneleri
Zamanlı ve sensör tetiklemeli otomasyonlar
Işık parlaklığı, renk ve ton ayarı
Destekleyen cihazlarda klima, perde, kilit, medya ve süpürge kontrolü
CSV ve JSON dışa aktarımlı güç ölçümleri
Cihaz şifreleri bilgisayarınızda şifreli saklanır
İnternet bağlantısıyla günde 30 ücretsiz NEXUS AI yanıtı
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
• Bazı hesaplarda iki adımlı doğrulama kontrolü sırasında girişi engelleyen hatayı düzelttik.
• Bağlantı bekleyen cihazları Cihaz Ekle bölümünde görebilirsiniz. Bu kayıtlar ev özetine ve senaryo seçeneklerine dahil edilmez.
• Wake-on-LAN cihazları için Uyandır seçeneği sunulur. Senaryolarda aynı adlı cihazları odalarına göre ayırt edebilirsiniz.
• Google ile girişten sonra tarayıcı sizi NEXUS’a yönlendiriyor. Sekme açık kalırsa nasıl kapatacağınızı gösteriyor.
• Favoriler daha az yer kaplıyor. Ana ekranda cihaz kontrollerine daha kolay ulaşabilirsiniz.
• Aynı adlı lambalar kendi odalarında ayrı ayrı görünüyor.
• Ev özeti, bağlantısı kesilen cihazlarla kapalı cihazları ayırt ediyor.
• Akıllı ekranında seçili sekme artık mavi zeminle vurgulanıyor. Hızlı kısayollar başlığı ile düğmeler arasındaki boşluk artırıldı.
• Oda adları daha okunaklı. Her odadaki cihaz sayısını adının yanındaki rozette görebilirsiniz.
```
