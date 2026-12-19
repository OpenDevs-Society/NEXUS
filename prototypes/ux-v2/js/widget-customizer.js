/**
 * NEXUS Widget Customizer
 * Customizable home screen widgets with drag-and-drop
 */
(function () {
  if (typeof window === 'undefined' || window.nexusWidgets) return;

  const STORAGE_KEY = 'nexusHomeWidgets';
  let widgets = [];
  let isCustomizing = false;

  const availableWidgets = [
    {
      id: 'weather',
      name: 'Hava Durumu',
      icon: '☀️',
      description: 'Anlık hava durumu bilgisi',
      size: 'medium', // small, medium, large
      enabled: true
    },
    {
      id: 'energy',
      name: 'Enerji Tüketimi',
      icon: '⚡',
      description: 'Günlük enerji kullanımı',
      size: 'medium',
      enabled: true
    },
    {
      id: 'dnd',
      name: 'Rahatsız Etme',
      icon: '🌙',
      description: 'Sessiz mod kontrolü',
      size: 'small',
      enabled: true
    },
    {
      id: 'ai-protect',
      name: 'AI Güvenlik',
      icon: '🛡️',
      description: 'Güvenlik durumu',
      size: 'medium',
      enabled: true
    },
    {
      id: 'quick-actions',
      name: 'Hızlı Eylemler',
      icon: '⚡',
      description: 'Sık kullanılan eylemler',
      size: 'large',
      enabled: false
    },
    {
      id: 'room-status',
      name: 'Oda Durumu',
      icon: '🏠',
      description: 'Odalarınızın durumu',
      size: 'medium',
      enabled: false
    },
    {
      id: 'automations',
      name: 'Aktif Otomasyonlar',
      icon: '🤖',
      description: 'Çalışan senaryolar',
      size: 'small',
      enabled: false
    },
    {
      id: 'camera-feed',
      name: 'Kamera Görüntüsü',
      icon: '📹',
      description: 'Güvenlik kamerası',
      size: 'large',
      enabled: false
    },
    {
      id: 'music',
      name: 'Müzik Kontrolü',
      icon: '🎵',
      description: 'Şu an çalan',
      size: 'medium',
      enabled: false
    },
    {
      id: 'notifications',
      name: 'Bildirimler',
      icon: '🔔',
      description: 'Son bildirimler',
      size: 'small',
      enabled: false
    }
  ];

  const style = document.createElement('style');
  style.textContent = `
    /* Widget customizer button */
    #widget-customizer-btn {
      position: fixed;
      bottom: 90px;
      right: 16px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 9000;
      transition: all 0.3s;
      border: none;
    }

    html.dark #widget-customizer-btn {
      background: #1e293b;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    #widget-customizer-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    }

    #widget-customizer-btn svg {
      width: 24px;
      height: 24px;
      color: var(--nx-accent, #4C7DFF);
    }

    #widget-customizer-btn.active {
      background: var(--nx-accent, #4C7DFF);
    }

    #widget-customizer-btn.active svg {
      color: white;
    }

    /* Widget customizer panel */
    #widget-customizer-panel {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: white;
      border-radius: 24px 24px 0 0;
      box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.15);
      z-index: 9999;
      max-height: 70vh;
      transform: translateY(100%);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
    }

    html.dark #widget-customizer-panel {
      background: #1e293b;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    #widget-customizer-panel.visible {
      transform: translateY(0);
    }

    .widget-panel-header {
      padding: 20px 24px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    html.dark .widget-panel-header {
      border-bottom-color: rgba(148, 163, 184, 0.2);
    }

    .widget-panel-title {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
    }

    html.dark .widget-panel-title {
      color: #f1f5f9;
    }

    .widget-panel-close {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: transparent;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #64748b;
      cursor: pointer;
      transition: all 0.2s;
    }

    .widget-panel-close:hover {
      background: #f1f5f9;
    }

    html.dark .widget-panel-close:hover {
      background: rgba(148, 163, 184, 0.1);
    }

    .widget-panel-content {
      padding: 16px 24px;
      overflow-y: auto;
      flex: 1;
    }

    .widget-list {
      display: grid;
      gap: 12px;
    }

    .widget-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s;
      user-select: none;
    }

    html.dark .widget-item {
      background: rgba(148, 163, 184, 0.05);
    }

    .widget-item:active {
      transform: scale(0.98);
    }

    .widget-item.enabled {
      background: rgba(76, 125, 255, 0.1);
      border: 2px solid var(--nx-accent, #4C7DFF);
    }

    .widget-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }

    html.dark .widget-icon {
      background: #1e293b;
    }

    .widget-info {
      flex: 1;
      min-width: 0;
    }

    .widget-name {
      font-weight: 600;
      font-size: 15px;
      color: #0f172a;
      margin-bottom: 4px;
    }

    html.dark .widget-name {
      color: #f1f5f9;
    }

    .widget-description {
      font-size: 13px;
      color: #64748b;
    }

    html.dark .widget-description {
      color: #94a3b8;
    }

    .widget-toggle {
      width: 48px;
      height: 28px;
      border-radius: 14px;
      background: #cbd5e1;
      position: relative;
      transition: all 0.2s;
      flex-shrink: 0;
    }

    .widget-item.enabled .widget-toggle {
      background: var(--nx-accent, #4C7DFF);
    }

    .widget-toggle::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: white;
      transition: transform 0.2s;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .widget-item.enabled .widget-toggle::after {
      transform: translateX(20px);
    }

    .widget-size-badge {
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      background: #e2e8f0;
      color: #64748b;
    }

    html.dark .widget-size-badge {
      background: rgba(148, 163, 184, 0.1);
      color: #94a3b8;
    }

    .widget-panel-footer {
      padding: 16px 24px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      gap: 12px;
    }

    html.dark .widget-panel-footer {
      border-top-color: rgba(148, 163, 184, 0.2);
    }

    .widget-footer-btn {
      flex: 1;
      padding: 12px;
      border: none;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }

    .widget-footer-btn.primary {
      background: var(--nx-accent, #4C7DFF);
      color: white;
    }

    .widget-footer-btn.secondary {
      background: #f1f5f9;
      color: #475569;
    }

    html.dark .widget-footer-btn.secondary {
      background: rgba(148, 163, 184, 0.1);
      color: #cbd5e1;
    }

    .widget-footer-btn:active {
      transform: scale(0.98);
    }

    /* Customizing mode */
    body.customizing-widgets .widget-card {
      animation: wiggle 0.5s ease-in-out infinite;
    }

    @keyframes wiggle {
      0%, 100% { transform: rotate(-1deg); }
      50% { transform: rotate(1deg); }
    }

    @media (max-width: 640px) {
      #widget-customizer-panel {
        max-height: 80vh;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      body.customizing-widgets .widget-card {
        animation: none;
      }
    }
  `;

  function createButton() {
    const btn = document.createElement('button');
    btn.id = 'widget-customizer-btn';
    btn.setAttribute('aria-label', 'Widget Özelleştir');
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect width="7" height="7" x="3" y="3" rx="1"/>
        <rect width="7" height="7" x="14" y="3" rx="1"/>
        <rect width="7" height="7" x="14" y="14" rx="1"/>
        <rect width="7" height="7" x="3" y="14" rx="1"/>
      </svg>
    `;

    btn.addEventListener('click', toggleCustomizer);
    return btn;
  }

  function createPanel() {
    const panel = document.createElement('div');
    panel.id = 'widget-customizer-panel';
    panel.innerHTML = `
      <div class="widget-panel-header">
        <h2 class="widget-panel-title">Widget'ları Özelleştir</h2>
        <button class="widget-panel-close" aria-label="Kapat">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="widget-panel-content">
        <div class="widget-list" id="widget-list"></div>
      </div>
      <div class="widget-panel-footer">
        <button class="widget-footer-btn secondary" data-action="reset">Sıfırla</button>
        <button class="widget-footer-btn primary" data-action="apply">Uygula</button>
      </div>
    `;

    panel.querySelector('.widget-panel-close').addEventListener('click', closeCustomizer);
    panel.querySelector('[data-action="reset"]').addEventListener('click', resetWidgets);
    panel.querySelector('[data-action="apply"]').addEventListener('click', applyWidgets);

    return panel;
  }

  function loadWidgets() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        widgets = JSON.parse(saved);
      } else {
        widgets = availableWidgets.map(w => ({ ...w }));
      }
    } catch (e) {
      widgets = availableWidgets.map(w => ({ ...w }));
    }
  }

  function saveWidgets() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets));
    } catch (e) {
      console.warn('Widget kayıt edilemedi:', e);
    }
  }

  function renderWidgetList() {
    const list = document.getElementById('widget-list');
    if (!list) return;

    list.innerHTML = widgets.map(widget => `
      <div class="widget-item ${widget.enabled ? 'enabled' : ''}" data-widget-id="${widget.id}">
        <div class="widget-icon">${widget.icon}</div>
        <div class="widget-info">
          <div class="widget-name">${widget.name}</div>
          <div class="widget-description">${widget.description}</div>
        </div>
        <span class="widget-size-badge">${getSizeLabel(widget.size)}</span>
        <div class="widget-toggle"></div>
      </div>
    `).join('');

    // Add click handlers
    list.querySelectorAll('.widget-item').forEach(item => {
      item.addEventListener('click', () => {
        const widgetId = item.dataset.widgetId;
        toggleWidget(widgetId);
      });
    });
  }

  function getSizeLabel(size) {
    const labels = {
      small: 'Küçük',
      medium: 'Orta',
      large: 'Büyük'
    };
    return labels[size] || 'Orta';
  }

  function toggleWidget(widgetId) {
    const widget = widgets.find(w => w.id === widgetId);
    if (!widget) return;

    widget.enabled = !widget.enabled;
    renderWidgetList();
  }

  function toggleCustomizer() {
    if (isCustomizing) {
      closeCustomizer();
    } else {
      openCustomizer();
    }
  }

  function openCustomizer() {
    isCustomizing = true;
    const panel = document.getElementById('widget-customizer-panel');
    const btn = document.getElementById('widget-customizer-btn');

    if (panel) {
      panel.classList.add('visible');
      btn.classList.add('active');
      renderWidgetList();
    }

    document.body.classList.add('customizing-widgets');
  }

  function closeCustomizer() {
    isCustomizing = false;
    const panel = document.getElementById('widget-customizer-panel');
    const btn = document.getElementById('widget-customizer-btn');

    if (panel) {
      panel.classList.remove('visible');
      btn.classList.remove('active');
    }

    document.body.classList.remove('customizing-widgets');
  }

  function resetWidgets() {
    if (!confirm('Tüm widget ayarlarını sıfırlamak istediğinizden emin misiniz?')) {
      return;
    }

    widgets = availableWidgets.map(w => ({ ...w }));
    saveWidgets();
    renderWidgetList();

    if (window.nexusToast) {
      window.nexusToast.success('Widget ayarları sıfırlandı', 'Sıfırlama');
    }
  }

  function applyWidgets() {
    saveWidgets();
    closeCustomizer();

    if (window.nexusToast) {
      window.nexusToast.success('Widget ayarları kaydedildi', 'Kaydedildi', 2000);
    }

    // Apply changes to current page
    updatePageWidgets();
  }

  function updatePageWidgets() {
    widgets.forEach(widget => {
      const element = document.getElementById(`card-${widget.id}`) ||
                     document.querySelector(`[data-widget="${widget.id}"]`);

      if (element) {
        element.style.display = widget.enabled ? '' : 'none';
      }
    });
  }

  // Initialize
  function init() {
    document.head.appendChild(style);

    const btn = createButton();
    const panel = createPanel();

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    loadWidgets();
    updatePageWidgets();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusWidgets = {
    getAll: () => [...widgets],
    getEnabled: () => widgets.filter(w => w.enabled),
    toggle: toggleWidget,
    openCustomizer,
    closeCustomizer,
    reset: resetWidgets,
    save: saveWidgets
  };
})();
