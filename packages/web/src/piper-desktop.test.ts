import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

/**
 * Masaüstü Piper köprüsü (desktop/piper.cjs): çözüm sırası, dil eşlemesi ve dürüst
 * başarısızlık. Gerçek ikili/ses indirmez — aday yolları yapay dosya ağacında kurar.
 */
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const piper = createRequire(import.meta.url)(join(REPO_ROOT, "desktop", "piper.cjs"));

let tmp: string;
beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "nexus-piper-test-"));
  piper._clearFailedCombos();
});
afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
});

function plantFakeTree(): { resources: string; userData: string } {
  const resources = join(tmp, "resources");
  const userData = join(tmp, "userData");
  mkdirSync(join(resources, "piper", "bin"), { recursive: true });
  mkdirSync(join(resources, "piper", "voices"), { recursive: true });
  mkdirSync(join(userData, "piper", "bin"), { recursive: true });
  writeFileSync(join(resources, "piper", "bin", piper.binFileName(process.platform)), "bin");
  writeFileSync(join(userData, "piper", "bin", piper.binFileName(process.platform)), "bin");
  for (const key of ["tr", "en"]) {
    const f: string = piper.VOICES[key].file;
    writeFileSync(join(resources, "piper", "voices", f), "voice");
    writeFileSync(join(resources, "piper", "voices", f + ".json"), "{}");
  }
  return { resources, userData };
}

describe("piper.cjs: dil ve dosya adı", () => {
  it("yalnızca tr/en sesleri var; desteklenmeyen dil dürüstçe reddedilir", () => {
    expect(piper.voiceKeyForLang("tr-TR")).toBe("tr");
    expect(piper.voiceKeyForLang("tr")).toBe("tr");
    expect(piper.voiceKeyForLang("en-US")).toBe("en");
    expect(piper.voiceKeyForLang("de-DE")).toBeNull();
    expect(piper.voiceKeyForLang("")).toBeNull();
  });

  it("ikili adı platforma göre değişir", () => {
    expect(piper.binFileName("win32")).toBe("piper.exe");
    expect(piper.binFileName("linux")).toBe("piper");
    expect(piper.binFileName("darwin")).toBe("piper");
  });
});

describe("piper.cjs: çözüm sırası", () => {
  it("paketli kaynaklar kullanıcı verisinin önüne geçer; ortam baypası hepsinden önce", () => {
    const { resources, userData } = plantFakeTree();
    const opts = {
      resourcesPath: resources,
      userDataDir: userData,
      env: {},
      platform: process.platform,
      devResourcesDir: join(tmp, "no-dev"),
    };
    const bins = piper.binaryCandidates(opts);
    expect(bins[0]).toContain(join("piper", "bin"));
    expect(bins[0]).toContain("resources");

    const envBin = join(tmp, "ozel-piper");
    writeFileSync(envBin, "bin");
    const withEnv = piper.binaryCandidates({ ...opts, env: { NEXUS_PIPER_BIN: envBin } });
    expect(withEnv[0]).toBe(envBin);
  });

  it("ses dosyası + arkadaşı (.onnx.json) birlikte varsa model bulunur", () => {
    const { resources, userData } = plantFakeTree();
    const opts = {
      resourcesPath: resources,
      userDataDir: userData,
      env: {},
      platform: process.platform,
      devResourcesDir: join(tmp, "no-dev"),
    };
    const models = piper.modelCandidates("tr", opts);
    expect(models.length).toBeGreaterThan(0);
    expect(models[0]).toContain("tr_TR-dfki-medium.onnx");

    const resolved = piper.resolvePiper("tr-TR", opts);
    expect(resolved.ok).toBe(true);
    expect(resolved.modes[0].mode).toBe("binary");

    const st = piper.status(opts);
    expect(st.available).toBe(true);
    expect(st.voices).toEqual({ tr: true, en: true });
  });

  it("hiçbir şey yoksa resolve dürüstçe başarısız; status kapalı der", () => {
    const opts = {
      resourcesPath: join(tmp, "yok"),
      userDataDir: join(tmp, "yok2"),
      env: {},
      platform: process.platform,
      devResourcesDir: join(tmp, "yok3"),
    };
    const resolved = piper.resolvePiper("en-US", opts);
    expect(resolved.model).toBeNull();
    expect(resolved.modes.some((m: any) => m.mode === "binary")).toBe(false);
    expect(piper.status(opts).voices).toEqual({ tr: false, en: false });
  });
});

describe("piper.cjs: konuşma ve indirme (ağsız)", () => {
  it("boş metin ve desteklenmeyen dil, ikili aramadan reddedilir", async () => {
    await expect(piper.speak("  ", "tr", {})).resolves.toMatchObject({
      ok: false,
      reason: "empty",
    });
    await expect(piper.speak("Guten Nacht", "de", {})).resolves.toMatchObject({
      ok: false,
      reason: "unsupported-language",
    });
  });

  it("lisanslı ses yoksa ensureVoice İNDİRMEZ (no-licensed-voice); yerel dosya varsa onu bulur", async () => {
    const userData = join(tmp, "userData");
    let fetches = 0;
    const fetchImpl = async () => {
      fetches += 1;
      return { ok: true, arrayBuffer: async () => new Uint8Array(1000001).buffer };
    };
    const hermetic = { devResourcesDir: join(tmp, "no-dev") };
    // Bilinen sesler ticari lisanslı değildir (lessac: araştırma-only, dfki: CC BY-NC-SA):
    // uygulama ses indirmez, çağıran işletim sistemi sesine düşer.
    const r1 = await piper.ensureVoice("en", {
      userDataDir: userData,
      env: {},
      fetchImpl,
      ...hermetic,
    });
    expect(r1).toMatchObject({ ok: false, reason: "no-licensed-voice" });
    expect(fetches).toBe(0);
    const rTr = await piper.ensureVoice("tr", {
      userDataDir: userData,
      env: {},
      fetchImpl,
      ...hermetic,
    });
    expect(rTr).toMatchObject({ ok: false, reason: "no-licensed-voice" });
    expect(fetches).toBe(0);

    // Kullanıcı kendi lisanslı ses dosyasını koyduysa bulunur (kişisel kullanım yolu).
    const dir = join(userData, "piper", "voices");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, piper.VOICES.en.file), "voice");
    writeFileSync(join(dir, piper.VOICES.en.file + ".json"), "{}");
    const r2 = await piper.ensureVoice("en", {
      userDataDir: userData,
      env: {},
      ...hermetic,
      fetchImpl: async () => {
        throw new Error("yerel ses varken indirme olmamalı");
      },
    });
    expect(r2.ok).toBe(true);
    expect(r2.downloaded).toBe(false);
    expect(existsSync(join(dir, piper.VOICES.en.file))).toBe(true);
  });

  it("ikili yoksa konuşma çökmez, ok:false döner (çağıran tarayıcı sesine düşer)", async () => {
    const { resources } = plantFakeTree();
    const r = await piper.speak("İyi geceler.", "tr", {
      resourcesPath: resources,
      userDataDir: join(tmp, "bos-userdata"),
      devResourcesDir: join(tmp, "no-dev"),
      env: { NEXUS_PIPER_PYTHON: join(tmp, "var-olmayan-python") },
      platform: process.platform,
    });
    // İkili var ama içeriği sahte metin dosyası: spawn ya da çıkış başarısız olur.
    expect(r.ok).toBe(false);
  });
});
