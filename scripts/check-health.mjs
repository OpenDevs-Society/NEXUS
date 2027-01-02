// Basit sağlık denetimi: site, yapay zekâ çalışanı, Supabase ve son sürüm dosyaları cevap veriyor mu?
// Kullanım: node scripts/check-health.mjs   (herhangi biri başarısızsa çıkış kodu 1)
import { readFileSync } from "node:fs";
import { compareAssetDigests, parseChecksums } from "./verify-release-digests.cjs";

const version = JSON.parse(
  readFileSync(new URL("../desktop/package.json", import.meta.url)),
).version;
const repo = "Enard52/nexus-releases";
const sums = {
  "SHA256SUMS-Windows.txt": ["NEXUS-Setup.exe"],
  "SHA256SUMS-macOS.txt": ["NEXUS-mac.zip", "NEXUS-mac.dmg"],
  "SHA256SUMS-Linux.txt": ["NEXUS-linux.AppImage", "NEXUS-linux.deb", "NEXUS-linux.rpm"],
  "SHA256SUMS-Linux-arm64.txt": [
    "NEXUS-linux-arm64.AppImage",
    "NEXUS-linux-arm64.deb",
    "NEXUS-linux-arm64.rpm",
  ],
  "SHA256SUMS-Android.txt": ["NEXUS-Android.apk"],
  "NEXUS-Android.apk.sha256.txt": ["NEXUS-Android.apk"],
  "SHA256SUMS-iOS.txt": ["NEXUS-ios-unsigned.ipa"],
};
const files = new Set([
  ...Object.keys(sums),
  ...Object.values(sums).flat(),
  "latest.yml",
  "latest-linux.yml",
  "latest-linux-arm64.yml",
  "latest-mac.yml",
  "NEXUS-Setup.exe.blockmap",
  "NEXUS-mac.dmg.blockmap",
  "NEXUS-mac.zip.blockmap",
]);
const CHECKS = [
  ["Site", "https://nexus-smarthome.pages.dev/"],
  ["AI çalışanı", "https://nexus-ai.nexus-smarthome.workers.dev", [200, 204], "OPTIONS"],
  ["Supabase", "https://flbctyolowzcizwwzbke.supabase.co/auth/v1/health", [200, 401]],
];

let failed = 0;
for (const [name, url, okCodes, method = "HEAD"] of CHECKS) {
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    const ok = okCodes ? okCodes.includes(res.status) : res.status < 400;
    if (!ok) failed++;
    console.log((ok ? "OK    " : "HATA  ") + name + " (" + res.status + ")");
  } catch (e) {
    failed++;
    console.log("HATA  " + name + " (" + (e && e.message ? e.message : e) + ")");
  }
}

async function checkDownloads() {
  const metadata = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
    signal: AbortSignal.timeout(15000),
    headers: process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {},
  });
  if (!metadata.ok) throw new Error(`GitHub API: ${metadata.status}`);
  const { tag_name: tag, assets } = await metadata.json();
  if (tag !== `v${version}`) throw new Error(`Sürüm: ${tag}, beklenen: v${version}`);

  for (const name of files) {
    try {
      const asset = assets.find((a) => a.name === name);
      if (!asset || !(asset.size > 0)) throw new Error("dosya yok veya boş");
      const manifest = name.endsWith(".yml");
      const res = await fetch(`https://github.com/${repo}/releases/latest/download/${name}`, {
        method: manifest || sums[name] ? "GET" : "HEAD",
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (
        res.headers.has("content-length") &&
        Number(res.headers.get("content-length")) !== asset.size
      )
        throw new Error("dosya boyutu uyuşmuyor");
      if (manifest) {
        const found = (await res.text()).match(/^version:\s*["']?([^"'\s]+)["']?\s*$/m)?.[1];
        if (found !== version) throw new Error(`sürüm ${found}, beklenen ${version}`);
      } else if (sums[name]) {
        const { entries, problems } = parseChecksums(await res.text());
        problems.push(...compareAssetDigests(entries, assets, sums[name]).problems);
        if (problems.length) throw new Error(problems.join(" "));
      }
      console.log(`OK    ${tag} ${name}`);
    } catch (err) {
      failed++;
      console.error(`HATA  ${name}: ${err.message}`);
    }
  }
}
try {
  await checkDownloads();
} catch (err) {
  failed++;
  console.error("HATA ", err.message);
}
process.exitCode = failed ? 1 : 0;
