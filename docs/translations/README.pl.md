<p align="center">
  <img src="../../branding/banner-en.png" alt="NEXUS+ — warstwa inteligencji dla Twojego inteligentnego domu" width="880"/>
</p>

> **Język / Language:** Polski · [English](../../README.md) · [FAQ (Polski)](FAQ.pl.md)

# NEXUS — inteligentny dom działający lokalnie (local-first)

Jedna aplikacja, która rozmawia z Twoimi urządzeniami **bezpośrednio w Twojej sieci lokalnej** — bez huba, bez chmury producenta i bez wymaganej subskrypcji. Windows · Linux · macOS · Android. iOS: zainstaluj niepodpisany plik IPA przez sideloading lub zbuduj ze źródeł.

> **Zasada projektu: aplikacja nigdy nie udaje.** Prawdziwe stany urządzeń, automatyzacje, które
> rzeczywiście działają, oraz rzetelne dane o zużyciu energii. Wszystko, co nie jest jeszcze obsługiwane,
> jest wyraźnie oznaczone w interfejsie.

<p align="center">
  <img src="../../www/public/images/shots/en/home.png" width="200" alt="Ekran główny (mobile)"/>
  <img src="../../www/public/images/shots/en/scenes.png" width="200" alt="Sceny (mobile)"/>
  <img src="../../www/public/images/shots/en/energy.png" width="200" alt="Energia (mobile)"/>
  <img src="../../www/public/images/shots/en/chat.png" width="200" alt="Czat AI (mobile)"/>
</p>

## Dlaczego NEXUS

- **Sterowanie przede wszystkim lokalne.** Shelly, Tasmota, WLED, ESPHome, Philips Hue, Home Assistant
  oraz Sonoff (DIY) przez lokalne HTTP; TP-Link Kasa i Yeelight przez lokalne TCP;
  WiZ, LIFX i Govee przez UDP; Wake-on-LAN. Wykrywane urządzenia parują się w sieci LAN bez danych konta dla poszczególnych
  urządzeń; łączniki konfigurowane ręcznie, takie jak ONVIF, jawnie proszą o adres
  Device Service URL i wymagane dane logowania. Konektory zostały napisane
  na podstawie publicznej dokumentacji protokołów i przetestowane na symulowanych urządzeniach; **większość nie została jeszcze zweryfikowana
  na prawdziwym sprzęcie** — zobacz [docs/COMPATIBILITY.md](../COMPATIBILITY.md) i pomóż nam zweryfikować Twoje urządzenia.
- **Aplikacja desktopowa z prawdziwymi automatyzacjami w zasobniku systemowym.** Program dla Windows/Linux uruchamia ten sam
  interfejs w powłoce desktopowej z panelem bocznym, działa w zasobniku systemowym i podtrzymuje wykonywanie
  harmonogramów oraz wyzwalaczy zachodu słońca nawet po zamknięciu okna.
- **Wbudowany asystent AI z darmowym limitem.** Czat wykonuje polecenia urządzeń lokalnie
  („wyłącz światła w salonie”, „ustaw klimatyzację na 22”); tryb awaryjny w chmurze wykorzystuje
  łańcuch wielu dostawców (Cloudflare → Groq → Gemini → OpenRouter) z darmowym
  dziennym limitem kredytów. Obsługa głosu (wejście/wyjście) nie wymaga klucza API ani serwera: rozpoznawanie mowy
  oraz synteza mowy dla każdego języka (wszystkie 68 języków interfejsu, dokładne dopasowanie lokalizacji i głosu,
  nigdy w niewłaściwym języku) korzystają z własnych głosów urządzenia
  (zobacz [docs/VOICE.md](../VOICE.md)).
- **Prywatność wbudowana w architekturę.** Polecenia urządzeń nigdy nie opuszczają Twojej sieci. Synchronizacja
  w chmurze jest opcjonalna i przechowuje wyłącznie profil oraz ustawienia — nigdy poświadczeń urządzeń,
  które pozostają na urządzeniu (szyfrowane pękiem kluczy systemu operacyjnego / Android Keystore).
- **Automatyzacje** oparte na czasie, stanie urządzeń, pogodzie, czujnikach, trybie bezpieczeństwa oraz przyjściu/wyjściu z domu (telefon, otwarta aplikacja).
- **Zweryfikuj pobrany plik** za pomocą sumy SHA-256 lub poświadczenia kompilacji: [docs/VERIFY-DOWNLOAD.md](../VERIFY-DOWNLOAD.md). Pytania i odpowiedzi: [FAQ (Polski)](FAQ.pl.md) ([docs/FAQ.md](../FAQ.md)).
- **Globalny interfejs.** 68 języków obsługiwanych od razu po instalacji zarówno w aplikacji, jak i na stronie marketingowej.
  Dodaj język lub pomóż w tłumaczeniu: [docs/TRANSLATING.md](../TRANSLATING.md).

## Wersja desktopowa

Program desktopowy nie jest zwykłą stroną internetową opakowaną w okno — otrzymuje dedykowany, szeroki układ
z bocznym paskiem nawigacji, trybem zasobnika systemowego (tray) oraz działającym w tle procesem automatyzacji:

<p align="center">
  <img src="../../www/public/images/shots/desktop/home.png" width="640" alt="Panel desktopowy"/>
</p>

## Ekrany i aplikacje

| Platforma                        | Instalacja                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows x64 + arm64              | [Instalator](https://github.com/Enard52/nexus-releases/releases/latest) z tej samej strony wydań (wbudowana automatyczna aktualizacja)                                                                                                                                                                                      |
| Linux x64 + ARM64 (Raspberry Pi) | AppImage + deb + rpm z tej samej strony wydań (`NEXUS-linux*`, `NEXUS-linux-arm64*`)                                                                                                                                                                                                                                        |
| Android                          | Podpisany plik APK z tej samej strony wydań                                                                                                                                                                                                                                                                                 |
| macOS                            | `.dmg` / `.zip` z tej samej strony wydań                                                                                                                                                                                                                                                                                    |
| iOS                              | Niepodpisany plik `.ipa` do instalacji przez sideloading przy użyciu darmowego Apple ID (AltStore / Sideloadly), dołączany do wydania po zbudowaniu; lub kompilacja ze źródeł — zobacz [docs/BUILD-ALL-PLATFORMS.md](../BUILD-ALL-PLATFORMS.md). Powiadomienia push wymagają płatnego konta Apple i nie są dostępne na iOS. |
| Web                              | [nexus-smarthome.pages.dev](https://nexus-smarthome.pages.dev/) — strona produktu, konto, pobieranie i rozliczenia                                                                                                                                                                                                          |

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
