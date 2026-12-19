/**
 * NEXUS Empty State Helpers
 * Helper functions to generate empty state HTML
 */
(function () {
  if (typeof window === 'undefined' || window.nexusEmptyState) return;

  const icons = {
    devices: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/>
      <rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>
    </svg>`,

    favorites: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
    </svg>`,

    rooms: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>`,

    automations: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>`,

    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
    </svg>`,

    network: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>`,

    messages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>`,

    energy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>`,

    error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>
    </svg>`
  };

  /**
   * Generate empty state HTML
   * @param {Object} config - Configuration object
   * @param {string} config.icon - Icon type (devices, favorites, rooms, etc.)
   * @param {string} config.title - Title text
   * @param {string} config.message - Message text
   * @param {Array} config.actions - Array of action buttons: [{label, onclick, primary}]
   * @param {string} config.variant - Variant class (favorites, devices, rooms, automations)
   * @param {boolean} config.compact - Use compact layout
   * @returns {string} HTML string
   */
  function generate(config) {
    const icon = icons[config.icon] || icons.devices;
    const variantClass = config.variant ? ` nx-empty-${config.variant}` : '';
    const compactClass = config.compact ? ' nx-empty-state--compact' : '';

    let actionsHtml = '';
    if (config.actions && config.actions.length) {
      const buttons = config.actions.map(action => {
        const btnClass = action.primary ? 'nx-empty-state__btn--primary' : 'nx-empty-state__btn--secondary';
        const iconHtml = action.icon ? icons[action.icon] || '' : '';
        const onclickAttr = action.onclick ? ` onclick="${escapeHtml(action.onclick)}"` : '';
        const hrefAttr = action.href ? ` href="${escapeHtml(action.href)}"` : '';
        const tag = action.href ? 'a' : 'button';

        return `<${tag} class="nx-empty-state__btn ${btnClass}"${onclickAttr}${hrefAttr}${tag === 'button' ? ' type="button"' : ''}>
          ${iconHtml}
          <span>${escapeHtml(action.label)}</span>
        </${tag}>`;
      }).join('');

      actionsHtml = `<div class="nx-empty-state__actions">${buttons}</div>`;
    }

    return `<div class="nx-empty-state${variantClass}${compactClass}">
      <div class="nx-empty-state__icon">${icon}</div>
      <h3 class="nx-empty-state__title">${escapeHtml(config.title)}</h3>
      <p class="nx-empty-state__message">${escapeHtml(config.message)}</p>
      ${actionsHtml}
    </div>`;
  }

  /**
   * Generate loading skeleton
   * @param {number} count - Number of skeleton items
   * @returns {string} HTML string
   */
  function generateSkeleton(count = 3) {
    const items = Array(count).fill('<div class="nx-empty-state__skeleton-item"></div>').join('');
    return `<div class="nx-empty-state__skeleton">${items}</div>`;
  }

  /**
   * Common empty state presets
   */
  const presets = {
    noDevices: () => generate({
      icon: 'devices',
      title: 'Henüz cihaz eklemediniz',
      message: 'Akıllı ev cihazlarınızı ekleyerek kontrol etmeye başlayın.',
      variant: 'devices',
      actions: [
        { label: 'Cihaz Ekle', onclick: "window.location.href='nexus-pair.html'", primary: true },
        { label: 'Kataloga Göz At', onclick: "window.location.href='nexus-integrations.html'" }
      ]
    }),

    noFavorites: () => generate({
      icon: 'favorites',
      title: 'Favori cihazınız yok',
      message: 'Sık kullandığınız cihazları favorilere ekleyerek hızlıca erişin.',
      variant: 'favorites',
      compact: true
    }),

    noRooms: () => generate({
      icon: 'rooms',
      title: 'Henüz oda oluşturmadınız',
      message: 'Cihazlarınızı gruplandırmak için odalar oluşturun.',
      variant: 'rooms',
      actions: [
        { label: 'Oda Oluştur', onclick: "openRoomCreator()", primary: true }
      ]
    }),

    noAutomations: () => generate({
      icon: 'automations',
      title: 'Otomasyon bulunamadı',
      message: 'Rutin işlerinizi otomatikleştirin ve zamandan tasarruf edin.',
      variant: 'automations',
      actions: [
        { label: 'Otomasyon Oluştur', href: 'nexus-smart.html', primary: true },
        { label: 'Örnekleri Keşfet', href: 'nexus-discover.html' }
      ]
    }),

    noSearchResults: (query) => generate({
      icon: 'search',
      title: 'Sonuç bulunamadı',
      message: query ? `"${query}" için sonuç bulunamadı. Farklı kelimeler deneyin.` : 'Arama kriterlerinize uygun sonuç bulunamadı.',
      compact: true
    }),

    networkError: () => generate({
      icon: 'error',
      title: 'Bağlantı hatası',
      message: 'Cihazlara bağlanılamadı. İnternet bağlantınızı kontrol edin.',
      actions: [
        { label: 'Yeniden Dene', onclick: "location.reload()", primary: true }
      ]
    }),

    noMessages: () => generate({
      icon: 'messages',
      title: 'Mesaj yok',
      message: 'Henüz bildirim veya mesajınız bulunmuyor.',
      compact: true
    }),

    noEnergy: () => generate({
      icon: 'energy',
      title: 'Enerji verisi yok',
      message: 'Enerji tüketimi verisine sahip cihaz bulunmuyor.',
      variant: 'devices',
      actions: [
        { label: 'Desteklenen Cihazlar', href: 'nexus-integrations.html?category=energy' }
      ]
    })
  };

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Public API
  window.nexusEmptyState = {
    generate,
    generateSkeleton,
    presets,
    icons
  };
})();
