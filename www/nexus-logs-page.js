(function () {
  var back = document.getElementById("logs-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
})();

lucide.createIcons();

    /* Gerçek olay günlüğü: nexusEvents */
    (function () {
      var events = [];
      try { events = JSON.parse(nexusGetItem('nexusEvents') || '[]'); } catch (e) {}
      if (!Array.isArray(events)) events = [];
      events.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

      var empty = document.getElementById('logs-empty');
      var list = document.getElementById('logs-list');
      if (!events.length) {
        empty.classList.remove('hidden');
        return;
      }
      function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }
      function eventBadge(ev) {
        var t = ((ev.type || '') + ' ' + (ev.title || '') + ' ' + (ev.detail || '')).toLowerCase();
        if (/enerji|energy|priz|watt|kwh|tasarruf/.test(t)) return { icon: 'zap', bg: 'bg-amber-50 dark:bg-amber-500/15', fg: 'text-amber-500' };
        if (/güvenlik|security|alarm|uyarı|warning|hata|error|çevrimdışı|offline|kilit/.test(t)) return { icon: 'shield-alert', bg: 'bg-rose-50 dark:bg-rose-500/15', fg: 'text-rose-500' };
        if (/senaryo|scene|otomasyon|automation|zamanla|schedule/.test(t)) return { icon: 'sparkles', bg: 'bg-violet-50 dark:bg-violet-500/15', fg: 'text-violet-500' };
        if (/üye|member|ev |home|davet|aile/.test(t)) return { icon: 'home', bg: 'bg-emerald-50 dark:bg-emerald-500/15', fg: 'text-emerald-500' };
        if (ev.type === 'device') return { icon: 'plug', bg: 'bg-[#4C7DFF]/10 dark:bg-[#4C7DFF]/20', fg: 'text-[#4C7DFF]' };
        return { icon: 'activity', bg: 'bg-[#4C7DFF]/10 dark:bg-[#4C7DFF]/20', fg: 'text-[#4C7DFF]' };
      }
      list.innerHTML = events.map(function (ev) {
        var d = new Date(ev.ts);
        var when = isNaN(d.getTime()) ? '' :
          d.toLocaleDateString((window.nexusLocale || 'tr-TR'), { day: 'numeric', month: 'long' }) + ' ' +
          d.toLocaleTimeString((window.nexusLocale || 'tr-TR'), { hour: '2-digit', minute: '2-digit' });
        var b = eventBadge(ev);
        // Olay yalnız metin saklar; adı metinde geçen kayıtlı cihazın görseli gösterilir (yoksa ikon kutusu)
        var thumb = window.NX && NX.thumbForText ? NX.thumbForText((ev.title || '') + ' ' + (ev.detail || ''), 'w-10 h-10 object-contain rounded-xl') : '';
        var leading = thumb ? ('<div class="shrink-0">' + thumb + '</div>') :
          ('<div class="w-11 h-11 rounded-2xl ' + b.bg + ' ' + b.fg + ' flex items-center justify-center flex-shrink-0">' +
            '<i class="w-5 h-5" data-lucide="' + b.icon + '"></i></div>');
        return '<article class="bg-white dark:bg-slate-800 rounded-2xl p-4 flex gap-3.5 items-center" style="border:1px solid rgba(148,163,184,0.18);">' +
          leading +
          '<div class="min-w-0 flex-1">' +
          '<div class="flex items-start justify-between gap-3">' +
          '<h2 class="font-bold text-[15px] text-slate-900 dark:text-white leading-snug">' + esc(ev.title || '') + '</h2>' +
          '<span class="text-xs font-medium text-slate-400 shrink-0 whitespace-nowrap pt-0.5">' + when + '</span>' +
          '</div>' +
          (ev.detail ? '<p class="text-sm text-slate-500 dark:text-slate-300 mt-1 leading-snug">' + esc(ev.detail) + '</p>' : '') +
          '</div></article>';
      }).join('');
      lucide.createIcons();
    })();
