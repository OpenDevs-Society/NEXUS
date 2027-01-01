// Tek boş durum ve masaüstü metrikleri: mevcut gerçek değerleri yansıtır, kendi verisi yoktur.
  (function () {
    function txt(id) { var el = document.getElementById(id); return el ? (el.textContent || '').trim() : ''; }
    function sync() {
      var live = txt('live-power') || '—', today = txt('eh-today') || '—', week = txt('eh-week') || '—';
      var hist = document.getElementById('eh-body');
      var hasHistory = !!(hist && !hist.classList.contains('hidden'));
      var meters = false;
      try {
        var ds = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || [];
        meters = !!(window.NX && ds.some(function (d) {
          return NX.availableForScene(d) && NX.hasCap(d, 'energy');
        }));
      } catch (e) {}
      // Düzen geçmiş varlığına göre seçilir (önceden !meters && !hasHistory idi; ölçer olup
      // geçmişi olmayan kullanıcıda sol kolon boş kalıp stratejiler sağ kolona sıkışıyordu).
      var empty = !hasHistory;
      var card = document.getElementById('energy-empty');
      // Geçmiş varsa "henüz ölçüm yok" denemez; cihaz sonradan kaldırılmış olsa bile
      // gerçek geçmiş görünür kalır ve prompt geçmişin altına düşmez.
      if (card) card.hidden = hasHistory || meters;
      document.documentElement.classList.toggle('nx-energy-empty', empty);
      document.documentElement.classList.toggle('nx-energy-has-meters', meters);
      var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
      set('m-live', live); set('m-today', hasHistory ? today : '—'); set('m-week', hasHistory ? week : '—');
    }
    sync();
    ['live-power', 'eh-today', 'eh-week'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && window.MutationObserver) new MutationObserver(sync).observe(el, { childList: true, characterData: true, subtree: true });
    });
    setTimeout(sync, 0);
  })();
