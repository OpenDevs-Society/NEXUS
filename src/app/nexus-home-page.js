(function () {
  function g(k) { try { return window.nexusGetItem ? window.nexusGetItem(k) : localStorage.getItem(k); } catch (e) { return null; } }
  function arr(k) { try { var v = JSON.parse(g(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function updateAside() {
    var autos = arr('nexusCustomAutomations');
    var total = 0, active = 0, waiting = 0, unknown = 0;
    forEachHomeDevice(function (device, index) {
      total++;
      if (device.protocol === 'wol') { unknown++; return; }
      if (homeDeviceUnavailable(device, index)) { waiting++; return; }
      var state = window.NX.stateOf(device);
      if (state.switch === true) active++;
      else if (state.switch !== false) unknown++;
    });
    var dEl = document.getElementById('nx-aside-dev-count');
    var aEl = document.getElementById('nx-aside-auto-count');
    var onEl = document.getElementById('nx-aside-active-count');
    if (dEl) dEl.textContent = String(total);
    if (aEl) aEl.textContent = String(autos.length);
    if (onEl) onEl.textContent = active || !(unknown || waiting) ? String(active) : '—';
    var sDot = document.getElementById('nx-aside-dot');
    var sTxt = document.getElementById('nx-aside-status-text');
    if (sDot && sTxt) {
      var tt = window.nexusT || function (a) { return a; };
      sDot.className = 'nx-sdot' + (waiting ? ' is-warn' : active ? ' is-on' : '');
      if (!total) sTxt.textContent = tt('Henüz cihaz eklenmedi', 'No devices added yet');
      else if (waiting === total) sTxt.textContent = tt('Bağlı cihaz yok', 'No devices connected');
      else if (waiting) sTxt.textContent = tt('{0} cihaz bağlı değil', '{0} not connected').replace('{0}', waiting);
      else if (active) sTxt.textContent = tt('Evde açık cihaz var', 'Devices are on at home');
      else if (unknown) sTxt.textContent = tt('Durum okunmadı', 'State not read');
      else sTxt.textContent = tt('Tüm cihazlar kapalı', 'All devices are off');
    }
  }
  /* Favori kartların durum noktası: yalnızca gerçek duruma göre yeşil yanar */
  function paintFavDots() {
    ['card-weather', 'card-dnd', 'card-energy', 'card-ai-protect'].forEach(function (id) {
      var card = document.getElementById(id);
      if (!card) return;
      var p = card.querySelector('p[id]');
      if (!p) return;
      var txt = (p.textContent || '').trim();
      var off = p.classList.contains('nx-fav-empty') || /^(Kapalı|Strateji yok|Henüz|Konum seçilmedi|Off|No |Not )/i.test(txt) || !txt;
      card.setAttribute('data-live', off ? '0' : '1');
    });
  }
  (function () {
    var grid = document.getElementById('favorites-grid');
    if (!grid || !window.MutationObserver) return;
    new MutationObserver(paintFavDots).observe(grid, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('load', paintFavDots);
    paintFavDots();
  })();
  updateAside();
  window.nexusUpdateAside = updateAside;
  window.addEventListener('storage', updateAside);
  window.addEventListener('focus', updateAside);
})();

document.addEventListener('click', function (event) {
  var target = event.target instanceof Element ? event.target : null;
  var control = target && target.closest('[data-home-action]');
  if (!control) return;
  switch (control.getAttribute('data-home-action')) {
    case 'toggle-home-selector': toggleHomeSelector(); break;
    case 'toggle-quick-add': toggleQuickAdd(); break;
    case 'open-search':
      if (window.nexusOpenPalette) window.nexusOpenPalette(control);
      break;
    case 'open-ai-helper':
      event.preventDefault();
      event.stopPropagation();
      window.location.href = 'nexus-chat.html?helper=ready';
      break;
    case 'toggle-favorites':
    case 'toggle-devices': {
      var grid = document.getElementById(control.getAttribute('aria-controls'));
      if (!grid) break;
      var collapsed = grid.classList.toggle('hidden');
      control.classList.toggle('-rotate-90', collapsed);
      control.setAttribute('aria-expanded', String(!collapsed));
      var key = grid.id === 'favorites-grid' ? 'nexusFavoritesCollapsed' : 'nexusDevicesCollapsed';
      nexusSetItem(key, String(collapsed));
      if (grid.id === 'dynamic-devices-grid') syncDeviceAddLink();
      break;
    }
  }
});

lucide.createIcons();

    function syncCards() {
      var selectedSmartHome = null;
      try {
        selectedSmartHome = JSON.parse(nexusGetItem('nexusSelectedSmartHomeCards') || 'null');
      } catch(e) {}
      var selectedIds = Array.isArray(selectedSmartHome) ? selectedSmartHome : ['weather', 'energy', 'dnd', 'ai-protect'];

      ['weather', 'dnd', 'energy', 'ai-protect'].forEach(function(id) {
        var el = document.getElementById('card-' + id);
        if (el) {
          el.classList.toggle('hidden', selectedIds.indexOf(id) === -1);
        }
      });

      // Harita sayfasında kaydedilen hava durumu konumuyla senkron.
      // Öncelik: kayıtlı koordinatlar (nexusWeatherCoords) — sokak/mahalle adları
      // şehir geokodlamasında bulunamayabilir; koordinat her zaman çalışır.
      var loc = nexusGetItem('nexusWeatherLocation');
      var weatherEl = document.getElementById('weather-location');
      // Boş favori kartı (konum yok) bir sonraki adımı göstersin: metin birincil renkte + ok.
      if (weatherEl && loc) weatherEl.classList.remove('nx-fav-empty');
      function looksLikeCoords(v) {
        // Eski kayıtlarda konum adı alanına "41.0150, 28.9850" gibi koordinat yazılmış olabilir
        return /-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}/.test(String(v || ''));
      }
      function describeWeather(code) {
        var desc = 'Açık';
        if (code >= 1 && code <= 3) desc = 'Bulutlu';
        if (code >= 45 && code <= 48) desc = 'Sisli';
        if (code >= 51 && code <= 67) desc = 'Yağmurlu';
        if (code >= 71 && code <= 77) desc = 'Karlı';
        if (code >= 80 && code <= 82) desc = 'Sağanak Yağışlı';
        if (code >= 95) desc = 'Fırtınalı';
        return desc;
      }
      function showForecast(lat, lon) {
        return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true')
          .then(function(res2) { return res2.json(); })
          .then(function(data2) {
            if (data2.current_weather) {
              var tF = (typeof nexusGetItem === 'function' && nexusGetItem('nexusTempUnit') === 'F');
              var temp = Math.round(tF ? data2.current_weather.temperature * 9 / 5 + 32 : data2.current_weather.temperature);
              var desc = describeWeather(data2.current_weather.weathercode);
              // Seçilen konumun adını da göster (kısaltılmış); koordinat asla gösterilmez
              var shortLoc = (loc || '').split(',')[0].trim();
              if (looksLikeCoords(shortLoc) || looksLikeCoords(loc)) shortLoc = '';
              var wLine = temp + (tF ? '°F ' : '°C ') + desc + (shortLoc ? ' · ' + shortLoc : '');
              weatherEl.textContent = wLine;
              weatherEl.removeAttribute('data-hydrated');
              try { nexusSetItem('nexusWeatherLineCache', wLine); } catch (e) {}
            } else {
              if (!nexusGetItem('nexusWeatherLineCache')) weatherEl.textContent = 'Veri alınamadı';
            }
          });
      }
      if (loc && weatherEl) {
        // Önbellekte son başarılı satır varsa "Yükleniyor..." gösterme — hidrate scripti
        // zaten değeri yazdı; ağ cevabı gelince sessizce güncellenir.
        var wCached2 = nexusGetItem('nexusWeatherLineCache');
        if (!wCached2 && weatherEl.getAttribute('data-hydrated') !== '1') weatherEl.textContent = "Yükleniyor...";
        var coords = null;
        try { coords = JSON.parse(nexusGetItem('nexusWeatherCoords') || 'null'); } catch(e) {}
        if (coords && isFinite(coords.lat) && isFinite(coords.lon)) {
          showForecast(coords.lat, coords.lon)
            .catch(function(err) { if (!nexusGetItem('nexusWeatherLineCache')) weatherEl.textContent = "Bağlantı Hatası"; });
        } else {
          fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(loc) + '&count=1&language=tr&format=json')
            .then(function(res) { return res.json(); })
            .then(function(data) {
              if (data.results && data.results.length > 0) {
                return showForecast(data.results[0].latitude, data.results[0].longitude);
              }
              weatherEl.textContent = "Konum Bulunamadı";
            })
            .catch(function(err) {
              if (!nexusGetItem('nexusWeatherLineCache')) weatherEl.textContent = "Bağlantı Hatası";
            });
        }
      }

      // Enerji kartı: gerçek durum. Tüketim sayacı entegrasyonu olmadığı için
      // uydurma kWh değeri GÖSTERİLMEZ. Bunun yerine etkin tasarruf
      // stratejisi sayısı (nexusEnergyEnabledMap) gösterilir; yoksa dürüst boş durum.
      var energyEl = document.getElementById('energy-today');
      if (energyEl) {
        var enabledMap = {};
        try { enabledMap = JSON.parse(nexusGetItem('nexusEnergyEnabledMap') || '{}'); } catch(e) { enabledMap = {}; }
        var activeCount = 0;
        if (enabledMap && typeof enabledMap === 'object') {
          Object.keys(enabledMap).forEach(function(k) { if (enabledMap[k] && window.nexusEnergyStrategies?.active(k)) activeCount++; });
        }
        if (activeCount > 0) {
          energyEl.textContent = activeCount + ' strateji etkin';
        } else {
          energyEl.textContent = 'Strateji yok';
        }
        energyEl.classList.toggle('nx-fav-empty', !(activeCount > 0));
      }

      // Rahatsız Etme (DND) Senkronizasyonu
      var dndEl = document.getElementById('dnd-state');
      function renderDndCard() {
        if (!dndEl) return;
        var state = nexusGetItem('nexusDndState');
        var scheduleRaw = nexusGetItem('nexusDndSchedule');
        var endTime = parseInt(nexusGetItem('nexusDndEndTime') || '0', 10);
        var displayText = 'Kapalı';
        var isActive = false;

        if (state && state !== 'Kapalı') {
          if (endTime) {
            var remainMs = endTime - Date.now();
            if (remainMs <= 0) {
              // Süre doldu: durumu gerçekten kapat
              nexusSetItem('nexusDndState', 'Kapalı');
              nexusRemoveItem('nexusDndEndTime');
              nexusSetItem('nexusDndActive', 'false');
            } else {
              // Kalan süre geri sayımı: "3 saatlik" yerine örn. 23:45 kaldı
              var totalMin = Math.ceil(remainMs / 60000);
              var h = Math.floor(totalMin / 60);
              var m = totalMin % 60;
              displayText = h + ':' + String(m).padStart(2, '0') + ' kaldı';
              isActive = true;
            }
          } else {
            // Eski kayıt (bitiş zamanı yok): etiketi olduğu gibi göster
            displayText = state;
            isActive = true;
          }
        }

        if (!isActive && scheduleRaw) {
          try {
            var s = JSON.parse(scheduleRaw);
            if (s.start && s.end) {
              displayText = s.start + ' - ' + s.end + ' Planlı';
              isActive = true;
            }
          } catch(e){}
        }

        dndEl.textContent = displayText;
        if (isActive) {
          dndEl.classList.remove('text-slate-400');
          dndEl.classList.add('text-[#FF3B5C]', 'font-semibold');
        } else {
          dndEl.classList.remove('text-[#FF3B5C]', 'font-semibold');
          dndEl.classList.add('text-slate-400');
        }
      }
      renderDndCard();
      // Geri sayımı güncel tut (dakika hassasiyeti yeterli)
      clearInterval(window.nexusDndCardTimer);
      window.nexusDndCardTimer = setInterval(renderDndCard, 30000);

      // Gerçek hane adıyla senkron (nexusHousehold)
      var householdName = typeof window.getPrimaryHouseholdName === 'function'
        ? window.getPrimaryHouseholdName()
        : (nexusGetItem('nexusHouseholdName') || 'Evim');
      document.querySelectorAll('[data-bind="householdName"]').forEach(function (el) { el.textContent = householdName; });

      // Kullanıcı Bilgileri sayfasında değiştirilen fotoğrafla senkron
      var avatar = nexusGetItem('nexusAvatar');
      if (avatar) {
        var avatarEl = document.getElementById('home-avatar');
        if (avatarEl) avatarEl.src = avatar;
      }

      // AI Koruma kartı senkronizasyonu
      var aiProtectEl = document.getElementById('ai-protect-state');
      if (aiProtectEl) {
        var aiStatus = null;
        try { aiStatus = JSON.parse(nexusGetItem('nexusAiProtectStatus') || 'null'); } catch(e){}
        var aiTr = window.nexusT || function (t) { return t; };
        if (aiStatus && aiStatus.enabled) {
          var aiThreats = aiStatus.threats || 0;
          aiProtectEl.textContent = aiTr('Aktif · {0} olay', 'Active · {0} events').split('{0}').join(aiThreats);
          aiProtectEl.classList.remove('nx-fav-empty');
        } else {
          aiProtectEl.classList.add('nx-fav-empty');
          // Kaydedilmiş bir koruma durumu yoksa "güvenli" demek gerçeği yansıtmaz.
          aiProtectEl.textContent = aiTr('Henüz açılmadı', 'Not turned on yet');
        }
      }

      // Extra smart home kartları ve tap-to-run bölümünü doldur
      if (typeof window.renderExtraSmartHomeCards === 'function') window.renderExtraSmartHomeCards();
      if (typeof window.renderTapToRunCards === 'function') window.renderTapToRunCards();
      if (typeof window.renderDevices === 'function') window.renderDevices();
      if (typeof window.renderNexusDevices === 'function') {
        window.renderNexusDevices();
      }
    }

    // Call on load
    syncCards();

    // Favoriler ve Cihazlar collapse durumunu restore et
    (function() {
      var favGrid = document.getElementById('favorites-grid');
      var favToggleBtn = document.getElementById('favorites-toggle-btn');
      if (favGrid && nexusGetItem('nexusFavoritesCollapsed') === 'true') {
        favGrid.classList.add('hidden');
        if (favToggleBtn) { favToggleBtn.classList.add('-rotate-90'); favToggleBtn.setAttribute('aria-expanded', 'false'); }
      }
      var devGrid = document.getElementById('dynamic-devices-grid');
      var devToggleBtn = document.getElementById('devices-toggle-btn');
      if (devGrid && nexusGetItem('nexusDevicesCollapsed') === 'true') {
        devGrid.classList.add('hidden');
        syncDeviceAddLink();
        if (devToggleBtn) { devToggleBtn.classList.add('-rotate-90'); devToggleBtn.setAttribute('aria-expanded', 'false'); }
      }
    })();

    // Call when page is restored from bfcache
    window.addEventListener('pageshow', function(event) {
      if (event.persisted) {
        syncCards();
      }
    });

    // Also call on visibilitychange just to be absolutely sure for mobile web views
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) {
        syncCards();
      }
    });

    // renderNexusDevices alias — data.js'teki renderDevices ile aynı
    if (typeof window.renderDevices === 'function' && typeof window.renderNexusDevices === 'undefined') {
      window.renderNexusDevices = window.renderDevices;
    }

    // Quick add menu open/close
    function toggleQuickAdd() {
      document.getElementById('quick-add-menu').classList.toggle('open');
      document.getElementById('quick-add-backdrop').classList.toggle('hidden');
    }

