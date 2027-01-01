function smartHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

(function () {
    var box = document.getElementById('smart-recommendations-container');
    if (!box || !window.NX || typeof window.NX.readDevices !== 'function') return;
    var devs = window.NX.readDevices() || [];
    if (!devs.length) return; // Cihaz yokken varsayılan 3 öneri tasarım gereği kalır
    var kinds = {};
    devs.forEach(function (d) {
      try { kinds[window.NX.kindOf(d)] = true; } catch (e) {}
    });
    var cards = Array.prototype.slice.call(box.querySelectorAll('a[data-rec-kinds]'));
    var matched = cards.filter(function (c) {
      return (c.getAttribute('data-rec-kinds') || '').split(',').some(function (k) { return kinds[k.trim()]; });
    });
    if (!matched.length) return; // Hiçbiri eşleşmezse varsayılan vitrini koru
    // Eşleşenleri öne al; varsa diğerlerini de gizle
    cards.forEach(function (c) {
      c.classList.toggle('hidden', matched.indexOf(c) === -1);
    });
  })();

// Siri kısayolu yalnızca iPhone/iPad'de kurulabilir; değilse çıkmaz sokak gösterme.
            window.isNexusSiriSupported = function () {
              var ua = navigator.userAgent || '';
              var isiOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
              try {
                var cap = window.Capacitor;
                if (cap && typeof cap.getPlatform === 'function' && cap.getPlatform() === 'ios') isiOS = true;
              } catch (e) {}
              return isiOS;
            };
            if (!window.isNexusSiriSupported()) {
              var b = document.getElementById('siri-badge');
              if (b) b.classList.add('hidden');
            }

function toggleHomeSelector() {
  const modal = document.getElementById('home-selector-modal');
  const backdrop = document.getElementById('home-selector-backdrop');
  if (modal.classList.contains('-translate-y-full')) {
    modal.classList.remove('-translate-y-full');
    modal.classList.add('translate-y-0');
    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    backdrop.classList.add('opacity-100', 'pointer-events-auto');
  } else {
    modal.classList.remove('translate-y-0');
    modal.classList.add('-translate-y-full');
    backdrop.classList.remove('opacity-100', 'pointer-events-auto');
    backdrop.classList.add('opacity-0', 'pointer-events-none');
  }
}
// Ev adını gerçek veriden (nexusHousehold) senkronize et
(function () {
  var name = 'Evim';
  try {
    var homes = JSON.parse(nexusGetItem('nexusHousehold') || 'null');
    if (Array.isArray(homes) && homes.length && homes[0].name) name = homes[0].name;
  } catch (e) {}
  document.querySelectorAll('[data-bind="householdName"]').forEach(function (el) { el.textContent = name; });
})();

document.addEventListener('click', function (event) {
  var target = event.target instanceof Element ? event.target : null;
  var stopControl = target && target.closest('[data-smart-stop-propagation]');
  if (stopControl) {
    event.stopPropagation();
    return;
  }
  var control = target && target.closest('[data-smart-action]');
  if (!control) return;
  event.stopPropagation();
  switch (control.getAttribute('data-smart-action')) {
    case 'toggle-home-selector': toggleHomeSelector(); break;
    case 'toggle-quick-add': toggleQuickAdd(); break;
    case 'switch-tab': switchTab(control.getAttribute('data-tab-id'), control); break;
    case 'open-ai-chat':
      if (typeof window.openSmartAiChat === 'function') window.openSmartAiChat('');
      break;
    case 'delete-scenario':
      deleteStoredScenario(control.getAttribute('data-id'), control.getAttribute('data-scenario-type'));
      break;
  }
}, true);

document.addEventListener('keydown', function (event) {
  if (event.target instanceof HTMLElement && event.target.matches('[data-ai-smart-input]') && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    if (typeof window.openSmartAiChat === 'function') window.openSmartAiChat('');
  }
});

if (typeof lucide !== 'undefined') lucide.createIcons();

