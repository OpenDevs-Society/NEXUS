<p align="center">
  <img src="branding/banner-en.png" alt="NEXUS+ — The Intelligence Layer for Your Smart Home" width="880"/>
</p>

# NEXUS — local-first smart home

Control lights, plugs, blinds and climate from **one dashboard on your home network**. Install NEXUS on Windows, Linux, macOS or Android and sign in with a free account. Local control and Home Assistant connections are included. Some devices need a bridge or local access enabled in the manufacturer’s app.

### Other languages

- [Polski](docs/translations/README.pl.md) ([FAQ](docs/translations/FAQ.pl.md))
- [Türkçe](docs/translations/README.tr.md) ([SSS](docs/translations/FAQ.tr.md))

<p align="center">
  <img src="docs/store/screenshots/en/01-home.png" width="420" alt="Home screen on desktop with devices and their live state"/>
  <img src="docs/store/screenshots/en/02-light.png" width="420" alt="Light control: brightness, colour and tone"/>
  <img src="docs/store/screenshots/en/05-leaving-home.png" width="420" alt="Leaving home summary: what is still on"/>
  <img src="docs/store/screenshots/en/07-home-dark.png" width="420" alt="Home screen, dark theme"/>
</p>
<p align="center"><sub>NEXUS desktop screens captured with simulated device data.</sub></p>

<p align="center">
  <img src="www/public/images/shots/en/home.png" width="200" alt="Mobile dashboard"/>
  <img src="www/public/images/shots/en/smart.png" width="200" alt="Smart apps"/>
  <img src="www/public/images/shots/en/lighting.png" width="200" alt="Lighting controls"/>
  <img src="www/public/images/shots/en/dark/scenes.png" width="200" alt="Movie mode in dark theme"/>
</p>

## Why NEXUS

- **Local control.** Connect compatible devices from multiple brands directly or through Home Assistant. Check [supported features and test coverage](docs/COMPATIBILITY.md) for your model.
- **Desktop schedules.** Keep NEXUS running in the system tray to run schedules and sunset triggers with the window closed.
- **NEXUS AI.** Try “turn off the living room lights” or “set the heat to 22 degrees”. Local commands run on your network. Cloud AI includes 30 replies per day for free or 2,000 per month with NEXUS+. [Voice support](docs/VOICE.md) depends on your device.
- **Account and privacy.** Rooms, devices and scenes sync across your screens. Device passwords stay on the device where you entered them. Cloud AI receives your message and relevant device context.
- **Automations** on time, device state, weather, sensors, security mode and arriving/leaving home (phone, app open).
- **Verify your download** with SHA-256 or build provenance: [docs/VERIFY-DOWNLOAD.md](docs/VERIFY-DOWNLOAD.md). Questions: [docs/FAQ.md](docs/FAQ.md).
- **Global UI.** 68 languages supported out of the box across both the app and the marketing website.
  Add or contribute to a language: [docs/TRANSLATING.md](docs/TRANSLATING.md).

## Desktop

The desktop layout includes a navigation sidebar, tray mode and background automations.

<p align="center">
  <img src="docs/store/screenshots/en/04-room-scenes.png" width="640" alt="Room scenes on desktop"/>
</p>

## Screens & app

| Platform                         | Install                                                                                                                                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Windows 10/11 | [Microsoft Store (x64)](https://apps.microsoft.com/detail/9NKF7SWW5RSN) · [EXE (x64 + ARM64)](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Setup.exe) |
| macOS (Intel + Apple Silicon) | [DMG](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.dmg) · [ZIP](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-mac.zip) |
| Linux x64 | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux.rpm) |
| Linux ARM64 (Raspberry Pi) | [AppImage](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.AppImage) · [DEB](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.deb) · [RPM](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-linux-arm64.rpm) |
| Android 8.0+ | [APK](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-Android.apk) |
| iOS | [Download IPA](https://github.com/Enard52/nexus-releases/releases/latest/download/NEXUS-ios-unsigned.ipa) · Sign the IPA before installing. [Installation guide](docs/IOS-BUILD.md) |
| Web                              | [nexus-smarthome.pages.dev](https://nexus-smarthome.pages.dev) — marketing site, account, downloads & billing                                                                                                                                                                     |

Unsigned Windows and macOS files. [SHA-256](https://github.com/Enard52/nexus-releases/releases/latest)

## Architecture (single source, three shells)

```
src/app (single source)                generated copies — never edit by hand
├─ nexus-*.html   66 screens  →  www/  (sync-www.mjs)        → same UI in desktop & Android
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

- **Accounts & sync:** Supabase (email + Google); device data stays local.
- **Billing:** Whop (NEXUS+ monthly/yearly, TRY/USD) → signed webhook → entitlements.
- **Automations:** `automation-engine.js` runs on-device; survives on the desktop
  tray (`automation-worker.html`).

## Development

> The commands below are for **contributors**. End users never run them (nor
> `npm start`): install the desktop app or APK from the table above — the
> installer creates the shortcut and launches the app; everything (LAN bridge,
> automations, voice) runs inside it.

```bash
pnpm install
pnpm test                              # full suite (unit + guard tests)
node scripts/sync-www.mjs              # root → www
node desktop/scripts/prepare-app.cjs   # → desktop/app
npx cap sync android                   # → android (rebuild APK for release)
npm run audit:ui                       # 66 screens × 8 viewport profiles audit
npm run audit:i18n:coverage            # translation coverage gate
```

Release flow: push to `main` → marketing site deploys; tag `v*` → signed desktop +
Android builds land in
[nexus-releases](https://github.com/Enard52/nexus-releases) (checksums + SBOM).

## Documentation

- `docs/ARCHITECTURE.md` — the full architecture map (single source, shells, security posture, release flow)
- `docs/QA.md` — verification ladder: CI gates, recorded UI/flow audit results, what still needs real hardware
- `docs/BUILD-ALL-PLATFORMS.md` — platform build matrix
- `docs/INTEGRATIONS.md` — integration roadmap (zero-budget first)
- `docs/USABILITY.md` — usability audit results and next quick wins
- `ROADMAP.md` — what is done, in progress, and what the community can take
- `docs/CONNECTORS.md` — generated connector support matrix (transport, tests, hardware-verification status; `node scripts/gen-connector-matrix.mjs`)
- `docs/COMPATIBILITY.md` — device compatibility and real-device reports (file a [device report](https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml))
- `docs/REMOTE-ACCESS.md` — reach your home from outside with a free VPN
- `GOVERNANCE.md` — how decisions and reviews work
- `CLAUDE.md` — contributor rules (honesty, secrets, single-source pricing)
- Legal: `legal-pdf/` (reference PDFs) and 68 localized legal versions generated in `www/public/<lang>/` (privacy, terms, refund)

## License

[Apache-2.0](LICENSE) — the same license Home Assistant uses: anyone may use,
modify and ship NEXUS, with an explicit patent grant. The NEXUS name and logo
stay with the project (see `TRADEMARKS.md`).
