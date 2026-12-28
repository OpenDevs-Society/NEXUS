function doRegister() {
    var name = (document.getElementById('register-name').value || '').trim();
    var email = (document.getElementById('register-email').value || '').trim();
    var pw = (document.getElementById('register-password').value || '').trim();
    var pwConfirm = (document.getElementById('register-confirm-password').value || '').trim();
    var errorBox = document.getElementById('error-message');

    if (!name || !email || !pw || !pwConfirm) {
      errorBox.textContent = 'Lütfen tüm alanları doldurun.';
      errorBox.classList.remove('hidden');
      return;
    }

    if (pw !== pwConfirm) {
      errorBox.textContent = 'Şifreler eşleşmiyor.';
      errorBox.classList.remove('hidden');
      return;
    }

    var minLen = (window.nexusCloud && window.nexusCloud.enabled()) ? 6 : 4;
    if (pw.length < minLen) {
      errorBox.textContent = 'Şifre en az ' + minLen + ' karakter olmalıdır.';
      errorBox.classList.remove('hidden');
      return;
    }

    // Basit E-posta regex kontrolü
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errorBox.textContent = 'Lütfen geçerli bir e-posta girin.';
      errorBox.classList.remove('hidden');
      return;
    }

    if (window.nexusLocalPassword.exists(email) && !(window.nexusCloud && window.nexusCloud.enabled())) {
      errorBox.textContent = 'Bu e-posta ile zaten bir hesap var. Lütfen giriş yapın.';
      errorBox.classList.remove('hidden');
      return;
    }

    function completeRegistration() {
      // Başarılı kayıt: şifrenin yalnızca tuzlu özeti saklanır
      var saved = window.nexusLocalPassword.set(email, pw).catch(function () {});

      // Otomatik giriş — önce currentUser'ı set et, sonra nexusSetItem çalışır
      localStorage.setItem('nexusEverLoggedIn', '1');
      localStorage.setItem('nexusCurrentUser', email);

      // Auth prefix sistemiyle uyumlu şekilde kullanıcı bilgilerini kaydet
      try {
        nexusSetItem('nexusUserName', name);
        nexusSetItem('nexusUserEmail', email);
        // Fallback: eski key şemasına da yaz (login sayfası okuyor)
        localStorage.setItem(email + '_userName', name);
      } catch (e) {
        localStorage.setItem(email + '_userName', name);
      }

      saved.then(function () { window.location.replace('nexus-home.html'); });
    }

    // Bulut yapılandırılmışsa hesap Supabase'te açılır; cihaz listesi sonraki
    // senkronlarda bu hesabın altına yazılır. Yapılandırma yoksa yerel akış aynen sürer.
    if (window.nexusCloud && window.nexusCloud.enabled()) {
      var submit = document.getElementById('register-submit');
      if (submit) submit.disabled = true;
      window.nexusCloud.signUp(email, pw, name).then(function (result) {
        if (!result.session) {
          // E-posta doğrulaması açık: hesap, bağlantıya tıklanınca sitede doğrulanır.
          // Doğrulanmamış hesapla uygulamaya girilmez.
          errorBox.className = 'mb-4 p-4 rounded-xl bg-green-100 text-green-700 text-sm font-semibold text-center shadow-sm';
          errorBox.textContent = 'Doğrulama bağlantısını ' + email + ' adresine gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin.';
          errorBox.classList.remove('hidden');
          if (submit) submit.disabled = false;
          return;
        }
        // Oturum açıldı: profil yazılır, hesaba gönderilir, sonra ana sayfa.
        localStorage.setItem('nexusEverLoggedIn', '1');
        localStorage.setItem('nexusCurrentUser', result.session.email || email);
        nexusSetItem('nexusUserName', name);
        nexusSetItem('nexusUserEmail', result.session.email || email);
        return window.nexusCloud.needsSecondFactor().then(function (needs) {
          if (needs) {
            // Yeni hesapta doğrulanmış TOTP varsa AAL1 ile eve gitme; aynı doğrulama
            // ekranı kodu tamamlayıp oturumu AAL2'ye yükseltecek.
            window.location.replace('nexus-login.html');
            return;
          }
          return window.nexusCloud.syncAll().catch(function (error) {
            if (error && error.code === 'mfa_required') throw error;
          }).then(function () {
            window.nexusCloud.assertMfaClear(result.session);
            window.location.replace('nexus-home.html');
          });
        });
      }).catch(function (error) {
        if (submit) submit.disabled = false;
        errorBox.className = 'mb-4 p-4 rounded-xl bg-red-100 text-red-600 text-sm font-semibold text-center shadow-sm';
        var text = String((error && error.message) || '');
        if (/already registered|already exists/i.test(text)) text = 'Bu e-posta ile zaten bir hesap var. Lütfen giriş yapın.';
        else if (/Password should be/i.test(text)) text = 'Şifre en az 6 karakter olmalı.';
        else if (/NetworkError|Failed to fetch/i.test(text)) text = 'Buluta ulaşılamadı. İnternet bağlantını kontrol et.';
        errorBox.textContent = text || 'Hesap oluşturulamadı.';
        errorBox.classList.remove('hidden');
      });
      return;
    }

    completeRegistration();
  }

document.getElementById('register-submit').addEventListener('click', doRegister);
document.getElementById('register-back').addEventListener('click', function (event) {
  event.preventDefault();
  if (history.length > 1) history.back(); else location.href = 'nexus-login.html';
});
