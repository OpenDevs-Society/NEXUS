/**
 * NEXUS Voice Assistant
 * Voice control with speech recognition and natural language processing
 *
 * Features:
 * - Web Speech API for speech-to-text
 * - Browser SpeechSynthesis for text-to-speech (fallback)
 * - Natural language command processing
 * - Multi-language support (Turkish primary)
 * - Wake word detection
 * - Conversation context
 *
 * @version 2.1.0
 */

class VoiceAssistant {
  constructor() {
    this.isListening = false;
    this.isEnabled = false;
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.currentVoice = null;
    this.conversationContext = [];
    this.wakeWords = ['nexus', 'merhaba nexus', 'hey nexus'];
    this.language = 'tr-TR';

    this.init();
  }

  /**
   * Initialize voice assistant
   */
  init() {
    // Check browser support
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('[VoiceAssistant] Speech recognition not supported');
      return;
    }

    // Setup speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = this.language;
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.dispatchEvent('listening-start');
      console.log('[VoiceAssistant] Listening started');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.dispatchEvent('listening-end');
      console.log('[VoiceAssistant] Listening ended');
    };

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      const confidence = event.results[0][0].confidence;

      console.log('[VoiceAssistant] Heard:', transcript, '(confidence:', confidence, ')');

      this.processCommand(transcript, confidence);
    };

    this.recognition.onerror = (event) => {
      console.error('[VoiceAssistant] Recognition error:', event.error);

      if (event.error === 'no-speech') {
        this.speak('Seni duyamadım, tekrar dener misin?');
      } else if (event.error === 'not-allowed') {
        this.speak('Mikrofon izni gerekli');
      }

      this.dispatchEvent('error', { error: event.error });
    };

    // Load best Turkish voice
    this.loadVoice();

    this.isEnabled = true;
    console.log('[VoiceAssistant] Initialized');
  }

  /**
   * Load best Turkish voice for synthesis
   */
  loadVoice() {
    const voices = this.synthesis.getVoices();

    // Priority: Turkish neural voices > Turkish voices > Any voice
    const turkishVoices = voices.filter(v => v.lang.startsWith('tr'));
    const neuralVoices = turkishVoices.filter(v => v.name.includes('Neural') || v.name.includes('Premium'));

    if (neuralVoices.length > 0) {
      this.currentVoice = neuralVoices[0];
    } else if (turkishVoices.length > 0) {
      this.currentVoice = turkishVoices[0];
    } else {
      this.currentVoice = voices[0];
    }

    console.log('[VoiceAssistant] Voice loaded:', this.currentVoice?.name || 'default');
  }

  /**
   * Start listening for voice commands
   */
  startListening() {
    if (!this.isEnabled || !this.recognition) {
      console.warn('[VoiceAssistant] Voice assistant not available');
      return false;
    }

    if (this.isListening) {
      console.warn('[VoiceAssistant] Already listening');
      return false;
    }

    try {
      this.recognition.start();
      return true;
    } catch (error) {
      console.error('[VoiceAssistant] Start error:', error);
      return false;
    }
  }

  /**
   * Stop listening
   */
  stopListening() {
    if (!this.isListening || !this.recognition) {
      return false;
    }

    try {
      this.recognition.stop();
      return true;
    } catch (error) {
      console.error('[VoiceAssistant] Stop error:', error);
      return false;
    }
  }

  /**
   * Process voice command
   */
  async processCommand(text, confidence = 1.0) {
    const normalizedText = text.toLowerCase().trim();

    // Add to conversation context
    this.conversationContext.push({
      text,
      timestamp: Date.now(),
      confidence
    });

    // Keep only last 10 interactions
    if (this.conversationContext.length > 10) {
      this.conversationContext.shift();
    }

    // Dispatch raw command event
    this.dispatchEvent('command-received', { text, confidence });

    // Check wake word
    if (this.requiresWakeWord(normalizedText)) {
      const hasWakeWord = this.wakeWords.some(word => normalizedText.includes(word));
      if (!hasWakeWord) {
        return; // Ignore commands without wake word
      }
      // Remove wake word from command
      this.wakeWords.forEach(word => {
        normalizedText.replace(word, '').trim();
      });
    }

    // Parse and execute command
    try {
      const result = await this.executeCommand(normalizedText);

      if (result.success) {
        this.speak(result.response || 'Tamam, yaptım');
      } else {
        this.speak(result.error || 'Üzgünüm, bunu yapamadım');
      }

      this.dispatchEvent('command-executed', { text, result });
    } catch (error) {
      console.error('[VoiceAssistant] Command execution error:', error);
      this.speak('Bir hata oluştu');
      this.dispatchEvent('command-error', { text, error: error.message });
    }
  }

  /**
   * Check if command requires wake word
   */
  requiresWakeWord(text) {
    // Simple commands don't need wake word
    const simpleCommands = ['evet', 'hayır', 'tamam', 'iptal'];
    return !simpleCommands.includes(text);
  }

  /**
   * Execute parsed command
   */
  async executeCommand(text) {
    // Device control commands
    if (this.isDeviceControlCommand(text)) {
      return await this.handleDeviceControl(text);
    }

    // Scene commands
    if (this.isSceneCommand(text)) {
      return await this.handleSceneCommand(text);
    }

    // Navigation commands
    if (this.isNavigationCommand(text)) {
      return this.handleNavigation(text);
    }

    // Query commands
    if (this.isQueryCommand(text)) {
      return this.handleQuery(text);
    }

    // System commands
    if (this.isSystemCommand(text)) {
      return this.handleSystemCommand(text);
    }

    return {
      success: false,
      error: 'Komutu anlayamadım. "Yardım" diyerek komutları öğrenebilirsin.'
    };
  }

  /**
   * Device control command handler
   */
  async handleDeviceControl(text) {
    const patterns = {
      turnOn: /(aç|çalıştır|başlat)/,
      turnOff: /(kapat|durdur|kapa)/,
      setBrightness: /parlaklık.*?(\d+)/,
      setTemperature: /sıcaklık.*?(\d+)/,
      setColor: /(renk|rengini).*?(kırmızı|mavi|yeşil|sarı|mor|turuncu|beyaz)/
    };

    // Extract device name
    const devicePatterns = {
      'living-room-light': /(salon|oturma odası).*?(ışık|lamba)/,
      'bedroom-light': /(yatak odası).*?(ışık|lamba)/,
      'kitchen-light': /(mutfak).*?(ışık|lamba)/,
      'all-lights': /(tüm|bütün|hepsi).*?(ışık|lamba)/,
      'ac': /(klima|klimayı)/,
      'tv': /(tv|televizyon)/
    };

    let deviceId = null;
    for (const [id, pattern] of Object.entries(devicePatterns)) {
      if (pattern.test(text)) {
        deviceId = id;
        break;
      }
    }

    if (!deviceId) {
      return {
        success: false,
        error: 'Hangi cihazı kontrol etmek istediğini anlayamadım'
      };
    }

    // Determine command
    let command = null;
    let params = {};

    if (patterns.turnOn.test(text)) {
      command = 'turnOn';
    } else if (patterns.turnOff.test(text)) {
      command = 'turnOff';
    } else if (patterns.setBrightness.test(text)) {
      command = 'setBrightness';
      const match = text.match(patterns.setBrightness);
      params.brightness = parseInt(match[1]);
    } else if (patterns.setTemperature.test(text)) {
      command = 'setTemperature';
      const match = text.match(patterns.setTemperature);
      params.temperature = parseInt(match[1]);
    } else if (patterns.setColor.test(text)) {
      command = 'setColor';
      const match = text.match(patterns.setColor);
      const colorMap = {
        'kırmızı': '#FF0000',
        'mavi': '#0000FF',
        'yeşil': '#00FF00',
        'sarı': '#FFFF00',
        'mor': '#800080',
        'turuncu': '#FFA500',
        'beyaz': '#FFFFFF'
      };
      params.color = colorMap[match[2]] || '#FFFFFF';
    }

    if (!command) {
      return {
        success: false,
        error: 'Ne yapmamı istediğini anlayamadım'
      };
    }

    // Execute command
    try {
      if (window.sendDeviceCommand) {
        await window.sendDeviceCommand(deviceId, command, params);
        return {
          success: true,
          response: 'Tamam, yaptım'
        };
      } else {
        return {
          success: false,
          error: 'Cihaz kontrol sistemi hazır değil'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Komutu çalıştıramadım'
      };
    }
  }

  /**
   * Scene command handler
   */
  async handleSceneCommand(text) {
    const scenePatterns = {
      'morning': /(günaydın|sabah)/,
      'movie': /(film|sinema)/,
      'sleep': /(uyku|yatma|iyi geceler)/,
      'away': /(ev boş|dışarı çık|çıkıyorum)/,
      'party': /(parti|eğlence)/,
      'reading': /(okuma|kitap)/
    };

    let sceneId = null;
    for (const [id, pattern] of Object.entries(scenePatterns)) {
      if (pattern.test(text)) {
        sceneId = id;
        break;
      }
    }

    if (!sceneId) {
      return {
        success: false,
        error: 'Hangi sahneyi çalıştırmak istediğini anlayamadım'
      };
    }

    if (window.nexusSceneExecutor) {
      const result = await window.nexusSceneExecutor.executeScene(sceneId);
      if (result.success) {
        return {
          success: true,
          response: `${result.execution.sceneName} sahnesi çalıştırıldı`
        };
      } else {
        return {
          success: false,
          error: 'Sahne çalıştırılamadı'
        };
      }
    }

    return {
      success: false,
      error: 'Sahne sistemi hazır değil'
    };
  }

  /**
   * Navigation command handler
   */
  handleNavigation(text) {
    const navPatterns = {
      'nexus-home.html': /(ana sayfa|anasayfa|ev)/,
      'nexus-pair.html': /(cihaz ekle|eşle|bağlan)/,
      'nexus-smart.html': /(otomasyon|akıllı|otomatik)/,
      'nexus-profile.html': /(profil|ayarlar|hesap)/,
      'scenes.html': /(sahne|sahneler)/
    };

    for (const [page, pattern] of Object.entries(navPatterns)) {
      if (pattern.test(text)) {
        window.location.href = page;
        return {
          success: true,
          response: 'Yönlendiriyorum'
        };
      }
    }

    return {
      success: false,
      error: 'Nereye gitmek istediğini anlayamadım'
    };
  }

  /**
   * Query command handler
   */
  handleQuery(text) {
    if (/kaç.*?cihaz/.test(text)) {
      const devices = window.nexusPairedDevices || [];
      return {
        success: true,
        response: `${devices.length} cihazın bağlı`
      };
    }

    if (/kaç.*?sahne/.test(text)) {
      const scenes = window.nexusSceneManager?.getAllScenes() || [];
      return {
        success: true,
        response: `${scenes.length} sahnen var`
      };
    }

    if (/hangi.*?cihaz.*?(açık|çalışıyor)/.test(text)) {
      // This would require device state tracking
      return {
        success: true,
        response: 'Cihaz durumlarını kontrol ediyorum'
      };
    }

    return {
      success: false,
      error: 'Bu soruya cevap veremiyorum'
    };
  }

  /**
   * System command handler
   */
  handleSystemCommand(text) {
    if (/(yardım|komutlar|ne yapabilirsin)/.test(text)) {
      const help = `
        Şunları yapabilirim:
        Cihaz kontrolü: "Salon ışığını aç", "Klimayı kapat"
        Sahneler: "Günaydın", "Film modu", "İyi geceler"
        Gezinme: "Ana sayfaya git", "Cihaz ekle"
        Sorgular: "Kaç cihaz bağlı?", "Kaç sahnem var?"
      `;

      return {
        success: true,
        response: help
      };
    }

    if (/(teşekkür|sağol|teşekkürler)/.test(text)) {
      return {
        success: true,
        response: 'Rica ederim, her zaman buradayım'
      };
    }

    return {
      success: false,
      error: 'Bu komutu tanımıyorum'
    };
  }

  /**
   * Check if command is device control
   */
  isDeviceControlCommand(text) {
    return /(aç|kapat|parlaklık|sıcaklık|renk)/i.test(text);
  }

  /**
   * Check if command is scene execution
   */
  isSceneCommand(text) {
    return /(günaydın|film|uyku|ev boş|parti|okuma)/i.test(text);
  }

  /**
   * Check if command is navigation
   */
  isNavigationCommand(text) {
    return /(git|aç|göster|sayfası)/i.test(text);
  }

  /**
   * Check if command is query
   */
  isQueryCommand(text) {
    return /(kaç|hangi|ne kadar|nerede)/i.test(text);
  }

  /**
   * Check if command is system command
   */
  isSystemCommand(text) {
    return /(yardım|teşekkür|sağol)/i.test(text);
  }

  /**
   * Speak text using browser synthesis
   */
  speak(text, options = {}) {
    if (!this.synthesis) {
      console.warn('[VoiceAssistant] Speech synthesis not available');
      return false;
    }

    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.currentVoice;
    utterance.lang = this.language;
    utterance.rate = options.rate || 1.0;
    utterance.pitch = options.pitch || 1.0;
    utterance.volume = options.volume || 1.0;

    utterance.onstart = () => {
      this.dispatchEvent('speaking-start', { text });
    };

    utterance.onend = () => {
      this.dispatchEvent('speaking-end', { text });
    };

    utterance.onerror = (event) => {
      console.error('[VoiceAssistant] Speech error:', event.error);
      this.dispatchEvent('speaking-error', { text, error: event.error });
    };

    this.synthesis.speak(utterance);
    return true;
  }

  /**
   * Stop speaking
   */
  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      return true;
    }
    return false;
  }

  /**
   * Get conversation context
   */
  getContext() {
    return [...this.conversationContext];
  }

  /**
   * Clear conversation context
   */
  clearContext() {
    this.conversationContext = [];
  }

  /**
   * Dispatch custom event
   */
  dispatchEvent(eventName, detail = {}) {
    window.dispatchEvent(new CustomEvent(`nexus:voice-${eventName}`, { detail }));
  }

  /**
   * Get status
   */
  getStatus() {
    return {
      enabled: this.isEnabled,
      listening: this.isListening,
      voice: this.currentVoice?.name || 'default',
      language: this.language,
      contextLength: this.conversationContext.length
    };
  }
}

// Global instance
window.nexusVoiceAssistant = new VoiceAssistant();

console.log('[VoiceAssistant] Ready:', window.nexusVoiceAssistant.isEnabled);
