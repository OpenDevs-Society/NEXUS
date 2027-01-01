// NEXUS — Tasarruf stratejileri kullanıcının cihazlarına göre seçilir ve sıralanır (nexus-energy.html, nexus-energy-devices.html).
// Bir strateji yalnızca ona uyan (cihaz türü eşleşen) bir cihaz varsa önerilir; sıralama uygun cihaz sayısına ve
// ölçülebilen güç okumasına (gerçek tasarruf ölçülebilir) göre yapılır. Cihaz yoksa ya da hiçbiri uymuyorsa liste
// dürüst bir boş durum gösterir; sabit örnek strateji gösterilmez.
// Strateji BAŞLIKLARI otomasyon motoruyla (automation-engine.js ENERGY_NIGHT_TITLE) ve kayıtlı etkin haritasıyla
// eşleştiği için değiştirilmez.
(function () {
  var CATALOG = [
    {
      id: "lights-away",
      title: "Evden çıktıktan sonra ışığı otomatik olarak kapat",
      desc: "Evden çıktıktan sonra ışığı otomatik olarak kapatın ve eve döndükten sonra açın.",
      category: "Aydınlatma",
      trigger: "Konum tabanlı",
      icon: "lightbulb-off",
      tint: "bg-[#4C7DFF]/10 text-[#4C7DFF]",
      kinds: ["light"]
    },
    {
      id: "ac-away",
      title: "Kimse yokken klimayı kapat",
      desc: "Evde kimse yokken klimayı otomatik olarak kapatın, gereksiz tüketimi önleyin.",
      category: "Klima",
      trigger: "Konum tabanlı",
      icon: "air-vent",
      tint: "bg-[#22D3EE]/10 text-[#0EA5C4]",
      kinds: ["ac", "thermostat"]
    },
    {
      id: "standby-night",
      title: "Gece bekleme tüketimini kes",
      desc: "Her gün seçtiğin saatte belirlediğin cihazlara kapatma komutu gönderir.",
      category: "Akıllı Priz",
      trigger: "Zamanlama tabanlı",
      icon: "plug-zap",
      tint: "bg-emerald-500/10 text-emerald-600",
      kinds: ["switch", "energy", "media"]
    },
    {
      id: "blinds-sun",
      title: "Güneşli saatlerde perdeleri kapat",
      desc: "Öğlen güneşinde perdeleri kapatarak iç ortamın ısınmasını ve klima yükünü azaltın.",
      category: "Perde",
      trigger: "Zamanlama tabanlı",
      icon: "blinds",
      tint: "bg-amber-500/10 text-amber-600",
      kinds: ["curtain", "blind", "cover", "shade"]
    },
    {
      id: "thermostat-sleep",
      title: "Uyku saatinde sıcaklığı düşür",
      desc: "Gece saatlerinde ısıtma veya termostatı konforlu tasarruf seviyesine çekin.",
      category: "Termostat",
      trigger: "Zamanlama tabanlı",
      icon: "thermometer-snowflake",
      tint: "bg-sky-500/10 text-sky-600",
      kinds: ["thermostat", "heater"]
    },
    {
      id: "purifier-eco-night",
      title: "Gece sessiz ve tasarruf moduna al",
      desc: "Hava temizleyici ve fanları gece saatlerinde düşük güç ve sessiz çalışma moduna geçirin.",
      category: "Hava Kalitesi",
      trigger: "Zamanlama tabanlı",
      icon: "wind",
      tint: "bg-indigo-500/10 text-indigo-600",
      kinds: ["purifier", "fan", "air"]
    },
    {
      id: "power-limit-guard",
      title: "Yüksek tüketimde uyarı ver ve gücü kes",
      desc: "Seçilen her prizin gücünü ayrı izler. Sınır aşıldığında uyarı kaydeder ve o prize kapatma komutu gönderir.",
      category: "Enerji",
      trigger: "Güç eşiği",
      icon: "gauge",
      tint: "bg-rose-500/10 text-rose-500",
      kinds: ["energy"]
    }
  ];

  function nx() { return window.NX || null; }
  function kindOf(d) { try { return nx().kindOf(d); } catch (e) { return "generic"; } }
  // "Ölçülebilen": cihazdan gerçekten bir güç değeri okunmuş (state.power sayı); yalnızca aç/kapa yeteneği yetmez
  function metered(d) {
    var p = d?.state?.power;
    return typeof p === "number" && isFinite(p);
  }

  function matches(strategy, devices) {
    return (devices || []).filter(function (d) {
      if (!d || !d.name || strategy.kinds.indexOf(kindOf(d)) === -1) return false;
      if (runnable(strategy) && nx()?.energyEligible) return nx().energyEligible(d, strategy.id === "power-limit-guard");
      return !nx()?.availableForScene || nx().availableForScene(d);
    });
  }

  // Uygun cihazı olan stratejiler, en uygun olan başta. Eşit puanda katalog sırası korunur.
  function rank(devices) {
    var out = [];
    CATALOG.forEach(function (s, i) {
      var devs = matches(s, devices);
      if (!devs.length) return;
      var meter = devs.filter(metered).length;
      out.push({ strategy: s, devices: devs, score: devs.length * 10 + meter * 5, order: i });
    });
    out.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return out;
  }

  // Strateji için cihaz listesi: uygun cihazlar önde (ölçülebilenler önce), diğerleri sonda
  function sortDevicesFor(title, devices) {
    var s = CATALOG.filter(function (c) { return c.title === title; })[0];
    var list = (devices || []).slice();
    if (!s) return list;
    function w(d) { return s.kinds.indexOf(kindOf(d)) !== -1 ? (metered(d) ? 2 : 1) : 0; }
    return list
      .map(function (d, i) { return { d: d, i: i, w: w(d) }; })
      .sort(function (a, b) { return b.w - a.w || a.i - b.i; })
      .map(function (x) { return x.d; });
  }

  function isRelevant(title, device) {
    var s = CATALOG.filter(function (c) { return c.title === title; })[0];
    return !!(s && s.kinds.indexOf(kindOf(device)) !== -1);
  }

  function T(tr, en) { return typeof window.nexusT === "function" ? window.nexusT(tr, en) : tr; }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function names(devs) {
    var shown = devs.slice(0, 2).map(function (d) { return d.name; }).join(", ");
    return shown + (devs.length > 2 ? " +" + (devs.length - 2) : "");
  }

  function emptyHtml(hasAny) {
    return '<div class="nx-empty"><div class="nx-empty__icon" aria-hidden="true"><i data-lucide="plug-zap"></i></div>' +
      '<p class="nx-empty__title">' + esc(hasAny ? T("Cihazların için uygun strateji yok", "No strategy fits your devices") : T("Strateji için önce cihaz ekle", "Add a device first to get strategies")) + "</p>" +
      '<p class="nx-empty__text">' + esc(hasAny
        ? T("Işık, klima veya akıllı priz eklediğinde stratejiler burada önerilir.", "Strategies appear here when you add a light, an air conditioner or a smart plug.")
        : T("Stratejiler eklediğin cihazlara göre seçilir; cihaz yokken örnek göstermiyoruz.", "Strategies are picked from the devices you added; we do not show examples without devices.")) + "</p>" +
      '<a href="nexus-pair.html" class="mt-3 inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#4C7DFF] px-4 text-sm font-bold text-white"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>' + esc(T("Cihaz ekle", "Add device")) + "</a></div>";
  }

  function read(key) {
    try { return JSON.parse(nexusGetItem(key) || "{}") || {}; } catch (e) { return {}; }
  }
  function runnable(s) { return s && (s.id === "standby-night" || s.id === "power-limit-guard"); }
  function setting(title) { return read("nexusEnergySettingsMap")[title] || {}; }
  function active(title) {
    var s = CATALOG.find(function (item) { return item.title === title; });
    if (!runnable(s) || !read("nexusEnergyEnabledMap")[title]) return false;
    var cfg = setting(title), limit = s.id === "power-limit-guard";
    if (limit && (!(Number.isFinite(cfg.watts) && cfg.watts > 0) ||
      !(Number.isFinite(cfg.enabledAt) && cfg.enabledAt > 0))) return false;
    return !!nx()?.energyTargets(cfg, limit).length;
  }
  function summary(s) {
    var cfg = setting(s.title);
    if (s.id === "standby-night") return T("Her gün ", "Daily ") + (cfg.time || "23:00");
    if (s.id === "power-limit-guard") return cfg.watts ? T("Güç sınırı ", "Power limit ") + cfg.watts + " W" : T("Güç eşiği", "Power threshold");
    return T("Önizleme", "Preview") + " · " + (s.trigger === "Konum tabanlı" ? T("Konum", "Location") : T("Zamanlama", "Schedule"));
  }
  function render(host, devices) {
    if (!host) return;
    var ranked = rank(devices);
    if (!ranked.length) { host.innerHTML = emptyHtml((devices || []).length > 0); return; }
    host.innerHTML = ranked.map(function (r) {
      var s = r.strategy;
      var meter = r.devices.filter(metered).length;
      var sub = summary(s) + " · " + names(r.devices) +
        (meter ? " · " + T("güç okunuyor", "power readings available") : "");
      return '<a class="block bg-white rounded-3xl card-shadow p-5 flex items-center gap-4 active:scale-[0.99] transition-transform" href="nexus-energy-strategy.html"' +
        ' data-strategy="' + esc(s.id) + '" data-desc="' + esc(s.desc) + '" data-device="' + esc(s.category) + '" data-title="' + esc(s.title) + '">' +
        '<div class="w-12 h-12 rounded-2xl ' + s.tint + ' flex items-center justify-center flex-shrink-0"><i class="w-6 h-6" data-lucide="' + s.icon + '"></i></div>' +
        '<div class="min-w-0 flex-grow"><h3 class="font-bold leading-snug">' + esc(s.title) + '</h3>' +
        '<p class="text-sm text-slate-600 mt-1"><span data-no-i18n>' + esc(sub) + '</span><span class="strategy-state hidden ml-2 text-emerald-600 font-bold">· Etkin</span></p></div>' +
        '<i class="w-5 h-5 text-slate-300 flex-shrink-0" data-lucide="chevron-right"></i></a>';
    }).join("");
  }

  window.nexusEnergyStrategies = { read: read, active: active, setting: setting, summary: summary, runnable: runnable, CATALOG: CATALOG, matches: matches, rank: rank, sortDevicesFor: sortDevicesFor, isRelevant: isRelevant, render: render };
})();
