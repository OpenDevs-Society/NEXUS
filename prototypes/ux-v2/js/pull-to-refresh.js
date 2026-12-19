/**
 * NEXUS Enhanced Pull-to-Refresh
 * Smooth pull-to-refresh with haptic feedback and better UX
 */
(function () {
  if (typeof window === 'undefined' || window.nexusPullToRefresh) return;

  let isPulling = false;
  let startY = 0;
  let currentY = 0;
  let pullDistance = 0;
  const threshold = 80; // px to trigger refresh
  const maxPull = 120; // max visual pull distance

  let indicator = null;
  let icon = null;
  let text = null;

  const style = document.createElement('style');
  style.textContent = `
    #nexus-ptr-enhanced {
      position: fixed;
      top: 0;
      left: 50%;
      transform: translateX(-50%) translateY(-100px);
      z-index: 9996;
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      padding: 12px 20px;
      border-radius: 24px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      pointer-events: none;
    }

    html.dark #nexus-ptr-enhanced {
      background: rgba(30, 41, 59, 0.95);
      border: 1px solid rgba(148, 163, 184, 0.2);
    }

    #nexus-ptr-enhanced.visible {
      transform: translateX(-50%) translateY(16px);
    }

    #nexus-ptr-enhanced .ptr-icon {
      width: 20px;
      height: 20px;
      color: var(--nx-accent, #4C7DFF);
      transition: transform 0.3s;
    }

    #nexus-ptr-enhanced .ptr-icon.spinning {
      animation: spin 1s linear infinite;
    }

    #nexus-ptr-enhanced .ptr-icon.ready {
      transform: rotate(180deg);
    }

    #nexus-ptr-enhanced .ptr-text {
      font-size: 13px;
      font-weight: 600;
      color: #0f172a;
      white-space: nowrap;
    }

    html.dark #nexus-ptr-enhanced .ptr-text {
      color: #f1f5f9;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* Prevent overscroll during pull */
    body.ptr-pulling {
      overscroll-behavior-y: contain;
    }

    @media (prefers-reduced-motion: reduce) {
      #nexus-ptr-enhanced {
        transition: none;
      }

      #nexus-ptr-enhanced .ptr-icon.spinning {
        animation: none;
      }
    }
  `;

  function createIndicator() {
    indicator = document.createElement('div');
    indicator.id = 'nexus-ptr-enhanced';
    indicator.innerHTML = `
      <svg class="ptr-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M12 5v14M19 12l-7 7-7-7"/>
      </svg>
      <span class="ptr-text">Yenilemek için çekin</span>
    `;

    icon = indicator.querySelector('.ptr-icon');
    text = indicator.querySelector('.ptr-text');

    return indicator;
  }

  function updateIndicator(distance) {
    if (!indicator) return;

    const progress = Math.min(distance / threshold, 1);
    const isReady = distance >= threshold;

    // Update icon rotation
    if (distance > 0) {
      icon.style.transform = `rotate(${progress * 180}deg)`;
    }

    // Update text
    if (isReady) {
      text.textContent = 'Bırakın ve yenileyin';
      icon.classList.add('ready');
    } else {
      text.textContent = 'Yenilemek için çekin';
      icon.classList.remove('ready');
    }

    // Show/hide indicator
    if (distance > 20) {
      indicator.classList.add('visible');
    } else {
      indicator.classList.remove('visible');
    }
  }

  function triggerHaptic() {
    // Haptic feedback for mobile devices
    if (window.navigator && navigator.vibrate) {
      navigator.vibrate(10);
    }

    // Capacitor haptic
    if (window.Capacitor?.Plugins?.Haptics) {
      Capacitor.Plugins.Haptics.impact({ style: 'light' });
    }
  }

  async function refresh() {
    if (!indicator) return;

    // Show spinning state
    icon.classList.add('spinning');
    icon.classList.remove('ready');
    text.textContent = 'Yenileniyor...';

    triggerHaptic();

    // Call refresh handlers
    const handlers = window.nexusPullToRefresh?.handlers || [];

    try {
      await Promise.all(handlers.map(fn => fn()));

      // Success feedback
      if (window.nexusToast) {
        window.nexusToast.success('Sayfa yenilendi', 'Yenileme', 2000);
      }
    } catch (error) {
      console.error('Refresh error:', error);

      if (window.nexusToast) {
        window.nexusToast.error('Yenileme başarısız', 'Hata');
      }
    }

    // Hide indicator
    setTimeout(() => {
      indicator.classList.remove('visible');
      icon.classList.remove('spinning');
      isPulling = false;
      pullDistance = 0;
      document.body.classList.remove('ptr-pulling');
    }, 300);
  }

  function handleTouchStart(e) {
    // Only trigger at top of page
    if (window.scrollY > 10) return;

    // Skip if in input or scrollable element
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.target.closest('[data-no-ptr]')) return;

    startY = e.touches[0].clientY;
    isPulling = true;
    document.body.classList.add('ptr-pulling');
  }

  function handleTouchMove(e) {
    if (!isPulling || window.scrollY > 10) return;

    currentY = e.touches[0].clientY;
    pullDistance = Math.max(0, currentY - startY);

    // Limit pull distance with resistance
    const resistance = 0.5;
    const visualDistance = Math.min(pullDistance * resistance, maxPull);

    updateIndicator(visualDistance);

    // Prevent default scrolling if pulling
    if (pullDistance > 0) {
      e.preventDefault();
    }
  }

  function handleTouchEnd() {
    if (!isPulling) return;

    const shouldRefresh = pullDistance >= threshold;

    if (shouldRefresh) {
      refresh();
    } else {
      // Reset
      indicator.classList.remove('visible');
      isPulling = false;
      pullDistance = 0;
      document.body.classList.remove('ptr-pulling');
    }
  }

  // Mouse support for desktop testing
  let isMouseDown = false;

  function handleMouseDown(e) {
    if (window.scrollY > 10) return;
    if (e.button !== 0) return; // Only left click

    startY = e.clientY;
    isMouseDown = true;
    document.body.classList.add('ptr-pulling');
  }

  function handleMouseMove(e) {
    if (!isMouseDown || window.scrollY > 10) return;

    currentY = e.clientY;
    pullDistance = Math.max(0, currentY - startY);

    const resistance = 0.5;
    const visualDistance = Math.min(pullDistance * resistance, maxPull);

    updateIndicator(visualDistance);
  }

  function handleMouseUp() {
    if (!isMouseDown) return;

    const shouldRefresh = pullDistance >= threshold;

    if (shouldRefresh) {
      refresh();
    } else {
      indicator.classList.remove('visible');
      pullDistance = 0;
      document.body.classList.remove('ptr-pulling');
    }

    isMouseDown = false;
  }

  // Initialize
  function init() {
    document.head.appendChild(style);
    indicator = createIndicator();
    document.body.appendChild(indicator);

    // Touch events
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);

    // Mouse events (for desktop testing)
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    // Default refresh handlers
    const defaultHandlers = [
      async () => {
        // Refresh devices
        if (window.nexusDeviceControls?.refreshAll) {
          await window.nexusDeviceControls.refreshAll();
        }
      },
      async () => {
        // Refresh cloud data
        if (window.nexusCloud?.sync) {
          await window.nexusCloud.sync();
        }
      }
    ];

    window.nexusPullToRefresh = {
      handlers: defaultHandlers,
      addHandler: (fn) => {
        if (typeof fn === 'function') {
          window.nexusPullToRefresh.handlers.push(fn);
        }
      },
      removeHandler: (fn) => {
        const index = window.nexusPullToRefresh.handlers.indexOf(fn);
        if (index > -1) {
          window.nexusPullToRefresh.handlers.splice(index, 1);
        }
      },
      trigger: refresh
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
