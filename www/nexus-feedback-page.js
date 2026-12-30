lucide.createIcons();
    // Expand/collapse FAQ answers
    function toggleFaq(btn) {
      var hidden = btn.parentElement.querySelector('p').classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!hidden));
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
    document.querySelectorAll('[data-faq-toggle]').forEach(function (button) {
      button.addEventListener('click', function () { toggleFaq(button); });
    });
    document.getElementById('feedback-send').addEventListener('click', sendFeedback);
    document.getElementById('feedback-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
