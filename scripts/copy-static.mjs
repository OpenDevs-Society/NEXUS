// Keep the historical public/ preview path in sync with the production generator.
// Only published files belong in this copy. Local cloud settings and APKs stay out.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, lstatSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const src = join(root, "www", "public");
const out = join(root, "public");
const version = JSON.parse(readFileSync(join(root, "desktop/package.json"), "utf8")).version;
const manifest = JSON.parse(readFileSync(join(src, "downloads/current.json"), "utf8"));
if (manifest.version !== version || !readFileSync(join(src, "index.html"), "utf8").includes(version)) {
  throw new Error("Site, download manifest and desktop versions must match");
}

const files = execFileSync("git", ["ls-files", "-z", "--", "."], { cwd: src, encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
if (!files.includes("index.html") || !files.includes("assets/site.js")) {
  throw new Error("Missing tracked site files");
}

const dirs = new Set();
function ensureDirectory(dir) {
  if (dirs.has(dir)) return;
  if (dir !== out) ensureDirectory(dirname(dir));
  if (!existsSync(dir)) mkdirSync(dir);
  if (!lstatSync(dir).isDirectory()) throw new Error("Invalid output directory: " + dir);
  dirs.add(dir);
}

for (const file of files) {
  if (/(^|\/)cloud-config\.js$/i.test(file)) throw new Error("Local config in published files");
  const source = join(src, file);
  const target = join(out, file);
  ensureDirectory(dirname(target));
  if (!lstatSync(source).isFile() || (existsSync(target) && !lstatSync(target).isFile())) {
    throw new Error("Expected regular file: " + file);
  }
  copyFileSync(source, target);
}
console.log("Local site v" + version + " in public/ (" + files.length + " files)");
