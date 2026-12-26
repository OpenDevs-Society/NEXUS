// ── URL parametrelerini oku ──────────────────────────────────────────────
    const urlParams = new URLSearchParams(window.location.search);
    const scenarioId   = urlParams.get('id');
    const scenarioType = urlParams.get('type') ||
      (findItemById('nexusCustomAutomations', scenarioId) ? 'automation' :
       findItemById('nexusCustomClickRun',    scenarioId) ? 'clickrun'   : '');

    const storageKey = scenarioType === 'automation'
      ? 'nexusCustomAutomations'
      : 'nexusCustomClickRun';

    // Senaryo yoksa (silinmiş ya da bağlantısız açılış) kaydedilecek bir şey de yok: listeye dön.
    if (!scenarioId || !scenarioType) location.replace('nexus-smart.html');

    // ── Mevcut veriyi yükle ──────────────────────────────────────────────────
    let currentItem = scenarioId
      ? (findItemById('nexusCustomAutomations', scenarioId) ||
         findItemById('nexusCustomClickRun',    scenarioId))
      : null;

    // URL'den fallback parametreler
    if (!currentItem) {
      currentItem = {
        id: scenarioId || null,
        title: decodeURIComponent(urlParams.get('title') || 'Senaryo'),
        desc:  decodeURIComponent(urlParams.get('desc')  || 'Açıklama'),
        icon:  urlParams.get('icon') || 'zap',
        bgClass:    urlParams.get('bgClass')    || 'bg-blue-100',
        colorClass: urlParams.get('colorClass') || 'text-[#4C7DFF]',
        enabled:    true,
        showOnHome: true,
        showInRoom: false,
        trigger: { type: 'manual' },
        actions: []
      };
    }

    // ── UI'ı doldur ──────────────────────────────────────────────────────────
    document.getElementById('scenario-title-edit').textContent = currentItem.title;
    document.getElementById('scenario-desc-edit').textContent  = currentItem.desc;

    // İkon
    const iconWrap = document.getElementById('scenario-icon-wrap');
    iconWrap.className = `w-12 h-12 rounded-2xl ${currentItem.bgClass || 'bg-blue-100'} flex items-center justify-center shrink-0`;
    const iconEl = document.getElementById('scenario-icon-el');
    iconEl.className = `w-6 h-6 ${currentItem.colorClass || 'text-[#4C7DFF]'}`;
    iconEl.setAttribute('data-lucide', currentItem.icon || 'zap');

    // Toggle'lar
    document.getElementById('toggle-show-home').checked = Boolean(currentItem.showOnHome);
    document.getElementById('toggle-show-room').checked = Boolean(currentItem.showInRoom);
    document.getElementById('toggle-enabled').checked   = currentItem.enabled !== false;

    // Otomasyon etkin/pasif toggle'ı sadece automation tipinde göster
    if (scenarioType === 'automation') {
      document.getElementById('enabled-section').classList.remove('hidden');
    }

    // Tetikleyici bilgisi
    renderTrigger(currentItem.trigger);

    // Sil butonu
    if (scenarioId && scenarioType) {
      document.getElementById('delete-scenario-button').classList.remove('hidden');
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();

    // ── Tetikleyici render ───────────────────────────────────────────────────
    function renderTrigger(trigger) {
      if (!trigger) return;
      const iconMap = {
        time:      { icon: 'clock',     label: 'Zamanlama'   },
        device:    { icon: 'cpu',       label: 'Cihaz Durumu' },
        location:  { icon: 'map-pin',   label: 'Konum'       },
        condition: { icon: 'activity',  label: 'Koşul'       },
        sensor:    { icon: 'radio',     label: 'Sensör'      },
        manual:    { icon: 'hand',      label: 'Manuel'      }
      };
      const meta = iconMap[trigger.type] || iconMap['manual'];
      document.getElementById('trigger-icon').setAttribute('data-lucide', meta.icon);
      document.getElementById('trigger-label').textContent = meta.label;

      let valueText = 'Her zaman';
      if (trigger.type === 'time' && trigger.value) {
        valueText = trigger.value + (trigger.repeat ? ' · ' + repeatLabel(trigger.repeat) : '');
      } else if (trigger.type === 'manual') {
        valueText = 'Butona basıldığında çalışır';
      } else if (trigger.type === 'device' && trigger.value) {
        const ev = { on: 'açıldığında', off: 'kapandığında', any: 'durumu değişince' }[trigger.event || 'any'] || 'durumu değişince';
        valueText = (trigger.label || 'Cihaz') + ' ' + ev + ' çalışır';
      } else if (trigger.type === 'location' && trigger.value) {
        valueText = trigger.value;
      } else if (trigger.type === 'sensor') {
        valueText = (trigger.label || 'Sensör') + ' açıldığında / algıladığında çalışır';
      }
      document.getElementById('trigger-value-label').textContent = valueText;
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    function repeatLabel(r) {
      return { daily: 'Günlük', weekly: 'Haftalık', always: 'Her zaman', weekdays: 'Hafta içi', weekends: 'Hafta sonu' }[r] || r;
    }

    // ── Kaydet ──────────────────────────────────────────────────────────────
    function saveScenario() {
      if (!scenarioId || !scenarioType) return;

      const newTitle = nexusSrcText(document.getElementById('scenario-title-edit')) || currentItem.title;
      const newDesc  = nexusSrcText(document.getElementById('scenario-desc-edit'))  || currentItem.desc;
      const showOnHome = document.getElementById('toggle-show-home').checked;
      const showInRoom = document.getElementById('toggle-show-room').checked;
      const enabled    = document.getElementById('toggle-enabled').checked;

      const updates = { title: newTitle, desc: newDesc, showOnHome, showInRoom, enabled };
      const result = updateItemById(storageKey, scenarioId, updates);

      if (result) {
        showToast('Kaydedildi ✓');
        setTimeout(() => window.history.back(), 1000);
      } else {
        showToast('Kayıt başarısız');
      }
    }

    // ── Sil ─────────────────────────────────────────────────────────────────
    function deleteScenario() {
      if (!scenarioId || !scenarioType) return;
      const items = readAndNormalizeItems(storageKey, scenarioType).filter(i => i.id !== scenarioId);
      writeNormalizedItems(storageKey, items, scenarioType);

      if (scenarioType === 'clickrun') {
        try {
          const sel = JSON.parse(nexusGetItem('nexusSelectedTapToRunCards') || '[]') || [];
          nexusSetItem('nexusSelectedTapToRunCards', JSON.stringify(sel.filter(id => id !== scenarioId)));
        } catch (e) {}
        window.location.href = 'nexus-smart.html?tab=tab-clickrun';
      } else {
        window.location.href = 'nexus-smart.html?tab=tab-automation';
      }
    }

    // ── Toast ────────────────────────────────────────────────────────────────
    function showToast(msg) { window.nexusToast(msg, { type: /başarısız|hata/i.test(String(msg)) ? 'error' : 'success' }); }
    document.getElementById('scenario-back').addEventListener('click', function () {
      if (history.length > 1) history.back();
      else location.href = 'nexus-smart.html';
    });
    document.getElementById('scenario-save').addEventListener('click', saveScenario);
    document.getElementById('delete-scenario-button').addEventListener('click', deleteScenario);
