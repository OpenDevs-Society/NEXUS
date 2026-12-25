(function () {
  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getItem(key) {
    try {
      if (typeof nexusGetItem === 'function') return nexusGetItem(key);
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function getDevices() {
    var merged = [];
    ['nexusPairedDevices', 'nexusLocalDevices', 'nexusDevices'].forEach(function (key) {
      var value = safeParse(getItem(key), []);
      if (Array.isArray(value)) merged = merged.concat(value);
    });
    if (typeof getLocalDevices === 'function') {
      try {
        var local = getLocalDevices();
        if (Array.isArray(local)) merged = merged.concat(local);
      } catch (e) {}
    }
    return merged;
  }

  function matchesDevice(device, keywords) {
    var text = [device && device.type, device && device.name, device && device.room, device && device.category, device && device.icon]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return keywords.some(function (keyword) {
      return text.indexOf(keyword) !== -1;
    });
  }

  function hasStoredData(keys) {
    return keys.some(function (key) {
      var raw = getItem(key);
      return raw !== null && raw !== undefined && raw !== '';
    });
  }

  function hasDevice(keywords) {
    if (!keywords || !keywords.length) return getDevices().length > 0;
    return getDevices().some(function (device) {
      return matchesDevice(device, keywords);
    });
  }

  var configs = {
    // Not: nexus-multi-video ve nexus-home-schedule kendi gerçek-veri
    // render'larını (kamera listesi / otomasyon programı) içerir; bu katman
    // o iki sayfada devre dışıdır.
    'nexus-room-scenes.html': {
      title: 'Oda sahnesi seçilmedi',
      text: 'Salon veya mutfak için sahne kaydedince bu sayfa dolacak.',
      icon: 'lucide:layout-dashboard',
      tags: ['Aydınlatma', 'Klima', 'Ev Planı'],
      keys: ['nexusRoomScenesActive']
    },
    'nexus-guest-mode.html': {
      title: 'Misafir modu ayarlanmadı',
      text: 'Misafire geçici erişim verince misafir modu burada hazırlanır.',
      icon: 'lucide:users-2',
      tags: ['Ev Yönetimi', 'Aydınlatma'],
      // Misafir modunun asıl adımı cihaz eklemek değil, misafiri eve davet etmek.
      cta: { href: 'nexus-household.html', label: 'Üye davet et', icon: 'user-plus' },
      keys: ['nexusGuestModeStatus']
    },
    'nexus-cleaning-start.html': {
      title: 'Temizlik cihazı yok',
      text: 'Robot süpürge eşleştirince oda ve rutin bilgileri burada görünecek.',
      icon: 'lucide:sparkles',
      tags: ['Robot Süpürge'],
      deviceKeywords: ['robot', 'vacuum', 'supurge', 'süpürge', 'mop']
    },
    'nexus-leave-home-summary.html': {
      title: 'Çıkış özeti hazır değil',
      text: 'Kilit, ışık veya klima gibi cihazlar eklenince çıkış kontrolü oluşacak.',
      icon: 'lucide:door-open',
      tags: ['Aydınlatma', 'Klima', 'Kamera'],
      deviceKeywords: []
    },
    'nexus-sleep-prep.html': {
      title: 'Uyku hazırlığı için uygun cihaz yok',
      text: 'Işık, perde, kilit veya iklim cihazı eklediğinde hazırlık burada listelenir.',
      icon: 'lucide:moon',
      tags: ['Aydınlatma', 'Klima', 'Termostat'],
      keys: ['nexusHomeScheduleData'],
      deviceKeywords: ['thermostat', 'klima', 'climate', 'temperature']
    },
    'nexus-room-comfort.html': {
      title: 'Konfor verisi yok',
      text: 'Termostat ya da hava sensörü bağlanınca sıcaklık bilgisi burada görünecek.',
      icon: 'lucide:thermometer',
      tags: ['Termostat', 'Klima', 'Hava Kalitesi'],
      keys: ['nexusAirQualityData'],
      deviceKeywords: ['thermostat', 'klima', 'climate', 'temperature']
    },
    'nexus-home-health.html': {
      title: 'Ev sağlığı ölçülmedi',
      text: 'Sensör veya cihaz verisi olmadan sağlık skoru üretmiyoruz.',
      icon: 'lucide:heart-pulse',
      tags: ['Termostat', 'Hava Kalitesi'],
      keys: ['nexusAirQualityData'],
      deviceKeywords: []
    },
    'nexus-privacy-mode.html': {
      title: 'Kamera cihazı yok',
      text: 'Kamera eklediğinde gizlilik modu her kamera için burada görünür.',
      icon: 'lucide:eye-off',
      tags: ['Kamera', 'Kameralar'],
      deviceKeywords: ['camera', 'kamera']
    },
    'nexus-account-security.html': {
      title: 'Güvenlik cihazı yok',
      text: 'Kilit, sensör veya kamera eklenince güvenlik özeti burada oluşacak.',
      icon: 'lucide:shield',
      tags: ['Kamera', 'Kameralar'],
      deviceKeywords: ['lock', 'kilit', 'door', 'camera', 'kamera']
    }
  };

  function renderEmpty(config) {
    var main = document.querySelector('main');
    if (!main) return;
    // Ortak boş durum bileşeni (.nx-empty): tüm ekranlarda aynı başlık boyutu ve tek, bağlama uygun aksiyon.
    // Masaüstünde desteklenen cihaz türleri (chips) kullanıcıya hangi cihazı ekleyince bu ekranın dolacağını gösterir.
    var cta = config.cta || { href: 'nexus-pair.html', label: 'Cihaz ekle', icon: 'plus' };
    var chips = Array.isArray(config.tags) && config.tags.length
      ? '<div class="nx-empty__chips">' + config.tags.map(function (t) {
          return '<span class="nx-empty__chip">' + esc(t) + '</span>';
        }).join('') + '</div>'
      : '';
    var guide = [
      '<section class="nx-empty-guide" aria-label="Nasıl Çalışır?">',
      '<div class="nx-empty-guide__card"><span class="nx-empty-guide__ico"><i data-lucide="plus-circle" class="w-4 h-4"></i></span><div><b>1. Cihazını ekle</b><span>Aynı Wi-Fi ağındaki uyumlu cihazları tanımla.</span></div></div>',
      '<div class="nx-empty-guide__card"><span class="nx-empty-guide__ico"><i data-lucide="sliders-horizontal" class="w-4 h-4"></i></span><div><b>2. Tercihini belirle</b><span>Bu sayfa yalnızca gerçek cihaz verinle doldurulur.</span></div></div>',
      '<div class="nx-empty-guide__card"><span class="nx-empty-guide__ico"><i data-lucide="sparkles" class="w-4 h-4"></i></span><div><b>3. Hızlıca yönet</b><span>Hazır olduğunda tüm kontroller burada açılır.</span></div></div>',
      '</section>'
    ].join('');
    main.innerHTML = [
      '<div class="nx-empty-wrap">',
      '<section class="nx-empty nx-empty--page">',
      '<div class="nx-empty__icon" aria-hidden="true">',
      '<i data-lucide="' + String(config.icon).replace(/^lucide:/, '') + '" class="w-7 h-7"></i>',
      '</div>',
      '<h2 class="nx-empty__title">' + config.title + '</h2>',
      '<p class="nx-empty__text">' + config.text + '</p>',
      chips,
      '<a href="' + cta.href + '" class="nx-empty__cta"><i data-lucide="' + cta.icon + '" class="w-4 h-4"></i>' + cta.label + '</a>',
      '</section>',
      guide,
      '</div>'
    ].join('');
    // Veri/cihaz yokken alttaki eylem düğmesi (Başlat, Bitir, Tamamla…) gösterilmez; dürüst adım "Cihaz ekle".
    Array.prototype.forEach.call(document.querySelectorAll('footer'), function (f) { f.remove(); });
    // İkon kütüphanesi Iconify'dan Lucide'a taşındı; boş durum ikonunu da Lucide çizer.
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  }

  // --- Gerçek cihaz verisinden çizilen sayfalar -----------------------------------------------------
  // Önceden bu sayfalar herhangi bir cihaz varken sabit örnek içerik gösteriyordu (82 skor, "4 ışık açık",
  // "klima çalışıyor", "kapılar kilitli"...). Artık yalnızca cihazların gerçek durumu ve okunmuş ölçümleri
  // gösterilir; okunmayan değer için hiçbir şey uydurulmaz.
  function loadEngine(cb) {
    function ready() { return !!(window.NX && window.NX.readDevices); }
    if (ready()) return cb();
    var files = ['supported-devices.js', 'lan-connectors.js', 'device-controls.js'].filter(function (f) {
      return !document.querySelector('script[src="' + f + '"]');
    });
    // Etiketi başkası eklemiş ama daha inmemiş olabilir: motor hazır olana dek bekle, "cihaz yok" deme.
    function wait(n) {
      if (ready() || n > 100) return cb();
      setTimeout(function () { wait(n + 1); }, 50);
    }
    (function next() {
      if (!files.length) return wait(0);
      var el = document.createElement('script');
      el.src = files.shift();
      el.onload = next;
      el.onerror = next;
      document.head.appendChild(el);
    })();
  }

  function esc(v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function deviceRow(d, index, rightHtml) {
    var NX = window.NX;
    var st = NX.statusOf(d, index);
    return '<div class="bg-white dark:bg-slate-800 rounded-3xl p-4 flex items-center gap-4 nexus-shadow">' +
      '<img src="' + NX.imageUrl(d) + '" alt="" data-image-fallback class="w-12 h-12 object-contain">' +
      '<div class="flex-1 min-w-0"><p class="text-[15px] font-bold text-slate-900 dark:text-white break-words leading-snug">' + esc(d.name) + '</p>' +
      '<p class="text-xs font-medium text-slate-500 dark:text-slate-400">' + esc(st.text) + '</p></div>' + (rightHtml || '') + '</div>';
  }

  function bindImageFallbacks(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-image-fallback]'), function (image) {
      image.addEventListener('error', function () { image.style.visibility = 'hidden'; }, { once: true });
    });
  }

  function sectionHtml(title, rows, emptyText, iconName, tintClass) {
    var ico = iconName || 'info';
    var tint = tintClass || 'bg-slate-100 dark:bg-slate-700/60 text-slate-500 dark:text-slate-300';
    var body = rows.length
      ? '<div class="space-y-3 flex-1">' + rows.join('') + '</div>'
      : '<div class="flex-1 bg-white/95 dark:bg-slate-800/85 rounded-3xl p-5 nexus-shadow border border-white/60 dark:border-white/5 flex items-center gap-4">' +
          '<div class="w-11 h-11 rounded-2xl ' + tint + ' flex items-center justify-center flex-shrink-0"><i data-lucide="' + ico + '" class="w-5 h-5"></i></div>' +
          '<p class="text-sm font-medium text-slate-600 dark:text-slate-300 leading-snug">' + emptyText + '</p>' +
        '</div>';
    return '<div style="display:flex;flex-direction:column;gap:12px;"><h3 class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">' + title + '</h3>' +
      body + '</div>';
  }

  function renderLeaveSummary() {
    var NX = window.NX; var main = document.querySelector('main'); if (!main || !NX) return;
    var devices = NX.readDevices();
    var openRows = [], secRows = [];
    devices.forEach(function (d, i) {
      var kind = NX.kindOf(d); var st = NX.stateOf(d);
      var powerKinds = { light: 1, ac: 1, media: 1, purifier: 1, switch: 1, energy: 1 };
      if (powerKinds[kind] && st.switch === true) {
        openRows.push(deviceRow(d, i, '<button type="button" data-off="' + i + '" class="py-2 px-3 bg-slate-100 dark:bg-slate-700/50 rounded-xl text-[11px] font-bold active:scale-95 transition-transform">Kapat</button>'));
      }
      if (kind === 'lock' || kind === 'contact' || kind === 'motion' || kind === 'alarm' || kind === 'camera') secRows.push(deviceRow(d, i, ''));
    });
    main.innerHTML = '<div class="max-w-4xl mx-auto w-full space-y-6">' +
      '<div class="flex flex-col items-center text-center mt-2">' +
        '<div class="w-14 h-14 rounded-2xl bg-[#4C7DFF]/12 text-[#4C7DFF] flex items-center justify-center mb-3"><i data-lucide="door-open" class="w-7 h-7"></i></div>' +
        '<h2 class="text-2xl font-extrabold tracking-tight">Çıkmadan önce</h2>' +
        '<p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 max-w-md">Cihazlarının son bilinen durumu. Okunmayan bir değer varsa "Durum okunmadı" yazar.</p>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">' +
        sectionHtml('AÇIK GÖRÜNEN CİHAZLAR', openRows, 'Açık görünen cihaz yok.', 'power-off', 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400') +
        sectionHtml('GÜVENLİK CİHAZLARI', secRows, 'Kilit, kapı sensörü veya kamera eklenmemiş.', 'shield', 'bg-[#4C7DFF]/10 text-[#4C7DFF]') +
      '</div></div>';
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    bindImageFallbacks(main);
    Array.prototype.forEach.call(main.querySelectorAll('[data-off]'), function (b) {
      b.addEventListener('click', function () {
        try { NX.setField(parseInt(b.getAttribute('data-off'), 10), 'switch', false); } catch (e) {}
        renderLeaveSummary();
      });
    });
    var foot = document.querySelector('footer p'); if (foot) foot.remove();
  }

  function renderHomeHealth() {
    var NX = window.NX; var main = document.querySelector('main'); if (!main || !NX) return;
    var cards = [];
    NX.readDevices().forEach(function (d) {
      var st = NX.stateOf(d);
      var add = function (label, value) { cards.push('<div class="bg-white dark:bg-slate-800 rounded-3xl p-5 nexus-shadow"><span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">' + label + '</span>' +
        '<p class="text-xl font-bold mt-2">' + value + '</p><p class="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 min-w-0">' + (NX.thumbHtml ? NX.thumbHtml(d, 'w-6 h-6 object-contain shrink-0') : '') + '<span class="truncate">' + esc(d.name) + '</span></p></div>'); };
      var num = function (v) { return typeof v === 'number' && isFinite(v); };
      if (num(st.temperature)) add('Isı', NX.fmtTemp(st.temperature));
      if (num(st.humidity)) add('Nem', '%' + st.humidity);
      if (num(st.pm25)) add('PM2.5', st.pm25 + ' µg/m³');
    });
    if (!cards.length) {
      renderEmpty({ title: 'Ölçüm verisi yok', text: 'Eklediğin cihazlar henüz sıcaklık, nem veya hava kalitesi verisi vermedi. Sensörün açık ve ağda olduğundan emin ol.', icon: 'lucide:heart-pulse' });
      return;
    }
    main.innerHTML = '<div class="text-center mt-2 mb-4"><h2 class="text-2xl font-extrabold tracking-tight">Son okunan ölçümler</h2>' +
      '<p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Skor üretmiyoruz; yalnızca cihazlardan okunan gerçek değerler gösterilir.</p></div>' +
      '<section class="grid grid-cols-2 gap-4">' + cards.join('') + '</section>';
    bindImageFallbacks(main);
  }

  function describeAct(a) {
    var f = a[0], v = a[1];
    switch (f) {
      case 'switch': return v ? 'Açılır' : 'Kapanır';
      case 'brightness': return 'Parlaklık %' + v;
      case 'tone': return v === 'warm' ? 'Sıcak ışık' : 'Işık tonu ayarlanır';
      case 'coverAction': return v === 'open' ? 'Açılır' : 'Kapanır';
      case 'target': return 'Hedef ' + v + '°';
      case 'profile': return v === 'eco' ? 'Eko modu' : 'Konfor modu';
      case 'locked': return 'Kilitlenir';
      case 'notify': return 'Bildirimler açılır';
      case 'sleep': return 'Uyku modu';
      case 'fan': return 'Fan otomatik';
      default: return null;
    }
  }

  // Senaryonun gerçekten uygulayacağı cihazlar (örnek/sabit liste yok)
  function sceneRows(sceneId) {
    var NX = window.NX; var rows = [];
    NX.readDevices().forEach(function (d, i) {
      var acts = NX.sceneActsOf(sceneId, d); if (!acts.length) return;
      var parts = [];
      acts.forEach(function (a) { var t = describeAct(a); if (t && parts.indexOf(t) === -1) parts.push(t); });
      rows.push({ d: d, i: i, text: parts.join(' · ') });
    });
    return rows;
  }
  function sceneRowHtml(r) {
    var NX = window.NX;
    return '<div class="bg-white dark:bg-slate-800 rounded-3xl p-4 flex items-center gap-4 nexus-shadow">' +
      '<img src="' + NX.imageUrl(r.d) + '" alt="" data-image-fallback class="w-12 h-12 object-contain">' +
      '<div class="flex-1 min-w-0"><p class="text-[15px] font-bold text-slate-900 dark:text-white truncate">' + esc(r.d.name) + '</p>' +
      '<p class="text-xs font-medium text-slate-500 dark:text-slate-400">' + esc(r.text) + '</p></div></div>';
  }

  // Satır içi iklim kontrolleri (Home Assistant tarzı): yalnızca cihazın gerçekten sahip olduğu yetenekler.
  // Anahtar yeteneği varsa aç/kapat, hedef sıcaklık özelliği varsa − / değer / +.
  var PWR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8"/><path d="M6.4 6.6a8 8 0 1 0 11.2 0"/></svg>';
  function tempRange(NX, d) { return NX.kindOf(d) === 'thermostat' ? { min: 5, max: 30, step: 0.5, def: 21 } : { min: 16, max: 30, step: 1, def: 22 }; }
  function inlineControls(d, i) {
    var NX = window.NX; var st = NX.stateOf(d) || {}; var html = '';
    if (NX.hasPower && NX.hasPower(d)) {
      var on = st.switch === true;
      html += '<button type="button" class="nx-pwr nx-pwr--inline' + (on ? ' is-on' : '') + '" data-nx-power="' + i + '" aria-pressed="' + on + '" aria-label="Aç / Kapat">' + PWR_SVG + '</button>';
    }
    var stepper = '';
    if (NX.hasFeature && NX.hasFeature(d, 'target')) {
      var r = tempRange(NX, d);
      var t = NX.clamp ? NX.clamp(st.target, r.min, r.max, r.def) : (typeof st.target === 'number' ? st.target : r.def);
      stepper = '<div class="nx-temp" role="group" aria-label="Hedef sıcaklık">' +
        '<span class="nx-temp__label">Hedef</span>' +
        '<button type="button" class="nx-temp__btn" data-nx-temp="' + i + '" data-step="-1" aria-label="Sıcaklığı azalt"' + (t <= r.min ? ' disabled' : '') + '>−</button>' +
        '<span class="nx-temp__val" data-no-i18n>' + esc(NX.fmtTemp(t)) + '</span>' +
        '<button type="button" class="nx-temp__btn" data-nx-temp="' + i + '" data-step="1" aria-label="Sıcaklığı artır"' + (t >= r.max ? ' disabled' : '') + '>+</button></div>';
    }
    return { right: html, below: stepper };
  }
  function controlRowHtml(r) {
    var c = inlineControls(r.d, r.i);
    var row = sceneRowHtml(r);
    if (c.right) row = row.replace(/<\/div>$/, c.right + '</div>');
    if (c.below) row = row.replace(/^<div class="([^"]*)">/, '<div class="$1 flex-wrap">').replace(/<\/div>$/, '<div class="nx-temp-row">' + c.below + '</div></div>');
    return row;
  }
  function bindInlineControls(main, rerender) {
    if (main.__nxInlineBound || typeof main.addEventListener !== 'function') return;
    main.__nxInlineBound = true;
    main.addEventListener('click', function (e) {
      var NX = window.NX;
      if (!NX || typeof NX.setField !== 'function' || !e.target.closest) return;
      var pwr = e.target.closest('[data-nx-power]');
      var tmp = e.target.closest('[data-nx-temp]');
      if (!pwr && !tmp) return;
      e.preventDefault();
      // setField izin denetimini kendisi yapar (izin yoksa null döner, durum değişmez).
      if (pwr) {
        var on = pwr.getAttribute('aria-pressed') === 'true';
        if (NX.setField(Number(pwr.getAttribute('data-nx-power')), 'switch', !on)) rerender();
        return;
      }
      var idx = Number(tmp.getAttribute('data-nx-temp'));
      var d = NX.readDevices()[idx]; if (!d) return;
      var r = tempRange(NX, d); var st = NX.stateOf(d) || {};
      var cur = NX.clamp ? NX.clamp(st.target, r.min, r.max, r.def) : r.def;
      var next = Math.min(r.max, Math.max(r.min, cur + Number(tmp.getAttribute('data-step')) * r.step));
      if (next !== cur && NX.setField(idx, 'target', next)) rerender();
    });
  }

  function renderSleepPrep() {
    var main = document.querySelector('main'); if (!main) return;
    var NX = window.NX;
    var rows = sceneRows('sleep-prep');
    // Başlık zaten üst çubukta; sayfada ikinci kez tekrarlanmaz. İklim cihazında satır içi kontroller vardır.
    main.innerHTML = '<div class="text-center mt-2 mb-4">' +
      '<p class="text-sm font-medium text-slate-500 dark:text-slate-400">Hazırlığı bitirdiğinde şu cihazlara uygulanır.</p></div>' +
      '<div class="space-y-3">' + rows.map(function (r) {
        var k = NX.kindOf(r.d);
        return (k === 'ac' || k === 'thermostat') ? controlRowHtml(r) : sceneRowHtml(r);
      }).join('') + '</div>';
    bindImageFallbacks(main);
    bindInlineControls(main, renderSleepPrep);
  }

  function renderRoomComfort() {
    var NX = window.NX; var main = document.querySelector('main'); if (!main) return;
    var kinds = { ac: 1, thermostat: 1, climatesensor: 1, purifier: 1, airsensor: 1 };
    var rows = [];
    NX.readDevices().forEach(function (d, i) {
      if (!kinds[NX.kindOf(d)]) return;
      var st = NX.stateOf(d); var parts = [NX.statusOf(d, i).text];
      var num = function (v) { return typeof v === 'number' && isFinite(v); };
      if (num(st.temperature)) parts.push('Isı ' + NX.fmtTemp(st.temperature));
      if (num(st.humidity)) parts.push('Nem %' + st.humidity);
      if (num(st.pm25)) parts.push('PM2.5 ' + st.pm25);
      rows.push(controlRowHtml({ d: d, i: i, text: parts.join(' · ') }));
    });
    main.innerHTML = '<div class="text-center mt-2 mb-4">' +
      '<p class="text-sm font-medium text-slate-500 dark:text-slate-400">İklim cihazlarının son bilinen durumu ve okunan ölçümler.</p></div>' +
      '<div class="space-y-3">' + rows.join('') + '</div>';
    bindImageFallbacks(main);
    bindInlineControls(main, renderRoomComfort);
    // "Tümünü Optimize Et" yalnızca senaryonun uygulayacağı bir cihaz varsa gösterilir.
    if (NX.sceneAffected('comfort-room') <= 0) Array.prototype.forEach.call(document.querySelectorAll('footer'), function (f) { f.remove(); });
  }

  function renderPrivacy() {
    var NX = window.NX; var main = document.querySelector('main'); if (!main) return;
    var rows = [];
    NX.readDevices().forEach(function (d, i) {
      if (NX.kindOf(d) !== 'camera') return;
      var supported = NX.hasFeature(d, 'privacy');
      var on = NX.stateOf(d).privacy === true;
      var right = supported
        ? '<label class="relative inline-flex items-center cursor-pointer"><input type="checkbox" data-priv="' + i + '" class="sr-only peer"' + (on ? ' checked' : '') + '>' +
          '<div class="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-[#4C7DFF] after:content-[\'\'] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5"></div></label>'
        : '<span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Desteklenmiyor</span>';
      rows.push('<div class="bg-white dark:bg-slate-800 rounded-3xl p-4 flex items-center gap-4 nexus-shadow">' +
        '<img src="' + NX.imageUrl(d) + '" alt="" data-image-fallback class="w-12 h-12 object-contain">' +
        '<div class="flex-1 min-w-0"><p class="text-[15px] font-bold text-slate-900 dark:text-white break-words leading-snug">' + esc(d.name) + '</p>' +
        '<p class="text-xs font-medium text-slate-500 dark:text-slate-400">Gizlilik modu · ' + (supported ? (on ? 'Açık' : 'Kapalı') : 'bu kamera için ayarlanamıyor') + '</p></div>' + right + '</div>');
    });
    main.innerHTML = '<div class="text-center mt-2 mb-4"><h2 class="text-2xl font-extrabold tracking-tight">Kamera gizliliği</h2>' +
      '<p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">Her kameranın gizlilik modunu ayrı ayrı yönet.</p></div><div class="space-y-3">' + rows.join('') + '</div>';
    bindImageFallbacks(main);
    Array.prototype.forEach.call(main.querySelectorAll('[data-priv]'), function (c) {
      c.addEventListener('change', function () {
        try { NX.setField(parseInt(c.getAttribute('data-priv'), 10), 'privacy', c.checked); } catch (e) {}
        renderPrivacy();
      });
    });
  }

  var renderers = {
    'nexus-privacy-mode.html': { fn: renderPrivacy, needs: function () {
      var NX = window.NX; return NX.readDevices().some(function (d) { return NX.kindOf(d) === 'camera'; });
    } },
    'nexus-leave-home-summary.html': { fn: renderLeaveSummary, needs: function () { return window.NX.readDevices().length > 0; } },
    'nexus-home-health.html': { fn: renderHomeHealth, needs: function () { return window.NX.readDevices().length > 0; } },
    'nexus-sleep-prep.html': { fn: renderSleepPrep, needs: function () { return window.NX.sceneAffected('sleep-prep') > 0; } },
    'nexus-room-comfort.html': { fn: renderRoomComfort, needs: function () {
      var NX = window.NX; var kinds = { ac: 1, thermostat: 1, climatesensor: 1, purifier: 1, airsensor: 1 };
      return NX.readDevices().some(function (d) { return kinds[NX.kindOf(d)]; });
    } }
  };

  function init() {
    var file = location.pathname.split('/').pop();
    var config = configs[file];
    if (!config) return;
    var custom = renderers[file];
    if (custom) {
      loadEngine(function () {
        if (!window.NX || !custom.needs()) return renderEmpty(config);
        custom.fn();
        if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
      });
      return;
    }
    var hasData = hasStoredData(config.keys || []);
    var hasRequiredDevice = config.deviceKeywords ? hasDevice(config.deviceKeywords) : false;
    if (!hasData && !hasRequiredDevice) renderEmpty(config);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
