# NEXUS — QA Ladder

What is verified automatically, on which channel, and what still needs a
human with hardware. The latest local checks used Windows.
The suite itself is the source of truth (`pnpm test`). Historical CI results
below do not imply that a release or hosted workflow ran locally.

## Local release checks

### 1.0.84

Type checking, 3,324 tests in 184 files, the desktop payload check and the site
smoke suite passed. All 68 live landing pages matched the generated link and
asset references. The deployed phone screenshot files matched the local build.
The Turkish and English Store upload sets matched the 20 repository screenshots.
This comparison covers the files prepared for upload. Store publication remains
subject to Microsoft certification.

The public release exposed all 25 expected assets. GitHub's recorded digests
matched the checksums for all 11 packages. All four desktop updater manifests
reported 1.0.84. These checks cover distribution metadata and availability.
Physical device pairing, live payments and installation on every supported
operating system require separate verification.

### 1.0.78 · 2026-12-30

Windows with Node 24.20.0 passed 3,274 tests, type checking, 23 accessibility checks,
the automation checks and the responsive layout suite. The 1,072 Turkish UI measurements
across 66 screens include focused reruns of the device dashboard, redirected pages, map,
video and scenario editor. The report had no remaining layout findings. The editor uses
a sample scenario. Opening the editor without an ID is tested separately as a redirect.
External requests were blocked during these measurements.

All 340 localized site header checks passed. The 68 landing pages referenced the current
32 phone screenshots in both themes. The 14 desktop screenshots use simulated Home
Assistant responses. The x64 APPX passed MakeAppx extraction and the packaged application
opened onboarding, Home, Smart, Discover, Profile and Settings with an isolated profile.
The Android release build passed signature and alignment checks. These checks do not
cover Microsoft Store installation, a physical phone, iOS or live home hardware.

### Earlier checks

| Command                                             | Local result and limits                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`                                        | Static build passed with no pre-existing public directory. No server or installer is built by this command.                                                                                                                                                                                                                                                                                                                                                                         |
| `node scripts/qa-ui-states.mjs`                     | 62 screens × 3 states, no reported violations. Public authentication pages are excluded.                                                                                                                                                                                                                                                                                                                                                                                            |
| `pnpm verify:layout`                                | 320, 360, 390 and 430 px phones plus 768 px tablet and 1920 px desktop × three densities. Zero page overflow. Checks phone search, expanded security panel, reload, account and preview isolation. At 320 px, all three Smart tabs stay on one line in Turkish, English, German and Spanish, with no tab-row overflow. It also checks the DND program title remains below its header in a 844×390 landscape phone after its time wheels initialize. Load times are diagnostic only. |
| `pnpm verify:notify`                                | Browser permission grant, denial at prompt, previously denied state, muted events and intercepted channel delivery passed. Real push remains open.                                                                                                                                                                                                                                                                                                                                  |
| `node scripts/verify-a11y.mjs`                      | **23/23** keyboard, search, focus, undo and live-region checks passed. The test fixture fixes Turkish as the language. Manual screen-reader testing remains open.                                                                                                                                                                                                                                                                                                                   |
| `node scripts/verify-automation-live.mjs`           | **15/15** checks passed with a fixed local clock, including run history, device-free states and browser trigger availability.                                                                                                                                                                                                                                                                                                                                                       |
| `pnpm verify:lan-e2e` and `pnpm verify:virtual-lab` | **10/10** local HTTP checks and **11/11** virtual lab tests passed. Physical model reports remain open.                                                                                                                                                                                                                                                                                                                                                                             |
| `pnpm audit --audit-level high`                     | No known dependency vulnerabilities.                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## UI and account regression checks

Run `pnpm verify:layout` on the synchronized shell. In Turkish at widths 320, 360, 390
and 430, it checks all three Smart tab selections and the gap above the category buttons
in Settings and Notifications (12 px observed). Set `NEXUS_UI_PREVIEW` to a local directory
to capture those screens. The same run verifies arrow-key navigation, expansion state,
profile script loading and a backup round trip into another account without a device key.
The same run checks that scrolling the DND time wheels does not fold its page header over the
title on an 844×390 landscape phone.

Run `pnpm verify:family-db` with Docker available. This starts an isolated PostgreSQL 16
container, creates two local test identities and runs the repository migrations with
minimal auth functions. It checks rollback, repeat application, permissions, visibility,
invites, shared AI quota, membership revocation and ownership transfer. The test changes
an entitlement row locally. It does not process a payment or run hosted cron jobs.

## Visual screen pass (2026-12-25)

Start `py -m http.server 4826 --directory www`, then run
`node scripts/review-screens.mjs phone small tablet desktop`. It captures all 66 application
pages at 390×844 Turkish, 320×700 German, 834×1112 Spanish and 1440×900 English. The
review uses isolated browser profiles and blocks external requests. It records page errors,
horizontal overflow, clipped labels, wrapped navigation labels, small controls and obscured
actions. Small-hit checks include the CSS pseudo-element targets used by NEXUS buttons and
links. Results default to `%TEMP%\nexus-screen-review`; the latest four-profile run was
saved there.
The three CarPlay, Siri Shortcuts and scenario-settings routes intentionally redirect to
their parent page when opened without a platform or device context. The final four-profile
run opened 264 screens with zero page errors, viewport overflow, clipped text, obscured
actions or undersized effective touch targets. Long German headings use natural line wraps.

The final narrow-screen pass kept all three card-picker category labels on one line at 320 px
in Turkish, German and Spanish with zero viewport overflow. The German card title uses two
lines. The Spanish onboarding copy and three mixed bold-label descriptions on Device Updates
were corrected; `pnpm audit:i18n nexus-device-updates` passed in both desktop and phone
profiles. The complete live language sweep passed: all 66 pages × desktop and phone
profiles (132 openings), zero untranslated Turkish text, zero blank screens.

## Full local qualification (2026-12-25)

- `pnpm test`: **164 files, 2,907 tests passed**.
- `pnpm typecheck`, `pnpm verify:layout`, `pnpm audit:i18n:coverage`,
  `pnpm verify:desktop`, `pnpm audit:i18n`, and `pnpm verify:site` passed.
- Full `pnpm audit:ui -- --no-shots`: **1,072 measurements across 66 pages and
  eight viewport profiles**. The summary reports zero findings; a direct report
  count also found zero page errors, console errors, failed requests, clipping,
  broken images, overlap, horizontal overflow or undersized touch targets.
- RTL layout audit: **610 measurements for each of Arabic, Persian, Hebrew and
  Urdu (2,440 total)** across 66 pages and five viewport profiles. The direction
  and HTML language checks passed for Arabic, Persian and Hebrew. Urdu's first
  full sweep had one 20-second timeout on the offline desktop sleep-prep page;
  its focused four-state desktop rerun passed with zero findings. This checks
  automated layout and language metadata, not native-speaker review or assistive
  technology use.
- The focused Settings and Notifications audit passed **20/20 phone measurements**
  at 320 px and 390 px. The audit now waits for local fonts before recording requests,
  avoiding a false `ERR_ABORTED` when a redirected page closes during font loading.
- CSP source scan: every `nexus-*.html` page has no `unsafe-inline` in
  `script-src` and no inline event attributes. `docs/CSP-MIGRATION.md` records
  the screen-by-screen extraction and service-worker copies.
- `pnpm verify:family-db`: passed in an isolated, network-disabled PostgreSQL 16
  container. Migration rollback/repeat, grants, two-account visibility, invite,
  AI quota, revocation, ownership and removal checks passed. This does not verify
  hosted Supabase behavior, payment or cron jobs.
- CSP static-style migration (2026-12-26): no static `style=` attribute remains in the
  66 `nexus-*.html` source pages. A full `pnpm audit:ui` re-run (1,072 measurements)
  caught two consistency regressions introduced by the migration; both were fixed and
  re-verified. `nexus-device-updates.html` header bottom padding was standardised to the
  48/16 px shell rhythm (`pb-4`; it had been a hidden 15 px inline override). In
  `nexus-profile.html` the page-local `.content-area` rule no longer sets
  `padding-bottom: 20px`: an inline style used to override it, but as a class it dropped
  the main bottom padding from 128 px to 20 px, letting the bottom nav cover the HomeKit
  link at 320 px and landscape phone. Targeted profile re-audit after the fix:
  16 measurements, zero findings. After the fixes: `pnpm test` 2,907/2,907, typecheck,
  `measure-layout --check` (shell standard compliant), `verify:desktop`, i18n coverage
  100% and the live language sweep all passed.

## CSP final qualification (2026-12-27)

- All **68 `src/app` HTML files** (66 NEXUS pages plus `index.html` and
  `automation-worker.html`) now use strict script policies (`'self'` plus the existing
  Whop allowlist) and `style-src 'self'`, with no `'unsafe-inline'` and no inline
  script/style blocks.
- Static and runtime extraction is complete: **113 page CSS files**, **12 runtime CSS
  files**, and **536 runtime stylesheet links** across the 66 NEXUS pages. No HTML
  `<style>` block, markup `style=` attribute, JavaScript template style attribute, or
  runtime `createElement('style')` remains in `src/app`.
- Final suite: **170 files / 2,957 tests passed**. `node scripts/measure-layout.mjs
--check` printed `STANDART UYUMLU ✓`.
- Strict Chromium functional probe: **111/111 checks passed**, covering dynamic cards,
  Today rows, toast, dialog, live region, Demo Home, real undo restoration, light and
  cover state changes, the measured energy-plan calculation, lighting and settings
  colors, `cssText`, color/language pickers, voice overlay, AI FAB, auth exclusions,
  index redirect, and automation-worker. There were zero CSP console errors, page
  errors, or local stylesheet failures.
- Worker/index Chromium A/B probe: **33/33 checks passed**. The two original inline
  worker blocks were extracted byte-for-byte as executable bodies into
  `automation-worker-storage.js` and `automation-worker-ha-bridge.js`, preserving
  dependency order. Original and strict workers produced identical guest/user storage
  behavior, translation, NX/engine initialization, and exactly one stubbed MQTT HA
  bridge call. Index redirected logged-in users to home and logged-out users to
  onboarding with zero CSP, page, or local-script errors. Six permanent tests cover
  the policy, order, storage, bridge gates/failures, and all shell/package mirrors.
- Strict-vs-pre-strict A/B capture: **132/132 scenarios identical in computed style and
  geometry**, with no new console errors or local CSS failures. This run used
  `--skip-sheets`; it is not evidence about rule-owner/rule-order. The earlier
  original/runtime comparison had only two FAB-label transition-time hashes at 1600 ms;
  the focused 2500 ms rerun was 4/4 identical.
- Full strict UI audit: **1,072 measurements across 66 pages and eight profiles**,
  **0 findings**, plus 39 expected redirects (CarPlay unavailable, missing scenario
  context, and desktop-only iOS Siri).
- Essential offline SHELL: **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**,
  below the 3072 KiB budget; stamp `nexus-shell-420b79911c8f`. Adding every page/runtime
  stylesheet was rejected because its 3077.6 KiB projection exceeded the budget.
- Generated marketing site style CSP: **682 HTML files across 68 languages** now have
  **0 style attributes and 0 `<style>` blocks**, down from 10,404 and 613. Four source
  CSS files mirror to generated assets, all **613 CSS links carry current content
  hashes**, and `_headers` uses `style-src 'self'`; the script policy is unchanged.
- Site verification: the new permanent guard passed **4/4 tests**, smoke passed with
  **0 notes**, and full `verify-site` passed with **2 informational notes / 0 errors**
  while serving the real CSP header. Direct tracked-original A/B was identical in
  **17/20 scenarios** with zero CSP, page, or local-request errors. The other three
  were traced to stale generated text; against a fresh build from the unmodified HEAD
  generator, the targeted **5/5 scenarios were identical in computed style and geometry**
  with zero errors. Fresh-HEAD versus migrated current has identical text in all 682
  HTML files and only the expected 613 HTML changes.
- Pre-existing generated drift is disclosed separately: **63 index files** changed from
  `Windows · Linux · Android` to the source-truth `Windows · macOS · Linux · Android`
  when the required build refreshed stale tracked HTML. This was present between
  tracked HEAD and a fresh HEAD build, not introduced by the style migration.
- Generated marketing site static script CSP: **613 executable inline scripts** moved to
  three hashed assets (`site-head.js`, `site-redirect.js`, `site-app-auth.js`). Inline
  scripts fell from **1,565 to 952** and external scripts rose from **1,428 to 2,041**.
  The script policy is deliberately unchanged. At that phase 476 `nxUi` scripts,
  **47,260 static inline handlers**, and one runtime `onerror` string in `site.js` remained
  as executable debt. The 476 JSON-LD blocks are non-executable data blocks, not a CSP
  migration target.
- Static-script verification: the new permanent guard passed **6/6 tests** (10/10 with
  the style guard). Against the `7b82a3e7` baseline, **613 HTML files changed and 69 did
  not**; after normalizing only the migrated script tags there were **0 differences**.
  A rebuild produced **0 differences across an 855-file path/size/SHA-256 manifest**.
  The final network-isolated, reduced-motion Chromium A/B was **13/13 identical with zero
  page, CSP, or local-request errors**. Five redirect and three app-auth scenarios also
  passed with a test-server-only strict `script-src 'self'`; the app-auth external
  protocol was not launched on the host. Smoke passed with **0 notes**. Full `verify-site`
  exited 0 with **16 informational notes / 0 errors**, all notes being external GitHub
  API 403 rate limiting. The full suite passed **168 files / 2,931 tests**.
- Generated marketing site localized `nxUi` CSP: **476 inline scripts** moved to **68
  per-language assets with 476 references and 67 unique bodies**. Inline scripts fell
  from **952 to 476** (non-executable JSON-LD data blocks only), external scripts rose from
  **2,041 to 2,517**, and the script policy and all 47,260 handlers remained unchanged.
- Localized `nxUi` verification: the new guard passed **4/4 tests** and the targeted
  script/style/translation run passed **17/17**. Against `d1f4ba63`, **476 HTML files
  changed and 206 did not**; normalized differences and inline-versus-external body
  differences were both **0**. A second build produced **0 differences across a 923-file
  path/size/SHA-256 manifest**. Chromium A/B passed **8/8 identical scenarios and 8/8
  correct localized transports with zero errors**. The first six scenarios used real
  mouse actions, TA used DOM click because of the separate header finding below, and DE
  covered hash scrolling without actions. Smoke passed with **0 notes**; full
  `verify-site` passed with **2 informational notes / 0 errors** (EN/TR hero tabs absent).
  The full suite passed **169 files / 2,935 tests**.
- Separate pre-existing UI finding: the TA/header overflow was not introduced by `nxUi`
  externalization. It is now fixed and qualified in the dedicated localized-header section
  below rather than being hidden by the green CSP result.
- A post-sync CSS whitespace normalization once left the SW stamp stale; `sw-version`
  correctly caught it. A fresh `node scripts/sync-www.mjs` after the last content edit
  restored the content hash and the full suite passed. The stamp is generated, never
  hand-edited.

These checks do not replace physical-device connector tests, payment/hosted-service
verification, native screen-reader walkthroughs, or community language review; those
items remain explicitly open.

## Localized marketing header qualification (2026-12-27)

The original read-only Chromium audit used the generated HTML/CSS for all **68 languages**
at **390, 820, 1280, 1600 and 1920 px: 340 measurements**, with no probe errors. Its
initial 220 findings included **136 false positives** because `.nav-mobile` is inside
`.nav-controls`; those parent/child boxes are not independent top-level overlaps. After
removing that false-positive class:

- Mobile 390 and tablet 820 had zero `outsideViewport` and zero `outsideWrap` findings.
- The same **28 languages** were outside the header wrap at each desktop width (1280,
  1600 and 1920). `outsideViewport` affected **10 languages at 1280** (`es`, `fr`, `ga`,
  `ta`, `kn`, `ml`, `si`, `ka`, `hy`, `sq`), **2 at 1600** (`kn`, `ml`) and **1 at 1920**
  (`ml`).
- The affected set is `bn`, `ca`, `da`, `el`, `es`, `eu`, `fil`, `fr`, `ga`, `gl`, `hy`,
  `is`, `ka`, `kn`, `ml`, `mn`, `my`, `nb`, `nl`, `pt-BR`, `ro`, `si`, `sk`, `sq`, `ta`,
  `te`, `uk`, `zu`. On the original TA desktop index at 1280 px, the theme button began at
  **x=1371.72** and the auth button ended at approximately **x=1361.72**. Baseline and
  migrated geometry were identical, confirming that `nxUi` externalization did not cause
  the overflow.

The fix is scoped only to those 28 languages. At **960–1699 px** it hides the desktop
`.nav`, shows `.nav-mobile` and applies `margin-left: auto` to `.nav-controls`; at **1700 px
and above** only those languages receive `.hd .wrap { max-width: none; }`. A global
breakpoint-only or full-width-for-all replacement was rejected because it would change
unaffected layouts.

- The candidate audit passed **340 measurements / 0 findings**, with empty preservation,
  display and probe-error lists. All mobile/tablet measurements and the other **40
  languages** remained deep-equal to the original geometry.
- The standalone `pnpm verify:site-header` command derives the affected set from source
  CSS, uses actual generated HTML/CSS, checks true top-level `logo`/`nav`/`controls`
  overlaps and has no dependency on temporary baseline files. Its final run passed **340
  measurements / 0 findings / 0 probe errors**. Actual versus candidate normalized
  geometry matched **340/340**; the candidate JSON lacked `wrap.maxWidth`, so the actual
  audit separately asserts that display rule. It waits for `networkidle` and font readiness
  to avoid navigation-cancelled request noise; real console, HTTP and probe errors remain
  fatal.
- The new permanent static guard passed **2/2 tests**; the targeted header/style/script/
  `nxUi`/translation run passed **5 files / 19 tests**. Against the `59a4067b` baseline,
  **476 HTML files changed and 206 did not**, with zero normalized or hash-count
  differences. The only non-HTML generated difference was `assets/site.css`; no generated
  files were added or removed. A second build produced **0 differences across the
  923-file path/size/SHA-256 manifest**, and the three user-owned local files were restored
  with matching hashes.
- Final smoke passed with **0 notes**. Full `verify-site` passed with the same **2
  informational notes / 0 errors** as the `nxUi` phase (EN/TR hero tabs absent). The full
  suite passed **170 files / 2,937 tests**; encoding checked **4,047 files / 0 errors**.
  Format, typecheck, shell layout, script-syntax and diff checks also passed.

`verify:site-header` is included in `site:full` and `audit:all`. The `web-deploy.yml`
workflow was not edited and **does not run this browser audit**; no CI browser-audit
coverage is claimed.

## JSON-LD CSP classification (2026-12-27)

- The active generator produces **476 inline JSON-LD data blocks**, exactly one on each of
  the 476 regular pages and none on the other 206 HTML files. Independent inventory found
  **476 unique bodies, 0 JSON parse errors, 0 raw `<` characters and 0 `src` attributes**;
  every body uses `https://schema.org`. The 2,517 external scripts and 47,260 inline
  handlers were not changed.
