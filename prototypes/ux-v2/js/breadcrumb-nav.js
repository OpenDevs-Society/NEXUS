/**
 * NEXUS Breadcrumb Navigation
 * Auto-generates breadcrumb navigation based on page hierarchy
 */
(function () {
  if (typeof window === 'undefined' || window.nexusBreadcrumb) return;

  const pageHierarchy = {
    'nexus-home.html': { title: 'Ana Sayfa', parent: null },
    'nexus-smart.html': { title: 'Akıllı Otomasyonlar', parent: null },
    'nexus-discover.html': { title: 'Keşfet', parent: null },
    'nexus-profile.html': { title: 'Profil', parent: null },
    'nexus-pair.html': { title: 'Cihaz Ekle', parent: null },
    'nexus-settings.html': { title: 'Ayarlar', parent: 'nexus-profile.html' },

    // Device management
    'nexus-device.html': { title: 'Cihaz Detayı', parent: 'nexus-home.html' },
    'nexus-integrations.html': { title: 'Cihaz Kataloğu', parent: 'nexus-pair.html' },
    'nexus-scan.html': { title: 'QR Kod Tarama', parent: 'nexus-pair.html' },

    // Energy
    'nexus-energy.html': { title: 'AI Enerji Tasarrufu', parent: null },
    'nexus-energy-devices.html': { title: 'Cihaz Seçimi', parent: 'nexus-energy.html' },
    'nexus-energy-strategy.html': { title: 'Strateji Ayarları', parent: 'nexus-energy.html' },

    // Smart/Automation
    'nexus-smart-app-detail.html': { title: 'Uygulama Detayı', parent: 'nexus-smart.html' },
    'nexus-skills.html': { title: 'Yetenekler', parent: 'nexus-smart.html' },
    'nexus-program.html': { title: 'Program Oluştur', parent: 'nexus-smart.html' },
    'nexus-scenario-settings.html': { title: 'Senaryo Ayarları', parent: 'nexus-smart.html' },

    // Discover sub-pages
    'nexus-lighting-master.html': { title: 'Aydınlatma Kontrolü', parent: 'nexus-discover.html' },
    'nexus-cleaning-start.html': { title: 'Temizlik Modu', parent: 'nexus-discover.html' },
    'nexus-air-quality.html': { title: 'Hava Kalitesi', parent: 'nexus-discover.html' },
    'nexus-room-comfort.html': { title: 'Oda Konforu', parent: 'nexus-discover.html' },
    'nexus-movie-mode.html': { title: 'Film Modu', parent: 'nexus-discover.html' },
    'nexus-night-security.html': { title: 'Gece Güvenliği', parent: 'nexus-discover.html' },
    'nexus-ai-protect.html': { title: 'AI Güvenlik', parent: 'nexus-discover.html' },
    'nexus-home-health.html': { title: 'Ev Sağlığı', parent: 'nexus-discover.html' },

    // Profile sub-pages
    'nexus-user-info.html': { title: 'Kullanıcı Bilgileri', parent: 'nexus-profile.html' },
    'nexus-account-security.html': { title: 'Hesap Güvenliği', parent: 'nexus-profile.html' },
    'nexus-orders.html': { title: 'Siparişlerim', parent: 'nexus-profile.html' },
    'nexus-home-network.html': { title: 'Ev Ağı', parent: 'nexus-profile.html' },

    // Settings sub-pages
    'nexus-feedback.html': { title: 'Geri Bildirim', parent: 'nexus-settings.html' },
    'nexus-privacy-mode.html': { title: 'Gizlilik Modu', parent: 'nexus-settings.html' },
    'nexus-instant-notifications.html': { title: 'Bildirimler', parent: 'nexus-settings.html' },
    'nexus-device-updates.html': { title: 'Cihaz Güncellemeleri', parent: 'nexus-settings.html' },
    'nexus-dnd.html': { title: 'Rahatsız Etme', parent: 'nexus-settings.html' },
    'nexus-logs.html': { title: 'Kayıtlar', parent: 'nexus-settings.html' },
    'nexus-services.html': { title: 'Servisler', parent: 'nexus-settings.html' },
    'nexus-homekit.html': { title: 'HomeKit', parent: 'nexus-settings.html' },

    // Household
    'nexus-household.html': { title: 'Aile Yönetimi', parent: null },
    'nexus-guest-mode.html': { title: 'Misafir Modu', parent: 'nexus-household.html' },
    'nexus-board.html': { title: 'Aile Panosu', parent: 'nexus-household.html' },

    // Messages
    'nexus-messages.html': { title: 'Mesaj Merkezi', parent: null },
  };

  function getCurrentPage() {
    const path = window.location.pathname;
    return path.split('/').pop() || 'index.html';
  }

  function buildBreadcrumb() {
    const currentPage = getCurrentPage();
    const breadcrumb = [];
    let page = currentPage;

    // Build breadcrumb trail
    while (page && pageHierarchy[page]) {
      const pageInfo = pageHierarchy[page];
      breadcrumb.unshift({
        title: pageInfo.title,
        url: page,
        isCurrent: page === currentPage
      });
      page = pageInfo.parent;
    }

    // Always add Home if not already there
    if (breadcrumb.length === 0 || breadcrumb[0].url !== 'nexus-home.html') {
      // Don't add Home breadcrumb on main navigation pages
      const mainPages = ['nexus-home.html', 'nexus-smart.html', 'nexus-discover.html', 'nexus-profile.html'];
      if (!mainPages.includes(currentPage)) {
        breadcrumb.unshift({
          title: 'Ana Sayfa',
          url: 'nexus-home.html',
          isCurrent: false
        });
      }
    }

    return breadcrumb;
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

  function render(containerId = 'breadcrumb-nav') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const breadcrumb = buildBreadcrumb();
    if (breadcrumb.length <= 1) {
      container.style.display = 'none';
      return;
    }

    container.style.display = 'flex';
    container.innerHTML = breadcrumb.map((item, index) => {
      const isLast = index === breadcrumb.length - 1;
      const separator = isLast ? '' : `
        <svg class="breadcrumb-separator" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      `;

      if (isLast) {
        return `
          <span class="breadcrumb-item breadcrumb-current" aria-current="page">
            ${escapeHtml(item.title)}
          </span>
        `;
      } else {
        return `
          <a href="${escapeHtml(item.url)}" class="breadcrumb-item breadcrumb-link">
            ${escapeHtml(item.title)}
          </a>
          ${separator}
        `;
      }
    }).join('');
  }

  function createContainer() {
    // Check if breadcrumb should be shown on this page
    const currentPage = getCurrentPage();
    const mainPages = ['nexus-home.html', 'nexus-smart.html', 'nexus-discover.html', 'nexus-profile.html'];

    if (mainPages.includes(currentPage)) {
      return; // Don't show breadcrumb on main navigation pages
    }

    // Create breadcrumb container
    const container = document.createElement('nav');
    container.id = 'breadcrumb-nav';
    container.className = 'breadcrumb-nav';
    container.setAttribute('aria-label', 'Breadcrumb');

    // Insert after header or at top of main content
    const main = document.querySelector('main') || document.querySelector('[data-purpose="main-content"]');
    const header = document.querySelector('header');

    if (main) {
      main.insertBefore(container, main.firstChild);
    } else if (header) {
      header.after(container);
    } else {
      document.body.insertBefore(container, document.body.firstChild);
    }

    render();
  }

  // Add CSS
  const style = document.createElement('style');
  style.textContent = `
    .breadcrumb-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      font-size: 13px;
      color: #64748b;
      flex-wrap: wrap;
      background: transparent;
      margin-bottom: 8px;
    }

    @media (max-width: 768px) {
      .breadcrumb-nav {
        padding: 8px 16px;
        font-size: 12px;
      }
    }

    .breadcrumb-item {
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
      transition: color 0.2s;
    }

    .breadcrumb-link {
      color: #64748b;
      text-decoration: none;
      transition: color 0.2s;
    }

    .breadcrumb-link:hover {
      color: var(--nx-accent, #4C7DFF);
    }

    .breadcrumb-link:active {
      transform: scale(0.98);
    }

    .breadcrumb-current {
      color: #0f172a;
      font-weight: 600;
    }

    html.dark .breadcrumb-link {
      color: #94a3b8;
    }

    html.dark .breadcrumb-link:hover {
      color: #60a5fa;
    }

    html.dark .breadcrumb-current {
      color: #f1f5f9;
    }

    .breadcrumb-separator {
      flex-shrink: 0;
      color: #cbd5e1;
      opacity: 0.5;
    }

    html.dark .breadcrumb-separator {
      color: #64748b;
    }

    /* Desktop-specific styles */
    @media (min-width: 1024px) {
      .breadcrumb-nav {
        padding-left: 24px;
        padding-right: 24px;
      }
    }

    /* Focus styles for accessibility */
    .breadcrumb-link:focus-visible {
      outline: 2px solid var(--nx-accent, #4C7DFF);
      outline-offset: 2px;
      border-radius: 4px;
    }
  `;

  // Initialize
  function init() {
    document.head.appendChild(style);

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', createContainer);
    } else {
      createContainer();
    }
  }

  init();

  // Public API
  window.nexusBreadcrumb = {
    render,
    getBreadcrumb: buildBreadcrumb,
    getCurrentPage
  };
})();
