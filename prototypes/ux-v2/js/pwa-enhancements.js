/**
 * NEXUS PWA Enhancements
 * Progressive Web App features and install prompt
 */
(function () {
  if (typeof window === 'undefined' || window.nexusPWA) return;

  let deferredPrompt = null;
  let isInstalled = false;

  // Check if running as PWA
  function isPWA() {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true ||
           document.referrer.includes('android-app://');
  }

  // Check if already installed
  isInstalled = isPWA();

  // Listen for beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show install prompt after a delay
    setTimeout(showInstallPrompt, 5000);
  });

  // Listen for successful install
  window.addEventListener('appinstalled', () => {
    isInstalled = true;
    deferredPrompt = null;

    if (window.nexusToast) {
      window.nexusToast.success(
        'NEXUS başarıyla yüklendi! Ana ekranınızdan erişebilirsiniz.',
        'Yükleme Başarılı',
        6000
      );
    }
  });

  function showInstallPrompt() {
    if (!deferredPrompt || isInstalled) return;

    // Don't show if user dismissed recently
    const lastDismissed = localStorage.getItem('nexusPWAInstallDismissed');
    if (lastDismissed) {
      const daysSince = (Date.now() - parseInt(lastDismissed)) / (1000 * 60 * 60 * 24);
      if (daysSince < 7) return; // Wait 7 days before showing again
    }

    if (window.nexusToast) {
      const toastId = window.nexusToast.info(
        'NEXUS\'u cihazınıza yükleyerek daha hızlı erişim sağlayabilirsiniz.',
        'Ana Ekrana Ekle',
        0 // Don't auto-dismiss
      );

      // Add install button to toast
      setTimeout(() => {
        const toast = document.querySelector(`[data-toast-id="${toastId}"]`);
        if (toast) {
          const actionsDiv = document.createElement('div');
          actionsDiv.style.cssText = 'display: flex; gap: 8px; margin-top: 12px;';

          const installBtn = document.createElement('button');
          installBtn.textContent = 'Yükle';
          installBtn.style.cssText = `
            padding: 8px 16px;
            background: var(--nx-accent, #4C7DFF);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          `;
          installBtn.onclick = () => {
            promptInstall();
            if (window.nexusToast) {
              window.nexusToast.remove(toastId);
            }
          };

          const dismissBtn = document.createElement('button');
          dismissBtn.textContent = 'Şimdi Değil';
          dismissBtn.style.cssText = `
            padding: 8px 16px;
            background: transparent;
            color: #64748b;
            border: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          `;
          dismissBtn.onclick = () => {
            localStorage.setItem('nexusPWAInstallDismissed', Date.now().toString());
            if (window.nexusToast) {
              window.nexusToast.remove(toastId);
            }
          };

          actionsDiv.appendChild(installBtn);
          actionsDiv.appendChild(dismissBtn);

          const content = toast.querySelector('.nexus-toast-content');
          if (content) {
            content.appendChild(actionsDiv);
          }
        }
      }, 100);
    }
  }

  async function promptInstall() {
    if (!deferredPrompt) {
      if (window.nexusToast) {
        window.nexusToast.info(
          'Tarayıcınızın ayarlarından "Ana ekrana ekle" seçeneğini kullanabilirsiniz.',
          'Manuel Yükleme'
        );
      }
      return false;
    }

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;

      if (outcome === 'accepted') {
        isInstalled = true;
      } else {
        localStorage.setItem('nexusPWAInstallDismissed', Date.now().toString());
      }

      deferredPrompt = null;
      return outcome === 'accepted';
    } catch (error) {
      console.warn('Install prompt error:', error);
      return false;
    }
  }

  // Service Worker registration and update handling
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');

        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available
              showUpdatePrompt(registration);
            }
          });
        });

        // Check for updates periodically
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000); // Every hour

      } catch (error) {
        console.warn('Service Worker registration failed:', error);
      }
    });
  }

  function showUpdatePrompt(registration) {
    if (window.nexusToast) {
      const toastId = window.nexusToast.info(
        'Yeni bir versiyon mevcut. Güncellemek ister misiniz?',
        'Güncelleme Mevcut',
        0
      );

      setTimeout(() => {
        const toast = document.querySelector(`[data-toast-id="${toastId}"]`);
        if (toast) {
          const actionsDiv = document.createElement('div');
          actionsDiv.style.cssText = 'display: flex; gap: 8px; margin-top: 12px;';

          const updateBtn = document.createElement('button');
          updateBtn.textContent = 'Güncelle';
          updateBtn.style.cssText = `
            padding: 8px 16px;
            background: var(--nx-accent, #4C7DFF);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          `;
          updateBtn.onclick = () => {
            registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
            window.location.reload();
          };

          const laterBtn = document.createElement('button');
          laterBtn.textContent = 'Sonra';
          laterBtn.style.cssText = `
            padding: 8px 16px;
            background: transparent;
            color: #64748b;
            border: none;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
          `;
          laterBtn.onclick = () => {
            if (window.nexusToast) {
              window.nexusToast.remove(toastId);
            }
          };

          actionsDiv.appendChild(updateBtn);
          actionsDiv.appendChild(laterBtn);

          const content = toast.querySelector('.nexus-toast-content');
          if (content) {
            content.appendChild(actionsDiv);
          }
        }
      }, 100);
    }
  }

  // Handle service worker messages
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data.type === 'RELOAD_PAGE') {
        window.location.reload();
      }
    });
  }

  // Network status monitoring (integrate with offline indicator)
  let networkQuality = 'unknown';

  async function checkNetworkQuality() {
    if (!navigator.onLine) {
      networkQuality = 'offline';
      return;
    }

    try {
      const start = performance.now();
      await fetch('/manifest.json', { cache: 'no-store' });
      const duration = performance.now() - start;

      if (duration < 500) {
        networkQuality = 'fast';
      } else if (duration < 2000) {
        networkQuality = 'moderate';
      } else {
        networkQuality = 'slow';
      }
    } catch {
      networkQuality = 'offline';
    }
  }

  // Check network quality periodically
  setInterval(checkNetworkQuality, 30000);
  checkNetworkQuality();

  // Public API
  window.nexusPWA = {
    isPWA,
    isInstalled: () => isInstalled,
    canInstall: () => !!deferredPrompt,
    promptInstall,
    getNetworkQuality: () => networkQuality
  };
})();
