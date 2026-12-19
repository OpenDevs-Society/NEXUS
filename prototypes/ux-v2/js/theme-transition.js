/**
 * NEXUS Theme Transition
 * Smooth dark/light mode transition with animation
 */
(function () {
  if (typeof window === 'undefined' || window.nexusThemeTransition) return;

  const style = document.createElement('style');
  style.textContent = `
    /* Theme transition animation */
    html.theme-transitioning,
    html.theme-transitioning *,
    html.theme-transitioning *::before,
    html.theme-transitioning *::after {
      transition: background-color 0.3s ease,
                  color 0.3s ease,
                  border-color 0.3s ease,
                  box-shadow 0.3s ease !important;
    }

    /* Theme toggle animation overlay */
    #theme-transition-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 10001;
      display: none;
    }

    #theme-transition-overlay.active {
      display: block;
      animation: themeReveal 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes themeReveal {
      0% {
        clip-path: circle(0% at var(--reveal-x, 50%) var(--reveal-y, 50%));
        opacity: 1;
      }
      100% {
        clip-path: circle(150% at var(--reveal-x, 50%) var(--reveal-y, 50%));
        opacity: 1;
      }
    }

    html.dark #theme-transition-overlay {
      background: #0f172a;
    }

    html:not(.dark) #theme-transition-overlay {
      background: #ffffff;
    }

    /* Theme toggle button enhancement */
    .theme-toggle-btn {
      position: relative;
      overflow: hidden;
    }

    .theme-toggle-btn::before {
      content: '';
      position: absolute;
      inset: -50%;
      background: radial-gradient(circle, rgba(76, 125, 255, 0.3) 0%, transparent 70%);
      opacity: 0;
      transition: opacity 0.3s;
      pointer-events: none;
    }

    .theme-toggle-btn:active::before {
      opacity: 1;
      animation: ripple 0.6s ease-out;
    }

    @keyframes ripple {
      0% {
        transform: scale(0);
        opacity: 1;
      }
      100% {
        transform: scale(1);
        opacity: 0;
      }
    }

    /* Icon rotation animation */
    .theme-toggle-icon {
      transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    }

    html.dark .theme-toggle-icon {
      transform: rotate(180deg);
    }

    /* Respect reduced motion preference */
    @media (prefers-reduced-motion: reduce) {
      html.theme-transitioning,
      html.theme-transitioning *,
      html.theme-transitioning *::before,
      html.theme-transitioning *::after {
        transition: none !important;
      }

      #theme-transition-overlay.active {
        animation: none;
        display: none;
      }

      .theme-toggle-icon {
        transition: none;
      }
    }
  `;

  let overlay = null;
  let isTransitioning = false;

  function createOverlay() {
    overlay = document.createElement('div');
    overlay.id = 'theme-transition-overlay';
    return overlay;
  }

  function getClickPosition(event) {
    if (event) {
      return {
        x: (event.clientX / window.innerWidth) * 100,
        y: (event.clientY / window.innerHeight) * 100
      };
    }
    // Default to center if no event
    return { x: 50, y: 50 };
  }

  function animateTransition(clickEvent) {
    if (isTransitioning) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      // Skip animation
      return;
    }

    isTransitioning = true;

    // Get click position
    const pos = getClickPosition(clickEvent);

    // Set CSS variables for reveal center
    overlay.style.setProperty('--reveal-x', `${pos.x}%`);
    overlay.style.setProperty('--reveal-y', `${pos.y}%`);

    // Add transitioning class
    document.documentElement.classList.add('theme-transitioning');

    // Start overlay animation
    overlay.classList.add('active');

    // Remove classes after animation
    setTimeout(() => {
      overlay.classList.remove('active');
      document.documentElement.classList.remove('theme-transitioning');
      isTransitioning = false;
    }, 600);
  }

  function wrapThemeToggles() {
    // Find all theme toggle buttons
    const toggles = document.querySelectorAll('[data-theme-toggle], .theme-toggle, #theme-toggle');

    toggles.forEach(toggle => {
      // Skip if already wrapped
      if (toggle.dataset.themeWrapped) return;

      toggle.dataset.themeWrapped = 'true';

      // Store original click handler
      const originalClick = toggle.onclick;

      toggle.onclick = function(e) {
        // Animate first
        animateTransition(e);

        // Then execute original handler
        setTimeout(() => {
          if (originalClick) {
            originalClick.call(this, e);
          } else {
            // Default toggle
            document.documentElement.classList.toggle('dark');

            // Save preference
            const isDark = document.documentElement.classList.contains('dark');
            try {
              localStorage.setItem('nexusTheme', isDark ? 'dark' : 'light');
            } catch (err) {}
          }

          // Update icon if exists
          const icon = this.querySelector('.theme-toggle-icon, svg, i');
          if (icon) {
            icon.style.transform = document.documentElement.classList.contains('dark')
              ? 'rotate(180deg)'
              : 'rotate(0deg)';
          }
        }, 50);

        return false;
      };
    });
  }

  // Enhanced toggle function
  function toggle(event) {
    animateTransition(event);

    setTimeout(() => {
      const isDark = document.documentElement.classList.contains('dark');
      document.documentElement.classList.toggle('dark');

      const newTheme = !isDark ? 'dark' : 'light';

      try {
        localStorage.setItem('nexusTheme', newTheme);
      } catch (err) {}

      // Dispatch event for other components
      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme: newTheme, isDark: !isDark }
      }));

      if (window.nexusToast) {
        window.nexusToast.info(
          `${!isDark ? 'Karanlık' : 'Aydınlık'} mod aktif`,
          'Tema Değişti',
          2000
        );
      }
    }, 50);
  }

  function setTheme(theme, event) {
    const isDark = theme === 'dark';
    const currentlyDark = document.documentElement.classList.contains('dark');

    if (isDark === currentlyDark) return;

    animateTransition(event);

    setTimeout(() => {
      document.documentElement.classList.toggle('dark', isDark);

      try {
        localStorage.setItem('nexusTheme', theme);
      } catch (err) {}

      window.dispatchEvent(new CustomEvent('themechange', {
        detail: { theme, isDark }
      }));
    }, 50);
  }

  function getCurrentTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  // Initialize
  function init() {
    document.head.appendChild(style);
    overlay = createOverlay();
    document.body.appendChild(overlay);

    // Wrap existing theme toggles
    wrapThemeToggles();

    // Re-wrap on DOM changes (for dynamically added toggles)
    const observer = new MutationObserver(() => {
      wrapThemeToggles();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Extend existing nexusTheme or create new
  if (window.nexusTheme) {
    const originalToggle = window.nexusTheme.toggle;
    window.nexusTheme.toggle = function(event) {
      animateTransition(event);
      setTimeout(() => originalToggle.call(this), 50);
    };
  } else {
    window.nexusTheme = {
      toggle,
      setTheme,
      getCurrentTheme,
      isDark: () => document.documentElement.classList.contains('dark')
    };
  }

  // Public API
  window.nexusThemeTransition = {
    animate: animateTransition,
    toggle,
    setTheme
  };
})();
