/* NEXUS - Ayarlar sayfası mantığı (nexus-settings.html satır içi betiklerinden taşındı).

   Sıra korunur: sayfadaki eski blok sırası aynen. Yüklenme yeri sayfa sonudur;

   bloklar yalnızca üstlerindeki DOM'a dokunduğu için davranış değişmez. */



/* --- blok 1 --- */
// Dil seçeneği artık tüm kullanıcılara açık: satır her koşulda görünür,
      // etiket güncel dili gösterir (Türkçe / English).
      (function () {
        var code = window.nexusUiLang || (window.nexusLang === 'en' ? 'en' : 'tr');
        var community = window.NEXUS_COMMUNITY_LANGS || {};
        document.getElementById('language-label').textContent = community[code] ? community[code].name : (code === 'en' ? 'English' : 'Türkçe');
      })();

/* --- blok 2 --- */
(function () {
        var status = document.getElementById('backup-status');
        function say(text, bad) {
          status.textContent = text;
          status.style.color = bad ? '#e11d48' : '';
        }
        if (!window.nexusCloud || !nexusCloud.exportBackup) {
          document.getElementById('backup-export').classList.add('hidden');
          document.getElementById('backup-import').classList.add('hidden');
          say('Yedekleme bu sürümde yüklenemedi.', true);
          return;
        }
        window.exportBackupFile = function () {
          var data = nexusCloud.exportBackup();
          if (!data) { say('Yedek almak için önce hesabınla giriş yap.', true); return; }
          var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          var fname = 'nexus-yedek-' + data.exportedAt.slice(0, 10) + '.json';
          // Telefonlarda (WebView) blob indirmesi çalışmayabilir: paylaşım sayfası varsa dosya onunla verilir.
          try {
            var f = new File([blob], fname, { type: 'application/json' });
            if (navigator.canShare && navigator.canShare({ files: [f] })) {
              navigator.share({ files: [f], title: 'NEXUS yedeği' }).catch(function () {});
              say('Yedek hazırlandı: ' + Object.keys(data.keys).length + ' ayar kaydı, ' + data.devices.length + ' cihaz. Açılan paylaşım penceresinden bir yere kaydet.');
              return;
            }
          } catch (e) { /* paylaşım yoksa indirmeye düşer */ }
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = fname;
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
          say('Yedek hazırlandı: ' + Object.keys(data.keys).length + ' ayar kaydı, ' + data.devices.length + ' cihaz. Dosyayı güvenli bir yerde sakla.');
        };
        document.getElementById('backup-file').addEventListener('change', function () {
          var file = this.files && this.files[0];
          this.value = '';
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) { say('Dosya çok büyük; bu bir NEXUS yedeği olamaz.', true); return; }
          var reader = new FileReader();
          reader.onerror = function () { say('Dosya okunamadı.', true); };
          reader.onload = function () {
            var data;
            try { data = JSON.parse(String(reader.result)); } catch (e) { say('Bu dosya geçerli bir yedek değil.', true); return; }
            var run = function () {
              var res = nexusCloud.importBackup(data);
              if (!res.ok) { say(res.error, true); return; }
              say('Geri yüklendi: ' + res.keys + ' ayar kaydı, ' + res.devices + ' yeni cihaz. Tapo/Tuya gibi şifre ya da anahtar isteyen cihazlar için bilgiyi yeniden girmen gerekir. Sayfalar yenileniyor…');
              setTimeout(function () { location.reload(); }, 2500);
            };
            if (typeof nexusDialog === 'function') {
              nexusDialog({
                title: 'Yedekten geri yüklensin mi?',
                icon: 'warning',
                message: 'Aynı adlı ayarların ve otomasyonların üzerine yazılır. Listende olmayan cihazlar eklenir, var olanlara dokunulmaz.',
                primary: { label: 'Geri yükle', onClick: run },
                secondary: { label: 'Vazgeç' }
              });
            } else { run(); }
          };
          reader.readAsText(file);
        });
      })();

