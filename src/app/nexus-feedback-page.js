lucide.createIcons();
    // Expand/collapse FAQ answers
    function toggleFaq(btn) {
      btn.parentElement.querySelector('p').classList.toggle('hidden');
      btn.querySelector('.lucide-chevron-down').classList.toggle('rotate-180');
    }
    // Swap the form for the thank-you card
    // Geri bildirim gerçekten iletilir: konu ve mesaj doldurulmuş bir e-posta taslağı açılır (ücretsiz, sunucu gerekmez)
    function sendFeedback() {
      var text = document.getElementById('feedback-text').value.trim();
      if (!text) { document.getElementById('feedback-text').focus(); return; }
      var topic = document.getElementById('feedback-topic');
      var subject = 'NEXUS — ' + (topic ? topic.options[topic.selectedIndex].text : nexusT('Geri bildirim', 'Feedback'));
      var body = text + '\n\n— ' + navigator.userAgent;
      var to = window.NEXUS_SUPPORT_EMAIL || '';
      if (to) {
        window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      } else {
        // Henüz doğrulanmış bir destek adresi yok: mesaj bu cihazda saklanır, adres tanımlanınca iletilebilir
        try {
          var box = JSON.parse(localStorage.getItem('nexusFeedbackOutbox') || '[]');
          box.push({ at: new Date().toISOString(), subject: subject, body: body });
          localStorage.setItem('nexusFeedbackOutbox', JSON.stringify(box.slice(-20)));
        } catch (e) {}
      }
      document.getElementById('feedback-form').classList.add('hidden');
      var ok = document.getElementById('feedback-success');
      ok.classList.remove('hidden');
      ok.classList.add('flex');
    }
    // Support assistant: keyword-matched quick answers, escalates to feedback form
    function askAssistant() {
      var input = document.getElementById('assist-input');
      var log = document.getElementById('assist-log');
      if (!input || !log) return; // DOM elementleri yoksa erken çık
      var text = input.value.trim();
      if (!text) return;
      log.insertAdjacentHTML('beforeend', '<div class="bg-[#4C7DFF] text-white rounded-2xl rounded-tr-md px-4 py-3 text-sm max-w-[85%] ml-auto"></div>');
      log.lastElementChild.textContent = text;
      input.value = '';
      var t = text.toLowerCase();
      var reply;
      if (t.indexOf('çevrimdışı') !== -1 || t.indexOf('bağlan') !== -1 || t.indexOf('wifi') !== -1 || t.indexOf('wi-fi') !== -1) {
        reply = 'Cihazın Wi-Fi bağlantısını ve modemini kontrol et. Sorun sürerse cihazı kaldırıp yeniden ekle. Adımlar: Cihazlar > cihazı seç > Kaldır.';
      } else if (t.indexOf('cihazı ekle') !== -1 || t.indexOf('yeni cihazı') !== -1 || t.indexOf('qr') !== -1) {
        reply = 'Ana ekranın sağ üstündeki + butonuna dokun, "Tara" ile QR kodu okut ya da kurulum kodunu elle gir.';
      } else if (t.indexOf('puan') !== -1 || t.indexOf('limit') !== -1 || t.indexOf('abonelik') !== -1) {
        reply = 'NEXUS AI ile yaptığınız her görüşme 1 yanıt hakkı kullanır. Ücretsiz günlük haklar her gün yenilenir.';
      } else if (t.indexOf('güvenli') !== -1 || t.indexOf('veri') !== -1 || t.indexOf('gizlilik') !== -1) {
        reply = "Cihaz komutları yerel ağda doğrudan cihazına gider. Bulut oturumu açıksa hesap ve ev verilerin senkronize edilir; AI sohbetinde mesajın ve gerekli cihaz durumları AI servisine iletilir. İsteğe bağlı ntfy, Telegram, e-posta veya webhook açarsan bildirim özeti yalnızca seçtiğin kanala gider.";
      } else if (t.indexOf('teşekk') !== -1 || t.indexOf('tamam') !== -1 || t.indexOf('oldu') !== -1) {
        reply = 'Rica ederim! Başka bir sorun olursa buradayım.';
      } else {
        reply = 'Bunu tam çözemedim. Aşağıdaki formdan ekibimize geri bildirim gönderirsen en kısa sürede dönüş yapalım; ya da "Tam sohbeti aç" ile devam edebilirsin.';
      }
      setTimeout(function () {
        log.insertAdjacentHTML('beforeend', '<div class="bg-slate-50 dark:bg-slate-700/50 rounded-2xl rounded-tl-md px-4 py-3 text-sm text-slate-600 max-w-[85%]"></div>');
        log.lastElementChild.textContent = reply;
        log.scrollTop = log.scrollHeight;
      }, 500);
      log.scrollTop = log.scrollHeight;
    }
    document.querySelectorAll('[data-faq-toggle]').forEach(function (button) {
      button.addEventListener('click', function () { toggleFaq(button); });
    });
    document.getElementById('feedback-send').addEventListener('click', sendFeedback);
    document.getElementById('feedback-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
