lucide.createIcons();
    // Copy the web address to clipboard with confirmation
    function copyUrl() {
      nexusCopy(document.getElementById('web-url').getAttribute('data-url') || document.getElementById('web-url').textContent).then(function (ok) {
        var note = document.getElementById('copied-note');
        note.textContent = ok ? 'Bağlantı kopyalandı' : 'Kopyalanamadı — adresi elle seç';
        note.classList.remove('hidden');
        setTimeout(function () { note.classList.add('hidden'); }, 1800);
      });
    }
    document.getElementById('web-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('copy-icon').addEventListener('click', copyUrl);
