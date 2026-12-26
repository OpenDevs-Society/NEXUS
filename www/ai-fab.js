/**
 * NEXUS AI Floating Action Button
 * Her ana sayfaya dahil edilir: <script src="ai-fab.js"></script>
 * Chat, login, onboarding ve tarama sayfalarinda gosterilmez.
 */
(function () {
  // Ana sayfa ve Akıllı sekmesinde üstte zaten "Nasıl yardımcı olabilirim?" giriş çubuğu var;
  // ikinci bir AI giriş noktası (yüzen N) kafa karıştırıyor ve içerikle çakışıyordu.
  var EXCLUDE_PAGES = ['nexus-chat.html', 'nexus-login.html', 'nexus-onboarding.html', 'nexus-scan.html', 'nexus-map.html', 'nexus-home.html', 'nexus-smart.html', 'nexus-register.html', 'nexus-forgot-password.html', 'nexus-device.html', 'nexus-pair.html', 'nexus-plus.html', 'nexus-energy.html', 'nexus-energy-strategy.html', 'nexus-instant-notifications.html', 'nexus-settings.html', 'nexus-home-network.html', 'nexus-homekit.html', 'nexus-skills.html', 'nexus-menu.html', 'nexus-program.html', 'nexus-dnd.html', 'nexus-profile.html', 'nexus-user-info.html'];
  if (EXCLUDE_PAGES.some(function (page) { return location.href.includes(page); })) return;

  var fab = document.createElement('button');
  fab.className = 'nexus-ai-fab';
  fab.setAttribute('aria-label', 'NEXUS AI Asistan');
  fab.setAttribute('title', 'NEXUS AI Asistan');
  fab.innerHTML = [
    '<div class="fab-logo-wrap">',
    '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="NEXUS logo" role="img" class="nx-fab-logo">',
    '<defs>',
    '<linearGradient id="nxlogo-fab" x1="3" y1="2" x2="29" y2="30" gradientUnits="userSpaceOnUse">',
    '<stop stop-color="#8b7bff"/><stop offset="0.55" stop-color="#5b8dff"/><stop offset="1" stop-color="#8b7bff"/>',
    '</linearGradient>',
    '<linearGradient id="nxsheen-fab" x1="16" y1="0" x2="16" y2="16" gradientUnits="userSpaceOnUse">',
    '<stop stop-color="#ffffff" stop-opacity="0.30"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>',
    '</linearGradient>',
    '</defs>',
    '<rect x="0" y="0" width="32" height="32" rx="9" fill="url(#nxlogo-fab)"/>',
    '<rect x="0" y="0" width="32" height="32" rx="9" fill="url(#nxsheen-fab)"/>',
    '<rect x="1.5" y="1.5" width="29" height="29" rx="8.5" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="0.75"/>',
    '<path d="M10.5 22.5V10.5L21.5 22.5V10.5" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    '</svg>',
    '</div>',
    '<span class="fab-label">NEXUS AI</span>'
  ].join('');

  function checkNav() {
    var nav = document.querySelector('nav[data-purpose="bottom-nav"], nav.fixed.bottom-0, nav.fixed');
    if (!nav) fab.classList.add('no-nav');
  }

  fab.addEventListener('click', function () {
    if (fab.classList.contains('docked')) {
      undock();
      return;
    }
    var pageName = window.location.pathname.split('/').pop() || 'nexus-home.html';
    window.location.href = 'nexus-chat.html?from=' + encodeURIComponent(pageName);
  });

  var dockTimer = null;
  function scheduleDock() {
    clearTimeout(dockTimer);
    dockTimer = setTimeout(function () {
      fab.classList.add('docked');
    }, 2600);
  }

  function undock() {
    fab.classList.remove('docked');
    scheduleDock();
  }

  window.addEventListener('scroll', undock, { passive: true });
  document.addEventListener('touchstart', function (event) {
    if (event.target !== fab && !fab.contains(event.target)) undock();
  }, { passive: true });

  // Sayfanın altında sabit duran bir aksiyon butonu/alt bar varsa FAB onun üstüne çıkar;
  // listelerin son satırı da FAB'ın altında kalmasın diye içeriğin sonuna boşluk bırakılır.
  function avoidOverlap() {
    var maxH = 0;
    Array.prototype.forEach.call(document.body.querySelectorAll('footer, div, section, nav'), function (el) {
      if (el === fab || fab.contains(el)) return;
      var cs = window.getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      var r = el.getBoundingClientRect();
      if (r.height <= 0 || r.height > window.innerHeight * 0.5) return;
      if (Math.abs(window.innerHeight - r.bottom) > 2) return; // yalnızca alta yapışık öğeler
      if (r.width < window.innerWidth * 0.6) return;
      maxH = Math.max(maxH, r.height);
    });
    if (maxH > 0) fab.style.bottom = Math.round(maxH + 16) + 'px';
    var main = document.querySelector('main');
    if (main) {
      var pb = parseFloat(window.getComputedStyle(main).paddingBottom) || 0;
      var need = (maxH > 0 ? maxH : 0) + 64;
      if (pb < need) main.style.paddingBottom = need + 'px';
    }
  }

  function addToPage() {
    document.body.appendChild(fab);
    checkNav();
    avoidOverlap();
    setTimeout(avoidOverlap, 600);

    var pulsed = false;
    try {
      pulsed = sessionStorage.getItem('nexusFabPulsed') === '1';
    } catch (error) {}

    if (!pulsed) {
      try {
        sessionStorage.setItem('nexusFabPulsed', '1');
      } catch (error) {}

      setTimeout(function () {
        fab.classList.add('pulse');
        fab.classList.add('show-label');
        setTimeout(function () {
          fab.classList.remove('pulse');
          fab.classList.remove('show-label');
        }, 2500);
      }, 1500);
    }

    scheduleDock();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addToPage);
  } else {
    addToPage();
  }
})();
