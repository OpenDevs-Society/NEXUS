import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const { parseChecksums, compareAssetDigests, normalizeDigest, parseArgs } = createRequire(
  import.meta.url,
)("../../../scripts/verify-release-digests.cjs") as {
  parseChecksums: (text: string) => {
    entries: Array<{ name: string; digest: string }>;
    problems: string[];
  };
  compareAssetDigests: (
    entries: Array<{ name: string; digest: string }>,
    assets: Array<{ name: string; digest?: string | null }>,
    expectedNames: string[],
  ) => {
    rows: Array<{ name: string; expected: string; actual: string | null; equal: boolean }>;
    problems: string[];
  };
  normalizeDigest: (value: string | null | undefined) => string;
  parseArgs: (argv: string[]) => {
    repo: string;
    tag: string;
    sumsPath: string;
    expectedNames: string[];
    help: boolean;
  };
};

const A = "a".repeat(64);
const B = "b".repeat(64);

describe("release asset digest verification", () => {
  it("parses Unix and Windows checksum lines, including binary markers", () => {
    const result = parseChecksums(`${A} *NEXUS-Setup.exe\r\n${B}  NEXUS-linux.deb\n`);
    expect(result.problems).toEqual([]);
    expect(result.entries).toEqual([
      { name: "NEXUS-Setup.exe", digest: A },
      { name: "NEXUS-linux.deb", digest: B },
    ]);
  });

  it("rejects malformed, duplicate, empty, and unsafe entries instead of skipping them", () => {
    expect(parseChecksums("not a checksum").problems).toHaveLength(2);
    expect(parseChecksums("").problems).toEqual([
      "Manifest içinde doğrulanacak SHA-256 kaydı yok.",
    ]);
    expect(parseChecksums(`${A}  ../secret`).problems[0]).toContain("güvenli olmayan");
    expect(parseChecksums(`${A}  NEXUS-Setup.exe\n${B}  NEXUS-Setup.exe`).problems[0]).toContain(
      "mükerrer",
    );
  });

  it("accepts a complete matching asset set and GitHub sha256 digest case-insensitively", () => {
    const result = compareAssetDigests(
      [{ name: "NEXUS-Setup.exe", digest: A }],
      [{ name: "NEXUS-Setup.exe", digest: `sha256:${A.toUpperCase()}` }],
      ["NEXUS-Setup.exe"],
    );
    expect(result.problems).toEqual([]);
    expect(result.rows).toEqual([{ name: "NEXUS-Setup.exe", expected: A, actual: A, equal: true }]);
    expect(normalizeDigest(` SHA256:${B} `)).toBe(B);
  });

  it("fails closed on mismatch, missing assets, and missing GitHub digests", () => {
    const mismatch = compareAssetDigests(
      [{ name: "NEXUS-Setup.exe", digest: A }],
      [{ name: "NEXUS-Setup.exe", digest: `sha256:${B}` }],
      ["NEXUS-Setup.exe"],
    );
    expect(mismatch.problems[0]).toContain("uyuşmuyor");
    expect(mismatch.rows[0].equal).toBe(false);

    const missing = compareAssetDigests(
      [{ name: "NEXUS-mac.dmg", digest: A }],
      [],
      ["NEXUS-mac.dmg"],
    );
    expect(missing.problems[0]).toContain("bulunamadı");

    const noDigest = compareAssetDigests(
      [{ name: "NEXUS-linux.deb", digest: A }],
      [{ name: "NEXUS-linux.deb", digest: null }],
      ["NEXUS-linux.deb"],
    );
    expect(noDigest.problems[0]).toContain("digest alanı yok");
  });

  it("rejects partial, unexpected, and unspecified asset sets even when listed digests match", () => {
    const assets = [
      { name: "NEXUS-linux.AppImage", digest: `sha256:${A}` },
      { name: "NEXUS-linux.deb", digest: `sha256:${B}` },
      { name: "NEXUS-linux.rpm", digest: `sha256:${A}` },
    ];
    const expected = assets.map((asset) => asset.name);
    const partial = compareAssetDigests([{ name: "NEXUS-linux.deb", digest: B }], assets, expected);
    expect(partial.problems.some((problem) => problem.includes("manifestte eksik"))).toBe(true);

    const unexpected = compareAssetDigests(
      [
        { name: "NEXUS-linux.deb", digest: B },
        { name: "NEXUS-mac.dmg", digest: A },
      ],
      assets,
      ["NEXUS-linux.deb"],
    );
    expect(
      unexpected.problems.some((problem) => problem.includes("beklenen asset listesinde yok")),
    ).toBe(true);

    const unspecified = compareAssetDigests([{ name: "NEXUS-linux.deb", digest: B }], assets, []);
    expect(unspecified.problems[0]).toContain("listesi boş");
  });

  it("parses the required expected asset list from comma-separated CLI input", () => {
    const args = parseArgs([
      "--repo",
      "Enard52/nexus-releases",
      "--tag",
      "v1.0.76",
      "--sums",
      "dist/SHA256SUMS-Linux.txt",
      "--expect",
      "NEXUS-linux.AppImage,NEXUS-linux.deb,NEXUS-linux.rpm",
    ]);
    expect(args.expectedNames).toEqual([
      "NEXUS-linux.AppImage",
      "NEXUS-linux.deb",
      "NEXUS-linux.rpm",
    ]);
  });

  it("wires the Actions prepare output and fail-closed immutable publish guards", () => {
    const workflow = readFileSync(
      resolve(process.cwd(), ".github/workflows/desktop-release.yml"),
      "utf8",
    );
    expect(workflow).toContain("existed: ${{ steps.release.outputs.existed }}");
    expect(workflow.match(/needs\.prepare\.outputs\.existed != 'true'/g)).toHaveLength(2);
    expect(workflow).toContain('case "$EXISTED" in');
    expect(workflow.indexOf("Yayın hedefini doğrula")).toBeLessThan(
      workflow.indexOf("Sürümü oluştur ya da var olanı doğrula"),
    );
    expect(workflow).not.toContain("macOS paketlerini sürüme ekle (elle onarım)");
    expect(workflow).toContain('gh api --include "repos/$REPO/releases/tags/$TAG"');
    expect(workflow).toContain('if [ "$http_status" = "404" ]; then return 2; fi');
    expect(workflow).toContain('echo "existed=$existed" >> "$GITHUB_OUTPUT"');
    expect(workflow).not.toContain("grep -Eq 'HTTP 404|Not Found'");
    expect(workflow).toContain('.assets | all(.[]; (.name? | type == "string"))');
    expect(workflow).toContain('error("invalid release schema")');
    expect(workflow).toContain('jq -e -r \'if (type == "object"');
    expect(workflow).toContain("''|*[!0-9]*");
  });
});
