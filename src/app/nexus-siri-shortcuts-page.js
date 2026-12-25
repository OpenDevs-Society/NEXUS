var siriLogo = document.querySelector('img[data-siri-logo-fallback]');
    if (siriLogo) siriLogo.addEventListener('error', function () {
      var fallback = document.createElement('div');
      fallback.className = 'w-16 h-16 rounded-full bg-gradient-to-br from-[#4C7DFF] via-[#22D3EE] to-[#FF4FD8] flex items-center justify-center text-white font-extrabold text-2xl shadow-lg';
      fallback.textContent = 'S';
      siriLogo.replaceWith(fallback);
    }, { once: true });
    document.getElementById('siri-back').addEventListener('click', function () {
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('siri-guide-panel').addEventListener('click', function (event) { event.stopPropagation(); });
    document.querySelector('.nx-full-back').addEventListener('click', function () { closeSiriGuide(); });
    document.getElementById('siri-copy-btn').addEventListener('click', copySiriLink);
    document.addEventListener('DOMContentLoaded', function() {
      const clickruns = readAndNormalizeItems('nexusCustomClickRun', 'clickrun');
      const scenarioList = document.getElementById('scenario-list');

      if (!clickruns || clickruns.length === 0) {
        scenarioList.innerHTML = `
          <div class="nx-empty bg-white rounded-[1.5rem] shadow-sm">
            <div class="nx-empty__icon"><i data-lucide="zap"></i></div>
            <p class="nx-empty__title">Senaryo Bulunamadı</p>
            <p class="nx-empty__text">Siri'ye ekleyebilmek için önce uygulamanızda yeni bir "Tıkla ve Çalıştır" senaryosu oluşturmalısınız.</p>
            <a class="nx-empty__cta inline-flex items-center gap-1.5" href="nexus-smart.html?tab=tab-clickrun"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>Senaryo Oluştur</a>
          </div>
        `;
        lucide.createIcons();
        return;
      }

      // Kestirme yalnız iPhone uygulamasında kurulabilir; başka yerde liste görünür ama eklenemez (sahte "+" yok).
      const onIos = isIosApp();
      document.getElementById('siri-platform-note').classList.toggle('hidden', onIos);

      clickruns.forEach((scenario) => {
        const scenarioElement = document.createElement('div');
        scenarioElement.className = "bg-white rounded-3xl p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex items-center justify-between" + (onIos ? " cursor-pointer active:scale-[0.98] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] group" : "");
        if (onIos) {
          scenarioElement.setAttribute('role', 'button');
          scenarioElement.tabIndex = 0;
          scenarioElement.addEventListener('click', () => openSiriGuide(scenario));
          scenarioElement.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSiriGuide(scenario); } });
        }

        // Use data.js helper functions
        const accent = window.getCardAccentClasses ? window.getCardAccentClasses(scenario.icon) : {wrap: 'bg-slate-100 text-slate-600'};
        let svg = '';
        if (window.getCardIconSvg) {
          svg = window.getCardIconSvg(scenario.icon);
        }

        // Fallback for svg if it doesn't return proper string
        if (!svg || !svg.includes('<svg')) {
          svg = '<i data-lucide="'+scenario.icon+'" class="w-6 h-6"></i>';
        }

        scenarioElement.innerHTML = `
          <div class="flex items-center gap-4 w-full overflow-hidden">
            <div class="w-14 h-14 rounded-2xl ${accent.wrap} flex items-center justify-center shrink-0">
              ${svg}
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="font-bold text-slate-900 text-[16px] group-active:text-[#4C7DFF] transition-colors truncate">${escSiri(scenario.title)}</h3>
              <p class="text-[13px] text-slate-500 mt-0.5 truncate">${escSiri(scenario.desc)}</p>
            </div>
          </div>
          ${onIos ? `<div class="w-10 h-10 ml-3 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center shrink-0 group-active:bg-blue-50 group-active:text-[#4C7DFF] transition-colors">
            <i class="w-5 h-5" data-lucide="plus"></i>
          </div>` : ''}
        `;

        scenarioList.appendChild(scenarioElement);
      });

      lucide.createIcons();
    });

    // Siri: iPhone'daki Kestirmeler uygulamasında "URL'leri Aç" eylemiyle nexus://run/<kimlik> açılır;
    // cloud-sync.js bağlantıyı yakalar, ana ekran (data.js runLinkedItem) senaryoyu NX.runItem ile çalıştırır.
    function isIosApp() {
      try { return !!(window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === 'ios'); } catch (e) { return false; }
    }
    var siriLink = '';
    function openSiriGuide(scenario) {
      siriLink = 'nexus://run/' + encodeURIComponent(scenario.id);
      var T = window.nexusT || function (tr) { return tr; };
      document.getElementById('siri-guide-lead').textContent = scenario.title;
      document.getElementById('siri-guide-link').textContent = siriLink;
      document.getElementById('siri-copy-btn').textContent = T('Kopyala', 'Copy');
      document.getElementById('siri-guide-say').textContent = T(
        'Kestirmenin adı Siri komutun olur. Örneğin "' + scenario.title + '" adını verirsen "Hey Siri, ' + scenario.title + '" demen yeterli.',
        'The shortcut name becomes your Siri phrase. Name it "' + scenario.title + '" and just say "Hey Siri, ' + scenario.title + '".');
      document.getElementById('siri-guide').classList.remove('hidden');
    }
    function closeSiriGuide() { document.getElementById('siri-guide').classList.add('hidden'); }
    function copySiriLink() {
      var btn = document.getElementById('siri-copy-btn');
      var T = window.nexusT || function (tr) { return tr; };
      var done = function (ok) { btn.textContent = ok ? T('Kopyalandı', 'Copied') : T('Kopyalanamadı', 'Copy failed'); };
      try { navigator.clipboard.writeText(siriLink).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
    }
    function escSiri(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
