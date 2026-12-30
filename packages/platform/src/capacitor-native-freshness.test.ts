import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";

// Generated native metadata must describe the packages selected by the current
// lockfile/install, not an older pnpm directory that happens to remain on disk.
// This is a software consistency check; it is not an Android/Xcode build.
const ROOT = resolve(__dirname, "..", "..", "..");
const require = createRequire(join(ROOT, "package.json"));
const rootPkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const pluginIds = Object.keys(rootPkg.dependencies || {}).filter(
  (id) => id.startsWith("@capacitor/") && id !== "@capacitor/core",
);

function installed(id: string) {
  const manifestPath = require.resolve(`${id}/package.json`);
  return {
    id,
    root: dirname(manifestPath),
    manifest: JSON.parse(readFileSync(manifestPath, "utf8")),
  };
}

function unixPath(from: string, to: string) {
  return relative(from, to).split(sep).join("/");
}

function sourceFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(target);
    return entry.isFile() && /\.(?:swift|m)$/.test(entry.name) ? [target] : [];
  });
}

function writeFixture(root: string, relativePath: string, contents: string) {
  const target = join(root, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents);
}

function expectedIOSClasses() {
  const classes = new Set<string>();
  for (const id of pluginIds) {
    const plugin = installed(id);
    const src = plugin.manifest.capacitor?.ios?.src;
    if (!src) continue;
    for (const file of sourceFiles(join(plugin.root, src))) {
      const text = readFileSync(file, "utf8");
      const swift = /@objc\(([A-Za-z0-9_-]+)\)/.exec(text);
      const objc = /CAP_PLUGIN\(([A-Za-z0-9_-]+)/.exec(text);
      if (swift) classes.add(swift[1]);
      if (objc) classes.add(objc[1]);
    }
  }
  return [...classes].sort();
}

describe("Capacitor native metadata freshness", () => {
  it("iOS platform package is a direct resolvable dev dependency", () => {
    expect(rootPkg.devDependencies?.["@capacitor/ios"]).toBeTypeOf("string");
    expect(() => installed("@capacitor/ios")).not.toThrow();
  });

  it("sync:native uses copy + update so a clean checkout can generate ignored files", () => {
    expect(rootPkg.scripts?.["sync:native"]).toBe(
      "pnpm exec cap sync android && pnpm exec cap sync ios && node scripts/prune-native-marketing.mjs",
    );
  });

  it("Android Gradle project paths match the installed platform and plugins", () => {
    const settings = readFileSync(join(ROOT, "android", "capacitor.settings.gradle"), "utf8");
    const androidDir = join(ROOT, "android");
    const platform = installed("@capacitor/android");
    const platformPath = unixPath(androidDir, join(platform.root, "capacitor"));
    expect(settings).toContain(
      `project(':capacitor-android').projectDir = new File('${platformPath}')`,
    );
    for (const id of pluginIds) {
      const plugin = installed(id);
      const src = plugin.manifest.capacitor?.android?.src;
      if (!src) continue;
      const gradleName = id.replace("@", "").replace("/", "-");
      const pluginPath = unixPath(androidDir, join(plugin.root, src));
      expect(settings, id).toContain(
        `project(':${gradleName}').projectDir = new File('${pluginPath}')`,
      );
    }
  });

  it("SPM exact platform version and local plugin packages match the install", () => {
    const ios = installed("@capacitor/ios");
    const packageSwift = readFileSync(
      join(ROOT, "ios", "App", "CapApp-SPM", "Package.swift"),
      "utf8",
    );
    expect(packageSwift).toContain(`capacitor-swift-pm.git", exact: "${ios.manifest.version}"`);
    for (const id of pluginIds) {
      const plugin = installed(id);
      const pluginPackage = join(plugin.root, "Package.swift");
      if (!existsSync(pluginPackage)) continue;
      const name = /let package = Package\(\s*name: "([^"]+)"/.exec(
        readFileSync(pluginPackage, "utf8"),
      )?.[1];
      expect(name, id).toBeTruthy();
      const pluginPath = unixPath(join(ROOT, "ios", "App", "App.xcodeproj"), plugin.root);
      expect(packageSwift, id).toContain(`.package(name: "${name}", path: "${pluginPath}"`);
      expect(packageSwift, id).toContain(`.product(name: "${name}", package: "${name}"`);
    }
  });

  it("generated iOS packageClassList, when present, matches installed plugin sources", () => {
    const configPath = join(ROOT, "ios", "App", "App", "capacitor.config.json");
    // This file is intentionally gitignored and is produced by `cap sync ios`.
    // Tracked Package.swift is always checked above; a fresh clone may not have run the generator.
    if (!existsSync(configPath)) return;
    const config = JSON.parse(readFileSync(configPath, "utf8"));
    expect([...config.packageClassList].sort()).toEqual(expectedIOSClasses());
  });

  it("release workflows regenerate metadata and prune the nested marketing copy", () => {
    const ios = readFileSync(join(ROOT, ".github", "workflows", "ios-unsigned.yml"), "utf8");
    const android = readFileSync(join(ROOT, ".github", "workflows", "android-release.yml"), "utf8");
    for (const workflow of [ios, android]) {
      expect(workflow).toContain("vars.NEXUS_SUPABASE_ANON_KEY");
      expect(workflow).toContain("vars.NEXUS_SUPABASE_URL");
      expect(workflow).toMatch(
        /node scripts\/ensure-cloud-config\.mjs www\s+[\s\S]*?node scripts\/sync-www\.mjs/,
      );
      expect(workflow).toContain("cmp -s - www/cloud-config.js");
    }
    expect(android).toContain("app-release.apk assets/public/cloud-config.js");
    expect(ios).toContain("NEXUS-ios-unsigned.ipa Payload/App.app/public/cloud-config.js");
    expect(ios).toContain("pnpm exec cap sync ios");
    expect(ios).toContain("node scripts/prune-native-marketing.mjs ios");
    expect(android).toContain("pnpm exec cap sync android");
    expect(android).toContain("node scripts/prune-native-marketing.mjs android");
    expect(ios).not.toMatch(/sed -i.*node_modules/);
    expect(ios).not.toContain("Swift paket yolunu sabitle");
  });

  it("native shells exclude the generated marketing site nested under public/public", () => {
    for (const directory of [
      join(ROOT, "android", "app", "src", "main", "assets", "public", "public"),
      join(ROOT, "ios", "App", "App", "public", "public"),
    ]) {
      expect(existsSync(directory), directory).toBe(false);
    }
  });

  it("prune script removes only exact nested marketing paths and preserves user files", () => {
    const fixture = mkdtempSync(join(tmpdir(), "nexus-native-prune-"));
    try {
      const script = join("scripts", "prune-native-marketing.mjs");
      writeFixture(
        fixture,
        script,
        readFileSync(join(ROOT, "scripts", "prune-native-marketing.mjs"), "utf8"),
      );
      const required = [
        "android/app/src/main/assets/capacitor.config.json",
        "android/app/src/main/assets/capacitor.plugins.json",
        "android/app/src/main/assets/public/cordova.js",
        "android/app/src/main/assets/public/cordova_plugins.js",
        "android/app/src/main/res/xml/config.xml",
        "ios/App/App/capacitor.config.json",
        "ios/App/App/config.xml",
        "ios/App/CapApp-SPM/Package.swift",
        "ios/App/App/public/cordova.js",
        "ios/App/App/public/cordova_plugins.js",
      ];
      for (const file of required) writeFixture(fixture, file, "required");
      const preserved = [
        "public/sentinel.txt",
        "android/app/src/main/assets/public/keep.txt",
        "android/app/src/main/assets/public/publicity/keep.txt",
        "ios/App/App/public/keep.txt",
        "ios/App/App/public/publicity/keep.txt",
      ];
      for (const file of preserved) writeFixture(fixture, file, "preserve me");
      writeFixture(fixture, "android/app/src/main/assets/public/public/index.html", "marketing");
      writeFixture(fixture, "ios/App/App/public/public/index.html", "marketing");

      const result = spawnSync(process.execPath, [join(fixture, script)], {
        encoding: "utf8",
      });
      expect(result.status, result.stderr).toBe(0);
      expect(existsSync(join(fixture, "android/app/src/main/assets/public/public"))).toBe(false);
      expect(existsSync(join(fixture, "ios/App/App/public/public"))).toBe(false);
      for (const file of required) {
        expect(readFileSync(join(fixture, file), "utf8"), file).toBe("required");
      }
      for (const file of preserved) {
        expect(readFileSync(join(fixture, file), "utf8"), file).toBe("preserve me");
      }
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });

  it("prune script fails on missing native output without touching root public", () => {
    const fixture = mkdtempSync(join(tmpdir(), "nexus-native-prune-missing-"));
    try {
      const script = join("scripts", "prune-native-marketing.mjs");
      writeFixture(
        fixture,
        script,
        readFileSync(join(ROOT, "scripts", "prune-native-marketing.mjs"), "utf8"),
      );
      writeFixture(fixture, "public/sentinel.txt", "preserve me");
      writeFixture(fixture, "android/app/src/main/assets/public/public/index.html", "marketing");

      const result = spawnSync(process.execPath, [join(fixture, script), "android"], {
        encoding: "utf8",
      });
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("android: missing native output:");
      expect(readFileSync(join(fixture, "public/sentinel.txt"), "utf8")).toBe("preserve me");
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });
});
