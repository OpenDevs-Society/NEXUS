(function () {
  var byokProvider = document.getElementById('byok-provider');
  var byokKey = document.getElementById('byok-api-key');
  var byokSave = document.getElementById('byok-save-btn');
  var byokClear = document.getElementById('byok-clear-btn');
  var byokStatus = document.getElementById('byok-status');
  var VALID_BYOK = { groq: 1, gemini: 1, openrouter: 1 };

  function setByokStatus(msg, isError) {
    if (!byokStatus) return;
    byokStatus.textContent = msg || '';
    byokStatus.style.color = isError ? '#e11d48' : '';
  }

  if (!byokProvider || !byokKey) return;

  try {
    if (!window.nexusPreview) {
      var savedProv = (localStorage.getItem('nexusByokProvider') || '').trim().toLowerCase();
      var savedKey = localStorage.getItem('nexusByokKey') || '';
      if (VALID_BYOK[savedProv]) byokProvider.value = savedProv;
      if (savedKey) {
        byokKey.value = savedKey;
        setByokStatus('Yerel anahtar kayıtlı.');
      }
    }
  } catch (e) {}

  if (byokSave) {
    byokSave.addEventListener('click', function () {
      if (window.nexusPreview) return;
      var prov = (byokProvider.value || '').trim().toLowerCase();
      var key = (byokKey.value || '').trim();
      try {
        if (!prov) {
          localStorage.removeItem('nexusByokProvider');
          localStorage.removeItem('nexusByokKey');
          byokKey.value = '';
          setByokStatus('NEXUS AI varsayılanına dönüldü.');
          return;
        }
        if (!VALID_BYOK[prov]) {
          setByokStatus('Geçerli bir sağlayıcı seç.', true);
          return;
        }
        if (!key) {
          setByokStatus('API anahtarını gir.', true);
          return;
        }
        localStorage.setItem('nexusByokProvider', prov);
        localStorage.setItem('nexusByokKey', key);
        setByokStatus('Bu cihaza yerel olarak kaydedildi.');
      } catch (e) {
        setByokStatus('Yerel depolamaya kaydedilemedi.', true);
      }
    });
  }

  if (byokClear) {
    byokClear.addEventListener('click', function () {
      if (window.nexusPreview) return;
      try {
        localStorage.removeItem('nexusByokProvider');
        localStorage.removeItem('nexusByokKey');
      } catch (e) {}
      byokProvider.value = '';
      byokKey.value = '';
      setByokStatus('BYOK ayarları temizlendi.');
    });
  }
})();
