const STORAGE_PREFIX = 'nexusInstantNotif:';
    function syncQuietMode() {
      const enabled = nexusGetItem(STORAGE_PREFIX + 'quietEnabled') === 'true';
      document.getElementById('quiet-toggle').checked = enabled;
      document.getElementById('quiet-time-controls').classList.toggle('opacity-50', !enabled);
      document.getElementById('quiet-start').value = nexusGetItem(STORAGE_PREFIX + 'quietStart') || '23:00';
      document.getElementById('quiet-end').value = nexusGetItem(STORAGE_PREFIX + 'quietEnd') || '07:30';
    }
    function syncMaster() {
      const raw = nexusGetItem(STORAGE_PREFIX + 'master');
      const enabled = raw === null ? true : raw === 'true';
      document.getElementById('master-toggle').checked = enabled;
      document.querySelectorAll('.notification-row input[type="checkbox"]').forEach((input) => {
        input.disabled = !enabled;
        input.removeAttribute('aria-busy');
        input.closest('.notification-row').classList.toggle('opacity-50', !enabled);
      });
      document.querySelectorAll('.channel-row').forEach((row) => {
        row.classList.toggle('opacity-50', !enabled);
        row.classList.toggle('nx-pe-none', !enabled);
        row.querySelectorAll('input, button').forEach((el) => {
          el.disabled = !enabled;
          el.removeAttribute('aria-busy');
        });
      });
      const offBanner = document.getElementById('master-off-banner');
      if (offBanner) offBanner.classList.toggle('hidden', enabled);
      const soundNote = document.querySelector('[data-purpose="sound-note"]');
      if (soundNote) {
        const _t = window.nexusT || ((a) => a);
        soundNote.textContent = enabled
          ? _t('Kritik uyarılar her zaman sesli gelir.', 'Critical alerts always play sound.')
          : _t('Bildirimler kapalıyken kritik uyarılar dahil hiçbir ses çalınmaz.', 'While notifications are off, no sound plays including for critical alerts.');
      }
    }
    /* Bir bildirim anahtarı AÇILIRKEN gerçek sistem izni denetlenir: izin yoksa istenir; verilmezse
       anahtar kapalı kalır (açık görünüp bildirim gelmemesi dürüst olmazdı). */
    function guardPermission(input, key) {
      if (!input.checked || !window.nexusNotify) return;
      const revert = (note) => {
        input.checked = false;
        nexusSetItem(STORAGE_PREFIX + key, 'false');
        if (key === 'master') syncMaster();
        showStatusNote(note);
        refreshStatus();
      };
      const denied = T('Sistem bildirim izni kapalı; anahtar açılamadı. Cihaz/tarayıcı ayarlarından bildirim iznini aç, sonra tekrar dene.',
        'System notification permission is off, so the switch could not be turned on. Allow notifications in device/browser settings, then try again.');
      nexusNotify.permission().then((p) => {
        if (p === 'granted' || p === 'unsupported') return null;
        if (p === 'prompt') return nexusNotify.requestSystemPermission().then((r) => { if (r.permission !== 'granted') revert(denied); });
        revert(denied);
        return null;
      });
    }
    document.getElementById('master-toggle').addEventListener('change', function () { nexusSetItem(STORAGE_PREFIX + 'master', this.checked.toString()); syncMaster(); if (window.nexusNotify) { refreshStatus(); guardPermission(this, 'master'); } });
    document.querySelectorAll('[data-key]').forEach((input) => {
      const key = input.getAttribute('data-key');
      input.checked = nexusGetItem(STORAGE_PREFIX + key) !== 'false';
      input.addEventListener('change', function () {
        nexusSetItem(STORAGE_PREFIX + key, this.checked.toString());
        if (/^(notif-|critical-override)/.test(key)) guardPermission(this, key);
      });
    });
    /* Sayfa açılışında anahtarlar gerçek durum gelene kadar kilitli (aria-busy) kalır;
       sistem izni reddedilmişse ana anahtar kapalı gösterilir, okuma hatası sessizce
       kapalı/açık gibi gösterilmez ve kullanıcıya dürüstçe bildirilir. */
    const masterToggleEl = document.getElementById('master-toggle');
    function unlockMasterToggle() {
      if (!masterToggleEl) return;
      masterToggleEl.disabled = false;
      masterToggleEl.removeAttribute('aria-busy');
    }
    if (window.nexusNotify) {
      masterToggleEl.disabled = true;
      masterToggleEl.setAttribute('aria-busy', 'true');
      nexusNotify.permission().then((p) => {
        if (p === 'denied' && nexusGetItem(STORAGE_PREFIX + 'master') !== 'false') {
          nexusSetItem(STORAGE_PREFIX + 'master', 'false');
          syncMaster();
          showStatusNote(T('Sistem bildirim izni kapalı olduğu için bildirimler kapalı gösteriliyor. İzni açınca anahtarı yeniden açabilirsin.',
            'Notifications are shown as off because system notification permission is off. Turn permission on, then switch this back on.'));
        }
      }).catch(() => {
        showStatusNote(T('Sistem bildirim izni okunamadı. Ayarlar bu cihazda kayıtlı haliyle gösteriliyor.',
          'Could not read system notification permission. Showing saved settings from this device.'));
      }).finally(() => {
        unlockMasterToggle();
        refreshStatus();
      });
    } else {
      unlockMasterToggle();
    }
    document.getElementById('quiet-toggle').addEventListener('change', function () { nexusSetItem(STORAGE_PREFIX + 'quietEnabled', this.checked.toString()); syncQuietMode(); });
    document.getElementById('quiet-start').addEventListener('change', function () { nexusSetItem(STORAGE_PREFIX + 'quietStart', this.value); });
    document.getElementById('quiet-end').addEventListener('change', function () { nexusSetItem(STORAGE_PREFIX + 'quietEnd', this.value); });
    syncQuietMode();
    syncMaster();
    lucide.createIcons();

    /* ---------- Dışa dönük kanallar (notify.js) ----------
       Ayarlar burada tutulur, dağıtımı notify.js yapar. Telegram anahtarı gibi
       sırlar BULUTA GİTMEZ (cloud-sync.js STATE_EXCLUDE) ve durum satırına yazılmaz. */
    const notify = window.nexusNotify || null;
    const statusLine = document.getElementById('notify-status');

    /* Yüzeyi kalmadı: tüm kanallar (ntfy / webhook / Telegram / e-posta / sistem)
       artık sayfada anahtar ve alanlarıyla görünüyor. Liste boş; motorun tanıdığı
       ama arayüzü olmayan bir kanal ileride eklenirse susturulamayan dışa gönderim
       riskine karşı buradaki kapatma mekanizması hazır dursun. */
    const HIDDEN_CHANNELS = [];

    function disableHiddenChannels() {
      const cfg = notify.channels();
      const patch = {};
      HIDDEN_CHANNELS.forEach((k) => { if (cfg[k] && cfg[k].enabled) patch[k] = { enabled: false }; });
      if (Object.keys(patch).length) notify.save(patch);
    }

    /* Kanal anahtarları İngilizce ("system", "telegram"). Bunlar ham yazılınca Türkçe
       arayüzde "Açık kanal: system" gibi yarım çeviri çıkıyordu; satır JS'te
       kurulduğu için i18n gözlemcisine de yakalanmıyor — ad burada çevrilmeli. */
    const CHANNEL_NAMES = {
      system: ['Sistem Bildirimleri', 'System notifications'],
      telegram: ['Telegram', 'Telegram'],
      email: ['E-posta', 'Email'],
      push: ['Cihazlar Arası Bildirim', 'Cross-device Notifications'],
      ntfy: ['ntfy', 'ntfy'],
      webhook: ['Webhook', 'Webhook'],
    };
    // Durum satırı JS'te kurulduğu için i18n gözlemcisine yakalanmaz; metni
    // üretirken dil seç (command-palette.js'teki T kalıbı).
    const T = (tr, en) => (window.nexusT || ((a) => a))(tr, en);

    function channelName(key) {
      const names = CHANNEL_NAMES[key] || [key, key];
      return T(names[0], names[1]);
    }

    function channelSummary() {
      if (!notify) return T('Bildirim ayarları bu cihazda hazır değil.', 'Notification settings are not available on this device.');
      const cfg = notify.channels();
      const on = Object.keys(cfg).filter((k) => cfg[k].enabled);
      const s = notify.stats();
      if (!masterOn()) {
        if (statusNote) return T('Bildirimler kapalı.', 'Notifications are off.') + ' ' + statusNote;
        return T('Bildirimler kapalı. Yangın, su baskını ve güvenlik uyarıları dahil hiçbir uyarı gönderilmez. Açmak için en üstteki "Bildirimlere İzin Ver" anahtarını kullan.',
          'Notifications are off. No alerts are sent, including fire, flood, and security warnings. Use "Allow Notifications" at the top to turn them on.');
      }
      const bits = [];
      bits.push(on.length
        ? T('Etkin kanallar · ', 'Active channels · ') + on.map(channelName).join(', ')
        : T('Bildirimler açık · Uyarılar yalnızca uygulama içinde gösterilir.', 'Notifications on · Alerts appear inside the app only.'));
      if (notify.dndActive()) bits.push(T('Rahatsız Etmeyin modu etkin.', 'Do Not Disturb is active.'));
      else if (notify.quietHoursActive()) bits.push(T('Sessiz saatler etkin.', 'Quiet hours are active.'));
      if (s.failed && s.lastError) bits.push(T('Son gönderim hatası: ', 'Last delivery error: ') + s.lastError);
      if (statusNote) bits.push(statusNote);
      return bits.join(' · ');
    }

    // İzin düğmesinin uzun açıklaması: durum satırında görünür, kendiliğinden söner.
    let statusNote = '';
    let statusNoteTimer = 0;
    function showStatusNote(text) {
      statusNote = text;
      clearTimeout(statusNoteTimer);
      statusNoteTimer = setTimeout(() => { statusNote = ''; refreshStatus(); }, 14000);
    }

    function masterOn() {
      return nexusGetItem(STORAGE_PREFIX + 'master') !== 'false';
    }

    function refreshStatus() {
      statusLine.textContent = channelSummary();
    }

    /* Düğmelerin etiketi JS içinde değişiyor ("Gönderiliyor…" → "İletildi"); bu yüzden
       ikon da aynı yerden üretilmeli — düz textContent ataması ikonu siler ve buton bir
       anda çırılçıplak kalırdı. desktop.js'teki kalıp: <i> bas, sonra createIcons(). */
    function setBtn(btn, icon, label, tone) {
      if (!btn) return;
      btn.innerHTML =
        '<span class="nx-btn-ico ' + (tone || "opacity-90") + (icon === "loader-circle" ? " nx-spin" : "") + '"><i data-lucide="' + icon + '"></i></span>' +
        '<span class="nx-btn-label"></span>';
      btn.querySelector(".nx-btn-label").textContent = label;
      if (window.lucide) lucide.createIcons();
    }

    if (!notify) {
      document.querySelectorAll('.channel-row').forEach((row) => {
        row.classList.add('opacity-50');
        row.querySelectorAll('input').forEach((el) => { el.disabled = true; });
      });
    } else {
      disableHiddenChannels();
      const cfg = notify.channels();
      document.querySelectorAll('[data-channel]').forEach((input) => {
        const name = input.getAttribute('data-channel');
        input.checked = !!(cfg[name] && cfg[name].enabled);
        input.addEventListener('change', async function () {
          const self = this;
          /* Sistem bildirimi açılırken izin ayrı bir düğmeyle değil, anahtarın kendisiyle istenir.
             İstek kullanıcı jesti İÇİNDE başlatılmalı (önce promise, sonra işlem); reddedilirse
             anahtar kapalı kalır ve nedeni dürüstçe yazılır. */
          if (name === 'system' && self.checked) {
            const res = await notify.requestSystemPermission();
            if (res.permission !== 'granted') {
              self.checked = false;
              showStatusNote(res.permission === 'denied'
                ? T('Sistem bildirimi için izin verilmedi. Tarayıcı bir daha sormaz; adres çubuğundaki kilit simgesinden (ya da işletim sisteminin bildirim ayarlarından) izni aç.',
                  'Permission for system notifications was not granted. The browser will not ask again; allow it from the lock icon in the address bar (or your OS notification settings).')
                : T('Bu ortam sistem bildirimi gösteremiyor; uyarılar uygulama içinde birikmeye devam eder.',
                  'This environment cannot show system notifications; alerts keep accumulating inside the app.'));
            }
          }
          const patch = {}; patch[name] = { enabled: self.checked };
          notify.save(patch);
          const box = document.querySelector('[data-fields="' + name + '"]');
          if (box) box.classList.toggle('opacity-50', !self.checked);
          refreshStatus();
        });
        const fields = document.querySelector('[data-fields="' + name + '"]');
        if (fields) fields.classList.toggle('opacity-50', !input.checked);
      });
      // E-posta kanalının hedefi: oturumun kendi adresi. Oturum yoksa kanal açık
      // bile olsa gönderim hata verir; kullanıcıyı satırda önceden bilgilendir.
      (function paintEmailTarget() {
        const el = document.querySelector('[data-purpose="email-target"]');
        if (!el || !window.nexusCloud || typeof nexusCloud.session !== 'function') return;
        try {
          Promise.resolve(nexusCloud.session()).then((cur) => {
            if (cur && cur.email) el.textContent = T('Gönderilecek adres', 'Recipient') + ': ' + cur.email;
          }).catch(() => {});
        } catch (e) { /* oturum yok: varsayılan metin kalsın */ }
      })();
      document.querySelectorAll('[data-field]').forEach((input) => {
        const [channel, key] = input.getAttribute('data-field').split('.');
        input.value = (cfg[channel] && cfg[channel][key]) || '';
        input.addEventListener('change', function () {
          const patch = {}; patch[channel] = {}; patch[channel][key] = input.value.trim();
          notify.save(patch);
          refreshStatus();
        });
      });
      const genTopicBtn = document.getElementById('ntfy-generate-topic');
      const ntfyTopicInput = document.getElementById('ntfy-topic');
      if (genTopicBtn && ntfyTopicInput) {
        genTopicBtn.addEventListener('click', function () {
          let rnd = '';
          if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
            const bytes = new Uint8Array(12);
            window.crypto.getRandomValues(bytes);
            rnd = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
          } else {
            rnd = Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
          }
          const topic = 'nexus-' + rnd;
          ntfyTopicInput.value = topic;
          notify.save({ ntfy: { topic: topic } });
          showStatusNote(T('Rastgele ntfy konusu oluşturuldu. Bu adı yalnızca kendi cihazlarında kullan.',
            'Random ntfy topic generated. Use this name only on your own devices.'));
          refreshStatus();
        });
      }
    }
    refreshStatus();
