#!/usr/bin/env node
// `cap sync` copies the complete webDir, including www/public (the generated
// marketing site). Native shells need the app and Capacitor's cordova files,
// not a second copy of that site under native public/public. Remove only the
// two exact generated nested directories and verify that native output exists.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGETS = {
  android: {
    marketing: "android/app/src/main/assets/public/public",
    required: [
      "android/app/src/main/assets/capacitor.config.json",
      "android/app/src/main/assets/capacitor.plugins.json",
      "android/app/src/main/assets/public/cordova.js",
      "android/app/src/main/assets/public/cordova_plugins.js",
      "android/app/src/main/res/xml/config.xml",
    ],
  },
  ios: {
    marketing: "ios/App/App/public/public",
    required: [
      "ios/App/App/capacitor.config.json",
      "ios/App/App/config.xml",
      "ios/App/CapApp-SPM/Package.swift",
      "ios/App/App/public/cordova.js",
      "ios/App/App/public/cordova_plugins.js",
    ],
  },
};

function countFiles(directory) {
  if (!fs.existsSync(directory)) return 0;
  return fs.readdirSync(directory, { withFileTypes: true }).reduce((total, entry) => {
    const target = path.join(directory, entry.name);
    return total + (entry.isDirectory() ? countFiles(target) : entry.isFile() ? 1 : 0);
  }, 0);
}

const requested = process.argv.slice(2);
const selected = requested.length ? requested : Object.keys(TARGETS);
for (const name of selected) {
  const target = TARGETS[name];
  if (!target) throw new Error(`Unknown native platform: ${name}`);
  const marketing = path.join(ROOT, target.marketing);
  const removed = countFiles(marketing);
  fs.rmSync(marketing, { recursive: true, force: true });
  const missing = target.required.filter((file) => !fs.existsSync(path.join(ROOT, file)));
  if (missing.length) throw new Error(`${name}: missing native output: ${missing.join(", ")}`);
  if (fs.existsSync(marketing)) throw new Error(`${name}: marketing directory still exists`);
  console.log(`${name}: removed ${removed} generated marketing files; native output verified`);
}
