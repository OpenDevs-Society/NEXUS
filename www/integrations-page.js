lucide.createIcons();

function showIntegrationsToast(msg) {
  if (typeof window.nexusToast === "function") window.nexusToast(msg, { type: "info" });
}

function focusCatalogSearch() {
  const input = document.getElementById("catalog-search");
  if (!input) return;
  input.focus();
  input.select();
}

// Gömülü mod: pair.html içinde iframe olarak gösterilince kendi başlığını gizle
if (new URLSearchParams(location.search).has("embed")) {
  var _ih = document.getElementById("int-header");
  if (_ih) _ih.classList.add("hidden");
}

// ---- Tam 1:1 NEXUS Katalog Verisi (Tuya Referanslı) ----
// Katalog yalnızca NEXUS'un gerçekten bağlanabildiği cihaz türlerini gösterir (supported-devices.js tek kaynaktır).
// Eskiden burada 2000 satırlık genel bir ürün listesi vardı; aynı görsel birden çok kategoride tekrarlanıyordu.
// Artık her cihaz türü tek bir kutucuk olarak, tek sayfada, kategori başlıklarının altında listelenir.
function escapeCatalogHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeCatalogText(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

var CATALOG_FUNCTION_IMAGE = {
  "control-double-wall-switch.png": "control-single-wall-switch.png",
  "control-triple-wall-switch.png": "control-single-wall-switch.png",
  "control-four-gang-switch.png": "control-single-wall-switch.png",
  "control-touch-switch.png": "control-single-wall-switch.png",
  "security-motion-sensor.png": "generic-motion-sensor.png",
};
function catalogFunctionImage(file) {
  return CATALOG_FUNCTION_IMAGE[file] || file;
}

var catalogImageVersion = "20261031-products-11";
function catalogTileHtml(item, groupTitle) {
  var safe = escapeCatalogHtml(item.n);
  var safeGroup = escapeCatalogHtml(groupTitle || "Genel");
  var image = catalogFunctionImage(item.img || "generic-smart-hub.png");
  var imageVersion = catalogImageVersion;
  return `<button type="button" class="product-tile product-card text-left active:scale-[0.98] transition-transform cursor-pointer group" data-catalog-action="pair" data-device-name="${safe}">
    <div class="product-image-stage"><img src="assets/products/${image}?v=${imageVersion}" data-file="${image}" alt="${safe}" class="catalog-img object-contain transition-transform duration-300 group-active:scale-95" loading="lazy" data-image-fallback="assets/products/generic-smart-hub.png?v=${imageVersion}" /></div>
    <div class="px-1 pt-1 flex min-h-[30px] flex-col items-center justify-start"><span class="product-name">${safe}</span><span class="product-category-pill">${safeGroup}</span></div>
  </button>`;
}

function catalogGroupHtml(title, items) {
  if (!items.length) return "";
  return (
    '<section class="mb-9">' +
    '<h2 class="catalog-heading mb-4 text-lg font-black text-slate-900">' +
    escapeCatalogHtml(title) +
    "</h2>" +
    '<div class="product-grid">' +
    items
      .map(function (item) {
        return catalogTileHtml(item, title);
      })
      .join("") +
    "</div>" +
    "</section>"
  );
}

var MATRIX_CATEGORIES = [
  "Aydınlatma",
  "Priz ve Enerji",
  "Anahtar ve Röle",
  "Perde ve Panjur",
  "Sensörler",
  "İklimlendirme",
  "Kamera ve Kilit",
  "Diğer Cihazlar",
];

var MATRIX_TYPES = [
  [/kamera/, "Kamera", "Kamera ve Kilit"],
  [/kilit/, "Akıllı Kilit", "Kamera ve Kilit"],
  [/perde/, "Perde Motoru", "Perde ve Panjur"],
  [/priz|plug/, "Akıllı Priz", "Priz ve Enerji"],
  [/anahtar/, "Akıllı Anahtar", "Anahtar ve Röle"],
  [/4 kanalli/, "Röle", "Anahtar ve Röle"],
  [/role paneli/, "Çoklu Röle", "Anahtar ve Röle"],
  [/role|\b1pm\b/, "Röle", "Anahtar ve Röle"],
  [/hareket|motion/, "Hareket Sensörü", "Sensörler"],
  [/kapi|door/, "Kapı ve Pencere Sensörü", "Sensörler"],
  [/su baskin|su sizinti|flood/, "Su Baskını Sensörü", "Sensörler"],
  [/duman|smoke/, "Duman Dedektörü", "Sensörler"],
  [/gaz ve co/, "Gaz ve CO Dedektörü", "Sensörler"],
  [/hava sensoru|hava kalitesi/, "Hava Kalitesi Sensörü", "Sensörler"],
  [/sicaklik/, "Sıcaklık ve Nem Sensörü", "Sensörler"],
  [/termostat|klima/, "Termostat / Klima", "İklimlendirme"],
  [/\bfan\b/, "Fan", "İklimlendirme"],
  [/nemlendirici/, "Nemlendirici", "İklimlendirme"],
  [/serit|rgbw/, "LED Şerit / Işık Paneli", "Aydınlatma"],
  [/tavan lambasi/, "Tavan Lambası", "Aydınlatma"],
  [/masa lambasi/, "Masa Lambası", "Aydınlatma"],
  [/dimmer/, "Dimmer", "Aydınlatma"],
  [/panel/, "LED Şerit / Işık Paneli", "Aydınlatma"],
  [/ampul|bulb|isik/, "Akıllı Ampul", "Aydınlatma"],
  [/medya/, "TV / Bilgisayar", "Diğer Cihazlar"],
  [/wake|\bpc\b/, "TV / Bilgisayar", "Diğer Cihazlar"],
  [/robot supurge/, "Robot Süpürge", "Diğer Cihazlar"],
];

// Genel tür adı → kategori, yetenekler ve görsel (tıklanınca ağda aynı türdeki cihaz aranır).
var MATRIX_GENERIC = {};

function matrixTypeOf(m) {
  var name = normalizeCatalogText(m.name || "");
  for (var i = 0; i < MATRIX_TYPES.length; i++) {
    if (MATRIX_TYPES[i][0].test(name))
      return { name: MATRIX_TYPES[i][1], category: MATRIX_TYPES[i][2] };
  }
  return { name: m.name, category: "Diğer Cihazlar" };
}

function supportedMatrixCategory() {
  var groups =
    typeof nexusVisibleSupportedDevices === "function" ? nexusVisibleSupportedDevices() : [];
  var byCategory = {};
  var byType = {};
  groups.forEach(function (g) {
    (g.models || []).forEach(function (m) {
      var t = matrixTypeOf(m);
      var item = byType[t.name];
      if (!item) {
        item = byType[t.name] = { n: t.name, img: m.img, nx: 1, q: "", caps: m.caps || [] };
        (byCategory[t.category] = byCategory[t.category] || []).push(item);
      }
      // Türün en zengin yetenekli modeli görseli ve yetenekleri belirler (ör. renkli ampul).
      if ((m.caps || []).length > item.caps.length) {
        item.caps = m.caps;
        item.img = m.img;
      }
      item.q += " " + m.name;
    });
  });
  var out = [];
  MATRIX_CATEGORIES.forEach(function (cat) {
    if (!byCategory[cat]) return;
    byCategory[cat].forEach(function (item) {
      MATRIX_GENERIC[item.n] = { caps: item.caps.slice(), img: item.img };
    });
    out.push({ title: cat, items: byCategory[cat] });
  });
  return out;
}

// Tek sayfa: kategori menüsü yok; her tür bir kez, kategorisinin altında görünür.
function getVisibleCatalog() {
  return supportedMatrixCategory();
}

// Masaüstü sol kategori filtresi: arama sonucundaki kategoriler ve sayıları; "Tümü" filtreyi kaldırır.
// Telefonda üstte yatay kayan çip şeridi, masaüstünde solda sabit dikey kategori menüsü olarak çalışır.
var catalogActiveCat = null;
function renderCatalogCats(groups) {
  var main = document.getElementById("catalog-main");
  if (!main) return;
  var nav = document.getElementById("catalog-cats");
  if (!nav) {
    nav = document.createElement("nav");
    nav.id = "catalog-cats";
    nav.className = "nx-cat-nav";
    nav.setAttribute("aria-label", "Kategoriler");
    main.insertBefore(nav, main.firstChild);
    nav.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button[data-cat]") : null;
      if (!btn) return;
      catalogActiveCat = btn.getAttribute("data-cat") || null;
      renderCatalogContent();
      var cur = nav.querySelector("button.is-active");
      if (cur && nav.scrollWidth > nav.clientWidth && typeof nav.scrollTo === "function") {
        nav.scrollTo({
          left: Math.max(0, cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2),
          behavior: "smooth",
        });
      }
    });
  }
  if (catalogActiveCat && !groups.some(function (g) { return g.title === catalogActiveCat; })) catalogActiveCat = null;
  var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);
  var prevScroll = nav.scrollLeft;
  function item(cat, label, n) {
    var on = (cat || null) === catalogActiveCat;
    return '<button type="button" data-cat="' + escapeCatalogHtml(cat) + '"' + (on ? ' aria-current="true" class="is-active"' : "") + ">" +
      "<span>" + escapeCatalogHtml(label) + '</span><span class="nx-cat-nav__n">' + n + "</span></button>";
  }
  nav.innerHTML = item("", "Tümü", total) + groups.map(function (g) { return item(g.title, g.title, g.items.length); }).join("");
  if (prevScroll > 0) nav.scrollLeft = prevScroll;
}

