# Roadmap

NEXUS is local-first: it controls devices over your own network, with no hub and no vendor cloud.
This page says what is done, what is being built, and where help is welcome. Everything is free to
contribute to; no hardware purchase or paid account is required for the items marked _code-only_.

Honesty rule: a feature is "done" only if it works for real. Connectors are written from public
protocol documentation and covered by automated tests, but **most have not been verified on real
hardware yet** — see [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) and
[docs/HARDWARE-VERIFICATION.md](docs/HARDWARE-VERIFICATION.md).

## Release priorities

Preserve working behavior. Ship fixes in independently reversible changes and use
[QA](docs/QA.md) for the local checks. Record the exact app build, platform and outcome
for each external test. A simulator result covers only the simulated path.

| Order | Work                                  | Evidence to advance                                                                                                                                                                                                                                       |
| ----- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Protect existing workflows            | Build from a clean checkout. Pass the suite, keyboard and automation checks, notification permissions, responsive layouts and per-account preferences.                                                                                                    |
| 2     | Prove local control                   | On Android and Windows, pair a real device, send a command, read back its state, disconnect it and reconnect. Report each verified model in the compatibility list.                                                                                       |
| 3     | Verify accounts and data              | Restore a backup into a clean profile. Check that device secrets stay local. Test invite, access removal and ownership transfer with two accounts.                                                                                                        |
| 4     | Verify paid access and cloud services | In staging, test the schema updates, purchase, repeated webhook, refund and AI quota. Confirm that revocation survives sign-in and sync. Test closed-app push on Android and web.                                                                         |
| 5     | Check usability and performance       | Test screen readers, large text and four app languages. Compare cold start, idle CPU, memory and battery use against the prior build on the same devices. Keep the completed [script policy](docs/CSP-MIGRATION.md) covered by source and runtime checks. |
| 6     | Qualify each platform                 | Start with Android and Windows. Test fresh install, upgrade, data retention and rollback. Record Linux, macOS and iOS results separately. Keep unverified platforms labeled.                                                                              |
| 7     | Expand device support                 | Prioritize requests backed by hardware. Prototype cameras, background location and Matter separately. Require permission handling, failure states and device reports before advertising support.                                                          |

## Interface acceptance

- Inspect the actual screens after layout checks. A page can fit the viewport while a label wraps or a sticky bar covers a result.
- On phones, keep all three Smart tabs on one line in Turkish, English, German and Spanish from 320 px. At larger text sizes, allow horizontal tab scrolling without moving the page sideways.
- Keep the search field and category controls close together in Settings and Notifications. Verify the first result remains usable when searching, clearing, scrolling and changing categories.
- Check light and dark themes, large text, keyboard focus, selected tabs, expanded security sections and touch targets. Verify visible feedback for empty, paired, offline, loading and failed states.
- Walk through sign-in, first pairing, first successful command, automation creation, invite, backup and restore on release builds. Record platform, viewport, language and any manual findings alongside the automated report.

## Release qualification (2026-12-25)

The automated code pass has **2,907 passing tests**, **1,072 full UI measurements with
zero findings**, and a live English sweep with zero untranslated Turkish strings across
132 screen-profile opens. All 1,414 source UI strings have dictionary entries. The
320 px card picker keeps its translated category labels on one line in Turkish, German
and Spanish. Four automated RTL sweeps add 2,440 measurements across Arabic, Persian,
Hebrew and Urdu; the Urdu timeout was clean on a focused rerun. Native-speaker review
and screen-reader use remain open.

