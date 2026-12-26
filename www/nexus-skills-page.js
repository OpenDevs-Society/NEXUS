(function () {
  if (typeof lucide !== 'undefined') lucide.createIcons();
  // Bazı görünümler (örn. ?type=clickrun) main içini yeniden çizer; o görünümde
  // olmayan öğeler için dinleyici atlanır, sayfa hatası fırlatılmaz.
  function on(id, type, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(type, fn);
  }
  on('skills-back', 'click', function (event) {
    event.preventDefault();
    if (history.length > 1) history.back(); else location.href = 'nexus-home.html';
  });
  on('skills-settings', 'click', function () { location.href = 'nexus-settings.html'; });
  on('quick-create-card', 'click', function () { window.toggleQuickCreate(); });
  on('configure-screen-back', 'click', function () { window.closeConfigureSheet(); });
  on('config-save', 'click', function () { window.confirmAddAutomation(); });
  on('quick-create-screen-back', 'click', function () { window.toggleQuickCreate(); });
})();
