/*
 * NEXUS masaüstü otomasyon çalışanı — auth.js veri erişimi uyumluluğu.
 * automation-worker.html içindeki ilk script ile aynı yerde yüklenir;
 * yönlendirme guard'ı olmadan kullanıcı önekli depolama sağlar.
 */
(function () {
  // auth.js'in veri erişim uyumluluğu (yönlendirme guard'ı olmadan):
  // anahtarlar kullanıcı önekli; oturum yoksa 'guest' öneki (auth.js ile aynı).
  var CURRENT_USER_KEY = 'nexusCurrentUser';
  function user() { return localStorage.getItem(CURRENT_USER_KEY) || 'guest'; }
  window.nexusGetItem = function (key) {
    if (key === CURRENT_USER_KEY) return localStorage.getItem(key);
    return localStorage.getItem(user() + '_' + key);
  };
  window.nexusSetItem = function (key, value) {
    if (key === CURRENT_USER_KEY) { localStorage.setItem(key, value); return; }
    localStorage.setItem(user() + '_' + key, value);
  };
  window.nexusRemoveItem = function (key) {
    if (key === CURRENT_USER_KEY) { localStorage.removeItem(key); return; }
    localStorage.removeItem(user() + '_' + key);
  };
  // Çeviri katmanı yok (arayüzsüz sayfa): metinler kaynak dilinde kayda geçer,
  // gösterim anında i18n katmanı sözlükten çevirir.
  window.nexusT = function (trText) { return trText; };
})();