/* --- blok 4 --- */
// Ayar arama: bölüm kartlarını görünen metne göre süzer. Zaten gizli olan kartlar (ör. masaüstü bölümü) gizli kalır.
  (function () {
    var input = document.getElementById('settings-search');
    var empty = document.getElementById('settings-search-empty');
    if (!input) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-purpose="settings-card"]'));
    function norm(s) { return String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(); }
    function apply() {
      var q = norm(input.value);
      var shown = 0;
      cards.forEach(function (card) {
        var match = !q || norm(card.textContent).indexOf(q) !== -1;
        card.classList.toggle('nx-search-hidden', !match);
        card.style.display = match ? '' : 'none';
        if (match && !card.classList.contains('hidden')) shown++;
      });
      empty.classList.toggle('hidden', !q || shown > 0);
    }
    input.addEventListener('input', function () { apply(); syncClear(); });
    // Temizle düğmesi: yalnız metin varken görünür; tıklayınca aramayı sıfırlar
    // (input olayını yeniden tetikleyerek filtre de boş duruma döner).
    var clearBtn = document.getElementById('settings-search-clear');
    function syncClear() {
      if (!clearBtn) return;
      var has = !!input.value;
      clearBtn.classList.toggle('hidden', !has);
      clearBtn.classList.toggle('flex', has);
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        input.value = '';
        apply();
        syncClear();
        input.focus();
      });
    }
    apply();
    syncClear();
  })();

/* --- blok 5 --- */
(function () {
    var el = document.getElementById('nx-app-version');
    if (el && window.NEXUS_APP_VERSION) el.textContent = 'NEXUS v' + window.NEXUS_APP_VERSION;
  })();

