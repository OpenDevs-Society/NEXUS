# Outreach drafts

Status: **local drafts only — nothing has been posted.** Replace personalization fields, read each community’s current rules, and obtain the owner’s approval before posting. Do not cross-post the same text everywhere.

Current links used below:

- Repo: https://github.com/OpenDevs-Society/NEXUS
- Current release example: https://github.com/Enard52/nexus-releases/releases/tag/v1.0.61
- Device report: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml
- Compatibility: https://github.com/OpenDevs-Society/NEXUS/blob/main/docs/COMPATIBILITY.md

When a new beta release is created, replace the release URL everywhere. Never claim that a connector is hardware-verified until a model/firmware report exists.

## 1. Personal Turkish invitation

> Merhaba <AD>, <CİHAZ MODELİ> kullandığını biliyorum. NEXUS’ta bu cihaz için yerel bağlayıcı var fakat henüz gerçek cihaz raporu yok. 15 dakikanı ayırıp cihazı ekleyip bir aç/kapat ve durum okuması dener misin? Sonucu “çalıştı / kısmen / çalışmadı” olarak buraya yazman yeterli: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml — şifre, token veya IP adresi istemiyorum. Olumsuz sonuç da çok değerli.

## 2. Home Assistant Community — Share your Projects

**Title:** Looking for 5 real-home testers for NEXUS’s local Home Assistant bridge

I’m building NEXUS, a smart-home client whose supported device commands go directly over the local network. An account is required for the app and cloud sync; this does not route supported device commands through a vendor cloud.

The Home Assistant connector has automated protocol tests, but it has **not yet been verified in a real home**. I’m looking for five people willing to try it with their own Home Assistant instance and report “works / partly / fails”.

The test is small: add the bridge, read one entity, call one service, and tell me what happened. Please do not post your token, IP address, or account email.

Report form: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml
Compatibility and current limitations: https://github.com/OpenDevs-Society/NEXUS/blob/main/docs/COMPATIBILITY.md

Negative reports are especially useful; I’ll use them to fix the connector rather than hide them.

## 3. Shelly Community — General

**Title:** Shelly owners: could you test NEXUS local control and report the result?

NEXUS has local Shelly Gen1 and Gen2+/Pro connectors. Automated packet tests pass, but real-device reports are still missing.

If you own a Shelly Plug, relay, bulb, or sensor, could you try adding it, reading its state, and toggling it once? Please include the exact model, firmware, NEXUS version, and platform in this report:

https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml

“Partly works” and “doesn’t work” are valid and useful reports. Please don’t share passwords, local keys, tokens, or IP addresses.

## 4. Reddit — r/homeautomation or r/selfhosted

Use only if the subreddit’s current self-promotion rules allow it. Post once; do not repost to manufacture engagement.

**Title:** Public beta: local-first smart-home client — looking for real device reports

I’m working on NEXUS, a smart-home client for Windows, Linux, macOS, and Android. Supported device commands go directly over the LAN. An account is required for the app and cloud sync.

The important caveat: automated connector tests are green, but most connectors have **no real-hardware verification yet**. I’m not claiming feature parity with Home Assistant, SmartThings, or SmartLife.

If you own Shelly, Tasmota, WLED, ESPHome, Hue, or Home Assistant, the most useful thing you can do is test one device and file a works/partly/fails report:

- Release: https://github.com/Enard52/nexus-releases/releases/tag/v1.0.61
- Device report: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml
- Compatibility: https://github.com/OpenDevs-Society/NEXUS/blob/main/docs/COMPATIBILITY.md

I’ll reply to criticism and use failure reports to prioritize fixes.

## 5. Turkish forum post — only with moderator/rule approval

> **Public beta cihaz testi çağrısı — Shelly / Tasmota / WLED / ESPHome / Home Assistant**
>
> NEXUS’un desteklenen cihaz komutları yerel ağ üzerinden gidiyor. Uygulama ve bulut senkronu için hesap gerekiyor. Otomatik protokol testleri yeşil; fakat çoğu bağlayıcı henüz gerçek cihazda doğrulanmadı. Bu nedenle “tüm cihazlarla kusursuz çalışır” iddiasında bulunmuyoruz.
>
> Elinizde listedeki bir cihaz varsa 15 dakikalık küçük bir test rica ediyorum: cihazı ekleyin, durumunu okuyun, bir aç/kapat komutu deneyin ve sonucu model/firmware ile bildirin. “Kısmen” ve “çalışmadı” raporları da geliştirme için değerli.
>
> Test formu: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml
>
> Lütfen parola, token, hesap e-postası veya IP adresi paylaşmayın.

DonanımHaber’de doğrudan reklam yasağı bulunduğundan bu metni ancak uygun bir proje konusu/moderatör onayı varsa kullan.

## 6. Turkish creator partnership message

> Merhaba <KANAL/YOUTUBER>, NEXUS adında yerel ağdan cihaz kontrolü yapan bir public beta proje geliştiriyoruz. <KANALINIZDAKİ CİHAZ/VİDEO> içeriğinize uygun bir cihaz testi yapmak isteriz. Amacımız olumlu inceleme değil; kurulum ve gerçek cihaz davranışını açıkça göstermek. Cihaz/model uygunsanız kısa bir test ve dürüst geri bildirim için iletişime geçebilir miyiz? Şifre/token paylaşımı gerekmez ve olumlu yorum şartı yoktur.

## 7. Show HN — şimdilik beklet

Show HN için önce en az birkaç gerçek cihaz raporu ve temiz bir kurulum demosunu bekle. O zaman şu dürüst çerçeveyi kullan:

**Show HN: NEXUS – local-first smart-home control with public device verification**

Yalnızca gerçekten çalışan modelleri listele; otomatik testleri donanım kanıtı gibi sunma. “Better than Home Assistant/SmartLife” iddiası kullanma.

## Paylaşım kuralları

- Tek kanal, tek ve cihaz bazlı rica; spam yok.
- “Herkes indirsin” yerine belirli bir cihaz ve 15 dakikalık test iste.
- Hesap gereksinimini ve gerçek cihaz eksiklerini gizleme.
- Olumlu yorum karşılığı teşvik verme; teşvik yalnızca sahibinin onayladığı ve yorum sonucundan bağımsız bir programla olabilir.
- Her yorumu yanıtla; olumsuz raporu silme veya tartışmaya girme.
- Yükleyici, checksum ve destek bağlantılarını paylaşmadan önce gerçekten test et.
