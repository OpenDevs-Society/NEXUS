/**
 * NEXUS Offline Mode Indicator
 * Shows connection status and queues actions for sync
 */
(function () {
  if (typeof window === 'undefined' || window.nexusOfflineIndicator) return;

  let isOnline = navigator.onLine;
  let indicator = null;
  let actionQueue = [];

  const style = document.createElement('style');
  style.textContent = `
    #nexus-offline-indicator {
      position: fixed;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      padding: 10px 20px;
      border-radius: 24px;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
      z-index: 9997;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: slideDown 0.3s ease;
      pointer-events: auto;
      cursor: pointer;
      transition: all 0.2s;
    }

    #nexus-offline-indicator:hover {
      transform: translateX(-50%) translateY(-2px);
      box-shadow: 0 6px 16px rgba(239, 68, 68, 0.5);
    }

    #nexus-offline-indicator.online {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
    }

    #nexus-offline-indicator.online:hover {
      box-shadow: 0 6px 16px rgba(16, 185, 129, 0.5);
    }

    #nexus-offline-indicator svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }

    #nexus-offline-indicator .queue-badge {
      background: rgba(255, 255, 255, 0.3);
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      margin-left: 4px;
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

    @media (max-width: 640px) {
      #nexus-offline-indicator {
        top: 8px;
        font-size: 12px;
        padding: 8px 16px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #nexus-offline-indicator {
        animation: none;
      }
    }

    /* Offline mode styles for the app */
    body.offline-mode {
      --offline-overlay: rgba(0, 0, 0, 0.03);
    }

    body.offline-mode::before {
      content: '';
      position: fixed;
      inset: 0;
      background: var(--offline-overlay);
      pointer-events: none;
      z-index: 1;
    }

    /* Disable cloud-dependent actions when offline */
    body.offline-mode [data-requires-online] {
      opacity: 0.5;
      pointer-events: none;
      cursor: not-allowed;
    }
  `;

  function createIndicator() {
    indicator = document.createElement('div');
    indicator.id = 'nexus-offline-indicator';
    indicator.style.display = 'none';
    indicator.addEventListener('click', showQueueDetails);
    return indicator;
  }

  function updateIndicator() {
    if (!indicator) return;

    const icon = isOnline
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
           <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
           <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
           <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
           <line x1="12" y1="20" x2="12.01" y2="20"/>
         </svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
           <line x1="1" y1="1" x2="23" y2="23"/>
           <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
           <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
           <path d="M10.71 5.05A16 16 0 0 1 22.58 9"/>
           <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
           <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
           <line x1="12" y1="20" x2="12.01" y2="20"/>
         </svg>`;

    const queueText = actionQueue.length > 0
      ? `<span class="queue-badge">${actionQueue.length}</span>`
      : '';

    const statusText = isOnline
      ? (actionQueue.length > 0 ? 'Çevrimiçi · Senkronize ediliyor' : 'Çevrimiçi')
      : (actionQueue.length > 0 ? `Çevrimdışı · ${actionQueue.length} bekleyen işlem` : 'Çevrimdışı');

    indicator.className = isOnline ? 'online' : '';
    indicator.innerHTML = `${icon}<span>${statusText}${queueText}</span>`;
  }

  function show() {
    if (indicator) {
      indicator.style.display = 'flex';
      updateIndicator();
    }
  }

  function hide() {
    if (indicator) {
      indicator.style.display = 'none';
    }
  }

  function queueAction(action) {
    actionQueue.push({
      ...action,
      timestamp: Date.now(),
      id: Date.now() + Math.random()
    });

    saveQueue();
    updateIndicator();

    if (window.nexusToast) {
      window.nexusToast.info(
        'İşlem kaydedildi ve çevrimiçi olunca gönderilecek',
        'Çevrimdışı Mod'
      );
    }

    if (isOnline) {
      processQueue();
    }
  }

  function saveQueue() {
    try {
      localStorage.setItem('nexusOfflineQueue', JSON.stringify(actionQueue));
    } catch (e) {
      console.warn('Offline queue kayıt edilemedi:', e);
    }
  }

  function loadQueue() {
    try {
      const saved = localStorage.getItem('nexusOfflineQueue');
      if (saved) {
        actionQueue = JSON.parse(saved);
      }
    } catch (e) {
      actionQueue = [];
    }
  }

  async function processQueue() {
    if (!isOnline || actionQueue.length === 0) return;

    const toProcess = [...actionQueue];
    const failed = [];

    for (const action of toProcess) {
      try {
        if (action.type === 'device-control') {
          // Send device command
          if (window.nexusLan && window.nexusLan.write) {
            await window.nexusLan.write(action.device, action.capability, action.value);
          }
        } else if (action.type === 'cloud-sync') {
          // Sync to cloud
          if (window.nexusCloud && window.nexusCloud.sync) {
            await window.nexusCloud.sync();
          }
        }

        // Remove from queue
        actionQueue = actionQueue.filter(a => a.id !== action.id);
      } catch (error) {
        failed.push(action);
      }
    }

    actionQueue = failed;
    saveQueue();
    updateIndicator();

    if (failed.length === 0 && toProcess.length > 0) {
      if (window.nexusToast) {
        window.nexusToast.success(
          `${toProcess.length} bekleyen işlem başarıyla gönderildi`,
          'Senkronizasyon Tamamlandı'
        );
      }

      // Hide after success
      setTimeout(() => {
        if (isOnline && actionQueue.length === 0) {
          hide();
        }
      }, 3000);
    }
  }

  function showQueueDetails() {
    if (actionQueue.length === 0) {
      if (window.nexusToast) {
        window.nexusToast.info(
          isOnline ? 'Tüm işlemler senkronize edildi' : 'Bekleyen işlem yok',
          'Senkronizasyon'
        );
      }
      return;
    }

    const details = actionQueue.map((action, i) => {
      const time = new Date(action.timestamp).toLocaleTimeString('tr-TR');
      return `${i + 1}. ${action.description || 'İşlem'} (${time})`;
    }).join('\n');

    if (window.nexusToast) {
      window.nexusToast.info(
        `Bekleyen işlemler:\n${details}`,
        'Senkronizasyon Kuyruğu',
        8000
      );
    }
  }

  function handleOnline() {
    isOnline = true;
    document.body.classList.remove('offline-mode');
    updateIndicator();

    if (window.nexusToast) {
      window.nexusToast.success('Bağlantı yeniden kuruldu', 'Çevrimiçi');
    }

    // Process queued actions
    setTimeout(processQueue, 1000);

    // Auto-hide if no queue
    if (actionQueue.length === 0) {
      setTimeout(hide, 3000);
    }
  }

  function handleOffline() {
    isOnline = false;
    document.body.classList.add('offline-mode');
    show();

    if (window.nexusToast) {
      window.nexusToast.warning(
        'İnternet bağlantısı yok. İşlemler kaydedilip daha sonra gönderilecek.',
        'Çevrimdışı Mod',
        6000
      );
    }
  }

  // Check connection quality
  let lastPingTime = Date.now();
  let connectionQuality = 'good'; // good | slow | offline

  async function checkConnection() {
    if (!isOnline) {
      connectionQuality = 'offline';
      return;
    }

    try {
      const start = Date.now();
      const response = await fetch(window.location.href, {
        method: 'HEAD',
        cache: 'no-cache'
      });
      const duration = Date.now() - start;

      if (response.ok) {
        connectionQuality = duration < 1000 ? 'good' : 'slow';
        lastPingTime = Date.now();
      } else {
        connectionQuality = 'slow';
      }
    } catch (error) {
      connectionQuality = 'slow';
    }
  }

  // Periodic connection check
  setInterval(checkConnection, 30000); // Every 30 seconds

  // Listen to online/offline events
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Initialize
  function init() {
    document.head.appendChild(style);
    indicator = createIndicator();
    document.body.appendChild(indicator);

    loadQueue();

    // Show indicator initially if offline or has queued actions
    if (!isOnline || actionQueue.length > 0) {
      show();
      if (actionQueue.length > 0 && isOnline) {
        processQueue();
      }
    }

    if (!isOnline) {
      document.body.classList.add('offline-mode');
    }

    checkConnection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusOfflineIndicator = {
    queueAction,
    isOnline: () => isOnline,
    getQueue: () => [...actionQueue],
    clearQueue: () => {
      actionQueue = [];
      saveQueue();
      updateIndicator();
    },
    getConnectionQuality: () => connectionQuality
  };
})();
