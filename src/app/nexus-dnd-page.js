// Süresi dolmuş DnD seçimini temizle
    (function() {
      try {
        var endTime = nexusGetItem('nexusDndEndTime');
        if (endTime && Date.now() > parseInt(endTime, 10)) {
          nexusRemoveItem('nexusDndEndTime');
          nexusRemoveItem('nexusDndActive');
          nexusRemoveItem('nexusDndSelection');
        }
      } catch(e) {}
    })();
    // Move the checkmark to the tapped DND option and persist the choice
    function selectDnd(item) {
      document.querySelectorAll('#dnd-options .dnd-check').forEach(function (c) {
        c.classList.add('hidden');
      });
      item.querySelector('.dnd-check').classList.remove('hidden');

      // Dil bağımsız değer (data-dnd): saat sayısı ya da "off"
      var v = item.getAttribute('data-dnd');
      var stateLabel = v === 'off' ? 'Kapalı' : v + ' saatliğine';
      nexusSetItem('nexusDndState', stateLabel);

      if (stateLabel === 'Kapalı') {
        nexusRemoveItem('nexusDndEndTime');
        // notify.js nexusDndActive'i de okur; burada temizlenmezse başka
        // yoldan (asistan) açılan DND hiç kapanmamış olur.
        nexusSetItem('nexusDndActive', 'false');
      } else {
        var hoursMatch = stateLabel.match(/(\d+)/);
        if (hoursMatch) {
          var hours = parseInt(hoursMatch[1]);
          var endTime = Date.now() + (hours * 60 * 60 * 1000);
          nexusSetItem('nexusDndEndTime', endTime);
        }
      }
    }
    // Restore the previously saved selection
    (function () {
      var state = nexusGetItem('nexusDndState');
      if (!state || state === 'Kapalı') return;
      document.querySelectorAll('#dnd-options li').forEach(function (li) {
        var v = li.getAttribute('data-dnd');
        var on = v !== 'off' && state.indexOf(v + ' ') === 0;
        li.querySelector('.dnd-check').classList.toggle('hidden', !on);
      });
    })();
    // Show the saved schedule from Program Ekle OR shared Quiet Hours from Instant Notifications
    (function () {
      var el = document.getElementById('schedule-summary');
      if (!el) return;
      var raw = nexusGetItem('nexusDndSchedule');
      if (raw) {
        try {
          var s = JSON.parse(raw);
          el.textContent = s.start + ' – ' + s.end + ' · ' + s.repeat + ' · ' + s.devices;
          el.classList.remove('hidden');
          return;
        } catch (e) { /* bozuk kayıt varsa yok say */ }
      }
      if (nexusGetItem('nexusInstantNotif:quietEnabled') === 'true') {
        var qs = nexusGetItem('nexusInstantNotif:quietStart') || '23:00';
        var qe = nexusGetItem('nexusInstantNotif:quietEnd') || '07:30';
        el.textContent = (window.nexusT ? nexusT('Sessiz Saatler', 'Quiet hours') : 'Sessiz Saatler') + ': ' + qs + ' – ' + qe;
        el.classList.remove('hidden');
      }
    })();
    document.getElementById('dnd-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('dnd-options').addEventListener('click', function (event) {
      var item = event.target.closest('[data-dnd]');
      if (item) selectDnd(item);
    });
    document.getElementById('dnd-options').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var item = event.target.closest('[data-dnd]');
      if (!item) return;
      event.preventDefault();
      selectDnd(item);
    });
    window.selectDnd = selectDnd;
