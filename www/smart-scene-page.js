(function () {
  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function init() {
  var body = document.body;
  if (!body) return;

  var pageId = body.getAttribute('data-scene-page') || location.pathname.split('/').pop() || 'scene-page';
  var sceneTitle = body.getAttribute('data-scene-title') || document.title.replace(/^NEXUS\s*-\s*/i, '') || 'Sahne';
  // Yalnız uygulamanın kendi ekran adlarına yönlendir: öznitelik değiştirilse bile javascript: ya da dış adres çalışmaz.
  function localPage(value, fallback) {
    return /^[\w-]+\.html$/.test(value || '') ? encodeURIComponent(value) : fallback;
  }
  var backHref = localPage(body.getAttribute('data-back-href'), 'nexus-home.html');
  var completeHref = localPage(body.getAttribute('data-complete-href'), backHref);
  var storageKey = 'nexusSceneState:' + pageId;
  var state = safeParse(nexusGetItem(storageKey), { checks: {}, values: {} });

  function saveState() {
    nexusSetItem(storageKey, JSON.stringify(state));
  }

  function bindBackActions() {
    ['nav-back-btn', 'nav-back-link', 'btn-back', 'back-link'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function (event) {
        event.preventDefault();
        // Önceki sayfaya dön; geçmiş yoksa (doğrudan açılmış sayfa) ekranın ana sayfasına git.
        if (window.history.length > 1) window.history.back();
        else window.location.href = backHref;
      });
    });
  }

  function bindSettingsActions() {
    var infoBtn = document.getElementById('header-info-btn');
    if (infoBtn) {
      infoBtn.addEventListener('click', function (event) {
        event.preventDefault();
        var msg = 'Bu ekran eklediğin cihaz ve sensörlerden okunan verilere göre çalışır. İlgili ayarları Ayarlar bölümünden yönetebilirsin.';
        if (typeof window.nexusInfo === 'function') {
          window.nexusInfo(sceneTitle, msg);
        } else if (typeof window.nexusDialog === 'function') {
          window.nexusDialog({ title: sceneTitle, message: msg, icon: 'info', primary: { label: 'Tamam' } });
        }
      });
    }
    ['nav-options-btn', 'header-settings-btn', 'header-more-btn', 'btn-settings'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function (event) {
        event.preventDefault();
        window.location.href = 'nexus-settings.html';
      });
    });
  }

  function persistInputs() {
    Array.prototype.forEach.call(document.querySelectorAll('input[type="checkbox"]'), function (input, index) {
      var key = input.id || ('check-' + index);
      if (Object.prototype.hasOwnProperty.call(state.checks, key)) {
        input.checked = !!state.checks[key];
      } else {
        state.checks[key] = !!input.checked;
      }
      input.addEventListener('change', function () {
        state.checks[key] = !!input.checked;
        saveState();
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('input[type="range"]'), function (input, index) {
      var key = input.id || ('range-' + index);
      if (Object.prototype.hasOwnProperty.call(state.values, key)) {
        input.value = state.values[key];
      } else {
        state.values[key] = input.value;
      }
      input.addEventListener('input', function () {
        state.values[key] = input.value;
        saveState();
      });
    });

    saveState();
  }

  function logSceneEvent(detailText) {
    var events = safeParse(nexusGetItem('nexusEvents'), []);
    if (!Array.isArray(events)) events = [];
    events.push({
      id: 'scene-' + Date.now(),
      type: 'scene',
      title: sceneTitle,
      detail: detailText || (sceneTitle + ' çalıştırıldı.'),
      ts: Date.now()
    });
    // Liste sınırsız büyüyerek her 2 sn'lik okumayı ve bulut senkronunu yoruyordu; son 300 olay yeter.
    if (events.length > 300) events = events.slice(-300);
    nexusSetItem('nexusEvents', JSON.stringify(events));
    // Gerçekten çalışan senaryo, bulut evlerinin ortak etkinlik akışına (yalnız ad) yazılır.
    try { if (window.nexusHouseholdCloud) window.nexusHouseholdCloud.reportScene(sceneTitle); } catch (e) {}
  }

  function showToast(message, ms) { if (window.nexusToast) window.nexusToast(message, { type: 'info', duration: ms || 1600 }); }

  function checkRequiredDevices() {
    var devices = safeParse(nexusGetItem('nexusPairedDevices'), []);
    return Array.isArray(devices) && devices.length > 0;
  }

  // Senaryo motoru (device-controls.js) bu sayfada yoksa yüklenir. Birden çok çağrı
  // aynı scriptleri yarıştırmasın: CTA ve önizleme aynı kuyruğu bekler, böylece LAN
  // bağlayıcısı hazır olmadan "uygun cihaz yok" boş durumu çizilmez.
  var engineLoading = false, engineCallbacks = [];
  function ensureEngine(cb) {
    if (!engineLoading && window.NX && window.NX.runScene) return cb();
    engineCallbacks.push(cb);
    if (engineLoading) return;
    engineLoading = true;
    var files = ['supported-devices.js', 'lan-connectors.js', 'device-controls.js'].filter(function (f) {
      return !document.querySelector('script[src="' + f + '"]');
    });
    (function next() {
      if (!files.length) {
        engineLoading = false;
        var callbacks = engineCallbacks.splice(0);
        callbacks.forEach(function (fn) { fn(); });
        return;
      }
      var el = document.createElement('script');
      el.src = files.shift();
      el.onload = next;
      el.onerror = next;
      document.head.appendChild(el);
    })();
  }

  // Ev sağlığı: yerel ağ cihazlarına gerçekten ulaşılıp ulaşılamadığını kontrol eder
  function runHealthCheck(done) {
    var devices = safeParse(nexusGetItem('nexusPairedDevices'), []);
    var lanIdx = [];
    devices.forEach(function (d, i) { if (window.NX && NX.isLan(d)) lanIdx.push(i); });
    if (!lanIdx.length) return done(devices.length + ' cihaz kayıtlı · yerel ağ cihazı yok, çevrimiçi kontrolü yapılamadı.');
    Promise.all(lanIdx.map(function (i) { return NX.refreshFromDevice(i); })).then(function (res) {
      var ok = res.filter(Boolean).length;
      done(lanIdx.length + ' yerel ağ cihazı kontrol edildi · ' + ok + ' çevrimiçi' + (ok < lanIdx.length ? ', ' + (lanIdx.length - ok) + ' ulaşılamıyor' : '') + '.');
    });
  }

  var running = false;
  function runThisScene(navigateAfter, button) {
    if (running) return;
    if (!checkRequiredDevices()) {
      // Cihaz yoksa kullanıcıya seçim bırak: cihaz ekle ya da vazgeç (kendiliğinden yönlendirme yok).
      var dialogOpts = {
        title: 'Cihaz gerekli',
        icon: 'warning',
        message: 'Bu senaryoyu kullanmak için uyumlu bir cihaz eklemelisin.',
        primary: { label: 'Cihaz ekle', onClick: function () { window.location.href = 'nexus-pair.html'; } },
        secondary: { label: 'Vazgeç' }
      };
      if (window.nexusDialog) window.nexusDialog(dialogOpts);
      else showToast(dialogOpts.message);
      return;
    }
    running = true;
    if (button) button.disabled = true;
    ensureEngine(function () {
      var finish = function (message) {
        logSceneEvent(message);
        saveState();
        showToast(message, 2600);
        // Sahne tamamlandı: tek yumuşak arpej (cihaz başına ses çıkmaz)
        if (window.nexusFeedback) window.nexusFeedback.play('scene');
        running = false;
        if (button) button.disabled = false;
        if (navigateAfter) setTimeout(function () { window.location.href = completeHref; }, 1600);
      };
      if (pageId === 'home-health') return runHealthCheck(finish);
      if (!window.NX || !NX.runScene) return finish(sceneTitle + ' kaydedildi.');
      finish(NX.sceneSummary(NX.runScene(pageId)));
    });
  }

  function primaryFooterButton(footer) {
    return footer.querySelector('#footer-done-btn') ||
      footer.querySelector('button[class*="bg-[#4C7DFF]"]') ||
      Array.prototype.slice.call(footer.querySelectorAll('button')).pop();
  }

  function bindPrimaryCta() {
    var footer = document.querySelector('footer');
    if (!footer) return;
    var cta = primaryFooterButton(footer);
    if (!cta || cta.getAttribute('onclick')) return;
    cta.setAttribute('data-scene-bound', '1');
    // Cihaz yokken "Başlat" gibi yanıltıcı bir düğme gösterme: dürüst eylem "Önce cihaz ekle".
    if (!checkRequiredDevices()) {
      // Sayfanın içeriğinde zaten görünür bir "cihaz ekle" aksiyonu varsa (boş durum
      // kartındaki "+ Cihaz ekle" gibi) alt çubuk aynı istemi tekrarlar: gizlenir.
      var inPageAdd = null;
      try {
        inPageAdd = Array.prototype.slice.call(document.querySelectorAll('a[href*="nexus-pair"], button'))
          .find(function (el) {
            if (footer.contains(el)) return false;
            var t = ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')).toLowerCase();
            var isAddLink = (el.getAttribute('href') || '').indexOf('nexus-pair') !== -1;
            if (!isAddLink && t.indexOf('cihaz ekle') === -1) return false;
            var r = el.getBoundingClientRect();
            var cs = getComputedStyle(el);
            return r.width > 40 && r.height > 24 && r.top < innerHeight * 0.85 &&
              cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0';
          });
      } catch (e) { inPageAdd = null; }
      if (inPageAdd) {
        footer.classList.add('hidden');
        return;
      }
      var label = cta.querySelector('span') || cta;
      label.textContent = window.nexusT ? window.nexusT('Önce cihaz ekle', 'Add a device first') : 'Önce cihaz ekle';
      if (!cta.querySelector('svg, i[data-lucide]') && typeof document.createElementNS === 'function' && typeof cta.insertBefore === 'function') {
        var plusSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        plusSvg.setAttribute('viewBox', '0 0 24 24');
        plusSvg.setAttribute('fill', 'none');
        plusSvg.setAttribute('stroke', 'currentColor');
        plusSvg.setAttribute('stroke-width', '2.2');
        plusSvg.setAttribute('aria-hidden', 'true');
        plusSvg.className.baseVal = 'w-4 h-4 shrink-0';
        plusSvg.innerHTML = '<path stroke-linecap="round" d="M12 5v14M5 12h14"/>';
        cta.insertBefore(plusSvg, cta.firstChild);
        cta.classList.add('inline-flex', 'items-center', 'justify-center', 'gap-1.5', 'whitespace-nowrap', 'shrink-0');
      }
      if (cta.style) {
        cta.style.whiteSpace = 'nowrap';
        cta.style.flexShrink = '0';
      }
      cta.setAttribute('data-no-device', '1');
    }
    // Cihaz var ama bu senaryo için uygun tür yoksa (ör. süpürge yokken Temizlik) çalıştırma düğmesi hiç
    // gösterilmez (basılamayan / işe yaramayan düğme olmaz); sayfadaki boş durum bir sonraki adımı söyler.
    if (cta.getAttribute('data-no-device') !== '1' && pageId !== 'home-health') {
      ensureEngine(function () {
        if (window.NX && NX.sceneAffected && NX.sceneAffected(pageId) === 0) {
          cta.setAttribute('data-no-compatible', '1');
          footer.classList.add('hidden');
        }
      });
    }
    cta.addEventListener('click', function (event) {
      event.preventDefault();
      if (cta.getAttribute('data-no-device') === '1') { window.location.href = 'nexus-pair.html'; return; }
      if (cta.getAttribute('data-no-compatible') === '1') {
        var opts = {
          title: 'Uyumlu cihaz yok',
          icon: 'warning',
          message: 'Bu senaryo mevcut cihazlarını etkilemiyor. Senaryonun çalışması için uygun bir cihaz (ör. ışık, perde, süpürge) eklemelisin.',
          primary: { label: 'Cihaz ekle', onClick: function () { window.location.href = 'nexus-pair.html'; } },
          secondary: { label: 'Vazgeç' }
        };
        if (window.nexusDialog) window.nexusDialog(opts); else showToast(opts.message);
        return;
      }
      runThisScene(true, cta);
    });
    var cancel = footer.querySelector('#footer-cancel-btn');
    if (cancel) {
      cancel.setAttribute('data-scene-bound', '1');
      cancel.addEventListener('click', function (event) { event.preventDefault(); window.history.back(); });
    }
  }

  function bindDeviceCount() {
    // Sabit sayi yerine sayfadaki gercek adim karti sayisini yaz
    var el = document.querySelector('[data-device-count]');
    if (!el) return;
    var count = document.querySelectorAll('.feature-card').length;
    if (count > 0) el.textContent = count + ' Cihaz Etkilenecek';
  }

  function logAction(label) {
    var events = safeParse(nexusGetItem('nexusEvents'), []);
    if (!Array.isArray(events)) events = [];
    events.push({
      id: 'action-' + Date.now(),
      type: 'scene',
      title: sceneTitle,
      detail: (label || 'Aksiyon') + ' uygulandı.',
      ts: Date.now()
    });
    // Son 300 olay (bkz. logSceneEvent)
    if (events.length > 300) events = events.slice(-300);
    nexusSetItem('nexusEvents', JSON.stringify(events));
  }

  function bindSceneActionButtons() {
    var scope = document.querySelector('main') || document.body;
    if (!scope) return;
    var reserved = { 'nav-back-btn': 1, 'nav-back-link': 1, 'btn-back': 1, 'back-link': 1, 'nav-options-btn': 1, 'header-info-btn': 1, 'header-settings-btn': 1, 'header-more-btn': 1, 'btn-settings': 1 };
    Array.prototype.forEach.call(scope.querySelectorAll('button'), function (btn) {
      if (btn.getAttribute('onclick')) return;
      if (btn.getAttribute('type') === 'submit') return;
      if (btn.id && reserved[btn.id]) return;
      if (btn.hasAttribute('data-scene-bound')) return;
      btn.setAttribute('data-scene-bound', '1');

      // Cihaz yokken "Çalıştır" düğmesi hiç gösterilmez (pasif ya da yönlendiren bir düğme de değil).
      var initialLabel = ((btn.textContent || '').replace(/\s+/g, ' ').trim());
      if (!checkRequiredDevices() && /^(çalıştır|senaryoyu (başlat|çalıştır)|run|run scenario|start scenario)$/i.test(initialLabel)) {
        btn.classList.add('hidden');
        return;
      }

      var parent = btn.parentElement;
      var siblingButtons = parent ? Array.prototype.filter.call(parent.children, function (c) { return c.tagName === 'BUTTON'; }) : [];
      var isSegmented = siblingButtons.length >= 2;

      btn.addEventListener('click', function (event) {
        event.preventDefault();
        // İlk satır = düğmenin başlığı (alt yazı eklenmesin)
        var label = ((btn.innerText || btn.textContent || '').split('\n')[0] || '').replace(/\s+/g, ' ').trim();
        if (isSegmented) {
          // Segmentli secim: secili durumu gercek olarak isaretle (tasarim sinifina dokunmadan)
          siblingButtons.forEach(function (sib) {
            sib.setAttribute('aria-pressed', sib === btn ? 'true' : 'false');
          });
          var groupKey = 'seg-' + (parent.id || label);
          state.values[groupKey] = label;
          saveState();
        }
        if (/^(çalıştır|senaryoyu (başlat|çalıştır)|evet, uygula|run|run scenario|start scenario|yes, apply)$/i.test(label)) {
          runThisScene(false, btn);
          return;
        }
        logAction(label);
        if (isSegmented) showToast(label + ' seçildi.');
      });
    });
  }

  // Senaryo önizlemesi: sayfadaki sabit (örnek) adımlar yerine, senaryonun GERÇEKTEN uygulayacağı
  // eşleşmiş cihazlar listelenir. Uygun cihaz yoksa dürüst bir boş durum gösterilir.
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
      case 'privacy': return v ? 'Gizlilik modu açılır' : 'Gizlilik modu kapanır';
      case 'mode': return v === 'docked' ? 'Şarj istasyonuna döner' : 'Temizliğe başlar';
      case 'fan': return 'Fan otomatik';
      case 'sleep': return 'Uyku modu';
      default: return null;
    }
  }

  // Şablon senaryo sayfaları (tek kahraman kartı + çalıştır çubuğu) eskiden senaryonun ne
  // yapacağını hiç göstermiyordu; uygun cihaz yokken çalıştır çubuğu da açıklamasız kayboluyordu.
  var TEMPLATE_SCENES = ['good-morning', 'away-home', 'leave-home', 'night-security', 'sleep-mode'];

  function renderTemplateSteps() {
    var main = document.querySelector('main');
    var hero = main && main.querySelector('section');
    if (!hero) return;
    body.classList.add('nx-scene-tpl');
    ensureEngine(function () {
      if (!window.NX || !NX.readDevices || !NX.sceneActsOf) return;
      var devices = NX.readDevices();
      var rows = [];
      devices.forEach(function (d) {
        var acts = NX.sceneActsOf(pageId, d);
        if (!acts.length) return;
        var parts = [];
        acts.forEach(function (a) { var t = describeAct(a); if (t && parts.indexOf(t) === -1) parts.push(t); });
        rows.push({ d: d, text: parts.join(' · ') });
      });
      var sec = document.createElement('section');
      sec.className = 'nx-scene-steps space-y-3';
      sec.setAttribute('data-scene-steps', '1');
      var head = '<h3 class="text-[15px] font-bold text-slate-900 dark:text-white px-1">Ne yapacak</h3>';
      if (rows.length) {
        sec.innerHTML = head + rows.map(function (r) {
          return '<div class="feature-card bg-white dark:bg-slate-800 rounded-3xl p-4 flex items-center gap-4">' +
            '<img src="' + NX.imageUrl(r.d) + '" alt="" class="w-12 h-12 object-contain" onerror="this.style.visibility=\'hidden\'">' +
            '<div class="flex-1 min-w-0"><h4 class="text-[15px] font-bold text-slate-900 dark:text-white truncate">' + NX.escapeHtml(r.d.name) + '</h4>' +
            '<p class="text-xs text-slate-500 dark:text-slate-400 font-medium">' + NX.escapeHtml(r.text || '') + '</p></div></div>';
        }).join('');
      } else {
        // Hiç cihaz yokken alt çubuk zaten "Önce cihaz ekle" diyor; ikinci bir düğme eklenmez.
        var add = devices.length
          ? '<a href="nexus-pair.html" class="nx-empty__cta inline-flex items-center gap-1.5"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>Cihaz ekle</a>'
          : '';
        sec.innerHTML = head + '<div class="nx-empty">' +
          '<div class="nx-empty__icon" aria-hidden="true"><i data-lucide="layers" class="w-6 h-6"></i></div>' +
          '<p class="nx-empty__title">Bu senaryoyu uygulayacak uygun cihaz yok</p>' +
          '<p class="nx-empty__text">Işık, perde, klima veya kilit gibi uyumlu bir cihaz eklediğinde burada listelenir.</p>' +
          '<div class="nx-empty__chips">' +
            '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>Işık</span>' +
            '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="blinds" class="w-3.5 h-3.5"></i>Perde</span>' +
            '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="air-vent" class="w-3.5 h-3.5"></i>Klima</span>' +
            '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="lock" class="w-3.5 h-3.5"></i>Kilit</span>' +
          '</div>' +
          add + '</div>';
      }
      hero.parentNode.insertBefore(sec, hero.nextSibling);
      if (window.lucide && lucide.createIcons) { try { lucide.createIcons(); } catch (e) {} }
    });
  }

  function renderRealSceneSteps() {
    if (TEMPLATE_SCENES.indexOf(pageId) !== -1) return renderTemplateSteps();
    if (pageId !== 'movie-mode' && pageId !== 'welcome-home') return;
    ensureEngine(function () {
      if (!window.NX || !NX.readDevices || !NX.sceneActsOf) return;
      var rows = [];
      NX.readDevices().forEach(function (d) {
        var acts = NX.sceneActsOf(pageId, d);
        if (!acts.length) return;
        var parts = [];
        acts.forEach(function (a) { var t = describeAct(a); if (t && parts.indexOf(t) === -1) parts.push(t); });
        rows.push({ d: d, text: parts.join(' · ') });
      });
      var card = function (r) {
        return '<div class="feature-card bg-white dark:bg-slate-800 rounded-3xl p-4 flex items-center gap-4">' +
          '<img src="' + NX.imageUrl(r.d) + '" alt="" class="w-12 h-12 object-contain" onerror="this.style.visibility=\'hidden\'">' +
          '<div class="flex-1 min-w-0"><h4 class="text-[15px] font-bold text-slate-900 dark:text-white truncate">' + NX.escapeHtml(r.d.name) + '</h4>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400 font-medium">' + NX.escapeHtml(r.text) + '</p></div></div>';
      };
      var empty = '<div class="nx-empty nx-empty--hero" style="padding:28px 24px;">' +
        '<div class="nx-empty__icon" aria-hidden="true"><i data-lucide="layers" class="w-6 h-6"></i></div>' +
        '<p class="nx-empty__title">Bu senaryoyu uygulayacak uygun cihaz yok</p>' +
        '<p class="nx-empty__text">Işık, perde, klima veya kilit gibi uyumlu bir cihaz eklediğinde burada listelenir.</p>' +
        '<div class="nx-empty__chips">' +
          '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>Işık</span>' +
          '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="blinds" class="w-3.5 h-3.5"></i>Perde</span>' +
          '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="air-vent" class="w-3.5 h-3.5"></i>Klima</span>' +
          '<span class="nx-empty__chip" style="gap:5px;"><i data-lucide="tv" class="w-3.5 h-3.5"></i>Medya</span>' +
        '</div></div>';
      var html = rows.length ? rows.map(card).join('') : empty;
      var main = document.querySelector('main');
      if (!main) return;
      var count = main.querySelector('[data-device-count]');
      var grid = pageId === 'movie-mode'
        ? main.querySelector('section.space-y-4 .grid')
        : main.querySelector('section.space-y-6 .grid');
      if (grid) grid.innerHTML = html;
      if (window.lucide && lucide.createIcons) { try { lucide.createIcons(); } catch (e) {} }
      if (count) count.textContent = rows.length + ' cihaz';
      // Sabit örnek içerikler (uydurma AI önerisi, örnek cihaz şeridi, "Tümünü Düzenle") kaldırılır.
      var fake = main.querySelector('section[class*="bg-[#4C7DFF]/5"]');
      if (fake) fake.remove();
      Array.prototype.slice.call(main.querySelectorAll('section')).forEach(function (s) {
        var h = s.querySelector('h3');
        if (h && /Etkilenecek Cihazlar/i.test(h.textContent)) s.remove();
      });
      Array.prototype.slice.call(main.querySelectorAll('span')).forEach(function (s) {
        if (/^Tümünü Düzenle$/i.test((s.textContent || '').trim())) s.remove();
      });
      var badge = Array.prototype.slice.call(main.querySelectorAll('span')).filter(function (s) { return /^(Hazır bekliyor|Önerilen)$/i.test((s.textContent || '').trim()); })[0];
      if (badge) badge.textContent = rows.length ? 'Hazır' : 'Uygun cihaz yok';
    });
  }

  // Ortak senaryo şablonu: tüm senaryo sayfalarında aynı "Başlatma" ve "Son çalışma" bilgisi.
  // Son çalışma gerçek olay kaydından (nexusEvents, type: scene) okunur; kayıt yoksa "Henüz çalıştırılmadı".
  function renderSceneMeta() {
    var main = document.querySelector('main');
    if (!main || main.querySelector('.nx-scene-meta')) return;
    var T = function (tr, en) { return window.nexusT ? window.nexusT(tr, en) : tr; };
    var events = safeParse(nexusGetItem('nexusEvents'), []);
    var last = null;
    if (Array.isArray(events)) {
      for (var i = events.length - 1; i >= 0; i--) {
        var e = events[i];
        if (e && e.type === 'scene' && e.title === sceneTitle && e.ts) { last = e.ts; break; }
      }
    }
    var when = T('Henüz çalıştırılmadı', 'Not run yet');
    if (last) {
      try {
        when = new Date(last).toLocaleString(document.documentElement.lang || undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      } catch (err) { when = new Date(last).toLocaleString(); }
    }
    var sec = document.createElement('section');
    sec.className = 'nx-scene-meta';
    var playIco = '<span style="width:32px;height:32px;border-radius:10px;background:rgba(76,125,255,0.12);color:var(--nx-accent,#4C7DFF);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg></span>';
    var clkIco = '<span style="width:32px;height:32px;border-radius:10px;background:rgba(139,92,246,0.12);color:#7c3aed;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>';
    sec.innerHTML =
      '<div class="nx-scene-meta__row"><span style="display:inline-flex;align-items:center;gap:10px;">' + playIco + '<span>' + T('Başlatma', 'Start') + '</span></span><b>' + T("Bu sayfadan ya da NEXUS AI'dan", 'From this page or NEXUS AI') + '</b></div>' +
      '<div class="nx-scene-meta__row"><span style="display:inline-flex;align-items:center;gap:10px;">' + clkIco + '<span>' + T('Son çalışma', 'Last run') + '</span></span><b data-no-i18n>' + when + '</b></div>';
    main.appendChild(sec);
  }

  try { body.classList.add('nx-scene'); document.documentElement.classList.add('nx-scene-page'); } catch (e) {}
  bindBackActions();
  bindSettingsActions();
  persistInputs();
  bindPrimaryCta();
  bindDeviceCount();
  renderRealSceneSteps();
  try { renderSceneMeta(); } catch (e) {}
  bindSceneActionButtons();
  }

  // Script <head> içinde yüklendiği için body hazır olana kadar bekle
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

