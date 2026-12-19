/**
 * NEXUS Page Transitions
 * Smooth page transitions with fade/slide effects
 */
(function () {
  if (typeof window === 'undefined' || window.nexusPageTransitions) return;

  const TRANSITION_DURATION = 250; // ms
  let isTransitioning = false;

  const style = document.createElement('style');
  style.textContent = `
    /* Page transition styles */
    body {
      transition: opacity ${TRANSITION_DURATION}ms ease-out;
    }

    body.page-transitioning-out {
      opacity: 0;
    }

    body.page-transitioning-in {
      animation: pageTransitionIn ${TRANSITION_DURATION}ms ease-out;
    }

    @keyframes pageTransitionIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Disable transitions for users who prefer reduced motion */
    @media (prefers-reduced-motion: reduce) {
      body {
        transition: none !important;
      }

      body.page-transitioning-in {
        animation: none !important;
      }

      .page-transitioning-out {
        opacity: 1 !important;
      }
    }

    /* Loading indicator during transition */
    #page-transition-loader {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg,
        var(--nx-accent, #4C7DFF) 0%,
        #22D3EE 50%,
        var(--nx-accent, #4C7DFF) 100%);
      background-size: 200% 100%;
      z-index: 9999;
      opacity: 0;
      transition: opacity 0.2s;
      animation: shimmer 1.5s linear infinite;
    }

    #page-transition-loader.active {
      opacity: 1;
    }

    @keyframes shimmer {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #page-transition-loader {
        animation: none;
        background: var(--nx-accent, #4C7DFF);
      }
    }
  `;

  // Create loading indicator
  const loader = document.createElement('div');
  loader.id = 'page-transition-loader';

  function navigate(url, options = {}) {
    if (isTransitioning) return;

    // Check if it's the same page
    if (url === window.location.href || url === window.location.pathname) {
      return;
    }

    isTransitioning = true;

    // Show loader
    loader.classList.add('active');

    // Start transition out
    document.body.classList.add('page-transitioning-out');

    setTimeout(() => {
      // Navigate to new page
      if (options.replace) {
        window.location.replace(url);
      } else {
        window.location.href = url;
      }
    }, TRANSITION_DURATION);
  }

  function handleLinkClick(e) {
    const link = e.target.closest('a');
    if (!link) return;

    // Skip if:
    // - External link
    // - Has target attribute
    // - Has download attribute
    // - Is a hash link
    // - Modifier key pressed
    // - Right click
    if (
      link.hostname !== window.location.hostname ||
      link.target ||
      link.hasAttribute('download') ||
      link.getAttribute('href')?.startsWith('#') ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    // Skip if link has data-no-transition attribute
    if (link.hasAttribute('data-no-transition')) return;

    // Prevent default and use our transition
    e.preventDefault();
    navigate(href);
  }

  function handlePageLoad() {
    // Page is loading, show transition in
    document.body.classList.add('page-transitioning-in');

    setTimeout(() => {
      document.body.classList.remove('page-transitioning-in');
      loader.classList.remove('active');
      isTransitioning = false;
    }, TRANSITION_DURATION);
  }

  // Handle browser back/forward
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      // Page is from cache (back/forward button)
      handlePageLoad();
    }
  });

  // Initialize
  function init() {
    document.head.appendChild(style);
    document.body.appendChild(loader);

    // Handle page load transition
    handlePageLoad();

    // Intercept clicks on links
    document.addEventListener('click', handleLinkClick);

    // Listen to history changes
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(this, args);
      handlePageLoad();
    };

    history.replaceState = function (...args) {
      originalReplaceState.apply(this, args);
      handlePageLoad();
    };

    window.addEventListener('popstate', handlePageLoad);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusPageTransitions = {
    navigate,
    isTransitioning: () => isTransitioning
  };
})();