function renderCatalogContent() {
  var content = document.getElementById("catalog-content");
  if (!content) return;
  var query = normalizeCatalogText(
    ((document.getElementById("catalog-search") || {}).value || "").trim(),
  );
  var groups = getVisibleCatalog()
    .map(function (g) {
      return {
        title: g.title,
        items: g.items.filter(function (it) {
          return !query || normalizeCatalogText(it.n + " " + (it.q || "")).indexOf(query) !== -1;
        }),
      };
    })
    .filter(function (g) {
      return g.items.length;
    });
  renderCatalogCats(groups);
  if (catalogActiveCat && groups.some(function (g) { return g.title === catalogActiveCat; })) {
    groups = groups.filter(function (g) { return g.title === catalogActiveCat; });
  }
  content.innerHTML = groups.length
    ? groups
        .map(function (g) {
          return catalogGroupHtml(g.title, g.items);
        })
        .join("")
    : '<div class="px-6 py-16 text-center"><p class="text-sm font-medium text-slate-500 dark:text-slate-300">' +
      (query
        ? "Aramanla eşleşen cihaz bulunamadı."
        : "Bu uygulamada eklenebilen cihaz türü bulunamadı.") +
      "</p></div>";
  content.scrollTop = 0;
}

function openCodeModal() {
  window.location.href = "nexus-setup-code.html";
}

