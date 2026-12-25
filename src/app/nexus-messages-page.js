lucide.createIcons();
    (function () {
      try {
        var ev = JSON.parse(nexusGetItem('nexusEvents') || '[]');
        var homes = JSON.parse(nexusGetItem('nexusHousehold') || '[]');
        var tot = document.getElementById('nx-msg-total');
        var mem = document.getElementById('nx-msg-members');
        if (tot && Array.isArray(ev)) tot.textContent = String(ev.length);
        var count = (Array.isArray(homes) && homes[0] && Array.isArray(homes[0].members)) ? homes[0].members.length : 0;
        if (mem) mem.textContent = String(count);
      } catch (e) {}
    })();

    /* ---------- Gerçek bildirim akışı: nexusEvents + nexusReadNotifs ---------- */
    var EVENTS_KEY = 'nexusEvents';
    var READ_KEY = 'nexusReadNotifs';
    function loadEvents() {
      try { var e = JSON.parse(nexusGetItem(EVENTS_KEY) || '[]'); return Array.isArray(e) ? e : []; } catch (err) { return []; }
    }
    function loadRead() {
      try { var r = JSON.parse(nexusGetItem(READ_KEY) || '[]'); return Array.isArray(r) ? r : []; } catch (err) { return []; }
    }
    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function formatTs(ts) {
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '';
      var now = new Date();
      var time = d.toLocaleTimeString((window.nexusLocale || 'tr-TR'), { hour: '2-digit', minute: '2-digit' });
      var sameDay = d.toDateString() === now.toDateString();
      var yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
      if (sameDay) return 'Bugün ' + time;
      if (d.toDateString() === yesterday.toDateString()) return 'Dün ' + time;
      return d.toLocaleDateString((window.nexusLocale || 'tr-TR'), { day: 'numeric', month: 'long' }) + ' ' + time;
    }
    function renderAlerts() {
      var events = loadEvents().slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      var read = loadRead();
      var box = document.getElementById('tab-alerts');
      if (!events.length) {
        box.innerHTML =
          '<div class="nx-empty nx-empty--page nx-empty--hero" data-purpose="empty-state">' +
          '<div class="nx-empty__icon" aria-hidden="true"><i class="w-7 h-7" data-lucide="bell-off"></i></div>' +
          '<p class="nx-empty__title">Bildirim yok</p>' +
          '<p class="nx-empty__text">Cihaz, enerji ve plan olayları gerçekleştikçe burada listelenir.</p>' +
          '<a href="nexus-instant-notifications.html" class="nx-empty__cta inline-flex items-center gap-1.5"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path stroke-linecap="round" stroke-linejoin="round" d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>Anlık Bildirimler</a></div>' +
          '<div class="nx-msg-types">' +
            '<div class="nx-msg-type-card"><span class="nx-msg-type-ico" style="background:rgba(244,63,94,0.12);color:#f43f5e;"><i class="w-4 h-4" data-lucide="shield-alert"></i></span><div><strong>Cihaz Uyarıları</strong><span>Bağlantı ve güvenlik durumları</span></div></div>' +
            '<div class="nx-msg-type-card"><span class="nx-msg-type-ico" style="background:rgba(245,158,11,0.14);color:#f59e0b;"><i class="w-4 h-4" data-lucide="zap"></i></span><div><strong>Enerji ve Planlar</strong><span>Tasarruf ve zamanlama özetleri</span></div></div>' +
            '<div class="nx-msg-type-card"><span class="nx-msg-type-ico" style="background:rgba(76,125,255,0.12);color:#4C7DFF;"><i class="w-4 h-4" data-lucide="sparkles"></i></span><div><strong>Sahne Olayları</strong><span>Çalıştırılan sahne kayıtları</span></div></div>' +
          '</div>';
      } else {
        function eventBadge(ev) {
          var t = ((ev.type || '') + ' ' + (ev.title || '') + ' ' + (ev.detail || '')).toLowerCase();
          if (/enerji|energy|priz|watt|kwh|tasarruf/.test(t)) return { icon: 'zap', bg: 'bg-amber-50 dark:bg-amber-500/15', fg: 'text-amber-500' };
          if (/güvenlik|security|alarm|uyarı|warning|hata|error|çevrimdışı|offline|kilit/.test(t)) return { icon: 'shield-alert', bg: 'bg-rose-50 dark:bg-rose-500/15', fg: 'text-rose-500' };
          if (/senaryo|scene|otomasyon|automation|zamanla|schedule/.test(t)) return { icon: 'sparkles', bg: 'bg-violet-50 dark:bg-violet-500/15', fg: 'text-violet-500' };
          if (/üye|member|ev |home|davet|aile/.test(t)) return { icon: 'home', bg: 'bg-emerald-50 dark:bg-emerald-500/15', fg: 'text-emerald-500' };
          return { icon: 'bell', bg: 'bg-[#4C7DFF]/10 dark:bg-[#4C7DFF]/20', fg: 'text-[#4C7DFF]' };
        }
        box.innerHTML = events.map(function (ev) {
          var unread = read.indexOf(ev.id) === -1;
          var b = eventBadge(ev);
          var thumb = window.NX && NX.thumbForText ? NX.thumbForText((ev.title || '') + ' ' + (ev.detail || ''), 'w-10 h-10 object-contain shrink-0 rounded-xl') : '';
          var leading = thumb || ('<div class="relative w-11 h-11 rounded-2xl ' + b.bg + ' ' + b.fg + ' flex items-center justify-center flex-shrink-0">' +
            '<i class="w-5 h-5" data-lucide="' + b.icon + '"></i>' +
            (unread ? '<span class="unread-dot w-2.5 h-2.5 bg-[#FF3B5C] rounded-full" style="position:absolute;top:-2px;right:-2px;box-shadow:0 0 0 2px #fff;"></span>' : '') +
            '</div>');
          return '<article class="bg-white dark:bg-slate-800 rounded-2xl menu-container-shadow p-4 flex items-center gap-3.5" style="border:1px solid rgba(148,163,184,0.18);">' +
            leading +
            '<div class="min-w-0 flex-1">' +
            '<div class="flex items-start justify-between gap-3">' +
            '<h2 class="font-bold text-[15px] text-slate-900 dark:text-white leading-snug">' + esc(ev.title || '') + '</h2>' +
            '<span class="text-xs font-medium text-slate-400 shrink-0 whitespace-nowrap pt-0.5">' + formatTs(ev.ts) + '</span>' +
            '</div>' +
            (ev.detail ? '<p class="text-sm text-slate-500 dark:text-slate-300 mt-1 leading-snug">' + esc(ev.detail) + '</p>' : '') +
            '</div></article>';
        }).join('');
      }
      lucide.createIcons();
    }

    // Kullanıcı bildirimlere BAKTIĞINDA okundu sayılır (gerçek davranış):
    // Bu görüntülemede okunmamış noktalar görünür kalır, ama arkada okundu
    // olarak kaydedilir; böylece diğer sayfalardaki kırmızı rozet kalkar.
    function markViewedAsRead() {
      var events = loadEvents();
      if (!events.length) return;
      var read = loadRead();
      var changed = false;
      events.forEach(function (ev) {
        if (read.indexOf(ev.id) === -1) { read.push(ev.id); changed = true; }
      });
      if (!changed) return;
      try { nexusSetItem(READ_KEY, JSON.stringify(read)); } catch (err) {}
      if (typeof window.nexusUpdateNavBadge === 'function') window.nexusUpdateNavBadge();
    }

    // Switch between message tabs
    function switchTab(btn, id) {
      document.querySelectorAll('#tabs button').forEach(function (b) {
        b.className = 'flex-1 py-2 rounded-full text-sm font-semibold text-slate-500 inline-flex items-center justify-center gap-1.5';
      });
      btn.className = 'flex-1 py-2 rounded-full text-sm font-bold bg-[#4C7DFF] text-white inline-flex items-center justify-center gap-1.5';
      ['tab-alerts', 'tab-family', 'tab-notices'].forEach(function (t) {
        document.getElementById(t).classList.toggle('hidden', t !== id);
      });
    }
    // Mark all events as read (persistent)
    function markAllRead() {
      var ids = loadEvents().map(function (ev) { return ev.id; });
      try { nexusSetItem(READ_KEY, JSON.stringify(ids)); } catch (err) {}
      renderAlerts();
      if (typeof window.nexusUpdateNavBadge === 'function') window.nexusUpdateNavBadge();
    }

    /* ---------- Aile: evdeki üyeler (yerel nexusHousehold) ---------- */
    function renderFamily() {
      var box = document.getElementById('tab-family');
      var homes = null;
      try { homes = JSON.parse(nexusGetItem('nexusHousehold') || 'null'); } catch (err) { homes = null; }
      var home = Array.isArray(homes) && homes.length ? homes[0] : null;
      var members = home && Array.isArray(home.members) ? home.members : [];
      // Kısayol kartı: ikon kutusu + başlık + ok (ikon kutusu satır içi stil: derlenmiş Tailwind'de olmayan sınıflara bağımlı değil)
      function navCard(href, icon, title) {
        return '<a href="' + href + '" class="flex items-center gap-3 bg-white rounded-2xl menu-container-shadow p-4 mb-3 active:scale-[0.98] transition-transform">' +
          '<span class="inline-flex shrink-0 items-center justify-center text-[#4C7DFF]" style="width:40px;height:40px;border-radius:12px;background:rgba(76,125,255,.12)"><i data-lucide="' + icon + '" class="w-5 h-5"></i></span>' +
          '<span class="min-w-0 flex-1 font-bold text-slate-800">' + title + '</span>' +
          '<i data-lucide="chevron-right" class="w-5 h-5 text-slate-400 shrink-0"></i></a>';
      }
      var head = navCard('nexus-household.html', 'house', 'Aile ve evi yönet');
      // Aile sohbeti ve pano yalnızca sunucudaki (bulut) evlerde vardır; yerel evde gösterilmez.
      if (home && home.cloud) {
        head += navCard('nexus-family-chat.html?home=' + encodeURIComponent(home.id), 'message-circle', 'Aile Sohbeti');
        head += navCard('nexus-board.html', 'layout-dashboard', 'Ev Panosu');
      }
      if (!members.length) {
        box.innerHTML = head + '<p class="text-sm text-slate-500 text-center pt-10">Henüz aile üyesi eklenmedi.</p>';
      } else {
        // Üye kartları: avatar (fotoğraf ya da baş harf) + çevrimiçi durumu; Ev Yönetimi'ndeki kimlikle aynı.
        box.innerHTML = head + members.map(function (m) {
          var name = m.name || 'Üye';
          var letter = esc(String(name).charAt(0).toUpperCase());
          var avatarInner = m.avatar
            ? '<img src="' + esc(m.avatar) + '" alt="" class="h-11 w-11 rounded-full object-cover" data-message-avatar-fallback data-fb="<div class=&quot;flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#4C7DFF] to-[#22D3EE] font-bold text-white&quot;>' + letter + '</div>"/>'
            : '<div class="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#4C7DFF] to-[#22D3EE] font-bold text-white">' + letter + '</div>';
          var dot = '', label = '';
          if (home.cloud && m.lastSeenAt) {
            var mins = (Date.now() - Date.parse(m.lastSeenAt)) / 60000;
            var key = isNaN(mins) ? 'offline' : mins <= 3 ? 'online' : mins <= 15 ? 'recent' : 'offline';
            var txt = key === 'online' ? 'Çevrimiçi' : key === 'recent' ? 'Son 15 dk içinde' : 'Çevrimdışı';
            var color = key === 'online' ? 'bg-emerald-500' : key === 'recent' ? 'bg-amber-400' : 'bg-slate-300';
            dot = '<span class="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ' + color + '" title="' + txt + '"></span>';
            label = '<span class="block text-xs ' + (key === 'online' ? 'text-emerald-600' : 'text-slate-400') + '">' + txt + '</span>';
          }
          return '<article class="bg-white rounded-2xl menu-container-shadow p-4 mb-3 flex items-center gap-3">' +
            '<span class="relative inline-flex shrink-0">' + avatarInner + dot + '</span>' +
            '<div class="min-w-0 flex-1"><h2 class="font-bold text-slate-800 truncate">' + esc(name) + '</h2>' +
            '<p class="text-sm text-slate-500 mt-0.5 truncate">' + esc(m.role || '') + (m.email ? ' · ' + esc(m.email) : '') + '</p>' +
            label + '</div></article>';
        }).join('') +
          '<p class="text-xs text-slate-400 text-center pt-4">' + (home && home.cloud ? 'Üyeleri ve izinlerini Aile ekranından yönetebilirsin.' : 'Üyeleri Aile ekranından yönetebilirsin.') + '</p>';
      }
      if (window.lucide) lucide.createIcons();
    }

    /* ---------- Duyurular: gerçek sistem bilgisi ---------- */
    function renderNotices() {
      var box = document.getElementById('tab-notices');
      var desk = window.nexusDesktop;
      var infoP = desk && desk.info ? desk.info() : Promise.resolve(null);
      var stateP = desk && desk.updates && desk.updates.getState ? desk.updates.getState() : Promise.resolve(null);
      Promise.all([infoP, stateP]).then(function (r) {
        var info = r[0], st = r[1], items = [];
        if (st && st.state === 'available') items.push({ t: 'Yeni sürüm bulundu: NEXUS ' + (st.availableVersion || ''), d: 'Ayarlar → Masaüstü Uygulaması bölümünden indirebilirsin.' });
        if (st && st.state === 'downloading') items.push({ t: 'Yeni sürüm indiriliyor', d: 'İndirme %' + (st.progress || 0) + ' tamamlandı.' });
        if (st && st.state === 'ready') items.push({ t: 'Güncelleme hazır: NEXUS ' + (st.availableVersion || ''), d: 'Yeniden başlatınca kurulur.' });
        if (info && info.version) items.push({ t: 'Kurulu sürüm: NEXUS ' + info.version, d: 'Masaüstü uygulaması' });
        if (!items.length) {
          box.innerHTML = '<div class="flex flex-col items-center justify-center pt-20 text-center"><p class="text-slate-400 font-medium">Şu an duyuru yok</p></div>';
          return;
        }
        box.innerHTML = items.map(function (it) {
          return '<article class="bg-white rounded-2xl menu-container-shadow p-4 mb-3"><h2 class="font-bold text-slate-800">' + esc(it.t) + '</h2>' +
            '<p class="text-sm text-slate-500 mt-1">' + esc(it.d) + '</p></article>';
        }).join('');
      }).catch(function () {
        box.innerHTML = '<div class="flex flex-col items-center justify-center pt-20 text-center"><p class="text-slate-400 font-medium">Şu an duyuru yok</p></div>';
      });
    }

    renderAlerts();
    renderFamily();
    renderNotices();
    // Kısa bir gecikmeyle okundu işaretle: kullanıcı yeni bildirimleri gördü sayılır
    setTimeout(markViewedAsRead, 1200);
    document.getElementById('messages-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('messages-mark-all-read').addEventListener('click', markAllRead);
    document.getElementById('tabs').addEventListener('click', function (event) {
      var button = event.target.closest('[data-message-tab]');
      if (button) switchTab(button, button.getAttribute('data-message-tab'));
    });
    document.addEventListener('error', function (event) {
      var image = event.target;
      if (image.matches && image.matches('img[data-message-avatar-fallback]') && image.dataset.fb) {
        image.outerHTML = image.dataset.fb;
      }
    }, true);
