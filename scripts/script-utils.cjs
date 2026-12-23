// Geliştirme betiklerinin (yerel sunucu, denetim araçları) ortak güvenlik yardımcıları.
const path = require("node:path");

/**
 * İstek yolunu `root` içindeki bir dosya yoluna çevirir; kök dışına çıkan yol (`..`, `%2e%2e`,
 * ters eğik çizgi) için null döner. null ile dosya okumak hata verdiğinden çağıran 404 yollar.
 */
function insideRoot(root, urlPath) {
  const base = path.resolve(root);
  const full = path.resolve(base, "." + path.posix.normalize("/" + urlPath));
  if (!full.startsWith(base + path.sep)) return null;
  return full;
}

/** Deseni, metinde hiç eşleşme kalmayana dek siler (tek geçişte iç içe etiket geride kalabilir). */
function removeAll(text, pattern, replacement = "") {
  let previous;
  do {
    previous = text;
    text = text.replace(pattern, replacement);
  } while (text !== previous);
  return text;
}

module.exports = { insideRoot, removeAll };
