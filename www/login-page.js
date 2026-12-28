/* NEXUS - Giriş sayfası mantığı (nexus-login.html satır içi betiklerinden taşındı, CSP pilotu).

   Blok sırası korunur; onclick öznitelikleri buradaki addEventListener kayıtlarıyla değiştirildi

   (sayfa CSP script-src'sinde 'unsafe-inline' YOKTUR). */



/* --- blok 1 --- */
function googleLogin() {
      if (window.nexusCloud && window.nexusCloud.googleAvailable()) window.nexusCloud.signInWithGoogle();
    }
    (function () {
      var cloud = window.nexusCloud;
      var gbtn = document.getElementById('google-login-btn');
      var cloudOn = !!(cloud && cloud.enabled());
      // Google bulut yapılandırması varsa web, masaüstü ve mobil uygulamada sunulur
      if (!cloudOn || !cloud.googleAvailable()) {
        if (gbtn) gbtn.classList.add('hidden');
        var hint = document.getElementById('google-hint');
        if (cloudOn && hint) hint.classList.remove('hidden');
      } else {
        if (gbtn) gbtn.classList.remove('hidden');
        var hint = document.getElementById('google-hint');
        if (hint) hint.classList.add('hidden');
      }
      if (!cloudOn) return;

      function showOAuthError(msg) {
        var box = document.getElementById('login-error');
        if (!box || !msg) return;
        box.textContent = /expired|invalid/i.test(msg) ? 'Bağlantının süresi dolmuş ya da geçersiz. Lütfen yeniden dene.' : msg;
        box.classList.remove('hidden');
      }

      // Masaüstü uygulamasında Google OAuth penceresinden dönüş
      if (window.nexusDesktop && typeof window.nexusDesktop.onOAuthCallback === 'function') {
        window.nexusDesktop.onOAuthCallback(function (hash) {
          if (!hash) {
            showOAuthError('Google oturum bilgisi alınamadı. Lütfen yeniden dene.');
            return;
          }
          var cbError = cloud.hashError(hash);
          if (cbError) {
            showOAuthError(cbError);
            return;
          }
          var g = document.getElementById('google-login-btn');
          if (g) g.disabled = true;
          cloud.completeOAuthFromHash(hash).then(function (session) {
            if (!session) {
              if (g) g.disabled = false;
              showOAuthError('Google oturumu doğrulanamadı. Lütfen yeniden dene.');
              return;
            }
            return afterCloudSession(session);
          }).catch(function (err) {
            if (g) g.disabled = false;
            showOAuthError('Giriş yapılamadı: ' + ((err && err.message) || err));
          });
        });
      }

      function processCurrentHash() {
        var linkError = cloud.hashError();
        if (linkError) showOAuthError(linkError);
        // Google ya da e-posta doğrulama bağlantısından dönüş: oturum kurulur, hesap verisi geri yüklenir.
        cloud.completeOAuthFromHash().then(function (session) {
          if (!session) return;
          return afterCloudSession(session);
        }).catch(function (err) {
          showOAuthError('Giriş yapılamadı: ' + ((err && err.message) || err));
        });
      }

      processCurrentHash();
      window.addEventListener('hashchange', processCurrentHash);
    })();

/* --- blok 2 --- */
lucide.createIcons();

