(function () {
  var SCENES = [
    ['movie-mode', 'Sinema', 'clapperboard', '#e11d48'],
    ['reading', 'Okuma', 'book-open', '#0ea5e9'],
    ['dinner', 'Akşam yemeği', 'utensils', '#f97316'],
    ['focus', 'Odaklanma', 'target', '#4C7DFF'],
    ['all-lights-on', 'Işıklar açık', 'lightbulb', '#f59e0b'],
    ['all-lights-off', 'Işıklar kapalı', 'lightbulb-off', '#475569'],
    ['sleep-mode', 'Uyku', 'moon', '#6366f1'],
    ['curtains-open', 'Perdeleri aç', 'blinds', '#10b981'],
    ['curtains-close', 'Perdeleri kapat', 'blinds', '#6366f1'],
    ['cool-down', 'Serinlet', 'snowflake', '#06b6d4']
  ];
  var ROOM_ICON = [[/salon|oturma|living/, 'sofa'], [/yatak|bed/, 'bed-double'], [/mutfak|kitchen/, 'cooking-pot'], [/banyo|bath/, 'bath'],
    [/çocuk|cocuk|kid/, 'baby'], [/çalışma|calisma|ofis|office/, 'briefcase'], [/bahçe|bahce|balkon|teras|garden/, 'trees'], [/giriş|giris|koridor|hol/, 'door-open']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // SCENES katalog hex'i -> nexus-ui.css'teki birebir renk sinifi eki (katalog sabit).
  function rsHexCls(hex) { return String(hex || '#4C7DFF').replace('#', '').toLowerCase(); }
  function iconFor(room) { var k = NX.roomKey(room); for (var i = 0; i < ROOM_ICON.length; i++) if (ROOM_ICON[i][0].test(k)) return ROOM_ICON[i][1]; return 'house'; }
  function readState() { try { var s = JSON.parse(nexusGetItem('nexusRoomScenesActive') || '{}'); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; } }

  function render() {
    var bodyEl = document.getElementById('room-scenes-body') || document.getElementById('room-scenes-main');
    var allDevices = NX.readDevices();
    var devices = allDevices.filter(function (d) { return NX.availableForScene(d); });
    var rooms = {};
    devices.forEach(function (d) {
      var r = String((d && d.room) || '').trim();
      if (!r) return;
      var key = NX.roomKey(r);
      (rooms[key] = rooms[key] || { name: r, devices: [] }).devices.push(d);
    });
    var state = readState();
    var html = '';
    Object.keys(rooms).forEach(function (key) {
      var room = rooms[key];
      var scenes = SCENES.filter(function (s) { return room.devices.some(function (d) { return NX.sceneActsOf(s[0], d).length; }); });
      if (!scenes.length) return;
      html += '<section class="bg-white rounded-3xl p-5 nexus-card-shadow"><div class="flex items-center gap-3 mb-4">' +
        '<div class="w-10 h-10 rounded-full bg-[#4C7DFF]/10 flex items-center justify-center text-[#4C7DFF]"><i data-lucide="' + iconFor(room.name) + '" class="w-5 h-5"></i></div>' +
        '<div class="min-w-0"><h2 class="text-lg font-bold text-slate-900 truncate">' + esc(room.name) + '</h2><p class="text-xs text-slate-400">' + room.devices.length + ' cihaz</p></div></div>' +
        '<div class="grid grid-cols-2 gap-3 nx-scene-grid">' + scenes.map(function (s) {
          var last = state[key] === s[1];
          // Her kartta aynı "Dokun, çalışsın" yerine sahnenin bu odadaki gerçek etkisi yazılır.
          var hit = room.devices.filter(function (d) { return NX.sceneActsOf(s[0], d).length; }).length;
          return '<button type="button" data-room="' + esc(key) + '" data-room-name="' + esc(room.name) + '" data-scene="' + s[0] + '" data-title="' + esc(s[1]) + '" class="bg-slate-50 text-slate-700 border border-slate-100 rounded-2xl p-4 flex flex-col items-start gap-2 active-scale text-left">' +
            '<i data-lucide="' + s[2] + '" class="w-6 h-6 nx-rs-c-' + rsHexCls(s[3]) + '"></i>' +
            '<div><div class="font-bold text-sm leading-tight">' + esc(s[1]) + '</div>' +
            '<div class="text-xs text-slate-500 mt-0.5">' + (last ? 'Son çalıştırılan' : hit + ' cihaz') + '</div></div></button>';
        }).join('') + '</div></section>';
    });
    if (!html) {
      var noDevices = !allDevices.length;
      var previewScenes = SCENES.filter(function (s) {
        return ['movie-mode', 'reading', 'dinner', 'focus', 'sleep-mode', 'cool-down'].indexOf(s[0]) !== -1;
      });
      html = '<div class="nx-empty nx-empty--hero"><div class="nx-empty__icon"><i class="w-7 h-7" data-lucide="layout-dashboard"></i></div>' +
        '<h3 class="nx-empty__title">' + (noDevices ? 'Henüz cihaz yok' : 'Odası belirli uyumlu cihaz yok') + '</h3>' +
        '<p class="nx-empty__text">' + (noDevices ? 'Cihaz ekleyip bir odaya yerleştirince o odanın sahneleri burada görünür.' : 'Işık, perde ya da klima gibi cihazlarına oda atayınca o odanın sahneleri burada görünür.') + '</p>' +
        (noDevices ? '<a class="nx-empty__cta inline-flex items-center gap-1.5" href="nexus-pair.html"><i class="w-4 h-4" data-lucide="plus"></i>Cihaz ekle</a>' : '') + '</div>' +
        '<section class="bg-white dark:bg-slate-800 rounded-3xl p-5 nexus-card-shadow border border-slate-100 dark:border-slate-700/60">' +
          '<div class="flex items-center justify-between gap-3 mb-3">' +
            '<div><h3 class="text-base font-bold text-slate-900 dark:text-white">Desteklenen Oda Sahneleri</h3>' +
            '<p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Odaya uyumlu cihaz eklendiğinde tek dokunuşla çalışır.</p></div>' +
          '</div>' +
          '<div class="nx-scene-preview grid grid-cols-2 sm:grid-cols-3 gap-3">' +
            previewScenes.map(function (s) {
              return '<div class="rounded-2xl p-3.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/50 flex items-center gap-3">' +
                '<span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 nx-rs-c-' + rsHexCls(s[3]) + ' nx-rs-chip--' + rsHexCls(s[3]) + '"><i data-lucide="' + s[2] + '" class="w-5 h-5"></i></span>' +
                '<span class="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">' + esc(s[1]) + '</span></div>';
            }).join('') +
          '</div>' +
        '</section>';
    }
    bodyEl.innerHTML = html;
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button[data-scene][data-room]');
    if (!b) return;
    var r = NX.runScene(b.getAttribute('data-scene'), b.getAttribute('data-room-name'));
    if (r.changed) {
      var st = readState();
      st[b.getAttribute('data-room')] = b.getAttribute('data-title');
      nexusSetItem('nexusRoomScenesActive', JSON.stringify(st));
    }
    if (window.nexusToast) window.nexusToast(b.getAttribute('data-room-name') + ' · ' + NX.sceneSummary(r), { type: r.changed ? 'success' : 'error', key: 'scene' });
    render();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