function toggleHomeSelector() {
  const modal = document.getElementById('home-selector-modal');
  const backdrop = document.getElementById('home-selector-backdrop');

  // If it's currently hidden (-translate-y-full)
  if (modal.classList.contains('-translate-y-full')) {
    // Show it
    modal.classList.remove('-translate-y-full');
    modal.classList.add('translate-y-0');

    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    backdrop.classList.add('opacity-100', 'pointer-events-auto');
  } else {
    // Hide it
    modal.classList.remove('translate-y-0');
    modal.classList.add('-translate-y-full');

    backdrop.classList.remove('opacity-100', 'pointer-events-auto');
    backdrop.classList.add('opacity-0', 'pointer-events-none');
  }
}

if (window.NexusSheetGestures) {
  window.NexusSheetGestures.bindBottomSheet({
    sheetId: 'quick-add-menu',
    handleId: 'quick-add-handle',
    backdropId: 'quick-add-backdrop',
    isOpen: function () { return document.getElementById('quick-add-menu').classList.contains('open'); },
    close: toggleQuickAdd
  });

  window.NexusSheetGestures.bindTopSheet({
    sheetId: 'home-selector-modal',
    handleId: 'home-selector-handle',
    backdropId: 'home-selector-backdrop',
    isOpen: function () { return document.getElementById('home-selector-modal').classList.contains('translate-y-0'); },
    close: toggleHomeSelector
  });
}

