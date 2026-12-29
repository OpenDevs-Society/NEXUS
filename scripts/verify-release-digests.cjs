#!/usr/bin/env node
"use strict";

// Yayınlanan binary ile yerel SHA-256 manifestini checksum yüklemesinden ÖNCE karşılaştırır.
// Eski bir release'i yeniden çalıştırırken electron-builder binary upload'ı atlarsa bu gate
// kırmızı olur; böylece yeni derlemenin özeti eski binary'nin üstüne --clobber ile yazılmaz.
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");

function normalizeDigest(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^sha256:/, "");
}

function parseChecksums(text) {
  const entries = [];
  const problems = [];
  const seen = new Set();
  const lines = String(text).split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([0-9a-fA-F]{64})\s+\*?(.+)$/);
    if (!match) {
      problems.push(`Satır ${index + 1}: geçerli SHA-256 kaydı değil.`);
      continue;
    }
    const name = match[2].trim();
    if (!name || name === "." || name === ".." || name.includes("/") || name.includes("\\")) {
      problems.push(`Satır ${index + 1}: güvenli olmayan asset adı.`);
      continue;
    }
    if (seen.has(name)) {
      problems.push(`Satır ${index + 1}: mükerrer asset kaydı: ${name}`);
      continue;
    }
    seen.add(name);
    entries.push({ name, digest: match[1].toLowerCase() });
  }
  if (entries.length === 0) problems.push("Manifest içinde doğrulanacak SHA-256 kaydı yok.");
  return { entries, problems };
}

function compareAssetDigests(entries, assets, expectedNames) {
  const byName = new Map((assets || []).map((asset) => [asset.name, asset]));
  const expected = [
    ...new Set((expectedNames || []).map((name) => String(name).trim()).filter(Boolean)),
  ];
  const entryNames = new Set(entries.map((entry) => entry.name));
  const rows = [];
  const problems = [];
  if (expected.length === 0) problems.push("Doğrulanacak beklenen asset listesi boş.");
  for (const name of expected) {
    if (!name || name === "." || name === ".." || name.includes("/") || name.includes("\\")) {
      problems.push(`Güvenli olmayan beklenen asset adı: ${name}`);
    } else if (!entryNames.has(name)) {
      problems.push(`${name}: manifestte eksik; partial manifest kabul edilmez.`);
    }
  }
  if (expected.length > 0) {
    for (const entry of entries) {
      if (!expected.includes(entry.name))
        problems.push(`${entry.name}: beklenen asset listesinde yok.`);
    }
  }
  for (const entry of entries) {
    const asset = byName.get(entry.name);
    if (!asset) {
      problems.push(`${entry.name}: yayınlanmış asset bulunamadı.`);
      rows.push({ name: entry.name, expected: entry.digest, actual: null, equal: false });
      continue;
    }
    const actual = normalizeDigest(asset.digest);
    if (!/^[0-9a-f]{64}$/.test(actual)) {
      problems.push(`${entry.name}: GitHub asset digest alanı yok veya geçersiz.`);
      rows.push({ name: entry.name, expected: entry.digest, actual: null, equal: false });
      continue;
    }
    const equal = actual === entry.digest;
    if (!equal) {
      problems.push(`${entry.name}: yayınlanan binary digest'i yerel SHA-256 ile uyuşmuyor.`);
    }
    rows.push({ name: entry.name, expected: entry.digest, actual, equal });
  }
  return { rows, problems };
}

function verifyRelease({ repo, tag, sumsPath, expectedNames, release = null }) {
  const parsed = parseChecksums(fs.readFileSync(sumsPath, "utf8"));
  const current =
    release ||
    JSON.parse(
      execFileSync("gh", ["api", `repos/${repo}/releases/tags/${tag}`], {
        encoding: "utf8",
        maxBuffer: 32 * 1024 * 1024,
      }),
    );
  const compared = compareAssetDigests(parsed.entries, current.assets || [], expectedNames);
  return {
    tag: current.tag_name || tag,
    rows: compared.rows,
    problems: [...parsed.problems, ...compared.problems],
  };
}

function parseArgs(argv) {
  const result = { repo: "", tag: "", sumsPath: "", expectedNames: [], help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") result.help = true;
    else if (arg === "--repo") result.repo = argv[++index] || "";
    else if (arg === "--tag") result.tag = argv[++index] || "";
    else if (arg === "--sums") result.sumsPath = argv[++index] || "";
    else if (arg === "--expect") {
      const value = argv[++index] || "";
      result.expectedNames.push(
        ...value
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean),
      );
    } else throw new Error(`Bilinmeyen argüman: ${arg}`);
  }
  return result;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      console.log(
        "Usage: node scripts/verify-release-digests.cjs --repo OWNER/REPO --tag vX.Y.Z --sums PATH --expect NAME[,NAME...]",
      );
      return;
    }
    if (!/^[\w.-]+\/[\w.-]+$/.test(args.repo))
      throw new Error("--repo OWNER/REPO biçiminde olmalı.");
    if (!/^v[0-9A-Za-z._-]+$/.test(args.tag)) throw new Error("--tag vX.Y.Z biçiminde olmalı.");
    if (!args.sumsPath) throw new Error("--sums PATH gerekli.");
    if (args.expectedNames.length === 0)
      throw new Error("--expect NAME[,NAME...] gerekli; partial manifest kabul edilmez.");
    if (new Set(args.expectedNames).size !== args.expectedNames.length)
      throw new Error("--expect listesinde mükerrer asset adı var.");
    const result = verifyRelease(args);
    for (const row of result.rows) {
      console.log(`${row.equal ? "OK   " : "HATA "} ${row.name}`);
    }
    for (const problem of result.problems) console.error(`::error::${problem}`);
    console.log(
      `${result.tag}: ${result.rows.filter((row) => row.equal).length}/${result.rows.length} asset digest'i doğrulandı.`,
    );
    if (result.problems.length > 0) process.exitCode = 1;
  } catch (error) {
    console.error(`::error::${error && error.message ? error.message : error}`);
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { normalizeDigest, parseChecksums, compareAssetDigests, verifyRelease, parseArgs };
