# CSP Migration (`unsafe-inline` Borcu)

Durum: 2026-12-15. Hedef: hiçbir sayfada `script-src 'unsafe-inline'` kalmamak.
`style-src 'unsafe-inline'` şimdilik sürüyor (satır içi style öznitelikleri yaygın).

## Tamamlanan sayfalar (sıkı script-src)

- `nexus-login.html` — inline betikler `login-page.js`'e taşındı, `onclick` → dinleyici (pilot, Playwright ile sıfır ihlal doğrulandı).
- `nexus-settings.html` — inline betikler `settings-page.js`'e taşındı, 9 `onclick` → dinleyici; uzaktan erişim bölümü `nexus-settings-remote.html` alt sayfasına ayrıldı (sıkı CSP ile doğrulandı).

## Desen (yeni sayfada aynen uygula)

1. Inline `<script>` bloklarını sayfanın kendi JS dosyasına taşı (örn. `<ad>-page.js`); sırayı koru, yüklemeyi sayfa sonunda yap.
2. `onclick="fn(...)"` özniteliklerini kaldır; öğeye `id` ver ve dosyada `addEventListener` ile bağla. Dinamik üretilen HTML'deki `onclick="..."` dizgelerini de `data-action` + tek delegasyon dinleyicisine çevir.
3. CSP meta'da `script-src`ten `'unsafe-inline'`ı kaldır (`style-src` dokunma).
4. `scripts/sync-www.mjs` APP_JS listesine + `sw.js` SHELL'e dosyayı ekle, `node scripts/sync-www.mjs` koş.
5. Doğrula: `node scripts/ui-audit.mjs --only=nexus-<sayfa> --profiles=phone` → CSP ihlali/console hatası 0 (cloud-config 404'ü yerel sunumda normaldir) ve ilgili testler yeşil.

## Kalan sayfalar (onclick yoğunluğuna göre)

`nexus-household.html` (25), `nexus-device.html` (23), `nexus-smart.html` (19),
`nexus-program.html` (18), `nexus-account-security.html` (17), `nexus-plus.html` (15),
`nexus-user-info.html` (14), `nexus-chat.html` (14), `nexus-home.html` (11) ve diğerleri.
Paylaşılan şablonlar (`device-controls.js`, `data.js`, `pair-page.js`, `skills-page.js`,
`household-page.js`) içindeki `onclick="..."` dizgeleri de delegasyona çevrilmeden
bu sayfalar sıkı CSP'ye geçemez. Sıra: en az onclick'li sayfalardan başla;
her sayfayı ayrı commit + görsel denetimle ilerlet.