function closeCodeModal() {
  const modal = document.getElementById("code-modal");
  const content = document.getElementById("code-modal-content");
  content.classList.remove("scale-100");
  content.classList.add("scale-95");
  setTimeout(() => {
    modal.classList.add("hidden");
    document.getElementById("setup-code-input").value = "";
  }, 200);
}

function submitCode() {
  const input = document.getElementById("setup-code-input").value;
  if (input.length < 4) {
    showIntegrationsToast("Lütfen geçerli bir kod girin.");
    return;
  }
  closeCodeModal();
  setTimeout(() => {
    window.location.href = "nexus-setup-code.html";
  }, 150);
}

// Cihaza özel tarama: seçilen ürünü ağda arar (aynı protokol / aynı tür), bulursa gerçek adresiyle ekler.
// Bulamazsa kullanıcı onaylarsa cihaz yine de ürün görseliyle eklenir.
var _search = null;

function catalogKindOf(caps) {
  caps = caps || [];
  if (caps.indexOf("brightness") !== -1 || caps.indexOf("color") !== -1) return "light";
  if (caps.indexOf("energy") !== -1) return "plug";
  if (caps.indexOf("switch") !== -1) return "switch";
  return "";
}

function catalogMatches(info, resolved, name) {
  if (!info) return false;
  if (info.kind === "bridge") return !!resolved.protocol && resolved.protocol === info.protocol;
  if (resolved.protocol && resolved.protocol !== "unknown")
    return resolved.protocol === info.protocol;
  var want = catalogKindOf(resolved.caps);
  var label =
    String(info.name || "").toLocaleLowerCase("tr-TR") +
    " " +
    String(info.model || "").toLocaleLowerCase("tr-TR");
  var tokens = String(name || "")
    .toLocaleLowerCase("tr-TR")
    .split(/\s+/)
    .filter(function (t) {
      return t.length > 3;
    });
  if (
    tokens.some(function (t) {
      return label.indexOf(t) !== -1;
    })
  )
    return true;
  return !!want && info.kind === want;
}

