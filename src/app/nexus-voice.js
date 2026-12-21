/* NEXUS — Canlı Karşılıklı Sesli Sohbet (68 dil).
   Dikte (yalnız sesten metne) kaldırıldı: mikrofon düğmesine basılınca
   canlı sesli sohbet ekranı açılır; kullanıcı konuşur → konuşma bitince
   otomatik algılanır → asistan kullanıcının dilinde yanıtlar ve doğal
   insan sesiyle (Worker Neural TTS → Piper → doğal sistem sesi) seslendirir
   → yanıt bitince tekrar otomatik dinlemeye döner. */
(function () {
  var callActive = false;
  var phase = 'idle'; // 'listening' | 'thinking' | 'speaking' | 'idle'
  var activeStream = null;
  var activeRecorder = null;
  var activeRec = null;
  var activeAudioCtx = null;
  var silenceTimer = null;
  var maxTimer = null;
  var overlayEl = null;

  function T(tr, en) {
    if (window.nexusT) return window.nexusT(tr, en);
    return (document.documentElement.lang || 'tr').slice(0, 2) === 'tr' ? tr : en;
  }
  function voiceLang() {
    var ui = window.nexusUiLang || window.nexusLang || ((document.documentElement.lang || 'tr').slice(0, 2));
    return String(ui || 'tr').toLowerCase();
  }
  function voiceLocale() {
    var code = voiceLang();
    var reg = window.NEXUS_COMMUNITY_LANGS || {};
    if (code && reg[code] && reg[code].locale) return reg[code].locale;
    if (window.nexusLocale) return window.nexusLocale;
    return code === 'tr' ? 'tr-TR' : code === 'en' ? 'en-US' : code;
  }
  function nxRecorderSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }
  function nxSpeechSupported() {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }
  function nxSkipBrowserSpeech() {
    try {
      if (window.nexusDesktop || location.protocol === 'nexus:') return true;
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) return true;
      if (/Electron/i.test(navigator.userAgent || '')) return true;
    } catch (e) {}
    return false;
  }
  function nxPickAudioMime() {
    var list = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    for (var i = 0; i < list.length; i++) {
      try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(list[i])) return list[i]; } catch (e) {}
    }
    return '';
  }
  function stopStream(stream) {
    try { (stream.getTracks() || []).forEach(function (t) { t.stop(); }); } catch (e) {}
  }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    var style = document.createElement('style');
    style.textContent =
      '#nx-voice-call{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:32px;background:rgba(15,23,42,0.72);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);color:#fff;}' +
      '#nx-voice-call.hidden{display:none!important;}' +
      '.nx-v-orb{width:136px;height:136px;border-radius:9999px;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 32% 28%,#a5b4fc,#5b8dff 52%,#4338ca 100%);box-shadow:0 0 0 0 rgba(99,102,241,.45),0 22px 60px rgba(79,70,229,.45);transition:transform .2s ease;}' +
      '.nx-v-orb:active{transform:scale(.95);}' +
      '.nx-v-orb.is-listening{animation:nxVListen 1.8s ease-in-out infinite;}' +
      '.nx-v-orb.is-speaking{animation:nxVSpeak 1.05s ease-in-out infinite;}' +
      '.nx-v-orb.is-thinking{opacity:.88;animation:nxVThink 1.3s ease-in-out infinite;}' +
      '@keyframes nxVListen{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(99,102,241,.55),0 22px 60px rgba(79,70,229,.45)}50%{transform:scale(1.06);box-shadow:0 0 0 28px rgba(99,102,241,0),0 28px 70px rgba(79,70,229,.55)}}' +
      '@keyframes nxVSpeak{0%,100%{transform:scale(1)}50%{transform:scale(1.11)}}' +
      '@keyframes nxVThink{0%,100%{transform:scale(.96)}50%{transform:scale(1.02)}}' +
      '.nx-v-status{font-size:20px;font-weight:700;letter-spacing:-.01em;margin:0;text-align:center;}' +
      '.nx-v-sub{font-size:14px;color:rgba(241,245,249,.86);max-width:460px;min-height:22px;text-align:center;line-height:1.5;margin:0;}' +
      '.nx-v-actions{display:flex;align-items:center;gap:12px;margin-top:8px;}' +
      '.nx-v-end{display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:9999px;border:0;cursor:pointer;background:#ef4444;color:#fff;font-size:15px;font-weight:700;box-shadow:0 10px 28px rgba(239,68,68,.35);}' +
      '.nx-v-end:hover{background:#dc2626;}';
    document.head.appendChild(style);

    var el = document.createElement('div');
    el.id = 'nx-voice-call';
    el.className = 'hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', T('Sesli Sohbet', 'Voice Chat'));
    el.innerHTML =
      '<button type="button" id="nx-v-orb" class="nx-v-orb" aria-label="' + T('Konuşmayı kes / dinle', 'Interrupt / listen') + '">' +
      '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>' +
      '</button>' +
      '<p id="nx-v-status" class="nx-v-status"></p>' +
      '<p id="nx-v-sub" class="nx-v-sub"></p>' +
      '<div class="nx-v-actions">' +
      '<button type="button" id="nx-v-end" class="nx-v-end">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
      '<span>' + T('Bitir', 'End') + '</span></button></div>';
    document.body.appendChild(el);
    el.querySelector('#nx-v-end').addEventListener('click', endCall);
    el.querySelector('#nx-v-orb').addEventListener('click', function () {
      if (!callActive) return;
      if (phase === 'speaking') {
        if (window.nexusSpeech) window.nexusSpeech.stop();
        listenTurn();
      } else if (phase === 'listening' && activeRecorder && activeRecorder.state === 'recording') {
        try { activeRecorder.stop(); } catch (e) {}
      } else if (phase === 'listening' && activeRec) {
        try { activeRec.stop(); } catch (e) {}
      }
    });
    overlayEl = el;
    return el;
  }

  function setPhase(nextPhase, statusText, subText) {
    phase = nextPhase;
    var el = ensureOverlay();
    var orb = el.querySelector('#nx-v-orb');
    var st = el.querySelector('#nx-v-status');
    var sub = el.querySelector('#nx-v-sub');
    orb.classList.remove('is-listening', 'is-speaking', 'is-thinking');
    if (nextPhase === 'listening') orb.classList.add('is-listening');
    else if (nextPhase === 'speaking') orb.classList.add('is-speaking');
    else if (nextPhase === 'thinking') orb.classList.add('is-thinking');
    if (statusText !== undefined) st.textContent = statusText;
    if (subText !== undefined) sub.textContent = subText;
  }

  function setMicBtn(on) {
    var btn = document.getElementById('chat-mic');
    if (!btn) return;
    btn.classList.toggle('nx-rec', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? T('Sesli sohbeti bitir', 'End voice chat') : T('Sesli sohbet', 'Voice chat'));
  }

  function cleanupCapture() {
    if (silenceTimer) { clearInterval(silenceTimer); silenceTimer = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
    if (activeAudioCtx) { try { activeAudioCtx.close(); } catch (e) {} activeAudioCtx = null; }
    if (activeRec) { try { activeRec.onend = null; activeRec.stop(); } catch (e) {} activeRec = null; }
    if (activeRecorder) { try { if (activeRecorder.state !== 'inactive') activeRecorder.stop(); } catch (e) {} activeRecorder = null; }
    if (activeStream) { stopStream(activeStream); activeStream = null; }
  }

  function endCall() {
    callActive = false;
    window.nxVoiceCallActive = false;
    cleanupCapture();
    if (window.nexusSpeech) window.nexusSpeech.stop();
    setPhase('idle', '', '');
    if (overlayEl) overlayEl.classList.add('hidden');
    setMicBtn(false);
  }

  function sendSpokenText(text) {
    var clean = String(text || '').trim();
    if (!callActive) return;
    if (!clean) {
      setPhase('listening', T('Dinliyorum…', 'Listening…'), T('Seni duyamadım, tekrar konuşabilirsin.', "I didn't catch that, please try again."));
      setTimeout(function () { if (callActive && phase === 'listening') listenTurn(); }, 500);
      return;
    }
    setPhase('thinking', T('Düşünüyorum…', 'Thinking…'), '“' + clean + '”');
    var input = document.getElementById('chat-input');
    if (input) input.value = clean;
    if (typeof window.sendMessage === 'function') {
      window.sendMessage();
    } else {
      endCall();
    }
  }

  // nexus-chat.html AI yanıtını ürettiğinde burayı çağırır: doğal sesle okur ve bitince tekrar dinler.
  window.nxVoiceOnAiReply = function (replyText) {
    if (!callActive) return;
    var clean = String(replyText || '').trim();
    if (!clean) { listenTurn(); return; }
    setPhase('speaking', T('Konuşuyorum…', 'Speaking…'), clean.slice(0, 180) + (clean.length > 180 ? '…' : ''));
    if (window.nexusSpeech && typeof window.nexusSpeech.speakWait === 'function') {
      window.nexusSpeech.speakWait(clean, { force: true }).then(function () {
        if (!callActive) return;
        setTimeout(function () { if (callActive) listenTurn(); }, 280);
      });
    } else {
      setTimeout(function () { if (callActive) listenTurn(); }, 1800);
    }
  };

  function listenBrowserSpeech() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec = new SR();
    activeRec = rec;
    var transcript = '';
    var failed = false;
    rec.lang = voiceLocale();
    rec.interimResults = true;
    rec.continuous = false;
    setPhase('listening', T('Dinliyorum…', 'Listening…'), T('Konuşmayı bitirince otomatik gönderilir.', 'Sends automatically when you finish speaking.'));
    rec.onresult = function (e) {
      var piece = '';
      for (var i = 0; i < e.results.length; i++) piece += e.results[i][0].transcript;
      transcript = piece.trim();
      if (transcript) setPhase('listening', T('Dinliyorum…', 'Listening…'), '“' + transcript + '”');
    };
    rec.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        failed = true;
        nxVoiceToast(T('Mikrofon izni verilmedi. Cihaz ayarlarından izin ver.', 'Microphone permission denied. Allow it in your device settings.'));
        endCall();
      } else if (e.error === 'network') {
        failed = true;
        activeRec = null;
        if (callActive && nxRecorderSupported()) listenRecorder();
        else endCall();
      }
    };
    rec.onend = function () {
      activeRec = null;
      if (!callActive || failed) return;
      sendSpokenText(transcript);
    };
    try { rec.start(); } catch (e) { activeRec = null; if (callActive) listenRecorder(); }
  }

  function listenRecorder() {
    if (!nxRecorderSupported()) {
      nxVoiceToast(T('Sesli sohbet bu cihazda desteklenmiyor.', 'Voice chat is not supported on this device.'));
      endCall();
      return;
    }
    setPhase('listening', T('Dinliyorum…', 'Listening…'), T('Konuşmayı bitirince otomatik yanıtlayacağım.', "I'll reply automatically when you finish speaking."));
    navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      }
    }).then(function (stream) {
      if (!callActive) { stopStream(stream); return; }
      activeStream = stream;
      var chunks = [];
      var mime = nxPickAudioMime();
      var rec;
      try {
        rec = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 64000 }) : new MediaRecorder(stream);
      } catch (e) {
        stopStream(stream);
        nxVoiceToast(T('Mikrofon kaydı başlatılamadı.', 'Could not start microphone recording.'));
        endCall();
        return;
      }
      activeRecorder = rec;
      var finished = false;
      var heardSpeech = false, speechStartAt = 0, lastLoudAt = 0;
      var SILENCE_MS = 1650, MIN_SPEECH_MS = 350, RMS_ON = 0.022;
      function finishRec() {
        if (finished) return;
        finished = true;
        if (silenceTimer) { clearInterval(silenceTimer); silenceTimer = null; }
        if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
        if (activeAudioCtx) { try { activeAudioCtx.close(); } catch (e) {} activeAudioCtx = null; }
        try { if (rec.state !== 'inactive') rec.stop(); } catch (e) { stopStream(stream); }
      }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        activeRecorder = null;
        stopStream(stream);
        activeStream = null;
        if (!callActive) return;
        var speechDur = heardSpeech ? (lastLoudAt - speechStartAt) : 0;
        if (!chunks.length || (heardSpeech && speechDur < MIN_SPEECH_MS)) {
          setTimeout(function () { if (callActive) listenTurn(); }, 350);
          return;
        }
        setPhase('thinking', T('Dinledim, anlıyorum…', 'Processing…'), '');
        var blob = new Blob(chunks, { type: mime || 'audio/webm' });
        if (blob.size < 1800) {
          setTimeout(function () { if (callActive) listenTurn(); }, 350);
          return;
        }
        window.nexusAssistant.transcribe(blob, voiceLang()).then(function (text) {
          if (!callActive) return;
          sendSpokenText(text);
        }).catch(function () {
          if (!callActive) return;
          setPhase('listening', T('Anlayamadım, tekrar dener misin?', "Couldn't catch that, try again?"), '');
          setTimeout(function () { if (callActive) listenTurn(); }, 900);
        });
      };
      try { rec.start(250); } catch (e) { cleanupCapture(); endCall(); return; }
      maxTimer = setTimeout(finishRec, 30000);
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          activeAudioCtx = new AC();
          if (activeAudioCtx.resume) activeAudioCtx.resume();
          var src = activeAudioCtx.createMediaStreamSource(stream);
          var analyser = activeAudioCtx.createAnalyser();
          analyser.fftSize = 512;
          src.connect(analyser);
          var buf = new Uint8Array(analyser.fftSize);
          silenceTimer = setInterval(function () {
            analyser.getByteTimeDomainData(buf);
            var sum = 0;
            for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
            var rms = Math.sqrt(sum / buf.length);
            if (rms > RMS_ON) {
              var now = Date.now();
              if (!heardSpeech) speechStartAt = now;
              heardSpeech = true;
              lastLoudAt = now;
            }
            if (heardSpeech && Date.now() - lastLoudAt > SILENCE_MS) finishRec();
          }, 120);
        }
      } catch (e) {}
    }).catch(function (err) {
      var name = (err && err.name) || '';
      if (name === 'NotAllowedError' || name === 'SecurityError') nxVoiceToast(T('Mikrofon izni verilmedi. Cihaz ayarlarından izin ver.', 'Microphone permission denied. Allow it in your device settings.'));
      else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') nxVoiceToast(T('Bu cihazda mikrofon bulunamadı.', 'No microphone was found on this device.'));
      else nxVoiceToast(T('Mikrofon açılamadı.', 'Could not open the microphone.'));
      endCall();
    });
  }

  function listenTurn() {
    if (!callActive) return;
    cleanupCapture();
    if (!nxSkipBrowserSpeech() && nxSpeechSupported()) listenBrowserSpeech();
    else listenRecorder();
  }

  window.nxVoiceToggle = function () {
    if (callActive) { endCall(); return; }
    if (window.nexusSpeech) window.nexusSpeech.stop();
    callActive = true;
    window.nxVoiceCallActive = true;
    setMicBtn(true);
    var el = ensureOverlay();
    el.classList.remove('hidden');
    if (window.nexusFeedback) window.nexusFeedback.play('copy');
    listenTurn();
  };

  window.addEventListener('beforeunload', endCall);
})();

function nxVoiceToast(msg, ms) {
  if (window.nexusToast) window.nexusToast(msg, { type: 'info', duration: ms || 2600, key: 'voice' });
}
