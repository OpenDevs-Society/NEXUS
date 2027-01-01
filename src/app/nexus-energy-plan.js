/* NEXUS — Enerji İzleme Planı (nexus-energy.html)
   Kullanıcı kararlı plan: cihazlar (mevcut enerji cihazı seçimi) + aylık hedef
   (kWh ya da tarife fiyatıyla TL) + dikkat saatleri. Plan kaydedilir; ilerleme
   YALNIZCA gerçek güç örneklerinden (nexusEnergyHistory) hesaplanır — uydurma
   tahmin yok. "Asistana gönder" mevcut sohbet prompt hattını kullanır. */
(function () {
  "use strict";
  var KEY = "nexusEnergyPlan";
  var HIST = "nexusEnergyHistory";
  var TARIFF = "nexusEnergyTariff";
  // A budget has its own targets and never changes a switching strategy.
  function planSamples(p, history) {
    if (!Array.isArray(history)) return [];
    if (!p || !p.devices?.length) return history;
    return history.map(function (s) {
      if (!Array.isArray(s?.d)) return null;
      var sum = 0, details = [];
      for (var i = 0; i < p.devices.length; i++) {
        var byId = Array.isArray(s.ids) && p.deviceIds?.[i];
        var matches = s.d.filter(function (pair, j) {
          return Array.isArray(pair) && (byId ? s.ids[j] === p.deviceIds[i] : pair[0] === p.devices[i]);
        });
        if (matches.length !== 1 || !Number.isFinite(matches[0][1]) || matches[0][1] < 0) return null;
        sum += matches[0][1];
        details.push(matches[0]);
      }
      return { t: s.t, w: sum, d: details };
    });
  }

  // İki dilli metin: sohbet sayfası ses modülüyle aynı desen (nxVoiceIsTr) —
  // dinamik kurulu cümleler kataloğa giremez, ikisi de burada taşınır.
  function tr(s, en) {
    if (window.nexusT) return window.nexusT(s, en || s);
    var isTr = (document.documentElement.lang || "tr").slice(0, 2) === "tr";
    return isTr ? s : (en || s);
  }
  function get(k, fb) { try { var v = JSON.parse(nexusGetItem(k) || "null"); return v == null ? fb : v; } catch (e) { return fb; } }
  function load() { return get(KEY, null); }
  function save(p) { nexusSetItem(KEY, JSON.stringify(p)); }
  function clearPlan() { try { nexusSetItem(KEY, ""); } catch (e) {} }

  function fmt(n) { return (n < 10 ? n.toFixed(2) : n.toFixed(1)).replace(".", ","); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function monthStart(now) { var d = new Date(now); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); }
  function daysInMonth(now) { var d = new Date(now); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }

  // Tarife fiyatı (TL/kWh); yoksa null — TL hedefi o zaman dürüstçe hesaplanamaz.
  function tariffPrice() { var t = get(TARIFF, {}); return t && typeof t.price === "number" && isFinite(t.price) && t.price >= 0 ? t.price : null; }

  // Planın ilerlemesi: bu ayki GERÇEK örneklerden kWh + (tarife varsa) maliyet.
  function progress() {
    var p = load();
    if (!p) return null;
    var now = Date.now();
    var samples = planSamples(load(), get(HIST, []));
    var r = (typeof ehIntegrate === "function")
      ? ehIntegrate(samples, monthStart(now), now)
      : { kwh: 0, coveredMs: 0 };
    var kwh = r.coveredMs > 0 ? r.kwh : null;
    var price = tariffPrice();
    var spent = kwh == null ? null : p.unit === "cur" ? (price != null ? kwh * price : null) : kwh;
    var budget = typeof p.budget === "number" ? p.budget : null;
    var dayCap = budget != null ? budget / daysInMonth(now) : null; // kWh veya TL (aynı birim)
    var pct = (budget != null && budget > 0 && spent != null) ? Math.min(999, Math.round((spent / budget) * 100)) : null;
    return { plan: p, kwh: kwh, price: price, spent: spent, budget: budget, dayCap: dayCap, pct: pct };
  }

  // Dünkü gerçek tüketim (kWh) — günlük dikkat eşiğiyle karşılaştırılır.
  function yesterdayKwh(now) {
    var samples = planSamples(load(), get(HIST, []));
    if (typeof ehDaily !== "function") return null;
    var d = ehDaily(samples, now || Date.now(), 2);
    return d && d[0] ? d[0].kwh : null;
  }

  function budgetUnitLabel(p) { return p.unit === "cur" ? (get(TARIFF, {}).currency || tr("TL", "currency")) : "kWh"; }

  // ---------- Kart ----------
  function renderCard() {
    var card = document.getElementById("plan-card");
    if (!card) return;
    var p = load();
    var body = document.getElementById("plan-card-body");
    if (!p) {
      var hasSamples = (get(HIST, []) || []).length > 0;
      body.innerHTML =
        '<p class="text-sm font-medium text-slate-500 dark:text-slate-300">' + tr("Aylık hedef koy, aşımı gör. Kontroller gerçek ölçümlerden yapılır.", "Set a monthly goal and see overruns. Checks use real meter readings.") + "</p>" +
        '<button type="button" data-plan-action="open" class="mt-3 w-full py-3 rounded-xl bg-[#4C7DFF] text-white font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>' + tr("İzleme Planı Kur", "Create a Monitoring Plan") + "</button>" +
        (hasSamples ? '<button type="button" data-plan-action="export" class="mt-2 w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path stroke-linecap="round" stroke-linejoin="round" d="m7 10 5 5 5-5"/><path stroke-linecap="round" d="M12 15V3"/></svg>' + tr("Ölçümleri CSV indir", "Download readings as CSV") + "</button>" : "");
    } else {
      var pr = progress();
      var unit = budgetUnitLabel(p);
      var spentTxt = pr.spent == null ? "—" : fmt(pr.spent);
      var pctTxt = pr.pct == null ? "" : " · %" + pr.pct;
      var yKwh = yesterdayKwh();
      var dayTxt = "";
      if (p.unit === "kwh" && pr.dayCap != null && yKwh != null) {
        var over = yKwh > pr.dayCap;
        dayTxt = '<p class="mt-1 text-xs font-medium ' + (over ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400") + '">' +
          (over ? tr("Dün hedefi aştın: ", "Yesterday was over: ") : tr("Dün ölçülen ", "Measured yesterday ")) + fmt(yKwh) + " / " + fmt(pr.dayCap) + " kWh</p>";
      }
      var bar = pr.pct == null ? "" :
        '<div class="mt-3 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full rounded-full ' + (pr.pct > 100 ? "bg-rose-500" : "bg-[#4C7DFF]") + '" data-nx-plan-width="' + Math.min(100, pr.pct) + '"></div></div>';
      body.innerHTML =
        '<div class="flex items-center justify-between gap-3">' +
          '<div class="min-w-0"><p class="text-sm font-bold text-slate-800 dark:text-slate-100">' + tr("Hedef", "Goal") + ": " + esc(String(p.budget).replace(".", ",")) + " " + esc(unit) + pctTxt + "</p>" +
          '<p class="text-xs font-medium text-slate-400 mt-0.5">' + (p.devices && p.devices.length ? p.devices.length + " " + tr("cihaz izleniyor", "devices watched") : tr("cihaz seçilmedi", "no devices selected")) +
          " · " + tr("dikkat", "attention") + " " + pad2(p.hours.from) + ":00–" + pad2(p.hours.to) + ":00" +
          (p.unit === "cur" && pr.price == null ? " · " + tr("tarife fiyatı yok, kWh gösterilir", "no tariff price, showing kWh") : "") + "</p>" +
          '<p class="text-xs font-medium text-slate-500 dark:text-slate-300 mt-1">' + tr("Bu ay ölçülen (son 7 gün)", "Measured this month (last 7 days)") + " " + spentTxt + " " + esc(unit) + "</p>" +
          dayTxt + "</div>" +
        "</div>" + bar +
        '<div class="mt-3 flex flex-wrap gap-2">' +
          '<button type="button" data-plan-action="open" class="flex-1 py-2.5 px-2.5 rounded-xl bg-[#4C7DFF]/10 text-[#4C7DFF] font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' + tr("Düzenle", "Edit") + "</button>" +
          '<button type="button" data-plan-action="chat" class="flex-1 py-2.5 px-2.5 rounded-xl bg-[#4C7DFF]/10 text-[#4C7DFF] font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m22 2-7 20-4-9-9-4Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M22 2 11 13"/></svg>' + tr("Asistana Gönder", "Send to Assistant") + "</button>" +
          '<button type="button" data-plan-action="export" class="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path stroke-linecap="round" stroke-linejoin="round" d="m7 10 5 5 5-5"/><path stroke-linecap="round" d="M12 15V3"/></svg>' + tr("CSV", "CSV") + "</button>" +
          '<button type="button" data-plan-action="remove" class="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"><svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>' + tr("Sil", "Delete") + "</button>" +
        "</div>";
    }
    var planBar = body.querySelector('[data-nx-plan-width]');
    if (planBar) planBar.style.width = planBar.getAttribute('data-nx-plan-width') + '%';
    if (window.lucide) window.lucide.createIcons();
  }

  // ---------- Sheet (3 adım) ----------
  var step = 1;
  function showStep(n) {
    step = n;
    [1, 2, 3].forEach(function (i) {
      var el = document.getElementById("plan-step-" + i);
      if (el) el.classList.toggle("hidden", i !== n);
      var dot = document.getElementById("plan-dot-" + i);
      if (dot) dot.className = "h-1.5 rounded-full transition-all " + (i === n ? "w-6 bg-[#4C7DFF]" : "w-1.5 bg-slate-300 dark:bg-slate-600");
    });
    var back = document.getElementById("plan-back");
    if (back) back.classList.toggle("hidden", n === 1);
    var next = document.getElementById("plan-next");
    if (next) next.textContent = n === 3 ? tr("Kaydet", "Save") : tr("İleri", "Next");
    if (n === 3) fillSummary();
  }

  function chosenMeters() {
    return Array.from(document.querySelectorAll('#plan-devices input:checked'));
  }
  function planDevices() { return chosenMeters().map(function (input) { return input.dataset.name; }); }

  function fillSummary() {
    var box = document.getElementById("plan-summary");
    if (!box) return;
    var budget = parseFloat(document.getElementById("plan-budget").value.replace(",", "."));
    var unit = document.getElementById("plan-unit").value;
    var from = parseInt(document.getElementById("plan-from").value, 10);
    var to = parseInt(document.getElementById("plan-to").value, 10);
    var devs = planDevices();
    var unitLabel = unit === "cur" ? (get(TARIFF, {}).currency || tr("TL", "currency")) : "kWh";
    var warns = [];
    if (!(budget > 0)) warns.push(tr("Hedef sayı olmalı.", "The goal must be a number."));
    if (unit === "cur" && tariffPrice() == null) warns.push(tr("Tarife fiyatı girilmediği için TL hedefi ölçümlerle karşılaştırılamaz; yine de kaydedilebilir.", "No tariff price set, so a currency goal cannot be compared with readings; you can still save it."));
    if (!devs.length) warns.push(tr("Cihaz seçilmedi; plan yalnızca genel tüketimi izler.", "No devices selected; the plan watches overall usage only."));
    var lines = [
      "<b>" + tr("Cihazlar", "Devices") + ":</b> " + (devs.length ? esc(devs.join(", ")) : tr("—", "—")) +
        ' <button type="button" data-plan-action="devices" class="ml-1 text-[#4C7DFF] font-bold underline">' + tr("düzenle", "edit") + "</button> ",
      "<b>" + tr("Aylık hedef", "Monthly goal") + ":</b> " + (budget > 0 ? esc(String(budget).replace(".", ",")) + " " + esc(unitLabel) : "—"),
      "<b>" + tr("Dikkat saatleri", "Attention hours") + ":</b> " + pad2(from) + ":00–" + pad2(to) + ":00"
    ];
    box.innerHTML = lines.map(function (l) { return '<p class="text-sm font-medium text-slate-700 dark:text-slate-200 py-1">' + l + "</p>"; }).join("") +
      warns.map(function (w) { return '<p class="nx-notice nx-notice--warn mt-2" role="status">' + esc(w) + "</p>"; }).join("") +
      '<p class="mt-2 text-xs text-slate-400 leading-relaxed">' + tr("Plan kaydedilir; ilerleme yalnızca gerçek ölçümlerden hesaplanır. Onay senin: kaydetmeden hiçbir şey değişmez.", "The plan is saved; progress is computed from real readings only. Your call: nothing changes until you save.") + "</p>";
  }

  function readForm() {
    return {
      budget: parseFloat(String(document.getElementById("plan-budget").value).replace(",", ".")),
      unit: document.getElementById("plan-unit").value,
      hours: { from: parseInt(document.getElementById("plan-from").value, 10) || 0, to: parseInt(document.getElementById("plan-to").value, 10) || 0 },
      devices: planDevices(),
      deviceIds: chosenMeters().map(function (input) { return input.value; }),
      createdAt: Date.now(), updatedAt: Date.now(),
    };
  }

  function doSave(thenChat) {
    var p = readForm();
    if (!(p.budget > 0)) { fillSummary(); return; }
    var prev = load();
    if (prev) p.createdAt = prev.createdAt;
    save(p);
    if (typeof window.openSheet === "function") window.closeSheets();
    renderCard();
    if (window.nexusToast) window.nexusToast(tr("Plan kaydedildi.", "Plan saved."), { type: "success", duration: 2200, key: "plan" });
    if (thenChat) sendToChat();
  }

  function summaryText() {
    var p = load();
    if (!p) return "";
    var unit = budgetUnitLabel(p);
    var watched = p.devices && p.devices.length
      ? tr("{0} cihaz", "{0} devices").split("{0}").join(p.devices.length) + " (" + p.devices.join(", ") + ")"
      : tr("genel tüketim", "overall usage");
    return tr(
      "Enerji izleme planım: {0}, aylık hedef {1}, dikkat saatleri {2}:00–{3}:00. Bu planı benimle takip et; hedefi aşarsam neyi azaltmam gerektiğini söyle.",
      "My energy monitoring plan: {0}, monthly goal {1}, attention hours {2}:00–{3}:00. Track this plan with me and tell me what to cut when I go over."
    )
      .split("{0}").join(watched)
      .split("{1}").join(p.budget + " " + unit)
      .split("{2}").join(pad2(p.hours.from))
      .split("{3}").join(pad2(p.hours.to));
  }

  function sendToChat() {
    var p = load();
    if (!p) return;
    var text = summaryText();
    location.href = "nexus-chat.html?promptText=" + encodeURIComponent(text);
  }

  function pickDevices() { showStep(1); }

  // ---------- Dışa aktarım (CSV): gerçek ölçüm örnekleri, uydurma yok ----------
  function buildCsv(samples) {
    var rows = samples || [];
    var names = [];
    rows.forEach(function (s) {
      (s.d || []).forEach(function (x) { if (names.indexOf(x[0]) === -1) names.push(x[0]); });
    });
    function q(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
    var head = ["time_iso", "epoch_ms", "total_w"].concat(names.map(function (n) { return "w:" + n; }));
    var lines = [head.map(q).join(",")];
    rows.forEach(function (s) {
      var byName = {};
      (s.d || []).forEach(function (x) { byName[x[0]] = x[1]; });
      var cells = [new Date(s.t).toISOString(), String(s.t), String(s.w)];
      names.forEach(function (n) { cells.push(byName[n] == null ? "" : String(byName[n])); });
      lines.push(cells.map(q).join(","));
    });
    return lines.join("\r\n") + "\r\n";
  }

  function exportCsv() {
    var samples = planSamples(load(), get(HIST, [])).filter(Boolean);
    if (!samples.length) {
      if (window.nexusToast) window.nexusToast(tr("Dışa aktarılacak ölçüm yok; cihazlar ölçüm ürettikçe liste oluşur.", "No readings to export yet; readings appear as devices are measured."), { type: "info", duration: 2600, key: "plan" });
      return;
    }
    var blob = new Blob([buildCsv(samples)], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nexus-energy-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 4000);
  }

  function remove() {
    clearPlan();
    renderCard();
    if (window.nexusToast) window.nexusToast(tr("Plan silindi.", "Plan deleted."), { type: "info", duration: 2200, key: "plan" });
  }

  // Form açılışında mevcut planla doldur
  function openSheet() {
    [document.getElementById("plan-from"), document.getElementById("plan-to")].forEach(function (sel) {
      if (!sel || sel.options.length) return;
      for (var h = 0; h < 24; h++) {
        var o = document.createElement("option");
        o.value = h; o.textContent = pad2(h) + ":00";
        sel.appendChild(o);
      }
    });
    var p = load();
    var budget = document.getElementById("plan-budget");
    var unit = document.getElementById("plan-unit");
    var from = document.getElementById("plan-from");
    var to = document.getElementById("plan-to");
    if (p) {
      budget.value = String(p.budget).replace(".", ",");
      unit.value = p.unit;
      from.value = p.hours.from; to.value = p.hours.to;
    } else {
      budget.value = ""; unit.value = "kwh"; from.value = 23; to.value = 7;
    }
    var chipBox = document.getElementById("plan-devices");
    var meters = NX.readDevices().filter(function (d) { return d?.id && NX.availableForScene(d) && NX.hasCap(d, "energy"); });
    if (chipBox) chipBox.innerHTML = meters.map(function (d) {
      var checked = p && (p.deviceIds ? p.deviceIds.includes(d.id) : p.devices?.includes(d.name));
      return '<label class="flex items-center gap-2 px-3 py-3 rounded-xl bg-white text-sm font-bold"><input type="checkbox" value="' +
        esc(d.id) + '" data-name="' + esc(d.name) + '"' + (checked ? ' checked' : '') + '>' +
        esc(d.name) + (d.room ? " · " + esc(d.room) : "") + "</label>";
    }).join("") || '<a class="nx-linkbtn" href="nexus-pair.html">' + tr("Cihaz ekle", "Add device") + '</a>';
    showStep(1);
    if (typeof window.openSheet === "function") window.openSheet("plan");
  }

  function next() {
    if (step === 1) { showStep(2); return; }
    if (step === 2) { fillSummary(); showStep(3); return; }
    doSave(false);
  }
  function back() { if (step > 1) showStep(step - 1); }

  // Bildirim köprüsü: günlük aşım ilk görüldüğünde uygulama içi uyarı (sayfa açıkken).
  function maybeDailyAlert() {
    var p = load();
    if (!p || p.unit !== "kwh") return;
    var y = yesterdayKwh();
    var cap = typeof p.budget === "number" ? p.budget / daysInMonth(Date.now()) : null;
    if (y == null || cap == null || !(y > cap)) return;
    var today = new Date().toDateString();
    var mark = "nexusEnergyPlanAlert:" + today;
    if (nexusGetItem(mark) === "1") return;
    nexusSetItem(mark, "1");
    if (window.nexusToast) window.nexusToast(tr("Dikkat: dün günlük hedefi aştın ({0} kWh).", "Heads-up: yesterday exceeded the daily goal ({0} kWh).").split("{0}").join(fmt(y)), { type: "warning", duration: 4200, key: "plan" });
  }

  window.nexusEnergyPlan = {
    openSheet: openSheet, next: next, back: back, doSave: doSave,
    sendToChat: sendToChat, pickDevices: pickDevices, remove: remove, renderCard: renderCard,
    buildCsv: buildCsv, exportCsv: exportCsv,
  };

  // Plan kartı ve adım özeti yeniden çizildiğinde de çalışan tek dinleyici.
  document.addEventListener("click", function (event) {
    var button = event.target.closest && event.target.closest("[data-plan-action]");
    if (!button) return;
    var action = button.getAttribute("data-plan-action");
    if (action === "open") openSheet();
    else if (action === "export") exportCsv();
    else if (action === "chat") sendToChat();
    else if (action === "remove") remove();
    else if (action === "devices") pickDevices();
  });

  function boot() {
    renderCard();
    maybeDailyAlert();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { renderCard(); maybeDailyAlert(); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
