import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * 68 dilin tamamında ses eşleştirme denetimi (nexus-speech.js):
 * kayıt theme.js'deki COMMUNITY_LANGS'tır (tek kaynak) + tr/en tabanı.
 * Her dilde: doğru BCP-47 etiketi söylenir, bire bir eşleşen ses seçilir
 * (aynı dilin yanlış bölgesi/yazısı değil). Hedef dilin sesi cihazda yoksa
 * YANLIŞ DİLDE KONUŞULMAZ — konuşma hiç başlamaz.
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");

// theme.js kaydından kod→locale çifti çıkar (66 topluluk dili).
function parseRegistry(): Record<string, string> {
  const src = readFileSync(resolve(APP, "theme.js"), "utf8");
  const inside = src.slice(
    src.indexOf("COMMUNITY_LANGS = {"),
    src.indexOf("window.NEXUS_COMMUNITY_LANGS"),
  );
  const out: Record<string, string> = {};
  const re = /(?:'([^']+)'|([a-zA-Z-]+)):\s*\{[^}]*?locale:\s*'([^']+)'/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(inside)) !== null) out[m[1] || m[2]] = m[3];
  return out;
}
const COMMUNITY = parseRegistry();
// theme.js formülü: tr→tr-TR, en→en-US, diğerleri kayıt locale'i.
const EXPECTED: Record<string, string> = {
  tr: "tr-TR",
  en: "en-US",
  ...COMMUNITY,
};
const CODES = Object.keys(EXPECTED);

function load(opts: {
  uiLang: string;
  locale: string;
  voices: Array<{ lang: string; default?: boolean }>;
}) {
  const store = new Map<string, string>();
  const utterances: Array<{ text: string; lang: string; voiceLang: string | null }> = [];
  let speakCalls = 0;
  class FakeUtterance {
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    lang = "";
    voice: any = null;
    constructor(public text: string) {}
  }
  const registry: Record<string, any> = {};
  for (const [code, locale] of Object.entries(COMMUNITY)) registry[code] = { locale };
  const win: Record<string, any> = {
    nexusLocale: opts.locale,
    nexusUiLang: opts.uiLang,
    NEXUS_COMMUNITY_LANGS: registry,
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => {
      store.set(k, v);
    },
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      speak: (u: FakeUtterance) => {
        speakCalls += 1;
        utterances.push({ text: u.text, lang: u.lang, voiceLang: u.voice ? u.voice.lang : null });
        if (u.onstart) u.onstart();
      },
      cancel: () => {},
      getVoices: () => opts.voices,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  };
  const doc = { documentElement: { lang: opts.uiLang } };
  new Function("window", "document", readFileSync(resolve(APP, "nexus-speech.js"), "utf8"))(
    win,
    doc,
  );
  return { speech: win.nexusSpeech as any, utterances, speakCalls: () => speakCalls };
}

function norm(tag: string | null) {
  return String(tag || "").toLowerCase();
}

describe("nexus-speech: 68 dilde etiket + ses eşleşmesi", () => {
  it("kayıt 66 topluluk dili + tr/en = 68 dil", () => {
    expect(Object.keys(COMMUNITY).length).toBe(66);
    expect(CODES).toHaveLength(68);
    expect(EXPECTED["zh-Hans"]).toBe("zh-CN");
    expect(EXPECTED["zh-Hant"]).toBe("zh-TW");
    expect(EXPECTED["pt-BR"]).toBe("pt-BR");
  });

  it.each(CODES)("%s → doğru etiket ve bire bir ses", async (code) => {
    const expected = EXPECTED[code];
    const prefix = expected.split("-")[0];
    // Çeldiriciler önce: başka dil + aynı dilin yanlış bölgesi; doğru ses en sonda.
    const voices: Array<{ lang: string }> = [{ lang: "en-US" }];
    if (prefix !== "en")
      voices.push({
        lang: prefix === "zh" ? (expected === "zh-CN" ? "zh-TW" : "zh-CN") : prefix + "-XX",
      });
    voices.push({ lang: expected });
    const t = load({ uiLang: code, locale: expected, voices });
    expect(t.speech.locale()).toBe(expected);
    t.speech.setEnabled(true);
    await expect(t.speech.speak("Test.")).resolves.toBe("browser");
    expect(norm(t.utterances[0].lang)).toBe(norm(expected));
    expect(norm(t.utterances[0].voiceLang)).toBe(norm(expected));
  });

  it("nexusLocale yanlış olsa bile kayıt etiketi kazanır (tek kaynak)", () => {
    const t = load({ uiLang: "ar", locale: "en-US", voices: [] });
    expect(t.speech.locale()).toBe("ar-SA");
  });
});

describe("nexus-speech: sesi olmayan dilde yanlış dilde konuşma yok", () => {
  it.each(["tr", "de", "zh-Hant", "ar", "hi", "ja", "sw", "ml"])(
    "%s sesi yoksa hiç konuşulmaz (speak çağrısı bile yapılmaz)",
    async (code) => {
      const t = load({
        uiLang: code,
        locale: EXPECTED[code],
        voices: [{ lang: "en-US" }, { lang: "fr-FR" }],
      });
      t.speech.setEnabled(true);
      await expect(t.speech.speak("Test cümlesi.")).resolves.toBeNull();
      expect(t.speakCalls()).toBe(0);
      expect(t.speech.engine()).toBeNull();
    },
  );

  it("ses listesi tamamen boşsa etiketle konuşulur (platform seçimi; iOS davranışı)", async () => {
    const t = load({ uiLang: "de", locale: "de-DE", voices: [] });
    t.speech.setEnabled(true);
    await expect(t.speech.speak("Guten Abend.")).resolves.toBe("browser");
    expect(t.utterances[0].lang).toBe("de-DE");
    expect(t.utterances[0].voiceLang).toBeNull();
  });
});