- A local Chromium probe served the actual EN index JSON-LD under
  `default-src 'none'; script-src 'self'`: **0 CSP violations, 0 console errors, 0 page
  errors**, and all six graph nodes parsed. An executable inline-script control was blocked
  (`executed=false`, one `script-src-elem` violation and one console error), proving the
  probe could detect a real violation. An external
  `<script type="application/ld+json" src="/schema.json">` control produced **0 schema
  requests and an empty DOM data body**. This matches the
  [HTML data-block rules](https://html.spec.whatwg.org/multipage/scripting.html#data-block):
  JSON-LD remains inline; external `src` is not a valid migration.
- Two permanent guards were added to `site-script-csp.test.ts`; its targeted run passed
  **8/8 tests**. They cover all 476 bodies, page distribution, JSON validity, escaping and
  the active generator's inline data-block form. The full suite passed **170 files / 2,939
  tests**, and typecheck passed. No generated HTML or CSP header changed. This was a local
  browser probe, not a `web-deploy.yml` check; JSON-LD is removed from the executable debt
  list rather than migrated unnecessarily.

## Language-link handler CSP slice (2026-12-27)

- The original generated inventory contained **47,260 handlers in 165 unique exact bodies**,
  exactly 695 per language. The first slice isolated **31,892 `nxSetLang` onclick
  attributes**: 67 on each of the 476 regular pages. A nine-scenario real-mouse baseline
  recorded one navigation and `final URL === anchor href` in every scenario, including clean
  and `.html` routes, hash loss, rest-of-language menu actions and the pre-existing double
  slashes on EN inner-page hrefs. Those behaviors were treated as compatibility requirements,
  not silently fixed.
- The migration removes only the inline attribute. A delegated listener in the existing
  `site-head.js` stores `nx-lang` and does **not** call `preventDefault()`; every href and the
  existing `nxSetLang` function remain unchanged. Against the `eaea8ff1` baseline, **476 HTML
  files changed and 206 did not**; normalizing only the removed attribute and site-head hash
  produced **0 differences**. The only non-HTML generated change was `assets/site-head.js`.
  All **31,892 language links** retain href/lang, none retains inline onclick, and the
  remaining debt is **15,368 handlers: 13,464 onclick + 1,428 onsubmit + 476 onchange**.
  A second build produced **0 differences across the 923-file manifest**.
- Normal-CSP A/B passed **9/9 identical scenarios with 0 page, console or CSP errors**.
  Strict-CSP A/B also preserved behavior in **9/9 scenarios**. As expected from the remaining
  handler families, strict violations fell from **1,810 to 604**, exactly **1,206 = 9 × 134**
  (67 removed links on each of the source and destination pages), with **0 new
  `script-src-elem` violations**. The remaining 604 violations are disclosed debt; this is
  not a claim that the whole site is strict-CSP clean.
- The targeted run passed **5 files / 22 tests**, and the full suite passed **170 files /
  2,940 tests**. Smoke passed with **0 notes**; full `verify-site` passed with **14
  informational notes / 0 errors** (12 external GitHub API 403 notes plus the two known
  EN/TR hero notes). The header audit again passed **340 measurements / 0 findings**. These
  browser A/B probes were local, not additional `web-deploy.yml` coverage.

## FAQ handler CSP slice (2026-12-27)

- The next slice removed **816 `nxToggleFaq(this)` attributes**: 12 FAQ buttons on each of
  68 localized index pages. The existing `site-head.js` delegated listener calls
  `nxToggleFaq(button)` directly and does not cancel native button behavior. Against the
  `c70ead25` baseline, **476 HTML files changed and 206 did not**; normalizing only the FAQ
  attribute and site-head hash produced **0 differences**, and the only non-HTML generated
  change was `assets/site-head.js`. All 816 buttons retain their initial `aria-expanded`
  state. The remaining debt is **14,552 handlers: 12,648 onclick + 1,428 onsubmit + 476
  onchange**. A second build produced **0 differences across the 923-file manifest**.
- Normal-CSP A/B covered EN, TR, AR and TA, opening and closing every one of the 12 FAQs
  (**24 actions per language, 96 per side**). Sequences were identical, including answer
  heights sampled after 500 ms so the 320 ms CSS transition had settled. Independent checks
  confirmed that `open-i` opens only item i and `close-i` leaves none open, with matching
  `aria-expanded`; there were **0 page, console or CSP errors**.
- Strict EN produced an intentional security difference rather than identical behavior:
  the baseline's inline handlers were blocked in all 24 actions, while the migrated
  delegated listener passed all 24 and matched its normal-CSP sequence. Load violations fell
  from **46 to 34** (12 removed FAQ attributes), interaction violations were **0 on both
  sides**, and there were **0 new `script-src-elem` violations**. The remaining 34 load
  violations belong to other handler families and remain disclosed.
- The targeted run passed **5 files / 23 tests**, and the full suite passed **170 files /
  2,941 tests**. Smoke passed with **0 notes**; full `verify-site` passed with the two known
  EN/TR hero informational notes and **0 errors**. The header audit again passed **340
  measurements / 0 findings**. These probes were local, not additional workflow coverage.

## Shared close handler CSP slice (2026-12-27)

- The shared-close slice removed **5,236 inline handlers**: 11 on each of 476 regular pages,
  comprising seven direct controls and four self-backdrops. Action totals are **1,428 contact,
  1,904 auth, 952 checkout and 952 dialog**, with **1,904 self-backdrops**. An allowlisted
  delegated listener maps `data-nx-close` to the four existing close functions; failed
  self-target checks fall through to other handlers. It uses no generic evaluator and no
  `preventDefault()`, so the profile upgrade link retains its native href.
- Setup methods are explicit: contact/auth opened with real mouse input, checkout used a
  controlled DOM setup because its current production CTA redirects to Whop, and dialog used
  the public `nxShowPrompt`/`nxShowAlert` functions. Strict runs isolated every opening with
  function/DOM setup. Normal baseline and migrated runs matched in **8/8 scenarios**: direct
  and backdrop close worked, card-inside clicks did not close, scroll lock was released and
  checkout mount was cleared. Strict baseline remained blocked in **8/8**, while migrated
  close worked in **8/8** and matched its normal final state. Contact’s real-mouse opening
  scrolled to `-2589px` versus `0px` for function setup; this setup-only difference did not
  affect the identical final close state.
- Strict load violations fell from **272 to 184**, exactly **88 = 8 × 11** removed attributes;
  interaction violations were **0 on both sides**, with **0 new `script-src-elem` violations**.
  Generated comparison against `b1b37cc7` found **476 changed / 206 unchanged HTML**, zero
  normalized differences and only `assets/site-head.js` as a non-HTML generated change. A
  second build produced **0 differences across the 923-file manifest**. The remaining on*
  debt is **9,316 handlers: 7,412 onclick + 1,428 onsubmit + 476 onchange**. A separate
  inventory also found **476 `href="javascript:..."` links**, not included in that on* count.
- The targeted run passed **5 files / 24 tests**, and the full suite passed **170 files /
  2,942 tests**. Smoke passed with **0 notes**; full `verify-site` passed with the two known
  EN/TR hero notes and **0 errors**. The header audit completed in a background process with
  **exit 0 and 340 measurements / 0 findings** after an earlier tool timeout; the timeout was
  not counted as a test failure.

## javascript: URL CSP slice (2026-12-27)

- A separate inventory found **476 generated `href="javascript:..."` links**, one on each
  regular page: **469** called `nxOpenContactModal('Technical Support')` and **7** called
  `nxOpenContactModal('Teknik Destek')`. Against the delivered `ce97bea1` baseline, the
  generator now parses only those two exact forms, rejects any other active footer
  javascript: URL at build time, and emits `href="#nxContactModal"` plus an escaped
  `data-nx-contact-category`. The delegated head listener allowlists the same two
  categories and calls `preventDefault()` before `nxOpenContactModal(category)`; it is not
  a generic javascript: evaluator.
- The first migrated browser probe caught a real compatibility issue: the existing
  same-page anchor handler in `site.js` performed its own `pushState()` despite the head
  listener's cancellation. The anchor handler now returns when `e.defaultPrevented` is
  true, while retaining its existing mobile-menu behavior. Final normal-CSP A/B used real
  mouse clicks on EN, TR and AF fallback pages, with the category select deliberately moved
  to index 1 before clicking. **3/3 scenarios matched baseline** for final URL/hash, modal
  display/open state, scroll lock, category and errors. The AF fallback's pre-existing
  empty category/`selectedIndex === -1` result was preserved rather than silently fixed.
- Strict baseline blocked the original javascript: URL in **3/3 scenarios**, leaving the
  modal closed and producing **23 load + 1 interaction `script-src-elem` violation per
  scenario**. Migrated strict runs opened the same modal in **3/3**, preserved URL/hash and
  matched normal final state; load violations stayed **69 → 69** in total, interaction
  violations fell **3 → 0**, and there were no page errors or migrated interaction console
  errors. This is the intended security difference, not a claim of strict baseline
  equivalence.
- Generated comparison covered **923/923 files**: **476 changed HTML / 206 unchanged HTML**,
  zero normalized differences, zero remaining generated javascript: URLs, category counts
  **469/7**, and unchanged **9,316 `on*` handlers**. The only non-HTML generated changes were
  `assets/site-head.js` and `assets/site.js`; all references carry current hashes. A repeat
  build produced **0 differences across the 923-file manifest**. The targeted run passed
  **5 files / 25 tests**, and the full suite passed **170 files / 2,943 tests**. Smoke
  passed with **0 notes**; full `verify-site` exited 0 with **2 informational notes / 0
  errors** (the two known EN/TR hero notes).
  The final header audit passed **340 measurements / 0 findings**.
- Source boundary remains explicit: the 68 `site-content.*.mjs` files still contain **136
  javascript: string occurrences** (footer inputs now parsed by the generator and unused
  `moreHref` values). They produce **0 generated javascript: URLs** after this slice, but
  are still source-cleanup debt. The **9,316 `on*` handlers** and runtime `onerror` string
  also remain; this slice does not declare the whole project CSP-clean.

## Structured contact content CSP slice (2026-12-27)

- Against `c136eeff`, all **136 executable URL strings in 68 content files** became
  single-key `{ contactCategory }` objects without changing their text. Source category
  counts are **67 Connector Request + 1 Cihaz & Bağlayıcı İsteği** for `moreHref`, and
  **67 Technical Support + 1 Teknik Destek** for account contact links. `moreHref` has no
  active code consumer; `accountLinks` is consumed only by `renderFooter()`. The generator
  now validates a one-key object with a non-empty string category, preserves ordinary
  string hrefs, and still rejects legacy javascript: URLs case-insensitively.
- The decisive preservation check was byte identity, not a normalized approximation:
  pre-build current versus the 923-file `c136eeff` baseline had **0 differences**; the first
  structured build also had **0 differences across all 923 SHA-256 manifests**, and a second
  build produced **0 differences across 923 files**. No generated tracked file changed, so
  the previous browser evidence applies byte-for-byte and no new browser A/B was necessary.
  All **68/68 content files passed syntax checks**, and contributors.json, sitemap.xml and
  cloud-config.js were restored with matching hashes after each build.
- The targeted run passed **2 files / 16 tests**, and the full suite passed **170 files /
  2,944 tests**. Smoke passed with **0 notes**; full `verify-site` exited 0 with **2
  informational notes / 0 errors** (the known EN/TR hero notes). Encoding checked **4,047
  files / 0 errors**; format, typecheck, layout, syntax and diff checks passed.
- Current boundary: executable javascript: URL data is **0 in generated HTML and all 68
  content sources**. The generator retains only its explicit legacy-scheme rejection guard,
  not an emitted URL allowlist. The **9,316 `on*` handlers**, runtime `onerror`, and external
  hardware/hosted/human-review items remain open; this is not a whole-project completion
  claim.

## Theme handler CSP slice (2026-12-27)

- The slice removed **476 `onclick="nxToggleTheme()"` attributes**, one on each regular
  page, and replaced them with `data-nx-action="toggle-theme"`. The delegated head listener
  has an explicit branch only for this action, uses `closest()` for child svg/path clicks,
  does not call `preventDefault()`, and lets unknown actions fall through. The existing
  `nxToggleTheme()` / `nxSyncPhoneTheme()` functions are unchanged.
- Baseline A/B covered EN stored-light, TR stored-dark and AF system-dark pages with two
  real mouse clicks per scenario. Normal baseline toggled theme and localStorage on both
  clicks and switched all **8 phone image src values** to the matching dark/light paths and
  back. Strict baseline stayed unchanged in **3/3 scenarios**, with **23 load + 0 interaction
  violations per scenario**. Migrated normal runs matched every initial/click state and image
  array in **3/3**; migrated strict runs worked in **3/3** and matched migrated normal state.
  Total strict load violations fell **69 → 66**, interaction violations stayed **0 → 0**, and
  the machine verification reported no unexpected differences or errors.
- Generated comparison against `e95b3922` covered **923/923 files**: **476 changed HTML /
  206 unchanged HTML**, zero normalized differences, and only `assets/site-head.js` as a
  non-HTML generated change; `site.js` remained byte-identical. Remaining debt is **8,840
  handlers: 6,936 onclick + 1,428 onsubmit + 476 onchange**. A second build produced **0
  differences across the 923-file manifest**.
- The targeted run passed **5 files / 27 tests**, and the full suite passed **170 files /
  2,945 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **15
  informational notes / 0 errors**: 13 external GitHub API 403 rate-limit notes and the two
  known EN/TR hero notes; its theme change, persistence and error checks all passed. The two
  build logs also recorded external GitHub 403 fallback warnings for `/issues?state=all` and
  `/contributors`; both builds exited 0, the three local files were restored with matching
  hashes, and generated comparison found no unexpected difference. Encoding checked **4,047
  files / 0 errors**; format, typecheck, layout, syntax and diff checks passed.
- Runtime `onerror` and the remaining **8,840 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Auth-open handler CSP slice (2026-12-27)

- The slice removed **476 `onclick="nxOpenAuthModal()"` attributes**, one on each regular
  page, and replaced them with `data-nx-action="open-auth"`. The delegated head listener has
  an explicit branch for this action, uses `closest()` for child clicks, does not call
  `preventDefault()`, and lets unknown actions fall through. `nxOpenAuthModal()` is unchanged.
- Baseline A/B covered logged-out EN `/`, TR `/tr/` and AF `/af/`, plus an EN fake logged-in
  branch. The logged-in fixture deliberately seeds `nexusCurrentUser=probe@example.com` and
  `nexusUserName=Probe User` after page load to avoid hosted auth/avatar traffic; external
  HTTPS is fixture-routed. A real mouse click hit child `SPAN#nxNavAuthLabel.nx-nav-label`.
  Normal baseline and migrated runs matched every initial/opened state in **4/4 scenarios**:
  URL, modal/scroll lock, logged-out form, fake profile name/email/plan, account class and
  aria labelling, with zero CSP/page/console errors. Strict baseline stayed blocked in **4/4**
  with **22 load + 0 interaction violations per scenario**. Migrated strict opened **4/4** and
  matched migrated normal state with **21 load + 0 interaction** each: totals fell **88 → 84**,
  interaction stayed **0 → 0**, page errors stayed zero and migrated interaction console errors
  were zero. Machine verification had empty failure arrays and intentional strict differences
  in all four scenarios.
- Generated comparison against `1923ed6a` covered **923/923 files**: **476 changed HTML / 206
  unchanged HTML**, zero normalized differences, and only `assets/site-head.js` as a non-HTML
  generated change; `site.js` remained byte-identical. It proved **476 old handlers removed /
  476 actions present**, zero generated javascript: URLs and remaining debt of **8,364 handlers:
  6,460 onclick + 1,428 onsubmit + 476 onchange**. A second build produced **0 differences
  across the 923-file SHA-256 manifest**; contributors.json, sitemap.xml and cloud-config.js
  were restored with matching hashes.
- The targeted run passed **5 files / 28 tests**, and the full suite passed **170 files /
  2,946 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **15
  informational notes / 0 errors**: 13 external GitHub API 403 notes and the two known EN/TR
  hero notes. Header audit passed **340 measurements / 0 findings**. Both build logs recorded
  an external GitHub 403 `/contributors` fallback warning; both builds exited 0, local files
  were restored with matching hashes and generated comparison found no unexpected difference.
  Encoding checked **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff checks
  passed. SHELL remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within the **3072 KiB** budget.
- Runtime `onerror` and the remaining **8,364 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Password visibility handler CSP slice (2026-12-27)

- The slice removed **476 `onclick="nxTogglePwVisible()"` attributes**, one on each regular
  page, and replaced them with `data-nx-action="toggle-password"`. The delegated head listener
  has an explicit branch for this action, uses `closest()` for child clicks, does not call
  `preventDefault()`, and lets unknown actions fall through. `nxTogglePwVisible()` is unchanged.
- Baseline A/B covered EN `/`, TR `/tr/` and AF `/af/`. To isolate this handler from auth-open,
  both sides opened the modal with the same controlled `nxOpenAuthModal()` function setup;
  external HTTPS was fixture-routed and the password was filled with `probe-password`. Two real
  mouse clicks hit child `path` and then `svg`, proving that `closest()` is required. Normal
  baseline and migrated runs matched every state in **3/3 scenarios**: `password → text →
password`, unchanged password value, icon HTML **365 → 313 → 365**, unchanged URL/modal/scroll
  lock, and zero CSP/page/console errors. Strict baseline stayed blocked in **3/3** with **21
  load + 0 interaction violations per scenario**. Migrated strict worked in **3/3** and matched
  migrated normal state with **20 load + 0 interaction** each: totals fell **63 → 60**,
  interaction stayed **0 → 0**, page errors stayed zero and migrated interaction console errors
  were zero. Machine verification passed with empty failure arrays and intentional strict
  differences in all three scenarios.
- Generated comparison against `dfa674a8` covered **923/923 files**: **476 changed HTML / 206
  unchanged HTML**, zero normalized differences, and only `assets/site-head.js` as a non-HTML
  generated change; `site.js` remained byte-identical. It proved **476 old handlers removed /
  476 actions present**, zero generated javascript: URLs, current head hash `9623ef12c9`, and
  remaining debt of **7,888 handlers: 5,984 onclick + 1,428 onsubmit + 476 onchange**. A second
  build produced **0 differences across the 923-file SHA-256 manifest**; contributors.json,
  sitemap.xml and cloud-config.js were restored with matching hashes.
- The targeted run passed **5 files / 29 tests**, and the full suite passed **170 files /
  2,947 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **2
  informational notes / 0 errors**, only the known EN/TR hero notes; neither build log contained
  a GitHub 403 warning. Header audit passed **340 measurements / 0 findings**. Encoding checked
  **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff checks passed. SHELL
  remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within the **3072 KiB** budget.
- Runtime `onerror` and the remaining **7,888 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Auth mode handler CSP slice (2026-12-27)

- The slice removed **476 `onclick="nxToggleAuthMode()"` attributes**, one on each regular
  page, and replaced them with `data-nx-action="toggle-auth-mode"`. The delegated head listener
  has an explicit branch, uses `closest()` for child clicks, does not call `preventDefault()`,
  and lets unknown actions fall through. `nxToggleAuthMode()` remains global and unchanged
  because checkout programmatically calls it and auth submit reads `nxAuthMode`.
- Baseline A/B covered EN `/`, TR `/tr/` and AF `/af/`. Both sides used the same controlled
  `nxOpenAuthModal()` setup to isolate this handler, fixture-routed external HTTPS, and filled
  `probe@example.com` / `probe-password`. Two real mouse clicks hit child
  `SPAN#nxAuthSwitchPrompt`. Normal baseline and migrated runs matched in **3/3 scenarios**:
  `login → signup → login`, localized title/subtitle/submit/switch text, preserved email,
  password and password type, unchanged URL/modal/scroll lock, and zero CSP/page/console errors.
  Strict baseline stayed blocked in **3/3** with **20 load + 0 interaction violations per
  scenario**. Migrated strict worked in **3/3** and matched migrated normal with **19 load + 0
  interaction** each: totals fell **60 → 57**, interaction stayed **0 → 0**, and page/errors
  stayed zero. The existing function normalizes outer whitespace when assigning submit
  `innerHTML` (`\n<span>…</span>\n` → `<span>…</span>`); baseline showed the same normalization,
  and the verifier compared that field after trimming only outer whitespace while requiring
  every other field exact. Machine verification passed with empty failure arrays.
- Generated comparison against `2c3d5fa1` covered **923/923 files**: **476 changed HTML / 206
  unchanged HTML**, zero normalized differences, and only `assets/site-head.js` as a non-HTML
  generated change; `site.js` remained byte-identical. It proved **476 old handlers removed /
  476 actions present**, zero generated javascript: URLs, head hash `47c0c743bc`, and remaining
  debt of **7,412 handlers: 5,508 onclick + 1,428 onsubmit + 476 onchange**. A second build
  produced **0 differences across the 923-file SHA-256 manifest**; the three local files were
  restored with matching hashes.
- The targeted run passed **5 files / 30 tests**, and the full suite passed **170 files /
  2,948 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **2
  informational notes / 0 errors**, only the known EN/TR hero notes; neither build log contained
  a GitHub 403 warning. Header audit passed **340 measurements / 0 findings**. Encoding checked
  **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff checks passed. SHELL
  remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within the **3072 KiB** budget.
- Runtime `onerror` and the remaining **7,412 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Forgot password handler CSP slice (2026-12-27)

- The slice removed **476 `onclick="nxForgotPassword()"` attributes**, one on each regular
  page, and replaced them with `data-nx-action="forgot-password"`. The delegated head listener
  uses `closest()`, does not call `preventDefault()`, and preserves unknown-action fallthrough.
  `nxForgotPassword()` and the separate recovery Close button are unchanged.
- Baseline A/B covered EN `/`, TR `/tr/` and AF `/af/` with controlled auth-modal setup,
  fixture-routed HTTPS and `probe@example.com`. A real mouse click hit the child `SPAN`.
  Normal baseline and migrated runs matched in **3/3 scenarios**: prompt opened with the email
  prefilled, input wrap/cancel state matched, and the existing delegated cancel closed it without
  confirmation. Strict baseline stayed blocked in **3/3** with **19 load + 0 interaction**
  violations each; migrated strict worked and matched normal with **18 load + 0 interaction**
  each. Totals fell **57 → 54**, interaction stayed **0 → 0**, and `auth/v1/recover` requests
  were **0 in every baseline/migrated, normal/strict scenario** because confirm was never clicked.
  Machine verification passed with empty behavior, error and network failure arrays.
- Generated comparison against `5e540064` covered **923/923 files**: **476 changed HTML / 206
  unchanged HTML**, zero normalized differences, only `assets/site-head.js` as non-HTML change,
  byte-identical `site.js`, head hash `3b10eced5c`, and remaining debt of **6,936 handlers:
  5,032 onclick + 1,428 onsubmit + 476 onchange**. A second build produced **0 differences
  across the 923-file SHA-256 manifest**; the three local files were restored with matching hashes.
- The targeted run passed **5 files / 31 tests**, and the full suite passed **170 files /
  2,949 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **15
  informational notes / 0 errors**: 13 external GitHub API 403 notes and two known EN/TR hero
  notes. Header audit passed **340 measurements / 0 findings**. The first build logged an
  external `/issues?state=all` 403 fallback and the second a `/contributors` 403 fallback; both
  exited 0 and restore/generated comparisons were clean. Encoding checked **4,047 files / 0
  errors**; format, typecheck, layout, syntax and diff checks passed. SHELL remained **144 files /
  3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **6,936 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Billing account handler CSP slice (2026-12-27)

- The slice removed **952 inline handlers**: 476 `onclick="nxOpenBilling()"` manage buttons and
  476 `onclick="nxLoadBilling('cancel')"` cancel buttons. They now use `data-nx-action="open-billing"`
  and `data-nx-action="cancel-billing"` with explicit delegated branches. Existing functions,
  `closest()` child targeting, native button behavior and unknown-action fallthrough are preserved;
  no `preventDefault()` was added.
- Baseline A/B covered EN `/` and TR `/tr/` with a disclosed fake profile/session and
  `billing.fixture`; no real backend or subscription cancellation was contacted. The test server
  alone added that fixture origin to `connect-src` after the initial probe proved the repository
  policy blocked it. Normal baseline and migrated runs matched panel, localized status/date,
  payments, cancel state, child hits and request logs in **2/2 scenarios**, with exactly **one
  status + one cancel POST** and zero errors. Strict baseline blocked manage, then used disclosed
  controlled panel/status setup to isolate cancel: one setup status POST and zero cancel POST.
  Migrated strict matched normal with one status + one cancel POST. Strict load fell **36 → 32**
  (18 → 16 per scenario because two handlers were removed), interaction stayed **0 → 0**, and
  machine behavior/error/request failure arrays were empty.
- Generated comparison against `2c7e026d` covered **923/923 files**: **476 changed HTML / 206
  unchanged HTML**, zero normalized differences, only `assets/site-head.js` as non-HTML change,
  byte-identical `site.js`, head hash `0d737c89e4`, **952 old handlers → 952 actions**, and
  remaining debt of **5,984 handlers: 4,080 onclick + 1,428 onsubmit + 476 onchange**. A second
  build produced **0 differences across the 923-file SHA-256 manifest**; local files were restored
  with matching hashes.
- The targeted run passed **5 files / 32 tests**, and the full suite passed **170 files /
  2,950 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **2 informational
  notes / 0 errors**, only the known EN/TR hero notes; neither build log contained a GitHub 403
  warning. Header audit passed **340 measurements / 0 findings**. Encoding checked **4,047 files /
  0 errors**; format, typecheck, layout, syntax and diff checks passed. SHELL remained **144 files /
  3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **5,984 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Pricing checkout handler CSP slice (2026-12-27)

- The slice removed **204 inline handlers** on the 68 localized index pages: 68
  `onclick="nxSetBilling('monthly')"`, 68 `onclick="nxSetBilling('yearly')"` and 68
  `onclick="return nxOpenCheckout(event)"`. They now use `data-nx-action="billing-monthly"`,
  `data-nx-action="billing-yearly"` and `data-nx-action="open-checkout"` with explicit delegated
  branches. Existing functions, `closest()` child targeting, native control behavior and
  unknown-action fallthrough are preserved. The checkout branch passes the **same event** to
  `nxOpenCheckout(event)` and adds no listener-level `preventDefault()`; the existing function's
  own cancellation and account gate remain the protection.
- Baseline A/B covered logged-out EN `/` and fake logged-in TR `/tr/`; external HTTPS was
  fixture-routed and the specific Whop route returned a local fixture, so no real checkout was
  contacted. Each run's local origin and its encoded form were canonicalized before comparison,
  including inside `redirect_url`. Normal baseline and migrated runs matched in **2/2 scenarios**:
  monthly/yearly classes, price/period/note, CTA text/href/`data-plan`, logged-out monthly
  restoration, real-mouse child hits and request logs. Logged-out checkout opened auth signup
  without navigation or a Whop request; logged-in checkout made exactly one yearly fixture GET
  with email and `redirect_url`. Strict baseline intentionally blocked billing clicks and followed
  the raw monthly href without the account gate, with **16 load + 0 interaction** violations per
  scenario. Migrated strict matched migrated normal, with **13 load + 0 interaction** per scenario:
  totals **32 → 26** and **0 → 0**, zero page errors and zero migrated interaction console errors.
  The machine verification passed with empty failure arrays and both intentional strict differences
  disclosed.
- Generated comparison against `80167bf0` covered **923/923 files**: **477 raw changed files**
  (476 HTML plus `assets/site-head.js`), 446 unchanged, **476 changed HTML / 206 unchanged HTML**,
  zero normalized differences, only `assets/site-head.js` as non-HTML change, byte-identical
  `site.js`, head hash `9fbe8733c1`, zero javascript: URLs and **204 old handlers → 204 actions**.
  Remaining debt is **5,780 handlers: 3,876 onclick + 1,428 onsubmit + 476 onchange**. A second
  build produced **0 differences across the 923-file SHA-256 manifest**; contributors.json,
  sitemap.xml and cloud-config.js were restored with matching hashes.
- The targeted run passed **5 files / 33 tests**, and the full suite passed **170 files /
  2,951 tests**. Smoke passed with **0 notes**. Full `verify-site` exited 0 with **2 informational
  notes / 0 errors**, only the known EN/TR hero notes; neither build log contained a GitHub 403
  warning. Header audit passed **340 measurements / 0 findings**. Encoding checked **4,047 files /
  0 errors**; format, typecheck, layout, syntax and diff
  checks passed. SHELL remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **5,780 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Localized contact handler CSP slice (2026-12-27)

- The slice removed **68 inline handlers** on the 68 localized index pages, covering **66 unique
  connector categories**. The buttons now use `data-nx-action="open-contact"` and an escaped
  `data-nx-contact-value`; the explicit delegated branch passes that value to the existing
  `nxOpenContactModal()`. Existing `closest()` child targeting, native button behavior and
  unknown-action fallthrough are preserved, with no listener-level `preventDefault()`. The footer
  `data-nx-contact-category` allowlist remains unchanged and was **not** reused for localized
  categories.
- Normal baseline A/B covered **all 68 languages** with fixture-routed external HTTPS and no form
  submission. An initial center-click run hit `BUTTON` in 68/68 cases and did not prove child
  delegation, so the final probe deliberately targeted the button SVG: real mouse hits were
  `PATH` in **68/68** cases. Normal baseline and migrated runs matched in **68/68 scenarios**
  after local-origin canonicalization: decoded category equals the connector option value, modal,
  form/success state, scroll lock, URL, options and request logs. Opening made zero interaction
  external requests and produced zero CSP/page/console errors. Strict EN/TR/AF/AR baseline blocked
  the inline handler with **13 load + 0 interaction** violations per scenario; migrated strict
  opened the same localized modal as migrated normal with **12 load + 0 interaction** per scenario.
  Totals were **52 → 48** and **0 → 0**, with zero page errors and zero migrated interaction
  console errors. Machine verification passed with empty failure arrays and four disclosed
  intentional strict differences.
- Generated comparison against `09e922ab` covered **923/923 files**: **477 raw changed files**
  (476 HTML plus `assets/site-head.js`), 446 unchanged, **476 changed HTML / 206 unchanged HTML**,
  zero normalized/tag/hash-reference differences, only `assets/site-head.js` as non-HTML change,
  byte-identical `site.js`, head hash `85412258bd`, zero javascript: URLs and **68 old handlers →
  68 actions**, with 66 unique old bodies and current values. Remaining debt is **5,712 handlers:
  3,808 onclick + 1,428 onsubmit + 476 onchange** in 12 unique bodies. A second build produced
  **0 differences across the 923-file SHA-256 manifest**; contributors.json, sitemap.xml and
  cloud-config.js were restored with matching hashes.
- The targeted run passed **5 files / 34 tests**. The first full-suite attempt was
  resource-contended and timed out in four tests across two files; after stopping a nonessential
  read-only review child and removing obsolete session-created Temp baselines, the isolated rerun
  passed **170 files / 2,952 tests in 23.86 seconds**. Header audit passed **340 measurements /
  0 findings**. Smoke passed with **0 notes**. Full
  `verify-site` exited 0 with **2 informational notes / 0 errors**, only the known EN/TR hero
  notes; neither build log contained a GitHub 403 warning. Encoding checked **4,047 files / 0
  errors**; format, typecheck, layout, syntax and diff checks passed. SHELL remained **144 files /
  3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **5,712 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Account action handler CSP slice (2026-12-27)

- The slice removed **2,380 inline handlers** across all **476 regular pages**: 476 each of
  `nxGoogleLogin()`, `nxEditProfileName()`, `nxSendPasswordReset()`, `nxChangeEmailPrompt()` and
  `nxSignOut()`. The controls now use `data-nx-action` values `google-login`, `edit-profile-name`,
  `send-password-reset`, `change-email` and `sign-out`; explicit delegated branches call the existing
  global functions and return. Existing `closest()` child targeting, native button behavior and
  unknown-action fallthrough are preserved, with no listener-level `preventDefault()`.
- Normal baseline A/B covered logged-out EN Google and a fake logged-in TR profile with fixture-routed
  external HTTPS; no real backend was contacted. Avatar synchronization was isolated with
  `window.nxAvatarSaving = true`. Google produced a real child `SPAN` hit and exactly one fixture
  `/auth/v1/authorize?provider=google` GET with canonical `redirect_to`. Edit-name and change-email
  prompts retained their localized text, prefill/empty-input and cancel-without-confirm behavior;
  change-email produced zero `PUT /auth/v1/user`. Password reset produced exactly one fixture
  `/auth/v1/recover` POST with the fake email and canonical `redirect_to`, then the localized alert.
  Sign-out was tested last and cleared all four session keys, restored logged-out navigation and closed
  the modal. Each row origin was derived from `initial.url`; encoded origin was canonicalized before raw
  origin. Normal baseline and migrated behavior matched in both scenarios.
- Strict baseline intentionally blocked the inline account actions. Migrated strict matched migrated
  normal in both scenarios, with **12 → 7 load violations per scenario**, totals **24 → 14**, and
  interaction **0 → 0**. There were zero page errors and zero migrated interaction console errors.
  Machine verification passed with empty failure arrays and both intentional strict differences
  disclosed.
- Generated comparison against `2df8dca9` covered **923/923 files**: **477 raw changed files**
  (476 HTML plus `assets/site-head.js`), 446 unchanged, **476 changed HTML / 206 unchanged HTML**,
  zero normalized differences, only `assets/site-head.js` as non-HTML change, byte-identical `site.js`,
  head hash `41677a0898`, zero javascript: URLs and **2,380 old handlers → 2,380 actions**. Each family
  removed 476 old handlers and created 476 actions. Remaining debt is **3,332 handlers: 1,428 onclick +
  1,428 onsubmit + 476 onchange** in seven unique bodies. A second build produced **0 differences across
  the 923-file SHA-256 manifest**; contributors.json, sitemap.xml and cloud-config.js were restored with
  matching hashes.
- The targeted run passed **5 files / 35 tests**, and the full suite passed **170 files / 2,953 tests in
  44.35 seconds**. Header audit passed **340 measurements / 0 findings**. Smoke passed with **0 notes**.
  Full `verify-site` exited 0 with **2 informational notes / 0 errors**, only the known EN/TR hero notes;
  neither build log contained a GitHub 403 warning. Encoding checked **4,047 files / 0 errors**; format,
  typecheck, layout, syntax and diff checks passed. SHELL remained **144 files / 3,080,293 bytes /
  3008.1 KiB / 0 missing**, stamp `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **3,332 handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Avatar handler CSP slice (2026-12-27)

- The slice removed **1,904 inline handlers** across all **476 regular pages**: 476 each of
  `nxSitePickAvatar()`, `nxSiteRevertGoogleAvatar()`, `nxSiteRemoveAvatar()` and
  `nxSiteAvatarFile(this)`. The buttons now use `data-nx-action` values `pick-avatar`,
  `revert-google-avatar` and `remove-avatar`; the file input uses the separate
  `data-nx-change="avatar-file"` contract. Explicit delegated branches call the existing global
  functions, and the change branch passes the actual input object to `nxSiteAvatarFile()`. Existing
  `closest()` child targeting, native control behavior and unknown-action fallthrough are preserved,
  with no listener-level `preventDefault()`. The runtime avatar `onerror` string is intentionally not
  part of this slice.
- Normal baseline A/B covered three independent fake logged-in TR scenarios with fixture-routed
  external HTTPS and a valid repository JPEG; no real backend was contacted. Pick produced a real child
  `SPAN` hit, opened the real file chooser and completed the existing FileReader/Image/canvas path with
  exactly one fixture `nexus_user_state` POST, avatar update and input reset. Remove produced exactly
  one POST with an empty value and restored the SVG fallback. Revert-google produced exactly one POST
  with the Google URL and one fixture image GET. Normal baseline and migrated behavior matched in
  **3/3 scenarios**, including native attributes, storage, profile/nav HTML and request bodies. Each row
  origin was derived from `initial.url`; encoded origin was replaced before raw origin and
  `updated_at` was canonicalized. Independent async requests were sorted by canonical
  phase/method/url/body objects for comparison, while per-phase count and body assertions remained
  mandatory.
- Strict baseline intentionally blocked the four inline handlers: no file chooser or avatar POST,
  unchanged remove/revert storage, and the direct-input selection remained at
  `C:\fakepath\probe-avatar.jpg`. Migrated strict matched migrated normal in **3/3 scenarios**.
  Static load violations fell from **7 → 3 per scenario**, totals **21 → 9**. The separately tracked
  runtime `onerror` remains visible in non-load phases: baseline **4**, migrated **8** (pick
  `avatar-upload` 2; remove `seed` + `open-profile` 1 each; revert those 2 plus
  `revert-google-avatar` 2). The increase occurs because migrated actions now successfully insert avatar
  images that still carry the runtime attribute; it is disclosed rather than claimed as zero-interaction
  behavior. Machine verification passed with empty failure arrays and three intentional strict
  differences disclosed.
- Generated comparison against `8363345d` covered **923/923 files**: **477 raw changed files**
  (476 HTML plus `assets/site-head.js`), 446 unchanged, **476 changed HTML / 206 unchanged HTML**,
  zero normalized differences, only `assets/site-head.js` as non-HTML change, byte-identical `site.js`,
  head hash `127fccdb7b`, zero javascript: URLs and **1,904 old handlers → 1,904 actions**. Remaining
  static debt is **1,428 onsubmit handlers** in three unique bodies; onclick and onchange are zero. A
  second build produced **0 differences across the 923-file SHA-256 manifest**; contributors.json,
  sitemap.xml and cloud-config.js were restored with matching hashes.
- The targeted run passed **5 files / 36 tests**, and the full suite passed **170 files / 2,954 tests in
  55.94 seconds**. Header audit passed **340 measurements / 0 findings**. Smoke passed with **0 notes**.
  Full `verify-site` exited 0 with **14 informational notes / 0 errors**: 12 external GitHub API 403
  rate-limit notes plus the two known EN/TR hero notes. Neither build log contained a GitHub 403
  warning. Encoding checked **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff
  checks passed. SHELL remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within budget.
- Runtime `onerror` and the remaining **1,428 onsubmit handlers** are still open, as are external
  hardware/hosted/human-review items. This slice is not a whole-project completion claim.

## Runtime avatar error fallback CSP slice (2026-12-27)

- The slice replaced the runtime avatar image’s inline `onerror` attribute with an empty
  `data-nx-avatar-fallback` marker. A capture-phase (`capture = true`) document error listener replaces
  only marked `IMG` elements with the existing `nxUserSvgIcon`; `error` does not bubble, so capture is
  required. `src`, `alt`, class, fallback SVG, position inside `button[data-nx-action="open-auth"]` and
  click bubbling/`closest()` are preserved. Unrelated images are ignored, no `preventDefault()` is added,
  and the separate `img.onerror=function` property handler in the file-upload path remains unchanged.
- Normal baseline A/B covered broken and valid avatar URLs in a fake logged-in TR profile with
  fixture-routed HTTPS; no real backend was contacted. In the broken scenario, normal baseline replaced
  nav and profile images with the same fallback SVG, a real child `path` click inside the open-auth
  button opened the modal, and an unrelated broken image without the marker was not replaced. Strict
  baseline intentionally blocked that fallback and logged **3 load + 1 seed + 1 open-profile**
  violations. The valid-image scenario preserved the image in every run; strict baseline still logged
  the inline attribute at seed/open-profile even though no error occurred.
- Migrated normal and strict preserved the broken fallback DOM byte-for-byte against normal baseline,
  including child structure, `.dot-online`, open-auth container and modal behavior; the real `path`
  click still opened the profile. Valid images remained images with `data-nx-avatar-fallback=""` and no
  inline handler, while unrelated images and error events were unchanged. Normal baseline/migrated and
  migrated strict/normal comparisons passed in **2/2 scenarios**. Static load totals remained **6 → 6**
  because the three submit families are still present, while runtime non-load violations fell **4 → 0**.
  Origin was derived from `afterSeed.url`, encoded origin was replaced first, and independent async
  requests were sorted by canonical objects. Valid-image projection excluded only intentional runtime
  attributes/raw HTML; src/class, structure, modal, errors and requests remained mandatory. Machine
  verification passed with empty failure arrays and two intentional strict differences disclosed.
- Generated comparison against `f3ec2573` covered **923/923 files**: **478 raw changed files**
  (476 HTML plus `assets/site-head.js` and `assets/site.js`), 445 unchanged, **476 changed HTML / 206
  unchanged HTML**, zero normalized differences after normalizing both script hashes, exactly those two
  non-HTML changes, head hash `a10fdc1c3e`, site.js hash `90319310be`, zero javascript: URLs and zero
  hash-reference issues. `siteJsIdentical=false` was expected and verified. Static debt remains **1,428
  onsubmit handlers** in three unique bodies. A second build produced **0 differences across the
  923-file SHA-256 manifest**; contributors.json, sitemap.xml and cloud-config.js were restored with
  matching hashes.
- The targeted run passed **5 files / 37 tests**; the new runtime guard also passed alone with **1
  passed / 23 skipped**. The full suite passed **170 files / 2,955 tests in 48.90 seconds**. Header audit
  passed **340 measurements / 0 findings**. Smoke passed with **0 notes**. Full `verify-site` exited 0
  with **2 informational notes / 0 errors**, only the known EN/TR hero notes; neither build log contained
  a GitHub 403 warning. Encoding checked **4,047 files / 0 errors**; format, typecheck, layout, syntax
  and diff checks passed. SHELL remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within budget. Runtime inventory measured **0 inline onerror attributes**,
  **4 fallback markers**, **0 `this.outerHTML=` strings**, and **2 preserved property handlers** across
  source and generated files.
- The remaining **1,428 onsubmit handlers** and external hardware/hosted/human-review items are still
  open. This slice is not a whole-project completion claim.

## Submit handler CSP slice (2026-12-27)

- The slice removed the final **1,428 static inline handlers** across all **476 regular pages**:
  476 `onsubmit="nxSubmitAuth(event)"`, 476 `onsubmit="nxSubmitContact(event)"` and 476
  `onsubmit="nxSubmitRecovery(event)"`. The same forms now use `data-nx-submit="auth"`,
  `"contact"` and `"recovery"`. One bubble-phase document submit listener accepts only `FORM`
  targets with a known marker and passes the identical event object to the existing global.
  Unknown markers, unrelated forms and non-FORM targets are ignored. The listener itself adds no
  `preventDefault()`; the existing `nxSubmit*` functions retain their own cancellation and logic,
  and `site.js` remains byte-identical.
- Normal baseline A/B used real `requestSubmit()` with fixture-routed HTTPS; no real backend was
  contacted. Contact covered native required-field validation, one support-ticket POST and the
  success DOM; auth covered one token POST, the follow-up avatar-state GET, session and profile
  views; recovery covered a mismatch alert with zero requests, then one PUT, follow-up GET, session
  and success dialog. An unrelated form emitted no request. A document observer recorded the event
  after the migrated listener, and a window bubble observer recorded `defaultPrevented` before a
  safety-only navigation prevention. Normal baseline/migrated comparisons passed in **3/3
  scenarios** after removing only the intentional form attributes and sorting independent async
  requests; per-phase method, body and count assertions remained mandatory.
- Strict baseline intentionally blocked the static inline handlers at parse/load: **3 load
  violations per scenario, 9 total**, with `defaultPrevented=false`, no submit requests and no
  success DOM changes. Static handlers blocked at parse do not emit a new interaction-phase
  violation, so interaction totals were **0 → 0**; the blocked behavior was proven by observations,
  requests and DOM rather than inferred from violation counts. Migrated strict matched migrated
  normal in **3/3 scenarios** and reduced load violations **9 → 0**, with zero CSP, page and console
  errors. Machine verification passed with an empty failure array.
- Generated comparison against `351c379c` covered **923/923 files**: **477 raw changed files**
  (476 HTML plus `assets/site-head.js`), 446 unchanged, **476 changed HTML / 206 unchanged HTML**,
  zero normalized differences, exactly one non-HTML change, head hash `fb9637b657`, zero
  javascript: URLs and zero hash-reference issues. Each family removed 476 old handlers and created
  476 markers; `siteJsIdentical=true` with site.js hash `90319310be`. Static inventory now measures
  **0 handlers / 0 unique bodies / 0 javascript: URLs**. A second build produced **0 differences
  across the 923-file SHA-256 manifest**; contributors.json, sitemap.xml and cloud-config.js were
  restored with matching hashes.
- The targeted run passed **5 files / 38 tests** in 28.60 seconds; the full suite passed **170 files
  / 2,956 tests** in 24.01 seconds. Header audit passed **340 measurements / 0 findings**. Smoke
  passed with **0 notes**. Full `verify-site` exited 0 with **2 informational notes / 0 errors**,
  only the known EN/TR hero notes; neither build log contained a GitHub 403 warning. Encoding
  checked **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff checks passed.
  SHELL remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within budget. Runtime avatar inventory remained **0 inline onerror /
  2 preserved property handlers / 4 markers / 0 `this.outerHTML=`**.
- Executable static inline-handler debt is now **0**. The generated marketing header still contains
  `script-src 'unsafe-inline'` pending the separate final policy-removal slice; the **476 JSON-LD
  blocks are non-executable data**, not handler debt. External hardware/hosted/human-review items
  remain open, so this is not a whole-project completion claim.

## Final script CSP policy slice (2026-12-27)

- The generated marketing policy is now exactly `script-src 'self'` in both
  `scripts/site-build.mjs → renderHeaders()` and `www/public/_headers`; `'unsafe-inline'` was removed.
  Independent audit covered **923 files / 682 HTML pages** and measured **2,517 external scripts**,
  **476 inline JSON-LD data blocks**, and zero executable inline scripts, quoted or unquoted event
  handlers, javascript: URLs, srcdoc attributes, meta CSP tags and other offenders. JSON-LD remains
  non-executable data. The new permanent Vitest guard and `verify-site` check require exact `'self'`.
- Generated comparison against `dfa01967` covered **923/923 files**: only `_headers` changed, **922
  files stayed byte-identical**, and **0 changed HTML / 682 unchanged HTML** was measured. Restoring
  the old directive in the current header produced a byte-for-byte baseline match; normalized
  differences were **0**. Head hash `fb9637b657` and site.js hash `90319310be` stayed identical. The
  second build produced **0 differences across the 923-file SHA-256 manifest**; contributors.json,
  sitemap.xml and cloud-config.js were restored with matching hashes.
- Actual strict-header browser verification did not rewrite CSP. Submit comparisons matched the
  previous verified migrated-normal behavior in **3/3 scenarios** and avatar full-row/DOM comparisons
  in **2/2 scenarios**, with zero CSP, page and console errors. Contact/auth/recovery request counts,
  native validation, `defaultPrevented`, storage and success DOM were preserved; broken avatar
  fallback, valid images, unrelated images and modal behavior were preserved. Broken/valid avatar
  request counts remained **4/2 GET**. Smoke passed with **0 notes** and printed the new exact-self
  guard. Full `verify-site` exited 0 with **15 informational notes / 0 errors**: **13 external GitHub
  API 403 notes plus two known EN/TR hero notes**. Build1 logged GitHub 403 for `/issues/comments`
  and build2 for `/contributors`; both builds exited 0, all three restores matched, and the generated
  comparison proved that only `_headers` changed.
- The targeted run passed **5 files / 39 tests** in 28.53 seconds; the full suite passed **170 files
  / 2,957 tests** in 42.67 seconds. Header audit passed **340 measurements / 0 findings**. Encoding
  checked **4,047 files / 0 errors**; format, typecheck, layout, syntax and diff checks passed. SHELL
  remained **144 files / 3,080,293 bytes / 3008.1 KiB / 0 missing**, stamp
  `nexus-shell-420b79911c8f`, within budget.
- Executable inline script/handler debt in the generated marketing site is **0**, and its script
  policy no longer allows inline execution. Separate generated architectures and external
  hardware/hosted/human-review items are not claimed complete by this slice.

## Release artifacts (2026-12-25)

- Android: `android/gradlew.bat assembleRelease` passed for version 1.0.76
  (versionCode 10076).
  `pnpm release:mobile` copied the release output to the canonical APK names and
  generated matching SHA-256 files. All three APK copies have hash
  `41869542d7f6edd64ebae804a68ec43a970de8f9f96769db8690e9dfaf8674df`;
  `apksigner verify` passed, and all 577 packaged web assets match the Android
  shell byte for byte. No physical Android device was connected; the local AVD
  install and in-place upgrade are recorded separately below.
- Windows: `pnpm run dist:win` passed from this workspace path, including its `&`.
  Electron Builder packaged x64 and ARM64 and produced `desktop/dist/NEXUS-Setup.exe`.
  The `app.asar` includes all 575 files from `desktop/app`; `latest.yml` reports
  version 1.0.76 and matches the installer size and SHA-512. No Windows signing
  certificate is configured, so the executable and installer remain unsigned.
- Public release: [v1.0.76](https://github.com/Enard52/nexus-releases/releases/tag/v1.0.76)
  is published with Windows, Linux x64/ARM64, Android and macOS assets. CI, UI states,
  CodeQL, site deployment, Android/desktop release jobs and the post-release smoke
  check passed. The public Windows installer is 293,043,025 bytes; its `latest.yml`
  reports 1.0.76 and the same size. Linux x64/ARM64 and macOS update manifests also
  report 1.0.76. All ten package SHA-256 entries match the digests GitHub reports for
  the corresponding release assets. The live health script returned 200 for the site,
  AI worker, Windows installer, Linux AppImage/deb and `latest.yml`; Supabase returned
  its expected unauthenticated 401. Windows and macOS packages are unsigned, and
  macOS notarization was skipped. Microsoft Store is a separate channel and this
  release did not replace its package.
- Android update path: on a separate clean Android 36 AVD, the exact public signed
  1.0.75 APK installed and launched, then the exact public 1.0.76 APK installed over
  it with `adb install -r`. Version codes advanced from 10075 to 10076; both APKs
  had the same signing certificate. The UID and package data directory stayed the
  same, MainActivity resumed and logcat had no fatal app error. This confirms the
  package-level in-place upgrade path; it did not assert the contents of a signed-in
  user's settings or device data. Physical-phone install, upgrade and rollback remain
  untested. A separate attempt to update a debuggable 1.0.74 AVD copy was correctly
  rejected because it had a different signer.

## Family release prerequisites

Review the 22 and 23 December migrations in a disposable staging database first.
Use a single transaction and check that a failed constraint update rolls back both changes.
Check function grants, existing plans, new Family entitlements, repeated payment events and refunds.
Verify owner transfer and revoked access across two signed-in devices before release.

The manual Supabase workflow has an optional `apply_family_updates` input, off by default.
It targets the workflow's configured project and also runs the existing support and account
deployment steps. It is **not a staging dry run**. The workflow itself is checked statically.
No remote migration, checkout or refund was performed in the local run.

## Always-on (CI, every push/PR)

| Gate                                                                                                                  | Channel               | Last result                              |
| --------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------- |
| Typecheck (`tsc --noEmit`)                                                                                            | `ci.yml` → build      | ✅ clean                                 |
| Unit + integration suite (vitest)                                                                                     | `ci.yml` → build      | ✅ 170 files / **2945/2945** locally     |
| Mirror & hygiene guards (byte-identity `src/app ↔ www`, 66-screen invariant, no `stitch` residue, no `scripts/` junk) | inside the suite      | ✅                                       |
| Brand assets (launcher/splash, 26 Android densities + iOS)                                                            | inside the suite      | ✅                                       |
| Prettier format check                                                                                                 | `ci.yml` → build      | ✅                                       |
| Dependency audit ≥ high                                                                                               | `ci.yml` → security   | ✅ 0 open (2026-12-25)                   |
| Site bundle secret scan (`service_role` grep)                                                                         | `web-deploy.yml`      | ✅                                       |
| Translation coverage gate                                                                                             | `audit:i18n:coverage` | ✅ **1414/1414** catalog entries locally |

## Release channels (tag `v*` or `main` push)

| Channel               | What it proves                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `web-deploy.yml`      | Site builds → smoke-verifies → deploys to `nexus-smarthome.pages.dev`                                                    |
| `desktop-release.yml` | Windows and Linux x64/ARM64 installers, macOS DMG/ZIP and checksums; macOS signing/notarization is off unless configured |
| `android-release.yml` | Signed APK + `.sha256.txt` (keystore from secrets)                                                                       |
| `release-catchup.yml` | Self-heals any release tag missing assets                                                                                |

## Automated UI / flow audits (local host, `pnpm` scripts)

Recorded 2026-10-29 against the current `www/` mirror:

- **UI grid audit** (`node scripts/ui-audit.mjs --only=home,smart,pair,settings --profiles=phone,desktop --no-shots`):
  52 page/profile measurements across 13 pages → **no layout or functional
  failures**; 4 findings, all the _intentional_ behavior of
  `nexus-smart-app-detail.html` redirecting to `nexus-smart.html` when opened
  without a device context.
- **Login / MFA flow** (Playwright/Chromium, phone viewport 420×750, via
  `scripts/local-dev-server.cjs`):
  - Google button visible, MFA step hidden on load ✅
  - `showMfaStep()` reveals the MFA form ✅
  - Logged-out visit to `nexus-home.html` redirects to `nexus-onboarding.html` ✅
  - **0 uncaught page errors** ✅
- **Tap-sound engine e2e** (`nexusTapSoundsEnabled`, recorded with real
  Chromium; oscillator starts counted on the settings screen, 0 page errors):
  master sound OFF-click = 0 tones (pending tap dies with the master) ✅ ·
  ON-click = exactly one `toggle-on` (620 Hz) ✅ · `nav()` + `power()` in the
  same task = ONE sound, the tap is cancelled ✅ · double `nav()` = one tap
  (520 Hz, rate-limit) ✅ · taps disabled via the new "Dokunma Sesleri" row =
  silent click ✅ · re-enabling from the row = one confirmation tap ✅
- **HomeKit (HAP) bridge protocol e2e, v1.0.32** — against the REAL module
  `desktop/kit/bridge.cjs` (no mock), fresh persist dir → fresh identity
  (random MAC, default pin `154-87-269`, port 51826), driven by
  `hap-controller`, which implements the same protocol steps as the Apple Home
  app (SRP pair-setup, encrypted sessions). Transcript:
  1. `startKn` with a light (with brightness) + an outlet ▶ `running: true`,
     `accessoryCount: 2` ✅
  2. mDNS discovery matched by the published MAC (foreign bridges ignored) ✅
  3. `pairSetup(<pin>)` ▶ **EŞLEŞME: OK** ✅
  4. `getAccessories()` ▶ Lightbulb×1 (with Brightness) + Outlet×1 ✅
  5. Initial `On` read-back = `0`: start state is published **without**
     emitting `set` (`updateValue` guard added after the first run showed
     startup echoes that would command-spam real devices) ✅
  6. `setCharacteristics {"aid.10": true}` ▶ bridge `onCommand` log
     `{switch: true}` ▶ read-back `value: 1` ✅
  7. `setCharacteristics {"aid.bri": 40}` ▶ log `{brightness: 40}` ✅
  8. Outlet `On:=true` ▶ log `{switch: true}` ✅
     Verdict line: `KİT-E2E: TAMAM` (scratch log database under gitignored
     `.audit-shots/kit-e2e/`). This is protocol testing on the local machine;
     it does not claim that a real iPhone completed pairing. That remains the
     human step below.

## ONVIF snapshot qualification (2026-12-27)

- Final suite: **171 files / 2,972 tests passed**. `packages/web/src/lan-onvif.test.ts`
  contributes 11 tests for the real SOAP sequence, independent Node SHA-1 digest
  verification, anonymous and authenticated discovery, profile fallback, same-host and
  private-LAN URL guards, RTSP/userinfo/sensitive-query rejection, HTTP 401 and SOAP
  Fault handling, binary JPEG validation, pair-record secret separation, form behavior,
  and a real loopback HTTP discovery/fetch run.
- `packages/web/src/camera-snapshot.test.ts` has 7 tests. The new cases prove discovered
  ONVIF URI preference, fallback to the existing HTTP paths, zero URI resolution or
  network transport in privacy mode, and no request to a public camera address.
- `node scripts/verify-onvif-e2e.mjs`: **passed=true** against the actual generated
  `www/nexus-pair.html` and `www/nexus-multi-video.html`. Chromium completed
  GetDeviceInformation → GetCapabilities → GetProfiles → GetSnapshotUri, paired exactly
  one camera, cleared the password input, kept credentials out of the paired record and
  in the local secret store, rendered a real 2×2 JPEG as a blob, and made **0 new GET**
  requests after privacy mode was enabled. Page errors and CSP errors were both zero.
  External services were fixture-blocked; this was a loopback camera, not hardware.
- `node scripts/ui-audit.mjs --only=pair,multi-video --profiles=phone,desktop --no-shots`:
  **16 measurements / 0 findings**.
- Guarded marketing build: **923/923 files, 0 differences**; all three protected generated
  files restored with matching hashes. The user-owned root `public/` manifest stayed
  **61/61 files, 0 differences**. ONVIF was deliberately kept out of the supported-device
  brand list and marketing chips until real-device evidence and limitation copy exist.
- SHELL: **144 files / 0 missing / 3,031.9 KiB**, within the 3,072 KiB budget; source,
  www, iOS, Android and desktop stamps match `nexus-shell-157aa2ed8d83`.

Limits: no real IP camera has been tried. RTSP live view and HTTP Digest-only
authentication remain unimplemented, and no hardware-verified badge is claimed.

## Push token lifecycle qualification (2026-12-27)

- Final isolated suite: **171 files / 2,978 tests passed**. The focused run was
  **3 files / 155 tests passed** across `cloud-sync.test.ts`, `backup.test.ts` and
  `household-cloud.test.ts`; typecheck and the repository `format:check` gate also passed.
- Tests prove that the per-user web JSON token and Android raw token never enter generic
  state sync, backup export/import or realtime apply. A token row leaked by an older version
  into `nexus_user_state` is deleted on the next successful state sync instead of being applied.
- Web sign-out sends exactly one `nexus_push_tokens` DELETE containing the raw token, not the
  JSON object; Android sign-out sends exactly one `push_tokens` DELETE and no web-table DELETE.
  The DELETE completes before logout. Local token material is cleared even when cloud is disabled,
  and account B's separate record is not reused or removed by account A's sign-out.
- Guarded marketing build: **923/923 files, 0 differences**; all three protected restores matched.
  The user-owned root `public/` stayed **61/61 files, 0 differences**, and all five protected user
  files retained their SHA-256 hashes. SHELL: **144 files / 0 missing / 3,032.3 KiB**, within the
  3,072 KiB budget; source, www, iOS, Android and desktop stamps match `nexus-shell-fdabb0bcfe47`.

Limits: these are mock storage/REST tests, not hosted Supabase or real FCM delivery qualification.
Closed-app push still requires the external two-account/phone/browser checks. Already downloaded
backup files cannot be recalled; newly exported backups exclude the token.

## Remote fallback and location accuracy qualification (2026-12-27)

- `packages/web/src/lan-remote-host.test.ts` now has **15 tests**. Local HTTP 401/403/404/500,
  authentication, malformed JSON and unclassified protocol failures produce zero remote requests;
  a local HTTP 500 write produces exactly one write request. Genuine connection failure still uses
  the remote read fallback, and if both targets fail the original local error object is preserved.
  Public remote input returns `false` without writing a mapping; private/VPN `100.64.0.5` remains valid.
  The focused connector regression run passed **6 files / 78 tests**.
- `packages/web/src/location-trigger.test.ts` now has **9 tests** with realistic accuracy values.
  Certain inside means `distance + accuracy <= radius`; certain outside means
  `distance - accuracy > radius`. Every other result, including missing, zero, negative, NaN or
  infinite accuracy, leaves `locLast` unchanged and fires no automation. A diagnostic is recorded
  once per affected rule per day. Accurate arrive and leave crossings still fire exactly once.
- The first unrestricted parallel run before mirror synchronization had **6 failures**: four stale
  mirror assertions and two resource timeouts. These were not counted as passes. After
  `node scripts/sync-www.mjs`, the same three files passed **73/73** in isolation. The final actual
  `pnpm test` then passed **171 files / 2,991 tests** in **58.02 s**; `pnpm typecheck` and
  `pnpm format:check` also passed.
- Guarded marketing build: **923/923 files, 0 differences**; all three protected restores matched.
  The user-owned root `public/` stayed **61/61 files, 0 differences**, and all five protected user
  files retained their SHA-256 hashes. SHELL: **144 files / 3,108,473 bytes / 3,035.6 KiB /
  37,255 bytes headroom / 0 missing**; source, www, iOS, Android and desktop stamps match
  `nexus-shell-f9b6f37eb254`.
- Site smoke passed with **0 informational notes**. The header audit initially could not start because
  Playwright 1.66.1 expects a Chromium 1260 binary that is not installed. A background run of the
  unchanged audit script with a process-local executable override to the existing Chromium 1259 then
  completed with exit 0: **340 measurements / 0 findings**, with empty `probeErrors` and
  `displayIssues`. This is evidence from Chromium 1259, not the expected 1260 binary.

Limits: remote fallback is verified with mocked transports, not a real VPN or physical device.
Location accuracy is verified with Capacitor mocks, not real GPS hardware. Closed-app/background
geofencing remains unimplemented; the guard applies only while the mobile app is open.

## Capacitor native freshness and test reliability qualification (2026-12-28)

- `@capacitor/ios` is now a direct resolvable dev dependency (`^8.6.0`; the frozen lock selects
  8.7.2). Real `cap sync` regenerated six Android Gradle paths and the iOS SPM manifest:
  capacitor-swift-pm exact 8.7.2 plus App, Browser, Geolocation, Local Notifications and Push
  Notifications. `sync:native` uses copy+update for both platforms, so a clean checkout generates
  ignored config/plugin/Cordova outputs instead of relying on stale pnpm directories or a
  Geolocation-only `sed` patch. Android and iOS release workflows regenerate and prune before
  packaging.
- The new **9-test** freshness suite compares tracked metadata with installed packages and checks
  generated iOS classes when present. Two spawned-fixture tests prove that prune removes only exact
  nested `public/public` directories, preserves root `public/`, similar-prefix directories and
  required native files, and fails on missing native output without touching root `public/`.
  The focused suite passed **9/9 in main and 9/9 in the clean checkout**.
- Main `:app:clean :app:assembleDebug --no-daemon`: exit 0, **BUILD SUCCESSFUL in 4m; 155 tasks /
  38 executed / 117 up-to-date**. APK **42,954,856 bytes**, SHA-256
  `ED09D15947A6C4DBEE3A0567C80F27B5D3D27B44C6D884ED6B356533A50634C0`; direct ZIP inspection found
  **1,263 entries / 706 public assets / 0 nested marketing entries**, with `cloud-config.js`
  present. An earlier incremental no-op build was rejected as evidence; the accepted clean build
  independently reproduced the same deterministic hash.
- Clean archive frozen install and `:app:clean :app:assembleDebug --no-daemon`: exit 0, **BUILD
  SUCCESSFUL in 7m 26s; 154 tasks / 153 executed / 1 up-to-date**. Old Core 8.7.1 and App 8.1.2
  directories were absent; iOS 8.7.2 was present. APK **42,951,841 bytes**, SHA-256
  `8F3A5A76308A62E9D1B07A2B5AA77E5259675B4E4A3A588ACDA23EED0A4BF351`; direct ZIP inspection found
  **1,262 entries / 705 public assets / 0 nested marketing entries**. The one-asset difference from
  main is the intentionally absent gitignored `cloud-config.js`; no credentials were copied into
  the clean archive.
- Two full-suite runs with default worker concurrency exposed a separate local reliability defect:
  resource contention caused **3 and then 5 timeout failures** (2997/3000 and 2995/3000). A
  background bounded attempt also encountered worker-start/timeouts and one load-sensitive
  performance assertion.
  Every implicated file passed in isolation (**69/69**, then **58/58**), including the performance
  case. `vitest.config.ts` now preserves isolation but caps `maxWorkers` at **4**. With no competing
  heavy work, the final foreground actual `pnpm test` passed **172 files / 3,000 tests in 70.17 s**.
- Final `pnpm typecheck` and `pnpm format:check` passed. Changed-file audit covered **11 files / 2
  Markdown files / 0 broken links / 0 encoding failures**. Guarded marketing build was **923/923
  files / 0 differences** with all three protected restores matching; root `public/` stayed **61/61
  / 0 differences**, all five protected user-file hashes stayed unchanged, and site smoke passed
  with **0 informational notes**. SHELL remained **144 files / 3,108,473 bytes / 3,035.6 KiB /
  37,255 bytes headroom / 0 missing**, with every stamp at `nexus-shell-f9b6f37eb254`.

Limits: Android builds are Windows/Gradle evidence, not physical-device qualification. No Xcode
build ran on Windows and the modified iOS workflow has not run on macOS. Real iPhone/SPM, push,
GPS and connector hardware qualification remain open.

## MFA fail-closed and session lifecycle qualification (2026-12-28)

- Cloud login, OAuth and both registration paths now require a definitive factor result before
  sync or home navigation, and recheck the barrier immediately before navigation. Factor lookup
  accepts only an identified same-user GoTrue response; malformed, identity-less and wrong-user
  bodies never count as no-MFA. Verified phone/other non-TOTP factors remain unsupported and
  fail closed. Pending AAL1 cannot enroll a new factor, delete a factor, change password/email or
  use ordinary REST/realtime/backup paths; existing-factor challenge/verify and logout remain available.
- Exact-token assurance is reload-safe and excluded from generic sync, realtime and backup
  export/import. Refresh re-proves AAL/factor state instead of transferring the old token's
  assurance. Auth generation invalidates deferred password/refresh/OAuth/TOTP responses after
  sign-out or a cross-tab session event; central REST generation/token checks also stop old
  in-flight responses and follow-up writes. Verified email-change refresh migrates the owner first.
  Operation-scoped session checks also reject no-REST continuations after sign-out or account
  switch while allowing the same user's legitimate refresh.
- Regression evidence: focused gate **4 files / 159 tests passed** across MFA fail-closed,
  cloud sync, repo-source and native freshness. The final isolated actual `pnpm test` passed
  **173 files / 3,044 tests in 63.60 s**. `pnpm typecheck`, `pnpm format:check` and
  `git diff --check` passed. Tests cover malformed/wrong-user factors, storage-write failure,
  deferred refresh after sign-out/cross-tab events, pending during response-body reads, auth
  write/delete attempts, REST invalidation, backup gates and exact-assurance reload behavior.
- Guarded marketing build: **923/923 files / 0 differences**; all three protected restores matched.
  User-owned root `public/` stayed **61/61 / 0 differences** before/after build and after smoke;
  all five protected user-file SHA-256 hashes stayed unchanged. Site smoke passed with **0
  informational notes**. SHELL: **144 files / 3,111,989 bytes / 33,739 bytes headroom / 0 missing**;
  source, www, iOS, Android and desktop stamps match `nexus-shell-b3211bd5d950`.

Limits: these are mocked Supabase/storage/browser tests, not hosted MFA qualification. Existing
unverified sessions may need one new factor-proof cycle after the assurance migration, and an
assured refresh may need factor discovery again. No physical device, hosted two-account identity,
real TOTP/phone delivery or closed-app push test was performed. Server-side AAL enforcement remains
the authoritative boundary for direct API calls outside the app.

## Local sign-out and account-deletion qualification (2026-12-28)

- Cloud `signOut()` now clears the active cloud identity instead of silently converting it to
  local mode; a local-only account keeps its offline user and data. Refresh 400/401/403 revocation
  uses case-insensitive owner comparison and an in-flight owner guard, so a case-only spelling
  change is revoked while a genuinely different active local user is preserved.
- Account deletion is centralized in `cloud.deleteAccount()`: session, token, owner and userId are
  pinned before REST and revalidated after the response. A cross-tab account switch cannot retarget
  sign-out or local cleanup. `signOut(expected)` rejects a different account; cleanup carries only
  verified old/new spellings for the same user, including a same-user email migration. Missing
  userId aborts before REST because meta/alias cleanup could not be proven.
- Local cleanup removes only target data, meta/alias and current+legacy credentials. Ambiguous
  longer-owner prefix collisions are preserved and return `ok=false`; a different active user's
  session/data/credential survives even when that user signs in during the old user's logout.
  Storage failure maps to honest `local-cleanup`. Post-dispatch network/generation/MFA/5xx
  uncertainty maps to `delete-uncertain` in Turkish and English instead of claiming definite failure
  or success; definitive 4xx responses keep their specific mappings.
- Regression evidence: targeted deletion/cleanup run **12/12 passed**; final focused gate **4 files /
  175 tests passed** across MFA fail-closed, cloud sync, repo-source and native freshness. The final
  isolated actual `pnpm test` passed **173 files / 3,060 tests in 15.21 s**, exit 0. `pnpm typecheck`,
  `pnpm format:check`, `git diff --check` and the focused QA suite **39/39** passed. Independent
  review turn 4 proved a cross-account retarget; the redesign and regression tests addressed it, and
  final review turns 5 and 6 both reported **NO HIGH/MEDIUM SIGN-OUT FINDING**.
- Guarded build `signout-final2`: **923/923 files / 0 differences**; all three protected restores
  matched. User-owned root `public/` stayed **61/61 / 0 differences** after build and after smoke;
  all five protected user-file hashes and all three protected `www/public` hashes stayed unchanged.
  Site smoke passed with **0 informational notes**. SHELL: **144 files / 3,112,822 bytes / 32,906
  bytes headroom / 0 missing**, with source, www, iOS, Android and desktop stamps at
  `nexus-shell-d083096a3be4`.

Limits: these are mocked Supabase/storage/browser tests, not hosted two-account deletion or real
device storage-permission qualification. `delete-uncertain` intentionally leaves local data in place
and discloses that the server result is unknown. Missing userId currently uses the safe but generic
`session-expired` message. The previously recorded LOW cross-tab stale-refresh/session-deletion race
remains open and is not claimed as fixed. No physical device, hosted family account or closed-app
cross-tab test was performed; server-side authorization remains the authoritative boundary.

## Stale Undo and cross-account snapshot qualification (2026-12-28)

- Undo no longer writes a whole pre-delete snapshot blindly. The exact post-delete raw value and
  owner marker are captured when the bar arms; clicking requires the same owner and exact current
  raw value. A concurrent array/object addition, modification, removal, semantically-equal rewrite,
  account switch or storage-read failure dismisses stale Undo without a write, success announcement,
  `nexusUndoApplied` event or reload. Object-map bulk clear now follows the documented no-Undo limit.
- Restore success is verified by re-reading both owner and written raw value. A failed or unverifiable
  write produces an honest failure announcement and no applied event/reload. Ordinary unchanged Undo
  still restores the deleted value and emits one applied event.
- Regression evidence: the initial suite proved **3 failures / 1 pass** on the old whole-snapshot
  behavior. Review then exposed write-failure false success and an owner-switch injection with
  identical JSON; three more tests proved those cases red before their fixes. Final suite: **7/7
  passed**, including owner-prefixed storage and injectable write failure. Independent review turns
  7 and 8 both reported **NO HIGH/MEDIUM UNDO FINDING** and verified the earlier lows closed.
- Final focused gate: **5 files / 182 tests passed** across Undo, MFA fail-closed, cloud sync,
  repo-source and native freshness. The isolated actual `pnpm test` passed **174 files / 3,067 tests
  in 60.58 s**, exit 0. `pnpm typecheck`, `pnpm format:check`, `git diff --check` and focused QA
  **39/39** passed.
- Guarded build `undo-final`: **923/923 files / 0 differences**; all three protected restores matched.
  Root `public/` stayed **61/61 / 0 differences** after build and smoke; all five user-file and three
  `www/public` protected hashes stayed unchanged. Smoke passed with **0 informational notes**. SHELL:
  **144 files / 3,115,056 bytes / 30,672 bytes headroom / 0 missing**, all stamps
  `nexus-shell-c39b7fca6893`.

Limits: this is mocked DOM/storage evidence, not a real closed-app cross-tab browser qualification.
Undo remains non-persistent and expires after six seconds. A different process can still commit
between the synchronous gate reads and restore write (a microsecond localStorage TOCTOU); post-write
verification suppresses false success but cannot make localStorage atomic or roll back that write.
This is the same known cross-tab limitation class, narrowed rather than claimed eliminated.

## Refresh revocation and sibling invalidation qualification (2026-12-28)

- Refresh 400/401/403 now revokes only when the live owner, owner pointer, account and both
  access/refresh tokens still match the refresh that failed. A response-first cross-account write,
  pointer-only mid-sign-in or same-user token rotation therefore preserves the newer session and
  shared MFA markers. The old continuation returns `null` fail-closed. Approved revocation uses the
  validated expected owner for active-user cleanup; write failure keeps the runtime MFA barrier.
- Skipping revocation performs no shared-storage write. It increments only the local
  `authGeneration` and stops local realtime, so sibling refresh/OAuth/factor continuations cannot
  subsequently overwrite the newer session or reach `revokeUnverifiedSession` through that stale
  chain. Legitimate revocation, case-only owners, ownerless pointer fallback and event-first
  generation invalidation remain covered.
- Regression evidence: three response-first tests failed before the first fix. Independent review
  then proved a sibling-request generation gap; two-flight assured-refresh, ownerless transition,
  refresh-token-only rotation and write-failure tests were added before the correction. Final
  targeted run: **11/11 passed**. Independent final review turn 11 reported **NO HIGH/MEDIUM
  REFRESH-REVOCATION FINDING**.
- Final focused gate: **5 files / 189 tests passed**. The isolated actual `pnpm test` passed **174
  files / 3,074 tests in 74.14 s**, exit 0. `pnpm typecheck`, `pnpm format:check`, `git diff --check`
  and focused QA **39/39** passed.
- Guarded build `refresh-final`: **923/923 files / 0 differences**; all three protected restores
  matched. Root `public/` stayed **61/61 / 0 differences** after build and smoke; all five user-file
  and three `www/public` protected hashes stayed unchanged. Smoke passed with **0 informational
  notes**. `cloud-sync.js` is not in the precache SHELL list, so the stamp correctly remained
  `nexus-shell-c39b7fca6893`: **144 files / 3,115,056 bytes / 30,672 bytes headroom / 0 missing**.

Limits: mocked storage cannot reproduce real browser task scheduling or the microsecond
cross-process TOCTOU between live reads and revocation writes. Skip invalidates sibling requests in
that tab, so a legitimate same-user retry may be required (fail-closed availability). On an account
switch the old dead owner key can remain orphaned rather than risking deletion of the new owner's
session. Direct asynchronous `revokeUnverifiedSession` callers still need independent response-first
tests; the broader race class is not claimed closed by this slice.

## Owned auth rollback and stale-write qualification (2026-12-28)

- Session, owner-migration, OAuth and grant writes now use operation-owned auth journals with exact
  before/after images. Rollback touches only records owned by the failed operation, preserves
  response-first values and reports conflicts instead of deleting unrelated account data. Migration
  records are marked handled individually: a successful internal restore is not rolled back twice,
  while a failed restore remains eligible for one outer retry. Byte-identical no-op writes are
  journaled as completed, so they cannot bypass the fresh-runtime MFA barrier through legacy
  revocation; the legacy initial-write failure path remains covered.
- Null revocation accepts the captured expected operation, owner migration revalidates source,
  target and final images, and `syncState` revalidates its strict local fingerprint before remote
  DELETE, POST and final metadata writes. Exact-key additions cannot be absorbed into a DELETE
  baseline. Identity-less records no longer compare as the same account, and ambiguous or invalid
  owner snapshots are rejected before mutation.
- Regression evidence includes response-first cross-account writes, pointer-write and final-proof
  failures, duplicate rollback, transient restore failure, no-op candidate writes, stale exact-key
  snapshots and remote DELETE revalidation. The final auth file passed **190/190**. Independent
  final review turn 28 and migration review turn 8 both reported **CLEAN — all scoped checks pass
  in the current code** for the newest per-record handled/retry design.
- Final gates: focused five-file run **236/236 passed**; isolated QA **39/39 passed**; full isolated
  suite **174 files / 3,121 tests passed in 86.40 s**, exit 0. `pnpm typecheck`,
  `pnpm format:check` and `git diff --check` passed.
- Guarded build `revoke-final`: **923/923 files / 0 differences**; all three protected restores
  matched. Root `public/` stayed **61/61 / 0 differences** after build and smoke; all five user-file
  and three `www/public` protected hashes stayed unchanged. Smoke passed with **0 informational
  notes**. SHELL: **144 files / 3,115,056 bytes / 30,672 bytes headroom / 0 missing**, all stamps
  `nexus-shell-c39b7fca6893`.

Limits: these are mocked DOM/storage tests, not real browser cross-tab task-scheduling or
hosted/cross-device qualification. localStorage provides no atomic compare-and-set or
compare-and-delete; a noncooperating writer inside one individual storage call remains a residual
TOCTOU limit, and response-first uncertainty inside that call cannot always be detected after the
intended value overwrites it. Rollback is best-effort and rollback writes can fail. Requests already
issued cannot be recalled, and a post-response local barrier cannot undo a remote DELETE. Fail-closed
behavior can require a legitimate retry, including in a fresh runtime. Discovery retention/TTL and
suspended-process assumptions remain; discovery records are not OAuth state. Provider-OAuth
state/login-CSRF binding and hosted email-bearer confirmation remain open work, not claimed as
qualified by this slice.

## OAuth state, bearer binding and Desktop relay qualification (2026-12-28)

- Provider Google flow now uses 32-byte cryptographic `nx_state`, a ten-minute TTL and synchronous
  read+remove consumption before any await. Missing, wrong, expired and replayed state fails closed.
  Query and fragment parameters are merged without dropping duplicates; conflicting security
  parameters are rejected and cleanup removes auth/state keys while preserving unrelated parameters.
  Callback entry captures generation and the auth before-image, then revalidates them after cleanup,
  before dispatch and after password-setup validation so response-first account data is not absorbed.
- Every bearer session write requires exact-token `GET /auth/v1/user` and JWT `sub === user.id`.
  Stateless signup/magiclink/email/email_change callbacks require explicit user confirmation; type
  labels alone never exempt a relabeled provider token. Invite and recovery remain session-free,
  require confirmation and server identity validation before password setup, carry the access token
  only in the fragment, and validate the exact bearer again before the password PUT.
- Android relay preserves query+hash state. Desktop carries the same state through loopback,
  deep-link/open-url, second-instance, navigation/window-open and the previously unwired popup IPC.
  Main-process delivery consumes its pending state once; loopback requires the exact Host/Origin
  pair and no longer emits `Access-Control-Allow-Origin: *`.
- Regressions were proven red before fixes for state/replay/sub mismatch, pre-capture response-first
  B writes, invite/recovery confirmation and token hygiene, and Desktop relay. Independent reviews
  found the initial pre-capture, invite and Desktop gaps; final OAuth review turn 7 and MFA review
  turn 30 reported **CLEAN — all scoped checks pass in the current code**.
- Final evidence: auth **206/206**; Desktop OAuth **8/8**, including mock-handler Origin 403,
  valid delivery and replay rejection; focused ten-file gate **308/308**; isolated QA **39/39**;
  full isolated suite **175 files / 3,145 tests in 39.16 s**, exit 0. Mobile E2E on the expected
  **Chromium 1260 passed 13/13**, including tampered state, fresh-state retry and query+hash relay.
  `pnpm typecheck`, `pnpm format:check` and `git diff --check` passed.
- Guarded build `revoke-final`: **923/923 files / 0 differences**; all three protected restores
  matched. Root `public/` stayed **61/61 / 0 differences** after build and smoke; all five user-file
  and three `www/public` protected hashes stayed unchanged. Smoke passed with **0 informational
  notes**. SHELL: **144 files / 3,115,056 bytes / 30,672 bytes headroom / 0 missing**, all stamps
  `nexus-shell-10ee1ddfd109`.

Limits: state consumption is synchronous within the runtime, but localStorage still has no
cross-process atomic compare-and-delete; a noncooperating writer inside one storage call remains a
residual TOCTOU limit. Confirmation, storage and loopback tests are mocks, not real hosted
cross-tab/device qualification or a real Electron/OS protocol-registration test. Android `nexus://`
remains an unverified custom scheme, and the protected APK was not rebuilt or installed by this
slice. Fail-closed behavior can require a legitimate retry. The separate hosted bundle is covered
in the next section; Supabase redirect allow-list tolerance for appended `?nx_state=` and real
hosted email/provider callback shapes remain external qualification blockers. No fleet-wide
flawless claim is made by this slice.

## Hosted site OAuth, recovery and community-language qualification (2026-12-28)

- The separate `scripts/site-build.mjs` bundle now has its own `nexusSiteOAuthState` flow: 32-byte
  cryptographic `nx_state`, ten-minute TTL and synchronous read+remove before any await. Ordinary
  marketing URL parameters are not treated as OAuth callbacks. Query+fragment security conflicts
  are rejected, unrelated parameters survive cleanup, and a failed history cleanup aborts before
  any server request or session write.
- Callback entry captures the hosted session/profile before-image and revalidates it after
  confirmation, cleanup and asynchronous server responses. Every hosted session write — provider
  callback, password grant and post-recovery setup — goes through the same guarded writer and
  requires exact-Bearer `GET /auth/v1/user` with JWT `sub === user.id`. Unsigned JWT data is only a
  cross-check; server identity supplies `userId`, email and metadata. Journal rollback is
  best-effort and preserves newer values when their image no longer matches.
- Stateless signup/magiclink/email/email_change/invite/recovery callbacks require explicit
  confirmation, including relabeled provider tokens. Invite/recovery writes no session before the
  required password setup. Recovery validates with GET before the password PUT and again before
  the session write. A confirmed password update followed by session-validation failure is reported
  honestly as “password updated, session not opened”; an unconfirmed PUT result is also distinct.
  Both recovery-email senders now check `res.ok` instead of claiming success on HTTP errors.
- Stateless error URLs no longer burn a pending provider state, and raw `error` /
  `error_description` text is never reflected into the genuine NEXUS dialog. State-bearing error
  callbacks still validate and synchronously consume state. Twelve new UI keys were added to all
  66 community dictionaries; `node scripts/check-site-ui.mjs --all` passed **66/66**. Native-speaker
  review of the new translations remains a human qualification item.
- Regressions were proven red before fixes for missing/replayed/expired state, unsigned identity,
  query conflicts, response-first account images, invite/recovery ordering, ordinary-URL false
  positives, cleanup failure, recovery-email HTTP errors and attacker-controlled error text.
  Independent hosted review turn 9 reported **CLEAN at HIGH/MEDIUM** and identified the error-URL
  LOW issue; after that fix, turn 10 reported **CLEAN** with non-vacuous regressions and no adjacent
  regression. The previously documented localStorage compare-and-set/journal race remains a LOW
  platform residual, not a claim of atomic cross-process storage.
- Final evidence: hosted OAuth **22/22**; focused nine-file site gate **81/81**; auth **206/206**,
  Desktop OAuth **8/8** and isolated QA **39/39** (**253/253** together); full isolated suite
  **176 files / 3,167 tests in 30.10 s**, exit 0; mobile Chromium E2E **13/13**. `pnpm typecheck`,
  `pnpm format:check` and `git diff --check` passed. Changed-file encoding/link audits passed after
  LF normalization.
- Final guarded verification exited 0: build **923/923 files / differenceCount 0**; root `public/`
  **61/61 / differenceCount 0** after both build and smoke; all eight protected hashes `True`;
  smoke **0 informational notes**. SHELL remained **144 files / 3,115,056 bytes / 30,672 bytes
  headroom / 0 missing**, stamp `nexus-shell-10ee1ddfd109`.

Limits: these are generated-artifact VM tests and mocked REST/storage/browser checks, not real
hosted Supabase, cross-tab browser scheduling or device qualification. Hosted flows remain
implicit-only; an externally initiated PKCE `?code=` flow is not implemented. Supabase redirect
allow-list tolerance for appended `?nx_state=`, real email/provider callback shapes and native
translation review remain external blockers. localStorage has no atomic cross-process
compare-and-delete, rollback writes can fail, and fail-closed behavior can require a legitimate
retry. No fleet-wide flawless claim is made by this slice.

## Backup credential and ambiguous LAN write qualification (2026-12-28)

- Backup import and export now normalize camelCase credential keys and cover the actual connector
  inventory, including ONVIF/Tapo/MQTT/Hue/Tuya fields, `haToken`, local/API tokens and secret
  wrappers. Public device metadata such as `tuyaId`, `tuyaVersion`, `tuyaMap`, `productKey`,
  `userId`, `userMetadata`, `snapshotUri` and `brightnessMax` is preserved. URL-like device fields
  also remove userinfo, sensitive query parameters and fragments while retaining safe parameters.
  An unparseable URL value is omitted fail-closed instead of being copied verbatim; this intentionally
  drops legacy junk under URL-like keys as well, while valid URLs and array entries survive.
- LAN writes no longer repeat a non-idempotent command after an ambiguous outcome. Only a proven
  pre-send failure can use remote fallback; timeout, abort, reset/closed and unproven transport
  errors return `WRITE_UNCERTAIN` with the original cause. An ambiguous remote result is not hidden
  under the local error, and remote HTTP/definite errors are surfaced honestly. `remoteWriteSafe`
  cannot override a known ambiguous result. Salt-okunur read fallback and definite pre-send write
  fallback remain intact.
- The credential-key, credential-URL, malformed-URL and local/remote write-timeout regressions were
  proven red before their fixes. Independent backup and write reviews subsequently reported no
  HIGH/MEDIUM findings and verified each reported LOW as closed. An external adapter that falsely
  attaches `remoteWriteSafe` to a contradictory error remains an explicit trust boundary; no in-repo
  adapter sets that flag.
- Final local evidence: six affected test files **270/270**; full isolated suite **176 files / 3,178
  tests in 37.57 s**, exit 0; mobile Chromium E2E **13/13**. `pnpm typecheck`, `pnpm format:check`
  and `git diff --check` passed. Guarded verification exited 0: build **923/923 files /
  differenceCount 0**; root `public/` **61/61 / differenceCount 0** after build and smoke; all eight
  protected hashes `True`; smoke **0 informational notes**. SHELL: **144 files / 3,117,270 bytes /
  28,458 bytes headroom / 0 missing**, stamp `nexus-shell-4ff5dd17c002`.

Limits: these are mocked storage/HTTP/browser regressions, not real-camera, LAN-device or VPN
qualification. Secret detection covers the actual connector credential shapes and URL credentials;
arbitrary user-authored free text is not inferred to be a secret. Real hardware and external hosted
qualification remain open, and no fleet-wide flawless claim is made by this slice.

## Quiet-hours keys and ambiguous state-key injection qualification (2026-12-28)

- The DND schedule summary now reads the live `nexusInstantNotif:quietEnabled` / `quietStart` /
  `quietEnd` family used by Instant Notifications and `notify.js`. The dead `nexusNotif_*` reader is
  gone, and an explicit `nexusDndSchedule` still takes precedence over shared quiet hours.
- A shared `ambiguousStateKey` guard now rejects non-string, empty and underscore-containing key names
  at the three injection boundaries: backup import, realtime `applyRemoteState` and the `syncState`
  remote-row filter. Rejected remote rows never enter the local image, metadata or remote DELETE plan;
  import counts only accepted writes. Underscore-free colon keys continue through sync, realtime,
  export/import, account cleanup and owner migration.
- Existing owner-ambiguity defenses were not weakened. A legacy local underscore record still makes
  strict sync fail closed, is omitted from export and is preserved by ambiguous-owner cleanup. The
  quiet-key owner-collision regression proves that cleanup cannot claim the longer-owner record.
- The new DND/import/remote/realtime regressions were proven red together (**5 failed / 220 passed**)
  before the fix. Independent review reported **CLEAN at HIGH/MEDIUM** for the changed slice. After
  LF normalization and mirror/native sync, six affected files passed **429/429**; the full isolated
  suite passed **177 files / 3,186 tests in 31.03 s**, and mobile Chromium E2E passed **13/13**.
  `pnpm typecheck`, `pnpm format:check` and `git diff --check` passed.
- Guarded verification exited 0: build **923/923 files / differenceCount 0**; root `public/`
  **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`; smoke
  **0 informational notes**. SHELL: **144 files / 3,117,290 bytes / 28,438 bytes headroom /
  0 missing**, stamp `nexus-shell-191a946ad084`.

Limits: this slice does not claim general underscore ownership. The pre-existing reverse `<owner>_<key>`
name-parse case — a longer owner accepting an underscore-free remainder of the same physical key — still
requires userId-bound ownership proof or a schema migration; a name-only allowlist is not safe. Review
also recorded pre-existing realtime `row.user_id` session-binding and DELETE `old_record` handling as
separate local follow-up work, not as fixed by this slice. Real Supabase Realtime/RLS behavior and
real-device qualification remain external, and no fleet-wide flawless claim is made here.

## Realtime identity, socket lifecycle and operation metadata qualification (2026-12-29)

- Realtime state/device rows now require the current owner, latest `readSession().userId`,
  row `user_id`, socket creation uid and current realtime uid to agree. Every socket handler
  is pinned to its exact `{ socket, generation, userId }` source before parsing or mutation.
  DELETE uses `old_record` only to remove the proven key/metadata; it never re-applies the old
  value. Device uid proof remains at the websocket boundary and `_internal.applyRemoteDevice`
  stays pure.
- `startRealtime` preserves an existing socket only for the same uid. A different uid stops
  the old socket, advances generation, cancels stale reconnect work and creates one replacement.
  Natural-close stale message/close/heartbeat handlers cannot borrow the replacement's proof or
  timers. Reconnect callbacks additionally require their exact timer identity, current generation
  and no replacement socket. Regressions cover A→B without signOut, natural-cross-user and
  same-uid stale replay, explicit stop with a captured timer, and stale T1 versus newer T2 in
  same-user and cross-user replacement.
- Non-DELETE state/device frames require explicit INSERT or UPDATE. Missing/unknown operations
  are ignored; legacy record-only relays fall back to the existing 45-second polling path.
  `event_type` is authoritative; an own `type` field must normalize exactly equal to it, so
  type-only and conflicting metadata cannot write or delete. Matching-alias controls remain
  valid; no unevidenced `eventType`/`new`/`old` payload aliases were invented.
- Three red waves proved the original row/DELETE defects, socket lifecycle/operation-less
  defects, and captured-timer/alias defects before their fixes. Independent review turns 1 and
  2 were NOT CLEAN; after the follow-up fixes turn 3 reported **HIGH/MEDIUM/LOW CLEAN** and
  explicitly closed all five earlier findings. Focused realtime passed **28/28** and the complete
  cloud-sync file passed **228/228**. The full isolated suite passed **177 files / 3,200 tests in
  299.36 s**, exit 0, and mobile Chromium E2E passed **13/13**. `pnpm typecheck`,
  `pnpm format:check` and `git --no-pager diff --check` passed.
- Guarded verification exited 0: build **923/923 files / differenceCount 0**; root `public/`
  **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`; smoke
  **0 informational notes**. SHELL: **144 files / 3,117,290 bytes / 28,438 bytes headroom /
  0 missing**, stamp `nexus-shell-191a946ad084`.

Limits: these are mocked WebSocket/storage/HTTP/browser regressions, not real hosted Supabase
Realtime payload-version, RLS or cross-device qualification. Legacy record-only or type-only
relays lose immediate application and rely on polling; this compatibility cost is intentional
fail-closed behavior. The separate reverse `<owner>_<key>` name-parse ownership residual still
requires userId-bound proof or schema migration. localStorage cross-process atomic
compare-and-delete remains a platform residual. No fleet-wide flawless claim is made by this slice.

## Strict-V1 reverse-parse ownership quarantine (2026-12-29)

- A physical V1 key such as `a@b.co_nexusnotif_quietEnabled` can be parsed both as owner
  `a@b.co` plus `nexusNotif_quietEnabled` and as owner `a@b.co_nexusnotif` plus
  `quietEnabled`. The new `ownerKeyParseCount` / `ambiguousPhysicalStateKey` guards reject
  every multi-parse generic-state key instead of choosing an owner by name. The guards cover
  strict snapshot/export, backup import, account cleanup, owner spelling/migration, sync remote
  rows and local image writes/removals, and realtime apply/remove. Session, device and push
  records excluded from generic state retain their existing handling.
- Strict direct snapshots return `null` and non-strict export skips an ambiguous key. The six
  `syncState` snapshot/image reads use the explicit `"sync"` mode: a reverse-parse violation
  rejects with `code: "state_quarantined"`, preserves the local value, and produces no MFA
  pending state, assured-token change, remote POST or remote DELETE. This closed the review's
  M1 legitimate-underscore-owner login-lockout regression without reporting dishonest success.
  The older logical-underscore attack path still returns `null`, calls `authBarrier(true)` and
  throws `mfa_required`; its behavior was not weakened. Storage failures still follow that old
  null/barrier path rather than being mislabeled as quarantine.
- Four regressions were proven red before the guards: local strict/export/import/cleanup claim,
  remote-row application, realtime UPDATE/DELETE mutation, and the M1 availability regression.
  The first M1 fix attempt also remained red because the broad snapshot catch converted the new
  error to `null`; a code-specific rethrow fixed that proven defect. Focused reverse-owner tests
  then passed **4/4**, and the complete cloud-sync file passed **232/232** after `sync-www` and
  `sync:native`; native prune removed exactly **923** generated marketing files per shell.
- Independent review turn 2 found HIGH CLEAN but MEDIUM M1, so the slice was not delivered.
  After the fix, independent turn 3 reported **overall CLEAN**, with no HIGH/MEDIUM finding,
  M1 explicitly closed, all six sync image calls checked, mid-sync rejection honest, and the old
  logical-underscore barrier preserved. The full isolated suite passed **177 files / 3,204 tests
  in 119.16 s**, exit 0; mobile Chromium E2E passed **13/13**. `node --check`,
  `pnpm typecheck`, `pnpm format:check`, explicit changed-file encoding/link audit and
  `git --no-pager diff --check` passed.
- Guarded verification exited 0: build **923/923 files / differenceCount 0**; root `public/`
  **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`; smoke
  **0 informational notes**. SHELL: **144 files / 3,117,290 bytes / 28,438 bytes headroom /
  0 missing**, stamp `nexus-shell-191a946ad084`.

Limits: this is a security-first strict-V1 quarantine, not completion of the owner-schema
migration. Legitimate legacy keys with multiple possible owner parses intentionally remain
unavailable to generic sync until a UID-bound V2 schema and evidence-gated legacy claim are
implemented; persistent quarantine can retry silently on the existing auto-sync schedule.
Remote `user_id`, socket uid, backup possession or first-read/login order is not treated as
independent ownership proof. These are mocked storage/HTTP/WebSocket regressions, not hosted
Supabase/RLS or real cross-device qualification. localStorage cross-process atomic
compare-and-delete remains a platform residual. No fleet-wide flawless claim is made here.

## Pure V2 ownership-schema helpers — live cutover and claim disabled (2026-12-29)

- This slice adds only unwired helpers exposed through `cloud-sync.js` `_internal`; it does not
  enable V2 in auth wrappers, workers, shims, sync, realtime, backup or account cleanup. The
  committed strict-V1 quarantine and `state_quarantined` behavior remain unchanged. Independent
  turn-4 review mapped every V2 identifier to the inserted block or `_internal` and found zero
  live callers and zero modification to pre-existing guard logic.
- The local codec uses `nexusStateV2:<lowercase-hex(UTF8(uid))>:<lowercase-hex(UTF8(logicalKey))>`.
  Encoding rejects lone UTF-16 surrogates instead of allowing `TextEncoder` to collapse different
  invalid strings to U+FFFD; valid astral pairs round-trip exactly. Parsing requires canonical
  lowercase even-length hex, fatal UTF-8 decoding and re-encode equality, exactly two segments,
  nonempty uid/key and the existing 120 UTF-16-unit logical-key limit. No Unicode normalization
  is performed, so distinct valid strings remain distinct. `stateV1KeyCandidates` uses the same
  interior-underscore bounds as `ownerKeyParseCount`; review brute-forced 1,099 strings with no
  count mismatch.
- Copy/readback/tombstone helpers re-derive and validate the complete operation. Source, target
  and journal evidence must be exact **key + value images**, not values borrowed from another
  key. Readback proof is bound to the same operation; response-first source changes, wrong-key
  images, target/readback/journal mismatches and cross-operation proof replay fail closed. These
  functions perform no storage or network writes. Their journal representation is test-only and
  is not a finalized production storage format.
- `evaluateStateV2ClaimEvidence` is a pure structural predicate, not an attestation verifier or
  live claim. It requires fresh reauthentication, an unchanged exact before-image and a
  pre-existing independently validated attestation binding uid, physical key, logical key and
  value. Remote rows, metadata and aliases alone return `evidence_required`; two validated
  candidate owners return `claim_conflict` even when values are identical. The caller-supplied
  validation flags still need a real independent issuer/verifier before any future wiring.
- Three red waves proved the tests non-vacuous: all seven helpers initially absent (**7 failed**);
  a lone-surrogate assertion returned `nexusStateV2:efbfbd:6b` instead of null; and the exact
  key-bound image API failed **2** tests before its verifier fix. Final focused tests passed
  **7/7**, complete cloud-sync passed **239/239**, the full isolated suite passed **177 files /
  3,211 tests in 25.96 s**, exit 0, and mobile Chromium E2E passed **13/13**. `node --check`,
  `pnpm typecheck`, `pnpm format:check`, diff and explicit encoding/link audits passed.
  Independent turn-4 review reported **overall CLEAN**, with no HIGH/MEDIUM finding.
- Guarded verification exited 0: build **923/923 files / differenceCount 0**; root `public/`
  **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`; smoke
  **0 informational notes**. SHELL: **144 files / 3,117,290 bytes / 28,438 bytes headroom /
  0 missing**, stamp `nexus-shell-191a946ad084`.

Limits: this is not V2 cutover or legacy-claim completion. Proof structs are deterministic and
forgeable, so future wiring must independently require the real images and must never treat a
proof struct alone as authorization. Source-key candidacy, uid/total-key limits and production
journal data minimization remain future wiring work. Exact logical remote keys require an
explicit versioned namespace; the current unversioned `(user_id, key)` table cannot distinguish
V1 and V2 rows. Enabled migration requires one atomic all-writer release, old-client/minimum-
version handling, a remote V2 migration/RLS/realtime contract and independent ownership
attestation. Current artifacts do not contain sufficient legacy-claim proof, so claim remains
disabled. No fleet-wide flawless claim is made here.

## V2 boundary hardening and post-commit projection probe — live cutover/claim disabled (2026-12-29)

- This follow-up also changes only unwired helpers exposed through `cloud-sync.js` `_internal`.
  Independent turn-5 review found zero live callers and no change to the committed strict-V1
  quarantine, recovery journal fields or claim predicate. It does not enable V2 in auth wrappers,
  workers, shims, sync, realtime, backup, import or account cleanup.
- The current unwired V2 logical-key limit is **120 Unicode code points**, matching PostgreSQL
  `char_length`, rather than the earlier helper's 120 UTF-16 units. Valid astral pairs count as one;
  120 are accepted and 121 rejected, while lone surrogates remain invalid. V2 copy values have a
  **600,000-code-point** boundary before journal serialization; exactly 600,000 is accepted and
  600,001 returns `value_too_large`. V1 snapshot/sync checks intentionally retain their existing
  UTF-16 semantics. Any future dual-read or cutover must reconcile that V1/V2 difference explicitly.
- An optional strict limit profile can tighten, but never loosen, the repository-backed key/value
  maxima. Caller-supplied UID, source-key, physical-key and journal-key caps remain optional; no
  universal UID cap or attestation-count/evidence-byte default was invented. Invalid, unknown,
  negative, fractional and non-finite profile values fail closed. UTF-8/hex length derivation and
  early caps reject oversized input before `TextEncoder`, `TextDecoder`, `Uint8Array` or
  `JSON.stringify` allocation as applicable. Plan, parse and verify operations propagate the same
  profile so a tighter verification cannot be bypassed by recomputation under looser limits.
- New `projectStateV2CommittedReceipt(input, digest)` is a **proposed, unwired post-commit probe**.
  It validates the input images and re-runs the existing tombstone verifier over the exact
  operation, copy proof and source/target/journal images; a standalone `tombstoned` object is not
  accepted as proof. Only after that verification does it hash the fixed-order canonical tuple with
  the caller-supplied digest. The digest must return exactly 64 lowercase hex characters. The receipt
  contains only `format: "nexusStateV2ProjectionProbe.v1"` and `operationHash`: no raw uid, owner,
  logical/physical key, value, journal payload, image or copy proof. It is not deletion
  authorization, a portable production journal format, confidentiality or ownership proof, and it
  cannot be replayed as a copy proof.
- Exact before-images deliberately remain in the recovery journal until copy/readback/tombstone
  verification; this slice does not replace them with a hash-only crash-recovery format. The
  projector's unkeyed hash provides integrity binding only. Low-entropy values remain
  dictionary-recognizable, and production wiring would need a reviewed SHA-256 implementation and
  a separate recovery/confidentiality policy.
- Three new red waves proved **2** boundary, **3** early-allocation and **5** projector failures
  before their fixes. Final focused tests passed **20/20**, complete mirrored cloud-sync passed
  **252/252**, the full isolated suite passed **177 files / 3,242 tests in 167.39 s**, exit 0, and
  mobile Chromium E2E passed **13/13**. `node --check`, `pnpm typecheck`, `pnpm format:check`, diff,
  explicit three-file encoding/link audits and five-way mirror SHA-256 equality passed. Independent
  turn-5 review reported **overall CLEAN**, with no HIGH/MEDIUM finding; test artifacts were reported
  evidence because the reviewer's execution tools were denied.
- Review LOW residuals at this slice were recorded rather than hidden: the new projector uses
  `async`/`await`, so `cloud-sync.js` now requires ES2017 parsing (old ES6-only engines are not
  claimed); **the projector's repository-default-limit residual is superseded by A1 below**;
  default UID/physical-key caps and attestation-count limits remain unwired product decisions; and
  V1/V2 length-semantics divergence must be resolved before dual-read.
- Guarded build and final verification exited 0: build **923/923 files / differenceCount 0**; root
  `public/` **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`;
  smoke **0 informational notes**. SHELL remains **144 files / 3,132,194 bytes / 13,534 bytes
  headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on src/www and all native mirrors.
  Evidence logs are `C:\Users\MSI\AppData\Local\Temp\nexus-owner-v2-boundary-projector-guarded-build.log`
  and `C:\Users\MSI\AppData\Local\Temp\nexus-owner-v2-boundary-projector-final-verify.log`.

Limits: this is boundary hardening and a post-commit probe, not V2 cutover, legacy-claim completion,
production journal minimization or an attestation issuer/verifier. Enabled migration still requires
one atomic all-writer release, old-client/minimum-version handling, an explicit remote V2
namespace/RLS/realtime contract, production recovery and resource-limit policies, and independent
ownership attestation. Current artifacts do not contain sufficient legacy-claim proof, so claim
remains disabled. No fleet-wide flawless claim is made here.

## Unwired V2 client compatibility gate — enforcement policy undecided (2026-12-29)

- New `evaluateStateV2ClientGate(input)` is a pure helper exposed only through `cloud-sync.js`
  `_internal`. Independent turns 6–7 found zero live callers and no strict-V1, writer, remote,
  projector or claim-path change. It performs no storage, network, time, randomness or mutation.
- The evaluator is default-deny. It accepts only canonical numeric `x.y.z` versions with safe-integer
  components and compares major/minor/patch numerically. Malformed policy returns `invalid_policy`,
  malformed client version returns `invalid_client_version`, an older client returns
  `version_too_old`, and missing/false/non-boolean required capabilities return
  `capability_required` with a deterministic missing list. Policy validation precedes client
  validation; the both-malformed precedence regression is explicit.
- Required capabilities are caller-supplied. Tests use `es2017`, `code-point-length` and
  `limit-propagation`, and also prove a custom capability; these are fixtures, not an enacted fleet
  policy. **No minimum version is chosen and current version 1.0.76 is not hardcoded.** The actual
  minimum, old-client behavior and rollout/enforcement policy still require an explicit user
  decision. `eligible_only` means only “compatible with the supplied policy”; it does not enable V2
  and is not a security boundary against a malicious client that spoofs its own capability map.
- The gate resides inside `cloud-sync.js`, which now contains the projector's `async`/`await`.
  Therefore it cannot run on an ES6-only engine that fails to parse that file. Graceful denial on
  such an engine would require a separate ES5-compatible bootstrap; no such protection is claimed.
- The helper initially failed **5/5** new tests because it was absent, then passed **5/5**. Complete
  mirrored cloud-sync passed **257/257**, the full isolated suite passed **177 files / 3,247 tests in
  261.51 s**, exit 0, and mobile Chromium E2E passed **13/13**. Typecheck, format, node syntax, diff,
  encoding/link and mirror-equality checks passed. Independent turn-6 review reported **overall
  CLEAN**; turn 7 confirmed its only actionable LOW (both-malformed precedence coverage) closed and
  the verdict remained **CLEAN**. Reviewer execution was denied, so artifacts are reported evidence.
- Guarded build and final verification exited 0: build **923/923 files / differenceCount 0**; root
  `public/` **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`;
  smoke **0 informational notes**. SHELL remains **144 files / 3,132,194 bytes / 13,534 bytes
  headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on src/www and all native mirrors.
  Evidence logs are `C:\Users\MSI\AppData\Local\Temp\nexus-owner-v2-client-gate-guarded-build.log`
  and `C:\Users\MSI\AppData\Local\Temp\nexus-owner-v2-client-gate-final-verify.log`.

Limits: this is a pure compatibility evaluator, not live old-client enforcement, V2 cutover, remote
namespace migration, independent attestation or legacy claim. Atomic all-writer cutover and those
policy/trust-root decisions remain open. No fleet-wide flawless claim is made here.

## Additive V2 remote namespace preparation — no deployment or live cutover (2026-12-29)

- User policy choices are explicit: prepare a separate `nexus_user_state_v2` table, keep legacy
  claim disabled, and keep the client gate unwired. This repo-local slice adds
  `supabase/migrations/20261229_nexus_user_state_v2_namespace.sql` and delete-account coverage
  only. It does not apply SQL, deploy a function, enable a live V2 reader/writer/subscriber, or
  change V1 rows/policies/grants. Independent turns 8–9 reported **overall CLEAN**; execution and
  SQL tools were denied, so artifacts are reported evidence.
- The additive migration defines exact logical `key`, `(user_id, key)` primary key, 1–120-character
  key and 600000-character value limits, `auth.users(id) on delete cascade`, four distinct own-row
  RLS policies, an updated-at index, idempotent `supabase_realtime` membership and
  `replica identity full`. It performs no V1 copy/update/delete/policy/grant/drop and has no
  destructive routine down migration.
- Stage-1 privileges are intentionally closed: privileges are revoked from `public`, `anon`,
  `authenticated` and `service_role`; then authenticated receives SELECT only and service_role
  receives DELETE only. Authenticated V2 INSERT/UPDATE/DELETE remains disabled despite the future
  own-row policies. Actual V1 read-only enforcement and authenticated V2 DML grants are deferred
  to a separately approved atomic cutover; no minimum client version was chosen.
- `delete-account` now attempts V2 first, then V1 state/devices, entitlements and finally auth user.
  A simulated V2 error returns `user_data_delete_failed` before every later deletion and never
  reports success. V1/device/entitlement/auth failure behavior remains covered. Deployment comments
  require SQL first and hosted staging verification, function second; rollback redeploys the
  previous function first and retains V2 table/rows. FK cascade is a safety net for older function
  versions, not a locally proven hosted guarantee.
- Red evidence was **12 passed / 9 failed**; final focused tests passed **21/21**. Typecheck,
  explicit Prettier, encoding/link and live src/app+www zero-reference checks passed. The first
  background suite wrapper returned exit 1 after PowerShell treated expected stderr as
  `NativeCommandError`, although its log showed all tests passing; the decisive direct rerun exited
  **0** with **178 files / 3,256 tests in 91.20 s**. Mobile Chromium E2E passed **13/13**.
- Turn 8 found no HIGH/MEDIUM issue. Turn 9 closed its two actionable LOW items: the deployment
  comment now uses plain `supabase functions deploy delete-account`, and the live-reference test
  scans both src/app and www with nonempty-root assertions. The realtime test remains static string
  containment, not hosted branch or payload proof.
- Guarded build and final verification exited 0: build **923/923 files / differenceCount 0**; root
  `public/` **61/61 / differenceCount 0** after build and smoke; all eight protected hashes `True`;
  smoke **0 informational notes**. SHELL remains **144 files / 3,132,194 bytes / 13,534 bytes
  headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on src/www and all native mirrors.
  Evidence logs are `C:\Users\MSI\AppData\Local\Temp\nexus-user-state-v2-stage1-guarded-build.log`
  and `C:\Users\MSI\AppData\Local\Temp\nexus-user-state-v2-stage1-final-verify.log`.

Limits: no hosted qualification is claimed. Before any separately approved deployment, staging must
verify migration shape/RLS/grants/publication/replica identity; authenticated own-row SELECT and
denied INSERT/UPDATE/DELETE; anonymous denial; service_role DELETE actually removing rows rather
than a silent zero-row result; end-to-end delete-account; V2-failure stop; auth-delete FK cascade;
realtime DELETE `old_record` containing `user_id`+`key`; V1 retention; and previous-function-first
rollback. Legacy claim and client enforcement remain disabled. Atomic all-writer cutover and
attestation trust-root decisions remain open. No fleet-wide flawless claim is made here.

## ONVIF JPEG GET HTTP Digest qualification (2026-12-29)

- JPEG snapshot GET now supports one challenge-driven HTTP Digest retry in addition to the
  existing Basic behavior. An initial 401 with one valid Digest challenge and a username causes
  exactly one retry to the identical validated `safeUrl`, with method GET, a fresh
  cryptographic 16-byte cnonce and `nc=00000001`. The second response goes directly to the
  normal JPEG/status validator; a second 401 or redirect never causes another retry. SOAP
  WS-Security and discovery are unchanged. SOAP Digest, RTSP, nonce caching/preemptive Digest,
  `auth-int`, `-sess` and SHA-512-256 remain outside this slice.
- `onvifMd5` is a pure-JS RFC 1321 implementation; SHA-256 uses the existing WebCrypto helper.
  Tests cover the mandatory RFC MD5 vectors, deterministic random byte strings and padding
  boundaries against Node `createHash("md5")`, plus independent MD5/SHA-256 HA1/HA2/response
  calculations. A separate temp script also passed 268 MD5/default-algorithm/quoted-escape
  checks. Challenge parsing covers Basic+Digest lists, quoted commas/escapes, spaced `name =
value`, duplicate parameters, multiple Digest challenges, raw control characters, empty or
  non-ASCII algorithms, realm/nonce/qop/opaque and charset/userhash validation.
- For unambiguous HTTP/HTTPS URLs, the Digest URI is the exact `url.href` substring after
  `url.origin`, not a reconstruction from `pathname + search`; ordinary path+query is preserved.
  A bare trailing `?` is rejected with `unsafe-url` after `onvifSameCamera` validation and before
  credentials or any transport call, with the same defense-in-depth check in
  `onvifDigestAuthorization`. This is required because measured Node 22 fetch sends
  `/snapshot.jpg?` on the wire as `/snapshot.jpg`, while Node 24 preserves `/snapshot.jpg?`; both
  retain the delimiter in `URL.href`, so an href-derived Digest URI cannot match both wire
  implementations. Red/green loopback regressions proved zero wire requests in both runtimes.
- **Compatibility limit:** this JPEG Digest slice intentionally supports only ASCII credentials,
  challenge values and emitted header text. Non-ASCII username, password, realm, nonce, URI or
  opaque is rejected with `digest-unsupported` before the Digest retry for default, ISO-8859-1
  and explicit UTF-8 challenges. This fail-closed subset avoids silently guessing Latin-1 versus
  UTF-8 or emitting transport-dependent Unicode header bytes; it is not a claim of full Unicode
  support. ASCII with explicit UTF-8 remains covered.
- Redirect handling is deliberately split. The initial Basic request keeps its pre-existing
  redirect behavior, proven by a real loopback 302 followed by a valid JPEG. Only the Digest
  retry receives `redirect: "manual"` / `disableRedirects: true` (and fetch `redirect:
"manual"`), so its 302 cannot create a third wire request. Electron’s existing `node:http`
  bridge does not follow redirects and required no change. Initial Basic redirect following is a
  preserved compatibility behavior, not a new security boundary.
- Independent review turns 2–4 were **NOT CLEAN** and identified parser fail-open cases,
  charset/header wire ambiguity, redirect behavior and the bare-query mismatch; delivery was
  withheld while each received a red regression and fix. Turn 5 reported **overall CLEAN**, but it
  predated the Node 22 CI result and is not final evidence for the current rejection fix. Commit
  `a03481c3` subsequently failed CI run **52519699494** on Node 22 in
  `ONVIF JPEG HTTP Digest > preserves a bare trailing query delimiter in Digest URI and wire path`
  with `ONVIF görüntü HTTP 401` (**1 failed / 3,228 passed**). The narrow rejection fix then passed
  red/green loopback regressions in Node 24 and Node 22, all ONVIF tests **29/29 in both runtimes**,
  and the full isolated suite **177 files / 3,229 tests**, exit 0, in **58.52 s** on Node 24 and
  **122.38 s** on Node 22. Narrow turn-6 independent review of this exact fix reported **overall
  CLEAN**, with no HIGH or MEDIUM findings; it confirmed rejection before credentials/transport,
  ordinary path+query preservation, one-retry and redirect behavior, the ASCII-only subset and
  matching mirrors. Its LOW residuals are that no direct isolated helper test instruments
  credential-store reads and that the reviewer could not independently rerun the base-vs-worktree
  diff because shell/git approval was denied; the verdict covers the targeted current code and
  supplied artifacts. Post-fix mobile Chromium E2E passed **13/13**, exit 0
  (`C:\Users\MSI\AppData\Local\Temp\nexus-onvif-mobile-e2e-final.log`).
- Post-fix guarded build and final verification exited 0: build **923/923 files /
  differenceCount 0**; root `public/` **61/61 / differenceCount 0** after build and smoke; all
  eight protected hashes `True`; smoke **0 informational notes**. SHELL: **144 files /
  3,132,194 bytes / 13,534 bytes headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on
  src/www and all native mirrors. Evidence logs are
  `C:\Users\MSI\AppData\Local\Temp\nexus-onvif-guarded-build-final.log` and
  `C:\Users\MSI\AppData\Local\Temp\nexus-onvif-revoke-final-verify.log`.

Limits: these are mocked transports plus real loopback HTTP, not physical-camera certification.
Real-camera Digest interoperability, native/custom-transport wire behavior and delayed-body
timeout behavior remain external qualification items; equivalent bare-query wire tests for those
transports are not claimed. Non-ASCII Digest credentials are intentionally unavailable after the
initial Basic request. No fleet-wide flawless claim is made here.

## Owner-schema A0 atomic-cutover manifest — repo-local only (2026-12-29)

- At A0 delivery (base `8d95096bd2b13c9ab589229495bd935f4ebcb463`), A0 added
  `docs/OWNER-SCHEMA-CUTOVER.md` and `packages/web/src/owner-schema-cutover-plan.test.ts` and
  changed no `src/app`, `www`, live SQL, or delete-account function file. The A0 manifest pinned
  that base, 26 touch-point entries with eight required fields, 19 rollout/rollback steps, and
  SHA-256 baselines for both migrations, both delete-account files, `app-version.js`, and both
  cloud-sync mirrors. Missing entries/fields/steps, invalid statuses, hash mismatches, live V2
  enablement references, authenticated V2 DML grants, and V1 policy/grant changes fail closed.
  A1 later updated the current base and cloud-sync hashes as documented below; this is A0 history.
- The conformance tests exercise the real production helpers through a minimal cloud-sync loader:
  a V1-only old client still reads `user@example.com_nexusTheme`; ambiguous reverse parse throws
  `state_quarantined` without changing the stored value; identical values with two independently
  validated owner attestations return `claim_conflict`; and missing attestations return
  `evidence_required`. These checks do not enable V2 read/write/claim/subscription. Release and
  rollback mutation fixtures reject partial `ENABLE_*` enablement, flag before grant/verify or
  hosted/owner prerequisites, function before table, V1 read-only before drain, rollback client-off
  not first, revoke before drain, table drop before the previous function or before destructive
  approvals, retain/drop conflicts, and V1 restore before policy approval.
- Initial red evidence was **3 passed / 4 failed** while the manifest was absent. A Markdown-table
  whitespace parser bug then produced **5 passed / 2 failed**; whitespace-tolerant parsing fixed it
  to **7/7**. Independent turn 10 reported **overall CLEAN** with two LOW items (incomplete
  prerequisite-order enforcement and one inverted rollback phrase). Their regression run was red
  **5/2** before the fix and green **7/7** afterward. Turn 11 remained **CLEAN** and found one LOW:
  destructive approvals could follow `TABLE_DROP`. That regression was red **6 passed / 1 failed**
  before the fix and green **7/7** afterward. Turn 12 reported **overall CLEAN with no new
  findings**, independently recomputed all seven baseline hashes, and mechanically rechecked the
  validators. Reviewer execution tools were denied, so test/typecheck/format results are reported
  artifacts; validator and hash checks were independently reproduced.
- The direct isolated full suite exited **0** with **179 files / 3,263 tests in 84.25 s**
  (`C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-schema-a0-full-suite-direct.log`). Mobile
  Chromium E2E passed **13/13**, exit 0
  (`C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-schema-a0-mobile-e2e.log`). Focused A0
  tests passed **7/7**; typecheck, Prettier/format check, diff check, and explicit encoding/link
  audits passed.
- Pre-QA guarded build and final verification exited 0: build **923/923 files / differenceCount 0**;
  root `public/` **61/61 / differenceCount 0** after build and smoke; all eight protected hashes
  `True`; smoke **0 informational notes**. SHELL remains **144 files / 3,132,194 bytes / 13,534
  bytes headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on src/www and all native mirrors.
  Evidence logs are `C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-schema-a0-guarded-build-pre-qa.log`
  and `C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-schema-a0-final-verify-pre-qa.log`.

Limits: **A0 is repo-local design/test preparation only**. **B-DEFERRED** live router, every
writer/reader/subscription, realtime, backup/import/export/cleanup, authenticated V2 DML grants,
V1 read-only, delete-account deployment, and client-gate enforcement require a separate explicit
user approval and one atomic all-writer cutover. **C-REQUIRED** disposable hosted Supabase
qualification and owner decisions for old-client coexistence/drain, local-only accounts, recovery
retention, length reconciliation, and universal caps remain open. Legacy claim stays disabled and
the client gate stays unwired. Inventory coverage is not exhaustive proof: about 120 non-lang
`src/app` JS files plus auth/cloud-sync were covered, HTML script order only 10 representative
pages, language dictionaries only by structure spot-check, and inline/root/www copies were outside
the original scope. Unclassified direct access blocks cutover; a machine audit is required before
B. No hosted qualification, live cutover, or fleet-wide flawless claim is made here.

## Owner-schema A1 unwired projector limit propagation — live cutover/claim disabled (2026-12-29)

- Base is `b36d1daadb42894b1427bc2e4c392d49a80c3668`. The only production delta is
  `projectStateV2CommittedReceipt(input, digest, limits)`: the existing shallow input/image guard
  still returns `invalid_input` first, an explicit `stateV2ReadLimits` guard returns
  `invalid_limits` second, and the original profile is forwarded as the final argument to
  `verifyStateV2Tombstone`. Canonical tuple, receipt shape, `_internal` export, plan/parse/verify
  logic, claim/gate helpers, and every live router/writer/reader/realtime/backup/cleanup path are
  unchanged. Required www/native sync exited 0 and pruning removed exactly **923** generated
  marketing files for Android and **923** for iOS. All five cloud-sync mirrors (src, www, desktop,
  Android, iOS) have SHA-256
  `f680ed3477373f69d290524b26254984d6fff1bd6ff1fcbf414a00d34f87a083`. Native mirrors are
  gitignored and are not falsely claimed as CI-tracked baseline files; tracked src/www rows are
  mandatory and the local five-mirror hash/no-live-call audit covers the native copies.
- Two-argument, explicit-`undefined`, and explicit repository-default calls produce identical
  canonical input and receipts. An exact six-cap ASCII profile succeeds; tightening UID, logical
  key, value, source key, physical key, or journal key by one independently returns the expected
  `key_too_large`/`value_too_large` with zero digest calls. Null, array, unknown, negative,
  fractional, `NaN`, and infinite profiles fail closed. Precedence pins shallow `invalid_input`
  before `invalid_limits`, and `invalid_limits` before malformed-operation or digest errors.
  Handcrafted otherwise-consistent 121-code-point-key and 600001-code-point-value fixtures prove
  that attempts to loosen the repository maxima to 1000/700000 still fail. UID/physical overflow
  performs zero `TextEncoder` constructions; invalid-profile/journal overflow performs zero
  `JSON.stringify` calls; every rejection performs zero digest calls.
- Initial A1 red evidence was **0 passed / 3 failed / 257 pending** because the old projector
  ignored the third argument; focused green passed **3/3**. Mutation evidence then failed as
  intended: removing forwarding produced **1 passed / 2 failed**, removing the explicit guard
  produced **2 passed / 1 failed**, and removing both repository clamps produced **2 passed / 1
  failed** with both over-repository cases aggregated. The verified production hash was restored
  after every mutation. Final focused cloud-sync plus A0 conformance passed **267/267**
  (`C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-v2-a1-focused-tripwire-matrix-green.json`).
- The A0 manifest now records A0 history versus the narrow A1 committed delta
  (`670cdf4a…`), parent/base `b36d1daa…` with an explicit historical-parent pin policy,
  `A1-READY` only for `PROJECTOR-LIMITS`, and recomputed tracked hashes. Its mirror
  tripwire allows only the fully anchored projector definition and `_internal` exposure lines,
  with exact identifier occurrence counts and an eight-mutation matrix. Turn 13 reported **CLEAN**
  with one aliased-reference LOW; its red regression was **6/1**. Turn 14 found a same-line
  definition-suffix LOW; the expanded matrix was red **6/1** with exactly `mutation-0` and
  `mutation-1` missed. Turn 15 reported **overall CLEAN with no HIGH/MEDIUM/LOW finding**, independently
  recomputed all mirror/baseline hashes, and mechanically rechecked projector behavior and every
  mutation. Reviewer execution tools were denied, so vitest/typecheck/format results are reported
  artifacts; validator, hash, projector, and mutation checks were independently reproduced.
- The direct isolated full suite exited **0** with **179 files / 3,266 tests in 92.22 s**
  (`C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-v2-a1-full-suite-direct.log`). Mobile
  Chromium E2E passed **13/13**, exit 0
  (`C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-v2-a1-mobile-e2e.log`). Typecheck, format,
  node syntax, diff, explicit encoding/link audits, and five-way mirror equality passed.
- Pre-QA guarded build and final verification exited 0: build **923/923 files / differenceCount 0**;
  root `public/` **61/61 / differenceCount 0** after build and smoke; all eight protected hashes
  `True`; smoke **0 informational notes**. SHELL remains **144 files / 3,132,194 bytes / 13,534
  bytes headroom / 0 missing**, stamp `nexus-shell-0dabaa9e4fd4` on src/www and all native mirrors.
  Evidence logs are `C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-v2-a1-guarded-build-pre-qa.log`
  and `C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-owner-v2-a1-final-verify-pre-qa.log`.

Limits: the projector remains pure, optional-profile, and `_internal`-only with zero live callers.
The canonical receipt does **not** bind which profile was used; every future live plan/copy/
tombstone/projector call must receive the same required profile before cutover. No universal UID,
physical-key, attestation-count, or evidence-byte cap was invented. ES2017 parsing, V1 UTF-16 versus
V2 code-point semantics, exact recovery images, and hosted/owner recovery policy remain open. B
atomic all-writer cutover requires separate explicit user approval; C disposable hosted Supabase
qualification and owner policy decisions remain open. No hosted qualification, live cutover, or
fleet-wide flawless claim is made here.

## Final local qualification sweep and audit-semantics currency (2026-12-29)

- Additional isolated local checks passed: desktop payload; i18n coverage **1,421/1,421 (100%)**;
  live localization **132/132 screens with zero Turkish leftovers**; site smoke **0 notes**; site
  header **340 measurements / 0 findings**; simulated virtual lab **11/11**; and simulated LAN E2E
  **10/10**. The lab checks are software simulations, not real-device qualification.
- The managed full `audit:ui` run completed **1,072 measurements** but its summary preserved **18
  finding records** rooted in **7 `page.goto` 20-second timeouts**. A focused rerun of the four
  affected pages and relevant profiles completed **40/40 measurements with zero findings**. A
  key-by-key comparison proved all seven original cases were included and then returned **HTTP 200**
  with the expected page and no error (`MISSING=0`, `REMAINING_ERRORS=0`). Evidence is preserved in
  `C:\\Users\\MSI\\AppData\\Local\\Temp\\nexus-final-sweep-ui-full-report.json`,
  `nexus-final-sweep-ui-focused-report.json`, and the corresponding summary logs. This supports a
  full-sweep resource/concurrency-timeout classification, not a claim that the initial findings did
  not occur or that every page passed the full sweep. The concurrency residual remains documented.
- `scripts/ui-audit.mjs` and `scripts/ui-audit-summary.mjs` now state their advisory contract
  explicitly: **exit 0 does not mean zero findings**. The summary is a human-review artifact; only
  explicitly coded gates set a failing exit code. No workflow reference to `audit:ui` was found, so
  this local runner is not represented as a CI pass/fail gate. `audit:all` and exit 0 must not be
  used without reviewing `report.json` and `summary.txt`.
- Independent turn 16 found one documentation-currency LOW: A1 was still described as a current
  delta after its commit. The manifest now records A1 as committed delta `670cdf4a…` with parent
  `b36d1daa…` and an enforced `Base-Head-Policy: historical-parent`; doc-only commits do not require
  a perpetually stale HEAD re-pin, while new production deltas require base/hash review. The policy
  regression was red **6 passed / 1 failed** before the documentation fix and the focused suite was
  green **267/267** afterward. Turn 17 reported **CLEAN** for that fix and the timeout
  classification, with the advisory exit-semantics observation addressed above. Turn 18 subsequently
  reported **CLEAN with no HIGH/MEDIUM/LOW findings** for the complete five-file diff.

Limits: these are local and simulated checks only. B live cutover and C hosted staging remain
unapproved, and real hardware, hosted, macOS/iOS, accessibility, native-language, legal, and
community qualification remain open. No fleet-wide flawless claim is made here.

## Store, release-integrity and screenshot final candidate (2026-12-29 UTC)

This section records the local release-candidate evidence available before the
approved commit/deploy. It does not claim Microsoft certification, clean-machine
installation, physical-device/hosted qualification, or post-deploy results that
did not yet exist when this record was written.

- **Store package:** `msix-store.yml` run **52609398748** succeeded and produced
  artifact **18182341299**. The downloaded `NEXUS-Store.appx` is 199,210,830 bytes,
  SHA-256 `2F8C7A62483674152E99D3C28BC6EAF9E3400F364912463708426C6C4028EA20`,
  with manifest version **1.0.76.0** and the expected identity/publisher. Independent
  ASAR payload verification passed: 8 main-chain modules, 268 app files and 1,438
  ASAR entries. The stale local 1.0.56.0 APPX was not used. The user subsequently
  confirmed Partner Center submission. When publish-now approval was given, the
  public listing was still byte-identical to the earlier capture and recorded
  `lastUpdateDateUtc`/`packageLastUpdateDateUtc` **2026-12-24T20:55:40Z**; Microsoft
  certification, signing, rollout and public publication remain external.
- **Release integrity:** the v1.0.76 incident was reproduced as 9 of 10 unique
  binaries whose published manifest digest differed from the GitHub asset digest.
  Run/log comparison proved that a later manual rebuild uploaded new local checksum
  files with `--clobber` while electron-builder had skipped replacing the existing
  binaries. With explicit approval, only the four Windows/Linux/Linux-arm64/macOS
  TXT manifests were repaired; no binary was replaced. The post-repair API audit
  covered **23 assets, 6 manifests and 10 unique binaries** with **0 mismatches** and
  no uncovered binary. The new fail-closed digest gate has **7 focused tests**, and
  the final independent release-workflow review reported **CLEAN**. Before deploy,
  all **9/9 live download/checksum links returned HTTP 200**, `current.json` matched
  the repo at version 1.0.76, and the live Windows/Linux/macOS manifest entries matched
  the corrected copies; the Windows entry also matched the downloaded installer's
  actual SHA-256 `3368b3dfe8e2e7cd687fa539e5194e2bec18548482b03b63e5f09735ed37c5e3`.
- **Site and brand:** Windows now has Microsoft Store as the primary CTA and the
  direct EXE only as a secondary link; Linux/Android cards and schema were preserved.
  Dark-theme Apple/LIFX/Tux/Matter logo contrast ratios were **13.3533 / 11.4533 /
  8.4510 / 4.8936**, all above 3:1. Full site verification passed with two
  informational notes, smoke passed with **0 notes**, and the final header audit
  passed **340 measurements / 0 findings**.
- **Screenshots:** the site generator's CSP `addStyleTag` failure was fixed without
  relaxing CSP. All **32 TR/EN light/dark site captures** were regenerated; 12 files
  changed and none was missing. Store workflow run **52614035890** succeeded and
  regenerated **14 EN/TR images**; 8 changed and 6 were already identical. The README
  desktop image is hash-identical to the newly generated `en/01-home.png`. Shot URLs
  now carry a content-derived cache stamp: **544 slides / 1,632 URLs / 0 mismatches**.
  The pre-deploy live sweep fetched **33/33 shot URLs** with 0 errors; 21 were already
  identical and the 12 differences were exactly the regenerated files. Post-deploy
  live hash equality is not claimed in this pre-deploy record.
- **Final local gates:** Vitest **180 files / 3,273 tests**, mobile Chromium E2E
  **13/13**, actionlint 1.7.12 plus shellcheck 0.12.0 across all workflows with
  **0 findings**, guarded build **923/923 files / differenceCount 0**, root `public/`
  **61/61 / differenceCount 0** after build and smoke, all eight protected hashes
  unchanged, and shell budget **144 files / 3,132,194 bytes / 13,534 bytes headroom /
  0 missing** with matching `nexus-shell-0dabaa9e4fd4` stamps.
- **Earlier live baseline:** the canonical sitemap crawl returned **476/476 HTTP 200**
  with **0 issues**. Live/repo hashes matched for the then-deployed files, and both
  sitemaps contained the same 476 URLs after normalizing only `lastmod`. Browser
  smoke found no reproducible critical defect. Initial offscreen lazy-flag
  `ERR_ABORTED` records were retained and investigated: direct GET and an explicit
  in-page Image load succeeded with identical hashes, supporting transient lazy-load
  cancellation rather than a broken asset; this is not represented as zero abnormalities
  of every kind.
- **Public-origin leak audit:** at the audit, local HEAD, `origin/main` and
  `git ls-remote` all equaled `54946b25850a86431dfc344eaf8db9cc69f784f1`. A fresh
  public clone scanned **458 commits** with gitleaks **v8.18.4** and reported **no leaks
  found**. Metadata-only classification found the historical JWT was the public Supabase
  **anon** client key matching current public config, not `service_role`. GitHub's
  secret-scanning alert API was unavailable/not permitted, so alert status is not
  independently claimed.

Limits: clean-machine installation was not tested; Microsoft certification/publication
is external; B live cutover and C hosted staging remain unapproved; real hardware,
hosted services, macOS/iOS, accessibility, native-language, legal and community
qualification remain human steps. VexLab, Takip-i-Dura-m, Oyun and DiscorexBot were
not audited and no currency claim is made for them. Excluded PR/issue records were not
merged, reviewed, commented on or closed.

## Smart App empty-state and 1.0.77 release candidate (2026-12-30 local)

This is the local pre-deploy record for 1.0.77. It does not claim a Store submission,
Microsoft certification, clean-machine installation, or post-deploy/live results.

- The Smart App empty-state defect was a real grid-placement bug: the CTA is an `a`, not a
  `button`, and the title/subtitle were auto-placed into separate columns. `css/nexus-ui.css`
  now places the icon, two-line text and CTA explicitly, with a phone layout that moves the CTA
  below the text. `scripts/verify-layout.mjs` permanently checks text alignment, stacking,
  direction-aware CTA placement, text width and page overflow. Final `pnpm verify:layout`
  exited 0 with `PASS layout, search, reload, account and preview isolation`. Separate release-
  payload Chromium probes passed **4/4 LTR/desktop cases** and **24/24 RTL cases** across Arabic,
  Persian, Hebrew and Urdu, with **0 language mismatches**, **0 failures** and **180 px minimum
  phone text width**.
- The owner-schema guard initially caught the intentional `app-version.js` delta. Its reviewed
  1.0.77 baseline was updated without changing owner-schema/router/V2 behavior; the focused test
  passed **7/7**, then the final single-worker suite passed **180/180 files and 3,273/3,273 tests**
  with exit 0 in **391.18 s**.
- All **32** TR/EN light/dark site captures completed; exactly the four affected Smart images
  changed. The generated-output audit covered **477 build-changed files** (476 HTML plus
  `assets/site.js`), the separately versioned `downloads/current.json`, **68/68 Store-primary
  CTAs**, **544 slides / 1,632 shot URLs**, and found **0 unexpected lines / 0 mismatches**.
  The final guarded `-RequireIdentical` build passed **923/923 files / differenceCount 0**; root
  `public/` stayed **61/61 / differenceCount 0** after build and smoke. Site smoke passed with
  **0 notes**, and all eight protected hashes remained unchanged.
- Native payload mirrors passed byte comparison: **704/704 iOS**, **704/704 Android**, and
  **694/694 compared desktop files**, with zero missing/added/mismatched files. The four Cordova
  placeholders remain zero-byte and byte-identical. The offline shell passed **144 files /
  3,132,707 bytes / 13,021 bytes headroom / 0 missing**, with matching
  `nexus-shell-a16e0e09d4a4` stamps in source, www, iOS, Android and desktop.
- Version manifests are **1.0.77** (Android/iOS build **10077**), and `current.json` is unpinned
  at **1.0.77**. `docs/STORE-LISTING.md` contains the updated EN/TR “What’s new” text. The Store
  APPX and public release/live verification are separate later steps, not claimed by this record.

## Requires a human (cannot be faked — house rule number 1)

- **Real-device LAN QA**: power-cycling a real Shelly/Tasmota/Kasa device and
  recording the transcript here. `pnpm verify:virtual-lab` and `pnpm verify:lan-e2e`
  are software-only checks against local simulated devices; they do not satisfy this
  human/hardware step. See `docs/VIRTUAL-LAB.md`.
- **macOS signing/notarization**: request Apple Developer credentials, then
  set repo _secrets_ `MACOS_IDENTITY`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`, set _variable_
  `MACOS_SIGN=true` and rebuild a `v*` tag. The unsigned build remains the
  default until then.
- **Native-language and accessibility review**: Arabic, Persian, Hebrew and Urdu
  now pass automated RTL layout and metadata checks. A fluent speaker still needs
  to inspect real screens at different text sizes, and screen-reader use remains
  unverified. See the limits recorded above and in issue #260/#259.
- **HomeKit: real iPhone/iPad pairing**: the bridge follows HomeKit
  `pairSetup` correctly (proven by `hap-controller` on the same machine), but
  an actual Apple Home pairing (device adds NEXUS bridge, real device flips
  observed end-to-end over Wi-Fi) still needs a human with an Apple device and
  an iPhone on the same LAN. When done, record the phone transcript here.
