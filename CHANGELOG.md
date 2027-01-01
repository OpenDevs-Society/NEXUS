# Changelog / Değişim Günlüğü

_Bu dosya `node scripts/bump-version.mjs --changelog` ile Conventional Commits'ten üretilir; elle düzenlenmez._

## v1.0.84

### 🐛 Fixed
- align device access, energy triggers and desktop setup in 1.0.84
- mac: preserve universal app payloads and reject empty archives before publishing

### 🛠 Maintenance
- mac: validate universal builds on the Intel runner before tagging
- auth: format OAuth regression tests and refresh the 1.0.83 changelog

## v1.0.83

### ✨ Added
- site: present Linux downloads by processor and distribution in an accessible picker

### 🐛 Fixed
- auth: handle GoTrue profile phone values and clarify desktop sign-in handoff in 1.0.83
- site: keep download cards stationary during Linux CPU selection
- site: keep the Linux architecture chooser inside the download card
- site: unify desktop icons, simplify Linux downloads and list all locales by name
- site: simplify download buttons and make checksum verification explicitly optional
- site: download the Linux AppImage directly and keep DEB and RPM one click away

### 📚 Docs
- record direct Linux downloads in the changelog
- refresh the generated changelog through v1.0.82

### 🛠 Maintenance
- mobile: align Capacitor 8.7.2 and refresh native project dependencies

### 🧩 Other
- Update ws, glob and js-yaml to patched versions in project and desktop lockfiles
- Offer five platform downloads with device-aware ordering and direct IPA links
- Pin Miniflare's ws dependency to the patched 8.23.2 release
- Keep phone navigation clear of rounded corners and simplify the site footer

## v1.0.82

### 🧩 Other
- Clarify Smart tabs, shortcut spacing, scene details and room labels in 1.0.82

## v1.0.81

### 🧩 Other
- Fit long Smart tab translations on compact phones in 1.0.81

## v1.0.80

### 🧩 Other
- Polish Smart controls and home status chips, reframe real previews for 1.0.80

## v1.0.79

### 🐛 Fixed
- site: use the existing version prefix and update the footer with release metadata
- site: link privacy information and remove unsupported offline and response-time promises
- release: include and verify account configuration in APK and IPA archives
- explain local control, installation and NEXUS+ across all site languages and help guides

### 🛠 Maintenance
- verify both architectures in the published Mac archive with lipo
- verify universal macOS artifacts on an alternate macOS runner

### 🧩 Other
- Restore MFA markers by fixed slot and cover script closing attributes in CSP tests
- Protect native cloud sessions, harden image fallbacks and redirects for 1.0.79

## v1.0.78

### ✨ Added
- refresh the NEXUS dashboard and Smart screens for 1.0.78

### 🐛 Fixed
- clarify device pairing, offline help and AI allowances in the app

### 🔒 Security
- update minimatch and tar for the 1.0.78 builds

### 📚 Docs
- sync Store AI reporting disclosures

## v1.0.77

### ✨ Added
- finalize Store release and site assets
- propagate limits through unwired V2 projector
- add owner-schema cutover conformance plan
- prepare additive V2 state namespace
- add unwired V2 client compatibility gate
- bound V2 helpers and add projection probe
- support ONVIF JPEG Digest authentication
- add pure V2 ownership schema helpers
- add ONVIF HTTP snapshot pairing

### 🐛 Fixed
- repair Smart App empty state for 1.0.77
- close final audit documentation gaps
- reject ambiguous ONVIF bare-query URLs
- quarantine ambiguous legacy state keys
- harden realtime identity and socket lifecycle
- align quiet hours and state key guards
- harden backup and LAN write recovery
- harden hosted OAuth and recovery flows
- bind OAuth callbacks to validated flows
- isolate auth rollback from newer sessions
- preserve newer sessions during stale refresh
- protect undo from stale cross-account snapshots
- make sign-out and account deletion owner-safe
- close MFA session lifecycle bypasses
- harden native sync and test concurrency
- harden remote fallback and location accuracy
- isolate push tokens from sync and sign-out
- enforce strict marketing script CSP
- prevent localized header overflow
- hide enhanced selects via hidden attribute, not hidden class
- remove last inline event handlers and redundant inline styles
- guard skills page listeners against views that lack the elements
- require RTL audit language metadata

### 📚 Docs
- synchronize translation and test status
- add slice 15 results and style-block extraction pattern
- record style migration progress (cssText 26->12, template style 106->13)
- correct remaining style CSP inventory
- update release qualification and localization
- record v1.0.76 release qualification

### 🧹 Refactoring
- externalize form submit handlers
- externalize runtime avatar error fallback
- externalize avatar action handlers
- externalize account action handlers
- externalize localized contact handlers
- externalize pricing checkout handlers
- externalize billing account handlers
- externalize forgot password handler
- externalize auth mode handler
- externalize password visibility handler
- externalize theme toggle handler
- structure contact link content
- externalize javascript contact links
- externalize shared close handlers
- externalize FAQ click handlers
- externalize language link handlers
- externalize localized site UI scripts
- tighten marketing site static script CSP
- tighten marketing site style CSP
- tighten remaining script CSP
- complete style CSP migration
- extract remaining page style blocks for CSP
- extract pilot page styles for CSP
- convert static .style.* assignments to classes (slice 15)
- convert data.js static template styles to classes (slice 14f)
- convert messages/logs/scan/misc template styles to classes (slice 14e)
- convert household/family-chat template styles to classes (slice 14d)
- convert device page static template styles to classes (slice 14c)
- convert smart-scene template styles to classes (slice 14b)
- convert qs-family template styles to classes (slice 14a)
- convert Electron drag strip cssText to ID rule (slice 13)
- convert remaining static cssText to classes (slice 12)
- convert dialog/overlay cssText to classes
- convert last display/visibility toggles to classes
- convert notifications/integrations/select/palette toggles to classes
- convert home/air-quality/lighting display toggles to classes
- convert image fallbacks and OAuth button toggles to classes
- convert device-updates/skills display toggles and template styles to classes
- convert settings search/visibility toggles to classes
- convert smart page display toggles to hidden class
- convert pair/multi-video display toggles to hidden class
- convert chat/billing/discover display toggles to hidden class
- move static inline styles to CSS classes (CSP style-src prep)

