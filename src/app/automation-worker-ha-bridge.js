/*
 * NEXUS masaüstü otomasyon çalışanı — Home Assistant MQTT köprüsü.
 * automation-engine.js sonrasında yüklenir; başlatma hatası otomasyonları etkilemez.
 */
(function () {
  // Home Assistant köprüsü: Ayarlar'da açık + kayıtlı MQTT broker varsa başlat.
  // Tepsi çalışanı kalıcı oturumu tutar; hata olursa sessizce vazgeçer (otomasyonlar etkilenmez).
  try {
    if (window.nexusGetItem("nexusHaBridgeEnabled") !== "true") return;
    if (!window.nexusLan || !window.nexusLan.ha || !window.NX) return;
    var devices = window.NX.readDevices ? window.NX.readDevices() : [];
    if (!devices.some(function (d) { return d && String(d.protocol || "") === "mqtt"; })) return;
    window.nexusLan.ha.bridgeFromDevices(devices);
  } catch (e) {}
})();
