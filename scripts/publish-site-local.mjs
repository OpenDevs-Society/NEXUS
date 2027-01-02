#!/usr/bin/env node
// Publish the same main commit and Cloudflare build as the push workflow.
// No local credentials or untracked files are copied into a public repository.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const cwd = resolve(import.meta.dirname, "..");
const run = (tool, ...args) => execFileSync(tool, args, { cwd, encoding: "utf8" }).trim();
const repo = "OpenDevs-Society/NEXUS";
const head = run("git", "rev-parse", "HEAD");
const main = run("gh", "api", "repos/" + repo + "/commits/main", "--jq", ".sha");
if (head !== main || run("git", "status", "--porcelain", "--untracked-files=no")) {
  throw new Error("Yayın için yerel değişiklikleri tamamlayıp main ile eşitleyin.");
}
console.log("Cloudflare Pages", head.slice(0, 8));
console.log(run("gh", "workflow", "run", "web-deploy.yml", "-R", repo, "--ref", "main"));
