let mediaStream = null;
    let videoTrack = null;
    let torchOn = false;
    let scanFrameId = 0;
    let scanLocked = false;
var scanHelpReturnFocus = null;

    function toggleScanHelp(forceState) {
      const modal = document.getElementById('scan-help-modal');
      if (!modal) return;
      const shouldShow = typeof forceState === 'boolean' ? forceState : modal.classList.contains('hidden');
      if (shouldShow) {
        scanHelpReturnFocus = document.activeElement;
        modal.classList.remove('hidden');
        modal.setAttribute('aria-hidden', 'false');
        var closeButton = modal.querySelector('[data-scan-action="help-close"]');
        if (closeButton) closeButton.focus();
      } else {
        modal.classList.add('hidden');
        modal.setAttribute('aria-hidden', 'true');
        if (scanHelpReturnFocus && typeof scanHelpReturnFocus.focus === 'function') scanHelpReturnFocus.focus();
      }
    }

    function setScanStatus(message) {
      const status = document.getElementById('scan-status');
      if (status) status.textContent = message;
    }

    function openSetupCodeEntry() {
      window.location.href = 'nexus-setup-code.html';
    }

    // Okunan QR içeriği: yerel ağ adresiyse eşleştirme ekranında cihaz gerçekten tanınır;
    // Matter/HomeKit/Wi-Fi kodlarında sahte cihaz eklenmez, açıklama gösterilir.
    function handleDetectedCode(rawValue) {
      if (scanLocked || !rawValue) return;
      var parsed = window.nexusParseSetupCode ? nexusParseSetupCode(rawValue) : { type: 'unknown' };
      scanLocked = true;
      stopCamera();
      if (parsed.type === 'lan') {
        setScanStatus('Yerel ağ adresi bulundu: ' + parsed.host + '. Cihaz tanınıyor…');
        nexusOpenLanPairing(parsed.host);
        return;
      }
      var msg = nexusSetupCodeMessage(parsed.type);
      setScanStatus(msg.title + ' — ' + msg.text);
      var host = document.getElementById('scan-status');
      if (host && !document.getElementById('scan-lan-btn')) {
        host.insertAdjacentHTML('afterend', '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">' +
          '<button id="scan-lan-btn" type="button" data-scan-action="lan-pair" style="min-height:44px;padding:0 18px;border-radius:9999px;background:var(--nx-accent,#4C7DFF);color:#fff;font-weight:700;font-size:14px">Yerel ağdan ekle</button>' +
          '<button type="button" data-scan-action="rescan" style="min-height:44px;padding:0 18px;border-radius:9999px;background:rgba(255,255,255,.15);color:#fff;font-weight:700;font-size:14px">Tekrar tara</button></div>');
      }
    }

    async function initCameraPreview() {
      const video = document.getElementById('camera-preview');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setScanStatus('Bu ortam kamera erişimini desteklemiyor.');
        disableTorch('Fener Desteklenmiyor');
        return;
      }

      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' }
          },
          audio: false
        });

        video.srcObject = mediaStream;
        await video.play();
        videoTrack = mediaStream.getVideoTracks()[0] || null;
        setScanStatus('QR kodunu taratın veya kurulum kodunu girin.');
        updateTorchAvailability();
        scanLoop();
      } catch (error) {
        console.warn('Kamera erişimi sağlanamadı.', error);
        setScanStatus('Kamera açılamadı. Tarayıcı izinlerini kontrol edin veya kurulum kodunu girin.');
        disableTorch('Fener Kullanılamıyor');
      }
    }

    function disableTorch(label) {
      const button = document.getElementById('torch-button');
      const text = document.getElementById('torch-label');
      button.disabled = true;
      if (text) text.textContent = label;
      // Çalışmayan bir fener düğmesi gösterilmez; boş hücre ızgarayı dengeli tutar.
      button.classList.add('invisible');
      button.setAttribute('aria-hidden', 'true');
    }

    // Fener düğmesi HTML'de gizli başlar; yalnızca kamera izi gerçekten fener desteği bildirirse görünür
    // (önceden varsayılan görünür olduğundan destek yoksa ekranda anlık görünüp kayboluyordu).
    function updateTorchAvailability() {
      const button = document.getElementById('torch-button');
      const text = document.getElementById('torch-label');
      if (!videoTrack || typeof videoTrack.getCapabilities !== 'function') {
        disableTorch('Fener Kullanılamıyor');
        return;
      }
      const capabilities = videoTrack.getCapabilities();
      if (!capabilities.torch) {
        disableTorch('Fener Desteklenmiyor');
        return;
      }
      button.disabled = false;
      button.classList.remove('invisible');
      button.removeAttribute('aria-hidden');
      if (text) text.textContent = torchOn ? 'Fener Açık' : 'Fener Kapalı';
    }

    async function toggleTorch(button) {
      if (!videoTrack) {
        await initCameraPreview();
        return;
      }
      try {
        const capabilities = videoTrack.getCapabilities ? videoTrack.getCapabilities() : {};
        if (!capabilities.torch) {
          setScanStatus('Bu cihaz veya bağlantı fener desteği sunmuyor.');
          disableTorch('Fener Desteklenmiyor');
          return;
        }
        torchOn = !torchOn;
        await videoTrack.applyConstraints({ advanced: [{ torch: torchOn }] });
        button.classList.toggle('text-[#22D3EE]', torchOn);
        document.getElementById('torch-label').textContent = torchOn ? 'Fener Açık' : 'Fener Kapalı';
      } catch (error) {
        console.warn('Fener değiştirilemedi.', error);
        setScanStatus('Fener değiştirilemedi. Kamera erişimini tekrar deneyin.');
      }
    }

    async function decodeWithBarcodeDetector(bitmap) {
      if (!('BarcodeDetector' in window)) return null;
      // Telefon uygulamasında WebView'ın BarcodeDetector'ı (Play Hizmetleri sürümü uyuşmazsa) uygulamayı çökertir; jsQR okur.
      if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) return null;
      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      const codes = await detector.detect(bitmap);
      return codes[0]?.rawValue || null;
    }

    function decodeWithJsQr(canvas, width, height) {
      if (typeof window.jsQR !== 'function') return null;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const image = context.getImageData(0, 0, width, height);
      const result = window.jsQR(image.data, width, height);
      return result?.data || null;
    }

    async function scanLoop() {
      const video = document.getElementById('camera-preview');
      const canvas = document.getElementById('scan-canvas');
      if (scanLocked || !video || !canvas || video.readyState < 2) {
        scanFrameId = requestAnimationFrame(scanLoop);
        return;
      }

      const width = video.videoWidth;
      const height = video.videoHeight;
      if (!width || !height) {
        scanFrameId = requestAnimationFrame(scanLoop);
        return;
      }

      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(video, 0, 0, width, height);

      try {
        const bitmap = await createImageBitmap(canvas);
        const detected = await decodeWithBarcodeDetector(bitmap);
        bitmap.close();
        if (detected) {
          handleDetectedCode(detected);
          return;
        }
      } catch (error) {
        // BarcodeDetector path is optional; jsQR fallback handles unsupported browsers.
      }

      const fallbackValue = decodeWithJsQr(canvas, width, height);
      if (fallbackValue) {
        handleDetectedCode(fallbackValue);
        return;
      }

      scanFrameId = requestAnimationFrame(scanLoop);
    }

    function stopCamera() {
      if (scanFrameId) cancelAnimationFrame(scanFrameId);
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
      mediaStream = null;
      videoTrack = null;
    }

    document.getElementById('album-input').addEventListener('change', async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      try {
        const bitmap = await createImageBitmap(file);
        const canvas = document.getElementById('scan-canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(bitmap, 0, 0);
        bitmap.close();

        let value = null;
        try {
          const detectBitmap = await createImageBitmap(file);
          value = await decodeWithBarcodeDetector(detectBitmap);
          detectBitmap.close();
        } catch (error) {
          value = null;
        }

        if (!value) value = decodeWithJsQr(canvas, canvas.width, canvas.height);

        if (value) {
          handleDetectedCode(value);
        } else {
          setScanStatus('Fotoğrafta okunabilir QR kodu bulunamadı.');
        }
      } catch (error) {
        console.warn('Albüm taraması başarısız.', error);
        setScanStatus('Fotoğraf taranamadı. Başka bir görsel deneyin.');
      }
    });

    document.getElementById('scan-help-modal').addEventListener('click', (event) => {
      if (event.target.id === 'scan-help-modal') toggleScanHelp(false);
    });

    document.getElementById('scan-back').addEventListener('click', function () { window.location.href = 'nexus-pair.html'; });
    document.getElementById('scan-help-open').addEventListener('click', function () { toggleScanHelp(true); });
    document.getElementById('manual-add-cta').addEventListener('click', openSetupCodeEntry);
    document.getElementById('torch-button').addEventListener('click', function () { toggleTorch(this); });
    document.addEventListener('click', function (event) {
      var action = event.target.closest ? event.target.closest('[data-scan-action]') : null;
      if (!action) return;
      var name = action.getAttribute('data-scan-action');
      if (name === 'help-close') toggleScanHelp(false);
      else if (name === 'lan-pair') nexusOpenLanPairing();
      else if (name === 'rescan') window.location.reload();
    });
    document.addEventListener('keydown', function (event) {
      var modal = document.getElementById('scan-help-modal');
      if (!modal || modal.classList.contains('hidden')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        toggleScanHelp(false);
      } else if (event.key === 'Tab') {
        var buttons = modal.querySelectorAll('button:not([disabled])');
        if (!buttons.length) return;
        var first = buttons[0], last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }, true);

    window.addEventListener('beforeunload', stopCamera);
    initCameraPreview();
