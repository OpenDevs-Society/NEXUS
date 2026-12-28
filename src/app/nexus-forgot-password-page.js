var recoveryToken = null;
    function showForgotToast(msg, isError, keep) {
      var t = document.getElementById('forgot-toast');
      if (!t) return;
      t.textContent = msg;
      t.className = isError
        ? 'text-sm font-semibold px-4 py-3 rounded-2xl mb-4 text-center bg-red-50 text-red-600'
        : 'text-sm font-semibold px-4 py-3 rounded-2xl mb-4 text-center bg-green-50 text-green-700';
      t.classList.remove('hidden');
      if (!keep) setTimeout(function(){ t.classList.add('hidden'); }, 4000);
    }
    function cloudOn() { return !!(window.nexusCloud && window.nexusCloud.enabled()); }
    // Giriş hatasındaki bağlantıdan gelindiyse e-posta alanı hazır gelir.
    (function () {
      try {
        var q = new URLSearchParams(location.search).get('email');
        var field = document.getElementById('recovery-input');
        if (q && field && !field.value) field.value = q;
      } catch (e) { /* eski WebView */ }
    })();
    // Gerçek sıfırlama: Supabase e-posta gönderir; bağlantı canlı sitede açılır ve
    // orada yeni şifre belirlenir (uygulama dosya adresine dönemez).
    function handleReset() {
      const input = document.getElementById('recovery-input');
      const btn = document.getElementById('submit-btn');
      const email = input.value.trim();
      if (!email || email.indexOf('@') < 1) { showForgotToast('Lütfen geçerli bir e-posta gir.', true); return; }
      if (!cloudOn()) { showForgotToast('Bulut hesabı bu sürümde kapalı; yerel hesaplarda şifre sıfırlanamaz.', true); return; }
      btn.textContent = 'Gönderiliyor...';
      btn.disabled = true;
      window.nexusCloud.recover(email).then(function () {
        // Hesap var mı yok mu belli edilmez (güvenlik): her durumda aynı mesaj.
        showForgotToast('Bu adres bir hesaba bağlıysa sıfırlama bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.', false, true);
        btn.textContent = 'Tekrar Gönder';
        btn.disabled = false;
      }).catch(function (error) {
        var text = String((error && error.message) || '');
        if (/rate limit|security purposes|too many/i.test(text)) text = 'Çok sık denedin. Bir dakika sonra tekrar dene.';
        else if (/NetworkError|Failed to fetch/i.test(text)) text = 'Buluta ulaşılamadı. İnternet bağlantını kontrol et.';
        showForgotToast(text || 'Bağlantı gönderilemedi.', true);
        btn.textContent = 'Sıfırlama Bağlantısı Gönder';
        btn.disabled = false;
      });
    }
    function saveNewPassword() {
      var a = document.getElementById('new-password').value;
      var b = document.getElementById('new-password-2').value;
      if (a.length < 6) { showForgotToast('Şifre en az 6 karakter olmalı.', true); return; }
      if (a !== b) { showForgotToast('Şifreler eşleşmiyor.', true); return; }
      var btn = document.getElementById('save-password-btn');
      btn.disabled = true;
      window.nexusCloud.setPasswordWithRecoveryToken(recoveryToken, a).then(function () {
        recoveryToken = null;
        showForgotToast('Şifren güncellendi. Şimdi giriş yapabilirsin.', false, true);
        setTimeout(function () { window.location.href = 'nexus-login.html'; }, 1400);
      }).catch(function (error) {
        btn.disabled = false;
        var text = String((error && error.message) || '');
        if (/same|different/i.test(text)) text = 'Yeni şifre eskisinden farklı olmalı.';
        else if (/expired|invalid|jwt/i.test(text)) text = 'Bağlantının süresi dolmuş. Yeni bir sıfırlama bağlantısı iste.';
        showForgotToast(text || 'Şifre kaydedilemedi.', true);
      });
    }
    (function init() {
      if (!cloudOn()) return;
      var linkError = window.nexusCloud.hashError();
      if (linkError) showForgotToast(/expired|invalid/i.test(linkError) ? 'Bağlantının süresi dolmuş ya da geçersiz. Yeni bir sıfırlama bağlantısı iste.' : linkError, true, true);
      recoveryToken = window.nexusCloud.recoveryTokenFromHash();
      if (recoveryToken) {
        ['method-email', 'request-panel', 'request-footer', 'request-info'].forEach(function (id) { var el = document.getElementById(id); if (el) el.classList.add('hidden'); });
        document.getElementById('recovery-panel').classList.remove('hidden');
      }
    })();
    document.getElementById('save-password-btn').addEventListener('click', saveNewPassword);
    document.getElementById('submit-btn').addEventListener('click', handleReset);
    document.getElementById('forgot-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    lucide.createIcons();
