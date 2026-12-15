import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Sesli yanıt (nexus-speech.js): varsayılan kapalı; açıkken masaüstü Piper köprüsü
 * önce, tarayıcı SpeechSynthesis sonra denenir; ikisi de yoksa düğme/okuma olmaz.
 * Hiçbir yol "okundu" demez — engine() son kullanılan gerçek motoru bildirir.
 */
const APP = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "src", "app");

type FakeOpts = {
  piper?: (text: string, lang: string) => Promise<any>;
  browser?: boolean;
  locale?: string;
  uiLang?: string;
  registry?: Record<string, any>;
  voices?: Array<{ lang: string; default?: boolean; localService?: boolean }>;
  // Sesler geç yüklenirse (Chrome): test, listeyi sonradan doldurup handler'ı ateşler.
  deferVoices?: { list: any[]; handler: (() => void) | null };
};

function load(opts: FakeOpts = {}) {
  const store = new Map<string, string>();
  const spoken: string[] = [];
  const utterances: Array<{ text: string; lang: string; voiceLang: string | null }> = [];
  const audios: Array<{ src: string }> = [];
  let cancels = 0;

  class FakeUtterance {
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    lang = "";
    voice: any = null;
    constructor(public text: string) {}
  }
  class FakeAudio {
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public src: string) {
      audios.push(this);
    }
    play() {
      return Promise.resolve();
    }
    pause() {}
  }

  const win: Record<string, any> = {
    nexusLocale: opts.locale ?? "tr-TR",
    nexusGetItem: (k: string) => store.get(k) ?? null,
    nexusSetItem: (k: string, v: string) => {
      store.set(k, v);
    },
    Audio: FakeAudio,
    SpeechSynthesisUtterance: FakeUtterance,
  };
  if (opts.uiLang) win.nexusUiLang = opts.uiLang;
  if (opts.registry) win.NEXUS_COMMUNITY_LANGS = opts.registry;
  if (opts.browser !== false) {
    win.speechSynthesis = {
      speak: (u: FakeUtterance) => {
        spoken.push(u.text);
        utterances.push({ text: u.text, lang: u.lang, voiceLang: u.voice ? u.voice.lang : null });
        if (u.onstart) u.onstart();
      },
      cancel: () => {
        cancels += 1;
      },
      getVoices: () =>
        opts.deferVoices ? opts.deferVoices.list : (opts.voices ?? [{ lang: "tr-TR" }]),
      addEventListener: (_ev: string, fn: () => void) => {
        if (opts.deferVoices) opts.deferVoices.handler = fn;
      },
      removeEventListener: () => {},
    };
  }
  if (opts.piper) {
    win.nexusDesktop = { piperSpeak: opts.piper };
  }
  const doc = { documentElement: { lang: "tr" } };
  new Function("window", "document", readFileSync(resolve(APP, "nexus-speech.js"), "utf8"))(
    win,
    doc,
  );
  return {
    speech: win.nexusSpeech as any,
    store,
    spoken,
    utterances,
    audios,
    cancels: () => cancels,
  };
}

describe("nexus-speech: sesli yanıt", () => {
  it("varsayılan kapalı: açık olmadan hiçbir şey okunmaz", async () => {
    const t = load();
    expect(t.speech.enabled()).toBe(false);
    expect(t.speech.available()).toBe(true);
    await expect(t.speech.speak("Merhaba")).resolves.toBeNull();
    expect(t.spoken).toEqual([]);
  });

  it("açınca tercihi saklar ve tarayıcı sesiyle okur (masaüstü yoksa)", async () => {
    const t = load();
    expect(t.speech.setEnabled(true)).toBe(true);
    expect(t.store.get("nexusSpeechEnabled")).toBe("true");
    await expect(t.speech.speak("Salon ışıkları kapatıldı.")).resolves.toBe("browser");
    expect(t.spoken).toEqual(["Salon ışıkları kapatıldı."]);
    expect(t.speech.engine()).toBe("browser");
  });

  it("masaüstü Piper WAV üretirse onu kullanır, tarayıcıya düşmez", async () => {
    const calls: Array<[string, string]> = [];
    const t = load({
      piper: async (text, lang) => {
        calls.push([text, lang]);
        return { ok: true, audio: "UklGRg==" };
      },
    });
    t.speech.setEnabled(true);
    await expect(t.speech.speak("İyi geceler.")).resolves.toBe("piper");
    expect(calls).toEqual([["İyi geceler.", "tr"]]);
    expect(t.audios).toHaveLength(1);
    expect(t.audios[0].src).toBe("data:audio/wav;base64,UklGRg==");
    expect(t.spoken).toEqual([]);
    expect(t.speech.engine()).toBe("piper");
  });

  it("Piper başarısız olursa tarayıcı sesine düşer (dürüst yedek)", async () => {
    const t = load({ piper: async () => ({ ok: false, reason: "exit-1" }) });
    t.speech.setEnabled(true);
    await expect(t.speech.speak("Durum özeti.")).resolves.toBe("browser");
    expect(t.spoken).toEqual(["Durum özeti."]);
  });

  it("hiç motor yoksa available() false; okuma sessizce boş döner", async () => {
    const t = load({ browser: false });
    expect(t.speech.available()).toBe(false);
    t.speech.setEnabled(true);
    await expect(t.speech.speak("Merhaba")).resolves.toBeNull();
    expect(t.speech.engine()).toBeNull();
  });

  it("kapatmak konuşmayı durdurur ve tercihi yazar", async () => {
    const t = load();
    t.speech.setEnabled(true);
    await t.speech.speak("Merhaba dünya.");
    t.speech.setEnabled(false);
    expect(t.store.get("nexusSpeechEnabled")).toBe("false");
    expect(t.cancels()).toBeGreaterThan(0);
    expect(t.speech.engine()).toBeNull();
    await expect(t.speech.speak("Yine merhaba")).resolves.toBeNull();
  });

  it("clean(): eylem etiketlerini ve süslemeleri atar, uzun metni cümlede keser", () => {
    const t = load();
    expect(t.speech.clean("**Tamamdır.** [ACTION: ENABLE_DND]  Bildirimler   sessizde.")).toBe(
      "Tamamdır. Bildirimler sessizde.",
    );
    const long = "Kısa cümle. " + "Uzun uzun anlatıyorum. ".repeat(60);
    const cleaned = t.speech.clean(long);
    expect(cleaned.length).toBeLessThanOrEqual(700);
    expect(cleaned.endsWith(".")).toBe(true);
  });
});

