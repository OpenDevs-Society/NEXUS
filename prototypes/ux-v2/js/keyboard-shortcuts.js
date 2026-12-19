/**
 * NEXUS Keyboard Shortcuts
 * Global keyboard shortcuts for desktop app
 */
(function () {
  if (typeof window === 'undefined' || window.nexusKeyboardShortcuts) return;

  const shortcuts = {
    // Navigation
    'ctrl+h': { action: () => navigate('nexus-home.html'), description: 'Ana Sayfa' },
    'ctrl+shift+s': { action: () => navigate('nexus-smart.html'), description: 'Akıllı Otomasyonlar' },
    'ctrl+d': { action: () => navigate('nexus-discover.html'), description: 'Keşfet' },
    'ctrl+p': { action: () => navigate('nexus-profile.html'), description: 'Profil' },
    'ctrl+shift+p': { action: () => navigate('nexus-pair.html'), description: 'Cihaz Ekle' },
    'ctrl+,': { action: () => navigate('nexus-settings.html'), description: 'Ayarlar' },

    // Search
    'ctrl+k': { action: () => window.nexusSearchPalette?.open(), description: 'Ara' },
    'ctrl+f': { action: () => window.nexusSearchPalette?.open(), description: 'Ara' },

    // Actions
    'ctrl+r': { action: () => location.reload(), description: 'Sayfayı Yenile' },
    'f5': { action: () => location.reload(), description: 'Sayfayı Yenile', allowDefault: true },
    'ctrl+b': { action: () => toggleSidebar(), description: 'Kenar Çubuğunu Aç/Kapat' },
    'ctrl+shift+d': { action: () => toggleDarkMode(), description: 'Karanlık Mod' },

    // Quick actions
    'ctrl+1': { action: () => navigate('nexus-home.html'), description: 'Ana Sayfa' },
    'ctrl+2': { action: () => navigate('nexus-smart.html'), description: 'Akıllı' },
    'ctrl+3': { action: () => navigate('nexus-discover.html'), description: 'Keşfet' },
    'ctrl+4': { action: () => navigate('nexus-profile.html'), description: 'Profil' },

    // Help
    'f1': { action: () => showShortcuts(), description: 'Kısayol Yardımı' },
    'ctrl+/': { action: () => showShortcuts(), description: 'Kısayol Yardımı' },
    '?': { action: () => showShortcuts(), description: 'Kısayol Yardımı', requireShift: true },
  };

  // Platform detection
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);
  const modifierKey = isMac ? '⌘' : 'Ctrl';

  function normalizeKey(e) {
    const key = e.key.toLowerCase();
    const parts = [];

    if (e.ctrlKey || e.metaKey) parts.push('ctrl');
    if (e.shiftKey) parts.push('shift');
    if (e.altKey) parts.push('alt');

    // Special keys
    if (key === 'f1' || key === 'f5') {
      parts.push(key);
    } else if (key !== 'control' && key !== 'shift' && key !== 'alt' && key !== 'meta') {
      parts.push(key);
    }

    return parts.join('+');
  }

  function navigate(url) {
    window.location.href = url;
  }

  function toggleSidebar() {
    // Desktop sidebar toggle (if exists)
    const sidebar = document.querySelector('[data-purpose="sidebar"]');
    if (sidebar) {
      sidebar.classList.toggle('collapsed');
    }

    if (window.nexusToast) {
      window.nexusToast.info('Kenar çubuğu değiştirildi', 'Görünüm');
    }
  }

  function toggleDarkMode() {
    if (window.nexusTheme?.toggle) {
      window.nexusTheme.toggle();
    } else {
      document.documentElement.classList.toggle('dark');
    }

    const isDark = document.documentElement.classList.contains('dark');
    if (window.nexusToast) {
      window.nexusToast.success(
        isDark ? 'Karanlık mod açıldı' : 'Aydınlık mod açıldı',
        'Tema'
      );
    }
  }

  function showShortcuts() {
    const grouped = {
      'Gezinme': [
        { key: 'Ctrl+H', desc: 'Ana Sayfa' },
        { key: 'Ctrl+Shift+S', desc: 'Akıllı Otomasyonlar' },
        { key: 'Ctrl+D', desc: 'Keşfet' },
        { key: 'Ctrl+P', desc: 'Profil' },
        { key: 'Ctrl+Shift+P', desc: 'Cihaz Ekle' },
        { key: 'Ctrl+,', desc: 'Ayarlar' },
      ],
      'Arama': [
        { key: 'Ctrl+K', desc: 'Ara' },
        { key: 'Ctrl+F', desc: 'Ara' },
      ],
      'Eylemler': [
        { key: 'Ctrl+R', desc: 'Sayfayı Yenile' },
        { key: 'F5', desc: 'Sayfayı Yenile' },
        { key: 'Ctrl+B', desc: 'Kenar Çubuğu' },
        { key: 'Ctrl+Shift+D', desc: 'Karanlık Mod' },
      ],
      'Hızlı Erişim': [
        { key: 'Ctrl+1-4', desc: 'Sayfa Numarası' },
      ],
      'Yardım': [
        { key: 'F1', desc: 'Kısayol Yardımı' },
        { key: 'Ctrl+/', desc: 'Kısayol Yardımı' },
        { key: '?', desc: 'Kısayol Yardımı' },
      ],
    };

    let html = `
      <div id="shortcuts-modal" style="
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        animation: fadeIn 0.2s ease;
      ">
        <div style="
          background: white;
          border-radius: 16px;
          padding: 32px;
          max-width: 700px;
          width: 100%;
          max-height: 80vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        " class="dark:bg-slate-800">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
            <h2 style="font-size: 24px; font-weight: 700; color: #0f172a;" class="dark:text-white">
              Klavye Kısayolları
            </h2>
            <button onclick="document.getElementById('shortcuts-modal').remove()" style="
              width: 32px;
              height: 32px;
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #64748b;
              transition: all 0.2s;
              background: transparent;
              border: none;
              cursor: pointer;
            " class="hover:bg-slate-100 dark:hover:bg-slate-700">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
    `;

    Object.keys(grouped).forEach(category => {
      html += `
        <div style="margin-bottom: 24px;">
          <h3 style="
            font-size: 12px;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 12px;
          " class="dark:text-slate-400">${category}</h3>
          <div style="display: grid; gap: 8px;">
      `;

      grouped[category].forEach(item => {
        const key = isMac ? item.key.replace(/Ctrl/g, '⌘') : item.key;
        html += `
          <div style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            background: #f8fafc;
            border-radius: 8px;
          " class="dark:bg-slate-700">
            <span style="font-size: 14px; color: #0f172a;" class="dark:text-white">${item.desc}</span>
            <kbd style="
              padding: 4px 12px;
              background: white;
              border: 1px solid #e2e8f0;
              border-radius: 6px;
              font-size: 13px;
              font-weight: 600;
              color: #475569;
              font-family: ui-monospace, monospace;
            " class="dark:bg-slate-900 dark:border-slate-600 dark:text-slate-300">${key}</kbd>
          </div>
        `;
      });

      html += '</div></div>';
    });

    html += `
        <div style="
          margin-top: 24px;
          padding-top: 24px;
          border-top: 1px solid #e2e8f0;
          text-align: center;
          font-size: 13px;
          color: #64748b;
        " class="dark:border-slate-700 dark:text-slate-400">
          <p>ESC tuşu ile bu pencereyi kapatabilirsiniz</p>
        </div>
      </div>
    </div>
    `;

    // Remove existing modal
    const existing = document.getElementById('shortcuts-modal');
    if (existing) existing.remove();

    // Add new modal
    document.body.insertAdjacentHTML('beforeend', html);

    // Close on ESC
    const closeHandler = (e) => {
      if (e.key === 'Escape') {
        document.getElementById('shortcuts-modal')?.remove();
        document.removeEventListener('keydown', closeHandler);
      }
    };
    document.addEventListener('keydown', closeHandler);

    // Close on outside click
    document.getElementById('shortcuts-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'shortcuts-modal') {
        e.target.remove();
      }
    });
  }

  // Handle keyboard events
  document.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.matches('input, textarea, select, [contenteditable]')) {
      // Allow Ctrl+K even in inputs
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        // Allow search shortcut
      } else {
        return;
      }
    }

    const key = normalizeKey(e);
    const shortcut = shortcuts[key];

    if (shortcut) {
      // Check if shift is required
      if (shortcut.requireShift && !e.shiftKey) return;

      if (!shortcut.allowDefault) {
        e.preventDefault();
      }

      try {
        shortcut.action();
      } catch (error) {
        console.warn('Shortcut error:', error);
      }
    }
  });

  // Show hint on first visit (desktop only)
  function showFirstTimeHint() {
    const hasSeenHint = localStorage.getItem('nexusShortcutsHintShown');
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    if (!hasSeenHint && isDesktop) {
      setTimeout(() => {
        if (window.nexusToast) {
          window.nexusToast.info(
            'Klavye kısayollarını görmek için F1 veya Ctrl+/ tuşlarına basın',
            'İpucu',
            6000
          );
        }
        localStorage.setItem('nexusShortcutsHintShown', 'true');
      }, 3000);
    }
  }

  // Initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showFirstTimeHint);
  } else {
    showFirstTimeHint();
  }

  // Public API
  window.nexusKeyboardShortcuts = {
    showHelp: showShortcuts,
    getShortcuts: () => ({ ...shortcuts }),
  };
})();
