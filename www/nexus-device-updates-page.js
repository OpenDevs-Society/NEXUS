const UPDATE_HISTORY_KEY = 'nexusUpdateHistory';

    // Yalnızca gerçekten eklenmiş cihazlar (pano kartları değil)
    function getRealDevices() {
      try {
        var paired = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]');
        return Array.isArray(paired) ? paired : [];
      } catch(e) { return []; }
    }

    function readHistory() {
      try {
        const parsed = JSON.parse(nexusGetItem(UPDATE_HISTORY_KEY) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function writeHistory(history) {
      nexusSetItem(UPDATE_HISTORY_KEY, JSON.stringify(history));
    }

    function logCheck(deviceName, resultText) {
      const history = readHistory();
      history.unshift({
        deviceName: deviceName,
        result: resultText,
        checkedAt: new Date().toLocaleString((window.nexusLocale || 'tr-TR'))
      });
      writeHistory(history.slice(0, 12));
    }

    // Yerel ağ cihazında yazılım sürümünü cihazın kendisinden okur; katalog cihazında dürüstçe söyler.
    function checkDevice(device) {
      var name = device.name || 'Cihaz';
      var lan = device.host && device.protocol && device.protocol !== 'unknown' && window.nexusLan;
      if (!lan) return Promise.resolve({ name: name, text: 'Katalogdan eklendi — sürüm bilgisi için cihazın kendi uygulamasını kullan' });
      return window.nexusLan.firmware(device).then(function (fw) {
        var cur = fw.current ? 'Sürüm ' + fw.current : 'Sürüm okunamadı';
        if (fw.hasUpdate === true) return { name: name, text: cur + ' · güncelleme var: ' + fw.latest, update: true };
        if (fw.hasUpdate === false) return { name: name, text: cur + ' · güncel' };
        return { name: name, text: cur };
      }).catch(function (e) {
        return { name: name, text: /desteklenmeyen|vermiyor/.test(e.message) ? 'Bu cihaz sürüm bilgisi paylaşmıyor' : 'Cihaza ulaşılamadı — aynı Wi-Fi ağında mı?' };
      });
    }

    // Sürüm okuma yalnız bağlayıcısında firmware() olan yerel ağ cihazlarında var (ör. Shelly);
    // WoL gibi protokollerde ve katalog cihazlarında "Kontrol Et" düğmesi hiç gösterilmez (CLAUDE.md §7).
    function supportsFirmware(device) {
      if (!device || !device.host || !device.protocol || device.protocol === 'unknown' || !window.nexusLan) return false;
      var p = window.nexusLan.protocolFor && window.nexusLan.protocolFor(device.protocol);
      return !!(p && typeof p.firmware === 'function');
    }

    var LAST = {};
    var BUSY = {};
    function runCheck(index) {
      var device = getRealDevices()[index];
      if (!device || BUSY[index] || !supportsFirmware(device)) return;
      BUSY[index] = true;
      LAST[index] = 'Kontrol ediliyor…';
      renderDevices();
      checkDevice(device).then(function (r) {
        BUSY[index] = false;
        LAST[index] = r.text;
        logCheck(r.name, r.text);
        renderDevices();
        renderHistory();
        showUpdatesToast(r.name + ': ' + r.text.split(' — ')[0]);
      });
    }

    function renderDevices() {
      const devices = getRealDevices();
      const list = document.getElementById('update-list');
      document.getElementById('device-total').textContent = devices.length + ' Cihaz';

      const checkAllBtn = document.getElementById('check-all-btn');
      const checkFooter = checkAllBtn ? checkAllBtn.closest('footer') : null;
      const refreshBtn = document.getElementById('refresh-updates');

      if (!devices.length) {
        list.innerHTML = '<div class="nx-empty nx-empty--hero" style="padding:32px 24px;"><div class="nx-empty__icon" aria-hidden="true"><svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4"/><path stroke-linecap="round" stroke-linejoin="round" d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg></div><p class="nx-empty__title">Henüz kayıtlı cihaz yok</p><p class="nx-empty__text">Önce cihaz ekledikten sonra güncelleme kontrolleri burada görünür.</p><a href="nexus-pair.html" class="nx-empty__cta inline-flex items-center gap-1.5"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>Cihaz Ekle</a></div>';
        document.getElementById('update-count').textContent = 'Kontrol edilecek cihaz yok';
        if (checkAllBtn) checkAllBtn.style.display = 'none';
        if (checkFooter) checkFooter.style.display = 'none';
        if (refreshBtn) refreshBtn.style.visibility = 'hidden';
        return;
      }

      document.getElementById('update-count').textContent = devices.length + ' cihaz kontrol bekliyor';
      // Toplu kontrol yalnız sürüm okunabilen cihaz varsa anlamlı; yoksa düğme gizlenir.
      var anyCheckable = devices.some(supportsFirmware);
      if (checkAllBtn) checkAllBtn.style.display = anyCheckable ? '' : 'none';
      if (checkFooter) checkFooter.style.display = anyCheckable ? '' : 'none';
      if (refreshBtn) refreshBtn.style.visibility = anyCheckable ? '' : 'hidden';
      var refreshIcon = refreshBtn.querySelector('svg') || refreshBtn.querySelector('i');
      if (refreshIcon) refreshIcon.classList.toggle('nx-upd-spin', Object.keys(BUSY).some(function (k) { return BUSY[k]; }));
      var REFRESH_SVG = '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>';
      function checkButton(index) {
        var busy = !!BUSY[index];
        // Simge düğme: adı ve satırı daraltmaz; erişilebilir adı aria-label/title ile verilir.
        return '<button type="button" data-update-index="' + index + '"' + (busy ? ' disabled aria-busy="true"' : '') +
          ' aria-label="' + (busy ? 'Kontrol ediliyor…' : 'Kontrol Et') + '" title="' + (busy ? 'Kontrol ediliyor…' : 'Kontrol Et') + '"' +
          ' class="nx-upd-btn nx-upd-btn--icon shrink-0 inline-flex items-center justify-center rounded-full">' +
          REFRESH_SVG.replace('class="w-3.5 h-3.5', 'class="w-5 h-5').replace('class="', 'class="' + (busy ? 'nx-upd-spin ' : '')) + '</button>';
      }
      // Sürüm okunamayan cihazların ortak notu listenin başında bir kez söylenir; satırda kısa "Sürüm bilgisi yok" kalır.
      var noFw = devices.filter(function (d, i) { return !supportsFirmware(d) && !LAST[i]; }).length;
      var head = noFw ? '<p class="nx-upd-note">Sürüm bilgisi yalnızca destekleyen cihazlardan okunur; diğerlerinde güncellemeyi cihazın kendi uygulaması yapar.</p>' : '';
      // Ana sayfadaki cihaz kartıyla aynı görsel kimliği: satırda ürün görseli de görünsün
      list.innerHTML = head + devices.map((device, index) => (
        '<div class="bg-white rounded-3xl p-5 shadow-nexus border border-slate-50">' +
          '<div class="flex items-center justify-between gap-3">' +
            '<div class="min-w-0 flex items-center gap-3">' +
              (window.NX ? '<img src="' + NX.imageUrl(device) + '" alt="" class="w-12 h-12 object-contain shrink-0" loading="lazy" decoding="async" data-hide-on-error>' : '') +
              '<div class="min-w-0">' +
                '<h4 class="font-bold leading-tight line-clamp-2 break-words">' + escapeHtml(device.name || ('Cihaz ' + (index + 1))) + '</h4>' +
                '<p class="text-xs text-slate-500 mt-0.5 dark:text-slate-300">' + escapeHtml(device.host && device.protocol ? 'Yerel ağ · ' + device.protocol : 'Katalogdan eklendi') + '</p>' +
                ((!supportsFirmware(device) && !LAST[index]) ? '<p class="text-xs text-slate-500 mt-0.5 dark:text-slate-300">Sürüm bilgisi yok</p>' : '') +
              '</div>' +
            '</div>' +
            (supportsFirmware(device) ? checkButton(index) : '') +
          '</div>' +
          // Aynı "Kontrol Et ile sürüm cihazdan okunur" notu her kartta tekrarlanmasın: yalnızca gerçek bir sonuç
          // (yükleniyor durumu düğmede görünür) ya da düğmesiz bir durum varsa gösterilir.
          ((LAST[index] && !BUSY[index]) ?
          '<div class="mt-3 pt-3 border-t border-slate-50 flex items-center gap-2 text-xs text-slate-500">' +
            '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01" stroke-linecap="round"></path></svg>' +
            '<span class="truncate">' + escapeHtml(LAST[index]) + '</span>' +
          '</div>' : '') +
        '</div>'
      )).join('');
    }

    function renderHistory() {
      const history = readHistory();
      const wrap = document.getElementById('update-history');
      if (!history.length) {
        wrap.innerHTML = '<div class="px-5 py-5 text-sm text-slate-500">Henüz hiçbir cihaz için kontrol yapılmadı.</div>';
        return;
      }
      // Geçmiş yalnız cihaz adını saklar; görsel, adı eşleşen kayıtlı cihazdan alınır (silinmişse görsel gizlenir).
      const known = getRealDevices();
      wrap.innerHTML = history.map((item, index) => {
        const dev = known.find(function (d) { return d && d.name === item.deviceName; });
        const img = dev && window.NX
          ? '<img src="' + NX.imageUrl(dev) + '" alt="" class="w-12 h-12 object-contain shrink-0" loading="lazy" decoding="async" data-hide-on-error>'
          : '';
        return (
        '<div class="px-5 py-4 flex items-start justify-between gap-3' + (index < history.length - 1 ? ' border-b border-slate-50' : '') + '">' +
          '<div class="min-w-0 flex items-start gap-3">' + img +
          '<div class="min-w-0">' +
            '<p class="text-sm font-bold truncate">' + escapeHtml(item.deviceName || 'Cihaz') + '</p>' +
            '<p class="text-xs text-slate-500 mt-1">' + escapeHtml(item.result || '') + '</p>' +
          '</div></div>' +
          '<span class="text-[10px] text-slate-400 whitespace-nowrap">' + escapeHtml(item.checkedAt || '') + '</span>' +
        '</div>'
        );
      }).join('');
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function checkAll() {
      const devices = getRealDevices();
      if (!devices.length) {
        window.nexusDialog({
          title: 'Cihaz gerekli',
          icon: 'warning',
          message: 'Güncellemeleri kontrol etmek için önce bir cihaz eklemelisin.',
          primary: { label: 'Cihaz ekle', onClick: function () { window.location.href = 'nexus-pair.html'; } },
          secondary: { label: 'Vazgeç' }
        });
        return;
      }
      var checkable = 0;
      devices.forEach(function (device, index) { if (supportsFirmware(device)) { checkable++; runCheck(index); } });
      if (checkable) showUpdatesToast(checkable + ' cihaz kontrol ediliyor…');
    }
    document.getElementById('check-all-btn').addEventListener('click', checkAll);

    // Üstteki yenile simgesi de gerçekten sürüm sorgusu yapar (eskiden yalnız listeyi yeniden çiziyordu).
    // Sürüm okuyabilen cihaz yoksa simge gizlenir (renderDevices).
    document.getElementById('refresh-updates').addEventListener('click', function () {
      checkAll();
      renderDevices();
      renderHistory();
      lucide.createIcons();
    });

    renderDevices();
    renderHistory();
    lucide.createIcons();
    document.getElementById('updates-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-settings.html';
    });
    document.getElementById('update-list').addEventListener('click', function (event) {
      var button = event.target.closest('[data-update-index]');
      if (button) runCheck(Number(button.getAttribute('data-update-index')));
    });
    document.addEventListener('error', function (event) {
      var image = event.target;
      if (image.matches && image.matches('img[data-hide-on-error]')) image.style.visibility = 'hidden';
    }, true);
