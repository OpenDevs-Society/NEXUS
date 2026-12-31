// electron-builder calls afterPack on the combined .app before signing and publishing.
const path = require("node:path");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const pkg = require("../package.json");

function verifyResources(resources) {
  const { extractFile } = require("@electron/asar");
  const entry = path.join(resources, "app.asar");
  const read = (archive, file) => extractFile(archive, file).toString("utf8");
  const manifest = (archive) => JSON.parse(read(archive, "package.json"));
  const main = manifest(entry).main;
  // Identical bundles share app.asar. Otherwise @electron/universal uses a
  // launcher plus one archive per architecture. Both payloads must be valid.
  const archives = [entry];
  if (main === "index.js") {
    if (!read(entry, main).trim()) throw new Error("Empty universal launcher");
    archives.splice(0, 1, path.join(resources, "app-x64.asar"), path.join(resources, "app-arm64.asar"));
  }
  for (const archive of archives) {
    const metadata = manifest(archive);
    if (metadata.main !== pkg.main || metadata.version !== pkg.version) {
      throw new Error("Unexpected NEXUS entry point or version in " + archive);
    }
    execFileSync(process.execPath, [path.resolve(__dirname, "../../scripts/verify-desktop-payload.mjs"), "--asar", archive], {
      stdio: "inherit",
    });
    for (const file of ["main.cjs", "preload.cjs", "app/cloud-sync.js", "app/login-page.js"]) {
      if (!extractFile(archive, file).equals(fs.readFileSync(path.resolve(__dirname, "..", file)))) {
        throw new Error("Unexpected application content in " + archive + " / " + file);
      }
    }
  }
}

module.exports = function afterPack({ electronPlatformName, appOutDir }) {
  if (electronPlatformName !== "darwin") return;
  verifyResources(path.join(appOutDir, pkg.productName + ".app", "Contents", "Resources"));
};

if (require.main === module) verifyResources(path.resolve(process.argv[2]));
