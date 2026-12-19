/**
 * NEXUS Bulk Actions
 * Multi-select and bulk operations for devices
 */
(function () {
  if (typeof window === 'undefined' || window.nexusBulkActions) return;

  let isMultiSelectMode = false;
  let selectedDevices = new Set();
  let toolbar = null;

  const style = document.createElement('style');
  style.textContent = `
    /* Bulk actions toolbar */
    #bulk-actions-toolbar {
      position: fixed;
      bottom: 72px;
      left: 50%;
      transform: translateX(-50%) translateY(120px);
      background: white;
      border-radius: 16px;
      padding: 16px 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      gap: 16px;
      z-index: 9995;
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      max-width: 90%;
    }

    html.dark #bulk-actions-toolbar {
      background: #1e293b;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    #bulk-actions-toolbar.visible {
      transform: translateX(-50%) translateY(0);
    }

    .bulk-toolbar-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .bulk-toolbar-count {
      font-weight: 700;
      font-size: 18px;
      color: var(--nx-accent, #4C7DFF);
    }

    .bulk-toolbar-label {
      font-size: 14px;
      color: #64748b;
    }

    html.dark .bulk-toolbar-label {
      color: #94a3b8;
    }

    .bulk-toolbar-actions {
      display: flex;
      gap: 8px;
      margin-left: auto;
    }

    .bulk-action-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 16px;
      border: none;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .bulk-action-btn svg {
      width: 16px;
      height: 16px;
    }

    .bulk-action-btn:active {
      transform: scale(0.95);
    }

    .bulk-action-btn.primary {
      background: var(--nx-accent, #4C7DFF);
      color: white;
    }

    .bulk-action-btn.primary:hover {
      background: #3b65cc;
    }

    .bulk-action-btn.secondary {
      background: #f1f5f9;
      color: #475569;
    }

    html.dark .bulk-action-btn.secondary {
      background: rgba(148, 163, 184, 0.1);
      color: #cbd5e1;
    }

    .bulk-action-btn.secondary:hover {
      background: #e2e8f0;
    }

    html.dark .bulk-action-btn.secondary:hover {
      background: rgba(148, 163, 184, 0.2);
    }

    .bulk-action-btn.danger {
      background: #fef2f2;
      color: #dc2626;
    }

    html.dark .bulk-action-btn.danger {
      background: rgba(239, 68, 68, 0.1);
      color: #f87171;
    }

    .bulk-action-btn.danger:hover {
      background: #fee2e2;
    }

    .bulk-action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (max-width: 640px) {
      #bulk-actions-toolbar {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
        bottom: 80px;
      }

      .bulk-toolbar-actions {
        margin-left: 0;
        flex-direction: column;
      }

      .bulk-action-btn {
        justify-content: center;
      }
    }

    /* Selection mode indicator */
    body.multi-select-mode {
      --selection-active: 1;
    }

    @media (prefers-reduced-motion: reduce) {
      #bulk-actions-toolbar {
        transition: none;
      }
    }
  `;

  function createToolbar() {
    toolbar = document.createElement('div');
    toolbar.id = 'bulk-actions-toolbar';
    toolbar.innerHTML = `
      <div class="bulk-toolbar-info">
        <span class="bulk-toolbar-count">0</span>
        <span class="bulk-toolbar-label">cihaz seçildi</span>
      </div>
      <div class="bulk-toolbar-actions">
        <button class="bulk-action-btn primary" data-action="control">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
          </svg>
          <span>Kontrol Et</span>
        </button>
        <button class="bulk-action-btn secondary" data-action="favorite">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
          </svg>
          <span>Favorilere Ekle</span>
        </button>
        <button class="bulk-action-btn secondary" data-action="room">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          </svg>
          <span>Oda Değiştir</span>
        </button>
        <button class="bulk-action-btn danger" data-action="delete">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          <span>Sil</span>
        </button>
        <button class="bulk-action-btn secondary" data-action="cancel">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
          <span>İptal</span>
        </button>
      </div>
    `;

    return toolbar;
  }

  function updateToolbar() {
    if (!toolbar) return;

    const count = selectedDevices.size;
    const countEl = toolbar.querySelector('.bulk-toolbar-count');
    const labelEl = toolbar.querySelector('.bulk-toolbar-label');

    countEl.textContent = count;
    labelEl.textContent = count === 1 ? 'cihaz seçildi' : 'cihaz seçildi';

    // Show/hide toolbar
    if (count > 0) {
      toolbar.classList.add('visible');
    } else {
      toolbar.classList.remove('visible');
      exitMultiSelectMode();
    }

    // Update button states
    const buttons = toolbar.querySelectorAll('.bulk-action-btn:not([data-action="cancel"])');
    buttons.forEach(btn => {
      btn.disabled = count === 0;
    });
  }

  function enterMultiSelectMode() {
    isMultiSelectMode = true;
    document.body.classList.add('multi-select-mode');

    if (window.nexusToast) {
      window.nexusToast.info('Cihazları seçmek için dokunun', 'Çoklu Seçim Modu');
    }

    // Add checkboxes to all device cards
    addCheckboxes();
  }

  function exitMultiSelectMode() {
    isMultiSelectMode = false;
    selectedDevices.clear();
    document.body.classList.remove('multi-select-mode');
    removeCheckboxes();
    updateToolbar();
  }

  function toggleDevice(deviceId) {
    if (selectedDevices.has(deviceId)) {
      selectedDevices.delete(deviceId);
    } else {
      selectedDevices.add(deviceId);
    }

    updateToolbar();
    updateCheckbox(deviceId);
  }

  function selectAll() {
    const devices = getDevices();
    devices.forEach(device => {
      if (device.id) {
        selectedDevices.add(device.id);
      }
    });

    updateToolbar();
    updateAllCheckboxes();

    if (window.nexusToast) {
      window.nexusToast.success(`${devices.length} cihaz seçildi`, 'Tümünü Seç');
    }
  }

  function deselectAll() {
    selectedDevices.clear();
    updateToolbar();
    updateAllCheckboxes();
  }

  function getDevices() {
    try {
      const devices = JSON.parse(localStorage.getItem('nexusPairedDevices') || '[]');
      return Array.isArray(devices) ? devices : [];
    } catch (e) {
      return [];
    }
  }

  function getSelectedDevices() {
    const allDevices = getDevices();
    return allDevices.filter(d => selectedDevices.has(d.id));
  }

  function addCheckboxes() {
    document.querySelectorAll('.device-card, [data-purpose="device-card"]').forEach(card => {
      if (card.querySelector('.device-select-checkbox')) return;

      const deviceId = card.dataset.deviceId || card.getAttribute('data-device-id');
      if (!deviceId) return;

      const checkbox = document.createElement('div');
      checkbox.className = 'device-select-checkbox';
      checkbox.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      `;

      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDevice(deviceId);
      });

      card.style.position = 'relative';
      card.insertBefore(checkbox, card.firstChild);
    });
  }

  function removeCheckboxes() {
    document.querySelectorAll('.device-select-checkbox').forEach(cb => cb.remove());
  }

  function updateCheckbox(deviceId) {
    const card = document.querySelector(`[data-device-id="${deviceId}"]`);
    if (!card) return;

    const checkbox = card.querySelector('.device-select-checkbox');
    if (!checkbox) return;

    const isSelected = selectedDevices.has(deviceId);
    checkbox.classList.toggle('checked', isSelected);
    card.classList.toggle('selected', isSelected);
    card.dataset.selected = isSelected;
  }

  function updateAllCheckboxes() {
    document.querySelectorAll('.device-card, [data-purpose="device-card"]').forEach(card => {
      const deviceId = card.dataset.deviceId || card.getAttribute('data-device-id');
      if (deviceId) {
        updateCheckbox(deviceId);
      }
    });
  }

  // Bulk actions
  async function bulkControl() {
    const devices = getSelectedDevices();
    if (devices.length === 0) return;

    // Show control options
    const hasOn = devices.some(d => d.state?.switch === true);
    const hasOff = devices.some(d => d.state?.switch === false);

    const actions = [];
    if (hasOff) actions.push({ label: 'Tümünü Aç', value: 'on' });
    if (hasOn) actions.push({ label: 'Tümünü Kapat', value: 'off' });

    // Simple prompt for now (could be a custom modal)
    const action = confirm('Seçili cihazları açmak için OK, kapatmak için Cancel basın');
    const targetState = action ? true : false;

    let success = 0;
    let failed = 0;

    for (const device of devices) {
      try {
        if (window.nexusLan && device.host) {
          await window.nexusLan.write(device, 'switch', targetState);
          success++;
        }
      } catch (error) {
        failed++;
      }
    }

    if (window.nexusToast) {
      if (failed === 0) {
        window.nexusToast.success(
          `${success} cihaz ${targetState ? 'açıldı' : 'kapatıldı'}`,
          'Toplu Kontrol'
        );
      } else {
        window.nexusToast.warning(
          `${success} başarılı, ${failed} başarısız`,
          'Toplu Kontrol'
        );
      }
    }

    exitMultiSelectMode();
  }

  async function bulkAddToFavorites() {
    const devices = getSelectedDevices();
    if (devices.length === 0) return;

    if (window.nexusFavorites) {
      devices.forEach(device => {
        window.nexusFavorites.add(device.id, device.name);
      });

      if (window.nexusToast) {
        window.nexusToast.success(
          `${devices.length} cihaz favorilere eklendi`,
          'Toplu Favori'
        );
      }
    }

    exitMultiSelectMode();
  }

  async function bulkChangeRoom() {
    const devices = getSelectedDevices();
    if (devices.length === 0) return;

    // Get available rooms
    const rooms = JSON.parse(localStorage.getItem('nexusRooms') || '[]');

    if (rooms.length === 0) {
      if (window.nexusToast) {
        window.nexusToast.warning('Önce oda oluşturmalısınız', 'Oda Yok');
      }
      return;
    }

    // Simple prompt (could be custom modal)
    const roomName = prompt('Oda adı:\n' + rooms.map(r => r.name).join(', '));
    if (!roomName) return;

    const allDevices = getDevices();
    devices.forEach(device => {
      const index = allDevices.findIndex(d => d.id === device.id);
      if (index !== -1) {
        allDevices[index].room = roomName;
      }
    });

    localStorage.setItem('nexusPairedDevices', JSON.stringify(allDevices));

    if (window.nexusToast) {
      window.nexusToast.success(
        `${devices.length} cihaz "${roomName}" odasına taşındı`,
        'Toplu Taşıma'
      );
    }

    exitMultiSelectMode();
  }

  async function bulkDelete() {
    const devices = getSelectedDevices();
    if (devices.length === 0) return;

    const confirmed = confirm(
      `${devices.length} cihazı silmek istediğinizden emin misiniz?\nBu işlem geri alınamaz!`
    );

    if (!confirmed) return;

    const allDevices = getDevices();
    const remaining = allDevices.filter(d => !selectedDevices.has(d.id));

    localStorage.setItem('nexusPairedDevices', JSON.stringify(remaining));

    if (window.nexusToast) {
      window.nexusToast.success(
        `${devices.length} cihaz silindi`,
        'Toplu Silme'
      );
    }

    exitMultiSelectMode();

    // Refresh page
    setTimeout(() => location.reload(), 1000);
  }

  // Event handlers
  function handleToolbarClick(e) {
    const btn = e.target.closest('.bulk-action-btn');
    if (!btn) return;

    const action = btn.dataset.action;

    switch (action) {
      case 'control':
        bulkControl();
        break;
      case 'favorite':
        bulkAddToFavorites();
        break;
      case 'room':
        bulkChangeRoom();
        break;
      case 'delete':
        bulkDelete();
        break;
      case 'cancel':
        exitMultiSelectMode();
        break;
    }
  }

  // Long press to enter multi-select mode
  let longPressTimer = null;
  let longPressTarget = null;

  function handleLongPressStart(e) {
    const card = e.target.closest('.device-card, [data-purpose="device-card"]');
    if (!card || isMultiSelectMode) return;

    longPressTarget = card;
    longPressTimer = setTimeout(() => {
      const deviceId = card.dataset.deviceId || card.getAttribute('data-device-id');
      if (deviceId) {
        enterMultiSelectMode();
        toggleDevice(deviceId);
      }
    }, 500);
  }

  function handleLongPressEnd() {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    longPressTarget = null;
  }

  // Click handler in multi-select mode
  function handleCardClick(e) {
    if (!isMultiSelectMode) return;

    const card = e.target.closest('.device-card, [data-purpose="device-card"]');
    if (!card) return;

    // Don't toggle if clicking on interactive elements
    if (e.target.closest('button, a, input, select, [role="button"]')) return;
    if (e.target.closest('.device-select-checkbox')) return;

    const deviceId = card.dataset.deviceId || card.getAttribute('data-device-id');
    if (deviceId) {
      e.preventDefault();
      e.stopPropagation();
      toggleDevice(deviceId);
    }
  }

  // Initialize
  function init() {
    document.head.appendChild(style);
    toolbar = createToolbar();
    document.body.appendChild(toolbar);

    toolbar.addEventListener('click', handleToolbarClick);

    // Long press listeners
    document.addEventListener('touchstart', handleLongPressStart, { passive: true });
    document.addEventListener('touchend', handleLongPressEnd);
    document.addEventListener('touchcancel', handleLongPressEnd);
    document.addEventListener('mousedown', handleLongPressStart);
    document.addEventListener('mouseup', handleLongPressEnd);

    // Click listener for multi-select mode
    document.addEventListener('click', handleCardClick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusBulkActions = {
    enterMultiSelectMode,
    exitMultiSelectMode,
    isActive: () => isMultiSelectMode,
    getSelected: () => Array.from(selectedDevices),
    getSelectedDevices,
    selectAll,
    deselectAll,
    toggleDevice
  };
})();
