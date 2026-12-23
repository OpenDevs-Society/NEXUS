# Announcement posts

Ready to paste; **nothing has been posted**. Updated 2026-12-23.

Before posting:

1. Publish the release with the current fixes first (the download links below point at the latest release).
2. Read the community's current self-promotion rules. One post per community; do not cross-post on the same day.
3. Be around for the first few hours and answer every comment, including the negative ones.
4. Attach `docs/store/screenshots/en/01-home.png` (or `tr/`), and say they show Home Assistant demo devices.

Links: [download](https://github.com/Enard52/nexus-releases/releases/latest) ·
[source](https://github.com/OpenDevs-Society/NEXUS) ·
[website](https://nexus-smarthome.pages.dev) ·
[device report](https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml)

## 1. Home Assistant Community — Share your Projects

**Title:** NEXUS: a desktop and Android client for your Home Assistant, plus direct LAN control

I've been building NEXUS, an Apache-2.0 smart-home app for Windows, Linux, macOS and Android. Connect it with a
long-lived access token and your lights, climate, covers, locks, media players, fans and vacuums show up with the
controls each entity actually supports.

The connector is tested automatically every week against the official Home Assistant container (demo devices), so I
know it works against that. I don't yet know how it behaves in your real setup, which is what I'd like to hear.

It also talks to Shelly, Tasmota, WLED, ESPHome and Hue directly, without Home Assistant.

Up front: the app needs a free account, local control is free, and there is an optional paid tier for AI credits and
cloud connections.

Download: https://github.com/Enard52/nexus-releases/releases/latest
Source: https://github.com/OpenDevs-Society/NEXUS

## 2. Reddit — r/homeautomation, r/smarthome

**Title:** I made an open-source app that controls Shelly, Tasmota, WLED, ESPHome, Hue and Home Assistant over your LAN

One screen for devices that normally live in five different apps. Commands go straight from your computer or phone to
the device on your own network, with no NEXUS hub and no device limit.

Where it stands: Home Assistant is verified against the real server. The other connectors follow the makers'
published protocols and pass automated tests, but most have not been confirmed on physical hardware. If you own one of
these devices, a "works / partly / doesn't" report is the most useful thing you can give me.

Free account required. Optional paid tier for AI credits and cloud connections; local control is free.

https://github.com/OpenDevs-Society/NEXUS

## 3. Shelly, Tasmota, WLED, ESPHome forums

**Title:** Looking for testers: NEXUS local control for <PRODUCT>

NEXUS controls <PRODUCT> directly over your local network from Windows, Linux, macOS or Android. The connector passes
its automated tests but I don't have the hardware to confirm every model.

Could you add one device, read its state, toggle it once and tell me the model and firmware? Please leave out
passwords, tokens and IP addresses.

https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml

## 4. Show HN

**Title:** Show HN: NEXUS – open-source smart-home client that talks to devices over your LAN

NEXUS is a smart-home app (Windows, Linux, macOS, Android) that sends device commands directly over the local network:
Shelly, Tasmota, WLED, ESPHome, Hue, Home Assistant and a few more.

One rule shaped it: the UI never pretends. If a state was not read it says "not read", if a device cannot be reached
it says so, and unsupported controls are hidden. CI runs the connectors against the official Home Assistant and
Mosquitto containers; the rest are protocol-tested but mostly unverified on hardware.

Trade-offs you should know: it needs an account (used for sync and billing), and AI and cloud features are a paid
tier. Local control is free.

https://github.com/OpenDevs-Society/NEXUS

## 5. X / Mastodon / LinkedIn

> NEXUS is out: one open-source app for Shelly, Tasmota, WLED, ESPHome, Hue and Home Assistant, talking to your devices
> over your own network. Windows · Linux · macOS · Android. Free for local control.
> https://nexus-smarthome.pages.dev

> NEXUS yayında: Shelly, Tasmota, WLED, ESPHome, Hue ve Home Assistant için tek uygulama; cihazlarınızla doğrudan kendi
> ağınızdan konuşuyor. Windows · Linux · macOS · Android. Yerel kontrol ücretsiz.
> https://nexus-smarthome.pages.dev/tr/

## 6. Türkçe forum / Reddit

**Başlık:** Akıllı ev cihazlarını tek uygulamadan, kendi ağınızdan yöneten açık kaynak bir uygulama yaptım

NEXUS; Shelly, Tasmota, WLED, ESPHome, Philips Hue ve Home Assistant cihazlarını tek ekranda topluyor. Komutlar
doğrudan yerel ağınızdan cihaza gidiyor; köprü satın almanız ya da cihaz sınırı yok. Windows, Linux, macOS ve
Android'de çalışıyor.

Durum şu: Home Assistant bağlantısı gerçek sunucuya karşı her hafta otomatik sınanıyor. Diğer bağlayıcılar testlerden
geçti ama çoğu fiziksel cihazda henüz doğrulanmadı. Elinizde bu cihazlardan biri varsa "çalıştı / kısmen /
çalışmadı" demeniz çok işime yarar.

Ücretsiz hesap gerekiyor. Yerel kontrol ücretsiz; yapay zekâ kredisi ve bulut bağlantıları için isteğe bağlı ücretli
paket var.

https://nexus-smarthome.pages.dev/tr/

(DonanımHaber gibi doğrudan reklamı yasaklayan yerlerde yalnızca uygun bir proje başlığında ya da moderatör onayıyla.)

## 7. Turkish creator message

> Merhaba <KANAL>, yerel ağdan cihaz kontrolü yapan NEXUS adlı açık kaynak bir uygulama geliştiriyorum. <CİHAZ>
> videolarınıza uygun olabilir. Amacım övgü değil; kurulumu ve gerçek cihazdaki davranışı olduğu gibi göstermek.
> Denemek ister misiniz? Olumlu yorum şartı yok.

## Paylaşım kuralları

- Aynı metni her yere yapıştırma; topluluğa göre uyarla.
- Hesap gereksinimini ve doğrulanmamış cihazları gizleme.
- Olumlu yorum karşılığı bir şey verme.
- Her yorumu yanıtla; olumsuz raporu silme.