function makePairedEntry(s, found) {
  // Katalogdan eklenen cihaz henüz gerçekten bağlanmadı; bağlantı (host) yoksa "bağlı" denmez.
  const entry = {
    id: "catalog-" + encodeURIComponent(s.safeName),
    name: s.safeName,
    icon: "cpu",
    room: "Katalog · bağlı değil",
  };
  entry.protocol = s.resolved.protocol;
  entry.brand = s.resolved.brand;
  entry.caps = s.resolved.caps;
  entry.img = s.resolved.img;
  if (s.tileFile) entry.img = s.tileFile;
  if (found) {
    const host = /^https?:\/\//.test(found.host) ? found.host : "http://" + found.host;
    entry.id = ("lan-" + host).replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    entry.host = host;
    entry.protocol = found.protocol;
    entry.kind = found.kind;
    entry.model = found.model;
    entry.endpointId = found.endpointId != null ? found.endpointId : 0;
    entry.entity = found.entity || null;
    if (found.caps) entry.caps = found.caps;
    entry.room = "Yerel ağ";
  }
  return entry;
}

function savePairedEntry(entry) {
  const paired = getPairedDevices();
  if (
    !paired.some(
      (d) =>
        d &&
        (d.name === entry.name || (entry.host && d.host === entry.host && d.name === entry.name)),
    )
  ) {
    paired.push(entry);
    nexusSetItem("nexusPairedDevices", JSON.stringify(paired));
    if (window.nexusCloud) window.nexusCloud.notifyLocalChange();
  }
}

