(function () {
  var back = document.getElementById("schedule-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
})();

document.addEventListener('DOMContentLoaded', () => {
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var safe = function (k, f) { try { return JSON.parse(nexusGetItem(k) || 'null') || f; } catch (e) { return f; } };

    // 1) Zaman tetikleyicili otomasyonlar
    var autos = typeof readAndNormalizeItems === 'function'
      ? readAndNormalizeItems('nexusCustomAutomations', 'automation')
      : safe('nexusCustomAutomations', []);
    var timed = autos.filter(function (a) { return a && a.trigger && a.trigger.type === 'time' && a.trigger.value; });

    var list = document.getElementById('schedule-list');
    var empty = document.getElementById('schedule-empty');
    if (!timed.length) {
        empty.classList.remove('hidden');
    } else {
        // saate göre sırala
        timed.sort(function (a, b) { return String(a.trigger.value).localeCompare(String(b.trigger.value)); });
        timed.forEach(function (a) {
            var enabled = a.enabled !== false;
            var el = document.createElement('a');
            el.href = 'nexus-scenario-settings.html?id=' + encodeURIComponent(a.id) + '&type=automation';
            el.className = 'bg-white rounded-3xl p-5 nexus-card-shadow flex items-center justify-between active-scale transition-transform block';
            el.innerHTML =
              '<div class="flex items-center gap-4">' +
              '<div class="w-12 h-12 rounded-2xl ' + esc(a.bgClass || 'bg-blue-100') + ' ' + esc(a.colorClass || 'text-[#4C7DFF]') + ' flex items-center justify-center">' +
              '<i data-lucide="' + esc(a.icon || 'clock') + '" class="text-2xl"></i></div>' +
              '<div><div class="flex items-center gap-2">' +
              '<h4 class="font-bold text-slate-900">' + esc(a.title) + '</h4>' +
              '<span class="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">' + esc(a.trigger.value) + '</span>' +
              '</div><p class="text-[11px] font-medium text-slate-500 mt-1">' + esc(a.desc || '') + '</p></div></div>' +
              (enabled
                ? '<span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Etkin</span>'
                : '<span class="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">Kapalı</span>');
            list.appendChild(el);
        });
    }

    // 2) Etkin enerji stratejileri
    var enabledMap = safe('nexusEnergyEnabledMap', {});
    var titles = Object.keys(enabledMap).filter(function (t) { return enabledMap[t] && window.nexusEnergyStrategies.active(t); });
    var sWrap = document.getElementById('strategy-wrap');
    var sList = document.getElementById('strategy-list');
    if (titles.length) {
        sWrap.classList.remove('hidden');
        titles.forEach(function (t) {
            var el = document.createElement('a');
            el.href = 'nexus-energy.html';
            el.className = 'bg-white/80 backdrop-blur-md rounded-3xl p-4 border border-white flex items-center justify-between active-scale transition-transform block';
            el.innerHTML =
              '<div class="flex items-center gap-3">' +
              '<div class="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">' +
              '<i data-lucide="leaf" class="text-xl"></i></div>' +
              '<div><p class="font-bold text-sm text-slate-900">' + esc(t) + '</p>' +
              '<p class="text-[11px] font-medium text-slate-500">Enerji tasarruf stratejisi</p></div></div>' +
              '<span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">Etkin</span>';
            sList.appendChild(el);
        });
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
});
