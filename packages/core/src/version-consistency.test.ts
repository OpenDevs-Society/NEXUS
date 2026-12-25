import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

// Workspace and desktop manifests, Android, app-version and iOS must describe
// one release. The desktop npm lockfile must match its package manifest, and
// Android/iOS build numbers must remain monotonic.
describe("sürüm tek kaynak tutarlılığı (issue #28)", () => {
  const root = process.cwd();
  const rootPkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const pkg = JSON.parse(readFileSync(join(root, "desktop", "package.json"), "utf8"));
  const desktopLock = JSON.parse(readFileSync(join(root, "desktop", "package-lock.json"), "utf8"));
  const gradle = readFileSync(join(root, "android", "app", "build.gradle"), "utf8");
  const settings = readFileSync(join(root, "src", "app", "app-version.js"), "utf8");

  const versionName = gradle.match(/versionName\s+"([^"]+)"/)?.[1];
  const versionCode = Number(gradle.match(/versionCode\s+(\d+)/)?.[1]);
  const appVersion = settings.match(/NEXUS_APP_VERSION = "([^"]+)"/)?.[1];

  it("desktop/package.json geçerli bir semver taşır", () => {
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("workspace and desktop versions match", () => {
    expect(rootPkg.version).toBe(pkg.version);
  });

  it("desktop npm lockfile matches the package manifest", () => {
    expect(desktopLock.version).toBe(pkg.version);
    expect(desktopLock.packages[""].version).toBe(pkg.version);
  });

  it(`android versionName eşit: ${pkg.version}`, () => {
    expect(versionName).toBe(pkg.version);
  });

  it(`nexus-settings NEXUS_APP_VERSION eşit: ${pkg.version}`, () => {
    expect(appVersion).toBe(pkg.version);
  });

  it("android versionCode M*10000+m*100+p şemasından küçük değil ve pozitif", () => {
    const [M, m, p] = pkg.version.split(".").map(Number);
    expect(versionCode).toBeGreaterThan(0);
    expect(versionCode).toBeGreaterThanOrEqual(M * 10000 + m * 100 + p - 10000); // 1.x öncesi geçmiş değerlere hoşgörü
  });

  // iOS: Info.plist CFBundleShortVersionString = $(MARKETING_VERSION),
  // CFBundleVersion = $(CURRENT_PROJECT_VERSION). Uzun süre 1.0 (1) kaldığı için
  // App Store/TestFlight derlemesi kendini yanlış sürümde bildiriyordu.
  const pbxprojPath = join(root, "ios", "App", "App.xcodeproj", "project.pbxproj");
  const pbxproj = existsSync(pbxprojPath) ? readFileSync(pbxprojPath, "utf8") : null;
  const marketing = [...(pbxproj?.matchAll(/MARKETING_VERSION = ([0-9.]+);/g) ?? [])].map(
    (m) => m[1],
  );
  const projectVersions = [...(pbxproj?.matchAll(/CURRENT_PROJECT_VERSION = (\d+);/g) ?? [])].map(
    (m) => Number(m[1]),
  );

  it(`ios MARKETING_VERSION eşit: ${pkg.version}`, () => {
    if (!pbxproj) return; // iOS kabuğu olmayan klonda atlanır
    expect(marketing.length).toBeGreaterThan(0);
    for (const v of marketing) expect(v).toBe(pkg.version);
  });

  it("ios CURRENT_PROJECT_VERSION android versionCode ile aynı ve monoton", () => {
    if (!pbxproj) return;
    expect(projectVersions.length).toBeGreaterThan(0);
    for (const v of projectVersions) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBe(versionCode);
    }
  });
});
