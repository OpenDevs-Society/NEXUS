/* Sunucu bildirimi (FCM): yalnız mobil uygulamada gösterilir. "Açık" yalnızca token sunucuya
       gerçekten kaydedildiyse yazar; yapılandırma yoksa dürüstçe "yapılandırılmadı" der. */
    (function () {
      var HC = window.nexusHouseholdCloud;
      var section = document.getElementById('push-section');
      var toggle = document.getElementById('push-toggle');
      var text = document.getElementById('push-text');
      if (!HC || !section) return;
      function paint(s) {
        // Yapılandırılmamış kanalda kullanıcının yapabileceği bir şey yoktur
        // (yalnız proje sahibi Firebase ayarını ekleyebilir); boşuna çalışan
        // bir açma düğmesi göstermek yerine bölüm gizlenir (yeni kullanıcı kuralı).
        if (s.state === 'unsupported' || s.state === 'not-configured') { section.classList.add('hidden'); return; }
        section.classList.remove('hidden');
        text.textContent = s.text;
        toggle.checked = s.state === 'registered';
        toggle.disabled = !(s.state === 'off' || s.state === 'registered' || s.state === 'denied' || s.state === 'not-configured');
      }
      function refresh() { HC.pushStatus().then(paint); }
      toggle.addEventListener('change', function () {
        toggle.disabled = true;
        text.textContent = 'Bekleniyor…';
        (toggle.checked ? HC.enablePush() : HC.disablePush()).then(paint, refresh);
      });
      window.addEventListener('nexusPushState', refresh);
      refresh();
    })();

    (function () {
      var input = document.getElementById('notif-search');
      var clearBtn = document.getElementById('notif-search-clear');
      var empty = document.getElementById('notif-search-empty');
      var jumpBar = document.getElementById('notif-jump');
      var main = document.querySelector('main');
      var masonry = document.querySelector('.nx-notif-masonry');
      var activeSec = 'all';
      if (jumpBar) {
        jumpBar.addEventListener('click', function (e) {
          var btn = e.target.closest ? e.target.closest('button[data-filter]') : null;
          if (!btn) return;
          activeSec = btn.getAttribute('data-filter') || 'all';
          jumpBar.querySelectorAll('button').forEach(function (b) {
            var on = b === btn;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
          });
          applySearch();
          if (window.nexusSyncPaneNav) window.nexusSyncPaneNav();
          if (jumpBar.scrollWidth > jumpBar.clientWidth && typeof jumpBar.scrollTo === 'function') {
            jumpBar.scrollTo({ left: Math.max(0, btn.offsetLeft - (jumpBar.clientWidth - btn.offsetWidth) / 2), behavior: 'smooth' });
          }
        });
      }
      if (!input || !main) return;
      function norm(s) { return String(s || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(); }
      function syncClear() {
        if (!clearBtn) return;
        var has = !!input.value;
        clearBtn.classList.toggle('hidden', !has);
        clearBtn.classList.toggle('flex', has);
      }
      function applySearch() {
        var q = norm(input.value);
        var shown = 0;
        var topMaster = main.querySelector(':scope > section:nth-of-type(1)');
        if (topMaster) {
          var mOk = !q || norm(topMaster.textContent).indexOf(q) !== -1;
          topMaster.style.display = mOk ? '' : 'none';
          if (mOk) shown++;
        }
        main.querySelectorAll('[id^="notif-sec-"]').forEach(function (grp) {
          var catOk = !!q || activeSec === 'all' || grp.id === activeSec;
          var rows = grp.querySelectorAll('.notification-row, .channel-row');
          var any = false;
          if (rows.length) {
            rows.forEach(function (row) {
              var ok = catOk && (!q || norm(row.textContent).indexOf(q) !== -1);
              row.style.display = ok ? '' : 'none';
              if (ok) any = true;
            });
            grp.querySelectorAll('section > div[class*="h-[1px]"]').forEach(function (d) { d.style.display = q ? 'none' : ''; });
          } else {
            any = catOk && (!q || norm(grp.textContent).indexOf(q) !== -1);
          }
          grp.classList.toggle('nx-cat-hidden', !any);
          grp.style.display = any ? '' : 'none';
          if (any) shown++;
        });
        if (masonry) {
          masonry.classList.toggle('nx-notif-single', !q && activeSec !== 'all');
          masonry.classList.toggle('nx-cat-hidden', !q && activeSec === 'notif-sec-channels');
        }
        if (jumpBar) jumpBar.classList.toggle('hidden', !!q);
        if (empty) empty.classList.toggle('hidden', !q || shown > 0);
      }
      input.addEventListener('input', function () { applySearch(); syncClear(); });
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          input.value = '';
          applySearch();
          syncClear();
          input.focus();
        });
      }
      syncClear();
    })();

    document.getElementById('instant-notifications-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-settings.html';
    });
