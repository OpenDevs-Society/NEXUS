<p align="center">
  <img src="../../branding/banner-en.png" alt="NEXUS+ — warstwa inteligencji dla Twojego inteligentnego domu" width="880"/>
</p>

> **Język / Language:** Polski · [English](../../README.md) · [FAQ (Polski)](FAQ.pl.md)

# NEXUS — inteligentny dom działający lokalnie (local-first)

Steruj światłem, gniazdkami, roletami i klimatyzacją **w sieci domowej z jednego panelu**. Zainstaluj NEXUS w systemie Windows, macOS, Linux, Android lub iOS i zaloguj się na bezpłatne konto. Sterowanie lokalne i połączenie z Home Assistant są bezpłatne. Niektóre modele wymagają mostka lub włączenia dostępu lokalnego w aplikacji producenta.

<p align="center">
  <img src="../../www/public/images/shots/en/home.png" width="200" alt="Ekran główny (mobile)"/>
  <img src="../../www/public/images/shots/en/scenes.png" width="200" alt="Sceny (mobile)"/>
  <img src="../../www/public/images/shots/en/energy.png" width="200" alt="Energia (mobile)"/>
  <img src="../../www/public/images/shots/en/chat.png" width="200" alt="Czat AI (mobile)"/>
</p>

## Dlaczego NEXUS

- **Sterowanie lokalne.** Połącz urządzenia różnych marek bezpośrednio lub przez Home Assistant. Zobacz [zgodność i wyniki testów](../COMPATIBILITY.md).
- **Harmonogramy na komputerze.** Gdy aplikacja działa w zasobniku systemowym, harmonogramy i reguły zachodu słońca działają również po zamknięciu okna.
- **NEXUS AI.** Sterowanie urządzeniami odbywa się lokalnie. Bezpłatny plan obejmuje 30 odpowiedzi AI w chmurze dziennie, a NEXUS+ 2000 miesięcznie. [Obsługa głosu](../VOICE.md) zależy od urządzenia.
- **Prywatność.** Konto synchronizuje pokoje, urządzenia i sceny. Hasła do urządzeń pozostają na sprzęcie, na którym je wpisano. Do usługi AI w chmurze trafia wiadomość i potrzebne informacje o urządzeniach.
- **Automatyzacje** oparte na czasie, stanie urządzeń, pogodzie, czujnikach, trybie bezpieczeństwa oraz przyjściu/wyjściu z domu (telefon, otwarta aplikacja).
- **Zweryfikuj pobrany plik** za pomocą sumy SHA-256 lub poświadczenia kompilacji: [docs/VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md). Pytania i odpowiedzi: [FAQ (Polski)](FAQ.pl.md) ([docs/FAQ.md](../FAQ.md)).
- **Globalny interfejs.** 68 języków obsługiwanych od razu po instalacji zarówno w aplikacji, jak i na stronie marketingowej.
  Dodaj język lub pomóż w tłumaczeniu: [docs/TRANSLATING.md](../TRANSLATING.md).

## Wersja desktopowa

Wersja na komputer ma boczny panel nawigacji i działa w zasobniku systemowym, dzięki czemu automatyzacje mogą działać w tle.

<p align="center">
  <img src="../../www/public/images/shots/desktop/home.png" width="640" alt="Panel desktopowy"/>
</p>

## Ekrany i aplikacje

