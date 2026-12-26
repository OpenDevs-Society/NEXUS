/* NEXUS — İzole Örnek Ev (Demo) Önizleme Penceresi
 * Sıfır cihazlı yeni kullanıcıya NEXUS'un gerçek kontrol deneyimini 10 saniyede gösterir.
 * KESİN KURAL: localStorage, sessionStorage veya gerçek cihaz/olay depolarına tek bayt YAZMAZ.
 * Tüm durum yalnızca pencere açıkken bellekte yaşar ve kapatılınca temizlenir.
 */
(function () {
  var STYLE_ID = 'nx-demo-preview-style';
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

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.nx-demo-backdrop{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.56);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);animation:nxDemoFade .18s ease}',
      '@keyframes nxDemoFade{from{opacity:0}to{opacity:1}}',
      '.nx-demo-sheet{width:100%;max-width:660px;max-height:min(90dvh,780px);display:flex;flex-direction:column;border-radius:28px;background:#ffffff;color:#0f172a;box-shadow:0 28px 64px -18px rgba(15,23,42,.42);border:1px solid rgba(148,163,184,.22);overflow:hidden}',
      'html.dark .nx-demo-sheet{background:#0f172a;color:#f8fafc;border-color:rgba(148,163,184,.20);box-shadow:0 28px 64px -16px rgba(0,0,0,.72)}',
      '.nx-demo-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 22px 14px;border-bottom:1px solid rgba(148,163,184,.16)}',
      '.nx-demo-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:rgba(245,158,11,.14);color:#b45309}',
      'html.dark .nx-demo-badge{background:rgba(245,158,11,.20);color:#fbbf24}',
      '.nx-demo-badge i{width:7px;height:7px;border-radius:9999px;background:currentColor;display:inline-block}',
      '.nx-demo-title{margin:8px 0 2px;font-size:20px;font-weight:800;letter-spacing:-.02em;line-height:1.2}',
      '.nx-demo-sub{margin:0;font-size:13px;line-height:1.45;color:#64748b}',
      'html.dark .nx-demo-sub{color:#94a3b8}',
      '.nx-demo-close{width:36px;height:36px;border-radius:9999px;border:0;flex:none;display:inline-flex;align-items:center;justify-content:center;background:rgba(148,163,184,.14);color:#475569;cursor:pointer;transition:background .15s}',
      '.nx-demo-close:hover{background:rgba(148,163,184,.24)}',
      'html.dark .nx-demo-close{background:rgba(148,163,184,.16);color:#cbd5e1}',
      '.nx-demo-body{padding:16px 22px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:16px}',
      '.nx-demo-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
      '.nx-demo-stat{padding:12px 14px;border-radius:18px;background:#f8fafc;border:1px solid rgba(148,163,184,.16)}',
      'html.dark .nx-demo-stat{background:#1e293b;border-color:rgba(148,163,184,.16)}',
      '.nx-demo-stat small{display:block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#64748b}',
      'html.dark .nx-demo-stat small{color:#94a3b8}',
      '.nx-demo-stat strong{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:17px;font-weight:800;color:#0f172a;font-variant-numeric:tabular-nums}',
      'html.dark .nx-demo-stat strong{color:#f8fafc}',
      '.nx-demo-dot{width:8px;height:8px;border-radius:9999px;background:#22c55e;flex:none;box-shadow:0 0 0 3px rgba(34,197,94,.20)}',
      '.nx-demo-dot.is-off{background:#94a3b8;box-shadow:none}',
      '.nx-demo-sec-lbl{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#64748b;margin:0 0 8px}',
      'html.dark .nx-demo-sec-lbl{color:#94a3b8}',
      '.nx-demo-scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}',
      '.nx-demo-scene{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 12px;border-radius:16px;border:1px solid rgba(148,163,184,.22);background:#ffffff;color:#1e293b;font-size:13px;font-weight:700;cursor:pointer;transition:transform .12s,border-color .15s,background .15s}',
      '.nx-demo-scene:active{transform:scale(.97)}',
      '.nx-demo-scene.is-on{background:var(--nx-accent,#4C7DFF);border-color:transparent;color:#ffffff;box-shadow:0 8px 18px -8px rgba(76,125,255,.65)}',
      'html.dark .nx-demo-scene{background:#1e293b;color:#e2e8f0;border-color:rgba(148,163,184,.22)}',
      'html.dark .nx-demo-scene.is-on{background:var(--nx-accent,#4C7DFF);color:#ffffff;border-color:transparent}',
      '.nx-demo-note{margin-top:8px;padding:9px 12px;border-radius:12px;font-size:12.5px;font-weight:600;background:rgba(76,125,255,.10);color:#2452D9}',
      'html.dark .nx-demo-note{background:rgba(76,125,255,.18);color:#a9c0ff}',
      '.nx-demo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
      '.nx-demo-dev{text-align:left;padding:14px 16px;border-radius:20px;border:1.5px solid rgba(148,163,184,.18);background:#f8fafc;cursor:pointer;display:flex;flex-direction:column;gap:10px;transition:transform .12s,border-color .15s,background .15s}',
      '.nx-demo-dev:active{transform:scale(.98)}',
      '.nx-demo-dev.is-on{background:#ffffff;border-color:rgba(76,125,255,.42);box-shadow:0 10px 22px -14px rgba(76,125,255,.45)}',
      'html.dark .nx-demo-dev{background:#162033;border-color:rgba(148,163,184,.16)}',
      'html.dark .nx-demo-dev.is-on{background:#1e293b;border-color:rgba(111,155,255,.50)}',
      '.nx-demo-dev-top{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%}',
      '.nx-demo-dev-ico{width:38px;height:38px;border-radius:13px;display:inline-flex;align-items:center;justify-content:center;background:rgba(148,163,184,.15);color:#64748b}',
      '.nx-demo-dev.is-on .nx-demo-dev-ico[data-k="light"]{background:rgba(245,158,11,.16);color:#d97706}',
      '.nx-demo-dev.is-on .nx-demo-dev-ico[data-k="ac"]{background:rgba(59,130,246,.16);color:#2563eb}',
      '.nx-demo-dev.is-on .nx-demo-dev-ico[data-k="plug"]{background:rgba(16,185,129,.16);color:#059669}',
      '.nx-demo-dev.is-on .nx-demo-dev-ico[data-k="lock"]{background:rgba(139,92,246,.16);color:#7c3aed}',
      'html.dark .nx-demo-dev-ico{background:rgba(148,163,184,.16);color:#94a3b8}',
      'html.dark .nx-demo-dev.is-on .nx-demo-dev-ico[data-k="light"]{color:#fbbf24}',
      'html.dark .nx-demo-dev.is-on .nx-demo-dev-ico[data-k="ac"]{color:#60a5fa}',
      'html.dark .nx-demo-dev.is-on .nx-demo-dev-ico[data-k="plug"]{color:#34d399}',
      'html.dark .nx-demo-dev.is-on .nx-demo-dev-ico[data-k="lock"]{color:#c4b5fd}',
      '.nx-demo-pill{width:38px;height:22px;border-radius:9999px;background:#cbd5e1;position:relative;flex:none;transition:background .15s}',
      '.nx-demo-pill::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:9999px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.22);transition:transform .15s}',
      '.nx-demo-dev.is-on .nx-demo-pill{background:var(--nx-accent,#4C7DFF)}',
      '.nx-demo-dev.is-on .nx-demo-pill::after{transform:translateX(16px)}',
      'html.dark .nx-demo-pill{background:#334155}',
      '.nx-demo-dev-name{font-size:14px;font-weight:700;color:#0f172a;line-height:1.25}',
      'html.dark .nx-demo-dev-name{color:#f8fafc}',
      '.nx-demo-dev-meta{font-size:12px;font-weight:600;color:#64748b;margin-top:2px}',
      'html.dark .nx-demo-dev-meta{color:#94a3b8}',
      '.nx-demo-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 22px calc(16px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(148,163,184,.16);background:rgba(248,250,252,.85)}',
      'html.dark .nx-demo-foot{background:rgba(15,23,42,.92)}',
      '.nx-demo-cta{flex:1;min-height:46px;padding:0 18px;border-radius:9999px;background:var(--nx-accent,#4C7DFF);color:#ffffff !important;font-size:14px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 10px 22px -10px rgba(76,125,255,.70)}',
      '.nx-demo-ghost{min-height:46px;padding:0 16px;border-radius:9999px;border:1px solid rgba(148,163,184,.28);background:transparent;color:#334155;font-size:13.5px;font-weight:700;cursor:pointer}',
      'html.dark .nx-demo-ghost{color:#cbd5e1;border-color:rgba(148,163,184,.28)}',
      '@media (max-width:520px){.nx-demo-backdrop{align-items:flex-end;padding:0}.nx-demo-sheet{border-radius:28px 28px 0 0;max-height:92dvh}.nx-demo-head{padding:18px 18px 12px}.nx-demo-body{padding:14px 18px 16px}.nx-demo-foot{padding:12px 18px calc(16px + env(safe-area-inset-bottom,0px))}.nx-demo-stats{gap:8px}.nx-demo-stat{padding:10px 10px}.nx-demo-stat strong{font-size:13.5px;white-space:nowrap}.nx-demo-scenes{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.nx-demo-scene{flex-direction:column;gap:5px;padding:10px 6px;font-size:11.5px;text-align:center;line-height:1.2}}',
    ].join('\n');
    document.head.appendChild(st);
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
    ensureStyles();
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