### 🛠 Maintenance
- deps: bump @capacitor/app from 8.1.2 to 8.1.3 (#290)
- deps: lock @capacitor/core to 8.7.2 (#291)
- deps: bump the minor-and-patch group with 3 updates (#288)
- deps: bump actions/checkout from 5 to 7 (#287)
- classify JSON-LD CSP data blocks
- upgrade CodeQL actions to v4

### 🧩 Other
- ﻿refactor: externalize auth open handler

## v1.0.76

### 🐛 Fixed
- stabilize service worker cache stamp across platforms

### 📚 Docs
- record rebuilt v1.0.76 artifacts

### 🛠 Maintenance
- winget: manifest for 1.0.75

### 🧩 Other
- v1.0.76
- Update site brand icons and name placeholder
- show the Family price on its card and list the free household features separately

## v1.0.75

### 🐛 Fixed
- app: lighting screen shows real on/off state; refresh shots; drop unused family banner

### 🛠 Maintenance
- ios: build the released tag and allow an Intel Mac runner

### 🧩 Other
- v1.0.75: lighting screen shows the real on/off state, unreachable devices look greyed out
- plain-language texts in every language, simpler legal wording, winget 1.0.74

## v1.0.74

### 🐛 Fixed
- app: repair erased parts of ten device pictures and use local device names in store shots
- app: device pages, tablet portrait and empty first load found by comparing every screen with 1.0.73
- app: keep the settings shortcut bar inside the screen on phones
- app: phone crash on QR scan, stale screens after updating, shifted translations and hidden buttons
- desktop: leave updates and startup to Windows in the Store build

### 📚 Docs
- shots: refresh store screenshots and store notes for 1.0.74

### 🧩 Other
- v1.0.74: phone crash on QR scan, stale screens after updating, translations, layout and device pictures

## v1.0.73

### 🐛 Fixed
- app: close the gap on tall desktop home screens

### 📚 Docs
- shots: refresh the store and README screenshots for v1.0.72

### 🧩 Other
- v1.0.73: close the gap on tall desktop home screens

## v1.0.72

### 🐛 Fixed
- app: keep label-based styles working in translated languages
- app: remove placeholder devices and leftover Turkish from the English UI
- desktop: close the wide-screen gaps on home, device and leave-home screens
- site: drop the home indicator bar under the phone mockup
- site: version the script URLs so a cached copy never runs with a newer page
- site: stop redirecting pages by country, compact language menu, no camera cut-out

### 📚 Docs
- shots: recapture the site phone screenshots and drop stale captures
- i18n: drop the removed Microsoft Store link from the Polish README
- i18n: add Polish README and FAQ translations (#280)

### 🧩 Other
- v1.0.72: tidy wide screens and keep translated layouts intact

## v1.0.71

### 🐛 Fixed
- make the home power buttons reach the device, show real state; store listing and screenshots
- security: keep the Home Assistant token and Hue key in the encrypted store
- lan: verify against real Home Assistant; fix the climate bridge and unsupported controls
- i18n: translate the light, lock, media and room-scene texts in every language

### 📚 Docs
- fix the share images, use real-device screenshots in the README, refresh announcement drafts

### 🧩 Other
- v1.0.71: home screen power buttons reach the device again

## v1.0.70

### ✨ Added
- site: show the paid NEXUS Family plan next to the free household features

### 🐛 Fixed
- security: close the last fixable CodeQL findings
- security: resolve CodeQL code-scanning findings
- site: do not promise a household size the app does not enforce

### 🧩 Other
- v1.0.70: security fixes, Family card wording, desktop lockfile

## v1.0.69

### 🧩 Other
- v1.0.69: repair the desktop lockfile so 1.0.68 features ship on every platform

## v1.0.68

### 🐛 Fixed
- correct trial length, finish site translations, phone menu and headings (#286)
- billing: make the Family plan actually purchasable and manageable (#284)

### 🛠 Maintenance
- deps: minor and patch updates (#285)
- deps: apply the five pending updates and pin function search_path (#283)

### 🧩 Other
- v1.0.68: Family plan purchase, correct trial length, full site translations

## v1.0.67

### ✨ Added
- site,ui: polish language selector, refresh Light/Dark phone mockup, remove contributor race, center sign-in icon, and finish scene/rail details
- ui: elevate tablet layouts, desktop category filter tabs, chat fade, and isolated demo home preview

### 🐛 Fixed
- point the app and site back to nexus-smarthome.pages.dev (#282)

### 📚 Docs
- align repo links, homepage URL, test count, and completed tablet roadmap items

### 🧩 Other
- v1.0.67: release readiness - push fix, commercial pack SQL, language menu, fresh screenshots (#281)
- chat: align new-chat action as bare icon beside history and settings
- v1.0.66: full light/dark and multi-device UI polish, zero-void layouts, domain/trial consistency, and full test parity

## v1.0.65

### 🐛 Fixed
- oauth: remove unescaped regex in loopback callback script (v1.0.65)

## v1.0.64

### 🐛 Fixed
- desktop: match auth logo, verify OAuth loopback delivery, bump to v1.0.64

### 🧩 Other
- format repo-source and version-consistency tests with prettier

## v1.0.63

### ✨ Added
- ui: finalize responsive desktop polish, opaque overlays, companion rail, onboarding & site sync
- site: align platform claims with the published v1.0.62 assets

### 🐛 Fixed
- site: serve www/ in site-shots and refresh real TR/EN preview screenshots
- akicilik: acilis sicramalarini onleyen boot kapisi, scan animasyonu ve sayfa gecis efekti
- plus: NEXUS Family kartı masaüstünde kardeş kartlarla aynı genişlikte
- hesap: hesap silme güvenliği — ev sahipliği kontrolü, e-posta anahtarlı abonelik, hatada auth hesabı korunur
- brand/duzen: marka logosu tutarlılığı, PWA ikonları, akıcı genişlik ve alt CTA butonları
- site: aktif dil rozetinde de paylasilan bayrak yerine kure
- site: paylasilan bayraklarda dil secici karisikligini gider
- sync: android ve masaustu kabuklarini da aynala, tam ayna bekcisi ekle
- a11y: 26 etiketsiz form alanina aria-label, 5 yeni sozluk anahtari
- ios: surum kaymasini kapat, bump-version ve bekci testine iOS ekle
- pricing: USD aile fiyatlarinda ondalik ayraci ve tek fiyat kaynagi
- ui: tur 7 - kullanici bulgulari toplu duzeltme
- düzen/geçiş: ilk boyama sütun kısıtı, erken sidebar/pane-nav, her zaman görünür başlık, enerji sayfası boşlukları
- tema/tutarlılık: koyu mod pastel çipler, AI avatarı, theme-color meta + auth/320px düzeltmeleri
- ui: desktop/mobile layout, sticky settings menu and light/dark contrast audit
- android: complete the toolchain revert — Capacitor 8.6 + Node 22
- android: rebuild APK with the v1.0.61 toolchain (AGP 8.13 / Gradle 8.14.3 / SDK 36)
- site: remove hadesonline02 from community ranking and footer notes
- site: remove stale iOS/macOS claims from all 66 locale content files
- desktop: regenerate package-lock with npm 10 (runner Node 22)
- desktop: restore glob 7 for @electron/asar — repair silent macOS universal build failure

### 📚 Docs
- changelog: ayna senkron duzeltmesini v1.0.62 girdisine ekle
- changelog: v1.0.62 girdisi
- mark locale claim debt as closed
- record v1.0.62 site deploy and remaining locale text debt
- mark v1.0.62 direct public beta as published with verified assets

### 🛠 Maintenance
- release: bump version to 1.0.63
- sync: sw.js önbellek damgası tazelendi
- site/build: site metinleri, build font kopyalama ve yardımcı script güncellemeleri
- assets: maskable ikonlari, hane devri migration'i ve canli onizleme baslaticisini ekle
- repo: gitignore dist-store/matter-probe/manifest, yetim nexus-panels silindi, kok surum 1.0.62, worker viewport

## v1.0.62

### ✨ Added
- release: prepare v1.0.62 direct beta
- mail: add brand logo to email templates and fix deploy encoding
- support: replace formsubmit with own support-ticket function
- family: member recognition via nexus_family_status RPC
- family: shared household AI pool + purchasable Family card
- commercial: zero-budget readiness — server AI quota, TTS language audit, HA bridge, Telegram, camera, energy export, Android SSDP
- cloud: add zero-key cloud connector status and NEXUS+ Tuya Cloud gate
- hybrid billing (Whop + BYOK), Z2M/Tuya Local depth, and Google Sign-In
- auth: polish Google Sign-In across desktop, mobile, and register
- lan: expand Zigbee2MQTT and Tuya Local device depth
- web,server: align billing, add-device tiers, BYOK settings, and Whop checkout with hybrid model
- app: add BYOK AI settings, Worker headers, and hybrid protocol gating
- nexus-ai: support BYOK headers, X-Nexus-Plan, and CORS headers
- server: add /api/billing/entitlements and /api/billing/webhook/whop
- billing: add Whop webhook, entitlements, and updated plan limits
- connectors: support local/byok/cloud tier gating on ConnectorManifest

### 🐛 Fixed
- desktop: pin known-good electron-builder for macOS
- ci: unblock v1.0.62 release gates
- complete QA and archive UX prototypes
- ux: keep the end of user/home names visible when truncated
- lucide: replace optional chaining with ES5-compatible syntax
- support: route support emails to the public NEXUS address
- support: deliver notification emails via Vault-backed Resend key
- brand-consistent email template and opt-in error reporting
- ci: baseline two known-harmless gitleaks findings
- ci: restore @nexus/server workspace membership; move worker anon key to secret
- ci: keep @nexus/server in workspace (tsconfig/vitest still reference it)
- css: keep root and www tailwind copies in sync
- security: clear audit vulnerabilities + CSP pilot on login
- ui: remove redundant add-device prompts from home feature cards
- ui: eliminate page-transition flash, scrollbar shift, and scroll-header jitter
- ui: remove AI BYOK key prompt since AI credits are plan-backed
- i18n: add missing Google register unavailable message to lang-en.js
- app: extract byok-settings.js and add missing lang-en.js entries

### 📚 Docs
- regenerate CONNECTORS.md for tuya-local and mqtt

### 🧹 Refactoring
- settings: extract inline scripts to settings-page.js

### 🛠 Maintenance
- add manual Supabase deploy workflow for support form
- settings: follow inline-script extraction to settings-page.js
- capacitor: migrate Capacitor 8 to 9
- ts: update TypeScript 5.9 to 7.0
- tailwind: migrate Tailwind CSS 3 to 4
- server: archive @nexus/server parallel backend
- worker: deploy server-side AI quota (Supabase vars + KV counter)
- site: rebuild static site assets
- web: update empirical billing verification to hybrid model

### 🧩 Other
- prettier formatting for CI format gate
- security+modernize: audit overrides, CSP settings migration, remote subpage
- add NEXUS Family product banner

## v1.0.61

### 🛠 Maintenance
- sürüm nexus-releases'te tek kez ve derlemelerden önce oluşturulur; arşiv deposunda yayın işleri atlanır

### 🧩 Other
- v1.0.61
- Bakım: Capacitor eklenti listesi güncel, gradlew.bat '&' içeren yolda çalışır, kullanılabilirlik listesi kapandı

## v1.0.60

### 🧩 Other
- v1.0.60
- ﻿Android: durum ve gezinme çubukları uygulama içi temaya uyar; yerel eklentiler artık köprüye kaydoluyor

## v1.0.59

### 🧩 Other
- v1.0.59
- Tasarım: koyu temada yarı saydam sayfa zemininde üst başlık arka zeminle karıştırılır (sahne sayfalarındaki parlak mavi şerit giderildi)
- Tasarım: ana sayfa başlığından Plus rozeti kalktı; masaüstünde gerçek olay kaydından 'Bugün' paneli
- Tasarım: kenar çubuğu 'NEXUS AI'a sor' kartı açık vurgu zeminine geçti (koyu blok menüde fazla ağırdı)
- Tasarım: ekran adları netleşti (Cihaz Kataloğu, Asistan Ayarları, Uygulamalar/Otomasyonlar, tek 'Tıkla ve çalıştır'), Plus metni '2.000 NEXUS AI yanıtı', Plus girişi Profil'e
- pair methods + radar icon, catalog filter, onboarding snippets + split, unified scenario template + 2-col, Plus per-plan CTA + table
- home status strip + room groups, two-pane settings, desktop chat history, inline climate stepper, discover rows, profile/net badges
- masaüstü enerji ızgarası, ayar sütunu 720px, Cihaz Ekle yöntem sırası; Siri/Keşfet/Menü/Hesap Güvenliği/Oda Konforu düzeltmeleri (3. kısım)
- mobil ekran düzeltmeleri (2. kısım) ve masaüstü giriş bölünmüş düzeni, sağa hizalı alt CTA, sohbet 760px, Plus plan sırası
- tek birincil renk, koyu tema alanları, AI düğmesi, masaüstü genişliği ve mobil ekran düzeltmeleri (1. kısım)

## v1.0.58

### ✨ Added
- site: label the Windows download button Download like the others
- i18n: automatic IP & country-based language detection for website, web app and desktop
- site: temporarily remove Store from Windows card and keep only macOS and iOS chips

### 🐛 Fixed
- i18n: drop stale dictionary keys so the translation checks pass again
- ui: make several screens honest and consistent
- ui: make the back arrow the same 28px size on every screen
- updates: make device version check honest and show it only where it works
- desktop: use a separate Windows AppUserModelID for dev runs

### 🛠 Maintenance
- release: v1.0.57 changelog

### 🧩 Other
- v1.0.58

## v1.0.57

### 🐛 Fixed
- billing: link NEXUS+ payments to the account id, not the checkout email

### 📚 Docs
- store: refine Store listing drafts with clear purpose and benefits
- add comprehensive Microsoft Store Partner Center listing drafts for v1.0.56

### 🛠 Maintenance
- release: complete v1.0.56 changelog, winget manifest and site version chips

### 🧩 Other
- v1.0.57
- fix prettier formatting in site-translations.test.ts

## v1.0.56

### ✨ Added
- site-i18n: expand localized site content and UI strings across all 68 languages
- i18n: finalize 68-language coverage across site UI dictionaries and fix screenshot fallback
- site: build RTL pages, site-ui extraction tools and localized site assets
- ai: ensure assistant strictly replies in the user-selected language across all 68 languages
- site: complete 68-language marketing site translations and fix loader

### 🐛 Fixed
- i18n: fill every untranslated UI string in 35 languages, rtl site pages, site-content checker
- legal: drop the convenience-translation notice, right-to-left legal pages, regenerated PDFs

### 📚 Docs
- reflect 68 supported languages across repo documentation and AI facts

### 🛠 Maintenance
- release: v1.0.56
- i18n: add ts-expect-error annotations for script imports
- site: assert registered community language translation and unregistered fallback

### 🧩 Other
- prettier format for the legal translation tests

## v1.0.55

### ✨ Added
- legal: privacy, terms and refund texts in all 66 community languages (PDF + site)
- i18n: populate full UI translations for all 66 community languages
- stop offering connectors that need an account, local key or broker (Tapo, Tuya local, Zigbee2MQTT)
- site: show country flags in the language menu

### 🐛 Fixed
- site: remove footer star pill; contributor ranking skips bots and counts issue/comment help
- site: installer repo links for macOS/iPhone, swap Windows buttons, mark connectors that need credentials
- site: center the language menu under its button and hide its scrollbar
- site: language menu no longer wraps or clips entries

### 🛠 Maintenance
- site: update 68-language static marketing site for v1.0.54

### 🧩 Other
- v1.0.55
- ﻿feat: typed desktop notification icons, plan list in checkout, 66-language UI, iOS package path fix

## v1.0.54

### 🐛 Fixed
- desktop: allow NSIS language fallbacks instead of failing the Windows build

### 🧩 Other
- v1.0.54

## v1.0.53

### 🐛 Fixed
- desktop: drop Romanian from the NSIS installer languages
- site: replace the 68-pill language bar with a dropdown

### 🧩 Other
- v1.0.53

## v1.0.52

### ✨ Added
- i18n: auto-detect native system language for desktop, onboarding, and installer

### 🐛 Fixed
- web: drop unsupported brands and Matter/HomeKit claims from marketing copy

### 🧩 Other
- v1.0.52

## v1.0.51

### ✨ Added
- app: single-page device catalog, flicker fix, faster scan, smaller desktop bundle

### 🛠 Maintenance
- site: update version badge to v1.0.50 following desktop dependency bump
- deps: bump the minor-and-patch group with 6 updates (#173)
- deps-dev: bump electron from 44.9.3 to 45.2.1 in /desktop (#172)
- deps: bump electron-updater from 6.8.9 to 6.8.11 in /desktop (#171)
- deps: bump actions/setup-java from 4 to 6 (#170)
- deps: bump actions/attest-build-provenance from 2 to 4 (#169)

### 🧩 Other
- v1.0.51

## v1.0.50

### ✨ Added
- v1.0.50 - network scan stays on the device's own subnet instead of sweeping 9 more ranges
- i18n: add community translations for 65 languages (closes #180, closes #181, closes #182, closes #183, closes #184, closes #185, closes #186, closes #187, closes #188, closes #195, closes #196, closes #197, closes #198, closes #199, closes #200, closes #201, closes #202, closes #203, closes #204, closes #205, closes #206, closes #207, closes #208, closes #209, closes #210, closes #211, closes #212, closes #213, closes #214, closes #215, closes #216, closes #217, closes #218, closes #219, closes #220, closes #221, closes #222, closes #223, closes #224, closes #225, closes #226, closes #227, closes #228, closes #229, closes #230, closes #231, closes #232, closes #233, closes #234, closes #235, closes #236, closes #237, closes #238, closes #239, closes #240, closes #241, closes #242, closes #243, closes #244, closes #245, closes #246, closes #247, closes #248, closes #249, closes #250)

## v1.0.49

### ✨ Added
- v1.0.49 - page no longer reloads every 45 s from cloud sync; local device fields (mac) survive sync
- i18n: add German (de) translation (closes #179)
- legal: make legal pages and PDFs language-agnostic with English fallback (closes #191)
- site: generate marketing site for every registered language (closes #190)

### 🐛 Fixed
- sync: preserve local fields during remote device merge and ignore timestamp churn

## v1.0.48

### ✨ Added
- v1.0.48 - remove Matter (needed a manual pairing code, not automatic)

### 🐛 Fixed
- i18n: push notifications and voice input beyond Turkish/English (#193)
- i18n: desktop menu, tray and jump list in every language (#192)
- i18n: eliminate dynamic strings in nexusT calls (#194)

### 🛠 Maintenance
- gitleaks allowlist for Tuya public broadcast key and synthetic test key

## v1.0.47

### ✨ Added
- v1.0.47 - Matter, Wake-on-LAN, Tuya LAN discovery, unified notice component
- searchable full-screen language picker; code-built strings and regex patterns are translatable; assistant replies in the chosen language
- community language layer (lang-<code>.js overlay, registry, lang-tool, docs)

## v1.0.46

### ✨ Added
- v1.0.46 - full-screen panels, real assistant-created scenes, more scenes/triggers, Siri shortcuts

### 🐛 Fixed
- guest mode icon in Discover was clipped at the top (standard users glyph)

## v1.0.45

### ✨ Added
- v1.0.45 - automatic anonymous error reports (incl. unhandled promises), no GitHub copy flow

## v1.0.44

### 🐛 Fixed
- v1.0.44 - update progress shows 100% only once

## v1.0.43

### 🐛 Fixed
- v1.0.43 - macOS universal build no longer fails the audit on the stub asar (Linux/Windows audit the same payload)

## v1.0.42

### 🛠 Maintenance
- site: MQTT is now a real connector; stop banning it in the site check
- site: install dependencies before building the site (simple-icons import broke site deploys)

### 🧩 Other
- fix/feat: v1.0.42 - Android Keystore secrets, macOS audit fix, docs refresh

## v1.0.41

### ✨ Added
- security-mode trigger/action, home arrive/leave trigger, remote address, Android widget (v1.0.41)

## v1.0.40

### 🐛 Fixed
- ui: notification sound/vibration toggles spacing, drop duplicate column labels

### 🛠 Maintenance
- bump version to 1.0.40
- allowlist verified gitleaks false positives (PEM markers, test dummies)
- run gitleaks from the official binary (action was blocked at startup)

### 🧩 Other
- ﻿feat: custom time picker, weekly Supabase backup, Android provenance, docs

## v1.0.39

### ✨ Added
- v1.0.39 - MQTT/Zigbee2MQTT, encrypted device secrets, error log, header auto-hide
- app: energy monitoring plan sheet and standalone voice input module
- catalog: manual catalog lists every supported model, risky generic items hidden (#168)
- pair: hide desktop-only brands on phone and browser (#167)
- SSDP auto-discovery, sensor catalog, tidier Add Device page (#166)
- site: Windows download points to the Microsoft Store; direct .exe stays as a secondary link (#161)

### 🐛 Fixed
- deps: patch minimatch DoS and glob traversal advisories
- checkout requires an account, FAQ corrections, plain Turkish wording (#163)
- site: signing notes reflect the Microsoft Store package vs the unsigned direct .exe (#162)
- desktop: Store tile background transparent so the rounded logo has no dark corners (#160)

### 🛠 Maintenance
- git: auto-push post-commit hook (commit on main = instant cloud backup)
- ci: encoding gate + i18n live check, tracked git hooks, new tests
- site: rebuild www/public from sources (signing notes, copy refreshes)

## v1.0.38

### 🐛 Fixed
- family: chat bubble wrap, banner flashing, avatar sync, board add feedback (#158)

### 🛠 Maintenance
- release: 1.0.38 (#159)

## v1.0.37

### 🐛 Fixed
- ui: Ev Ayari overlay transparent in dark mode (#156)
- site: site verifier reads household-page.js; refresh baked version badge to v1.0.36 (#155)

### 🛠 Maintenance
- release: 1.0.37 (#157)

## v1.0.36

### ✨ Added
- app: family set, device images, protocol cards, button icons (#153)
- desktop: Microsoft Store (MSIX/appx) package and manual build workflow (#152)
- layout: tablet landscape uses the two-pane layout, slim bottom nav on landscape phones, tablet audit (Part of #84) (#150)
- a11y: focus management for bottom sheets + consistent focus rings (Part of #75) (#137)
- ux: retry + help link on LAN scan errors in the pair screen (Part of #60) (#129)
- energy: include stored history in CSV/JSON export (#125)
- device: optional custom photo per device, stored locally only (#59) (#118)
- energy: local usage history chart and tariff-based cost estimate (Part of #82) (#117)
- automation: weather trigger (temp/wind/rain threshold) (Part of #98) (#116)
- ux: login-error reset link + settings search (Part of #60) (#112)
- app: in-app new-version banner for the mobile shell (#111)
- energy: export the latest real power readings as CSV or JSON (#106)

### 🐛 Fixed
- platform: stop shell/AppleScript injection in macOS adapter (Part of #89) (#136)
- platform: stop shell/PowerShell injection in Windows adapter (Part of #89) (#135)
- nanoleaf: on-last colour body, ct floor 1200 K, verification notes (Part of #51) (#130)
- security: quote arguments in Linux platform adapter shell commands (#124)
- ci: remove unused import that broke typecheck on main (#121)
- a11y: dark-mode contrast sweep - muted text, accent text, amber boxes, status chips (#114)
- ci: ios-unsigned copies web assets and config.xml with cap copy before building
- ci: serialize desktop release jobs (release-creation race, 422); iOS Package.swift points at the geolocation version in the lockfile
- ci: ios-unsigned installs dependencies so the local Swift packages resolve

### 📚 Docs
- ai: community registry of free OpenAI-compatible providers (Part of #69) (#115)
- make the remote-access guide match the code (local-address guard, UDP/TCP limits) (#110)
- step-by-step guide to authoring a LAN connector (starter template + test skeleton) (#105)

### 🧹 Refactoring
- app: move nexus-integrations inline script to its own file (Part of #102) (#151)

### 🛠 Maintenance
- release: 1.0.36 (#154)
- scripts: remove 11 dead :8766 probes, add scripts/README.md (Part of #102) (#149)
- web: unit tests for drag-to-dismiss sheet gestures (Part of #89) (#147)
- ai-fab: cover exclusions, preference, single button, docking and navigation (Part of #89) (#146)
- assistant: unit tests for nexus-assistant + DND phrase fix (#145)
- edge: notify-email logic + tests, subject CR/LF fix (Part of #89) (#144)
- web: unit tests for smart-scene-page.js (Part of #89) (#143)
- edge: daily-stats pure logic extracted + real behavior tests (Part of #89) (#142)
- edge: push-send pure logic extraction + tests (Part of #89) (#141)
- client-error: extract logic + tests, fix null-body crash (Part of #89) (#140)
- edge: delete-account logic extracted + real behavior tests (Part of #89) (#139)
- card-detail-state: empty states and device-derived pages + Turkish vacuum keyword fix (#134)
- security: rate-limit tests + fix retryAfterMs accuracy (Part of #89) (#133)
- server: unit tests for per-user data store (Part of #89) (#132)
- i18n: runtime tests for src/app/i18n.js against a minimal DOM (Part of #89) (#131)
- event-bridge: cover desktop tray status bridge (Part of #89) (#128)
- voice: unit tests for voice-profile speaker store and embedders (Part of #89) (#127)
- setup-codes: cover setup-code parsing; reject out-of-range IPv4 octets (#126)
- security: cover email-blocklist matching edge cases and list integrity (#123)
- notify: bring verify-notify up to date with the current UI (#104)
- Discord notifications for new issues, PRs, stars and failed workflows (needs DISCORD_WEBHOOK_URL repo secret; skipped without it)

### 🧩 Other
- ﻿docs: generated connector support matrix with staleness test (Part of #91) (#148)
- 44px back/action hit area in page headers + guard (Part of #88) (#138)
- ﻿feat(device): tap the product illustration to add/replace the device photo (Closes #59) (#122)
- ﻿feat(mqtt): MQTT 3.1.1 packet codec + Zigbee2MQTT/Tasmota topic mapping (Part of #50) (#120)
- ﻿feat(connector): Nanoleaf local Open API (Part of #51) (#119)
- unify page-header side insets (Part of #88) (#113)
- /contribute page (EN/TR) with connector guide, good first issues and credit policy (#108)
- grow the FAQ with 7 answers from real docs and issues (EN + TR) (#107)
- keyboard access + html label guard test (part of #75) (#109)
- more-downloads line (macOS, AppImage, rpm, Linux ARM64, iPhone guide)
- code signing policy page (EN/TR) linked from the footer; rebuild refreshes the fallback version badge

## v1.0.35

### 🐛 Fixed
- ci: build Linux arm64 with explicit AppImage/deb/rpm targets (snap was attempted and failed); feat(monitoring): hourly check also reports DB/user limit warnings and failed workflow runs to Discord

### 🧩 Other
- v1.0.35
- docs/ci: iOS build guide, operations (free-tier limits) and health-check script, post-release smoke workflow

## v1.0.34

### ✨ Added
- remove test-notification and separate permission buttons (system toggle asks for permission itself); Linux ARM64 + rpm builds; unsigned iOS IPA workflow for free-Apple-ID sideloading (unverified on a real iPhone)
- ui: accent color (6 presets + free color picker, default blue; override layer generated from the Tailwind build), in-app notification sound choice
- ui: font size setting, floating button toggles with hide-on-scroll search bubble, keyboard shortcuts overlay (?), desktop favorites grid fills rows
- monitoring: Discord dashboard with real stats (users, plus, family, GitHub, downloads, CI, free-tier) and corrected health checks (dead web-app host and wrong worker subdomain removed)

### 🛠 Maintenance
- android: a malformed GOOGLE_SERVICES_JSON secret no longer fails the release; the APK builds without push and the reason is logged

### 🧩 Other
- v1.0.34

## v1.0.33

### ✨ Added
- family: server-backed households, invites, permissions, chat, activity feed; Android push (FCM)
- app: notifications, sensor events, automations, backup, a11y, push groundwork

### 🐛 Fixed
- site: rebuild baked site at v1.0.32; gate allows real connectors (WiZ/LIFX/Govee now implemented)

### 📚 Docs
- governance and security policy match the new repository protection and private reporting
- roadmap: hand testing of Family and push to the community; server side is deployed
- roadmap, governance, compatibility table, remote-access guide; privacy policy names BigDataCloud

### 🛠 Maintenance
- android: write google-services.json from the GOOGLE_SERVICES_JSON secret when it exists (no secret, no push)
- audit-only job no longer uses the pnpm cache (Post Setup Node step failed with no store path)
- remove stray empty/error files from the repo root (cd, npx)
- CodeQL, 3-state UI audit with accessibility basics, device report form, CODEOWNERS

### 🧩 Other
- docs/test: README reflects the real connector list, platforms and test count; raise vitest timeouts (load flakes)

## v1.0.32

### ✨ Added
- settings: a11y mode live (html.nx-a11y), notifications card + DND shortcut, appearance header, in-app subscription management, energy sheet fixes, icon consistency
- notifications: surface ntfy + webhook channels, add email channel via notify-email Edge Function (self-address only, Resend; no client secrets)
- desktop: HomeKit (HAP) bridge — NEXUS devices become real Apple Home accessories; Apple Home command path via setField
- settings: honest badges — CarPlay Yakında + HomeKit Rehber, corrected CarPlay step-1 copy (screen is Android-free; bridge on desktop instead)

### 🐛 Fixed
- desktop: package-lock sync — hap-nodejs dependency tree missing from lockfile (broke macOS build)
- release: NEXUS_APP_VERSION 1.0.32 (version-consistency guard)

### 📚 Docs
- qa: HomeKit bridge protocol e2e (real module, hap-controller pair-setup) + iPhone pairing as human-gated step
- release: changelog entry for v1.0.31

### 🧩 Other
- prettier on 7 test files (CI format gate)
- v1.0.32 — desktop/android version bump, SW shell v10
- carry concurrent wave — lan/device/notify hardening, QR pairing, undo stack, a11y verify script, 5 new test suites
- carry concurrent wave — lan/device/notify hardening, new lan test suites, test brittleness fixes
- carry concurrent lan/device/notify wave + restore lang mirror identity

## v1.0.31

### ✨ Added
- feedback: tap/navigation sounds wired to the global click capture

### 🐛 Fixed
- site: emit the decode-guard U+FFFD as an escaped token
- release: bump-version mirrors the version constant into the www screen copy

### 📚 Docs
- release: changelog entry for v1.0.30

### 🧩 Other
- v1.0.31
- carry concurrent modal-head/product-image UI edits
- carry concurrent dialog/settings/scene edits + feedback-motion guard
- rebuild public pages with the v1.0.30 version chip

## v1.0.30

### 📚 Docs
- architecture guide, README accuracy, mirror-hygiene rule in CLAUDE.md
- release: changelog entry for v1.0.29

### 🧹 Refactoring
- finish the stitch->nexus rebrand across screens, mirrors and assets

### 🛠 Maintenance
- release-integrity: CI dependency-audit gate, opt-in macOS signing, recorded QA evidence
- add single-source mirror guard; deflake brand-assets splash test
- app: carry screen tweaks (pair, smart, welcome-home) and resync www/ios mirrors
- repo hygiene - drop unreferenced React SPA, binary junk and stale ignores

### 🧩 Other
- v1.0.30

## v1.0.29

### 🐛 Fixed
- mobile: ship the NEXUS brand mark as the app icon and splash
- ios: add the location usage description and lock capability declarations to a test

### 📚 Docs
- release: changelog entry for v1.0.28

### 🧩 Other
- v1.0.29

## v1.0.28

### 🐛 Fixed
- site: make the download mirror an explicit emergency brake
- desktop: losing the single-instance lock must exit before building UI
- android: declare CAMERA so QR pairing can actually open the camera
- site: never downgrade a visitor to a stale installer when the release API is blocked

### 🛠 Maintenance
- release: v1.0.28

## v1.0.27

### 🐛 Fixed
- site: download-card button points at the installer repository
- desktop: never call ready-gated Electron APIs while loading main

### 🛠 Maintenance
- release: v1.0.27 — Windows açılış çökmesi düzeltildi

### 🧩 Other
- stop horizontal content shift when a modal opens

## v1.0.26

### 🧩 Other
- NEXUS — local-first smart home: initial public release (v1.0.26)

## v1.0.25

### ✨ Added
- all-OS readiness - iOS shell synced in pipeline, macOS CI job (flagged), build docs

### 🐛 Fixed
- normalize .gitignore (CRLF broke new patterns) and untrack scripts/archive for real
- verify-site read the moved screens from the repo root (broke CI on linux)

### 🧹 Refactoring
- single-source tree - app screens and JS move from repo root to src/app

### 🛠 Maintenance
- ship 1.0.25 - proper favicon, contributors section ready, all post-1.0.24 fixes
- ignore tool state folders (.wrangler, .audit-shots)
- untrack scripts/archive from the repo (kept on disk)
- move owner-private files out of the repo, untrack legacy archive; community flywheel plan
- remove accidentally committed empty file
- ignore gh-models.tmp

### 🧩 Other
- contributors section (fills when repo goes public); docs scrub private filename
- docs+issues: unsigned-only policy for macOS/iOS - no paid Apple accounts, ever
- natural Turkish downloads heading, FAQ typo fix
- site+docs: drop GitHub/host mentions from downloads copy; changelog English-only
- drop the docs file path from the downloads note (developer speak)
- downloads section covers every published OS package

## v1.0.24

### ✨ Added
- neutral workers.dev subdomain (privacy) + AI fallback models refreshed
- language switcher available to everyone (app, desktop, site)
- payment webhook closes refunds, whop user-id bridge; root og back to EN cover
- branded banners everywhere - og covers, email banners, modal shift fix, invite welcome

### 🐛 Fixed
- site device card shows full TR name; neutral og cover for the bare-domain link; crisp screenshots

### 📚 Docs
- desktop README section down to one authentic EN shot (Demo User, sidebar profile no longer Turkish)
- Apache-2.0 license, desktop screenshots, EN-first README; repo consolidation plan
- TR/EN payment return screenshots
- OSS launch plan, integration roadmap, usability review; professional EN README with brand hero
- manual steps for 1.0.23 (owner checklist + paste-ready SQL)

### 🛠 Maintenance
- ship 1.0.24 - neutral AI subdomain, AI fallback keys live, language switcher for everyone
- remove stray key temp file from history tip; ignore _tmp artifacts
- pass CLOUDFLARE_ACCOUNT_ID for pages deploy (Pages:Edit token cannot auto-discover account)
- site pipeline can upload straight to Cloudflare Pages (single-repo path)
- remove temp patch script

## v1.0.23

### 🐛 Fixed
- clear all small-touch-target findings (25 -> 0) with invisible hit-area expansion

### 🛠 Maintenance
- ship 1.0.23 - security dependency updates and touch-target polish
- remove stray alert-dump file
- deps: close all open security advisories (23 -> 0)
- deps: bump actions/checkout from 4 to 7 (#40)
- deps: bump actions/upload-artifact from 4 to 7 (#41)
- deps: bump the minor-and-patch group across 1 directory with 9 updates (#44)

## v1.0.22

### ✨ Added
- v1.0.22 - multi-provider AI fallback, enter-to-save, android background service, accessibility zoom, perf

### 🐛 Fixed
- scene LAN commands fire again - prev state was a live alias after batch-write rewrite

### 🛠 Maintenance
- desktop artifact upload is informational - never fail the release run for it

### 🧩 Other
- prettier cloud-sync.test.ts

## v1.0.21

### ✨ Added
- sound & motion feedback pack, review fixes, Oct 25-27 pending work

### 🛠 Maintenance
- refresh www output for 1.0.21
- ignore tool state and runtime logs (mimosa, supabase temp, desktop logs)

## v1.0.19

### 🐛 Fixed
- ship 1.0.19 so desktop switches, the camera, and home location stay usable
- stop publishing the web app and keep the site on the same screens

## v1.0.18

### 🐛 Fixed
- keep desktop sign-in inside the app and show the welcome button

## v1.0.17

### 🐛 Fixed
- ship 1.0.17 so the Android release can be signed

## v1.0.16

### ✨ Added
- site: tighten responsive layout and honest platform download CTAs

### 🐛 Fixed
- publish 1.0.16 and keep English fixed outside Turkish devices
- close the remaining honest-product gaps in the app and site
- site: keep platform logos off the footer

## v1.0.15

### ✨ Added
- unify light-theme lilac canvas and ship v1.0.15
- integrations: promote TP-Link Tapo to active local HTTP protocols, remove coming-soon badge, update site and FAQ
- site: polish steps, account hub, lilac theme, live preview and contact modal
- complete cross-platform parity, zero-cost mobile features, desktop background resilience, and site modernization
- site: telefonun içinde gezilebilir gerçek uygulama + dürüst hero ekranları
- app: realtime sync + notification layer, honest platform copy, permanent audits
- site: add avatar & full name handling, rich profile settings, branded contact modal

### 🐛 Fixed
- desktop: hide app menu on onboarding and login, remove language switch pill
- site: refine phone preview mockup, remove web app downloads, and sync with Enard52.github.io
- a11y: dokunma hedefleri gerçek isabet alanıyla ölçülüyor; AA altı iki kontrol kapatıldı
- app: Film/Misafir modunda katalogda olmayan marka adları kaldırıldı
- site: download links, minSdk copy, honest family plan, claim gate
- site: single-source build, honest claims, and a permanent site gate
- site: compact scroll-less modals, full-width buttons, custom dialog alerts, profile redesign, fit pricing cards
- site: harmonize footer column gaps, add english phone screenshots, clarify native vs browser in faq
- ui: align footer logo with flex, sleek segmented navbar lang switcher, universal native push dispatcher, polished bilingual copy
- site: 8 real app screens with interactive tabs in phone mockup, symmetrical responsive plan cards, 100% english parity
- site: modernize legal pages, direct GitHub release downloads, honest plan descriptions
- site: eliminate undefined in pricing/integrations, add robust language switcher, enrich NEXUS+ features
- site: responsive phone mockup sizing and perfect aspect-ratio to fit laptops and mobile
- site: showcase revamp, brand svgs, smartphone preview, remove web-app ctas, expanded footer account links

### 📚 Docs
- manual steps rewritten to the real remaining list

### 🛠 Maintenance
- repo: pin LF line endings for generated text (CRLF churn source)

### 🧩 Other
- modals: polish auth and contact modal alignment and mobile scrolling
- NEXUS update 2026-10-25 19:49
- NEXUS update 2026-10-25 19:42
- NEXUS update 2026-10-25 19:33
- NEXUS update 2026-10-25 19:23
- NEXUS update 2026-10-25 19:14
- NEXUS update 2026-10-25 19:06
- NEXUS update 2026-10-25 18:54
- NEXUS update 2026-10-25 18:47
- NEXUS update 2026-10-25 17:22
- web-app browser links removed; download grid fix
- download version honesty and footer fix (mirror)
- English-only PDFs for Whop (no personal name), generator script

## v1.0.14

### ✨ Added
- server-side pack (delete account, client errors, migrations), automation engine, layout shell, legal PDFs, site polish, scene/device guards, license PolyForm Shield, format fixes
- ai: only real AI answers use credits; local commands free; whop webhook handles real payload shapes

### 🐛 Fixed
- gradle comment encoding

### 🔒 Security
- stronger web app headers; remove stray files with local paths

### 📚 Docs
- rule - test every screen with no devices / one device / offline
- manual steps now point to GitHub issues
- manual steps updated

### 🛠 Maintenance
- release 1.0.14 (version bump)

### 🧩 Other
- scene button says 'no compatible device' when paired devices cannot run the scene
- AI protect scan button says 'add a device first' when no devices
- scene CTA says 'add a device first' when no devices are paired
- operator shown as NEXUS only (no personal name)
- PolyForm Shield 1.0.0 (no personal name); neutral author; remove personal paths/email from scripts
- remove site AI widget and its worker origin
- natural, varied replies (TR/EN)
- ai worker: per-IP spam rate limit (15/min)

## v1.0.13

### ✨ Added
- devices: WiZ, LIFX, Govee (desktop UDP bridge) and Sonoff DIY connectors with protocol tests
- monitor: hourly health check and daily summary to Discord
- Discord daily stats + payment notifications, signed Android release build, Android no longer test
- site: account links and login redirect
- ai: real AI fallback in app chat via Workers AI; worker source in scripts
- site: floating NEXUS AI helper backed by Workers AI

### 📚 Docs
- manual steps - releases are published, catch-up automated
- renumber manual steps
- manual steps final (Google OAuth + email templates done)
- manual steps trimmed
- manual steps after Whop legal/webhook completion
- pending manual steps updated (release blocked by Actions quota)

### 🛠 Maintenance
- version 1.0.13
- web/site auto-deploy, signed Android release workflow, one-time automation setup script, weekly backup, dev rules
- catch-up workflow finishes local-built releases automatically once Actions works

### 🧩 Other
- privacy policy covers Workers AI chat; fix PDF generation
- IndexNow key

## v1.0.12

### ✨ Added
- billing: TRY and USD NEXUS+ plans, honest plan cards and Plus features, new site title; 1.0.12
- legal: single-source TR/EN privacy, terms, refund policies; site pages and Whop PDFs

### 📚 Docs
- Whop business branded; remaining Whop legal docs
- SMTP done
- no captcha (email verification is enough)
- manual steps reflect current verified state
- manual steps updated for Whop webhook, SMTP and live tests

### 🛠 Maintenance
- site: sync footer fixes into www/public

## v1.0.11

### ✨ Added
- billing: NEXUS+ subscriptions via Whop (webhook -> Supabase entitlements), real AI credit allowance (30/day free, 2000/month NEXUS+), real pricing on site; 1.0.11

## v1.0.10

### ✨ Added
- brand support email (nexus.smarthome.app@gmail.com) in site, privacy pages, app feedback form and package metadata; 1.0.10

### 📚 Docs
- free branded Gmail SMTP path, Whop suspension note
- drop Yandex from manual steps
- manual steps updated; site: Search Console verification file
- remove completed Supabase steps
- manual steps list only pending items
- captcha note; sync site fallback version 1.0.9

### 🛠 Maintenance
- seo: Bing verification meta, manual steps updated

## v1.0.9

### ✨ Added
- account: real Supabase account sync (profile/settings/scenes restore), real password reset + change, session key fix, auto-sync on every page; desktop: background update checks + compact green update icon beside theme toggle; 1.0.9

### 🛠 Maintenance
- drop legacy server-bundle job (pipeline replaced by desktop-release + www sync)
- cloud-config.js is generated, not tracked
- site: sync www/public with published site (1.0.8)
- point stale tests at www/public and scripts/sync-www.mjs; docs: search-engine registration steps

### 🧩 Other
- normalize line endings (prettier lf) for flagged files

## v1.0.8

### ✨ Added
- site,app: SEO + brand download cards, remove unverified contact emails, point to nexus-smarthome.pages.dev, drop 500MB placeholder installers from web bundle; bump 1.0.8
- auth: Google sign-in via Supabase OAuth redirect; set user before writing session

### 🧩 Other
- remove outdated docs, backups, debug images, macOS build target; update README and manual guide

## v1.0.7

### 🛠 Maintenance
- desktop: bump to 1.0.7 (cloud sync enabled)
- desktop: inject cloud config from repo variables; add proprietary LICENSE; legal step in manual guide
- desktop: write cloud-config.js from repo variables so released builds have cloud sync

## v1.0.6

### 🐛 Fixed
- plus: no fake subscription; show coming-soon message

### 📚 Docs
- account, Supabase and sync test steps in manual guide
- manual steps guide (lowest-cost path)

### 🛠 Maintenance
- desktop: bump to 1.0.6

### 🧩 Other
- English translations for new desktop/app strings
- prettier formatting for CI

## v1.0.5

### ✨ Added
- NEXUS 1.0.3 — update download, AI card, device warnings, option pickers, sticky desktop header, responsive fixes
- desktop: redesign update card and NEXUS AI sidebar button; bump to 1.0.2
- authentic brand SVGs, full Turkish localization, and Live badge alignment

### 🐛 Fixed
- home: quick-run card icons match default card icon size, no circle wrapper
- home: quick-run cards use the same size and 2-column grid as other home cards
- desktop: AI card full width, icon aligned with profile avatar
- settings: hide empty update card
- ui: center dialog title and message
- ui: primary action buttons use brand blue in both themes
- ui: stable scrollbar gutter and page fade-in to prevent content shift on navigation
- desktop: sticky header and message tabs; final browser sweep fixes
- marketing: resolve footer redirect loop, fix text overflow in cards, and optimize 60fps scrolling

### 🧹 Refactoring
- marketing: remove context tags from automation card

### 🛠 Maintenance
- desktop: bump to 1.0.5 (windows, macos, linux)
- desktop: bump to 1.0.4
- remove 59 unreferenced product JPGs (replaced by PNG catalog images, -12.9 MB)
- desktop: bump version to 1.0.1

### 🧩 Other
- NEXUS update 2026-10-24 17:06
- NEXUS update 2026-10-24 03:52
- NEXUS update 2026-10-24 03:44
- NEXUS update 2026-10-24 03:33

