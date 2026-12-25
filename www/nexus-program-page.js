lucide.createIcons();

    /* ---------- Functional scroll-snap time wheels ---------- */
    function buildWheel(el, max, step) {
      // 2 empty slots at each end so first/last values can reach center
      var html = '<div class="wheel-item"></div><div class="wheel-item"></div>';
      for (var v = 0; v < max; v += step) {
        html += '<div class="wheel-item" data-value="' + v + '">' + String(v).padStart(2, '0') + '</div>';
      }
      html += '<div class="wheel-item"></div><div class="wheel-item"></div>';
      el.innerHTML = html;
      // Highlight whichever item sits in the center band while scrolling
      el.addEventListener('scroll', function () { highlight(el); });
      // Jump to the default value
      var def = parseInt(el.dataset.default, 10);
      el.scrollTop = (def / step) * 40;
      highlight(el);
    }
    function highlight(el) {
      var idx = Math.round(el.scrollTop / 40) + 2; // +2 for leading empty slots
      el.querySelectorAll('.wheel-item').forEach(function (it, i) {
        it.classList.toggle('selected', i === idx);
      });
    }
    function wheelValue(el) {
      var sel = el.querySelector('.wheel-item.selected');
      return sel ? sel.dataset.value : el.dataset.default;
    }

    function escapeProgramHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
      });
    }
    buildWheel(document.getElementById('wheel-sh'), 24, 1);
    buildWheel(document.getElementById('wheel-sm'), 60, 5);
    buildWheel(document.getElementById('wheel-eh'), 24, 1);
    buildWheel(document.getElementById('wheel-em'), 60, 5);

    /* ---------- input type=time yedeği: tekerleklerle iki yönlü eşleme ---------- */
    (function () {
      var pairs = [
        { input: document.getElementById('time-start'), h: document.getElementById('wheel-sh'), m: document.getElementById('wheel-sm') },
        { input: document.getElementById('time-end'), h: document.getElementById('wheel-eh'), m: document.getElementById('wheel-em') }
      ];
      function pad(v) { return String(v).padStart(2, '0'); }
      pairs.forEach(function (p) {
        if (!p.input || !p.h || !p.m) return;
        function fromWheels() { p.input.value = pad(wheelValue(p.h)) + ':' + pad(wheelValue(p.m)); }
        fromWheels();
        var t = 0;
        [p.h, p.m].forEach(function (w) {
          w.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(fromWheels, 120); });
        });
        p.input.addEventListener('change', function () {
          var m = /^(\d{1,2}):(\d{2})/.exec(p.input.value || '');
          if (!m) return;
          var hh = Math.min(23, parseInt(m[1], 10));
          var mm = Math.min(55, Math.round(parseInt(m[2], 10) / 5) * 5);
          p.h.scrollTop = hh * 40; highlight(p.h);
          p.m.scrollTop = (mm / 5) * 40; highlight(p.m);
          fromWheels();
        });
      });
    })();

    // Initialize day pills styling
    quickRepeat([0, 1, 2, 3, 4]);

    /* ---------- Device list from storage ---------- */
    function populateProgramDevices() {
      var container = document.getElementById('program-devices-list');
      if (!container) return;

      var devices = [];
      try { devices = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]'); } catch(e) {}

      if (!devices.length) {
        container.innerHTML = '<div class="py-4 text-center text-sm text-slate-400 font-medium">Henüz eşleştirilmiş cihaz yok.</div>' +
          '<a href="nexus-pair.html" class="nx-linkbtn nx-linkbtn--center text-sm mb-2">Cihaz ekle</a>';
        return;
      }

      container.innerHTML = devices.map(function(d, i) {
        // Ana sayfa kartıyla aynı görsel kimlik: seçim satırında cihazın ürün görseli
        var thumb = window.NX
          ? '<img src="' + escapeProgramHtml(NX.imageUrl(d)) + '" alt="" class="w-9 h-9 object-contain shrink-0" loading="lazy" decoding="async" data-hide-on-error>'
          : '';
        return '<label class="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0 cursor-pointer">' +
          '<input type="checkbox" class="rounded dev-item" data-device-index="' + i + '">' +
          thumb +
          '<span class="font-medium text-slate-900">' + escapeProgramHtml(d.name || 'Cihaz ' + (i + 1)) + '</span>' +
          '</label>';
      }).join('');
    }

    /* ---------- Bottom sheets ---------- */
    function openSheet(name) {
      document.getElementById('sheet-backdrop').classList.remove('hidden');
      document.getElementById('sheet-' + name).classList.add('open');
      if (name === 'devices') populateProgramDevices();
    }
    function closeSheets() {
      document.getElementById('sheet-backdrop').classList.add('hidden');
      document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); });
    }

    /* ---------- Devices selection ---------- */
    function devicesLabel() {
      var checked = document.querySelectorAll('.dev-item:checked');
      var all = document.querySelectorAll('.dev-item');
      if (all.length === 0) return 'Tüm Cihazlar';
      if (checked.length === all.length) return 'Tüm Cihazlar';
      if (checked.length === 0) return 'Cihaz yok';
      return checked.length + ' Cihaz';
    }
    function confirmDevices() {
      document.getElementById('devices-value').textContent = devicesLabel();
      closeSheets();
    }

    /* ---------- Repeat selection ---------- */
    var dayNames = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
    function pills() { return document.querySelectorAll('#day-pills .day-pill'); }
    function paintPills() {
      pills().forEach(function (p) {
        var on = p.classList.contains('on');
        p.setAttribute('aria-pressed', String(on));
        p.classList.toggle('bg-nexus-purple', on);
        p.classList.toggle('text-white', on);
        p.classList.toggle('bg-slate-100', !on);
        p.classList.toggle('text-slate-500', !on);
      });
    }
    function toggleDay(pill) { pill.classList.toggle('on'); paintPills(); }
    function quickRepeat(indexes) {
      pills().forEach(function (p, i) { p.classList.toggle('on', indexes.indexOf(i) !== -1); });
      paintPills();
      document.querySelectorAll('[data-program-action="quick-repeat"]').forEach(function (button) {
        var values = (button.getAttribute('data-days') || '').split(',').filter(Boolean).map(Number);
        button.setAttribute('aria-pressed', String(values.join(',') === indexes.join(',')));
      });
    }
    function repeatLabel() {
      var on = [];
      pills().forEach(function (p, i) { if (p.classList.contains('on')) on.push(i); });
      if (on.length === 7) return 'Her Gün';
      if (on.join() === '0,1,2,3,4') return 'Hafta içi';
      if (on.join() === '5,6') return 'Hafta sonu';
      if (on.length === 0) return 'Bir kez';
      return on.map(function (i) { return dayNames[i]; }).join(', ');
    }
    function confirmRepeat() {
      document.getElementById('repeat-value').textContent = repeatLabel();
      closeSheets();
    }
    // Default selection: weekdays (matches the "Hafta içi" label)
    quickRepeat([0, 1, 2, 3, 4]);

    /* ---------- Save: sync the schedule to the DND page via localStorage ---------- */
    function saveSchedule() {
      if (typeof nexusSetItem !== 'function') return;
      var schedule = {
        start: String(wheelValue(document.getElementById('wheel-sh'))).padStart(2, '0') + ':' + String(wheelValue(document.getElementById('wheel-sm'))).padStart(2, '0'),
        end: String(wheelValue(document.getElementById('wheel-eh'))).padStart(2, '0') + ':' + String(wheelValue(document.getElementById('wheel-em'))).padStart(2, '0'),
        devices: devicesLabel(),
        repeat: repeatLabel()
      };
      nexusSetItem('nexusDndSchedule', JSON.stringify(schedule));
      // replace: bu sayfa geçmişte kÇalışmasın, DND'deki geri oku döngüye girmesin
      location.replace('nexus-dnd.html');
    }

    /* ---------- Cancel: kayıt yapmadan geldiğin sayfaya dön ---------- */
    function cancelSchedule() {
      if (window.history.length > 1) {
        history.back();
      } else {
        location.replace('nexus-dnd.html');
      }
    }

    document.addEventListener('click', function (event) {
      var action = event.target.closest ? event.target.closest('[data-program-action]') : null;
      if (!action) return;
      var name = action.getAttribute('data-program-action');
      if (name === 'cancel') { event.preventDefault(); cancelSchedule(); }
      else if (name === 'save') saveSchedule();
      else if (name === 'open-devices') openSheet('devices');
      else if (name === 'open-repeat') openSheet('repeat');
      else if (name === 'close-sheets') closeSheets();
      else if (name === 'confirm-devices') confirmDevices();
      else if (name === 'quick-repeat') quickRepeat((action.getAttribute('data-days') || '').split(',').filter(Boolean).map(Number));
      else if (name === 'confirm-repeat') confirmRepeat();
      else if (action.classList.contains('day-pill')) toggleDay(action);
    });

    var programDevicesList = document.getElementById('program-devices-list');
    if (programDevicesList) {
      programDevicesList.addEventListener('error', function (event) {
        if (event.target && event.target.matches('[data-hide-on-error]')) event.target.style.visibility = 'hidden';
      }, true);
    }
