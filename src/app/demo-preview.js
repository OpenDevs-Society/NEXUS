/* NEXUS — İzole Örnek Ev (Demo) Önizleme Penceresi
 * Sıfır cihazlı yeni kullanıcıya NEXUS'un gerçek kontrol deneyimini 10 saniyede gösterir.
 * KESİN KURAL: localStorage, sessionStorage veya gerçek cihaz/olay depolarına tek bayt YAZMAZ.
 * Tüm durum yalnızca pencere açıkken bellekte yaşar ve kapatılınca temizlenir.
 */
(function () {
  var MODAL_ID = 'nx-demo-preview-modal';
  var lastTrigger = null;
  var keyHandler = null;

  function T(tr, en) {
    return typeof window.nexusT === 'function' ? window.nexusT(tr, en) : tr;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initialState() {
    return {
      activeScene: '',
      bannerNote: '',
      devices: [
        {
          id: 'light',
          name: T('Salon Tavan Işığı', 'Living Room Ceiling Light'),
          room: T('Oturma Odası', 'Living Room'),
          kind: 'light',
          on: true,
          level: 80,
          watts: 14,
        },
        {
          id: 'ac',
          name: T('Salon Kliması', 'Living Room AC'),
          room: T('Oturma Odası', 'Living Room'),
          kind: 'ac',
          on: true,
          temp: 22,
          watts: 120,
        },
        {
          id: 'plug',
          name: T('Kahve Makinesi Prizi', 'Coffee Maker Plug'),
          room: T('Mutfak', 'Kitchen'),
          kind: 'plug',
          on: false,
          watts: 8,
        },
        {
          id: 'lock',
          name: T('Giriş Kapı Kilidi', 'Front Door Lock'),
          room: T('Antre', 'Entryway'),
          kind: 'lock',
          on: true,
          watts: 0,
        },
      ],
    };
  }

  function iconSvg(kind) {
    var paths = {
      light:
        '<path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>',
      ac: '<path d="M12 2v20M2 12h20m-3.6-6.4-12.8 12.8m0-12.8 12.8 12.8"/>',
      plug: '<path d="M12 22v-5M9 8V2M15 8V2M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 1 1 8 0v4"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 12h20"/>',
      away: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    };
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (paths[kind] || paths.plug) +
      '</svg>'
    );
  }

  function pct(n) {
    return T('%' + n, n + '%');
  }

  function devStatus(d) {
    if (d.kind === 'lock') return d.on ? T('Kilitli', 'Locked') : T('Açık', 'Unlocked');
    if (!d.on) return T('Kapalı', 'Off');
    if (d.kind === 'light') return pct(d.level) + ' · ' + d.watts + ' W';
    if (d.kind === 'ac') return d.temp + '°C · ' + d.watts + ' W';
    return T('Açık', 'On') + ' · ' + d.watts + ' W';
  }

  function closeModal() {
    var el = document.getElementById(MODAL_ID);
    if (el) el.remove();
    document.body.classList.remove('nx-no-scroll');
    if (keyHandler) {
      document.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      try {
        lastTrigger.focus();
      } catch (e) {}
    }
    lastTrigger = null;
  }

  function openModal() {
    closeModal();
    lastTrigger = document.activeElement;
    var state = initialState();

    var backdrop = document.createElement('div');
    backdrop.id = MODAL_ID;
    backdrop.className = 'nx-demo-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'nx-demo-heading');

    function applyScene(id) {
      var byId = {};
      state.devices.forEach(function (d) {
        byId[d.id] = d;
      });
      state.activeScene = id;
      if (id === 'morning') {
        byId.light.on = true;
        byId.light.level = 85;
        byId.ac.on = true;
        byId.ac.temp = 22;
        byId.plug.on = true;
        byId.lock.on = false;
        state.bannerNote = T(
          'Günaydın sahnesi önizlemede uygulandı: ışık %85, klima 22°C ve kahve prizi açıldı.',
          'Good Morning scene applied in preview: light 85%, AC 22°C, and coffee plug on.'
        );
      } else if (id === 'movie') {
        byId.light.on = true;
        byId.light.level = 20;
        byId.ac.on = true;
        byId.ac.temp = 22;
        byId.plug.on = false;
        byId.lock.on = true;
        state.bannerNote = T(
          'Film Modu önizlemede uygulandı: salon ışığı %20 kısıldı, giriş kapısı kilitlendi.',
          'Movie Mode applied in preview: living room light dimmed to 20%, front door locked.'
        );
      } else if (id === 'away') {
        byId.light.on = false;
        byId.ac.on = false;
        byId.plug.on = false;
        byId.lock.on = true;
        state.bannerNote = T(
          'Evden Çıkış önizlemede uygulandı: tüm tüketim 0 W oldu ve giriş kapısı kilitlendi.',
          'Leave Home applied in preview: power dropped to 0 W and front door is locked.'
        );
      }
      render();
    }

    function render() {
      var activeCount = 0;
      var totalWatts = 0;
      var acOn = false;
      state.devices.forEach(function (d) {
        if (d.on) {
          activeCount++;
          totalWatts += d.watts || 0;
          if (d.id === 'ac') acOn = true;
        }
      });
      var scenes = [
        { id: 'morning', label: T('Günaydın', 'Good Morning'), icon: 'sun' },
        { id: 'movie', label: T('Film Modu', 'Movie Mode'), icon: 'film' },
        { id: 'away', label: T('Evden Çıkış', 'Leave Home'), icon: 'away' },
      ];

      backdrop.innerHTML =
        '<div class="nx-demo-sheet">' +
        '  <div class="nx-demo-head">' +
        '    <div class="nx-minw-0">' +
        '      <span class="nx-demo-badge"><i></i>' + esc(T('DEMO ÖNİZLEME', 'DEMO PREVIEW')) + '</span>' +
        '      <h2 class="nx-demo-title" id="nx-demo-heading">' + esc(T('Örnek Akıllı Ev', 'Sample Smart Home')) + '</h2>' +
        '      <p class="nx-demo-sub">' + esc(T('Cihazları açıp kapatarak ve sahneleri deneyerek NEXUS\'u test et. Gerçek verilerin ve hesabın etkilenmez.', 'Try toggling sample devices and running scenes to explore NEXUS. Your real data and account are untouched.')) + '</p>' +
        '    </div>' +
        '    <button type="button" class="nx-demo-close" data-demo-close aria-label="' + esc(T('Kapat', 'Close')) + '">' +
        '      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
        '    </button>' +
        '  </div>' +
        '  <div class="nx-demo-body">' +
        '    <div class="nx-demo-stats">' +
        '      <div class="nx-demo-stat"><small>' + esc(T('Aktif Cihaz', 'Active Devices')) + '</small><strong><span class="nx-demo-dot' + (activeCount ? '' : ' is-off') + '"></span>' + activeCount + ' / ' + state.devices.length + '</strong></div>' +
        '      <div class="nx-demo-stat"><small>' + esc(T('Anlık Güç', 'Live Power')) + '</small><strong>' + totalWatts + ' W</strong></div>' +
        '      <div class="nx-demo-stat"><small>' + esc(T('İç Ortam', 'Indoor')) + '</small><strong>' + (acOn ? '22°C · ' + pct(48) : '24°C · ' + pct(52)) + '</strong></div>' +
        '    </div>' +
        '    <div>' +
        '      <p class="nx-demo-sec-lbl">' + esc(T('Tek Dokunuşlu Sahneler', 'One-Tap Scenes')) + '</p>' +
        '      <div class="nx-demo-scenes">' +
        scenes
          .map(function (sc) {
            return (
              '<button type="button" class="nx-demo-scene' + (state.activeScene === sc.id ? ' is-on' : '') + '" data-demo-scene="' + sc.id + '">' +
              iconSvg(sc.icon) +
              '<span>' + esc(sc.label) + '</span></button>'
            );
          })
          .join('') +
        '      </div>' +
        (state.bannerNote ? '<div class="nx-demo-note" role="status">' + esc(state.bannerNote) + '</div>' : '') +
        '    </div>' +
        '    <div>' +
        '      <p class="nx-demo-sec-lbl">' + esc(T('Örnek Cihazlar (Dokunarak Değiştir)', 'Sample Devices (Tap to Toggle)')) + '</p>' +
        '      <div class="nx-demo-grid">' +
        state.devices
          .map(function (d) {
            return (
              '<button type="button" role="switch" aria-checked="' + (d.on ? 'true' : 'false') + '" class="nx-demo-dev' + (d.on ? ' is-on' : '') + '" data-demo-dev="' + d.id + '">' +
              '  <div class="nx-demo-dev-top">' +
              '    <span class="nx-demo-dev-ico" data-k="' + d.kind + '">' + iconSvg(d.kind) + '</span>' +
              '    <span class="nx-demo-pill" aria-hidden="true"></span>' +
              '  </div>' +
              '  <div>' +
              '    <div class="nx-demo-dev-name">' + esc(d.name) + '</div>' +
              '    <div class="nx-demo-dev-meta">' + esc(d.room) + ' · ' + esc(devStatus(d)) + '</div>' +
              '  </div>' +
              '</button>'
            );
          })
          .join('') +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="nx-demo-foot">' +
        '    <a href="nexus-pair.html" class="nx-demo-cta">' +
        '      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
        esc(T('Gerçek Cihazını Ekle', 'Add Your Real Device')) +
        '    </a>' +
        '    <button type="button" class="nx-demo-ghost" data-demo-close>' + esc(T('Kapat', 'Close')) + '</button>' +
        '  </div>' +
        '</div>';
    }

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) {
        closeModal();
        return;
      }
      var closeBtn = e.target.closest ? e.target.closest('[data-demo-close]') : null;
      if (closeBtn) {
        closeModal();
        return;
      }
      var scBtn = e.target.closest ? e.target.closest('[data-demo-scene]') : null;
      if (scBtn) {
        applyScene(scBtn.getAttribute('data-demo-scene'));
        return;
      }
      var devBtn = e.target.closest ? e.target.closest('[data-demo-dev]') : null;
      if (devBtn) {
        var id = devBtn.getAttribute('data-demo-dev');
        state.activeScene = '';
        state.devices.forEach(function (d) {
          if (d.id === id) {
            d.on = !d.on;
            state.bannerNote =
              d.name +
              ': ' +
              devStatus(d) +
              ' (' +
              T('yalnızca demo önizleme', 'demo preview only') +
              ')';
          }
        });
        render();
      }
    });

    render();
    document.body.appendChild(backdrop);
    document.body.classList.add('nx-no-scroll');
    var closeEl = backdrop.querySelector('[data-demo-close]');
    if (closeEl && typeof closeEl.focus === 'function') closeEl.focus();

    keyHandler = function (e) {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', keyHandler);
  }

  window.nexusOpenDemoHome = openModal;
  window.nexusCloseDemoHome = closeModal;
})();
