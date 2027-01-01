lucide.createIcons();

    /* ---------- Profil fotoğrafı: gerçek dosya seçimi & sıkıştırma ---------- */
    function handleAvatarClick() {
      var avatar = nexusGetItem('nexusAvatar');
      if (avatar) {
        openSheet('avatar');
      } else {
        document.getElementById('avatar-input').click();
      }
    }

    function changeAvatar(input) {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.addEventListener('load', function (e) {
        var raw = e.target.result;
        var img = new Image();
        img.addEventListener('load', function () {
          try {
            var canvas = document.createElement('canvas');
            var maxDim = 256;
            var scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            var dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            applyAvatar(dataUrl);
          } catch (err) {
            applyAvatar(raw);
          }
        });
        img.addEventListener('error', function () { applyAvatar(raw); }, { once: true });
        img.src = raw;
      });
      reader.readAsDataURL(file);
      input.value = '';
    }

    function applyAvatar(val) {
      var img = document.getElementById('avatar-img');
      img.src = val;
      img.classList.remove('hidden');
      var ph = document.getElementById('avatar-placeholder');
      if (ph) ph.classList.add('hidden');
      try {
        nexusSetItem('nexusAvatar', val);
        if (window.nexusCloud && typeof window.nexusCloud.notifyLocalChange === 'function') {
          window.nexusCloud.notifyLocalChange('nexusAvatar');
        }
        window.dispatchEvent(new Event('nexusAvatarChanged'));
      } catch (err) {}
    }

    function updateAvatarSheet() {
      var googleAvatar = nexusGetItem('nexusGoogleAvatar') || '';
      var currentAvatar = nexusGetItem('nexusAvatar') || '';
      var revertBtn = document.getElementById('avatar-revert-google');
      if (revertBtn) {
        if (googleAvatar && currentAvatar !== googleAvatar) {
          revertBtn.classList.remove('hidden');
        } else {
          revertBtn.classList.add('hidden');
        }
      }
    }

    function revertGoogleAvatar() {
      var googleAvatar = nexusGetItem('nexusGoogleAvatar') || '';
      if (googleAvatar) {
        applyAvatar(googleAvatar);
      }
      closeSheets();
    }

    function removeAvatar() {
      var img = document.getElementById('avatar-img');
      img.src = '';
      img.classList.add('hidden');
      var ph = document.getElementById('avatar-placeholder');
      if (ph) ph.classList.remove('hidden');
      try {
        nexusSetItem('nexusAvatar', '');
        if (window.nexusCloud && typeof window.nexusCloud.notifyLocalChange === 'function') {
          window.nexusCloud.notifyLocalChange('nexusAvatar');
        }
        window.dispatchEvent(new Event('nexusAvatarChanged'));
      } catch (e) {}
      closeSheets();
    }

    /* ---------- Kullanıcı adı düzenleme ---------- */
    var nameInput = document.getElementById('name-input');
    nameInput.addEventListener('input', updateNameCount);
    nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') saveName(); });
    function updateNameCount() {
      document.getElementById('name-count').textContent = nameInput.value.length;
    }
    function saveName() {
      var v = nameInput.value.trim();
      if (!v) { nameInput.focus(); return; }
      nexusSetItem('nexusUserName', v);
      document.getElementById('username-value').textContent = v;
      closeSheets();
    }

    /* ---------- Saat dilimi: tüm ülkeler, gerçek IANA dilimleri ---------- */
    /* Her ülkenin başkentinin IANA saat dilimi (ISO 3166 kodu -> dilim) */
    var COUNTRY_TZ = {
      AF:'Asia/Kabul', AL:'Europe/Tirane', DZ:'Africa/Algiers', AD:'Europe/Andorra', AO:'Africa/Luanda', AG:'America/Antigua', AR:'America/Argentina/Buenos_Aires', AM:'Asia/Yerevan',
      AU:'Australia/Sydney', AT:'Europe/Vienna', AZ:'Asia/Baku', BS:'America/Nassau', BH:'Asia/Bahrain', BD:'Asia/Dhaka', BB:'America/Barbados', BY:'Europe/Minsk',
      BE:'Europe/Brussels', BZ:'America/Belize', BJ:'Africa/Porto-Novo', BT:'Asia/Thimphu', BO:'America/La_Paz', BA:'Europe/Sarajevo', BW:'Africa/Gaborone', BR:'America/Sao_Paulo',
      BN:'Asia/Brunei', BG:'Europe/Sofia', BF:'Africa/Ouagadougou', BI:'Africa/Bujumbura', KH:'Asia/Phnom_Penh', CM:'Africa/Douala', CA:'America/Toronto', CV:'Atlantic/Cape_Verde',
      CF:'Africa/Bangui', TD:'Africa/Ndjamena', CL:'America/Santiago', CN:'Asia/Shanghai', CO:'America/Bogota', KM:'Indian/Comoro', CG:'Africa/Brazzaville', CD:'Africa/Kinshasa',
      CR:'America/Costa_Rica', CI:'Africa/Abidjan', HR:'Europe/Zagreb', CU:'America/Havana', CY:'Asia/Nicosia', CZ:'Europe/Prague', DK:'Europe/Copenhagen', DJ:'Africa/Djibouti',
      DM:'America/Dominica', DO:'America/Santo_Domingo', EC:'America/Guayaquil', EG:'Africa/Cairo', SV:'America/El_Salvador', GQ:'Africa/Malabo', ER:'Africa/Asmara', EE:'Europe/Tallinn',
      SZ:'Africa/Mbabane', ET:'Africa/Addis_Ababa', FJ:'Pacific/Fiji', FI:'Europe/Helsinki', FR:'Europe/Paris', GA:'Africa/Libreville', GM:'Africa/Banjul', GE:'Asia/Tbilisi',
      DE:'Europe/Berlin', GH:'Africa/Accra', GR:'Europe/Athens', GD:'America/Grenada', GT:'America/Guatemala', GN:'Africa/Conakry', GW:'Africa/Bissau', GY:'America/Guyana',
      HT:'America/Port-au-Prince', HN:'America/Tegucigalpa', HU:'Europe/Budapest', IS:'Atlantic/Reykjavik', IN:'Asia/Kolkata', ID:'Asia/Jakarta', IR:'Asia/Tehran', IQ:'Asia/Baghdad',
      IE:'Europe/Dublin', IL:'Asia/Jerusalem', IT:'Europe/Rome', JM:'America/Jamaica', JP:'Asia/Tokyo', JO:'Asia/Amman', KZ:'Asia/Almaty', KE:'Africa/Nairobi',
      KI:'Pacific/Tarawa', KP:'Asia/Pyongyang', KR:'Asia/Seoul', KW:'Asia/Kuwait', KG:'Asia/Bishkek', LA:'Asia/Vientiane', LV:'Europe/Riga', LB:'Asia/Beirut',
      LS:'Africa/Maseru', LR:'Africa/Monrovia', LY:'Africa/Tripoli', LI:'Europe/Vaduz', LT:'Europe/Vilnius', LU:'Europe/Luxembourg', MG:'Indian/Antananarivo', MW:'Africa/Blantyre',
      MY:'Asia/Kuala_Lumpur', MV:'Indian/Maldives', ML:'Africa/Bamako', MT:'Europe/Malta', MH:'Pacific/Majuro', MR:'Africa/Nouakchott', MU:'Indian/Mauritius', MX:'America/Mexico_City',
      FM:'Pacific/Pohnpei', MD:'Europe/Chisinau', MC:'Europe/Monaco', MN:'Asia/Ulaanbaatar', ME:'Europe/Podgorica', MA:'Africa/Casablanca', MZ:'Africa/Maputo', MM:'Asia/Yangon',
      NA:'Africa/Windhoek', NR:'Pacific/Nauru', NP:'Asia/Kathmandu', NL:'Europe/Amsterdam', NZ:'Pacific/Auckland', NI:'America/Managua', NE:'Africa/Niamey', NG:'Africa/Lagos',
      MK:'Europe/Skopje', NO:'Europe/Oslo', OM:'Asia/Muscat', PK:'Asia/Karachi', PW:'Pacific/Palau', PS:'Asia/Hebron', PA:'America/Panama', PG:'Pacific/Port_Moresby',
      PY:'America/Asuncion', PE:'America/Lima', PH:'Asia/Manila', PL:'Europe/Warsaw', PT:'Europe/Lisbon', QA:'Asia/Qatar', RO:'Europe/Bucharest', RU:'Europe/Moscow',
      RW:'Africa/Kigali', KN:'America/St_Kitts', LC:'America/St_Lucia', VC:'America/St_Vincent', WS:'Pacific/Apia', SM:'Europe/San_Marino', ST:'Africa/Sao_Tome', SA:'Asia/Riyadh',
      SN:'Africa/Dakar', RS:'Europe/Belgrade', SC:'Indian/Mahe', SL:'Africa/Freetown', SG:'Asia/Singapore', SK:'Europe/Bratislava', SI:'Europe/Ljubljana', SB:'Pacific/Guadalcanal',
      SO:'Africa/Mogadishu', ZA:'Africa/Johannesburg', SS:'Africa/Juba', ES:'Europe/Madrid', LK:'Asia/Colombo', SD:'Africa/Khartoum', SR:'America/Paramaribo', SE:'Europe/Stockholm',
      CH:'Europe/Zurich', SY:'Asia/Damascus', TW:'Asia/Taipei', TJ:'Asia/Dushanbe', TZ:'Africa/Dar_es_Salaam', TH:'Asia/Bangkok', TL:'Asia/Dili', TG:'Africa/Lome',
      TO:'Pacific/Tongatapu', TT:'America/Port_of_Spain', TN:'Africa/Tunis', TR:'Europe/Istanbul', TM:'Asia/Ashgabat', TV:'Pacific/Funafuti', UG:'Africa/Kampala', UA:'Europe/Kyiv',
      AE:'Asia/Dubai', GB:'Europe/London', US:'America/New_York', UY:'America/Montevideo', UZ:'Asia/Tashkent', VU:'Pacific/Efate', VA:'Europe/Vatican', VE:'America/Caracas',
      VN:'Asia/Ho_Chi_Minh', XK:'Europe/Belgrade', YE:'Asia/Aden', ZM:'Africa/Lusaka', ZW:'Africa/Harare'
    };
    /* Ülke adları tarayıcının gerçek Türkçe verisinden gelir */
    var countryName = (function () {
      try { var dn = new Intl.DisplayNames([window.nexusLang || 'tr'], { type: 'region' }); return function (c) { return dn.of(c) || c; }; }
      catch (e) { return function (c) { return c; }; }
    })();
    var _tzT = window.nexusT || function (tr) { return tr; };
    var US_ZONES = [
      { code: 'US', tz: 'America/New_York', label: _tzT('New York (Doğu)', 'New York (Eastern)') },
      { code: 'US', tz: 'America/Chicago', label: _tzT('Chicago (Merkez)', 'Chicago (Central)') },
      { code: 'US', tz: 'America/Denver', label: _tzT('Denver (Dağ)', 'Denver (Mountain)') },
      { code: 'US', tz: 'America/Phoenix', label: _tzT('Phoenix (Arizona)', 'Phoenix (Arizona)') },
      { code: 'US', tz: 'America/Los_Angeles', label: _tzT('Los Angeles (Pasifik)', 'Los Angeles (Pacific)') },
      { code: 'US', tz: 'America/Anchorage', label: _tzT('Anchorage (Alaska)', 'Anchorage (Alaska)') },
      { code: 'US', tz: 'Pacific/Honolulu', label: _tzT('Honolulu (Hawaii)', 'Honolulu (Hawaii)') }
    ];
    var COUNTRIES = [];
    Object.keys(COUNTRY_TZ).forEach(function (code) {
      if (code === 'US') {
        US_ZONES.forEach(function (z) { COUNTRIES.push({ code: 'US', tz: z.tz, name: countryName('US'), cityOverride: z.label }); });
      } else {
        COUNTRIES.push({ code: code, tz: COUNTRY_TZ[code], name: countryName(code) });
      }
    });
    COUNTRIES.sort(function (a, b) {
      var cmp = a.name.localeCompare(b.name, window.nexusLang || 'tr');
      return cmp !== 0 ? cmp : (a.cityOverride || '').localeCompare(b.cityOverride || '', window.nexusLang || 'tr');
    });

    function deviceTimezone() {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul'; }
      catch (e) { return 'Europe/Istanbul'; }
    }
    function cityLabel(tz) {
      var CITY_TR = { Istanbul: 'İstanbul', London: 'Londra', Vienna: 'Viyana', Rome: 'Roma', Athens: 'Atina', Cairo: 'Kahire', Moscow: 'Moskova', Brussels: 'Brüksel', Zurich: 'Zürih', Warsaw: 'Varşova', Lisbon: 'Lizbon', Copenhagen: 'Kopenhag', Stockholm: 'Stokholm', Kyiv: 'Kiev', Jerusalem: 'Kudüs', Riyadh: 'Riyad', Baghdad: 'Bağdat', Tehran: 'Tahran', Damascus: 'Şam', Tripoli: 'Trablus', Tunis: 'Tunus', Algiers: 'Cezayir', Beirut: 'Beyrut', Nicosia: 'Lefkoşa', Tokyo: 'Tokyo', Seoul: 'Seul' };
      var city = tz.split('/').pop();
      return CITY_TR[city] || city.replace(/_/g, ' ');
    }
    /* Gerçek GMT farkı (yaz saati dahil, canlı hesaplanır) */
    function gmtOffset(tz) {
      try {
        var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date());
        var p = parts.filter(function (x) { return x.type === 'timeZoneName'; })[0];
        return p ? p.value : '';
      } catch (e) { return ''; }
    }
    /* Seçili ülke: kayıt yoksa cihazı diliminden eşleşen ülke bulunur */
    function selectedCountry() {
      var code = nexusGetItem('nexusTimezoneCountry');
      if (code && COUNTRY_TZ[code]) return code;
      var saved = nexusGetItem('nexusTimezone');
      var tz = (saved && saved !== 'auto') ? saved : deviceTimezone();
      var hit = COUNTRIES.filter(function (c) { return c.tz === tz; })[0];
      return hit ? hit.code : 'TR';
    }
    function selectedTz() {
      var saved = nexusGetItem('nexusTimezone');
      return (saved && saved !== 'auto') ? saved : deviceTimezone();
    }
    function renderTimezone() {
      var code = selectedCountry();
      var tz = selectedTz();
      if (!tz || tz === 'auto') tz = COUNTRY_TZ[code];
      var now = '';
      try {
        now = new Intl.DateTimeFormat((window.nexusLocale || 'tr-TR'), { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date());
      } catch (e) { /* bilinmeyen dilimde yalnızca ad gösterilir */ }
      var cObj = COUNTRIES.filter(function (c) { return c.tz === tz; })[0];
      var extra = (cObj && cObj.cityOverride) ? ' · ' + cObj.cityOverride.split(' ')[0] : '';
      document.getElementById('timezone-value').textContent = countryName(code) + extra + (now ? ' · ' + now : '');
      renderTzList(document.getElementById('tz-search').value);
    }
    /* Türkçe ve aksan normalizasyonu: "turkiye" -> "Türkiye", "istanbul" -> "İstanbul" eşleşir */
    function foldTzSearch(value) {
      return String(value || '')
        .replace(/İ/g, 'i')
        .replace(/I/g, 'i')
        .replace(/ı/g, 'i')
        .toLocaleLowerCase('tr')
        .replace(/ğ/g, 'g')
        .replace(/ş/g, 's')
        .replace(/ç/g, 'c')
        .replace(/ö/g, 'o')
        .replace(/ü/g, 'u')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    }
    var tzSheetReadyAt = 0;
    var tzUndoTimer = 0;
    function showTzUndo(prevCode, prevTz, nextLabel) {
      var existing = document.getElementById('tz-undo-bar');
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      clearTimeout(tzUndoTimer);
      var bar = document.createElement('div');
      bar.id = 'tz-undo-bar';
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      bar.className = 'fixed left-4 right-4 bottom-6 z-[90] mx-auto max-w-md flex items-center justify-between gap-3 rounded-2xl bg-slate-900 text-white px-4 py-3 shadow-xl text-sm';
      var txt = document.createElement('span');
      txt.className = 'min-w-0 truncate';
      txt.textContent = 'Saat dilimi değişti: ' + nextLabel;
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'shrink-0 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25';
      undoBtn.textContent = 'Geri al';
      undoBtn.addEventListener('click', function () {
        nexusSetItem('nexusTimezoneCountry', prevCode);
        nexusSetItem('nexusTimezone', prevTz);
        renderTimezone();
        clearTimeout(tzUndoTimer);
        if (bar.parentNode) bar.parentNode.removeChild(bar);
      });
      bar.appendChild(txt);
      bar.appendChild(undoBtn);
      document.body.appendChild(bar);
      tzUndoTimer = setTimeout(function () {
        if (bar.parentNode) bar.parentNode.removeChild(bar);
      }, 6000);
    }
    function renderTzList(filter) {
      var list = document.getElementById('tz-list');
      var q = foldTzSearch(filter);
      var sel = selectedCountry();
      var selTz = selectedTz();
      list.innerHTML = '';
      var shown = 0;
      COUNTRIES.forEach(function (c) {
        var cityTxt = c.cityOverride || cityLabel(c.tz);
        var hay = foldTzSearch(c.name + ' ' + cityTxt + ' ' + c.tz);
        if (q && hay.indexOf(q) === -1) return;
        shown++;
        var isSel = c.tz === selTz || (c.code === sel && !COUNTRIES.some(function (x) { return x.tz === selTz; }));
        var btn = document.createElement('button');
        btn.className = 'w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 active:bg-slate-50 transition-colors text-left';
        btn.innerHTML =
          '<span class="min-w-0"><span class="block text-[16px] font-medium truncate">' + c.name + '</span>' +
          '<span class="block text-xs text-slate-400 mt-0.5">' + cityTxt + ' · ' + gmtOffset(c.tz) + '</span></span>' +
          (isSel
            ? '<svg class="w-5 h-5 text-[#4C7DFF] flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
            : '');
        btn.addEventListener('click', function () {
          if (Date.now() < tzSheetReadyAt) return;
          pickCountry(c.code, c.tz);
        });
        list.appendChild(btn);
      });
      document.getElementById('tz-empty').classList.toggle('hidden', shown > 0);
      list.classList.toggle('hidden', shown === 0);
    }
    function pickCountry(code, tz) {
      var prevCode = selectedCountry();
      var prevTz = selectedTz();
      var nextTz = tz || COUNTRY_TZ[code];
      nexusSetItem('nexusTimezoneCountry', code);
      nexusSetItem('nexusTimezone', nextTz);
      renderTimezone();
      closeSheets();
      if (prevCode !== code || prevTz !== nextTz) {
        showTzUndo(prevCode, prevTz, countryName(code) + ' · ' + cityLabel(nextTz));
      }
    }

    /* ---------- Bottom sheets ---------- */
    function openSheet(name) {
      document.getElementById('sheet-backdrop').classList.remove('hidden');
      document.getElementById('sheet-' + name).classList.add('open');
      if (name === 'name') setTimeout(function () { nameInput.focus(); }, 260);
      if (name === 'tz') tzSheetReadyAt = Date.now() + 360;
      if (name === 'avatar') {
        updateAvatarSheet();
        if (window.lucide) lucide.createIcons();
      }
    }
    function closeSheets() {
      document.getElementById('sheet-backdrop').classList.add('hidden');
      document.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('open'); });
    }

    /* Ülke verileri hazır olduktan sonra kayıtlı verileri yükle (profil sayfasıyla senkron) — gerçek veri yoksa dürüst varsayılanlar */
    (function () {
      var name = nexusGetItem('nexusUserName');
      var acct = '';
      try { acct = localStorage.getItem('nexusCurrentUser') || ''; } catch (e) {}
      // Ad girilmemiş ama oturum açıksa "Misafir" yerine e-posta adı gösterilir.
      document.getElementById('username-value').textContent = name || (acct.indexOf('@') > 0 ? acct.split('@')[0] : 'Misafir');
      nameInput.value = name || '';
      updateNameCount();
      var avatar = nexusGetItem('nexusAvatar');
      if (avatar) {
        var img = document.getElementById('avatar-img');
        img.src = avatar;
        img.classList.remove('hidden');
        var ph = document.getElementById('avatar-placeholder');
        if (ph) ph.classList.add('hidden');
      }
      renderTimezone();
    })();

    document.getElementById('userinfo-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back(); else location.href = 'nexus-home.html';
    });
    document.getElementById('userinfo-avatar-open').addEventListener('click', handleAvatarClick);
    document.getElementById('userinfo-name-open').addEventListener('click', function () { openSheet('name'); });
    document.getElementById('userinfo-timezone-open').addEventListener('click', function () { openSheet('tz'); });
    document.getElementById('avatar-input').addEventListener('change', function (event) { changeAvatar(event.currentTarget); });
    document.getElementById('tz-search').addEventListener('input', function (event) { renderTzList(event.currentTarget.value); });
    document.getElementById('sheet-backdrop').addEventListener('click', closeSheets);
    ['name-sheet-close', 'name-sheet-cancel', 'timezone-sheet-back', 'avatar-sheet-close', 'avatar-sheet-cancel'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', closeSheets);
    });
    document.getElementById('name-sheet-save').addEventListener('click', saveName);
    document.getElementById('avatar-sheet-choose').addEventListener('click', function () {
      closeSheets();
      setTimeout(function () { document.getElementById('avatar-input').click(); }, 150);
    });
    document.getElementById('avatar-revert-google').addEventListener('click', revertGoogleAvatar);
    document.getElementById('avatar-remove').addEventListener('click', removeAvatar);