Version **1.0.76 is published** at [the public release page](https://github.com/Enard52/nexus-releases/releases/tag/v1.0.76). Windows, Linux x64 and ARM64, Android, and macOS release jobs passed. CI, UI states, CodeQL, site deployment and the post-release smoke check passed. The public manifests report 1.0.76; all ten published package SHA-256 entries match GitHub's asset digests, and the Windows manifest size matches its installer. Windows and macOS packages are unsigned; macOS notarization was skipped. The Microsoft Store is a separate channel and this GitHub release does not update its package. Detailed evidence and limits are in [QA](docs/QA.md).

Release publication does not close the external qualification work in priorities 2–6. A
clean Android 36 emulator passed an in-place update from the public signed 1.0.75 APK to
1.0.76; the package UID and data directory stayed the same. This did not assert the
contents of a signed-in user's data, and a physical phone still needs testing. The
isolated Family database migration checks now pass in a local PostgreSQL 16 container;
hosted Supabase, payment and cron behavior remain unverified. Real-device LAN control and
HomeKit pairing, closed-app push, macOS signing/notarization and iOS/Xcode testing remain
open. Automated RTL layout checks covered Arabic, Persian, Hebrew and Urdu; native-speaker
visual review and screen-reader use remain open. See [QA](docs/QA.md) for exact evidence.

## Done

- Local control for 16 device families (Shelly, Tasmota, WLED, ESPHome, Hue, Home Assistant, Kasa, Tapo,
  Yeelight, Sonoff DIY, WiZ, LIFX, Govee LAN, Tuya local, Zigbee2MQTT, Wake-on-LAN) and a HomeKit bridge on desktop
- Sensor events (motion, door/window, smoke/water) with critical alerts that pass quiet hours
- Automations with time, device-state, weather, sensor, security-mode and (mobile app, while open) arrive/leave-home triggers
- Optional remote address for a device or hub (VPN or port forwarding), tried only when the local address does not answer
- Android home-screen widget showing the last device state saved by the app (built, not yet tried on a real phone)
- Notification setup after sign-in, per-category sound and vibration, Android action buttons
- Account security: two-factor authentication; honest empty, offline and error states on every screen
- Device credentials stay on the device; on desktop they are encrypted with the operating-system keychain
- Local error log you can read and copy, adjustable sync interval, headers that hide while scrolling
- Backup and restore of local settings, automations and the device list (no secrets are ever exported)
- Automated checks on every change: typecheck, unit and integration tests, format, dependency audit, secret scan, UI states and
  accessibility checks
- Dedicated tablet / iPad layouts, desktop & tablet category filter tabs, isolated interactive Demo Home preview, and updated 68-language marketing site
- Turkish [README](docs/translations/README.tr.md) and [FAQ](docs/translations/FAQ.tr.md) translations
- Polish [README](docs/translations/README.pl.md) and [FAQ](docs/translations/FAQ.pl.md) translations
- Release checksums (SHA-256) for every platform; build provenance for Android

## Built, waiting for real-world testing

The code is in place; what is missing is someone trying it on real hardware. Nothing below has been verified end
to end yet.

- Server-backed Family (shared home, invites, permissions, chat, activity feed)
- ONVIF HTTP JPEG snapshot discovery and display (manual pairing; no RTSP live view or HTTP Digest-only authentication)
- Push notifications when the app is closed (web and Android)
- The Android-specific notification features on a real phone

## Help wanted

| Area                   | What                                                                                            | Needs                     |
| ---------------------- | ----------------------------------------------------------------------------------------------- | ------------------------- |
| **Verify on hardware** | Try your device and file a [device report][device-report]                                       | A real device, 10 minutes |
| **Test Family**        | Create a home, invite a second account, chat, check permissions                                 | Two accounts, two devices |
| **Test push**          | Closed-app notification on a phone or browser                                                   | A phone                   |
| New brands             | Open a [device support request][device-support] or write a connector                            | Code, ideally the device  |
| Translations           | Add or fix languages                                                                            | Code-only                 |
| Background location    | Arrive/leave triggers while the app is closed (needs background-location permission and review) | Code, a phone to test     |
| Windows arm64 build    | Verify the configured x64/arm64 NSIS installer and automatic updates on both architectures      | An arm64 Windows device   |
| Cameras                | RTSP live view, HTTP Digest-only cameras, and real ONVIF device verification                    | Code, an IP camera        |
| Matter                 | Open-source SDK, long term                                                                      | Experience with Matter    |
| Screen-reader pass     | Manual accessibility testing with real assistive tech                                           | A screen reader           |

[device-report]: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_report.yml
[device-support]: https://github.com/OpenDevs-Society/NEXUS/issues/new?template=device_support.yml

## How to take something

1. Open an issue or comment on an existing one so nobody duplicates the work.
2. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the rules in [CLAUDE.md](CLAUDE.md) (nothing fake, no secrets in the repo, every screen works in three states).
3. Open a pull request. CI must pass; a maintainer reviews it ([GOVERNANCE.md](GOVERNANCE.md)).

Not planned: anything that needs a vendor cloud, hides a failure behind a fake success, or sends
user data to a service we do not name in the privacy policy.
