// www/css/tailwind.css (derleme çıktısı) kök css/ kopyasıyla aynı kalmalı:
// sync-www.mjs, css/ klasörünü www/css/ altına kopyalar; kopyalar ayrışırsa
// eski çıktı yeniyi ezer (2026-12-15'te yakalandı). Bu betik iki kopyayı eşitler.
import { copyFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(ROOT, "www", "css", "tailwind.css");
const dst = join(ROOT, "css", "tailwind.css");
if (!existsSync(src)) {
  console.error("tailwind çıktısı yok, önce build:tailwind çalıştırın");
  process.exit(1);
}
copyFileSync(src, dst);
console.log("css/tailwind.css guncellendi (www kopyasindan)");