// Pull-to-refresh implementation for mobile dashboard
(function initPullToRefresh() {
  var startY = 0;
  var pullDist = 0;
  var isPulling = false;
  var ptr = document.getElementById('nexus-ptr');
  var ptrIcon = document.getElementById('nexus-ptr-icon');
  var ptrText = document.getElementById('nexus-ptr-text');
  if (!ptr) return;
  // Çekme-yenileme yalnızca dokunmatik ekranlar için. Masaüstünde gizli rozet
  // sabit başlığın altında durmasın diye düğümü kaldır (ekran okuyucuya da görünmez).
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) { ptr.remove(); return; }

  window.addEventListener('touchstart', function(e) {
    if (window.scrollY <= 2 && e.touches.length === 1) {
      startY = e.touches[0].clientY;
      isPulling = true;
    }
  }, { passive: true });

  window.addEventListener('touchmove', function(e) {
    if (!isPulling) return;
    var currentY = e.touches[0].clientY;
    pullDist = currentY - startY;
    if (pullDist > 15 && window.scrollY <= 2) {
      ptr.classList.remove('hidden');
      ptr.style.opacity = String(Math.min(1, pullDist / 60));
      ptr.style.transform = 'translate(-50%, ' + Math.min(pullDist * 0.35, 25) + 'px)';
      if (pullDist > 65) {
        ptrText.textContent = 'Yenilemek için bırakın';
      } else {
        ptrText.textContent = 'Yenilemek için çekin';
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', function() {
    if (!isPulling) return;
    isPulling = false;
    if (pullDist > 65 && window.scrollY <= 2) {
      if (typeof window.nexusHaptic === 'function') window.nexusHaptic('medium');
      if (window.nexusFeedback) window.nexusFeedback.play('pull');
      if (ptrIcon) ptrIcon.classList.remove('hidden');
      if (ptrText) ptrText.textContent = 'Yenileniyor…';
      if (typeof window.renderDevices === 'function') window.renderDevices();
      if (window.nexusCloud && typeof window.nexusCloud.syncNow === 'function') window.nexusCloud.syncNow();
      setTimeout(function() {
        ptr.style.opacity = '0';
        ptr.style.transform = 'translate(-50%, 0)';
        if (ptrIcon) ptrIcon.classList.add('hidden');
        if (ptrText) ptrText.textContent = 'Yenilendi';
        setTimeout(function() { if (!isPulling) ptr.classList.add('hidden'); }, 220);
      }, 650);
    } else {
      ptr.style.opacity = '0';
      ptr.style.transform = 'translate(-50%, 0)';
      setTimeout(function() { if (!isPulling) ptr.classList.add('hidden'); }, 220);
    }
    pullDist = 0;
  }, { passive: true });
})();

(function () {
  // Bugün paneli: nexusEvents (automation-engine, sahneler, bildirimler) tek kaynağından bugünün son 5 olayı.
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function applyTodayStyles(root) {
    root.querySelectorAll("[data-nx-today-row]").forEach(function (el) {
      Object.assign(el.style, { display: "flex", alignItems: "center", gap: "10px" });
    });
    root.querySelectorAll("[data-nx-today-icon]").forEach(function (el) {
      Object.assign(el.style, {
        width: "32px", height: "32px", borderRadius: "10px",
        background: el.getAttribute("data-nx-bg"), color: el.getAttribute("data-nx-fg"),
        display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: "0"
      });
    });
    root.querySelectorAll("[data-nx-today-text]").forEach(function (el) {
      Object.assign(el.style, { flex: "1", minWidth: "0" });
    });
    root.querySelectorAll("[data-nx-today-time]").forEach(function (el) {
      Object.assign(el.style, { flexShrink: "0" });
    });
  }
  function render() {
    var list = document.getElementById("nx-today-list"), empty = document.getElementById("nx-today-empty");
    if (!list || !empty) return;
    var ev = [];
    try { ev = JSON.parse(window.nexusGetItem("nexusEvents") || "[]"); } catch (e) {}
    if (!Array.isArray(ev)) ev = [];
    var today = new Date().toDateString();
    ev = ev.filter(function (x) { var d = new Date(x && x.ts); return x && x.title && !isNaN(d.getTime()) && d.toDateString() === today; })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 5);
    function evIcon(title) {
      var s = String(title || "").toLowerCase();
      if (/enerji|tasarruf|güç|watt|kwh|bekleme/.test(s)) return { bg: "rgba(245,158,11,0.14)", fg: "#d97706", d: "M13 2 3 14h9l-1 8 10-12h-9l1-8z" };
      if (/güvenlik|alarm|kilit|koruma|tehdit|acil/.test(s)) return { bg: "rgba(16,185,129,0.14)", fg: "#059669", d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" };
      if (/sahne|senaryo|mod|otomasyon|günaydın|uyku/.test(s)) return { bg: "rgba(139,92,246,0.14)", fg: "#7c3aed", d: "m12 3-1.9 5.8L4.3 10.7l5.8 1.9L12 18.4l1.9-5.8 5.8-1.9-5.8-1.9Z" };
      return { bg: "rgba(76,125,255,0.14)", fg: "#4C7DFF", d: "M12 3v8M6.4 6.6a8 8 0 1 0 11.2 0" };
    }
    list.innerHTML = ev.map(function (x) {
      var t = new Date(x.ts).toLocaleTimeString(window.nexusLocale || "tr-TR", { hour: "2-digit", minute: "2-digit" });
      var ic = evIcon(x.title);
      return "<li class=\"nx-today__row\" data-nx-today-row>" +
        "<span data-nx-today-icon data-nx-bg=\"" + ic.bg + "\" data-nx-fg=\"" + ic.fg + "\">" +
        "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"" + ic.d + "\"/></svg></span>" +
        "<span class=\"nx-today__txt\" data-nx-today-text><b>" + esc(x.title) + "</b>" + (x.detail ? "<small>" + esc(x.detail) + "</small>" : "") + "</span>" +
        "<time class=\"nx-today__time\" data-nx-today-time>" + esc(t) + "</time></li>";
    }).join("");
    applyTodayStyles(list);
    list.hidden = !ev.length;
    empty.hidden = !!ev.length;
  }
  render();
  window.addEventListener("storage", function (e) { if (e && e.key && /nexusEvents$/.test(e.key)) render(); });
  window.addEventListener("focus", render);
})();
