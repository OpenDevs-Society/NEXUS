// Kurulum kodu gerçek bir cihaz eklemez; ne olduğunu dürüstçe söyler ve yerel ağ yoluna yönlendirir.
    function confirmSetupCode() {
      var input = document.getElementById('setup-code-input');
      var error = document.getElementById('error-message');
      var digits = (input.value || '').replace(/\D/g, '');

      if (digits.length !== 8) {
        error.classList.add('nx-error-show');
        setTimeout(() => error.classList.remove('nx-error-show'), 2500);
        return;
      }
      var parsed = window.nexusParseSetupCode ? nexusParseSetupCode(digits) : { type: 'homekit' };
      var msg = window.nexusSetupCodeMessage ? nexusSetupCodeMessage(parsed.type) : { title: 'Kurulum kodu', text: '' };
      var box = document.getElementById('setup-code-result');
      if (!box) {
        box = document.createElement('div');
        box.id = 'setup-code-result';
        box.setAttribute('role', 'status');
        document.getElementById('verify-btn').insertAdjacentElement('afterend', box);
      }
      box.innerHTML = '<p class="nx-setup-title">' + msg.title + '</p>' +
        '<p class="nx-setup-text">' + msg.text + '</p>' +
        '<button type="button" class="nx-setup-btn" data-setup-action="pair">Yerel ağdan ekle</button>';
    }

    function updateDigitBoxes(value) {
      var boxes = document.querySelectorAll('.digit');
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].textContent = value[i] || '';

        // Active state for the current box to type in
        if (i === value.length || (value.length === 8 && i === 7)) {
          boxes[i].classList.add('active');
        } else {
          boxes[i].classList.remove('active');
        }
      }
    }

    document.getElementById('setup-code-input').addEventListener('input', function (event) {
      var digits = event.target.value.replace(/\D/g, '').slice(0, 8);
      event.target.value = digits;
      updateDigitBoxes(digits);

      if (digits.length === 8) {
        document.getElementById('error-message').classList.remove('nx-error-show');
      }
    });

    document.addEventListener('DOMContentLoaded', function () {
      var input = document.getElementById('setup-code-input');
      if (!input) return;

      updateDigitBoxes('');

      // Auto focus slightly after load for UX
      setTimeout(function () { input.focus(); }, 400);

      // Yapıştırma: "1234-5678" gibi biçimli kodlar maxlength'e takılmadan rakamlara indirgenir.
      input.addEventListener('paste', function (event) {
        var text = (event.clipboardData || window.clipboardData);
        text = text && text.getData ? text.getData('text') : '';
        if (!text) return;
        event.preventDefault();
        var digits = text.replace(/\D/g, '').slice(0, 8);
        input.value = digits;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });

      // Submit on enter
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') confirmSetupCode();
      });

      // Re-focus when clicking anywhere in the container
      document.querySelector('.code-container').addEventListener('click', function() {
        input.focus();
      });
    });
    document.getElementById('setup-code-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
    document.getElementById('verify-btn').addEventListener('click', confirmSetupCode);
    document.addEventListener('click', function (event) {
      var pairButton = event.target.closest('[data-setup-action="pair"]');
      if (pairButton && typeof window.nexusOpenLanPairing === 'function') window.nexusOpenLanPairing();
    });
