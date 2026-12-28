function googleLogin() {
    if (window.nexusCloud && window.nexusCloud.googleAvailable()) window.nexusCloud.signInWithGoogle();
  }
  (function () {
    var cloud = window.nexusCloud;
    var gbtn = document.getElementById('google-login-btn');
    var hint = document.getElementById('google-hint');
    var cloudOn = !!(cloud && cloud.enabled());
    if (!cloudOn || !cloud.googleAvailable()) {
      if (gbtn) gbtn.classList.add('hidden');
      if (cloudOn && hint) hint.classList.remove('hidden');
    } else {
      if (gbtn) gbtn.classList.remove('hidden');
      if (hint) hint.classList.add('hidden');
    }
    if (!cloudOn) return;

    function showRegisterOAuthError(msg) {
      var box = document.getElementById('error-message');
      if (!box || !msg) return;
      box.className = 'mb-3 p-3 rounded-xl bg-red-100 text-red-600 text-xs sm:text-sm font-semibold text-center shadow-sm w-full';
      box.textContent = /expired|invalid/i.test(msg) ? 'Bağlantının süresi dolmuş ya da geçersiz. Lütfen yeniden dene.' : msg;
      box.classList.remove('hidden');
    }

    function finishGoogleSession(session) {
      var email = (session && session.email) || '';
      try {
        localStorage.setItem('nexusEverLoggedIn', '1');
        if (email) localStorage.setItem('nexusCurrentUser', email);
        if (typeof nexusSetItem === 'function') {
          if (email) nexusSetItem('nexusUserEmail', email);
          if (session && session.name && !nexusGetItem('nexusUserName')) nexusSetItem('nexusUserName', session.name);
          if (session && session.avatar) {
            if (!nexusGetItem('nexusGoogleAvatar')) nexusSetItem('nexusGoogleAvatar', session.avatar);
            if (!nexusGetItem('nexusAvatar')) nexusSetItem('nexusAvatar', session.avatar);
          }
        }
      } catch (e) {}
      return cloud.needsSecondFactor().then(function (needs) {
        if (needs) {
          window.location.replace('nexus-login.html');
          return;
        }
        return cloud.syncAll().catch(function (error) {
          if (error && error.code === 'mfa_required') throw error;
        }).then(function () {
          cloud.assertMfaClear(session);
          window.location.replace('nexus-home.html');
        });
      });
    }

    if (window.nexusDesktop && typeof window.nexusDesktop.onOAuthCallback === 'function') {
      window.nexusDesktop.onOAuthCallback(function (hash) {
        if (!hash) return;
        var cbError = cloud.hashError(hash);
        if (cbError) {
          showRegisterOAuthError(cbError);
          return;
        }
        cloud.completeOAuthFromHash(hash).then(function (session) {
          if (!session) return;
          return finishGoogleSession(session);
        }).catch(function (err) {
          showRegisterOAuthError('Giriş yapılamadı: ' + ((err && err.message) || err));
        });
      });
    }

    function processCurrentHash() {
      var linkError = cloud.hashError();
      if (linkError) showRegisterOAuthError(linkError);
      cloud.completeOAuthFromHash().then(function (session) {
        if (!session) return;
        return finishGoogleSession(session);
      }).catch(function (err) {
        showRegisterOAuthError('Giriş yapılamadı: ' + ((err && err.message) || err));
      });
    }

    processCurrentHash();
    window.addEventListener('hashchange', processCurrentHash);
  })();

document.getElementById('google-login-btn').addEventListener('click', googleLogin);