function searchAndPairDevice(el, deviceName) {
  const safeName = (deviceName || "Yeni cihaz").trim();
  const groupTitle = nexusSrcText(el && el.querySelector(".product-category-pill"));
  // Desteklenen cihaz türleri markasızdır: ağda aynı türdeki (desteklenen protokolden) cihaz aranır.
  const generic = MATRIX_GENERIC[safeName];
  const resolved = generic
    ? { protocol: "unknown", brand: "", caps: generic.caps.slice(), img: generic.img }
    : typeof nexusResolveDevice === "function"
      ? nexusResolveDevice(safeName, groupTitle)
      : { protocol: "unknown", brand: "", caps: ["other"], img: "generic-smart-hub.png" };
  const tileImg = el && el.querySelector("img");
  const tileFile = tileImg ? tileImg.getAttribute("data-file") || "" : "";
  const s = {
    safeName: safeName,
    resolved: resolved,
    tileFile: tileFile,
    stop: false,
    found: null,
    done: false,
  };
  if (_search) _search.stop = true;
  _search = s;

  const overlay = document.getElementById("loading-overlay");
  overlay.classList.add("flex");
  document.getElementById("loading-spinner").classList.remove("hidden");
  document.getElementById("loading-notfound").classList.add("hidden");
  document.getElementById("loading-notfound").classList.remove("flex");
  document.getElementById("loading-title").textContent = safeName + " aranıyor…";
  document.getElementById("loading-sub").textContent =
    "Wi-Fi ağındaki cihazlar taranıyor. Cihazın açık olduğundan emin ol.";

  const finishSearch = function () {
    if (s.done || _search !== s) return;
    s.done = true;
    if (s.found) {
      // Köprüler (Hue, Home Assistant) kullanıcı onayı gerektirir: eşleştirme ekranı devralır.
      if (s.found.kind === "bridge") {
        window.location.href =
          "nexus-pair.html?host=" +
          encodeURIComponent(String(s.found.host).replace(/^https?:\/\//, ""));
        return;
      }
      savePairedEntry(makePairedEntry(s, s.found));
      navigateAfterPair();
      return;
    }
    if (s.cancelled) return;
    document.getElementById("loading-spinner").classList.add("hidden");
    const nf = document.getElementById("loading-notfound");
    nf.classList.remove("hidden");
    nf.classList.add("flex");
    if (window.lucide) lucide.createIcons();
  };

  const canAutoScan = !!(
    window.nexusLan &&
    window.nexusLan.autoScan &&
    window.nexusLan.usingNativeTransport &&
    window.nexusLan.usingNativeTransport()
  );
  const nfTitle = document.getElementById("loading-notfound-title");
  const nfDesc = document.getElementById("loading-notfound-desc");
  if (!canAutoScan) {
    if (nfTitle) nfTitle.textContent = "Otomatik Tarama Kullanılamıyor";
    if (nfDesc) {
      nfDesc.textContent =
        "Tarayıcıda otomatik Wi-Fi taraması yapılamaz. Cihazı kurulum koduyla ya da Cihaz Ekle ekranından manuel IP girerek ekleyebilirsin.";
    }
    s.done = true;
    document.getElementById("loading-spinner").classList.add("hidden");
    const nf = document.getElementById("loading-notfound");
    nf.classList.remove("hidden");
    nf.classList.add("flex");
    if (window.lucide) lucide.createIcons();
    return;
  }
  if (nfTitle) nfTitle.textContent = "Cihaz Bulunamadı";
  if (nfDesc) {
    nfDesc.textContent =
      "Ağda bu cihaz bulunamadı. Cihazı Wi-Fi'a bağlayıp tekrar dene; bağlanmadan ana sayfaya eklenmez.";
  }
  const taken = {};
  getPairedDevices().forEach(function (d) {
    if (d && d.host) taken[d.host] = 1;
  });
  const limit = setTimeout(function () {
    s.stop = true;
  }, 12000);
  window.nexusLan
    .autoScan({
      shouldStop: function () {
        return s.stop;
      },
      onFound: function (info) {
        const host = /^https?:\/\//.test(info.host) ? info.host : "http://" + info.host;
        if (!s.found && !taken[host] && catalogMatches(info, resolved, safeName)) {
          s.found = info;
          s.stop = true;
        }
      },
    })
    .catch(function () {})
    .then(function () {
      clearTimeout(limit);
      finishSearch();
    });
}

function cancelDeviceSearch() {
  if (_search) {
    _search.stop = true;
    _search.cancelled = true;
    _search.done = true;
  }
  hideOverlay();
}

function hideOverlay() {
  if (_search) _search.stop = true;
  var _ov = document.getElementById("loading-overlay");
  _ov.classList.remove("flex");
}

function processProductImage(img) {
  img.dataset.processed = "true";
}

function makeImagesTransparent() {
  document.querySelectorAll(".product-tile img").forEach(function (img) {
    if (img.complete) processProductImage(img);
    else img.addEventListener("load", function () { processProductImage(img); }, { once: true });
  });
}

window.refreshProductImageTransparency = makeImagesTransparent;
window.addEventListener("load", function () { setTimeout(makeImagesTransparent, 200); });

document.addEventListener("click", function (event) {
  var action = event.target.closest ? event.target.closest("[data-integration-action]") : null;
  if (action) {
    var name = action.getAttribute("data-integration-action");
    if (name === "back") {
      event.preventDefault();
      if (window.history.length > 1) window.history.back(); else window.location.href = "nexus-home.html";
    } else if (name === "focus-search") focusCatalogSearch();
    else if (name === "cancel-code") closeCodeModal();
    else if (name === "submit-code") submitCode();
    else if (name === "cancel-search") cancelDeviceSearch();
    else if (name === "close-search") hideOverlay();
    else if (name === "setup-code") { hideOverlay(); window.location.href = "nexus-setup-code.html"; }
    else if (name === "add-device") { hideOverlay(); window.location.href = "nexus-pair.html"; }
    return;
  }
  var tile = event.target.closest ? event.target.closest('[data-catalog-action="pair"]') : null;
  if (tile) searchAndPairDevice(tile, tile.getAttribute("data-device-name"));
});

var catalogContent = document.getElementById("catalog-content");
if (catalogContent) {
  catalogContent.addEventListener("error", function (event) {
    var img = event.target;
    if (!img || img.tagName !== "IMG") return;
    var fallback = img.getAttribute("data-image-fallback");
    if (fallback !== "assets/products/generic-smart-hub.png?v=" + catalogImageVersion) return;
    img.removeAttribute("data-image-fallback");
    img.src = "assets/products/generic-smart-hub.png?v=" + catalogImageVersion;
  }, true);
}

function getPairedDevices() {
  let devices = [];
  try {
    devices = JSON.parse(nexusGetItem("nexusPairedDevices") || "[]");
  } catch (error) {}
  return Array.isArray(devices) ? devices : [];
}

function navigateAfterPair() {
  const target = "nexus-home.html";
  if (window.top && window.top !== window) {
    window.top.location.href = target;
    return;
  }
  window.location.href = target;
}

var _catalogSearchEl = document.getElementById("catalog-search");
var _catalogClearBtn = document.getElementById("catalog-search-clear");
function syncCatalogClear() {
  if (!_catalogClearBtn || !_catalogSearchEl) return;
  var has = !!_catalogSearchEl.value;
  _catalogClearBtn.classList.toggle("hidden", !has);
  _catalogClearBtn.classList.toggle("flex", has);
}
if (_catalogSearchEl) {
  _catalogSearchEl.addEventListener("input", function () {
    renderCatalogContent();
    syncCatalogClear();
  });
}
if (_catalogClearBtn && _catalogSearchEl) {
  _catalogClearBtn.addEventListener("click", function () {
    _catalogSearchEl.value = "";
    renderCatalogContent();
    syncCatalogClear();
    _catalogSearchEl.focus();
  });
}
syncCatalogClear();
renderCatalogContent();
makeImagesTransparent();
