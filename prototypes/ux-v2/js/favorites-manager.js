/**
 * NEXUS Favorites Manager
 * Quick favorite toggle and management system
 */
(function () {
  if (typeof window === 'undefined' || window.nexusFavorites) return;

  const STORAGE_KEY = 'nexusFavoriteDevices';
  let favorites = [];
  let listeners = [];

  function loadFavorites() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      favorites = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(favorites)) favorites = [];
    } catch (e) {
      favorites = [];
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
      notifyListeners();
    } catch (e) {
      console.warn('Favoriler kaydedilemedi:', e);
    }
  }

  function isFavorite(deviceId) {
    return favorites.includes(String(deviceId));
  }

  function toggle(deviceId, deviceName) {
    const id = String(deviceId);
    const index = favorites.indexOf(id);

    if (index === -1) {
      favorites.push(id);
      saveFavorites();

      if (window.nexusToast) {
        window.nexusToast.success(
          `${deviceName || 'Cihaz'} favorilere eklendi`,
          'Favoriler',
          2000
        );
      }
      return true;
    } else {
      favorites.splice(index, 1);
      saveFavorites();

      if (window.nexusToast) {
        window.nexusToast.info(
          `${deviceName || 'Cihaz'} favorilerden çıkarıldı`,
          'Favoriler',
          2000
        );
      }
      return false;
    }
  }

  function add(deviceId, deviceName) {
    const id = String(deviceId);
    if (!favorites.includes(id)) {
      favorites.push(id);
      saveFavorites();

      if (window.nexusToast) {
        window.nexusToast.success(
          `${deviceName || 'Cihaz'} favorilere eklendi`,
          'Favoriler',
          2000
        );
      }
      return true;
    }
    return false;
  }

  function remove(deviceId, deviceName) {
    const id = String(deviceId);
    const index = favorites.indexOf(id);

    if (index !== -1) {
      favorites.splice(index, 1);
      saveFavorites();

      if (window.nexusToast) {
        window.nexusToast.info(
          `${deviceName || 'Cihaz'} favorilerden çıkarıldı`,
          'Favoriler',
          2000
        );
      }
      return true;
    }
    return false;
  }

  function getAll() {
    return [...favorites];
  }

  function clear() {
    const count = favorites.length;
    favorites = [];
    saveFavorites();

    if (window.nexusToast && count > 0) {
      window.nexusToast.info(
        `${count} cihaz favorilerden çıkarıldı`,
        'Favoriler Temizlendi'
      );
    }
  }

  function getFavoriteDevices() {
    try {
      const devices = JSON.parse(localStorage.getItem('nexusPairedDevices') || '[]');
      if (!Array.isArray(devices)) return [];

      return devices.filter(d => isFavorite(d.id));
    } catch (e) {
      return [];
    }
  }

  function onChange(callback) {
    if (typeof callback === 'function') {
      listeners.push(callback);
    }
  }

  function notifyListeners() {
    listeners.forEach(fn => {
      try {
        fn(favorites);
      } catch (e) {
        console.warn('Favorite listener error:', e);
      }
    });
  }

  // Create favorite button HTML
  function createButton(deviceId, deviceName, options = {}) {
    const isFav = isFavorite(deviceId);
    const size = options.size || 'default'; // default | small | large
    const style = options.style || 'icon'; // icon | icon-text | text

    const sizeClasses = {
      small: 'w-8 h-8',
      default: 'w-10 h-10',
      large: 'w-12 h-12'
    };

    const iconSizeClasses = {
      small: 'w-4 h-4',
      default: 'w-5 h-5',
      large: 'w-6 h-6'
    };

    const className = options.className || '';
    const sizeClass = sizeClasses[size] || sizeClasses.default;
    const iconSize = iconSizeClasses[size] || iconSizeClasses.default;

    const heartIcon = isFav
      ? `<svg class="${iconSize} transition-colors" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
           <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
         </svg>`
      : `<svg class="${iconSize} transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
           <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
         </svg>`;

    const color = isFav ? 'text-red-500' : 'text-slate-400';
    const hoverColor = isFav ? 'hover:text-red-600' : 'hover:text-slate-600';

    if (style === 'icon') {
      return `
        <button
          type="button"
          class="favorite-btn ${sizeClass} flex items-center justify-center rounded-full ${color} ${hoverColor} transition-all active:scale-95 ${className}"
          data-device-id="${escapeHtml(deviceId)}"
          data-device-name="${escapeHtml(deviceName || '')}"
          aria-label="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"
          title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}"
        >
          ${heartIcon}
        </button>
      `;
    } else if (style === 'icon-text') {
      return `
        <button
          type="button"
          class="favorite-btn flex items-center gap-2 px-3 py-2 rounded-lg ${color} ${hoverColor} transition-all active:scale-95 ${className}"
          data-device-id="${escapeHtml(deviceId)}"
          data-device-name="${escapeHtml(deviceName || '')}"
        >
          ${heartIcon}
          <span class="text-sm font-medium">${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}</span>
        </button>
      `;
    } else {
      return `
        <button
          type="button"
          class="favorite-btn px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-all active:scale-95 ${className}"
          data-device-id="${escapeHtml(deviceId)}"
          data-device-name="${escapeHtml(deviceName || '')}"
        >
          <span class="text-sm font-medium">${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}</span>
        </button>
      `;
    }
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

  // Add CSS for favorite button animations
  const style = document.createElement('style');
  style.textContent = `
    .favorite-btn {
      cursor: pointer;
      user-select: none;
    }

    .favorite-btn svg {
      pointer-events: none;
    }

    .favorite-btn:active svg {
      animation: heartBeat 0.3s ease;
    }

    @keyframes heartBeat {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.2);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .favorite-btn:active svg {
        animation: none;
      }
    }
  `;

  // Global click handler for favorite buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.favorite-btn');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const deviceId = btn.dataset.deviceId;
    const deviceName = btn.dataset.deviceName;

    if (deviceId) {
      const newState = toggle(deviceId, deviceName);

      // Update button UI
      updateButton(btn, deviceId, deviceName);
    }
  });

  function updateButton(btn, deviceId, deviceName) {
    const isFav = isFavorite(deviceId);
    const svg = btn.querySelector('svg');
    const text = btn.querySelector('span');

    if (svg) {
      if (isFav) {
        svg.setAttribute('fill', 'currentColor');
        btn.classList.remove('text-slate-400', 'hover:text-slate-600');
        btn.classList.add('text-red-500', 'hover:text-red-600');
      } else {
        svg.setAttribute('fill', 'none');
        btn.classList.remove('text-red-500', 'hover:text-red-600');
        btn.classList.add('text-slate-400', 'hover:text-slate-600');
      }
    }

    if (text) {
      text.textContent = isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle';
    }

    btn.setAttribute('aria-label', isFav ? 'Favorilerden çıkar' : 'Favorilere ekle');
    btn.setAttribute('title', isFav ? 'Favorilerden çıkar' : 'Favorilere ekle');
  }

  // Update all favorite buttons on page
  function updateAllButtons() {
    document.querySelectorAll('.favorite-btn').forEach(btn => {
      const deviceId = btn.dataset.deviceId;
      const deviceName = btn.dataset.deviceName;
      if (deviceId) {
        updateButton(btn, deviceId, deviceName);
      }
    });
  }

  // Listen to changes from other tabs
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      loadFavorites();
      updateAllButtons();
      notifyListeners();
    }
  });

  // Initialize
  function init() {
    document.head.appendChild(style);
    loadFavorites();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusFavorites = {
    toggle,
    add,
    remove,
    isFavorite,
    getAll,
    getFavoriteDevices,
    clear,
    onChange,
    createButton,
    updateAllButtons
  };
})();
