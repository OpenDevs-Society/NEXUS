/* NEXUS - Uzak Erişim Adresi sayfası (nexus-settings-remote.html): HA köprüsü anahtarı + geri düğmesi. */
/* --- blok 3 --- */
(function () {
        var t = document.getElementById('toggle-ha-bridge');
        if (!t) return;
        var s = document.getElementById('remote-hosts-status');
        function renderStatus() {
          if (!s) return;
          if (!t.checked) {
            s.textContent = window.nexusT ? nexusT('Köprü kapalı.', 'Bridge off.') : 'Köprü kapalı.';
            return;
          }
          var isDesk = !!window.nexusDesktop;
          s.textContent = isDesk
            ? (window.nexusT ? nexusT('Köprü açık — masaüstü uygulaması yeniden başlatılınca (tepsi çalışırken) devreye girer. Kayıtlı MQTT broker gerekir.', 'Bridge on — it starts when the desktop app restarts (tray running). A paired MQTT broker is required.') : 'Köprü açık')
            : (window.nexusT ? nexusT('Tercih açık; ancak köprü yalnız masaüstü uygulamasında ve kayıtlı MQTT broker ile çalışır.', 'Preference saved; however, the bridge only runs in the desktop app with a paired MQTT broker.') : 'Tercih açık.');
        }
        t.checked = nexusGetItem('nexusHaBridgeEnabled') === 'true';
        renderStatus();
        t.addEventListener('change', function () {
          nexusSetItem('nexusHaBridgeEnabled', t.checked ? 'true' : 'false');
          renderStatus();
        });
      })();

(function () {
  var back = document.getElementById('remote-back');
  if (back) back.addEventListener('click', function (e) {
    e.preventDefault();
    if (window.history.length > 1) window.history.back();
    else window.location.href = 'nexus-settings.html';
  });
})();
if (window.lucide) lucide.createIcons();
