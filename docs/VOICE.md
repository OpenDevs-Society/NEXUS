# Voice: speaking and listening

NEXUS voice works with **no API key, no server to start and no manual setup**
for end users: install the app (desktop installer, APK, or open the web app),
open Assistant, and:

- **Listening (speech in)** — the microphone button uses the browser's built-in
  speech recognition where available; on desktop/Android it records with
  `MediaRecorder` and transcribes through the assistant worker. If neither
  works, the button says so and you can type instead.
- **Speaking (speech out)** — the speaker toggle in the chat input bar reads
  assistant replies aloud. It is off by default and only appears when a speech
  engine exists on the device.

## How speech output works today (verified 2026-12-15)

Engine order in `nexus-speech.js`:

1. **Desktop Piper, only if the user placed their own voice files locally**
   (user-data folder or `NEXUS_PIPER_MODEL*` env). The app itself downloads and
   bundles **no voices** — see the licence findings below. Piper failure falls
   back silently; `engine()` always reports the engine that actually spoke.
2. **The operating system's own voices** via `SpeechSynthesis`, tuned per
   language (below). This is the automatic path on every platform.

### Every one of the 68 UI languages

The speech locale (BCP-47 tag) comes from the same single-source registry the
UI uses (`NEXUS_COMMUNITY_LANGS[code].locale` in `theme.js`, exposed as
`nexusLocale`; Turkish `tr-TR`, English `en-US`): German speaks `de-DE`,
Traditional Chinese `zh-TW` (never the Simplified voice), Brazilian Portuguese
`pt-BR`, and so on for all 68. The matching OS voice is chosen by score —
exact locale match > same language > default voice — waiting briefly for
asynchronously loaded voices (Chrome), and long replies are queued sentence by
sentence so engines don't cut them off. Covered by
`packages/web/src/nexus-speech-languages.test.ts` (all 68 languages).

**No wrong-language speech:** if the device's voice list is non-empty but
contains no voice for the target language, nothing is spoken at all. Only when
the platform exposes no voice list at all (e.g. iOS Safari) does the app speak
with the language tag alone and let the platform choose.

### Platform consistency

| Platform | Speech out | Voice source | Notes |
| --- | --- | --- | --- |
| Web (PWA) | SpeechSynthesis | OS/browser voices | Chrome/Edge list Google voices per language |
| Android (WebView) | SpeechSynthesis | Android TTS engine voices | Widest per-language coverage |
| iOS (WKWebView) | SpeechSynthesis | Siri voices | Voice list may be empty; tag-based selection used |
| Desktop (Electron) | SpeechSynthesis, then optional local Piper | OS voices (Windows SAPI, macOS Siri, Linux speech-dispatcher if installed) | Linux often ships no voices → refusal rule applies |
| Desktop tray worker | — | — | Automations only; no speech |

## Piper: crash verdict and licence findings

The earlier Turkish crash was re-verified on 2026-12-15:

- **Standalone binary (rhasspy/piper 2023.11.14-2): still crashes** on every
  text with the Turkish dfki voice *and* with the CC0 German thorsten voice:
  `"aɪ" is not a single codepoint`. Both voices' model cards state
  "Requires Piper 1.5 or higher"; the standalone binary is from the 1.2 era.
- **Python `piper-tts` 1.9.1: works** — Turkish dfki produced 309,760 raw bytes
  and German thorsten 86,528 bytes in local tests. So the crash is fixed
  upstream, but only in the Python package, which end users would have to
  install manually — not an acceptable automatic path.

Licences make bundling the previously used voices impossible in a commercial
product regardless of the crash:

| Voice | Licence | Commercial use |
| --- | --- | --- |
| en_US-lessac-medium | Research-only (Blizzard 2013) | **No** |
| tr_TR-dfki-medium | CC BY-NC-SA 4.0 | **No** (non-commercial) |
| de_DE-thorsten-medium | CC0 | Yes, but needs Piper ≥1.5 (Python only) |
| en_US-ryan-medium | CC BY-NC-SA 4.0 | No |
| en_GB-alan-medium | All rights reserved (Mycroft) | No |

Therefore: the release build bundles **no Piper voices and no Piper binary**
(`prepare-piper.cjs` is now a developer-only tool that fetches the binary).
The desktop bridge (`desktop/piper.cjs`) remains for users who supply their
own commercially-licensed voice files; otherwise the OS voices above serve
every language automatically.

### Alternatives evaluated

| Option | Licence | Automatic? | Verdict |
| --- | --- | --- | --- |
| OS/browser voices | OS licence, use via API | Yes | **Chosen** — all 68 languages where the OS provides a voice |
| Piper standalone + bundled voices | Voices blocked (above) | Yes | Rejected: licence + 1.2-era crash |
| Piper Python (`piper-tts`) | Engine GPL-3.0 (piper1-gpl); voices per above | No (pip install) | Rejected for end users: manual setup + licence |
| sherpa-onnx runtime + CC0 Piper voices (e.g. de thorsten) | Runtime Apache-2.0 (v2 removed the GPL espeak-ng dependency — verify per pinned version); voices CC0 where chosen | Desktop binary bundlable; mobile AAR exists | **Future candidate (desktop)**: current Windows releases ship large CUDA/JNI bundles, no small clean CLI build verified yet; Turkish sherpa model is dfki (NC) so TR stays on OS voices regardless |
| Kokoro (82M) via sherpa-onnx / transformers.js | Model + runtime Apache-2.0 | WASM/native possible | Future candidate for web/mobile English/Chinese; no Turkish/German voice; model is tens-to-hundreds of MB |
| espeak-ng | GPL-3.0 (separate-process use permitted, source obligations on redistribution) | Bundlable | Rejected: robotic quality |
| Mimic3 voices | All rights reserved | — | Rejected: licence |

Licence note: GPL is not a commercial-use ban. espeak-ng/Piper-phonemizer
components could be shipped as separate programs with source offer, but the
deciding factors above are quality, automatic availability and voice licences
— not the GPL label itself.

### Real audio output verified in the reference environment (2026-12-15)

- OS voices enumerated on the test machine: `en-US` only (Microsoft Zira) —
  under the refusal rule, Turkish replies are correctly *not* spoken there
  until a Turkish OS voice is installed.
- Piper standalone + lessac (EN): produced valid WAV (licence-blocked for shipping).
- Python piper-tts 1.9.1: TR dfki and DE thorsten produced real audio (engine
  verification only; dfki is NC-licensed, thorsten path needs Python).

## For developers

The local sync server (`@nexus/server`) is archived — see
`packages/server/ARCHIVED.md`; production backend is Supabase. End users never
run commands: they install the desktop app (installer creates the shortcut and
launches it) or the Android APK. The desktop app serves the UI itself
(`nexus://`) so nothing else needs starting.

Developer overrides (never needed by end users): `NEXUS_PIPER_BIN`,
`NEXUS_PIPER_MODEL`, `NEXUS_PIPER_MODEL_DIR`, `NEXUS_PIPER_PYTHON` — pointing at
files the developer is themselves entitled to use.