/* --- blok 6 --- */
(function () {
    var sound = document.getElementById('toggle-sound');
    var haptics = document.getElementById('toggle-haptics');
    var animations = document.getElementById('toggle-animations');
    var acc = document.getElementById('toggle-accessibility');
    var aiSuggestions = document.getElementById('toggle-ai-recommendations');
    var aiHistory = document.getElementById('toggle-ai-history');

    sound.checked = nexusGetItem('nexusSoundEnabled') !== 'false';
    haptics.checked = nexusGetItem('nexusHapticsEnabled') !== 'false';
    animations.checked = nexusGetItem('nexusAnimationsEnabled') !== 'false';
    acc.checked = nexusGetItem('nexusAccessibilityMode') === 'true';
    aiSuggestions.checked = nexusGetItem('nexusAiSuggestions') !== 'false';
    aiHistory.checked = nexusGetItem('nexusAiHistory') !== 'false';

    sound.addEventListener('change', function () {
      nexusSetItem('nexusSoundEnabled', sound.checked ? 'true' : 'false');
      // Tek anahtar: dokunma sesleri de aynı anahtarla açılıp kapanır (nexus-feedback.js 'taps' anahtarı).
      nexusSetItem('nexusTapSoundsEnabled', sound.checked ? 'true' : 'false');
      // Açılışta kısa onay tonu: kullanıcı sesin gerçekten geldiğini duyar.
      if (sound.checked && window.nexusFeedback) window.nexusFeedback.play('toggle-on');
    });
    haptics.addEventListener('change', function () {
      nexusSetItem('nexusHapticsEnabled', haptics.checked ? 'true' : 'false');
      // Açılışta kısa onay titreşimi (theme.js triggerHaptic anahtarı kendisi okur).
      if (haptics.checked && typeof window.nexusHaptic === 'function') window.nexusHaptic('light');
    });
    animations.addEventListener('change', function () {
      nexusSetItem('nexusAnimationsEnabled', animations.checked ? 'true' : 'false');
      // theme.js applyMotion html.nx-no-anim'i anında açar/kapatır (aynı sekmede olayla).
      window.dispatchEvent(new Event('nexusMotionChanged'));
    });
    acc.addEventListener('change', function () {
      nexusSetItem('nexusAccessibilityMode', acc.checked ? 'true' : 'false');
      // theme.js applyAccessibility html.nx-a11y'yi anında açar/kapatır (aynı sekmede olayla).
      window.dispatchEvent(new Event('nexusAccessibilityChanged'));
    });
    aiSuggestions.addEventListener('change', function () {
      nexusSetItem('nexusAiSuggestions', aiSuggestions.checked ? 'true' : 'false');
    });
    aiHistory.addEventListener('change', function () {
      nexusSetItem('nexusAiHistory', aiHistory.checked ? 'true' : 'false');
    });
    // Kaydırma çubukları: işaretli = görünür. Varsayılan gizli (theme.js html.nx-hide-scrollbars).
    var scrollbars = document.getElementById('toggle-scrollbars');
    if (scrollbars) {
      scrollbars.checked = nexusGetItem('nexusHideScrollbars') === 'false';
      scrollbars.addEventListener('change', function () {
        nexusSetItem('nexusHideScrollbars', scrollbars.checked ? 'false' : 'true');
        window.dispatchEvent(new Event('nexusScrollbarChanged'));
      });
    }

    // Arka Plan Otomasyonu: yalnızca Android yerel uygulamada görünür; anahtar
    // NexusKeepAlivePlugin üzerinden ön plan servisini başlatır/durdurur.
    var keepalive = document.getElementById('toggle-keepalive');
    var keepaliveRow = document.getElementById('keepalive-row');
    var keepaliveRule = document.getElementById('keepalive-rule');
    var isAndroidNative = false;
    try { isAndroidNative = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'); } catch (e) {}
    if (!isAndroidNative || !keepalive) {
      if (keepaliveRow) keepaliveRow.style.display = 'none';
      if (keepaliveRule) keepaliveRule.style.display = 'none';
    } else {
      keepalive.checked = nexusGetItem('nexusKeepAlive') === 'true';
      keepalive.addEventListener('change', function () {
        nexusSetItem('nexusKeepAlive', keepalive.checked ? 'true' : 'false');
        window.dispatchEvent(new Event('nexusKeepAliveChanged'));
        if (keepalive.checked && window.nexusFeedback) window.nexusFeedback.play('toggle-on');
      });
    }
  })();

  // Tek "Tema" seçimi: Sistem / Açık / Koyu. Kayıt anahtarları eskisiyle aynı (nexusThemeSystem + nexusDarkMode).
  var THEME_LABELS = { system: 'Sistem', light: 'Açık tema', dark: 'Koyu tema' };
  function currentTheme() {
    if (nexusGetItem('nexusThemeSystem') === 'true') return 'system';
    return nexusGetItem('nexusDarkMode') === 'true' ? 'dark' : 'light';
  }
  function refreshThemeLabel() {
    var el = document.getElementById('theme-label');
    if (el) el.textContent = THEME_LABELS[currentTheme()];
  }
  function openThemePicker() {
    var current = currentTheme();
    window.nexusDialog({
      title: 'Tema',
      icon: 'settings',
      message: 'Uygulamanın açık ya da koyu görünmesini seç. Sistem: cihazının ayarını izler.',
      options: [
        { label: 'Sistem', value: 'system', selected: current === 'system' },
        { label: 'Açık tema', value: 'light', selected: current === 'light' },
        { label: 'Koyu tema', value: 'dark', selected: current === 'dark' }
      ],
      onSelect: function (value) {
        nexusSetItem('nexusThemeSystem', value === 'system' ? 'true' : 'false');
        if (value !== 'system') nexusSetItem('nexusDarkMode', value === 'dark' ? 'true' : 'false');
        window.dispatchEvent(new Event('themeChanged'));
        refreshThemeLabel();
      }
    });
  }
  var FONT_SCALE_LABELS = { small: 'Küçük', normal: 'Normal', large: 'Büyük' };
  function refreshFontScale() {
    var v = nexusGetItem('nexusFontScale') || 'normal';
    var el = document.getElementById('font-scale-label');
    if (el) el.textContent = FONT_SCALE_LABELS[v] || FONT_SCALE_LABELS.normal;
  }
  function openFontScalePicker() {
    var current = nexusGetItem('nexusFontScale') || 'normal';
    window.nexusDialog({
      title: 'Yazı boyutu',
      icon: 'settings',
      message: 'Uygulamadaki yazıların boyutunu seç. Erişilebilirlik Modu açıksa onun ölçeği geçerli kalır.',
      options: [
        { label: 'Küçük', value: 'small', selected: current === 'small' },
        { label: 'Normal', value: 'normal', selected: current === 'normal' },
        { label: 'Büyük', value: 'large', selected: current === 'large' }
      ],
      onSelect: function (value) {
        nexusSetItem('nexusFontScale', value);
        window.dispatchEvent(new Event('nexusFontScaleChanged'));
        refreshFontScale();
      }
    });
  }

  var CHIME_LABELS = { soft: 'Yumuşak', bell: 'Çan', drop: 'Damla' };
  function refreshChime() {
    var el = document.getElementById('chime-label');
    if (el) el.textContent = CHIME_LABELS[nexusGetItem('nexusChime') || 'soft'] || CHIME_LABELS.soft;
  }
  function openChimePicker() {
    var current = nexusGetItem('nexusChime') || 'soft';
    window.nexusDialog({
      title: 'Uygulama içi bildirim sesi',
      icon: 'bell',
      message: 'Uygulama açıkken çalan bildirim sesi. Telefonun bildirim sesi işletim sistemi ayarlarından değişir.',
      options: [
        { label: 'Yumuşak', value: 'soft', selected: current === 'soft' },
        { label: 'Çan', value: 'bell', selected: current === 'bell' },
        { label: 'Damla', value: 'drop', selected: current === 'drop' }
      ],
      onSelect: function (value) {
        nexusSetItem('nexusChime', value);
        refreshChime();
        if (window.nexusFeedback) window.nexusFeedback.play('notify');
      }
    });
  }

  var ACCENT_NAMES = { blue: 'Mavi', purple: 'Mor', green: 'Yeşil', orange: 'Turuncu', pink: 'Pembe', teal: 'Turkuaz' };
  function refreshAccent() {
    var host = document.getElementById('accent-swatches');
    if (!host || !window.NEXUS_ACCENTS) return;
    var cur = nexusGetItem('nexusAccent') || 'blue';
    host.innerHTML = '';
    Object.keys(window.NEXUS_ACCENTS).forEach(function (key) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nx-reset';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', key === cur ? 'true' : 'false');
      b.setAttribute('aria-label', ACCENT_NAMES[key]);
      b.style.cssText = 'width:44px;height:44px;border-radius:9999px;background:' + window.NEXUS_ACCENTS[key] + ';box-shadow:' +
        (key === cur ? '0 0 0 3px #fff,0 0 0 5px ' + window.NEXUS_ACCENTS[key] : 'none') + ';cursor:pointer';
      b.onclick = function () {
        nexusSetItem('nexusAccent', key);
        window.dispatchEvent(new Event('nexusAccentChanged'));
        refreshAccent();
      };
      host.appendChild(b);
    });
    // Serbest renk seçici
    var isCustom = /^#[0-9a-fA-F]{6}$/.test(cur);
    var wrap = document.createElement('label');
    wrap.setAttribute('aria-label', 'Özel renk seç');
    wrap.style.cssText = 'position:relative;width:44px;height:44px;border-radius:9999px;cursor:pointer;overflow:hidden;display:block;' +
      'background:' + (isCustom ? cur : 'conic-gradient(red,yellow,lime,aqua,blue,magenta,red)') + ';' +
      (isCustom ? 'box-shadow:0 0 0 3px #fff,0 0 0 5px ' + cur : '');
    var inp = document.createElement('input');
    inp.type = 'color';
    inp.value = isCustom ? cur : '#4C7DFF';
    inp.style.cssText = 'position:absolute;inset:-8px;width:60px;height:60px;opacity:0;cursor:pointer';
    inp.onchange = function () {
      nexusSetItem('nexusAccent', inp.value.toLowerCase());
      window.dispatchEvent(new Event('nexusAccentChanged'));
      refreshAccent();
    };
    wrap.appendChild(inp);
    host.appendChild(wrap);
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'nx-reset text-sm font-semibold';
    reset.style.cssText = 'color:var(--nx-accent,#4C7DFF);padding:0 6px';
    reset.textContent = 'Varsayılana dön (mavi)';
    reset.hidden = cur === 'blue';
    reset.onclick = function () {
      nexusSetItem('nexusAccent', 'blue');
      window.dispatchEvent(new Event('nexusAccentChanged'));
      refreshAccent();
    };
    host.appendChild(reset);
  }

  function refreshTempLabel() {
    document.getElementById('temp-unit-label').textContent =
      nexusGetItem('nexusTempUnit') === 'F' ? '°F' : '°C';
  }

  // Seçenek sor: mevcut seçili birim işaretli gelir, kullanıcı seçer.
  function toggleTempUnit() {
    var current = nexusGetItem('nexusTempUnit') === 'F' ? 'F' : 'C';
    window.nexusDialog({
      title: 'Sıcaklık birimi',
      icon: 'temperature',
      message: 'Sıcaklıkların hangi birimle gösterileceğini seç.',
      options: [
        { label: 'Santigrat (°C)', value: 'C', selected: current === 'C' },
        { label: 'Fahrenheit (°F)', value: 'F', selected: current === 'F' }
      ],
      onSelect: function (value) {
        nexusSetItem('nexusTempUnit', value);
        refreshTempLabel();
      }
    });
  }

  function openLanguagePicker() {
    // Dil seçeneği tüm kullanıcılara açık; çok dilde de düzgün görünsün diye aramalı tam ekran liste (language-picker.js).
    window.nexusOpenLanguagePicker();
  }

  function logout() {
    if(typeof nexusLogout === 'function') {
      nexusLogout();
    } else {
      window.location.href = 'index.html';
    }
  }

  refreshThemeLabel();
  refreshTempLabel();
  refreshFontScale();
  refreshAccent();
  refreshChime();

  // Masaüstü uygulaması: uygulama içi güncelleme kontrolü ve yükleme.
  // Yalnızca Electron köprüsü (window.nexusDesktop.updates) varsa görünür.
  (function () {
    var api = window.nexusDesktop && window.nexusDesktop.updates;
    if (!api) return;
    var T = window.nexusT || function (tr) { return tr; };
    document.getElementById('desktop-app-section').classList.remove('hidden');

    var statusEl = document.getElementById('update-status');
    var cardEl = document.getElementById('update-card');
    var progressWrap = document.getElementById('update-progress-wrap');
    var progressBar = document.getElementById('update-progress-bar');
    var checkBtn = document.getElementById('check-update-btn');
    var installBtn = document.getElementById('install-update-btn');
    var pctEl = document.getElementById('update-percent');

    window.nexusDesktop.info().then(function (info) {
      document.getElementById('app-version').textContent = info && info.version ? info.version : '—';
    });

    var ICON_BY_STATE = {
      checking: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/></svg>',
      downloading: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12m0 0-5-5m5 5 5-5"/><path d="M5 20h14"/></svg>',
      available: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-5-5m5 5 5-5"/><path d="M5 21h14"/></svg>',
      ready: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      latest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3h.01"/></svg>',
      unsupported: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>'
    };
    function render(state) {
      if (!state) return;
      var s = state.state;
      var iconEl = document.getElementById('update-icon');
      cardEl.dataset.state = s || '';
      iconEl.innerHTML = ICON_BY_STATE[s] || '';
      checkBtn.disabled = s === 'checking' || s === 'downloading';
      checkBtn.style.opacity = checkBtn.disabled ? '0.55' : '1';
      progressWrap.classList.toggle('hidden', s !== 'downloading');
      progressBar.style.width = (s === 'downloading' ? Math.max(3, state.progress || 0) : 0) + '%';
      pctEl.textContent = s === 'downloading' ? (state.progress || 0) + '%' : s === 'ready' ? '100%' : '';
      pctEl.classList.toggle('hidden', s !== 'downloading' && s !== 'ready');
      installBtn.classList.toggle('hidden', s !== 'ready' && s !== 'available');
      installBtn.disabled = false;
      installBtn.dataset.mode = s === 'available' ? 'download' : 'install';
      installBtn.textContent = s === 'available'
        ? T('NEXUS ' + (state.availableVersion || '') + ' — Şimdi indir', 'Download NEXUS ' + (state.availableVersion || '') + ' now')
        : T('Yeniden Başlat ve Yükle', 'Restart and install');
      // Başlık (kısa sonuç) + açıklama (ne yapılmalı); renkler data-state ile CSS'ten gelir, class değiştirilmez
      var detailEl = document.getElementById('update-detail');
      var ver = state.availableVersion || '';
      var title = '', detail = '';
      if (s === 'available') {
        title = T('Yeni sürüm bulundu: NEXUS ' + ver, 'New version found: NEXUS ' + ver);
        detail = T('İndirmek için aşağıdaki düğmeyi kullan.', 'Use the button below to download it.');
      } else if (s === 'downloading') {
        title = T('Yeni sürüm indiriliyor…', 'Downloading new version…');
        detail = T('İndirme bitince yeniden başlatıp kurabilirsin.', 'When the download finishes you can restart to install.');
      } else if (s === 'ready') {
        title = T('NEXUS ' + ver + ' hazır', 'NEXUS ' + ver + ' is ready');
        detail = T('Yeniden başlatınca kurulur.', 'It installs when you restart.');
      }
      // İşlem gerektirmeyen sonuçlar (kontrol, güncel, hata) düğmenin kendi yazısında görünür; kart yalnızca indirme/kurulum için açılır
      var BTN = { checking: ['Kontrol ediliyor…', 'Checking…'], latest: ['Uygulama güncel', 'App is up to date'],
        error: ['Kontrol edilemedi — tekrar dene', 'Check failed — try again'], unsupported: ['Bu ortamda sürüm kontrolü yok', 'Version check unavailable here'] }[s];
      checkBtn.dataset.state = BTN ? s : '';
      document.getElementById('check-update-label').textContent = BTN ? T(BTN[0], BTN[1]) : T('Güncellemeleri Kontrol Et', 'Check for Updates');
      document.getElementById('check-update-icon').innerHTML = ICON_BY_STATE[s === 'latest' || s === 'error' ? s : 'checking'];
      // Çalışamayan eylem soluk düğme olarak bırakılmaz: düğme gizlenir, durum düz metinle söylenir.
      if (s === 'unsupported') { checkBtn.classList.add('hidden'); title = T('Bu ortamda sürüm kontrolü yok', 'Version check unavailable here'); }
      if (s === 'latest' || s === 'error') setTimeout(function () { if (checkBtn.dataset.state === s) render({ state: 'idle' }); }, 4000);
      statusEl.textContent = title;
      detailEl.textContent = detail;
      detailEl.classList.toggle('hidden', !detail);
    }

    checkBtn.addEventListener('click', function () {
      render({ state: 'checking' });
      syncCard();
      api.check().then(function (st) { render(st); syncCard(); });
    });
    installBtn.addEventListener('click', function () {
      if (installBtn.dataset.mode === 'download') {
        installBtn.disabled = true;
        api.download();
        return;
      }
      installBtn.disabled = true;
      installBtn.textContent = T('Yeniden başlatılıyor…', 'Restarting…');
      api.install();
    });

    // Otomatik indirme tercihi
    var autoToggle = document.getElementById('auto-download-toggle');
    if (autoToggle && api.getPrefs) {
      api.getPrefs().then(function (p) { autoToggle.checked = !!(p && p.autoDownload); });
      autoToggle.addEventListener('change', function () {
        api.setPrefs({ autoDownload: autoToggle.checked });
      });
    }

    // Masaüstü başlangıç ve arka plan tercihleri
    var deskApi = window.nexusDesktop;
    var autostartToggle = document.getElementById('desktop-autostart-toggle');
    var bgToggle = document.getElementById('desktop-bg-toggle');
    if (deskApi && deskApi.getDesktopSettings) {
      deskApi.getDesktopSettings().then(function (ds) {
        if (autostartToggle) autostartToggle.checked = !!(ds && ds.openAtLogin);
        if (bgToggle) bgToggle.checked = ds && ds.backgroundRun !== false;
      });
      if (autostartToggle) {
        autostartToggle.addEventListener('change', function () {
          deskApi.setDesktopSettings({ openAtLogin: autostartToggle.checked });
        });
      }
      if (bgToggle) {
        bgToggle.addEventListener('change', function () {
          deskApi.setDesktopSettings({ backgroundRun: bgToggle.checked });
        });
      }
    }
    // Boş kart görünmesin: yalnızca durum mesajı, ilerleme ya da kurulum düğmesi varken göster
    // Durum paneli her durumda görünür: "güncel", "indiriliyor", "hata" gibi sonuçlar kullanıcıya açıkça gösterilir.
    function syncCard() {
      cardEl.classList.toggle('hidden', !statusEl.textContent);
    }
    api.onState(function (st) { render(st); syncCard(); });
  })();

  if (window.location.hash === '#ai-settings') {
    setTimeout(function () {
      var target = document.getElementById('ai-settings');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  /* --- onclick yerine olay dinleyiciler (CSP uyumu: script-src unsafe-inline yok) --- */
  (function () {
    function on(id, fnName) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        if (typeof window[fnName] === 'function') window[fnName]();
      });
    }
    on('theme-row', 'openThemePicker');
    on('temp-unit-row', 'toggleTempUnit');
    on('language-row', 'openLanguagePicker');
    on('font-scale-row', 'openFontScalePicker');
    on('chime-row', 'openChimePicker');
    on('backup-export', 'exportBackupFile');
    on('logout-btn', 'logout');
    var imp = document.getElementById('backup-import');
    if (imp) imp.addEventListener('click', function () { var f = document.getElementById('backup-file'); if (f) f.click(); });
    var back = document.getElementById('settings-back');
    if (back) back.addEventListener('click', function (e) {
      e.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = 'nexus-home.html';
    });
  })();
