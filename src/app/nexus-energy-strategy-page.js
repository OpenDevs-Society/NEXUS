lucide.createIcons();
(function () {
  var ES = window.nexusEnergyStrategies;
  var byId = function (id) { return document.getElementById(id); };
  var chosen = ES.read('nexusEnergyStrategy');
  var item = ES.CATALOG.find(function (s) { return s.title === chosen.title; }) || ES.CATALOG[0];
  var title = item.title, limit = item.id === 'power-limit-guard', supported = ES.runnable(item);
  var toggle = byId('strategy-enabled'), field = byId('strategy-trigger'), note = byId('enable-note');
  var controls = document.querySelectorAll('[data-strategy-action="settings"]');
  var previous;
  byId('strategy-title').textContent = byId('sheet-title').textContent = title;
  byId('strategy-desc').textContent = item.desc;
  byId('device-name').textContent = item.category;
  byId('strategy-run-note').classList.remove('hidden');
  byId('strategy-run-note').textContent = !supported ? nexusT('Önizleme. Otomatik çalıştırma henüz desteklenmiyor.', 'Preview only. Automatic execution is not yet available.') :
    limit ? nexusT('Uygulama açıkken yaklaşık 30 saniyede bir kontrol edilir. Elektrik koruma ekipmanı yerine geçmez.', 'Checks about every 30 seconds while the app runs. Does not replace electrical protection.') :
    nexusT('Uygulama açıkken veya tepsideyken çalışır. En fazla 90 dakika gecikmeyle çalışabilir.', 'Runs while the app is open or in the tray, up to 90 minutes late.');
  toggle.disabled = !supported;
  if (!supported) {
    document.querySelectorAll('[data-purpose="device-card"],[data-purpose="settings-card"],#strategy-menu-open,#no-device-note').forEach(function (el) { el.classList.add('hidden'); });
  }
  if (limit) {
    field.type = 'number';
    field.min = '1';
    field.step = '1';
    field.placeholder = nexusT('Watt cinsinden sınır', 'Limit in watts');
    byId('trigger-label').textContent = nexusT('Güç sınırı (W)', 'Power limit (W)');
  }
  byId('save-settings-hint').textContent = limit ?
    nexusT('Sınır her priz için ayrı uygulanır. Yalnızca gücü güvenle kesilebilecek cihazları seç.', 'The limit applies to each plug separately. Only select devices that are safe to turn off.') :
    nexusT('Seçili cihazlar her gün bu yerel saatte kapatılır.', 'Selected devices turn off every day at this local time.');
  function render() {
    if (!supported) return;
    var cfg = ES.setting(title);
    var targets = NX.energyTargets(cfg, limit);
    toggle.checked = ES.active(title);
    byId('settings-status').textContent = ES.summary(item);
    byId('strategy-selected').textContent = targets.map(function (d) { return d.name; }).join(', ') || nexusT('Cihaz seç', 'Select device');
    byId('no-device-note').classList.toggle('hidden', !!ES.matches(item, NX.readDevices()).length);
  }
  function setEnabled(on) {
    var enabled = ES.read('nexusEnergyEnabledMap');
    enabled[title] = on;
    nexusSetItem('nexusEnergyEnabledMap', JSON.stringify(enabled));
    toggle.checked = on;
  }
  function saveSettings() {
    if (!field.reportValidity()) return;
    if (limit && !(Number.isSafeInteger(field.valueAsNumber) && field.valueAsNumber > 0)) return;
    var settings = ES.read('nexusEnergySettingsMap');
    var cfg = settings[title] || {};
    if (limit) cfg.watts = field.valueAsNumber;
    else cfg.time = field.value;
    cfg.savedAt = Date.now();
    settings[title] = cfg;
    nexusSetItem('nexusEnergySettingsMap', JSON.stringify(settings));
    setEnabled(false);
    note.textContent = nexusT('Ayarlar kaydedildi. Başlatmak için stratejiyi etkinleştir.', 'Settings saved. Enable this strategy to start.');
    note.classList.remove('hidden');
    render();
    closeSheets();
  }
  toggle.addEventListener('change', function () {
    var settings = ES.read('nexusEnergySettingsMap'), cfg = settings[title] || {};
    var targets = NX.energyTargets(cfg, limit);
    note.classList.add('hidden');
    if (toggle.checked) {
      if (!supported || !targets.length || (limit && !(Number.isFinite(cfg.watts) && cfg.watts > 0))) {
        setEnabled(false);
        note.textContent = !targets.length ? nexusT('Önce uyumlu bir cihaz seç.', 'Select a compatible device first.') : nexusT('Önce ayarlardan bir güç sınırı belirle.', 'Set a power limit first.');
        note.classList.remove('hidden');
        return;
      }
      cfg.deviceIds = targets.map(function (d) { return d.id; });
      cfg.enabledAt = Date.now();
      settings[title] = cfg;
      nexusSetItem('nexusEnergySettingsMap', JSON.stringify(settings));
    }
    setEnabled(toggle.checked);
  });
  function openSheet(name) {
    if (!supported) return;
    previous = document.activeElement;
    var cfg = ES.setting(title);
    field.value = limit ? cfg.watts || '' : cfg.time || '23:00';
    byId('sheet-backdrop').classList.remove('hidden');
    byId('sheet-' + name).classList.add('open');
    (name === 'settings' ? field : byId('strategy-menu-settings')).focus();
  }
  function closeSheets() {
    byId('sheet-backdrop').classList.add('hidden');
    document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); });
    if (previous) previous.focus();
  }
  byId('strategy-menu-open').addEventListener('click', function () { openSheet('menu'); });
  controls.forEach(function (button) { button.addEventListener('click', function () { openSheet('settings'); }); });
  ['sheet-backdrop', 'strategy-sheet-back', 'strategy-menu-cancel'].forEach(function (id) { byId(id).addEventListener('click', closeSheets); });
  byId('save-settings-btn').addEventListener('click', saveSettings);
  byId('strategy-menu-settings').addEventListener('click', function () { closeSheets(); openSheet('settings'); });
  byId('strategy-reload').addEventListener('click', function () { location.reload(); });
  byId('energy-strategy-back').href = 'nexus-energy.html';
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.sheet.open')) { e.preventDefault(); closeSheets(); } });
  window.addEventListener('pageshow', render);
  render();
})();