function switchTab(tabId, btnElement) {
      // Hide all tabs
      document.getElementById('tab-smart').classList.add('hidden');
      document.getElementById('tab-smart').classList.remove('block');
      document.getElementById('tab-clickrun').classList.add('hidden');
      document.getElementById('tab-clickrun').classList.remove('block');
      document.getElementById('tab-automation').classList.add('hidden');
      document.getElementById('tab-automation').classList.remove('block');

      // Show active tab
      document.getElementById(tabId).classList.remove('hidden');
      document.getElementById(tabId).classList.add('block');

      // Update button styles
      const buttons = [document.getElementById('btn-tab-smart'), document.getElementById('btn-tab-clickrun'), document.getElementById('btn-tab-automation')];
      buttons.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn === btnElement));
        btn.classList.remove('font-bold', 'text-gray-900', 'tab-active');
        btn.classList.add('font-semibold', 'text-gray-500');
      });

      btnElement.classList.remove('font-semibold', 'text-gray-500');
      btnElement.classList.add('font-bold', 'text-gray-900');
      btnElement.classList.add('tab-active');

      // Siri butonunu sadece Tıkla ve çalıştır sekmesinde ve yalnızca iOS/iPadOS cihazlarda göster
      const siriBadge = document.getElementById('siri-badge');
      if (siriBadge) {
          const siriSupported = typeof window.isNexusSiriSupported === 'function' && window.isNexusSiriSupported();
          if (tabId === 'tab-clickrun' && siriSupported) {
              siriBadge.classList.remove('hidden');
          } else {
              siriBadge.classList.add('hidden');
          }
      }
    }

function toggleQuickAdd() {
      const menu = document.getElementById('quick-add-menu');
      const backdrop = document.getElementById('quick-add-backdrop');
      if (!menu || !backdrop) return;

      if (menu.classList.contains('translate-y-full')) {
        menu.classList.remove('translate-y-full');
        menu.classList.add('open');
        backdrop.classList.remove('hidden');
      } else {
        menu.classList.add('translate-y-full');
        menu.classList.remove('open');
        backdrop.classList.add('hidden');
      }
    }