| Platforma                        | Instalacja                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows 10/11 | [Microsoft Store (x64)](https://apps.microsoft.com/detail/9NKF7SWW5RSN) · [EXE (x64 + ARM64)](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Setup.exe) |
| macOS (Intel + Apple Silicon) | [DMG](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.dmg) · [ZIP](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.zip) |
| Linux x64 | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.rpm) |
| Linux ARM64 (Raspberry Pi) | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.rpm) |
| Android 8.0+ | [APK](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Android.apk) |
| iOS | [Pobierz IPA](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-ios-unsigned.ipa) · Przed instalacją podpisz plik IPA. [Instrukcja instalacji](../IOS-BUILD.md) |
| Web                              | [nexus-smarthome.pages.dev](https://nexus-smarthome.pages.dev/) — strona produktu, konto, pobieranie i rozliczenia                                                                                                                                                                                                          |

Pliki dla systemów Windows i macOS nie są podpisane. [SHA-256](https://github.com/Enard52/nexus-releases/releases/latest)

## Architektura (jedno źródło, trzy powłoki)

```
src/app (single source)                generated copies — never edit by hand
├─ nexus-*.html   64 screens  →  www/  (sync-www.mjs)        → same UI in desktop & Android
├─ *.js (theme, data, device-    →  desktop/app (prepare-app)  → Electron (nexus:// protocol)
│  controls, lan-connectors,     →  android assets (cap sync)  → Capacitor APK (signed)
│  automation-engine.js)
├─ css/            design system + shell metrics (--nx-header-h/--nx-nav-h)
├─ www/public/     marketing site (site-content.mjs + site-build.mjs) → nexus-smarthome.pages.dev
├─ supabase/       Edge Functions + migrations (accounts, billing webhooks, invites)
├─ scripts/        build/verify tooling (measure-layout, verify-site, site-*, legal-pdf…)
├─ packages/       unit-tested modules (vitest: 2,978 tests) — mirror & hygiene guards included
└─ desktop/        Electron main/preload (tray mode, auto-update, automation worker)
```

- **Konta i synchronizacja:** Supabase (e-mail + Google); dane urządzeń pozostają lokalnie.
- **Rozliczenia:** Whop (NEXUS+ miesięczny/roczny, TRY/USD) → podpisany webhook → uprawnienia.
- **Automatyzacje:** `automation-engine.js` działa na urządzeniu; na komputerze podtrzymywane są w zasobniku
  systemowym (`automation-worker.html`).

## Rozwój projektu

> Poniższe polecenia są przeznaczone dla **współtwórców**. Użytkownicy końcowi nigdy ich nie uruchamiają (ani
> `npm start`): zainstaluj aplikację desktopową lub plik APK z tabeli powyżej —
> instalator tworzy skrót i uruchamia aplikację; wszystko (mostek LAN,
> automatyzacje, obsługa głosu) działa wewnątrz niej.

```bash
pnpm install
pnpm test                              # full suite (unit + guard tests)
node scripts/sync-www.mjs              # root → www
node desktop/scripts/prepare-app.cjs   # → desktop/app
npx cap sync android                   # → android (rebuild APK for release)
npm run audit:ui                       # 63 screens × 4 device profiles audit
npm run audit:i18n:coverage            # translation coverage gate
```

Przepływ wydań: wypchnięcie na gałąź `main` → automatyczne wdrożenie strony marketingowej; tag `v*` → podpisane kompilacje
desktopowe oraz dla Androida trafiają do
[nexus-releases](https://github.com/Enard52/nexus-releases) (sumy kontrolne + SBOM).

## Dokumentacja

- `docs/ARCHITECTURE.md` — pełna mapa architektury (jedno źródło, powłoki, model bezpieczeństwa, przepływ wydań)
- `docs/QA.md` — ścieżka weryfikacji: bramki CI, zapisane wyniki audytu UI/przepływów, co nadal wymaga prawdziwego sprzętu
- `docs/BUILD-ALL-PLATFORMS.md` — macierz budowania dla wszystkich platform
- `docs/INTEGRATIONS.md` — plan rozwoju integracji (najpierw rozwiązania bezkosztowe)
- `docs/USABILITY.md` — wyniki audytu użyteczności i kolejne szybkie usprawnienia
- `ROADMAP.md` — co jest gotowe, co jest w trakcie prac i co może przejąć społeczność
- `docs/CONNECTORS.md` — wygenerowana macierz wsparcia konektorów (transport, testy, status weryfikacji sprzętowej; `node scripts/gen-connector-matrix.mjs`)
- `docs/COMPATIBILITY.md` — kompatybilność urządzeń i raporty z prawdziwych urządzeń (utwórz [zgłoszenie urządzenia](https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml))
- `docs/REMOTE-ACCESS.md` — zdalny dostęp do domu z zewnątrz za pomocą darmowego VPN
- `GOVERNANCE.md` — jak podejmowane są decyzje i jak przebiegają przeglądy
- `CLAUDE.md` — zasady dla współtwórców (uczciwość, sekrety, cennik z jednego źródła)
- Dokumenty prawne: `legal-pdf/` (referencyjne pliki PDF) oraz 68 zlokalizowanych wersji dokumentów prawnych wygenerowanych w `www/public/<lang>/` (polityka prywatności, regulamin, zwroty)

## Licencja

[Apache-2.0](../../LICENSE) — ta sama licencja, z której korzysta Home Assistant: każdy może używać,
modyfikować i dystrybuować NEXUS, z wyraźnym udzieleniem licencji patentowej. Nazwa oraz logo NEXUS
pozostają przy projekcie (zobacz `TRADEMARKS.md`).
