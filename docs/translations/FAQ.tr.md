# SSS — Sıkça Sorulan Sorular

> **Dil:** Türkçe · [English](../FAQ.md) · [README (Türkçe)](README.tr.md)

## NEXUS gerçekten ücretsiz mi?

Evet. Uygulamalar ve yerel cihaz kontrolü ücretsizdir. Desteklenen doğrudan bağlayıcılar hub veya üretici bulutu gerektirmez; köprü üzerinden çalışan entegrasyonların kendi gereksinimleri vardır.

## Hesap olmadan çalışır mı?

Hayır. Güncel uygulama giriş gerektirir (`src/app/auth.js`, önizleme modu dışında bunu zorunlu tutar). Hesap; bulut eşitleme ve Aile özellikleri için kullanılır. Desteklenen cihazlara gönderilen komutlar yine doğrudan yerel ağınızdan gider; hesap zorunluluğu bu komutların üretici bulutuna yönlendirildiği anlamına gelmez.

## Hangi cihazlar destekleniyor?

[COMPATIBILITY.md](../COMPATIBILITY.md) ve [CONNECTORS.md](../CONNECTORS.md) sayfalarına bakın. Bağlayıcılar herkese açık protokol belgelerine göre yazılmış ve otomatik testlerden geçmiştir; ancak çoğu **henüz gerçek donanımda doğrulanmadı** ([HARDWARE-VERIFICATION.md](../HARDWARE-VERIFICATION.md)). Cihazınız çalışıyorsa veya sorun çıkardıysa lütfen cihaz raporu gönderin.

## Cihazım bulunamadı.

1. Telefon/bilgisayar ile cihaz aynı Wi-Fi ağında olmalı (misafir ağları ve VPN'ler keşfi engelleyebilir).
2. Eşleştirme ekranına cihazın IP adresini elle girin.
3. Tuya, Tapo, Kasa ve Zigbee2MQTT gibi bazı markalar yalnızca masaüstü uygulamasında çalışır.

## Cihaz parolalarım ve anahtarlarım nerede saklanıyor?

Yalnızca bunları girdiğiniz cihazda. Buluta eşitlenmez ve yedeklere eklenmez. Masaüstü uygulamasında işletim sisteminin anahtarlığıyla, Android'de Android Keystore ile şifrelenir; tarayıcıda yerel depolamada şifrelenmeden tutulur.

## Herhangi bir veri başka bir yere gönderiliyor mu?

Giriş; hesap, bulut eşitleme ve Aile özellikleri için NEXUS'un Supabase projesini kullanır. Hata raporları Ayarlar'dan açmadığınız sürece kapalıdır. Gizlilik politikası, veri alan tüm hizmetleri listeler.

## Evden uzaktayken kullanabilir miyim?

Evet. WireGuard veya Tailscale gibi kendi VPN'inizi kullanın: [REMOTE-ACCESS.md](../REMOTE-ACCESS.md).

## İndirdiğim dosyayı nasıl doğrularım?

[VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md) sayfasına bakın.

## iPhone'da kullanabilir miyim?

App Store sürümü yok. Web uygulamasını kullanıp ana ekrana ekleyebilir veya AltStore ile sideload edebilirsiniz: [IOS-BUILD.md](../IOS-BUILD.md).