function deleteStoredScenario(id, type) {
        if (!id) return;
        const isAutomation = type === 'automation';
        const storageKey = isAutomation ? 'nexusCustomAutomations' : 'nexusCustomClickRun';
        const listType = isAutomation ? 'automation' : 'clickrun';
        const next = readAndNormalizeItems(storageKey, listType).filter((item) => item.id !== id);
        writeNormalizedItems(storageKey, next, listType);
        if (!isAutomation) {
          try {
            const selected = JSON.parse(nexusGetItem('nexusSelectedTapToRunCards') || '[]') || [];
            nexusSetItem('nexusSelectedTapToRunCards', JSON.stringify(selected.filter((itemId) => itemId !== id)));
          } catch (e) {}
        }
        renderCustomAutomations();
    }

    function renderCustomAutomations() {
        // Automations
        const autoContainer = document.getElementById('custom-automations-container');
        const activeBadge = document.getElementById('automation-active-count');

        // Click and Run
        const clickContainer = document.getElementById('custom-clickrun-container');

        // Verileri yükle ve normalize et
        const autos = readAndNormalizeItems('nexusCustomAutomations', 'automation');
        const clickruns = readAndNormalizeItems('nexusCustomClickRun', 'clickrun');

        if (autoContainer) {
          autoContainer.innerHTML = ''; // Clear previous items to prevent duplicates

          // Update active count badge (yalnız gerçekten etkin olanlar)
          const enabledAutos = autos.filter((a) => a.enabled !== false);
          if (activeBadge) {
            if (enabledAutos.length > 0) {
              activeBadge.textContent = enabledAutos.length + ' Aktif';
              activeBadge.classList.remove('hidden');
            } else {
              activeBadge.classList.add('hidden');
            }
          }

          // Son çalıştırma bilgisi (otomasyon motorunun gerçek günlüğü)
          let runs = {};
          try { runs = JSON.parse(nexusGetItem('nexusAutomationRuns') || '{}') || {}; } catch (e) {}

          autos.forEach((auto) => {
            const run = runs[auto.id];
            const triggerText = auto.trigger && auto.trigger.type === 'time' && auto.trigger.value
              ? (auto.trigger.value === 'sunset' ? 'Gün batımı' : (auto.trigger.value === 'sunrise' ? 'Gündoğumu' : auto.trigger.value))
              : null;
            let meta = '';
            if (triggerText && run) {
              meta = triggerText + ' · Son: ' + new Date(run.ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + (run.missed ? ' (kaçırıldı)' : '');
            } else if (triggerText) {
              meta = triggerText + ' · Henüz çalışmadı';
            } else if (run) {
              meta = 'Son: ' + new Date(run.ts).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
            }
            const div = document.createElement('div');
            div.className = "bg-white rounded-3xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-50 flex items-center justify-between gap-3 mt-4 cursor-pointer";
            div.setAttribute('tabindex', '0');
            div.setAttribute('role', 'group');
            div.setAttribute('aria-label', auto.title);
            div.addEventListener('keydown', (event) => {
              if (event.target === div && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); div.click(); }
            });
            div.addEventListener('click', () => {
              window.location.href = `nexus-scenario-settings.html?type=automation&id=${encodeURIComponent(auto.id)}&title=${encodeURIComponent(auto.title)}&desc=${encodeURIComponent(auto.desc)}&icon=${encodeURIComponent(auto.icon)}`;
            });
            div.innerHTML = `
                <div class="flex items-center gap-4 min-w-0">
                  <div class="w-12 h-12 rounded-2xl ${smartHtml(auto.bgClass)} ${smartHtml(auto.colorClass)} flex items-center justify-center shrink-0">
                    <i class="w-6 h-6" data-lucide="${smartHtml(auto.icon)}"></i>
                  </div>
                  <div class="min-w-0">
                    <h4 class="font-bold text-slate-800 text-sm truncate">${smartHtml(auto.title)}</h4>
                    <p class="text-xs text-slate-500 mt-0.5 line-clamp-2">${smartHtml(auto.desc)}</p>
                    ${meta ? `<p class="text-[10px] font-semibold text-slate-400 mt-1">${meta}</p>` : ''}
                  </div>
                </div>
                <div class="flex items-center gap-3 shrink-0">
                <button type="button" aria-label="Otomasyonu sil" data-smart-action="delete-scenario" data-id="${smartHtml(auto.id)}" data-scenario-type="automation" class="w-9 h-9 rounded-full bg-red-50 text-red-500 flex items-center justify-center active:scale-95 transition-transform">
                  <i class="w-4 h-4" data-lucide="trash-2"></i>
                </button>
                <label class="relative inline-flex items-center cursor-pointer" data-smart-stop-propagation>
                  <input type="checkbox" ${auto.enabled !== false ? 'checked' : ''} aria-label="${smartHtml(auto.title)}" class="sr-only peer auto-toggle" data-id="${smartHtml(auto.id)}" data-smart-stop-propagation>
                  <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4C7DFF]"></div>
                </label>
                </div>
            `;
            autoContainer.appendChild(div);
            // Toggle change → enabled durumunu storage'a yaz
            var toggleEl = div.querySelector('.auto-toggle');
            if (toggleEl) {
              toggleEl.addEventListener('change', (function(itemId) {
                return function() {
                  if (typeof updateItemById === 'function') {
                    updateItemById('nexusCustomAutomations', itemId, { enabled: this.checked });
                  }
                };
              })(auto.id));
            }
          });

          const emptyState = document.getElementById('empty-automation');
          if (emptyState) {
             if (autos && autos.length > 0) {
                 emptyState.classList.add('hidden');
             } else {
                 emptyState.classList.remove('hidden');
             }
          }
        }

      if (clickContainer) {
        clickContainer.innerHTML = ''; // Clear previous items
        clickruns.forEach((run) => {
          const btn = document.createElement('div');
          btn.className = "relative bg-gradient-to-br from-slate-50 to-gray-50 border border-gray-100 rounded-3xl p-5 text-left shadow-sm active:scale-95 transition-transform cursor-pointer";
          btn.setAttribute('role', 'button');
          btn.setAttribute('tabindex', '0');
          btn.addEventListener('click', () => {
            window.location.href = `nexus-scenario-settings.html?type=clickrun&id=${encodeURIComponent(run.id)}&title=${encodeURIComponent(run.title)}&desc=${encodeURIComponent(run.desc)}&icon=${encodeURIComponent(run.icon)}`;
          });
          btn.addEventListener('keydown', (event) => {
            if (event.target === btn && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); btn.click(); }
          });
          btn.innerHTML = `
            <button type="button" aria-label="Senaryoyu sil" data-smart-action="delete-scenario" data-id="${smartHtml(run.id)}" data-scenario-type="clickrun" class="absolute right-3 top-3 w-8 h-8 rounded-full bg-white text-red-500 border border-red-100 shadow-sm flex items-center justify-center active:scale-95 transition-transform">
              <i class="w-4 h-4" data-lucide="trash-2"></i>
            </button>
            <div class="w-10 h-10 rounded-full ${smartHtml(autoBgToLight(run.bgClass))} ${smartHtml(run.colorClass)} flex items-center justify-center mb-3">
              <i class="w-5 h-5" data-lucide="${smartHtml(run.icon)}"></i>
            </div>
            <h4 class="font-bold text-slate-800 pr-8">${smartHtml(run.title)}</h4>
            <p class="text-xs text-slate-500 mt-1">${smartHtml(run.desc)}</p>
          `;
          clickContainer.appendChild(btn);
        });
      }
      renderReadyScenes();

      // Show/hide empty states
      const emptyAuto = document.getElementById('empty-automation');
      if (emptyAuto) {
        // 'block' yazmak .nx-empty'nin flex (ortalı) düzenini bozup ikonu sol üste atıyordu; boş değer stil dosyasındaki düzeni korur.
        emptyAuto.classList.toggle('hidden', !!(autos && autos.length > 0));
      }

      const emptyClick = document.getElementById('empty-clickrun');
      if (emptyClick) {
        emptyClick.classList.toggle('hidden', !!(clickruns && clickruns.length > 0));
      }

      // Lucide ikonlarını güncelle
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }

      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    }

    // ---- Tıkla ve çalıştır: eşleşmiş cihazlara göre hazır senaryolar ----
    function qsEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
