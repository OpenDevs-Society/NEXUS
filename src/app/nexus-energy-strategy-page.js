lucide.createIcons();

    /* ---------- Load the strategy picked on the list page ---------- */
    (function () {
      var raw = nexusGetItem('nexusEnergyStrategy');
      if (!raw) return;
      try {
        var s = JSON.parse(raw);
        document.getElementById('strategy-title').textContent = s.title;
        document.getElementById('strategy-desc').textContent = s.desc;
        document.getElementById('device-name').textContent = s.device;
        // Sheet başlığı: uzunsa kısalt (kaynak tasarımdaki gibi)
        document.getElementById('sheet-title').textContent = s.title;
      } catch (e) { /* bozuk kayıt varsa varsayılan içerik kalır */ }
    })();

    /* ---------- Strateji çalışma bilgisi (dürüst) ----------
       Zamanlama tabanlı strateji otomasyon motoruyla gerçekten çalışır
       (23:00, seçili cihazlar). Konum tabanlı stratejilerde otomatik
       konum tetiklemesi henüz yok — bu kullanıcıya açıkça söylenir. */
    (function () {
      var title = '';
      try { title = (JSON.parse(nexusGetItem('nexusEnergyStrategy') || '{}') || {}).title || ''; } catch (e) {}
      var note = document.getElementById('strategy-run-note');
      if (!note) return;
      if (title.indexOf('Gece bekleme') !== -1) {
        note.textContent = 'Uygulama açıkken her gece 23:00\u0027te seçili enerji cihazlarının gücünü otomatik keser.';
        note.classList.remove('hidden');
      } else if (title) {
        note.textContent = 'Konum tabanlı otomatik çalışma henüz desteklenmiyor; ayarın kaydedilir.';
        note.classList.remove('hidden');
      }
    })();

    /* ---------- Home location synced back from the map picker ---------- */
    /* Koordinat metni kullanıcıya gösterilmez: eski kayıtlarda ters geokodlama
       yapılamadığından konum adına "41.0150, 28.9850 (otomatik algılandı)" gibi koordinat yazılmış olabilir. */
    function looksLikeCoords(v) {
      return /-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}/.test(String(v || ''));
    }
    function locationLabel(loc) { return looksLikeCoords(loc) ? 'Seçilen Konum' : (loc || ''); }
    (function () {
      var loc = nexusGetItem('nexusHomeLocation');
      if (!loc) return;
      var val = document.getElementById('home-location-value');
      val.textContent = locationLabel(loc);
      val.classList.remove('hidden');
      document.getElementById('settings-status').textContent = 'Ev Konumu: ' + locationLabel(loc);
      enableSave();
    })();
    function enableSave() {
      document.getElementById('save-settings-btn').classList.remove('hidden');
      document.getElementById('save-settings-hint').classList.add('hidden');
    }
    function saveSettings() {
      // Ayarları strateji bazında kalıcı yaz (ev konumu bu stratejiye bağlanır)
      var loc = nexusGetItem('nexusHomeLocation') || '';
      var map = {};
      try { map = JSON.parse(nexusGetItem('nexusEnergySettingsMap') || '{}'); } catch (e) { map = {}; }
      map[currentTitle] = { homeLocation: loc, savedAt: Date.now() };
      nexusSetItem('nexusEnergySettingsMap', JSON.stringify(map));
      document.getElementById('settings-status').textContent = loc ? 'Ev Konumu: ' + locationLabel(loc) : 'Ayarlanmadı';
      closeSheets();
    }

    /* ---------- Etkinleştirme kilidi: cihazı + ev konumu şartı ---------- */
    // Konum tabanlı stratejiler geofencing ile çalışır; ev konumu ve eşleşmiş
    // cihazı olmadan açılamaz. Durum, strateji başlığına göre kalıcı saklanır.
    var toggle = document.getElementById('strategy-enabled');
    var currentTitle = nexusSrcText(document.getElementById('strategy-title'));
    var enabledMap = {};
    try { enabledMap = JSON.parse(nexusGetItem('nexusEnergyEnabledMap') || '{}'); } catch (e) { enabledMap = {}; }
    toggle.checked = !!enabledMap[currentTitle];
    document.getElementById('strategy-menu-open').addEventListener('click', function () { openSheet('menu'); });
    document.getElementById('energy-strategy-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back(); else location.href = 'nexus-home.html';
    });
    document.querySelectorAll('[data-strategy-action="settings"]').forEach(function (button) {
      button.addEventListener('click', function () { openSheet('settings'); });
    });
    document.getElementById('sheet-backdrop').addEventListener('click', closeSheets);
    document.getElementById('strategy-sheet-back').addEventListener('click', closeSheets);
    document.getElementById('save-settings-btn').addEventListener('click', saveSettings);
    document.getElementById('strategy-menu-settings').addEventListener('click', function () { closeSheets(); openSheet('settings'); });
    document.getElementById('strategy-reload').addEventListener('click', function () { location.reload(); });
    document.getElementById('strategy-menu-cancel').addEventListener('click', closeSheets);
    toggle.addEventListener('change', function () {
      if (toggle.checked) {
        var hasDevice = parseInt(nexusGetItem('nexusEnergyDeviceCount') || '0', 10) > 0;
        var hasLocation = !!nexusGetItem('nexusHomeLocation');
        if (!hasDevice || !hasLocation) {
          toggle.checked = false;
          var missing = [];
          if (!hasDevice) missing.push('uyumlu bir cihaz ekle');
          if (!hasLocation) missing.push('Ayarlar bölümünden Ev Konumu seç');
          var note = document.getElementById('enable-note');
          note.textContent = 'Etkinleştirmek için önce ' + missing.join(' ve ') + '. Ev konumu, cihazlarının doğru eşleşmesi ve konum tabanlı otomasyon için gerekli.';
          note.classList.remove('hidden');
          return;
        }
      }
      document.getElementById('enable-note').classList.add('hidden');
      enabledMap[currentTitle] = toggle.checked;
      nexusSetItem('nexusEnergyEnabledMap', JSON.stringify(enabledMap));
      // Strateji açıldığında gerçek olay akışına kaydet (bildirim + günlük)
      if (toggle.checked) {
        try {
          var evs = JSON.parse(nexusGetItem('nexusEvents') || '[]');
          if (!Array.isArray(evs)) evs = [];
          evs.push({ id: 'e' + Date.now(), type: 'energy', title: 'Enerji stratejisi etkinleştirildi', detail: currentTitle, ts: Date.now() });
          // Son 300 olay (nexusEvents sınırsız büyümesin)
          if (evs.length > 300) evs = evs.slice(-300);
          nexusSetItem('nexusEvents', JSON.stringify(evs));
        } catch (e) {}
      }
    });

    /* ---------- Bottom sheets ---------- */
    function openSheet(name) {
      document.getElementById('sheet-backdrop').classList.remove('hidden');
      document.getElementById('sheet-' + name).classList.add('open');
    }
    function closeSheets() {
      document.getElementById('sheet-backdrop').classList.add('hidden');
      document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); });
    }

    /* ---------- Device count synced from the device select page ---------- */
    (function () {
      var count = parseInt(nexusGetItem('nexusEnergyDeviceCount') || '0', 10);
      // Uygun cihaz eklenmiş ama henüz seçilmemişse "cihazın yok" demek yanlış olur.
      var paired = [];
      try { paired = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || []; } catch (e) {}
      var ES = window.nexusEnergyStrategies;
      var fits = paired.some(function (d) { return !ES || ES.isRelevant(currentTitle, d); });
      if (count > 0 || fits) {
        document.getElementById('no-device-note').classList.add('hidden');
      }
    })();
