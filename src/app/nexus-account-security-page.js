
    const SESSION_KEY = 'nexusTrustedSessions';
    function isSignedInAccount() { var u = String(localStorage.getItem('nexusCurrentUser') || '').trim().toLowerCase(); return !!u && u !== 'demo' && u !== 'guest' && u !== 'misafir'; }
    function requireSignedInAccount() { if (isSignedInAccount()) return true; if (typeof showSecurityToast === 'function') showSecurityToast('Bu işlem için önce hesabınla giriş yapmalısın.', true); return false; }
    function applyGuestSecurityView() {
      var signedIn = isSignedInAccount();
      var guestCard = document.getElementById('guest-account-card');
      if (guestCard) guestCard.classList.toggle('hidden', signedIn);
      document.querySelectorAll('[data-auth-only="1"]').forEach(function (el) { el.classList.toggle('hidden', !signedIn); });
      var nav = document.querySelector('.nx-sec-nav, [data-purpose="security-subnav"]');
      if (nav) nav.classList.toggle('hidden', !signedIn);
      document.documentElement.classList.toggle('nx-sec-guest', !signedIn);
    }
    applyGuestSecurityView();
    function getCurrentDeviceLabel() {
      const ua = navigator.userAgent || '';
      if (/iPhone/i.test(ua)) return 'iPhone'; if (/iPad/i.test(ua)) return 'iPad'; if (/Android/i.test(ua)) return 'Android';
      if (/Mac/i.test(ua)) return 'Mac'; if (/Windows/i.test(ua)) return 'Windows'; if (/Linux/i.test(ua)) return 'Linux';
      return 'Bu Cihaz';
    }
    function getCurrentClientLabel() { var ua = navigator.userAgent || ''; if (window.nexusDesktop || /Electron/i.test(ua)) return 'NEXUS Desktop'; if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return 'NEXUS'; var m = [['Edge', /Edg\//], ['Opera', /OPR\//], ['Firefox', /Firefox\//], ['Chrome', /Chrome\/|CriOS/], ['Safari', /Safari\//]].find(function (b) { return b[1].test(ua); }); return m ? m[0] : 'Web'; }
    function sessionIcon(name) { var label = String(name || ''); return /iPad|tablet/i.test(label) ? 'tablet' : /iPhone|Android/i.test(label) ? 'smartphone' : /Windows|Mac|Linux/i.test(label) ? 'monitor' : 'smartphone'; }
    function ensureCurrentSession() {
      const current = { id: 'current-device', name: getCurrentDeviceLabel(), meta: getCurrentClientLabel() + ' • Yerel oturum', current: true };
      let sessions = []; try { sessions = JSON.parse(nexusGetItem(SESSION_KEY) || '[]'); } catch (e) {}
      if (!Array.isArray(sessions)) sessions = [];
      nexusSetItem(SESSION_KEY, JSON.stringify([current].concat(sessions.filter(item => item && item.id !== current.id))));
    }
    function getSessions() { ensureCurrentSession(); try { const s = JSON.parse(nexusGetItem(SESSION_KEY) || '[]'); return Array.isArray(s) ? s : []; } catch (e) { return []; } }
    function toggleSection(id) {
      const panel = document.getElementById(id);
      if (!panel) return;
      const open = !panel.classList.toggle('hidden');
      const button = document.querySelector('button[aria-controls="' + id + '"]');
      if (button) button.setAttribute('aria-expanded', String(open));
      const icon = document.getElementById(id + '-icon');
      if (icon) icon.classList.toggle('rotate-180', open);
    }

    var twoFactorId = '';
    var twoFactorMode = '';

    function setTwoFactorLabel(status, badge) {
      var statusEl = document.getElementById('two-factor-status');
      var badgeEl = document.getElementById('two-factor-badge');
      if (statusEl) statusEl.textContent = status;
      if (badgeEl) badgeEl.textContent = badge;
    }

    function twoFactorErrorText(error) {
      var text = String((error && error.message) || '');
      // API'dan gelen İngilizce hata metinleri + cloud-sync iç hataları:
      if (/invalid|expired|challenge|otp|totp/i.test(text)) return 'Kod hatalı ya da süresi geçti. Telefonunun saati otomatik ayarlı değilse kodlar tutmaz; saati otomatiğe alıp yenilenen kodu bir kez dene.';
      if (/bulut oturumu yok|no session|no cloud/i.test(text)) return 'Önce bulut hesabınla giriş yap.';
      if (/doğrulama ayarı yok|no factor/i.test(text)) return 'Doğrulama faktörü bulunamadı.';
      // Bilinmeyen ham metin varsa nexusTr ile İngilizce'ye çevir (dil EN ise),
      // aksi halde olduğu gibi yaz ya da genel mesaj göster.
      var fallback = text || 'İşlem tamamlanamadı.';
      return (window.nexusTr ? window.nexusTr(fallback) : fallback);
    }

    // Kurulum kodunu cihazın kendisinde otpauth bağlantısından üretir (çevrimdışı çalışır, üçüncü tarafa gitmez).
    // Bağlantı yoksa ya da kütüphane yüklenemezse Supabase'in gönderdiği görsele düşülür.
    var qrLibPromise = null;
    function loadQrLib() {
      if (window.qrcode) return Promise.resolve(window.qrcode);
      if (!qrLibPromise) {
        qrLibPromise = new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = 'js/qrcode.js';
          s.onload = function () { window.qrcode ? resolve(window.qrcode) : reject(new Error('qr')); };
          s.onerror = function () { reject(new Error('qr')); };
          document.head.appendChild(s);
        });
      }
      return qrLibPromise;
    }
    function localQrSrc(uri) {
      return loadQrLib().then(function (qrcode) {
        var q = qrcode(0, 'M'); // tür otomatik, orta düzey hata düzeltme
        q.addData(String(uri));
        q.make();
        return q.createDataURL(5, 4); // modül başına 5px, 4 modül sessiz bölge
      });
    }

    function qrSrc(code) {
      var value = String(code || '');
      if (!value) return '';
      if (value.indexOf('data:') === 0) return value;
      if (value.indexOf('<svg') === 0) return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(value);
      return value;
    }

    function showTwoFactorError(text) {
      var box = document.getElementById('two-factor-error');
      if (!box) return;
      box.textContent = text || '';
      box.classList.toggle('hidden', !text);
    }

    function setTwoFactorEnrollUi(on, totp) {
      ['two-factor-steps', 'two-factor-tools', 'two-factor-warn'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.classList.toggle('hidden', !on);
      });
      var open = document.getElementById('two-factor-open');
      if (open) {
        // otpauth:// bağlantısı yalnızca telefonda kimlik uygulamasını açar; masaüstünde bir şey yapmaz
        var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
        var uri = totp && totp.uri;
        if (on && mobile && uri && /^otpauth:\/\//.test(uri)) { open.href = uri; open.classList.remove('hidden'); }
        else { open.removeAttribute('href'); open.classList.add('hidden'); }
      }
      var copy = document.getElementById('two-factor-copy');
      if (copy) copy.classList.toggle('hidden', !(on && totp && totp.secret));
    }

    function copyTwoFactorSecret() {
      var value = (document.getElementById('two-factor-secret-value') || {}).textContent || '';
      if (!value) return;
      var done = function (ok) { showSecurityToast(ok ? 'Anahtar kopyalandı ✓' : 'Kopyalanamadı; anahtarı elle yaz.', !ok); };
      if (window.nexusCopy) window.nexusCopy(value).then(done, function () { done(false); });
      else if (navigator.clipboard) navigator.clipboard.writeText(value).then(function () { done(true); }, function () { done(false); });
      else done(false);
    }

    function closeTwoFactorPanel() {
      var panel = document.getElementById('two-factor-panel');
      setTwoFactorEnrollUi(false);
      if (panel) panel.classList.add('hidden');
      twoFactorId = '';
      twoFactorMode = '';
      showTwoFactorError('');
    }

    function refreshTwoFactor() {
      var cloud = window.nexusCloud;
      if (!cloud || !cloud.enabled()) {
        setTwoFactorLabel('Bulut hesabıyla açılır', 'Kapalı');
        return;
      }
      cloud.session().then(function (current) {
        if (!current) {
          setTwoFactorLabel('Önce bulut hesabınla giriş yap.', 'Kapalı');
          return null;
        }
        return cloud.listFactors();
      }).then(function (factors) {
        if (!factors) return;
        var on = factors.some(function (factor) {
          return (factor.factor_type || factor.factorType) === 'totp' && factor.status === 'verified';
        });
        try {
          if (on) localStorage.setItem('nexusMfaEnrolled', '1');
          else localStorage.removeItem('nexusMfaEnrolled');
        } catch (e) { /* özel mod */ }
        setTwoFactorLabel(on ? 'Kimlik uygulaması kodu açık' : 'Kapalı', on ? 'Açık' : 'Kapalı');
      }).catch(function () {
        setTwoFactorLabel('Durum alınamadı', '—');
      });
    }

    function openTwoFactor() {
      var cloud = window.nexusCloud;
      var panel = document.getElementById('two-factor-panel');
      if (!cloud || !cloud.enabled()) {
        showSecurityToast('İki adımlı doğrulama bulut hesabıyla açılır.', true);
        return;
      }
      if (panel && !panel.classList.contains('hidden')) {
        cancelTwoFactor();
        return;
      }
      cloud.session().then(function (current) {
        if (!current) {
          showSecurityToast('Önce bulut hesabınla giriş yap.', true);
          return;
        }
        return cloud.listFactors().then(function (factors) {
          var verified = factors.filter(function (factor) {
            return (factor.factor_type || factor.factorType) === 'totp' && factor.status === 'verified';
          })[0];
          var help = document.getElementById('two-factor-help');
          var qr = document.getElementById('two-factor-qr');
          var secret = document.getElementById('two-factor-secret');
          var code = document.getElementById('two-factor-code');
          if (code) code.value = '';
          showTwoFactorError('');
          if (verified) {
            twoFactorMode = 'disable';
            twoFactorId = verified.id;
            if (help) { help.textContent = 'Kapatmak için kimlik uygulamasındaki kodu gir.'; help.classList.remove('hidden'); }
            setTwoFactorEnrollUi(false);
            if (qr) qr.classList.add('hidden');
            if (secret) secret.classList.add('hidden');
            if (panel) panel.classList.remove('hidden');
            return;
          }
          return cloud.enrollTotp().then(function (enrolled) {
            var totp = (enrolled && enrolled.totp) || {};
            twoFactorMode = 'enroll';
            twoFactorId = enrolled.id;
            // Adımlar zaten aynı şeyi söylüyor: yardım satırı kurulumda gizlenir
            if (help) { help.textContent = ''; help.classList.add('hidden'); }
            setTwoFactorEnrollUi(true, totp);
            if (qr) {
              var showQr = function (src) {
                if (!src) return;
                qr.src = src;
                qr.classList.remove('hidden');
              };
              var fallbackQr = function () { showQr(totp.qr_code ? qrSrc(totp.qr_code) : ''); };
              if (totp.uri && /^otpauth:\/\//.test(totp.uri)) localQrSrc(totp.uri).then(showQr, fallbackQr);
              else fallbackQr();
            }
            var secretValue = document.getElementById('two-factor-secret-value');
            if (secret) secret.classList.toggle('hidden', !totp.secret);
            if (secretValue) secretValue.textContent = totp.secret || '';
            if (panel) panel.classList.remove('hidden');
          });
        });
      }).catch(function (error) {
        showSecurityToast(twoFactorErrorText(error), true);
      });
    }

    function cancelTwoFactor() {
      var cloud = window.nexusCloud;
      var id = twoFactorId;
      var mode = twoFactorMode;
      closeTwoFactorPanel();
      if (mode === 'enroll' && id && cloud && cloud.unenrollTotp) {
        cloud.unenrollTotp(id).catch(function () { /* yarım kurulum bir sonraki denemede silinir */ });
      }
    }

    function submitTwoFactor() {
      var cloud = window.nexusCloud;
      var mode = twoFactorMode;
      var code = (document.getElementById('two-factor-code').value || '').replace(/\s/g, '');
      var button = document.getElementById('two-factor-submit');
      if (!/^\d{6}$/.test(code)) {
        showTwoFactorError('Kod 6 hane olmalı.');
        return;
      }
      if (!cloud || !twoFactorId) return;
      if (button) button.disabled = true;
      var action = mode === 'disable'
        // verifyTotp ile AAL2 oturumu alındıktan sonra faktörü ID ile sil.
        // Önceden unenrollTotp() parametresiz çağrılıyordu — bu sonuç vermiyordu
        // çünkü "verified" filtresini o zaman onlyId kolu atlıyordu.
        ? cloud.verifyTotp(code, twoFactorId).then(function () { return cloud.unenrollTotp(twoFactorId); })
        : cloud.verifyTotp(code, twoFactorId);
      action.then(function () {
        if (button) button.disabled = false;
        closeTwoFactorPanel();
        refreshTwoFactor();
        showSecurityToast(mode === 'disable' ? 'İki adımlı doğrulama kapatıldı.' : 'İki adımlı doğrulama açık.');
      }).catch(function (error) {
        if (button) button.disabled = false;
        showTwoFactorError(twoFactorErrorText(error));
      });
    }

    // Şifresiz hesap tuhaflığı: Google ile açılmış bir Supabase hesabında şifre HİÇ
    // yoktur, dolayısıyla "mevcut şifreni gir" kapısı aşılamaz bir duvardır. Durum
    // sunucudaki identities listesinden okunur (e-posta kimliği = şifre var). Şifresiz
    // hesapta alan kaldırılır, tek şifre yeter; yetki aktif oturum belirtecinden gelir.
    var pwStatus = null;
    // AAL2 isteyen Supabase projelerinde doğrudan belirleme reddedilir; o zaman
    // kurtarma mektubu devreye girer (e-posta kutusuna erişim = yetki kanıtı).
    var pwRecoveryPending = false;
    function pwEl(id) { return document.getElementById(id); }
    function pwOauth() { return pwStatus === 'oauth'; }
    function applyPasswordMode() {
      const oauth = pwOauth();
      const current = pwEl('current-password');
      const hint = pwEl('password-oauth-hint');
      const title = pwEl('password-title');
      const save = pwEl('password-save-btn');
      const meta = pwEl('password-meta');
      const recovery = pwEl('password-recovery-btn');
      if (current) current.classList.toggle('hidden', oauth);
      if (hint) hint.classList.toggle('hidden', !oauth);
      if (recovery) recovery.classList.toggle('hidden', !pwRecoveryPending);
      if (title) title.textContent = oauth ? 'Şifre Belirle' : 'Şifreyi Değiştir';
      if (save) save.textContent = oauth ? 'Şifre Belirle' : 'Şifreyi Güncelle';
      if (!meta) return;
      if (oauth) { meta.textContent = 'Bu hesapta henüz şifre yok'; return; }
      const updatedAt = nexusGetItem('nexusPasswordUpdatedAt');
      meta.textContent = updatedAt ? ('Son güncelleme ' + updatedAt) : 'Henüz güncellenmedi';
    }
    function refreshPasswordMode() {
      const cloud = window.nexusCloud;
      if (!cloud || !cloud.enabled() || typeof cloud.passwordStatus !== 'function') {
        pwStatus = null;
        applyPasswordMode();
        return Promise.resolve(null);
      }
      if (pwStatus) { applyPasswordMode(); return Promise.resolve(pwStatus); }
      return Promise.resolve(cloud.passwordStatus()).then(function (status) {
        // Bu cihazda şifreyi biz belirlediysek bundan sonra mevcut şifre sorulur:
        // sunucu kimlik listesini geç yansıtabilir, tekrar tek yolla üzerine yazdırmayız.
        pwStatus = (status === 'oauth' && nexusGetItem('nexusPasswordSet') === '1') ? 'password' : (status || 'unknown');
        applyPasswordMode();
        return pwStatus;
      }, function () {
        // Sunucuya ulaşılamadı: tahmin etmek yerine eski (şifre soran) akışa dön.
        pwStatus = 'unknown';
        applyPasswordMode();
        return pwStatus;
      });
    }

    function sendRecoveryLink() {
      if (!requireSignedInAccount()) return;
      const cloud = window.nexusCloud;
      const error = pwEl('password-error');
      function fail(text) {
        if (!error) return;
        error.textContent = text;
        error.classList.remove('hidden');
        showSecurityToast(text, true);
      }
      if (!cloud || typeof cloud.recover !== 'function') return fail('Şifre bağlantısı şu anda gönderilemiyor.');
      const email = localStorage.getItem('nexusCurrentUser') || nexusGetItem('nexusUserEmail') || '';
      if (!email) return fail('Giriş e-postan bulunamadı; önce giriş yap.');
      return Promise.resolve(cloud.recover(email)).then(function () {
        pwRecoveryPending = false;
        // Mektup yolda: eski hata satırı panelde asılı kalmasın, aksi halde
        // kullanıcı "gönderildi" mesajını başarısızlık sanabilir.
        if (error) { error.textContent = ''; error.classList.add('hidden'); }
        applyPasswordMode();
        showSecurityToast('Şifre belirleme bağlantısı e-postana gönderildi ✓');
      }, function () {
        fail('Bağlantı gönderilemedi. Birazdan tekrar dene.');
      });
    }

    function syncSecurityState() {
      refreshTwoFactor();

      refreshPasswordMode();
      document.getElementById('recovery-email').value = nexusGetItem('nexusRecoveryEmail') || nexusGetItem('nexusUserEmail') || '';
      var accountEmailEl = document.getElementById('email-current');
      if (accountEmailEl) {
        var accountEmail = localStorage.getItem('nexusCurrentUser') || '';
        accountEmailEl.textContent = 'Mevcut adres: ' + (accountEmail || '—');
        var emailMeta = document.getElementById('email-meta');
        if (emailMeta) emailMeta.textContent = accountEmail ? 'Hesabının giriş adresi' : 'Önce bulut hesabınla giriş yap';
      }
      const phoneEl = document.getElementById('recovery-phone');
      if (phoneEl) {
        phoneEl.placeholder = (window.nexusT ? window.nexusT('+90 5XX XXX XX XX', '+1 (555) 000-0000') : (window.nexusLang === 'en' ? '+1 (555) 000-0000' : '+90 5XX XXX XX XX'));
        phoneEl.value = nexusGetItem('nexusRecoveryPhone') || '';
      }
    }

    function savePassword() {
      const current = document.getElementById('current-password').value;
      const next = document.getElementById('new-password').value;
      const confirm = document.getElementById('confirm-password').value;
      const error = document.getElementById('password-error');
      const cloud = window.nexusCloud && window.nexusCloud.enabled();
      const minLen = cloud ? 6 : 4;
      function fail(text) {
        error.textContent = text;
        error.classList.remove('hidden');
        showSecurityToast(text, true);
      }
      // Şifresi olmayan hesapta "mevcut şifre" sorulmaz: öyle bir şifre yok.
      if (!pwOauth() && !current) return fail('Mevcut şifreni gir.');
      if (next.length < minLen) return fail('Yeni şifre en az ' + minLen + ' karakter olmalı.');
      if (next !== confirm) return fail('Yeni şifre tekrar alanı eşleşmiyor.');
      function done(first) {
        nexusSetItem('nexusPasswordUpdatedAt', new Date().toLocaleDateString((window.nexusLocale || 'tr-TR')));
        error.classList.add('hidden');
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-password').value = '';
        syncSecurityState();
        showSecurityToast(first === true ? 'Şifren belirlendi ✓' : 'Şifre güncellendi ✓');
      }
      // Bulut hesabı: şifre Supabase'te değişir (mevcut şifre sunucuda doğrulanır). Şifre hiçbir yerde düz metin saklanmaz.
      if (cloud) {
        const settingFirst = pwOauth();
        const saving = settingFirst
          ? window.nexusCloud.setPasswordWithSession(next)
          : window.nexusCloud.changePassword(current, next);
        Promise.resolve(saving).then(function () {
          if (!settingFirst) return done(false);
          nexusSetItem('nexusPasswordSet', '1');
          pwStatus = 'password';
          // Çevrimdışı giriş de açılsın: aynı şifre cihazda tuzlu PBKDF2 özeti olarak
          // saklanır. Yerel kasa olmadan bu hesap telefonda/tablette çevrimdışı hiç
          // giriş yapamazdı.
          const owner = localStorage.getItem('nexusCurrentUser') || '';
          const local = window.nexusLocalPassword && owner ? window.nexusLocalPassword.set(owner, next) : null;
          if (!local) return done(true);
          return Promise.resolve(local).then(function () { done(true); });
        }).catch(function (e) {
          const text = String((e && e.message) || '');
          const refused = /reauth|second factor|aal2|sensitive/i.test(text) || (e && (e.status === 401 || e.status === 403));
          if (settingFirst && refused) {
            // Oturum tek adımıyla yetki yetmiyor: kurtarma mektubu gösterilir.
            pwRecoveryPending = true;
            applyPasswordMode();
            return fail('Bu işlem ek doğrulama istiyor. Aşağıdan şifre belirleme bağlantısı isteyebilirsin.');
          }
          if (/invalid login credentials/i.test(text)) fail('Mevcut şifre yanlış.');
          else if (/same|different/i.test(text)) fail('Yeni şifre eskisinden farklı olmalı.');
          else if (/oturum yok/i.test(text)) fail('Oturum bulunamadı. Çıkış yapıp tekrar giriş yap.');
          else fail(text || 'Şifre güncellenemedi.');
        });
        return;
      }
      // Yerel hesap: tuzlu PBKDF2 özeti olarak saklanır. İki tur hash sürerken buton kilitli
      // kalır; çift dokunuş aynı güncellemeyi iki kez başlatmasın.
      const email = localStorage.getItem('nexusCurrentUser') || '';
      const pwButton = document.getElementById("password-save-btn");
      const pwIdleLabel = pwButton ? pwButton.textContent.trim() : '';
      const unlockPwButton = function () {
        if (!pwButton) return;
        pwButton.disabled = false;
        pwButton.textContent = pwIdleLabel;
      };
      if (pwButton) {
        pwButton.disabled = true;
        pwButton.textContent = (window.nexusT ? nexusT('Kaydediliyor…', 'Saving…') : 'Kaydediliyor…');
      }
      window.nexusLocalPassword.verify(email, current).then(function (ok) {
        if (ok === false) { unlockPwButton(); return fail('Mevcut şifre yanlış.'); }
        return window.nexusLocalPassword.set(email, next).then(function () { unlockPwButton(); done(false); });
      }).catch(function () { unlockPwButton(); fail('Şifre güncellenemedi.'); });
    }

    function saveRecoveryMethods() {
      nexusSetItem('nexusRecoveryEmail', document.getElementById('recovery-email').value.trim());
      nexusSetItem('nexusRecoveryPhone', document.getElementById('recovery-phone').value.trim());
      showSecurityToast('Kurtarma bilgileri kaydedildi ✓');
    }

    function saveAccountEmail() {
      if (!requireSignedInAccount()) return;
      const input = document.getElementById('new-account-email');
      const error = document.getElementById('email-error');
      const cloud = window.nexusCloud;
      const val = (input.value || '').trim();
      function fail(text) {
        error.textContent = text;
        error.classList.remove('hidden');
        showSecurityToast(text, true);
      }
      if (!cloud || !cloud.enabled() || typeof cloud.changeEmail !== 'function') {
        fail('E-posta değiştirme bulut hesabıyla çalışır. Önce giriş yap.');
        return;
      }
      if (!val || val.indexOf('@') < 1 || !/^\S+@\S+\.\S+$/.test(val)) {
        fail('Geçerli bir e-posta adresi gir.');
        return;
      }
      // Girilen adres zaten bu hesabın adresiyse sunucuya gitmeden açıkça söyle.
      var currentEmail = String(localStorage.getItem('nexusCurrentUser') || '').trim().toLowerCase();
      if (currentEmail && val.toLowerCase() === currentEmail) {
        fail('Bu zaten şu an kullandığın e-posta adresi. Farklı bir adres gir.');
        return;
      }
      cloud.changeEmail(val).then(function () {
        error.classList.add('hidden');
        input.value = '';
        showSecurityToast('Doğrulama bağlantısı ' + val + ' adresine gönderildi ✓');
      }).catch(function (e) {
        var text = String((e && e.message) || '');
        var code = String((e && e.code) || '');
        // Gerçek nedene göre ayrı mesajlar; "zaten bağlı" yalnızca sunucu bunu açıkça bildirdiğinde (email_exists) söylenir.
        if (code === 'email_exists' || /already (been )?registered|already exists/i.test(text)) fail('Bu e-posta adresi başka bir hesapta kayıtlı. Başka bir adres dene.');
        else if (code === 'same_email' || /should be different|same email/i.test(text)) fail('Bu zaten şu an kullandığın e-posta adresi. Farklı bir adres gir.');
        else if (code === 'over_email_send_rate_limit' || (e && e.status === 429)) fail('Çok sık denendi. Birkaç dakika sonra tekrar dene.');
        else if (code === 'email_address_invalid' || code === 'validation_failed') fail('Geçerli bir e-posta adresi gir.');
        else if (/not allowed|not authorized/i.test(text)) fail('Bu e-posta sağlayıcısıyla kayıt yapılamıyor.');
        else if (/oturum yok/i.test(text)) fail('Oturum bulunamadı. Çıkış yapıp tekrar giriş yap.');
        else fail((text || 'E-posta değiştirilemedi.') + (code ? ' (' + code + ')' : ''));
      });
    }

    function renderSessions() {
      const sessions = getSessions();
      const current = sessions.find(item => item.current) || sessions[0];
      document.getElementById('current-session-title').textContent = current ? current.name : 'Bu Cihaz';
      document.getElementById('current-session-meta').textContent = current ? current.meta : 'Yerel oturum açık';
      var sessionIconEl = document.getElementById('current-session-icon');
      if (sessionIconEl) sessionIconEl.setAttribute('data-lucide', sessionIcon(current && current.name));

      const others = sessions.filter(item => !item.current);
      document.getElementById('trusted-count-label').textContent = 'Güvenilir Cihazlar (' + sessions.length + ')';
      const list = document.getElementById('trusted-devices-list');
      if (!others.length) {
        list.innerHTML = '<div class="rounded-2xl border border-dashed border-slate-200 px-4 py-4 text-sm text-slate-500">Başka kayıtlı oturum veya güvenilir cihaz yok.</div>';
        return;
      }
      list.innerHTML = others.map((session, index) => (
        '<div class="rounded-2xl bg-slate-50 px-4 py-4 flex items-center justify-between gap-3">' +
          '<div class="min-w-0">' +
            '<p class="text-sm font-semibold truncate">' + escapeHtml(session.name || 'Cihaz') + '</p>' +
            '<p class="text-xs text-slate-500 truncate mt-1">' + escapeHtml(session.meta || 'Kayıtlı cihaz') + '</p>' +
          '</div>' +
          '<button type="button" data-security-action="remove-session" data-index="' + index + '" class="text-xs font-bold text-red-500">Kaldır</button>' +
        '</div>'
      )).join('');
    }

    function removeSession(index) {
      const sessions = getSessions();
      const others = sessions.filter(item => !item.current);
      others.splice(index, 1);
      const current = sessions.find(item => item.current);
      nexusSetItem(SESSION_KEY, JSON.stringify([current].concat(others)));
      renderSessions();
    }

    function signOutOtherSessions() {
      if (!requireSignedInAccount()) return;
      const current = getSessions().find(item => item.current);
      nexusSetItem(SESSION_KEY, JSON.stringify(current ? [current] : []));
      renderSessions();
      showSecurityToast('Diğer oturumlar kapatıldı ✓');
    }

    function escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // ---- Hesabımı Sil (issue #11, KVKK/GDPR self-servis) ----
    // Bulut oturumu varsa Edge Function gerçek silmeyi yapar; yoksa yerel veri
    // temizlenir ve dürüstçe söylenir. Aktif abonelik varsa önce iptal yönlendirmesi.
    window.requestAccountDeletion = async function () {
      if (!requireSignedInAccount()) return;
      var btn = document.getElementById('delete-account-btn');
      if (btn.dataset.stage !== 'confirm') {
        btn.dataset.stage = 'confirm';
        btn.textContent = 'Emin misin? Tekrar dokunarak sil';
        setTimeout(function () { btn.dataset.stage = ''; btn.textContent = 'Hesabımı Sil'; }, 4000);
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Siliniyor…';
      try {
        // Oturum doğrudan depodan OKUNMAZ: kaydedilen nesne camelCase taşır (accessToken)
        // ve anahtarı büyük/küçük harf farkıyla iki yere düşebiliyor. Eskiden access_token
        // hiç bulunmadığı için silme isteği gönderilmiyor, bulut kullanıcısına "hesabın yok"
        // deniyordu (KVKK/GDPR self-servis silme çalışmıyordu). cloud-sync'in kendi API'si
        // hem anahtar yazımlarını dener hem de süresi dolmuş belirteci tazeler.
        var cloud = window.nexusCloud;
        var session = window.nexusCloud ? await window.nexusCloud.session() : null;
        var cfg = window.NEXUS_CLOUD || null;
        if (session && session.accessToken && cfg && cfg.url) {
          if (!cloud || typeof cloud.rest !== 'function') throw new Error('server');
          var out;
          try {
            // Raw fetch yerine merkezi rest/api kapısı: pending, signOut generation ve
            // eski token yanıtları hesap silme sonucunu da sahte başarıya dönüştüremez.
            out = await cloud.rest('/functions/v1/delete-account', { method: 'POST' }) || {};
          } catch (err) {
            if (err && err.status === 404) throw new Error('function-missing');
            if (err && err.status === 409) throw new Error('owned-household');
            if (err && (err.status === 401 || err.status === 403)) throw new Error('session-expired');
            throw err;
          }
          // Hesap sunucuda silindi: cihazdaki oturum kaydı da bırakılmaz.
          try { await cloud.signOut(); } catch (e) {}
          if (out.hadSubscription) {
            showSecurityToast('Hesap silindi. Aboneliğini Whop hesabından iptal etmeyi unutma.', false);
          } else {
            showSecurityToast('Hesabın ve verilerin silindi.', false);
          }
          setTimeout(function () { location.href = 'index.html'; }, 1600);
          return;
        }
        throw new Error('no-session');
      } catch (err) {
        // Dürüst geri dönüş: sunucu fonksiyonu dağıtılmamışsa sahte başarı gösterilmez
        btn.disabled = false;
        btn.dataset.stage = '';
        btn.textContent = 'Hesabımı Sil';
        var reason = String(err && err.message || '');
        var messages = { 'no-session': 'Bu cihazdaki NEXUS verilerini silmek için Ayarlar → Çıkış Yap yeterli; bulut hesabı yok.', 'function-missing': 'Hesap silme fonksiyonu henüz dağıtılmadı. Şimdilik çıkış yapabilirsin.', 'owned-household': 'Önce oluşturduğun aile evini sil veya sahipliğini devret, sonra tekrar dene.', 'session-expired': 'Oturumun süresi dolmuş. Yeniden giriş yapıp tekrar dene.' };
        showSecurityToast(messages[reason] || (err instanceof TypeError ? 'Hesap silinemedi. Bağlantını kontrol edip tekrar dene.' : 'Hesap silinemedi. Lütfen biraz sonra tekrar dene.'), reason !== 'no-session');
      }
    };

    syncSecurityState();
    renderSessions();
    lucide.createIcons();



function showSecurityToast(msg, isError) {
  // Dil İngilizce ise nexusTr ile çevir; sonra ortak bildirim şeridinde göster
  var text = (window.nexusTr ? window.nexusTr(String(msg || '')) : String(msg || ''));
  window.nexusToast(text, { type: isError ? 'error' : 'success' });
}

var securityBack = document.getElementById("security-back");
if (securityBack) {
  securityBack.addEventListener("click", function (event) {
    if (window.history.length <= 1) return;
    event.preventDefault();
    window.history.back();
  });
}

document.addEventListener("click", function (event) {
  var target = event.target && event.target.closest
    ? event.target.closest("[data-security-action]")
    : null;
  if (!target) return;

  switch (target.getAttribute("data-security-action")) {
    case "toggle-section":
      toggleSection(target.getAttribute("data-section"));
      break;
    case "save-password":
      savePassword();
      break;
    case "send-recovery-link":
      sendRecoveryLink();
      break;
    case "save-account-email":
      saveAccountEmail();
      break;
    case "open-two-factor":
      openTwoFactor();
      break;
    case "copy-two-factor":
      copyTwoFactorSecret();
      break;
    case "cancel-two-factor":
      cancelTwoFactor();
      break;
    case "submit-two-factor":
      submitTwoFactor();
      break;
    case "save-recovery":
      saveRecoveryMethods();
      break;
    case "sign-out-other-sessions":
      signOutOtherSessions();
      break;
    case "delete-account":
      requestAccountDeletion();
      break;
    case "remove-session":
      removeSession(Number(target.getAttribute("data-index")));
      break;
  }
});
