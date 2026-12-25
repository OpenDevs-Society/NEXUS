// Gerçek AI puan sayacı: nexusAiPoints {date, used} — gün değişince 30/30'a döner
  (function () {
    var P = window.nexusPoints;
    var LIMIT = P.limit();
    var left = P.left();
    // Ne kaldığı ve ne zaman yenileneceği açık yazılır ("Günlük sıfırlama 30/30" belirsizdi)
    var T = window.nexusT || function (tr) { return tr; };
    document.getElementById('points-label').textContent = P.isPlus()
      ? T('Bu ay {0}/{1} yanıt kaldı', '{0}/{1} replies left this month').split('{0}').join(left).split('{1}').join(LIMIT)
      : T('Bugün {0}/{1} yanıt kaldı', '{0}/{1} replies left today').split('{0}').join(left).split('{1}').join(LIMIT);
    document.getElementById('points-bar').style.width = Math.round((left / LIMIT) * 100) + '%';
  })();

  // Gerçek sohbet geçmişi: nexusChatHistory (son güncellenen üstte)
  (function () {
    var list = [];
    try { list = JSON.parse(nexusGetItem('nexusChatHistory') || '[]') || []; } catch (e) {}
    list = list.filter(function (c) { return c && c.messages && c.messages.length; });
    list.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    var box = document.getElementById('chat-history-list');
    if (!list.length) {
      box.innerHTML = '<div class="nx-empty nx-empty--hero nx-menu-chat-empty bg-white p-8 rounded-3xl soft-shadow border border-gray-50 flex flex-col items-center justify-center text-center gap-2">' +
        '<div class="nx-empty__icon" aria-hidden="true"><svg class="h-7 w-7" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path d="M8 10h8M8 14h5M21 12a9 9 0 11-4.5-7.8L21 3l-1.2 4.5c.77 1.3 1.2 2.84 1.2 4.5z" stroke-linecap="round" stroke-linejoin="round"></path></svg></div>' +
        '<p class="nx-empty__title">Henüz sohbet geçmişin yok</p>' +
        '<p class="nx-empty__text">Asistanla konuşmaya başladığında sohbetlerin burada listelenir.</p>' +
        '<a href="nexus-chat.html" class="nx-empty__cta inline-flex items-center gap-1.5 mt-2"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Yeni Sohbet Başlat</a>' +
        '</div>';
      return;
    }
    var esc = function (s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    box.innerHTML = list.map(function (c) {
      return '<a href="nexus-chat.html?chat=' + encodeURIComponent(c.id) + '" class="block bg-white p-5 rounded-2xl soft-shadow border border-gray-50 active:bg-gray-50 transition-colors">' +
        '<p class="text-lg font-medium text-text-primary truncate">' + esc(c.title || 'Sohbet') + '</p>' +
        '</a>';
    }).join('');
  })();
  document.getElementById('back-button').addEventListener('click', function (event) {
    event.preventDefault();
    if (history.length > 1) history.back();
    else location.href = 'nexus-home.html';
  });
