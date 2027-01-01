/* NEXUS — masaüstü yardımcı panel (yalnızca html.nx-desk, ≥1180px; telefon/tablet etkilenmez).
   Geniş ekranda tek sütunlu sayfaların sağında boş kalan alanı GERÇEK içerikle doldurur:
   kayıtlı cihaz sayısı (cihaz deposundan), kısa rehber ve ilgili sayfa bağlantıları.
   Sahte sayı/veri yoktur; veri yoksa dürüst boş durum + eylem gösterilir. */
(function () {
  "use strict";
  var root = document.documentElement;
  var page = (root.getAttribute("data-nx-page") || "").replace(/^nexus-|\.html$/g, "");
  function T(tr, en) { return window.nexusT ? window.nexusT(tr, en) : tr; }

  var PAGES = {
    "billing": {
      how: [T("Plan ve ödeme bilgilerin yalnızca bu hesapta tutulur.", "Your plan and payment details stay on this account."), T("Planı istediğin zaman değiştirebilir veya iptal edebilirsin.", "You can change or cancel your plan at any time."), T("Sorun olursa Geri Bildirim'den bize yaz.", "If something goes wrong, write to us from Feedback.")],
      links: [["nexus-orders.html", T("Siparişlerim", "My orders")], ["nexus-account-security.html", T("Hesap ve Güvenlik", "Account & security")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")]]
    },
    "household": {
      how: [T("Evin sahibi üyeleri davet eder ve izinlerini ayrı ayrı belirler.", "The home owner invites members and sets each one's permissions."), T("Davet koduyla başka bir eve de katılabilirsin.", "You can also join another home with an invite code."), T("Odalar, cihazları ve senaryoları düzenli tutar.", "Rooms keep devices and scenes organised.")],
      links: [["nexus-messages.html", T("Mesaj Merkezi", "Message Center")], ["nexus-room-scenes.html", T("Oda Senaryoları", "Room scenes")], ["nexus-account-security.html", T("Hesap ve Güvenlik", "Account & security")]]
    },
    "logs": {
      how: [T("Cihazlarda yapılan işlemler ve uyarılar burada kayıt altına alınır.", "Actions and alerts from your devices are recorded here."), T("Kayıtlar yalnızca bu cihazda saklanır.", "Records are stored on this device only."), T("Sahne ve otomasyon geçmişini buradan geriye dönük inceleyebilirsin.", "Review past scene and automation runs here anytime.")],
      links: [["nexus-messages.html", T("Mesaj Merkezi", "Message Center")], ["nexus-home-health.html", T("Ev Sağlığı Özeti", "Home health summary")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
    },
    "messages": {
      how: [T("Bildirimler ve uyarılar tek yerde toplanır.", "Notifications and alerts are collected in one place."), T("Önem derecesine göre öncelikli olanları önce gör.", "See the most important alerts first.")],
      links: [["nexus-logs.html", T("Kayıtlar", "Logs")], ["nexus-instant-notifications.html", T("Anlık Bildirimler", "Instant notifications")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
    },
    "services": {
      how: [T("Üçüncü taraf hizmetleri ve cihaz bağlantılarını buradan yönetirsin.", "Manage third-party services and device connections here."), T("Bağlantı kimlik bilgileri yalnızca bu cihazda tutulur.", "Connection credentials are kept on this device only."), T("Home Assistant ile yerel ağdaki tüm varlıklarını ücretsiz bağlayabilirsin.", "Connect your local Home Assistant entities for free.")],
      links: [["nexus-home-network.html", T("Ev Ağı", "Home network")], ["nexus-homekit.html", T("HomeKit Bilgileri", "HomeKit info")], ["nexus-settings-remote.html", T("Uzak Erişim Adresi", "Remote access address")]]
    },
    "orders": {
      how: [T("Satın alımların ve abonelik işlemlerin burada listelenir.", "Your purchases and subscription actions are listed here."), T("Henüz sipariş yoksa liste boş görünür.", "The list is empty until you have an order."), T("Plan değişiklikleri ve faturalar Plan ve Ödeme ekranından yönetilir.", "Manage plan changes and billing from Plan & billing.")],
      links: [["nexus-billing.html", T("Plan ve Ödeme", "Plan & billing")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")], ["nexus-account-security.html", T("Hesap ve Güvenlik", "Account & security")]]
    },
    "skills": {
      how: [T("Tıkla ve çalıştır ile sık kullandığın senaryoları tek dokunuşla başlat.", "Run your favourite scenes with a single tap."), T("Senaryolar kayıtlı cihazlarını kullanır.", "Scenes use your registered devices."), T("İstersen NEXUS AI sohbetinden sesle veya yazarak da tetikleyebilirsin.", "You can also trigger them by voice or text in NEXUS AI.")],
      links: [["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-logs.html", T("Kayıtlar", "Logs")]]
    },
    "profile": {
      how: [T("Profil bilgilerin ve tercihlerin bu hesaba bağlıdır.", "Your profile and preferences belong to this account."), T("Ücretsiz hesap açarak ayarlarını ve cihazlarını güvenle yedekleyebilirsin.", "Create a free account to back up your settings and devices."), T("Ev Yönetimi'nden ailenle cihaz kontrolünü paylaşabilirsin.", "Share device control with family members in Home management.")],
      links: [["nexus-account-security.html", T("Hesap ve Güvenlik", "Account & security")], ["nexus-billing.html", T("Plan ve Ödeme", "Plan & billing")], ["nexus-settings.html", T("Ayarlar", "Settings")], ["nexus-household.html", T("Ev Yönetimi", "Home management")]]
    },
    "menu": {
      how: [T("Sık kullanılan bölümlere buradan hızlıca ulaşırsın.", "Reach your most-used sections quickly from here.")],
      links: [["nexus-settings.html", T("Ayarlar", "Settings")], ["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")]]
    },
    "air-quality": {
      how: [T("Değerler yalnızca bağlı bir hava kalitesi sensörü varsa görünür.", "Values appear only when an air-quality sensor is connected."), T("Sensör eklemek için Cihaz Ekle'yi kullan.", "Use Add device to connect a sensor.")],
      links: [["nexus-energy-devices.html", T("Enerji Cihazları", "Energy devices")], ["nexus-home-health.html", T("Ev Sağlığı Özeti", "Home health summary")], ["nexus-room-comfort.html", T("İklim Konfor Paneli", "Climate comfort panel")]]
    },
    "energy-devices": {
      how: [T("Enerji izleme için güç ölçebilen bir priz veya sayaç gerekir.", "Energy monitoring needs a smart plug or meter that reports power."), T("Yeni cihaz eklediğinde burada listelenir.", "New devices appear here once added."), T("AI Enerji Tasarrufu stratejileriyle gereksiz tüketimi otomatik azaltabilirsin.", "Use AI Energy Saving strategies to cut standby waste automatically.")],
      links: [["nexus-energy.html", T("AI Enerji Tasarrufu", "AI energy saving")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-air-quality.html", T("Hava Kalitesi", "Air quality")]]
    },
    "room-scenes": {
      how: [T("Oda senaryoları, aynı odadaki cihazları birlikte yönetir.", "Room scenes control all devices in a room together."), T("Önce Ev Yönetimi'nden oda ekle.", "Add rooms first in Home management."), T("Oda bazlı sahneleri tek dokunuşla ya da NEXUS AI ile başlatabilirsin.", "Run room scenes in one tap or via NEXUS AI.")],
      links: [["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")]]
    },
    "smart-app-detail": {
      how: [T("Uygulama, bağlı cihazlarına kısayollar ve senaryolar sunar.", "The app offers shortcuts and scenes for your connected devices."), T("Cihaz yoksa önce bir cihaz ekle.", "Add a device first if you have none."), T("Tüm akıllı modlar yerel ağındaki gerçek cihaz durumlarıyla çalışır.", "All smart modes operate directly on your real local devices.")],
      links: [["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")]]
    },
    "multi-video": {
      how: [T("Birden çok kamerayı yan yana izlemek için kamera eklemelisin.", "Add cameras to watch several feeds side by side."), T("Görüntüler yalnızca yerel ağında akar.", "Streams stay on your local network."), T("Evdeyken Gizlilik Modu ile desteklenen kameraları tek dokunuşla kapatabilirsin.", "Use Privacy Mode to pause supported cameras in one tap while home.")],
      links: [["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-home-network.html", T("Ev Ağı", "Home network")], ["nexus-logs.html", T("Kayıtlar", "Logs")]]
    }
  };

  // Senaryo/mod sayfalarının her birine özel rehber ve ilgili bağlantılar.
  PAGES["leave-home-summary"] = {
    how: [T("Açık kalan ışık, priz ve iklim cihazları tek ekranda listelenir.", "Open lights, plugs, and climate devices are listed together."), T("Kilit ve sensör durumunu çıkmadan önce hızlıca kontrol et.", "Check locks and sensors quickly before you step out."), T("İstersen Evden Çıkış sahnesiyle tüm açık cihazları tek dokunuşla kapat.", "Turn off every open device at once with the Leave Home scene.")],
    links: [["nexus-away-home.html", T("Evden Uzakta", "Away mode")], ["nexus-night-security.html", T("Gece Güvenliği", "Night security")], ["nexus-logs.html", T("Günlükler", "Logs")]]
  };
  PAGES["cleaning-start"] = {
    how: [T("Robot süpürgeyi tek dokunuşla başlatabilir veya şarja gönderebilirsin.", "Start your robot vacuum or send it back to charge in one tap."), T("Evden Çıkış rutiniyle birlikte çalıştırmayı deneyebilirsin.", "Try running it together with your leave-home routine."), T("Temizlik geçmişi ve uyarılar Günlükler ekranına otomatik işlenir.", "Cleaning history and alerts are logged automatically in Logs.")],
    links: [["nexus-home-schedule.html", T("Ev Planı", "Home schedule")], ["nexus-leave-home-summary.html", T("Evden Çıkış Özeti", "Leave home summary")], ["nexus-logs.html", T("Günlükler", "Logs")]]
  };
  PAGES["guest-mode"] = {
    how: [T("Misafirlerine yalnızca ortak alan cihazları için geçici erişim ver.", "Give guests temporary access to shared-area devices only."), T("Giriş aydınlatması ve iklim ayarlarını karşılama moduna al.", "Prepare entry lighting and climate for welcoming guests."), T("Misafirler ayrıldığında Gizlilik Modu ve erişimleri tek yerden sıfırla.", "Reset privacy and guest permissions in one place once guests leave.")],
    links: [["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-room-scenes.html", T("Oda Sahneleri", "Room scenes")], ["nexus-privacy-mode.html", T("Gizlilik Modu", "Privacy mode")]]
  };
  PAGES["sleep-prep"] = {
    how: [T("Işıkları yumuşakça kıs, perdeleri kapat ve sessiz saatleri başlat.", "Dim lights softly, close blinds, and start quiet hours."), T("Gece Güvenliği ile birlikte uyku rutinini tamamla.", "Pair with Night Security to complete your bedtime routine."), T("Kritik güvenlik uyarıları sessiz saatlerde de iletilmeye devam eder.", "Critical security alerts continue to arrive during quiet hours.")],
    links: [["nexus-night-security.html", T("Gece Güvenliği", "Night security")], ["nexus-dnd.html", T("Rahatsız Etme", "Do Not Disturb")], ["nexus-instant-notifications.html", T("Anlık Bildirimler", "Instant notifications")]]
  };
  PAGES["away-home"] = {
    how: [T("Uzun süre evde yokken gereksiz enerji tüketimini azalt.", "Reduce unnecessary energy use while you are away."), T("Güvenlik uyarılarını ve kameraları aktif tut.", "Keep security alerts and cameras active."), T("Döndüğünde Eve Geldim sahnesiyle tüm ortamı anında geri hazırla.", "Restore your home instantly with Welcome Home when you return.")],
    links: [["nexus-ai-protect.html", T("AI Koruma", "AI Protect")], ["nexus-multi-video.html", T("Kameralar", "Cameras")], ["nexus-energy.html", T("AI Enerji Tasarrufu", "AI Energy Saving")]]
  };
  PAGES["good-morning"] = {
    how: [T("Işık, perde ve klimayı güne başlarken birlikte hazırla.", "Prepare lights, blinds, and climate together to start your day."), T("Ev Planı ile hafta içi belirli bir saate zamanla.", "Schedule it for a set weekday time in Home Schedule."), T("NEXUS AI'a \"Günaydın\" diyerek tek komutla da başlatabilirsin.", "You can also trigger it with one phrase in NEXUS AI.")],
    links: [["nexus-home-schedule.html", T("Ev Planı", "Home schedule")], ["nexus-room-comfort.html", T("Oda Konforu", "Room comfort")], ["nexus-energy.html", T("AI Enerji Tasarrufu", "AI Energy Saving")]]
  };
  PAGES["leave-home"] = {
    how: [T("Çıkmadan önce açık cihazları tek dokunuşla kapat.", "Turn off open devices in one tap before leaving."), T("Kapı kilitleri ve sensörler Evden Çıkış Özeti'nde listelenir.", "Locks and sensors appear in Leave Home Summary."), T("AI Koruma ile evden çıktığında güvenlik uyarılarını devreye alabilirsin.", "Enable security alerts when stepping out with AI Protect.")],
    links: [["nexus-leave-home-summary.html", T("Evden Çıkış Özeti", "Leave home summary")], ["nexus-away-home.html", T("Evden Uzakta", "Away mode")], ["nexus-ai-protect.html", T("AI Koruma", "AI Protect")]]
  };
  PAGES["night-security"] = {
    how: [T("Kapı kilitlerini, dış ışıkları ve kameraları geceye hazırla.", "Ready locks, outdoor lights, and cameras for the night."), T("Kritik güvenlik uyarıları sessiz saatleri aşar.", "Critical security alerts bypass quiet hours."), T("Tüm gece olayları Günlükler ve Mesaj Merkezi'nde kayıtlı kalır.", "All overnight events stay recorded in Logs and Message Center.")],
    links: [["nexus-multi-video.html", T("Kameralar", "Cameras")], ["nexus-ai-protect.html", T("AI Koruma", "AI Protect")], ["nexus-instant-notifications.html", T("Anlık Bildirimler", "Instant notifications")]]
  };
  PAGES["sleep-mode"] = {
    how: [T("Gece boyunca düşük ışık ve sessiz bildirim düzenine geç.", "Switch to low lighting and quiet notifications overnight."), T("Sabah Günaydın rutiniyle evi yeniden hazırla.", "Wake the home back up with Good Morning."), T("Rahatsız Etme saatlerini Anlık Bildirimler'den dilediğin gibi özelleştir.", "Customize quiet hours anytime in Instant Notifications.")],
    links: [["nexus-sleep-prep.html", T("Uyku Hazırlığı", "Sleep prep")], ["nexus-dnd.html", T("Rahatsız Etme", "Do Not Disturb")], ["nexus-good-morning.html", T("Günaydın", "Good morning")]]
  };
  PAGES["room-comfort"] = {
    how: [T("Oda bazlı klima ve ısıtma ayarlarını tek panelden yönet.", "Manage air conditioning and heating room by room."), T("Hava kalitesi ve nem verileri sensör eklendiğinde görünür.", "Air quality and humidity appear once a sensor is connected."), T("AI Enerji Tasarrufu ile konforu koruyarak tüketimi dengeleyebilirsin.", "Balance comfort and efficiency with AI Energy Saving.")],
    links: [["nexus-air-quality.html", T("Hava Kalitesi", "Air quality")], ["nexus-home-health.html", T("Ev Sağlığı Özeti", "Home health summary")], ["nexus-energy.html", T("AI Enerji Tasarrufu", "AI Energy Saving")]]
  };
  PAGES["board"] = {
    how: [T("Ev panosu, evdekilerle paylaştığın notlar ve görevler içindir.", "The home board is for notes and tasks you share with your household."), T("Üyeleri Ev Yönetimi'nden davet edebilirsin.", "You can invite members from Home management."), T("Tamamlanan görevler ve yeni notlar tüm ev üyeleriyle anında paylaşılır.", "Completed tasks and notes sync across household members.")],
    links: [["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-messages.html", T("Mesaj Merkezi", "Message Center")], ["nexus-menu.html", T("NEXUS AI Menüsü", "NEXUS AI menu")]]
  };
  PAGES["account-security"] = {
    how: [T("Hesap güvenliği ayarların yalnızca bu hesabı etkiler.", "Account security settings only affect this account."), T("Şüpheli bir durum fark edersen şifreni değiştir.", "If you notice anything suspicious, change your password."), T("Oturumlarını ve e-posta ayarlarını buradan yönetebilirsin.", "Manage active sessions and email settings from here.")],
    links: [["nexus-profile.html", T("Profil", "Profile")], ["nexus-settings.html", T("Ayarlar", "Settings")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")]]
  };
  PAGES["home-health"] = {
    how: [T("Ev sağlığı özeti sıcaklık, nem ve hava kalitesi sensörlerinden gerçek ölçümlerle oluşur.", "Home health summary builds from real temperature, humidity, and air quality sensors."), T("Sensör yoksa tahmini ya da örnek skor üretilmez.", "No estimated or sample score is shown without sensors."), T("Uyumlu bir termostat veya hava sensörü eklediğinde özet otomatik açılır.", "The summary unlocks automatically once a compatible sensor is added.")],
    links: [["nexus-air-quality.html", T("Hava Kalitesi", "Air quality")], ["nexus-room-comfort.html", T("Oda Konforu", "Room comfort")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")]]
  };
  PAGES["privacy-mode"] = {
    how: [T("Gizlilik modu evdeyken desteklenen kameraları tek dokunuşla kapatır.", "Privacy mode turns off supported cameras in one tap while you are home."), T("Kamera canlı akışları yerel ağında kalır.", "Camera live feeds stay on your local network."), T("Evden ayrıldığında AI Koruma kameraları otomatik yeniden devreye alabilir.", "AI Protect can re-enable cameras automatically when you leave.")],
    links: [["nexus-multi-video.html", T("Kameralar", "Cameras")], ["nexus-night-security.html", T("Gece Güvenliği", "Night security")], ["nexus-ai-protect.html", T("AI Koruma", "AI Protect")]]
  };
  PAGES["lighting-master"] = {
    how: [T("Aydınlatma cihazlarını oda bazlı parlaklık, renk sıcaklığı ve vurgu renkleriyle tek ekrandan yönet.", "Manage room brightness, color temperature, and accent colors for your lights in one place."), T("Uyumlu ampul, dimmer veya LED şerit eklendiğinde canlı kontroller açılır.", "Live controls unlock automatically once a compatible bulb, dimmer, or LED strip is added."), T("Oda Sahneleri ile akşam, okuma veya sinema ışık düzenlerini kaydedebilirsin.", "Save evening, reading, or cinema lighting presets in Room Scenes.")],
    links: [["nexus-room-scenes.html", T("Oda Sahneleri", "Room scenes")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-energy.html", T("AI Enerji Tasarrufu", "AI Energy Saving")]]
  };
  PAGES["siri-shortcuts"] = {
    how: [T("Siri Kısayolları senaryolarını sesle çalıştırmanı sağlar.", "Siri Shortcuts let you run your scenes by voice."), T("Yalnızca Apple cihazlarında kullanılabilir.", "Available on Apple devices only.")],
    links: [["nexus-homekit.html", T("HomeKit Bilgileri", "HomeKit info")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
  };

  // Kendi 2 sütunlu masaüstü düzeni olan sayfalar (nexus-desktop.css) panel almaz: çakışma olmasın.
  ["billing", "menu", "messages", "air-quality", "account-security"].forEach(function (k) { delete PAGES[k]; });

  function readList(key) {
    try {
      var raw = window.nexusGetItem ? window.nexusGetItem(key) : localStorage.getItem(key);
      var a = JSON.parse(raw || "[]");
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function build(cfg) {
    var rail = el("aside", "nx-rail");
    rail.setAttribute("aria-label", T("Yardımcı bilgiler", "Helpful info"));
    var devices = readList("nexusPairedDevices").filter(function (device) {
      if (!device || !device.host || !device.name || window.NX?.pendingSetup?.(device)) return false;
      var rooms = window.nexusHouseholdCloud?.roomGate?.();
      return !Array.isArray(rooms) || !device.room || rooms.indexOf(device.room) !== -1;
    });
    var scenes = readList("nexusCustomClickRun").length;
    var home = readList("nexusHousehold")[0];
    var gate = window.nexusHouseholdCloud?.roomGate?.();
    var rooms = (Array.isArray(home?.rooms) ? home.rooms : []).filter(function (room) {
      return room && (!Array.isArray(gate) || gate.includes(room));
    }).length;

    if (home || devices.length > 0 || rooms > 0 || scenes > 0) {
      var st = el("section", "nx-rail-card");
      var stH = el("h3", "nx-rail-h", "");
      stH.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--nx-accent,#4C7DFF)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span></span>';
      stH.lastChild.textContent = T("Özet", "Summary");
      st.appendChild(stH);
      var stats = el("div", "nx-rail-stats");
      [[devices.length, T("Cihaz", "Devices")], [rooms, T("Oda", "Rooms")], [scenes, T("Sahne", "Scenes")]].forEach(function (pair) {
        var box = el("div", "nx-rail-stat");
        box.appendChild(el("b", "", String(pair[0])));
        box.appendChild(el("span", "", pair[1]));
        stats.appendChild(box);
      });
      st.appendChild(stats);
      if (devices.length) {
        var list = el("ul", "nx-rail-devs");
        devices.slice(0, 3).forEach(function (d) {
          var li = el("li", "");
          li.appendChild(el("span", "", (d && d.name) || T("Cihaz", "Device")));
          if (d && d.room) li.appendChild(el("small", "", String(d.room)));
          list.appendChild(li);
        });
        st.appendChild(list);
      }
      rail.appendChild(st);
    }
    if (cfg.how && cfg.how.length) {
      var h = el("section", "nx-rail-card");
      var hh = el("h3", "nx-rail-h", "");
      hh.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--nx-accent,#4C7DFF)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg><span></span>';
      hh.lastChild.textContent = T("Bilmen Gerekenler", "Good to know");
      h.appendChild(hh);
      var ul = el("ul", "nx-rail-list");
      cfg.how.forEach(function (t) {
        var li = el("li", "nx-rail-li");
        li.innerHTML = '<span class="nx-rail-dot"></span><span></span>';
        li.lastChild.textContent = t;
        ul.appendChild(li);
      });
      h.appendChild(ul); rail.appendChild(h);
    }
    var LINK_ICO = {
      "nexus-household.html": '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/>',
      "nexus-room-scenes.html": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      "nexus-privacy-mode.html": '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13 13 0 0 1-1.67 2.68"/><path d="m2 2 20 20"/>',
      "nexus-logs.html": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M8 13h8M8 17h5"/>',
      "nexus-messages.html": '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
      "nexus-instant-notifications.html": '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
      "nexus-dnd.html": '<path d="M8.7 3A6 6 0 0 1 18 8"/><path d="M17 17H3s3-2 3-9"/><path d="m2 2 20 20"/>',
      "nexus-energy.html": '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
      "nexus-air-quality.html": '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/>',
      "nexus-home-health.html": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      "nexus-home-network.html": '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
      "nexus-ai-protect.html": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
      "nexus-night-security.html": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
      "nexus-multi-video.html": '<rect x="2" y="7" width="15" height="10" rx="2"/><path d="m17 10 5-3v10l-5-3"/>',
      "nexus-home-schedule.html": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      "nexus-settings.html": '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33"/>',
      "nexus-billing.html": '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
      "nexus-orders.html": '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>',
      "nexus-pair.html": '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
      "nexus-smart.html": '<path d="m12 3-1.9 5.8L4.3 10.7l5.8 1.9L12 18.4l1.9-5.8 5.8-1.9-5.8-1.9Z"/>',
      "nexus-skills.html": '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      "nexus-homekit.html": '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/><circle cx="12" cy="14" r="2"/>',
      "nexus-settings-remote.html": '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
      "nexus-account-security.html": '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
      "nexus-feedback.html": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      "nexus-menu.html": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      "nexus-device-updates.html": '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/>'
    };
    var DEFAULT_ICO = '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>';
    if (cfg.links && cfg.links.length) {
      var l = el("section", "nx-rail-card");
      var lh = el("h3", "nx-rail-h", "");
      lh.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--nx-accent,#4C7DFF)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span></span>';
      lh.lastChild.textContent = T("İlgili Sayfalar", "Related pages");
      l.appendChild(lh);
      cfg.links.forEach(function (p) {
        var a = el("a", "nx-rail-link", "");
        a.href = p[0];
        a.innerHTML =
          '<span class="nx-rail-ico">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (LINK_ICO[p[0]] || DEFAULT_ICO) + '</svg></span>' +
          '<span class="nx-rail-txt"></span>' +
          '<svg class="nx-rail-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
        a.children[1].textContent = p[1];
        l.appendChild(a);
      });
      rail.appendChild(l);
    }
    return rail;
  }

  function mount() {
    var cfg = PAGES[page];
    var isDesk = root.classList.contains("nx-desk");
    var isTab = root.classList.contains("nx-tab");
    if (!cfg || (!isDesk && !isTab) || root.classList.contains("nx-desk-auth")) return;
    var main = document.querySelector("body main");
    if (!main || main.querySelector(":scope > .nx-rail")) return;
    // Pages without device controls still need the same setup checks as Home.
    if (!window.NX?.pendingSetup && readList("nexusPairedDevices").length) {
      if (!document.querySelector('script[src="device-controls.js"]')) {
        var controls = document.createElement("script");
        controls.src = "device-controls.js";
        controls.onload = mount;
        document.head.appendChild(controls);
      }
      return;
    }
    main.classList.add("nx-has-rail");
    main.appendChild(build(cfg));
  }
  function refreshRail() {
    var rail = document.querySelector("body main > .nx-rail");
    // build() NX hazır varsayımıyla çalışır; yenileme de mount() guard'ından geçsin.
    if (rail) rail.remove();
    mount();
  }
  window.addEventListener("nexusHouseholdChanged", refreshRail);
  window.addEventListener("pageshow", function (e) { if (e.persisted) refreshRail(); });
  window.addEventListener("storage", function (e) {
    if (/nexus(Household|PairedDevices|CustomClickRun)$/.test(e.key || "")) refreshRail();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  window.addEventListener("load", function () { setTimeout(mount, 450); });
})();
