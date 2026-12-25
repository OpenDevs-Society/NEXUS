(function () {
  if (typeof lucide !== 'undefined') lucide.createIcons();
  document.getElementById('skills-back').addEventListener('click', function (event) {
    event.preventDefault();
    if (history.length > 1) history.back(); else location.href = 'nexus-home.html';
  });
  document.getElementById('skills-settings').addEventListener('click', function () { location.href = 'nexus-settings.html'; });
  document.getElementById('quick-create-card').addEventListener('click', function () { window.toggleQuickCreate(); });
  document.getElementById('configure-screen-back').addEventListener('click', function () { window.closeConfigureSheet(); });
  document.getElementById('config-save').addEventListener('click', function () { window.confirmAddAutomation(); });
  document.getElementById('quick-create-screen-back').addEventListener('click', function () { window.toggleQuickCreate(); });
})();
