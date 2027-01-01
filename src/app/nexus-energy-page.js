lucide.createIcons();

    // Anlık tüketim: yalnızca gerçek güç ölçümü yapan cihazlardan (ör. Shelly
    // metreleri) okunur; ölçüm yoksa "—" kalır, uydurma kWh gösterilmez.
    (function () {
      var out = document.getElementById('live-power');
      var note = document.getElementById('live-power-note');
      if (!out || !window.NX) return;
      var devices = [];
      try { devices = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || []; } catch (e) {}
      var meterIdx = [];
      devices.forEach(function (d, i) { if (NX.availableForScene(d) && NX.hasCap(d, 'energy')) meterIdx.push(i); });

      function render(totalW, count) {
        if (totalW === null) out.textContent = '—';
        if (count > 0 && totalW !== null) {
          out.textContent = String(Math.round(totalW));
          note.textContent = count + ' güç ölçümlü cihazdan gerçek okuma.';
        } else if (count > 0) {
          note.textContent = 'Cihazlardan ölçüm alınamadı (çevrimdışı olabilir).';
        } else {
          note.textContent = 'Güç ölçen cihaz ekleyince gerçek değer burada görünür.';
        }
      }

      if (!meterIdx.length) { render(null, 0); return; }
      function sample() {
        var current = NX.readDevices();
        var indices = [];
        current.forEach(function (d, i) { if (NX.availableForScene(d) && NX.hasCap(d, 'energy')) indices.push(i); });
        Promise.all(indices.map(function (i) { return NX.refreshFromDevice(i, true); })).then(function (results) {
          var fresh = [];
          results.forEach(function (live, j) {
            if (live && Number.isFinite(live.power) && live.power >= 0) fresh.push({ id: current[indices[j]].id, name: current[indices[j]].name, w: live.power });
          });
          render(fresh.length ? fresh.reduce(function (sum, d) { return sum + d.w; }, 0) : null, fresh.length || indices.length);
          if (fresh.length && window.__ehRecord) { window.__ehRecord(fresh); window.__ehDraw(); }
        }).catch(function () { render(null, indices.length); });
      }
      sample();
      setInterval(function () { if (!document.hidden) sample(); }, 300000);
    })();

    // Tüketim geçmişi: yalnızca gerçek okumalardan örnek biriktirilir (5 dk'da en çok bir örnek, 7 gün sınırı).
    // kWh, ardışık gerçek örnekler arasındaki (en çok 30 dk) aralıkların trapez integralidir; boşluklar sayılmaz.
    // >>> energy-history
    var EH_BUCKET_MS = 300000, EH_KEEP_MS = 7 * 86400000, EH_MAX_GAP_MS = 1800000, EH_MAX_N = 2016;
    function ehTrim(samples, now) {
      var out = (samples || []).filter(function (s) {
        return s && typeof s.t === 'number' && isFinite(s.t) && typeof s.w === 'number' && isFinite(s.w) && s.t >= now - EH_KEEP_MS && s.t <= now + 60000;
      });
      return out.length > EH_MAX_N ? out.slice(out.length - EH_MAX_N) : out;
    }
    // perDevice: [{ name, w }]; yalnızca sonlu sayılar alınır, hiç gerçek okuma yoksa örnek eklenmez.
    function ehAppend(samples, t, perDevice) {
      var list = ehTrim(samples, t);
      var d = [], total = 0;
      (perDevice || []).forEach(function (x) {
        if (x && typeof x.w === 'number' && isFinite(x.w) && x.w >= 0) { d.push([String(x.name || ''), x.w]); total += x.w; }
      });
      if (!d.length) return list;
      var last = list[list.length - 1];
      if (last && t - last.t < EH_BUCKET_MS) return list;
      var sample = { t: t, w: total, d: d };
      if (d.length === perDevice.length && perDevice.every(function (x) { return !!x.id; })) {
        sample.ids = perDevice.map(function (x) { return x.id; });
      }
      list.push(sample);
      return ehTrim(list, t);
    }
    // [from, to] içindeki ölçülmüş enerji: { kwh, coveredMs }
    function ehIntegrate(samples, from, to) {
      var kwh = 0, covered = 0;
      for (var i = 1; i < (samples || []).length; i++) {
        var a = samples[i - 1], b = samples[i];
        if (!a || !b || !Number.isFinite(a.w) || !Number.isFinite(b.w)) continue;
        var gap = b.t - a.t;
        if (gap <= 0 || gap > EH_MAX_GAP_MS) continue;
        var t0 = Math.max(a.t, from), t1 = Math.min(b.t, to);
        if (t1 <= t0) continue;
        var w0 = a.w + (b.w - a.w) * ((t0 - a.t) / gap);
        var w1 = a.w + (b.w - a.w) * ((t1 - a.t) / gap);
        kwh += ((w0 + w1) / 2) * ((t1 - t0) / 3600000) / 1000;
        covered += t1 - t0;
      }
      return { kwh: kwh, coveredMs: covered };
    }
    // Son `days` yerel gün; ölçüm kapsamı olmayan günün kwh değeri null (0 değil).
    function ehDaily(samples, now, days) {
      var d0 = new Date(now); d0.setHours(0, 0, 0, 0);
      var out = [];
      for (var k = days - 1; k >= 0; k--) {
        var s = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - k);
        var e = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - k + 1);
        var r = ehIntegrate(samples, s.getTime(), Math.min(e.getTime(), now));
        out.push({ start: s.getTime(), kwh: r.coveredMs > 0 ? r.kwh : null });
      }
      return out;
    }
    function ehPrice(text) {
      var n = parseFloat(String(text == null ? '' : text).trim().replace(',', '.'));
      return isFinite(n) && n >= 0 && /^\s*\d+([.,]\d+)?\s*$/.test(String(text)) ? n : null;
    }
    function ehCost(kwh, price) {
      return typeof kwh === 'number' && isFinite(kwh) && typeof price === 'number' && isFinite(price) && price >= 0 ? kwh * price : null;
    }
    // labels: günlük etiketler (gün sayısı kadar); label metni dışarıdan gelir, boş gün çubuk yerine kısa çizgi alır.
    function ehChartSvg(daily, labels, ariaLabel) {
      var W = 320, H = 150, top = 12, bot = 26, ph = H - top - bot, n = daily.length, slot = W / n, bw = Math.min(28, slot * 0.6);
      var max = 0;
      daily.forEach(function (x) { if (x.kwh !== null && x.kwh > max) max = x.kwh; });
      var parts = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + String(ariaLabel).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }) + '" xmlns="http://www.w3.org/2000/svg">'];
      daily.forEach(function (x, i) {
        var cx = slot * i + slot / 2;
        if (x.kwh === null) {
          parts.push('<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (top + ph - 1) + '" width="' + bw.toFixed(1) + '" height="1.5" fill="currentColor" opacity=".25"/>');
        } else {
          var h = max > 0 ? Math.max(1.5, (x.kwh / max) * ph) : 1.5;
          parts.push('<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (top + ph - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="3" fill="currentColor"/>');
        }
        parts.push('<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">' + String(labels[i] == null ? '' : labels[i]).replace(/[&<>]/g, '') + '</text>');
      });
      parts.push('</svg>');
      return parts.join('');
    }
    // <<< energy-history
    (function () {
      var KEY = 'nexusEnergyHistory', TARIFF = 'nexusEnergyTariff';
      function tr(s) { return window.nexusTr ? window.nexusTr(s) : s; }
      function load() { try { var v = JSON.parse(nexusGetItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
      function tariff() { try { return JSON.parse(nexusGetItem(TARIFF) || 'null') || {}; } catch (e) { return {}; } }
      function fmt(n) { return n < 10 ? n.toFixed(2) : n.toFixed(1); }
      function draw() {
        var now = Date.now(), samples = ehTrim(load(), now);
        var body = document.getElementById('eh-body'), empty = document.getElementById('eh-empty');
        var coverage = document.getElementById('eh-coverage');
        if (!body || !empty) return;
        if (!samples.length) {
          body.classList.add('hidden'); empty.classList.remove('hidden');
          if (coverage) coverage.textContent = '';
          return;
        }
        empty.classList.add('hidden'); body.classList.remove('hidden');
        var daily = ehDaily(samples, now, 7);
        var labels = daily.map(function (x) { return new Date(x.start).toLocaleDateString(undefined, { weekday: 'short' }); });
        var today = daily[daily.length - 1].kwh;
        var wk = ehIntegrate(samples, now - 7 * 86400000, now);
        if (coverage) coverage.textContent = samples.length + tr(' ölçüm') + ' · ' +
          tr('Son 7 günde ölçülen süre') + ' ' + Math.floor(wk.coveredMs / 3600000) + tr(' sa ') + Math.floor(wk.coveredMs / 60000 % 60) +
          tr(' dk. 30 dakikayı aşan boşluklar hesaba katılmaz.');
        var weekKwh = wk.coveredMs > 0 ? wk.kwh : null;
        document.getElementById('eh-chart').innerHTML = ehChartSvg(daily, labels, tr('Günlük tüketim, son 7 gün (kWh)') + ': ' + daily.map(function (x, i) { return labels[i] + ' ' + (x.kwh === null ? tr('ölçüm yok') : fmt(x.kwh)); }).join(', '));
        document.getElementById('eh-today').textContent = today === null ? '—' : fmt(today);
        document.getElementById('eh-week').textContent = weekKwh === null ? '—' : fmt(weekKwh);
        var t = tariff(), p = typeof t.price === 'number' ? t.price : null, cur = t.currency || '';
        var priceEl = document.getElementById('eh-price');
        if (p !== null && document.activeElement !== priceEl && !priceEl.value) priceEl.value = String(p).replace('.', ',');
        var curEl = document.getElementById('eh-cur');
        if (cur && !curEl.value) curEl.value = cur;
        var cost = document.getElementById('eh-cost');
        var ct = ehCost(today, p), cw = ehCost(weekKwh, p);
        cost.textContent = (ct === null && cw === null) ? tr('Maliyet tahmini için birim fiyatı gir.') :
          tr('Tahmini maliyet') + ' · ' + tr('Bugün') + ': ' + (ct === null ? '—' : fmt(ct) + ' ' + cur) + ' · ' + tr('Son 7 gün') + ': ' + (cw === null ? '—' : fmt(cw) + ' ' + cur);
      }
      var saveBtn = document.getElementById('eh-save');
      if (saveBtn) saveBtn.addEventListener('click', function () {
        var p = ehPrice(document.getElementById('eh-price').value);
        if (p === null) { document.getElementById('eh-cost').textContent = tr('Geçerli bir fiyat gir (örn. 2,50).'); return; }
        nexusSetItem(TARIFF, JSON.stringify({ price: p, currency: document.getElementById('eh-cur').value.trim().slice(0, 4) }));
        draw();
      });
      window.__ehDraw = draw;
      window.__ehRecord = function (perDevice) {
        nexusSetItem(KEY, JSON.stringify(ehAppend(load(), Date.now(), perDevice)));
        window.nexusEnergyPlan?.renderCard();
        document.getElementById('export-row')?.classList.remove('hidden');
        var hint = document.getElementById('export-note');
        if (hint) hint.textContent = '';
      };
      draw();
    })();
    // Dışa aktarma: son gerçek güç okumaları + yerelde kayıtlı gerçek geçmiş (nexusEnergyHistory);
    // geçmiş boşsa yalnızca son okumalar verilir, uydurma satır üretilmez. Veri cihazdan çıkmaz, dosya yerelde oluşur.
    // >>> energy-export
    function energyRows(devices) {
      var rows = [];
      (devices || []).forEach(function (d) {
        var st = d && d.state || {};
        var p = st.power, at = typeof st.powerReadAt === 'string' ? Date.parse(st.powerReadAt) : NaN;
        // Timestamp olmayan eski değer "az önce okundu" diye dışa aktarılmaz;
        // fields HA komut durumudur, güç ölçümü değildir.
        if (typeof p === 'number' && isFinite(p) && p >= 0 && isFinite(at)) {
          rows.push({ device: String(d.name || ''), power_w: p, read_at: new Date(at).toISOString() });
        }
      });
      return rows;
    }
    function energyCsv(rows) {
      function cell(v) {
        var s = String(v);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      return ['device,power_w,read_at'].concat(rows.map(function (r) {
        return [cell(r.device), cell(r.power_w), cell(r.read_at)].join(',');
      })).join('\r\n') + '\r\n';
    }
    function energyHistory(samples) {
      var out = [];
      (samples || []).forEach(function (s) {
        if (!s || typeof s.t !== 'number' || !isFinite(s.t) || typeof s.w !== 'number' || !isFinite(s.w)) return;
        var d = [];
        (Array.isArray(s.d) ? s.d : []).forEach(function (x) {
          if (Array.isArray(x) && typeof x[1] === 'number' && isFinite(x[1])) d.push({ device: String(x[0] || ''), power_w: x[1] });
        });
        out.push({ at: new Date(s.t).toISOString(), total_w: s.w, devices: d });
      });
      return out;
    }
    // kind: latest = son okuma, history = kayıtlı örnek (cihaz başına), total = örneğin toplamı
    function energyExportCsv(latest, history) {
      function cell(v) {
        var s = String(v);
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      var lines = ['kind,device,power_w,at'];
      (latest || []).forEach(function (r) {
        lines.push(['latest', cell(r.device), cell(r.power_w), cell(r.read_at)].join(','));
      });
      (history || []).forEach(function (h) {
        h.devices.forEach(function (x) {
          lines.push(['history', cell(x.device), cell(x.power_w), cell(h.at)].join(','));
        });
        lines.push(['total', '', cell(h.total_w), cell(h.at)].join(','));
      });
      return lines.join('\r\n') + '\r\n';
    }
    function energyExportJson(latest, history) {
      return JSON.stringify({ latest: latest || [], history: history || [], history_available: !!(history && history.length) }, null, 2);
    }
    // <<< energy-export
    (function () {
      var row = document.getElementById('export-row');
      if (!row) return;
      function current() {
        var devices = [];
        try { devices = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || []; } catch (e) {}
        return energyRows(devices.filter(function (d) { return NX.availableForScene(d) && NX.hasCap(d, 'energy'); }));
      }
      function hist() {
        var s = []; try { s = JSON.parse(nexusGetItem('nexusEnergyHistory') || '[]') || []; } catch (e) {}
        return energyHistory(s);
      }
      function note(h) {
        var el = document.getElementById('export-note'); if (!el) return;
        var tr = window.nexusTr || function (x) { return x; };
        el.textContent = h.length ? '' : tr('Kayıtlı geçmiş yok; yalnızca son okumalar dışa aktarılır.');
      }
      function save(text, mime, ext) {
        var fname = 'nexus-enerji-' + new Date().toISOString().slice(0, 10) + '.' + ext;
        var blob = new Blob([text], { type: mime });
        try {
          var f = new File([blob], fname, { type: mime });
          if (navigator.canShare && navigator.canShare({ files: [f] })) {
            navigator.share({ files: [f], title: 'NEXUS enerji' }).catch(function () {});
            return;
          }
        } catch (e) { /* paylaşım yoksa indirmeye düşer */ }
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }
      document.getElementById('export-csv').addEventListener('click', function () {
        var r = current(), h = hist(); if (r.length || h.length) save(energyExportCsv(r, h), 'text/csv;charset=utf-8', 'csv');
      });
      document.getElementById('export-json').addEventListener('click', function () {
        var r = current(), h = hist(); if (r.length || h.length) save(energyExportJson(r, h), 'application/json', 'json');
      });
      if (current().length || hist().length) { row.classList.remove('hidden'); note(hist()); }
    })();

    // Store the tapped strategy so the detail page shows the right content
    function pickStrategy(card) {
      nexusSetItem('nexusEnergyStrategy', JSON.stringify({
        title: card.dataset.title,
        desc: card.dataset.desc,
        device: card.dataset.device
      }));
    }
    // Kartlar cihazlara göre dinamik çizildiği için tıklama kapsayıcıdan yakalanır
    (function () {
      var host = document.querySelector('[data-purpose="strategy-list"]');
      if (!host || !window.nexusEnergyStrategies) return;
      var devices = [];
      try { devices = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || []; } catch (e) {}
      nexusEnergyStrategies.render(host, devices);
      host.addEventListener('click', function (e) {
        var card = e.target.closest && e.target.closest('[data-title]');
        if (card) pickStrategy(card);
      });
      if (window.lucide) lucide.createIcons();
    })();
    function updateBadges() {
      document.querySelectorAll('[data-strategy]').forEach(function (card) {
        var badge = card.querySelector('.strategy-state');
        if (badge) badge.classList.toggle('hidden', !nexusEnergyStrategies.active(card.dataset.title));
      });
    }
    updateBadges();
    window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
    // Bottom sheet helpers
    function openSheet(name) {
      document.getElementById('sheet-backdrop').classList.remove('hidden');
      document.getElementById('sheet-' + name).classList.add('open');
    }
    function closeSheets() {
      document.getElementById('sheet-backdrop').classList.add('hidden');
      document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); });
    }
    document.getElementById('energy-page-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back(); else location.href = 'nexus-home.html';
    });
    document.getElementById('energy-menu-open').addEventListener('click', function () { openSheet('menu'); });
    document.getElementById('sheet-backdrop').addEventListener('click', closeSheets);
    document.getElementById('energy-menu-settings').addEventListener('click', function () {
      closeSheets();
      location.href = 'nexus-energy-strategy.html';
    });
    document.getElementById('energy-page-reload').addEventListener('click', function () { location.reload(); });
    document.getElementById('energy-menu-cancel').addEventListener('click', closeSheets);
    document.getElementById('energy-plan-close').addEventListener('click', closeSheets);
    document.getElementById('plan-back').addEventListener('click', function () { window.nexusEnergyPlan.back(); });
    document.getElementById('plan-next').addEventListener('click', function () { window.nexusEnergyPlan.next(); });
