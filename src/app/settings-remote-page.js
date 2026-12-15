/* NEXUS - Uzak Erişim Adresi sayfası (nexus-settings-remote.html): HA köprüsü anahtarı + geri düğmesi. */
/* --- blok 3 --- */
(function () {
        var t = document.getElementById('toggle-ha-bridge');
        if (!t) return;
        t.checked = nexusGetItem('nexusHaBridgeEnabled') === 'true';
        t.addEventListener('change', function () {
          nexusSetItem('nexusHaBridgeEnabled', t.checked ? 'true' : 'false');
          var s = document.getElementById('remote-hosts-status');
          if (s) s.textContent = t.checked
            ? (window.nexusT ? nexusT('Köprü açık — masaüstü uygulaması yeniden başlatılınca (tepsi çalışırken) devreye girer. Kayıtlı MQTT broker gerekir.', 'Bridge on — it starts when the desktop app restarts (tray running). A paired MQTT broker is required.') : 'Köprü açık')
            : (window.nexusT ? nexusT('Köprü kapalı.', 'Bridge off.') : 'Köprü kapalı.');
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
