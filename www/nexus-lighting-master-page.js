var LIGHTING_SCENES = [
      { id: "good-morning", title: "Günaydın", subtitle: "Yumuşak Başlangıç", icon: "lucide:coffee", iconWrap: "bg-orange-100 text-orange-600", prompt: "Sabah için yumuşak ve sıcak bir aydınlatma sahnesi oluştur." },
      { id: "cinema", title: "Sinema", subtitle: "Kısık Mavi Işık", icon: "lucide:film", iconWrap: "bg-indigo-100 text-indigo-600", prompt: "TV odası için kısık parlaklıkta sinema sahnesi oluştur." },
      { id: "reading", title: "Okuma", subtitle: "Net Beyaz Işık", icon: "lucide:book-open", iconWrap: "bg-green-100 text-green-600", prompt: "Okuma için parlak ve odaklı beyaz ışık sahnesi oluştur." },
      { id: "party", title: "Parti", subtitle: "Dinamik Renkler", icon: "lucide:sparkles", iconWrap: "bg-blue-100 text-[#4C7DFF]", prompt: "Eğlence için renkli ve dinamik aydınlatma sahnesi oluştur." }
    ];
    var ACCENT_COLORS = ["#FFD700", "#FF7F50", "#4C7DFF", "#22D3EE", "#32CD32"];
    // Renk örnekleri ekranda yazısız; ekran okuyucu için adları buradan gelir.
    // Kullanıcının eklediği özel renklerde ad yoktur, hex değeri okunur.
    var ACCENT_NAMES = {
      "#FFD700": ["Altın", "Gold"], "#FF7F50": ["Mercan", "Coral"], "#4C7DFF": ["NEXUS Mavisi", "NEXUS Blue"],
      "#22D3EE": ["Turkuaz", "Turquoise"], "#32CD32": ["Yeşil", "Green"]
    };
    function accentLabel(color) {
      var n = ACCENT_NAMES[color];
      var name = n ? (window.nexusT ? nexusT(n[0], n[1]) : (window.nexusLang === "en" ? n[1] : n[0])) : color;
      return (window.nexusT ? nexusT("Vurgu rengi: {0}", "Accent color: {0}") : (window.nexusLang === "en" ? "Accent color: {0}" : "Vurgu rengi: {0}")).replace("{0}", name);
    }
        // Kullanicinin ekledigi ozel renkler kalici olarak saklanir
        try {
          var savedColors = JSON.parse(nexusGetItem("nexusCustomAccentColors") || "[]");
          if (Array.isArray(savedColors)) savedColors.forEach(function (c) { if (typeof c === "string" && /^#[0-9A-F]{6}$/i.test(c)) { c = c.toUpperCase(); if (ACCENT_COLORS.indexOf(c) === -1) ACCENT_COLORS.push(c); } });
        } catch (e) {}
    var selectedRoom = "all";
    var selectedColor = "#4C7DFF";
    var brightness = 80;

    function escapeLightingHtml(value) {
      return String(value == null ? '' : value).replace(/[&<>\"']/g, function (character) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[character];
      });
    }
    function getLightingDevices() {
      var devices = typeof window.getNexusLocalDevices === "function" ? window.getNexusLocalDevices() : [];
      return devices.filter(function (device) {
        var full = [device.type, device.kind, device.name, device.model].filter(Boolean).join(" ")
          .toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i");
        return /light|lamp|lamb|ampul|isik|ayd/.test(full);
      });
    }
    function getHouseRooms() {
      try {
        var homes = JSON.parse(nexusGetItem("nexusHousehold") || "[]");
        if (Array.isArray(homes) && homes.length && Array.isArray(homes[0].rooms) && homes[0].rooms.length) {
          return homes[0].rooms;
        }
      } catch (e) {}
      return [];
    }
    function roomList() {
      var rooms = getHouseRooms();
      return [{ id: "all", title: "Tüm Ev" }].concat(rooms.map(function (room, index) {
        return { id: "room-" + index, title: room };
      }));
    }
    function selectedRoomTitle() {
      var item = roomList().find(function (room) { return room.id === selectedRoom; });
      return item ? item.title : "Tüm Ev";
    }
    function lightingSummary() {
      var count = getLightingDevices().length;
      if (!count) return "Henüz eklenmiş aydınlatma cihazı yok. Cihaz ekledikçe bu ekran canlı dolacak.";
      return count + " aydınlatma cihazı için " + selectedRoomTitle() + " oda görünümü hazır.";
    }
    function isLightOn(device) {
      // Liste yalnızca bağlantı durumunu taşır; açık/kapalı bilgisi kayıtlı cihazdan okunur.
      if (device.state === "Ulaşılamıyor") return false;
      var saved = [];
      try { saved = JSON.parse(nexusGetItem("nexusPairedDevices") || "[]"); } catch (e) { saved = []; }
      return saved.some(function (item) {
        return !!(item && item.name === device.name && item.state && item.state.switch === true);
      });
    }
    function renderHero() {
      var devices = getLightingDevices();
      document.getElementById("selected-room-label").textContent = selectedRoomTitle();
      document.getElementById("active-light-count").textContent = String(devices.filter(isLightOn).length);
      document.getElementById("lighting-summary").textContent = lightingSummary();
      document.getElementById("hero-device-dots").innerHTML = (devices.length ? devices.slice(0, 5) : [{ name: "Hazır" }, { name: "Kontrol" }, { name: "Bekleniyor" }]).map(function (device, index) {
        var active = isLightOn(device);
        return '<div class="flex h-3.5 w-3.5 rounded-full ' + (active ? 'bg-[#4C7DFF]' : 'bg-slate-300 dark:bg-slate-600') + '"></div>';
      }).join("");
    }
    function renderRooms() {
      document.getElementById("room-chips").innerHTML = roomList().map(function (room) {
        var active = room.id === selectedRoom;
        return '<button type="button" data-lighting-action="room" data-lighting-value="' + encodeURIComponent(room.id) + '" class="whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold transition ' + (active ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-white/60 text-slate-600 dark:bg-slate-800 dark:text-slate-200') + '">' + escapeLightingHtml(room.title) + '</button>';
      }).join("");
    }
    function renderColors() {
      document.getElementById("accent-colors").innerHTML = ACCENT_COLORS.map(function (color) {
        var selected = color === selectedColor;
        var darkCheck = /^#([0-9a-f]{6})$/i.test(color) && ((parseInt(color.slice(1,3),16)*299 + parseInt(color.slice(3,5),16)*587 + parseInt(color.slice(5,7),16)*114)/1000 > 168);
        return '<button type="button" data-lighting-action="color" data-lighting-value="' + encodeURIComponent(color) + '" aria-label="' + escapeLightingHtml(accentLabel(color)) + '" aria-pressed="' + (selected ? "true" : "false") + '" class="h-11 w-11 rounded-full flex items-center justify-center ring-4 ring-offset-2 transition ' + (selected ? 'ring-[#4C7DFF]/40 scale-105' : 'ring-transparent') + '" data-nx-lighting-color="' + escapeLightingHtml(color) + '">' +
          (selected ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="' + (darkCheck ? '#0f172a' : '#fff') + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' : '') +
          '</button>';
      }).join("") + '<button type="button" aria-label="Renk ekle" class="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 active:scale-95 transition-transform" data-lighting-action="add-color"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>';
      document.getElementById("accent-colors").querySelectorAll("[data-nx-lighting-color]").forEach(function (button) {
        button.style.background = button.getAttribute("data-nx-lighting-color");
      });
    }
    function addCustomColor() {
      // Uygulama içi NEXUS renk paletini aç; seçilen rengi palete ekle ve kaydet
      var applyPicked = function (raw) {
        var color = String(raw || '').toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(color)) return;
        if (ACCENT_COLORS.indexOf(color) === -1) {
          ACCENT_COLORS.push(color);
          try {
            var saved = JSON.parse(nexusGetItem("nexusCustomAccentColors") || "[]");
            if (!Array.isArray(saved)) saved = [];
            if (saved.indexOf(color) === -1) saved.push(color);
            nexusSetItem("nexusCustomAccentColors", JSON.stringify(saved));
          } catch (e) {}
        }
        selectedColor = color;
        renderColors();
      };
      if (typeof window.nexusOpenColorPicker === "function") {
        window.nexusOpenColorPicker({ value: selectedColor, title: "Renk ekle", onSelect: applyPicked });
      }
    }
    function renderScenes() {
      document.getElementById("scene-grid").innerHTML = LIGHTING_SCENES.map(function (scene) {
        return '<button type="button" data-lighting-action="scene" data-lighting-value="' + encodeURIComponent(scene.id) + '" class="custom-shadow flex flex-col items-start gap-3 rounded-3xl border border-slate-100 bg-white p-4 text-left active:scale-95 transition-transform dark:border-slate-800 dark:bg-slate-900">' +
          '<div class="flex h-10 w-10 items-center justify-center rounded-2xl ' + scene.iconWrap + '"><i data-lucide="' + scene.icon.replace("lucide:", "") + '" class="text-xl"></i></div>' +
          '<div><p class="text-sm font-bold text-slate-900 dark:text-white">' + escapeLightingHtml(scene.title) + '</p><p class="text-[11px] text-slate-400">' + escapeLightingHtml(scene.subtitle) + '</p></div></button>';
      }).join("");
    }
    function updateControls() {
      document.getElementById("brightness-value").textContent = "%" + brightness;
    }
    function selectRoom(roomId) {
      selectedRoom = roomId;
      renderHero();
      renderRooms();
    }
    function selectColor(color) {
      selectedColor = color;
      renderColors();
    }
    function openScenePrompt(sceneId) {
      var scene = LIGHTING_SCENES.find(function (item) { return item.id === sceneId; });
      var room = selectedRoomTitle();
      var prompt = (scene ? scene.prompt : "Aydınlatma sahnesi oluştur.") + " Hedef oda: " + room + ". Parlaklık: %" + brightness + ".";
      window.location.href = "nexus-chat.html?promptText=" + encodeURIComponent(prompt);
    }
    function saveScene() {
      var room = selectedRoomTitle();
      var prompt = "Eklenen aydınlatma cihazları için " + room + " oda görünümünde, %" + brightness + " parlaklık ve " + selectedColor + " vurgu rengi kullanan bir akıllı uygulama oluştur.";
      window.location.href = "nexus-chat.html?promptText=" + encodeURIComponent(prompt);
    }

    var warmthLabel = document.getElementById("warmth-label");
    document.getElementById("brightness-slider").addEventListener("input", function (event) {
      brightness = Number(event.target.value || 80);
      updateControls();
    });
    document.getElementById("warmth-slider").addEventListener("input", function (event) {
      var val = Number(event.target.value);
      var warmthK = document.getElementById("warmth-k");
      if (warmthK) warmthK.textContent = val + " K";
      if(val < 3000) warmthLabel.textContent = "Çok Sıcak";
      else if(val < 4500) warmthLabel.textContent = "Sıcak";
      else if(val < 5500) warmthLabel.textContent = "Nötr";
      else warmthLabel.textContent = "Soğuk";
    });
    document.getElementById("lighting-back").addEventListener("click", function () {
      if (history.length > 1) history.back();
      else window.location.href = 'nexus-discover.html';
    });
    document.getElementById("lighting-home").addEventListener("click", function () { window.location.href = 'nexus-home.html'; });
    function handleLightingAction(event) {
      var button = event.target.closest('[data-lighting-action]');
      if (!button) return;
      var value = decodeURIComponent(button.getAttribute('data-lighting-value') || '');
      var action = button.getAttribute('data-lighting-action');
      if (action === 'room') selectRoom(value);
      else if (action === 'color') selectColor(value);
      else if (action === 'scene') openScenePrompt(value);
      else if (action === 'add-color') addCustomColor();
    }
    ['room-chips', 'accent-colors', 'scene-grid'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', handleLightingAction);
    });
    document.getElementById("save-scene-btn").addEventListener("click", saveScene);
    document.getElementById("see-all-scenes").addEventListener("click", function () {
      window.location.href = "nexus-smart.html";
    });
    document.getElementById("info-btn").addEventListener("click", function () {
      nexusInfo("Aydınlatma Ustası", "Bu ekran, eklediğin aydınlatma cihazlarını odalara göre toplar; sahne kaydettiğinde ışıkların parlaklığı ve tonu birlikte ayarlanır.");
    });

    if(getLightingDevices().length === 0) {
      document.documentElement.classList.add("nx-light-empty");
      var heroCard = document.getElementById("lighting-hero-card");
      if (heroCard) { heroCard.classList.add("hidden"); }
      document.getElementById("lighting-controls").classList.add("hidden");
      var es = document.getElementById("empty-state");
      es.classList.remove("hidden");
      var ftr = document.querySelector("footer");
      if (ftr) { ftr.classList.add("hidden"); }
    } else {
      renderHero();
      renderRooms();
      renderColors();
      renderScenes();
      updateControls();
    }
