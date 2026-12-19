// site-build.mjs tx()/nxU() anahtarlarıyla scripts/site-ui/*.json sözlüklerini senkronlar.
// - Kodda olmayan anahtarlar sözlüklerden silinir.
// - Kodda olup sözlükte olmayan anahtarlar İngilizce kaynak metinle eklenir
//   (site zaten çeviri yoksa İngilizce gösterir; test %40 kuralına takılmama kontrolü ayrıca yapılır).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { extractKeys, UI_DIR } from "./site-ui.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const keys = new Set([...extractKeys().server, ...extractKeys().client]);

let totalAdded = 0;
let totalRemoved = 0;
for (const f of fs.readdirSync(UI_DIR).filter((n) => n.endsWith(".json") && !n.startsWith("_"))) {
  const p = path.join(UI_DIR, f);
  const d = JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
  let added = 0;
  let removed = 0;
  for (const k of Object.keys(d)) {
    if (!keys.has(k)) {
      delete d[k];
      removed++;
    }
  }
  for (const k of keys) {
    if (!(k in d)) {
      d[k] = k; // İngilizce kaynak metin; çeviri gelene kadar İngilizce gösterilir.
      added++;
    }
  }
  if (added || removed) {
    fs.writeFileSync(p, JSON.stringify(d, null, 2) + "\n", "utf8");
    console.log(`${f}: +${added} -${removed}`);
    totalAdded += added;
    totalRemoved += removed;
  }
}
console.log(`TOPlam: +${totalAdded} -${totalRemoved} (anahtar sayısı: ${keys.size})`);
