(function () {
  var back = document.getElementById("smart-app-back");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = "nexus-smart.html";
    });
  }
})();

(function () {
      var params = new URLSearchParams(window.location.search);
      var id = (params.get('id') || '').trim();
      var template = typeof window.getSmartPromptById === 'function' ? window.getSmartPromptById(id) : null;
      // Tanınmayan kimlikte sessiz yönlendirme yerine boş durum + geri bağlantısı göster.
      if (!template) {
        var mainEl = document.querySelector('main');
        var headerEl = mainEl.querySelector('header');
        Array.prototype.forEach.call(mainEl.children, function (child) {
          if (child !== headerEl) { child.classList.add('hidden'); }
        });
        document.getElementById('smart-detail-title').textContent = 'Bulunamadı';
        var empty = document.createElement('section');
        empty.className = 'nx-empty nx-empty--page nx-empty--hero';
        empty.innerHTML = '<div class="nx-empty__icon" aria-hidden="true"><svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/></svg></div>' +
          '<h2 class="nx-empty__title">Bu akıllı uygulama bulunamadı</h2>' +
          '<p class="nx-empty__text">Bağlantı eksik veya geçersiz olabilir. Listeden tekrar seçebilirsin.</p>' +
          '<a class="nx-empty__cta nx-tap inline-flex items-center gap-1.5" href="nexus-smart.html"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m15 18-6-6 6-6"/></svg>Akıllı Uygulamalara Dön</a>';
        mainEl.appendChild(empty);
        return;
      }

      document.getElementById('smart-detail-title').textContent = template.title;
      document.getElementById('smart-detail-heading').textContent = template.title;
      document.getElementById('smart-detail-image').src = template.heroImage;
      document.getElementById('smart-detail-image').alt = template.title;
      document.getElementById('smart-detail-intro').textContent = template.introduction || template.subtitle || '';

      var features = Array.isArray(template.features) ? template.features : [];
      if (!features.length && template.category === 'security') {
        features = ['Kamera Durumu', 'Kilit Kontrolü', 'Dışarıdayım Modu', 'Hızlı Güvenlik', 'Durum Özeti'];
      } else if (!features.length && template.category === 'media') {
        features = ['Film Başlat', 'Ortam Işıkları', 'Ses Seviyesi', 'Gece Modu', 'Eğlence Sahnesi'];
      } else if (!features.length && template.category === 'lighting') {
        features = ['Işık Aç/Kapat', 'Renk Sıcaklığı', 'Parlaklık Kontrolü', 'Hızlı Yüzdeler', 'Oda Bazlı Geçiş'];
      } else if (!features.length && template.category === 'climate') {
        features = ['Sıcaklık Ayarı', 'Eko Modu', 'Oda Bazlı Kontrol', 'Hızlı Modlar', 'Konfor Profilleri'];
      } else if (!features.length && template.category === 'energy') {
        features = ['Hızlı Kapatma', 'Eko Profilleri', 'Zamanlı Tasarruf', 'Tüketim Özeti', 'Priz Grupları'];
      } else if (!features.length) {
        features = ['Cihaz Durumu', 'Hızlı Komutlar', 'Sahne Başlatma', 'Oda Bazlı Görünüm', 'Akıllı Öneriler'];
      }
      var featuresWrap = document.getElementById('smart-detail-features');
      featuresWrap.innerHTML = features.length ? features.map(function (feature) {
        return '<span class="feature-chip inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-slate-700 whitespace-nowrap">' + feature + '</span>';
      }).join('') : '<p class="text-sm text-slate-500 dark:text-slate-300">Bu akış için önerilen özellikler hazırlanıyor.</p>';

      document.getElementById('smart-detail-create').addEventListener('click', function () {
        var prompt = template.prompt || ('Bu akıllı uygulamayı oluştur: ' + template.title + '. ' + (template.subtitle || template.introduction || ''));
        window.location.href = 'nexus-chat.html?promptId=' + encodeURIComponent(template.id) + '&promptText=' + encodeURIComponent(prompt);
      });
    })();
