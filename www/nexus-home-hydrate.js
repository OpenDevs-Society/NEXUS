// İLK BOYAMA hidrasyonu: favori kart değerleri depodan senkron okunup ilk boyadan önce
// uygulanır — "yanlış değer görünüp sonra düzelmesi" önlenir. Asıl render syncCards()
// (sayfa sonu) tarafından yapılır; bu yalnız erken boyama içindir, değerler aynı kaynaktan.
(function () {
  function g(k) { try { return window.nexusGetItem ? window.nexusGetItem(k) : null; } catch (e) { return null; } }
  if (window.nxHydrateEarly) window.nxHydrateEarly();
  // Enerji kartı
  var eEl = document.getElementById('energy-today');
  if (eEl) {
    var map = {}; try { map = JSON.parse(g('nexusEnergyEnabledMap') || '{}'); } catch (e) {}
    var n = 0; Object.keys(map).forEach(function (k) { if (map[k] && window.nexusEnergyStrategies?.active(k)) n++; });
    eEl.textContent = n > 0 ? n + ' strateji etkin' : 'Strateji yok';
    eEl.classList.toggle('nx-fav-empty', !(n > 0));
  }
  // DND kartı (syncCards'taki renderDndCard ile aynı kurallar)
  var dEl = document.getElementById('dnd-state');
  if (dEl) {
    var st = g('nexusDndState'), sch = g('nexusDndSchedule'), end = parseInt(g('nexusDndEndTime') || '0', 10);
    var txt = 'Kapalı', act = false;
    if (st && st !== 'Kapalı') {
      if (end) {
        var rem = end - Date.now();
        if (rem > 0) { var tm = Math.ceil(rem / 60000); txt = Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0') + ' kaldı'; act = true; }
      } else { txt = st; act = true; }
    }
    if (!act && sch) { try { var s2 = JSON.parse(sch); if (s2.start && s2.end) { txt = s2.start + ' - ' + s2.end + ' Planlı'; act = true; } } catch (e) {} }
    dEl.textContent = txt;
    dEl.classList.toggle('text-[#FF3B5C]', act);
    dEl.classList.toggle('font-semibold', act);
    dEl.classList.toggle('text-slate-400', !act);
  }
  // AI Koruma kartı
  var aEl = document.getElementById('ai-protect-state');
  if (aEl) {
    var as = null; try { as = JSON.parse(g('nexusAiProtectStatus') || 'null'); } catch (e) {}
    var t = window.nexusT || function (x) { return x; };
    if (as && as.enabled) { aEl.textContent = t('Aktif · {0} olay', 'Active · {0} events').split('{0}').join(as.threats || 0); aEl.classList.remove('nx-fav-empty'); }
    else { aEl.textContent = t('Henüz açılmadı', 'Not turned on yet'); aEl.classList.add('nx-fav-empty'); }
  }
  // Hava durumu: son başarılı satır önbellekten ANINDA gösterilir; ağ cevabı gelince
  // syncCards sessizce günceller. Önbellek yoksa ilk durum metni kalır.
  var wEl = document.getElementById('weather-location');
  var wCached = g('nexusWeatherLineCache');
  if (wEl && wCached && g('nexusWeatherLocation')) {
    wEl.textContent = wCached;
    wEl.classList.remove('nx-fav-empty');
    wEl.setAttribute('data-hydrated', '1');
  }
})();