// Senaryo hex'i -> quick-scenes.css'teki birebir renk sinifi eki (META katalogu sabit).
function qsHexCls(hex) { return String(hex || '#4C7DFF').replace('#', '').toLowerCase(); }
    function deviceListText(devs) {
      var names = devs.map(function (d) { return d.name; });
      return names.slice(0, 2).join(', ') + (names.length > 2 ? ' +' + (names.length - 2) : '');
    }
    function renderReadyScenes() {
      var grid = document.getElementById('ready-scenes');
      var empty = document.getElementById('ready-empty');
      var sub = document.getElementById('ready-sub');
      var QS = window.nexusQuickScenes;
      if (!grid || !empty || !QS) return;
      grid.innerHTML = '';
      var avail = QS.available();
      if (!avail.length) {
        if (sub) sub.classList.add('hidden');
        empty.classList.remove('hidden');
        empty.innerHTML = '<div class="nx-empty__icon" aria-hidden="true"><i data-lucide="sparkles"></i></div>' +
          '<p class="nx-empty__title">Öneri hazır değil</p>' +
          '<p class="nx-empty__text">' + (QS.hasDevices()
            ? 'Eşleşmiş cihazlarına uyan hazır bir senaryo yok. Senaryolar ışık, perde, klima, kilit ya da robot süpürge gibi cihazlarla çalışır.'
            : 'Cihaz eklenince hazır senaryolar burada görünecek.') + '</p>' +
          '<a href="nexus-pair.html" class="nx-empty__cta"><i data-lucide="plus" class="w-4 h-4"></i> Cihaz ekle</a>';
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
      }
      if (sub) sub.classList.remove('hidden');
      empty.classList.add('hidden');
      grid.innerHTML = avail.map(function (s) {
        return '<button type="button" class="qs-tile" data-scene="' + qsEsc(s.id) + '">' +
          '<span class="qs-ico qs-ico--' + qsHexCls(s.hex) + '"><i data-lucide="' + qsEsc(s.icon) + '"></i></span>' +
          '<span class="qs-title">' + qsEsc(s.title) + '</span>' +
          '<span class="qs-thumbs">' + s.devices.slice(0, 4).map(function (d) { return d.thumb; }).join('') + '</span>' +
          '<span class="qs-meta">' + s.affected + ' cihaz · ' + qsEsc(deviceListText(s.devices)) + '</span>' +
          '<span class="qs-run qs-run--' + qsHexCls(s.hex) + '"><i data-lucide="play"></i><span class="qs-run-text">Çalıştır</span></span>' +
          '</button>';
      }).join('');
      Array.prototype.forEach.call(grid.querySelectorAll('.qs-tile'), function (tile) {
        tile.addEventListener('click', function () { runReady(tile.getAttribute('data-scene'), tile); });
      });
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    function runReady(sceneId, el) {
      var QS = window.nexusQuickScenes;
      if (!QS || !el || el.dataset.busy) return;
      el.dataset.busy = '1';
      var label = el.querySelector('.qs-run-text') || el.querySelector('.qs-meta');
      var before = label ? label.textContent : '';
      var toast = function (m, t) { if (window.nexusToast) window.nexusToast(m, { type: t }); };
      var res;
      try { res = QS.run(sceneId); } catch (e) { res = null; }
      if (!res) { toast('Senaryo çalıştırılamadı.', 'error'); delete el.dataset.busy; return; }
      if (!res.changed) {
        toast(res.summary, 'error');
        delete el.dataset.busy;
        return;
      }
      toast(res.summary, 'success');
      el.classList.add('is-done');
      if (label) label.textContent = res.changed + ' cihaz ayarlandı';
      res.failedNames.then(function (names) {
        if (names.length) {
          el.classList.remove('is-done'); el.classList.add('is-warn');
          if (label) label.textContent = names.length >= res.changed ? 'Ulaşılamadı' : names.length + ' ulaşılamadı';
          toast(names.slice(0, 3).join(', ') + (names.length > 3 ? ' +' + (names.length - 3) : '') + ' cihazına ulaşılamadı; cihazın açık ve aynı Wi-Fi\'da olduğundan emin ol.', 'error');
        }
      });
      setTimeout(function () {
        el.classList.remove('is-done', 'is-warn');
        if (label) label.textContent = before;
        delete el.dataset.busy;
      }, 3200);
    }

    function autoBgToLight(bgClass) {
       // Convert bg-red-500/10 to bg-red-100 for the button style, just a simple fallback
       if(bgClass.includes('emerald')) return 'bg-emerald-100';
       if(bgClass.includes('blue')) return 'bg-blue-100';
       if(bgClass.includes('amber')) return 'bg-orange-100';
       if(bgClass.includes('cyan')) return 'bg-cyan-100';
       if(bgClass.includes('red')) return 'bg-red-100';
       if(bgClass.includes('7C5CFF')) return 'bg-purple-100';
       return 'bg-gray-100';
    }

    // Öneriler cihazlara göre puanlanır ve en alakalı 6 kart gösterilir (her kartın kendi görseli vardır, tekrar yok).
    function smartRecCard(item, esc) {
      return '<a href="nexus-smart-app-detail.html?id=' + encodeURIComponent(item.id) + '" class="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center space-x-4 cursor-pointer active:scale-[0.98] transition-transform block">' +
        '<div class="w-32 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 relative">' +
        '<img alt="" class="w-full h-full object-cover" src="' + esc(item.heroImage) + '" loading="lazy"/>' +
        '<div class="absolute inset-0 bg-black/10"></div>' +
        '</div>' +
        '<div class="min-w-0">' +
        '<h4 class="font-bold text-gray-900 leading-tight" data-smart-recommendation-title>' + esc(item.title) + '</h4>' +
        '<p class="text-xs text-gray-500 mt-1 leading-snug">' + esc(item.subtitle) + '</p>' +
        '</div>' +
        '</a>';
    }
    function renderSmartRecommendations() {
      var container = document.getElementById('smart-recommendations-container');
      if (!container || typeof window.getRecommendedSmartApps !== 'function') return;
      var esc = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
      // Her zaman 6 kart: 2 eşit satır × 3 eşit kart; cihaz eklendiyse en alakalı 6'sı, yoksa varsayılan 6.
      var apps = window.getRecommendedSmartApps(6);
      if (!apps || !apps.length) return;
      container.innerHTML = apps.map(function (item) { return smartRecCard(item, esc); }).join('');
    }

    // Switch to tab if URL has ?tab=...
    window.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('nav[data-purpose="tabs"] > button').forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.classList.contains('tab-active')));
      });
      const urlParams = new URLSearchParams(window.location.search);
      const tab = urlParams.get('tab');
      if (tab === 'tab-automation') {
        const btn = document.getElementById('btn-tab-automation');
        if (btn) switchTab('tab-automation', btn);
      } else if (tab === 'tab-clickrun') {
        const btn = document.getElementById('btn-tab-clickrun');
        if (btn) switchTab('tab-clickrun', btn);
      }
      renderCustomAutomations();
      renderSmartRecommendations();
    });

    window.addEventListener('pageshow', function(e) {
      if (e.persisted) {
        renderCustomAutomations();
        renderSmartRecommendations();
        if (typeof lucide !== 'undefined') lucide.createIcons();
      }
    });

(function () {
  function activeSmartType() {
    var automationTab = document.getElementById('tab-automation');
    return automationTab && automationTab.classList.contains('block') ? 'automation' : 'clickrun';
  }
  window.openSmartAiChat = function (raw) {
    var text = (raw || '').trim();
    var type = activeSmartType();
    // Çubuğa basınca kullanıcı adına mesaj gönderilmez: boşsa input boş açılır, yazılmış metin varsa input'a konur.
    var target = type === 'automation' ? 'otomasyon' : 'tıkla ve çalıştır';
    window.location.href = 'nexus-chat.html?type=' + encodeURIComponent(type) +
      (text ? '&promptText=' + encodeURIComponent(target + ' için yapay zeka ile oluştur: ' + text) : '');
  }
  // Sahte giriş (span) artık yazılabilir değil: Enter ile gönderme kalktı,
  // tıklama doğrudan openSmartAiChat'e gider.
})();