describe("nexus-speech: her dilde doğru ses ayarı", () => {
  // theme.js kaydı (68 dilin tek kaynağı) ile aynı biçim: kod → locale.
  const REGISTRY = {
    de: { locale: "de-DE" },
    fr: { locale: "fr-FR" },
    "zh-Hans": { locale: "zh-CN" },
    "zh-Hant": { locale: "zh-TW" },
    ar: { locale: "ar-SA" },
    pt: { locale: "pt-BR" },
  };

  it("locale kayıttan gelir: Almanca arayüzde etiket de-DE olur", async () => {
    const t = load({
      uiLang: "de",
      registry: REGISTRY,
      voices: [{ lang: "de-AT" }, { lang: "de-DE" }],
    });
    expect(t.speech.locale()).toBe("de-DE");
    t.speech.setEnabled(true);
    await expect(t.speech.speak("Die Lichter sind aus.")).resolves.toBe("browser");
    expect(t.utterances[0].lang).toBe("de-DE");
    // Bire bir etiket eşleşmesi, aynı dilin başka bölgesinden üstündür.
    expect(t.utterances[0].voiceLang).toBe("de-DE");
  });

  it("yazı-duyarlı dil: Geleneksel Çince (zh-Hant) basitleştirilmiş sesi almaz", async () => {
    const t = load({
      uiLang: "zh-Hant",
      registry: REGISTRY,
      voices: [{ lang: "zh-CN" }, { lang: "zh-TW" }],
    });
    expect(t.speech.locale()).toBe("zh-TW");
    t.speech.setEnabled(true);
    await t.speech.speak("燈光已關閉。");
    expect(t.utterances[0].voiceLang).toBe("zh-TW");
  });

  it("kayıt yokken nexusLocale yedeği çalışır; geçersiz etiket reddedilir", () => {
    const t = load({ locale: "fr-FR" });
    expect(t.speech.locale()).toBe("fr-FR");
    const bad = load({ locale: "!!bozuk!!", uiLang: "xx" });
    expect(bad.speech.locale()).toBe("tr-TR");
  });

  it("sesler geç yüklenirse voiceschanged beklenir ve doğru ses seçilir", async () => {
    const defer = { list: [] as any[], handler: null as (() => void) | null };
    const t = load({ uiLang: "de", registry: REGISTRY, deferVoices: defer });
    t.speech.setEnabled(true);
    const p = t.speech.speak("Guten Abend.");
    defer.list = [{ lang: "de-DE" }];
    if (!defer.handler) throw new Error("voiceschanged dinleyicisi kurulmadı");
    defer.handler();
    await expect(p).resolves.toBe("browser");
    expect(t.utterances[0].voiceLang).toBe("de-DE");
  });

  it("uzun yanıt cümle cümle kuyruğa girer (tek seferde kesilme yok)", async () => {
    const t = load();
    t.speech.setEnabled(true);
    await t.speech.speak("Birinci cümle. İkinci cümle! Üçüncü mü?");
    expect(t.spoken).toEqual(["Birinci cümle.", "İkinci cümle!", "Üçüncü mü?"]);
  });

  it("pickVoice: aynı dilde varsayılan ses tercih edilir, yanlış dilin sesi seçilmez", () => {
    const t = load();
    expect(t.speech.pickVoice([{ lang: "es-ES" }], "de-DE")).toBeNull();
    const voices = [{ lang: "de-AT" }, { lang: "de-CH", default: true }];
    expect(t.speech.pickVoice(voices, "de-DE").lang).toBe("de-CH");
    expect(t.speech.pickVoice([], "de-DE")).toBeNull();
  });
});