/* --- blok 3 --- */
// Şifreyi göster/gizle (göz ikonu)
  function togglePassword() {
    var input = document.getElementById('login-password');
    var eye = document.getElementById('pw-eye');
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    eye.innerHTML = '<i class="w-5 h-5" data-lucide="' + (show ? 'eye' : 'eye-off') + '"></i>';
    lucide.createIcons();
  }

  // Dinamik karşılama: Cihazda daha önce oturum açılmışsa "Tekrar Hoş Geldin", ilk kez açılıyorsa "Hoş Geldin"
  (function initGreeting() {
    var title = document.getElementById('login-title');
    if (!title) return;
    var hasPrevUser = false;
    try {
      hasPrevUser = !!(
        localStorage.getItem('nexusEverLoggedIn') === '1' ||
        localStorage.getItem('nexusCurrentUser') ||
        localStorage.getItem('nexusUserEmail') ||
        (window.nexusGetItem && (window.nexusGetItem('nexusUserEmail') || window.nexusGetItem('nexusUserName')))
      );
    } catch (e) {}

    if (hasPrevUser) {
      title.textContent = window.nexusT ? nexusT('Tekrar Hoş Geldin', 'Welcome Back') : 'Tekrar Hoş Geldin';
    } else {
      title.textContent = window.nexusT ? nexusT('Hoş Geldin', 'Welcome') : 'Hoş Geldin';
    }

    try {
      var prevEmail = localStorage.getItem('nexusCurrentUser') || (window.nexusGetItem && window.nexusGetItem('nexusUserEmail'));
      var emailInput = document.getElementById('login-email');
      if (prevEmail && emailInput && !emailInput.value) {
        emailInput.value = prevEmail;
      }
    } catch (e) {}
  })();

  // Basit doğrulama ile giriş: e-posta + şifre kontrolü, sonra ana sayfa
  // Bulut yapılandırılmışsa (cloud-config.js) kimlik doğrulama Supabase üzerinden
  // yapılır; yapılandırma yoksa davranış eskisi gibi tamamen yereldir.
  function rememberLocalUser(email) {
    try {
      localStorage.setItem('nexusEverLoggedIn', '1');
      localStorage.setItem('nexusCurrentUser', email);
      nexusSetItem('nexusUserEmail', email);
      // Kullanıcı adını normalize edilmiş key'e de yaz (register ile uyumlu)
      var storedName = localStorage.getItem(email + '_userName');
      if (storedName) nexusSetItem('nexusUserName', storedName);
    } catch (e) {}
  }

  function showMfaStep() {
    var fields = document.getElementById('login-fields');
    var step = document.getElementById('mfa-step');
    if (fields) fields.classList.add('hidden');
    if (step) step.classList.remove('hidden');
    var code = document.getElementById('mfa-code');
    if (code) { code.value = ''; code.focus(); }
  }

  function cancelMfa() {
    var fields = document.getElementById('login-fields');
    var step = document.getElementById('mfa-step');
    if (step) step.classList.add('hidden');
    if (fields) fields.classList.remove('hidden');
    var err = document.getElementById('mfa-error');
    if (err) err.classList.add('hidden');
    // Cancel yalnızca görünümü değiştirir; pending faktör sonucu veya signOut gelene kadar kalır.
  }

  function enterApp(session) {
    rememberLocalUser((session && session.email) || '');
    return window.nexusCloud.syncAll().catch(function (error) {
      if (error && error.code === 'mfa_required') throw error;
    }).then(function () {
      window.nexusCloud.assertMfaClear(session);
      if (session && session.name && !nexusGetItem('nexusUserName')) nexusSetItem('nexusUserName', session.name);
      if (session && session.avatar) {
        try {
          if (!nexusGetItem('nexusGoogleAvatar')) nexusSetItem('nexusGoogleAvatar', session.avatar);
          if (!nexusGetItem('nexusAvatar')) nexusSetItem('nexusAvatar', session.avatar);
        } catch (e) {}
      }
      window.location.href = 'nexus-home.html';
    });
  }

  function afterCloudSession(session) {
    rememberLocalUser((session && session.email) || '');
    return window.nexusCloud.needsSecondFactor().then(function (needs) {
      if (needs) {
        showMfaStep();
        return;
      }
      return enterApp(session);
    });
  }

  function submitMfa() {
    var code = (document.getElementById('mfa-code').value || '').replace(/\s/g, '');
    var err = document.getElementById('mfa-error');
    var button = document.getElementById('mfa-submit');
    if (!/^\d{6}$/.test(code)) {
      err.textContent = 'Kod 6 hane olmalı.';
      err.classList.remove('hidden');
      return;
    }
    err.classList.add('hidden');
    if (button) button.disabled = true;
    window.nexusCloud.verifyTotp(code).then(function (session) {
      return enterApp(session);
    }).catch(function (error) {
      if (button) button.disabled = false;
      var text = String((error && error.message) || '');
      err.textContent = /invalid|expired|challenge|otp|totp/i.test(text) ? 'Kod hatalı ya da süresi geçti. Telefonunun saati otomatik ayarlı değilse kodlar tutmaz; saati otomatiğe alıp yenilenen kodu bir kez dene.' : (text || 'Kod doğrulanamadı.');
      err.classList.remove('hidden');
    });
  }

  function cloudSignInMessage(error) {
    var text = String((error && error.message) || '');
    if (/invalid login credentials/i.test(text)) return 'E-posta veya şifre hatalı.';
    if (/not confirmed|verify|email/i.test(text) && /confirm/i.test(text)) return 'E-posta adresini onaylaman gerekiyor.';
    if (/NetworkError|Failed to fetch/i.test(text)) return 'Bulut hesabına ulaşılamadı. İnternet bağlantını kontrol et.';
    return text || 'Giriş yapılamadı.';
  }

  // Yanlış e-posta/şifre hatasının yanında sıfırlama bağlantısı; sayfadaki "Şifremi Unuttum" ile aynı yere gider, e-postayı taşır.
  function showResetHint(err, email) {
    var a = document.createElement('a');
    a.href = 'nexus-forgot-password.html?email=' + encodeURIComponent(email);
    a.id = 'login-error-reset';
    a.className = 'nx-tap-t nx-tap-b ml-1 underline font-semibold';
    a.textContent = 'Şifremi Unuttum';
    err.appendChild(document.createTextNode(' '));
    err.appendChild(a);
  }

  function doLogin() {
    var email = (document.getElementById('login-email').value || '').trim();
    var pass = document.getElementById('login-password').value || '';
    var err = document.getElementById('login-error');
    if (!email || email.indexOf('@') === -1 || email.indexOf('.') === -1) {
      err.textContent = 'Lütfen geçerli bir e-posta adresi girin.';
      err.classList.remove('hidden');
      return;
    }
    if (pass.length < 4) {
      err.textContent = 'Şifre en az 4 karakter olmalı.';
      err.classList.remove('hidden');
      return;
    }
    err.classList.add('hidden');

    if (window.nexusCloud && window.nexusCloud.enabled()) {
      var button = document.getElementById('login-submit');
      if (button) button.disabled = true;
      window.nexusCloud.signIn(email, pass).then(function (session) {
        if (!session) throw new Error('E-posta veya şifre hatalı.');
        return afterCloudSession(session);
      }).catch(function (error) {
        if (button) button.disabled = false;
        err.textContent = cloudSignInMessage(error);
        if (/invalid login credentials|E-posta veya şifre hatalı/i.test(String((error && error.message) || ''))) showResetHint(err, email);
        err.classList.remove('hidden');
      });
      return;
    }

    // Yerel hesap: şifre özeti doğrulanır (düz metin saklanmaz). PBKDF2 özeti kısa bir
    // işlem sürdüğü için buton kilitlenir; çift dokunuş iki doğrulama başlatmasın.
    var localButton = document.getElementById('login-submit');
    var idleLabel = localButton ? localButton.textContent.trim() : '';
    function restoreButton() {
      if (!localButton) return;
      localButton.disabled = false;
      localButton.textContent = idleLabel;
    }
    if (localButton) {
      localButton.disabled = true;
      localButton.textContent = (window.nexusT ? nexusT('Giriş yapılıyor…', 'Signing in…') : 'Giriş yapılıyor…');
    }
    window.nexusLocalPassword.verify(email, pass).then(function (result) {
      if (result === false) {
        restoreButton();
        err.textContent = 'Şifre yanlış.';        err.classList.remove('hidden');
        return;
      }
      // Bu e-postayla ilk kez giriş yapılıyorsa yerel hesap oluşturulur
      return (result === null ? window.nexusLocalPassword.set(email, pass) : Promise.resolve()).then(function () {
        rememberLocalUser(email);
        window.location.href = 'nexus-home.html';
      });
    }).catch(function () {
      restoreButton();
      err.textContent = 'Giriş yapılamadı. Lütfen tekrar dene.';
      err.classList.remove('hidden');
    });
  }

  try {
    if (localStorage.getItem('nexusMfaPending') === '1') {
      if (localStorage.getItem('nexusMfaEnrolled') === '1') {
        showMfaStep();
      } else {
        var pendingError = document.getElementById('login-error');
        if (pendingError) {
          pendingError.textContent = window.nexusT ? window.nexusT(
            'İkinci adım durumu doğrulanamadı. Lütfen tekrar dene.',
            'We could not verify the second-factor status. Please try again.'
          ) : 'İkinci adım durumu doğrulanamadı. Lütfen tekrar dene.';
          pendingError.classList.remove('hidden');
        }
      }
    }
  } catch (e) { /* özel mod */ }



/* --- onclick yerine olay dinleyiciler (CSP uyumu) --- */

(function () {

  function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }

  on('pw-eye', function () { if (typeof togglePassword === 'function') togglePassword(); });

  on('login-submit', function () { if (typeof doLogin === 'function') doLogin(); });

  on('google-login-btn', function () { if (typeof googleLogin === 'function') googleLogin(); });

  on('mfa-submit', function () { if (typeof submitMfa === 'function') submitMfa(); });

  on('mfa-cancel', function () { if (typeof cancelMfa === 'function') cancelMfa(); });

})();

