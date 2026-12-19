/**
 * NEXUS Command Palette / Search System
 * Global search with keyboard shortcut (Ctrl+K / Cmd+K)
 * Searches devices, rooms, automations, pages
 */
(function () {
  if (typeof window === 'undefined' || window.nexusSearchPalette) return;

  let isOpen = false;
  let searchResults = [];
  let selectedIndex = 0;
  let searchInput = null;
  let resultsContainer = null;

  const overlay = document.createElement('div');
  overlay.id = 'nexus-search-overlay';
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    z-index: 9998;
    display: none;
    animation: fadeIn 0.2s ease;
  `;

  const palette = document.createElement('div');
  palette.id = 'nexus-search-palette';
  palette.style.cssText = `
    position: fixed;
    top: 20%;
    left: 50%;
    transform: translateX(-50%);
    width: 90%;
    max-width: 600px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    z-index: 9999;
    display: none;
    animation: slideDown 0.2s ease;
    overflow: hidden;
  `;

  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateX(-50%) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    }

    #nexus-search-palette {
      max-height: 70vh;
      display: flex;
      flex-direction: column;
    }

    html.dark #nexus-search-palette {
      background: #1e293b;
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    .search-palette__header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
    }

    html.dark .search-palette__header {
      border-bottom-color: rgba(148, 163, 184, 0.2);
    }

    .search-palette__icon {
      width: 20px;
      height: 20px;
      color: #94a3b8;
      flex-shrink: 0;
    }

    .search-palette__input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 16px;
      color: #0f172a;
      background: transparent;
      font-family: inherit;
    }

    html.dark .search-palette__input {
      color: #f1f5f9;
    }

    .search-palette__input::placeholder {
      color: #94a3b8;
    }

    .search-palette__shortcut {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      background: #f1f5f9;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      flex-shrink: 0;
    }

    html.dark .search-palette__shortcut {
      background: rgba(148, 163, 184, 0.1);
      color: #94a3b8;
    }

    .search-palette__filter-btn {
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
      flex-shrink: 0;
    }

    .search-palette__filter-btn:hover {
      background: #f1f5f9;
      color: var(--nx-accent, #4C7DFF);
    }

    html.dark .search-palette__filter-btn:hover {
      background: rgba(148, 163, 184, 0.1);
    }

    .search-palette__filter-btn.active {
      background: var(--nx-accent, #4C7DFF);
      color: white;
    }

    .search-palette__filters {
      padding: 16px 20px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    html.dark .search-palette__filters {
      border-bottom-color: rgba(148, 163, 184, 0.2);
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .filter-label {
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    html.dark .filter-label {
      color: #94a3b8;
    }

    .filter-options {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .filter-option {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: #f8fafc;
      border-radius: 8px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
      user-select: none;
    }

    html.dark .filter-option {
      background: rgba(148, 163, 184, 0.05);
    }

    .filter-option:hover {
      background: #f1f5f9;
    }

    html.dark .filter-option:hover {
      background: rgba(148, 163, 184, 0.1);
    }

    .filter-option input {
      cursor: pointer;
    }

    .filter-option input:checked + span {
      color: var(--nx-accent, #4C7DFF);
      font-weight: 600;
    }

    .search-palette__results {
      overflow-y: auto;
      max-height: calc(70vh - 70px);
    }

    .search-palette__group {
      padding: 8px 0;
    }

    .search-palette__group-title {
      padding: 8px 20px;
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    html.dark .search-palette__group-title {
      color: #94a3b8;
    }

    .search-palette__item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 20px;
      cursor: pointer;
      transition: background 0.15s;
      text-decoration: none;
      color: inherit;
    }

    .search-palette__item:hover,
    .search-palette__item--selected {
      background: #f8fafc;
    }

    html.dark .search-palette__item:hover,
    html.dark .search-palette__item--selected {
      background: rgba(148, 163, 184, 0.1);
    }

    .search-palette__item-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
    }

    html.dark .search-palette__item-icon {
      background: rgba(148, 163, 184, 0.1);
    }

    .search-palette__item-icon svg {
      width: 20px;
      height: 20px;
      color: #64748b;
    }

    .search-palette__item-icon img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      padding: 6px;
    }

    .search-palette__item-content {
      flex: 1;
      min-width: 0;
    }

    .search-palette__item-title {
      font-weight: 600;
      font-size: 14px;
      color: #0f172a;
      margin-bottom: 2px;
    }

    html.dark .search-palette__item-title {
      color: #f1f5f9;
    }

    .search-palette__item-subtitle {
      font-size: 13px;
      color: #64748b;
    }

    html.dark .search-palette__item-subtitle {
      color: #94a3b8;
    }

    .search-palette__item-badge {
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      background: #f1f5f9;
      color: #64748b;
      flex-shrink: 0;
    }

    html.dark .search-palette__item-badge {
      background: rgba(148, 163, 184, 0.1);
      color: #94a3b8;
    }

    .search-palette__empty {
      padding: 48px 20px;
      text-align: center;
      color: #64748b;
    }

    html.dark .search-palette__empty {
      color: #94a3b8;
    }

    .search-palette__empty-icon {
      width: 48px;
      height: 48px;
      margin: 0 auto 16px;
      opacity: 0.3;
    }

    .search-palette__empty-title {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 4px;
      color: #475569;
    }

    html.dark .search-palette__empty-title {
      color: #cbd5e1;
    }

    @media (max-width: 640px) {
      #nexus-search-palette {
        top: 10%;
        width: 95%;
        max-height: 80vh;
      }

      .search-palette__results {
        max-height: calc(80vh - 70px);
      }
    }
  `;

  palette.innerHTML = `
    <div class="search-palette__header">
      <svg class="search-palette__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
      </svg>
      <input
        type="text"
        class="search-palette__input"
        placeholder="Cihaz, oda, otomasyon veya sayfa ara..."
        autocomplete="off"
        spellcheck="false"
      />
      <button class="search-palette__filter-btn" id="filter-toggle" title="Filtreler">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
        </svg>
      </button>
      <div class="search-palette__shortcut">
        <span>ESC</span>
      </div>
    </div>
    <div class="search-palette__filters" id="search-filters" style="display: none;">
      <div class="filter-group">
        <label class="filter-label">Tip:</label>
        <div class="filter-options">
          <label class="filter-option">
            <input type="checkbox" name="filter-type" value="devices" checked>
            <span>Cihazlar</span>
          </label>
          <label class="filter-option">
            <input type="checkbox" name="filter-type" value="rooms" checked>
            <span>Odalar</span>
          </label>
          <label class="filter-option">
            <input type="checkbox" name="filter-type" value="automations" checked>
            <span>Otomasyonlar</span>
          </label>
          <label class="filter-option">
            <input type="checkbox" name="filter-type" value="pages" checked>
            <span>Sayfalar</span>
          </label>
        </div>
      </div>
      <div class="filter-group">
        <label class="filter-label">Durum:</label>
        <div class="filter-options">
          <label class="filter-option">
            <input type="radio" name="filter-status" value="all" checked>
            <span>Tümü</span>
          </label>
          <label class="filter-option">
            <input type="radio" name="filter-status" value="online">
            <span>Çevrimiçi</span>
          </label>
          <label class="filter-option">
            <input type="radio" name="filter-status" value="offline">
            <span>Çevrimdışı</span>
          </label>
        </div>
      </div>
    </div>
    <div class="search-palette__results" id="search-results"></div>
  `;

  function getIcon(type) {
    const icons = {
      device: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
      room: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
      automation: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="3"/></svg>',
      page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    };
    return icons[type] || icons.page;
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDevices() {
    try {
      const devices = JSON.parse(localStorage.getItem('nexusPairedDevices') || '[]');
      return Array.isArray(devices) ? devices : [];
    } catch (e) {
      return [];
    }
  }

  function getRooms() {
    try {
      const rooms = JSON.parse(localStorage.getItem('nexusRooms') || '[]');
      return Array.isArray(rooms) ? rooms : [];
    } catch (e) {
      return [];
    }
  }

  function getAutomations() {
    try {
      const automations = JSON.parse(localStorage.getItem('nexusAutomations') || '[]');
      return Array.isArray(automations) ? automations : [];
    } catch (e) {
      return [];
    }
  }

  const pages = [
    { name: 'Ana Ekran', url: 'nexus-home.html', keywords: 'home ev anasayfa dashboard' },
    { name: 'Akıllı Otomasyonlar', url: 'nexus-smart.html', keywords: 'smart akıllı otomasyon senaryo' },
    { name: 'Keşfet', url: 'nexus-discover.html', keywords: 'discover keşfet öneri' },
    { name: 'Cihaz Ekle', url: 'nexus-pair.html', keywords: 'pair ekle bağla tarama' },
    { name: 'Profil', url: 'nexus-profile.html', keywords: 'profile profil hesap ayarlar' },
    { name: 'Enerji Tasarrufu', url: 'nexus-energy.html', keywords: 'energy enerji tasarruf ai' },
    { name: 'Aile Yönetimi', url: 'nexus-household.html', keywords: 'household aile family' },
    { name: 'Mesaj Merkezi', url: 'nexus-messages.html', keywords: 'messages mesaj bildirim notification' },
    { name: 'Ayarlar', url: 'nexus-settings.html', keywords: 'settings ayarlar preferences' },
  ];

  function search(query) {
    if (!query || query.length < 2) {
      return { devices: [], rooms: [], automations: [], pages: [] };
    }

    const q = query.toLowerCase().trim();

    // Get active filters
    const filters = getActiveFilters();

    let devices = [];
    let rooms = [];
    let automations = [];
    let matchedPages = [];

    if (filters.types.includes('devices')) {
      devices = getDevices()
        .filter(d => {
          const name = (d.name || '').toLowerCase();
          const room = (d.room || '').toLowerCase();
          const matchesQuery = name.includes(q) || room.includes(q);

          // Apply status filter
          if (filters.status === 'online' && !d.online) return false;
          if (filters.status === 'offline' && d.online) return false;

          return matchesQuery;
        })
        .slice(0, 5)
        .map(d => ({
          type: 'device',
          id: d.id,
          title: d.name,
          subtitle: d.room || 'Oda atanmamış',
          url: `nexus-device.html?id=${d.id}`,
          icon: d.img || 'generic-smart-hub.png'
        }));
    }

    if (filters.types.includes('rooms')) {
      rooms = getRooms()
        .filter(r => (r.name || '').toLowerCase().includes(q))
        .slice(0, 5)
        .map(r => ({
          type: 'room',
          id: r.id,
          title: r.name,
          subtitle: `${r.deviceCount || 0} cihaz`,
          url: `nexus-home.html?room=${r.id}`,
        }));
    }

    if (filters.types.includes('automations')) {
      automations = getAutomations()
        .filter(a => (a.name || '').toLowerCase().includes(q))
        .slice(0, 5)
        .map(a => ({
          type: 'automation',
          id: a.id,
          title: a.name,
          subtitle: a.enabled ? 'Aktif' : 'Pasif',
          url: `nexus-smart.html?id=${a.id}`,
        }));
    }

    if (filters.types.includes('pages')) {
      matchedPages = pages
        .filter(p => {
          const searchable = `${p.name} ${p.keywords}`.toLowerCase();
          return searchable.includes(q);
        })
        .slice(0, 5)
        .map(p => ({
          type: 'page',
          title: p.name,
          subtitle: 'Sayfa',
          url: p.url,
        }));
    }

    return { devices, rooms, automations, pages: matchedPages };
  }

  function getActiveFilters() {
    const types = [];
    document.querySelectorAll('input[name="filter-type"]:checked').forEach(input => {
      types.push(input.value);
    });

    const statusInput = document.querySelector('input[name="filter-status"]:checked');
    const status = statusInput ? statusInput.value : 'all';

    return { types, status };
  }

  function toggleFilters() {
    const filtersDiv = document.getElementById('search-filters');
    const filterBtn = document.getElementById('filter-toggle');

    if (!filtersDiv || !filterBtn) return;

    const isVisible = filtersDiv.style.display !== 'none';
    filtersDiv.style.display = isVisible ? 'none' : 'block';
    filterBtn.classList.toggle('active', !isVisible);
  }

  function renderResults(results) {
    const container = document.getElementById('search-results');

    const totalResults = results.devices.length + results.rooms.length +
                        results.automations.length + results.pages.length;

    if (totalResults === 0) {
      container.innerHTML = `
        <div class="search-palette__empty">
          <svg class="search-palette__empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <div class="search-palette__empty-title">Sonuç bulunamadı</div>
          <div>Farklı kelimeler deneyin</div>
        </div>
      `;
      searchResults = [];
      return;
    }

    searchResults = [];
    let html = '';

    if (results.devices.length > 0) {
      html += '<div class="search-palette__group"><div class="search-palette__group-title">Cihazlar</div>';
      results.devices.forEach((item, index) => {
        searchResults.push(item);
        const icon = item.icon
          ? `<img src="assets/products/${escapeHtml(item.icon)}" alt="">`
          : getIcon('device');
        html += `
          <a href="${escapeHtml(item.url)}" class="search-palette__item" data-index="${searchResults.length - 1}">
            <div class="search-palette__item-icon">${icon}</div>
            <div class="search-palette__item-content">
              <div class="search-palette__item-title">${escapeHtml(item.title)}</div>
              <div class="search-palette__item-subtitle">${escapeHtml(item.subtitle)}</div>
            </div>
          </a>
        `;
      });
      html += '</div>';
    }

    if (results.rooms.length > 0) {
      html += '<div class="search-palette__group"><div class="search-palette__group-title">Odalar</div>';
      results.rooms.forEach(item => {
        searchResults.push(item);
        html += `
          <a href="${escapeHtml(item.url)}" class="search-palette__item" data-index="${searchResults.length - 1}">
            <div class="search-palette__item-icon">${getIcon('room')}</div>
            <div class="search-palette__item-content">
              <div class="search-palette__item-title">${escapeHtml(item.title)}</div>
              <div class="search-palette__item-subtitle">${escapeHtml(item.subtitle)}</div>
            </div>
          </a>
        `;
      });
      html += '</div>';
    }

    if (results.automations.length > 0) {
      html += '<div class="search-palette__group"><div class="search-palette__group-title">Otomasyonlar</div>';
      results.automations.forEach(item => {
        searchResults.push(item);
        html += `
          <a href="${escapeHtml(item.url)}" class="search-palette__item" data-index="${searchResults.length - 1}">
            <div class="search-palette__item-icon">${getIcon('automation')}</div>
            <div class="search-palette__item-content">
              <div class="search-palette__item-title">${escapeHtml(item.title)}</div>
              <div class="search-palette__item-subtitle">${escapeHtml(item.subtitle)}</div>
            </div>
            <div class="search-palette__item-badge">${item.subtitle}</div>
          </a>
        `;
      });
      html += '</div>';
    }

    if (results.pages.length > 0) {
      html += '<div class="search-palette__group"><div class="search-palette__group-title">Sayfalar</div>';
      results.pages.forEach(item => {
        searchResults.push(item);
        html += `
          <a href="${escapeHtml(item.url)}" class="search-palette__item" data-index="${searchResults.length - 1}">
            <div class="search-palette__item-icon">${getIcon('page')}</div>
            <div class="search-palette__item-content">
              <div class="search-palette__item-title">${escapeHtml(item.title)}</div>
              <div class="search-palette__item-subtitle">${escapeHtml(item.subtitle)}</div>
            </div>
          </a>
        `;
      });
      html += '</div>';
    }

    container.innerHTML = html;
    updateSelection();
  }

  function updateSelection() {
    document.querySelectorAll('.search-palette__item').forEach((item, index) => {
      item.classList.toggle('search-palette__item--selected', index === selectedIndex);
    });
  }

  function open(triggerElement) {
    if (isOpen) return;

    isOpen = true;
    overlay.style.display = 'block';
    palette.style.display = 'block';

    setTimeout(() => {
      searchInput = palette.querySelector('.search-palette__input');
      resultsContainer = document.getElementById('search-results');

      if (searchInput) {
        searchInput.focus();
        searchInput.value = '';
      }

      renderResults({ devices: [], rooms: [], automations: [], pages: [] });
    }, 50);
  }

  function close() {
    if (!isOpen) return;

    isOpen = false;
    overlay.style.display = 'none';
    palette.style.display = 'none';
    selectedIndex = 0;
  }

  function navigate() {
    if (searchResults[selectedIndex]) {
      window.location.href = searchResults[selectedIndex].url;
      close();
    }
  }

  // Event listeners
  overlay.addEventListener('click', close);

  palette.addEventListener('click', (e) => {
    const item = e.target.closest('.search-palette__item');
    if (item) {
      e.preventDefault();
      const index = parseInt(item.dataset.index);
      selectedIndex = index;
      navigate();
      return;
    }

    // Toggle filters
    if (e.target.closest('#filter-toggle')) {
      toggleFilters();
    }
  });

  // Listen to filter changes
  document.addEventListener('change', (e) => {
    if (e.target.matches('input[name="filter-type"], input[name="filter-status"]')) {
      // Re-run search with new filters
      const input = document.querySelector('.search-palette__input');
      if (input && input.value) {
        const results = search(input.value);
        renderResults(results);
        selectedIndex = 0;
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    // Open with Ctrl+K or Cmd+K
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      if (!isOpen) open();
      return;
    }

    if (!isOpen) return;

    // Close with Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    // Navigate with arrows
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, searchResults.length - 1);
      updateSelection();

      // Scroll into view
      const selected = document.querySelector('.search-palette__item--selected');
      if (selected) {
        selected.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      updateSelection();

      const selected = document.querySelector('.search-palette__item--selected');
      if (selected) {
        selected.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    // Navigate with Enter
    if (e.key === 'Enter') {
      e.preventDefault();
      navigate();
    }
  });

  // Search input handler
  let searchTimeout;
  document.addEventListener('input', (e) => {
    if (e.target.classList.contains('search-palette__input')) {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const query = e.target.value;
        const results = search(query);
        renderResults(results);
        selectedIndex = 0;
      }, 150);
    }
  });

  // Initialize
  function init() {
    document.head.appendChild(style);
    document.body.appendChild(overlay);
    document.body.appendChild(palette);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusSearchPalette = { open, close };
  window.nexusOpenPalette = open; // Legacy compatibility
})();
