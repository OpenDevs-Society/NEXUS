/**
 * Android yerel eklenti sözleşmesi.
 *
 *   1. MainActivity yerel eklentileri super.onCreate()'ten ÖNCE kaydeder. BridgeActivity köprüyü
 *      onCreate içinde kurar; sonra kaydedilen eklenti köprüye girmez ve web katmanında
 *      Capacitor.Plugins.X hiç görünmez (v1.0.59'a kadar NexusKeepAlive/NexusWidget böyle sessizce
 *      devre dışıydı).
 *   2. Sistem çubukları uygulama içi temaya uyar: theme.js her tema uygulamasında
 *      NexusSystemBars.apply({ dark, color }) çağırır; çağrı yalnız Android yerel platformda yapılır.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

function repoRoot(): string {
  let dir = resolve(process.cwd());
  for (let i = 0; i < 8; i++) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    dir = resolve(dir, "..");
  }
  return resolve(process.cwd());
}

const ROOT = repoRoot();
const JAVA = join(ROOT, "android", "app", "src", "main", "java", "com", "nexus", "app");

describe("Android yerel eklentileri", () => {
  const main = readFileSync(join(JAVA, "MainActivity.java"), "utf8");

  it("her yerel eklenti super.onCreate()'ten önce kaydedilir", () => {
    const superAt = main.indexOf("super.onCreate(savedInstanceState);");
    expect(superAt).toBeGreaterThan(0);
    for (const p of ["NexusKeepAlivePlugin", "NexusWidgetPlugin", "NexusSystemBarsPlugin"]) {
      const at = main.indexOf(`registerPlugin(${p}.class)`);
      expect(at, p).toBeGreaterThan(0);
      expect(at, p).toBeLessThan(superAt);
    }
  });

  it("NexusSystemBars eklentisi var ve theme.js onu yalnız Android'de çağırır", () => {
    const plugin = readFileSync(join(JAVA, "NexusSystemBarsPlugin.java"), "utf8");
    expect(plugin).toContain('@CapacitorPlugin(name = "NexusSystemBars")');
    expect(plugin).toContain("setAppearanceLightStatusBars");
    expect(plugin).toContain("setAppearanceLightNavigationBars");
    const theme = readFileSync(join(ROOT, "src", "app", "theme.js"), "utf8");
    expect(theme).toContain("syncNativeSystemBars(!!isDark)");
    expect(theme).toMatch(
      /Capacitor\.getPlatform\(\) === 'android'[\s\S]{0,200}Capacitor\.Plugins\.NexusSystemBars/,
    );
  });

  it("Android 17 yerel ağ izni manifestte ve açılışta çalışma zamanı isteğinde olur", () => {
    const main = readFileSync(join(JAVA, "MainActivity.java"), "utf8");
    const manifest = readFileSync(
      join(ROOT, "android", "app", "src", "main", "AndroidManifest.xml"),
      "utf8",
    );
    expect(manifest).toContain('android:name="android.permission.ACCESS_LOCAL_NETWORK"');
    // İzin sabiti literal olarak tanımlı (eski compileSdk ile de derlensin diye).
    expect(main).toContain('"android.permission.ACCESS_LOCAL_NETWORK"');
    expect(main).toMatch(
      /super\.onCreate\(savedInstanceState\);[\s\S]{0,500}EdgeToEdge\.enable\(this\);[\s\S]{0,500}requestPermissions/,
    );
  });

  it("Cordova projeleri yalnız Capacitor tarafından üretilen ayarlara eklenir", () => {
    const settings = readFileSync(join(ROOT, "android", "settings.gradle"), "utf8");
    const appGradle = readFileSync(join(ROOT, "android", "app", "build.gradle"), "utf8");
    expect(settings).toContain("include ':app'");
    expect(settings).toContain("apply from: 'capacitor.settings.gradle'");
    expect(settings).not.toContain("include ':capacitor-cordova-android-plugins'");
    expect(settings).not.toContain("include ':capacitor-cordova-android'");
    expect(appGradle).not.toContain("implementation project(':capacitor-cordova-android-plugins')");
    expect(appGradle).not.toContain("implementation project(':capacitor-cordova-android')");
  });

  it("Windows wrapper yolu boşluk ve ampersand içerdiğinde bozulmaz", () => {
    const wrapper = readFileSync(join(ROOT, "android", "gradlew.bat"), "utf8");
    expect(wrapper).toContain('set "DIRNAME=%~dp0"');
    expect(wrapper).toContain('set "APP_HOME=%DIRNAME%"');
    expect(wrapper).toContain('for %%i in ("%APP_HOME%") do set "APP_HOME=%%~fi"');
  });
});
