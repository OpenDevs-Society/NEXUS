lucide.createIcons();
    // Kategori adı, seçilen stratejinin cihazı tipiyle senkronize gelir
    (function () {
      var raw = nexusGetItem('nexusEnergyStrategy');
      if (raw) {
        try {
          var s = JSON.parse(raw);
          document.getElementById('category-label').firstChild.textContent = s.device + ' ';
        } catch (e) { /* varsayılan kategori kalır */ }
      }
    })();

    // --- Eşleştirilmiş cihazlar (nexus-pair.html kaydeder) ---
    var ES = window.nexusEnergyStrategies;
    var title = ES.read('nexusEnergyStrategy').title;
    var strategy = ES.CATALOG.find(function (s) { return s.title === title; });
    var limit = strategy?.id === 'power-limit-guard';
    var paired = ES.runnable(strategy) ? ES.matches(strategy, NX.readDevices()) : [];
    var selected = NX.energyTargets(ES.setting(title), limit).map(function (d) { return d.id; });

    function persist() {
      if (!ES.runnable(strategy)) return;
      var settings = ES.read('nexusEnergySettingsMap');
      settings[title] = Object.assign({}, settings[title], { deviceIds: selected });
      var enabled = ES.read('nexusEnergyEnabledMap');
      enabled[title] = false;
      nexusSetItem('nexusEnergyEnabledMap', JSON.stringify(enabled));
      nexusSetItem('nexusEnergySettingsMap', JSON.stringify(settings));
      document.getElementById('device-count').textContent = String(selected.length);
    }

    // Satıra dokununca seçimi değiştirir
    function toggleDevice(row) {
      var name = row.dataset.id;
      var idx = selected.indexOf(name);
      if (idx === -1) selected.push(name); else selected.splice(idx, 1);
      persist();
      renderList();
    }

    // Listeyi gerçek eşleştirme verisinden çizer
    function renderList() {
      var listEl = document.getElementById('device-list');
      var emptyEl = document.getElementById('empty-device-card');
      if (paired.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        return;
      }
      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      // Seçilen stratejiye uygun cihazlar (ölçülebilenler önce) üstte; uyanlar etiketlenir
      var stratTitle = '';
      try { stratTitle = (JSON.parse(nexusGetItem('nexusEnergyStrategy') || '{}') || {}).title || ''; } catch (e) {}
      var ES = window.nexusEnergyStrategies;
      var ordered = ES && stratTitle ? ES.sortDevicesFor(stratTitle, paired) : paired;
      listEl.innerHTML = ordered.map(function (d) {
        var fits = !!(ES && stratTitle && ES.isRelevant(stratTitle, d));
        var isSel = selected.indexOf(d.id) !== -1;
        var esc = window.NX ? NX.escapeHtml : function (v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
        var status = window.NX ? NX.statusOf(d).text : 'Bağlı';
        var thumb = window.NX
          ? '<img class="w-12 h-12 object-contain flex-shrink-0" src="' + NX.imageUrl(d) + '" alt="" loading="lazy" decoding="async">'
          : '<span class="w-12 h-12 rounded-xl bg-[#4C7DFF]/10 flex items-center justify-center flex-shrink-0"><i class="w-6 h-6 text-[#4C7DFF]" data-lucide="plug"></i></span>';
        return '<button class="w-full bg-white rounded-3xl card-shadow p-4 flex items-center gap-4 text-left active:scale-[0.99] transition-transform" data-id="' + esc(d.id) + '" aria-pressed="' + isSel + '" data-energy-toggle="true">' +
          thumb +
          '<span class="min-w-0 flex-grow"><span class="block font-bold break-words leading-snug">' + esc(d.name) + '</span><span class="block text-xs font-medium text-slate-500 dark:text-slate-300 mt-0.5">' + esc(status) + (d.room ? ' · ' + esc(d.room) : '') + '</span>' + (fits ? '<span class="block text-xs font-bold text-emerald-600 mt-0.5">' + (window.nexusT ? nexusT('Bu strateji için uygun', 'Fits this strategy') : 'Bu strateji için uygun') + '</span>' : '') + '</span>' +
          (isSel
            ? '<span class="w-7 h-7 rounded-full bg-[#4C7DFF] flex items-center justify-center flex-shrink-0"><i class="w-4 h-4 text-white" data-lucide="check"></i></span>'
            : '<span class="w-7 h-7 rounded-full border-2 border-slate-200 flex-shrink-0"></span>') +
          '</button>';
      }).join('');
      lucide.createIcons();
    }

    // Sıfırla: seçili cihazı sayısını temizler
    function resetSelection() {
      selected = [];
      persist();
      renderList();
    }

    document.getElementById('energy-reset-selection').addEventListener('click', resetSelection);
    document.getElementById('device-list').addEventListener('click', function (event) {
      var row = event.target.closest('[data-energy-toggle]');
      if (row) toggleDevice(row);
    });
    document.getElementById('energy-devices-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('device-count').textContent = String(selected.length);
    renderList();
