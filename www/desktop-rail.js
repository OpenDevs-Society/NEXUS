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
      how: [T("Cihazlarda yapılan işlemler ve uyarılar burada kayıt altına alınır.", "Actions and alerts from your devices are recorded here."), T("Kayıtlar yalnızca bu cihazda saklanır.", "Records are stored on this device only.")],
      links: [["nexus-messages.html", T("Mesaj Merkezi", "Message Center")], ["nexus-home-health.html", T("Ev Sağlığı Özeti", "Home health summary")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
    },
    "messages": {
      how: [T("Bildirimler ve uyarılar tek yerde toplanır.", "Notifications and alerts are collected in one place."), T("Önem derecesine göre öncelikli olanları önce gör.", "See the most important alerts first.")],
      links: [["nexus-logs.html", T("Kayıtlar", "Logs")], ["nexus-instant-notifications.html", T("Anlık Bildirimler", "Instant notifications")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
    },
    "services": {
      how: [T("Üçüncü taraf hizmetleri ve cihaz bağlantılarını buradan yönetirsin.", "Manage third-party services and device connections here."), T("Bağlantı kimlik bilgileri yalnızca bu cihazda tutulur.", "Connection credentials are kept on this device only.")],
      links: [["nexus-home-network.html", T("Ev Ağı", "Home network")], ["nexus-homekit.html", T("HomeKit Bilgileri", "HomeKit info")], ["nexus-settings-remote.html", T("Uzak Erişim Adresi", "Remote access address")]]
    },
    "orders": {
      how: [T("Satın alımların ve abonelik işlemlerin burada listelenir.", "Your purchases and subscription actions are listed here."), T("Henüz sipariş yoksa liste boş görünür.", "The list is empty until you have an order.")],
      links: [["nexus-billing.html", T("Plan ve Ödeme", "Plan & billing")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")], ["nexus-account-security.html", T("Hesap ve Güvenlik", "Account & security")]]
    },
    "skills": {
      how: [T("Tıkla ve çalıştır ile sık kullandığın senaryoları tek dokunuşla başlat.", "Run your favourite scenes with a single tap."), T("Senaryolar kayıtlı cihazlarını kullanır.", "Scenes use your registered devices.")],
      links: [["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-logs.html", T("Kayıtlar", "Logs")]]
    },
    "profile": {
      how: [T("Profil bilgilerin ve tercihlerin bu hesaba bağlıdır.", "Your profile and preferences belong to this account.")],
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
      how: [T("Enerji izleme için güç ölçebilen bir priz veya sayaç gerekir.", "Energy monitoring needs a smart plug or meter that reports power."), T("Yeni cihaz eklediğinde burada listelenir.", "New devices appear here once added.")],
      links: [["nexus-energy.html", T("AI Enerji Tasarrufu", "AI energy saving")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-air-quality.html", T("Hava Kalitesi", "Air quality")]]
    },
    "room-scenes": {
      how: [T("Oda senaryoları, aynı odadaki cihazları birlikte yönetir.", "Room scenes control all devices in a room together."), T("Önce Ev Yönetimi'nden oda ekle.", "Add rooms first in Home management.")],
      links: [["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")]]
    },
    "smart-app-detail": {
      how: [T("Uygulama, bağlı cihazlarına kısayollar ve senaryolar sunar.", "The app offers shortcuts and scenes for your connected devices."), T("Cihaz yoksa önce bir cihaz ekle.", "Add a device first if you have none.")],
      links: [["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")]]
    },
    "multi-video": {
      how: [T("Birden çok kamerayı yan yana izlemek için kamera eklemelisin.", "Add cameras to watch several feeds side by side."), T("Görüntüler yalnızca yerel ağında akar.", "Streams stay on your local network.")],
      links: [["nexus-pair.html", T("Cihaz Ekle", "Add device")], ["nexus-home-network.html", T("Ev Ağı", "Home network")], ["nexus-logs.html", T("Kayıtlar", "Logs")]]
    }
  };

  // Senaryo adımı sayfaları: aynı şablon (kayıtlı cihazlarla çalışır; ilgili sayfalara hızlı geçiş).
  var SCENE = {
    how: [T("Senaryo yalnızca kayıtlı cihazlarını kullanır.", "A scene only uses your registered devices."), T("Cihaz yoksa önce bir cihaz ekle, sonra senaryoyu çalıştır.", "If you have no devices, add one first, then run the scene."), T("Çalışan işlemler Kayıtlar'da görünür.", "Actions that run appear in Logs.")],
    links: [["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")], ["nexus-smart.html", T("Akıllı", "Smart")], ["nexus-logs.html", T("Kayıtlar", "Logs")]]
  };
  ["leave-home-summary", "cleaning-start", "guest-mode", "sleep-prep", "away-home", "good-morning", "leave-home", "night-security", "sleep-mode", "room-comfort"].forEach(function (k) { PAGES[k] = SCENE; });
  PAGES["board"] = {
    how: [T("Ev panosu, evdekilerle paylaştığın notlar ve görevler içindir.", "The home board is for notes and tasks you share with your household."), T("Üyeleri Ev Yönetimi'nden davet edebilirsin.", "You can invite members from Home management.")],
    links: [["nexus-household.html", T("Ev Yönetimi", "Home management")], ["nexus-messages.html", T("Mesaj Merkezi", "Message Center")], ["nexus-menu.html", T("NEXUS AI Menüsü", "NEXUS AI menu")]]
  };
  PAGES["account-security"] = {
    how: [T("Hesap güvenliği ayarların yalnızca bu hesabı etkiler.", "Account security settings only affect this account."), T("Şüpheli bir durum fark edersen şifreni değiştir.", "If you notice anything suspicious, change your password.")],
    links: [["nexus-profile.html", T("Profil", "Profile")], ["nexus-settings.html", T("Ayarlar", "Settings")], ["nexus-feedback.html", T("Geri Bildirim", "Feedback")]]
  };
  PAGES["siri-shortcuts"] = {
    how: [T("Siri Kısayolları senaryolarını sesle çalıştırmanı sağlar.", "Siri Shortcuts let you run your scenes by voice."), T("Yalnızca Apple cihazlarında kullanılabilir.", "Available on Apple devices only.")],
    links: [["nexus-homekit.html", T("HomeKit Bilgileri", "HomeKit info")], ["nexus-skills.html", T("Tıkla ve Çalıştır", "Tap to run")], ["nexus-settings.html", T("Ayarlar", "Settings")]]
  };

  // Kendi 2 sütunlu masaüstü düzeni olan sayfalar (nexus-desktop.css) panel almaz: çakışma olmasın.
  ["billing", "menu", "messages", "multi-video", "air-quality", "account-security"].forEach(function (k) { delete PAGES[k]; });

  function deviceCount() {
    try { var a = JSON.parse((window.nexusGetItem ? window.nexusGetItem("nexusPairedDevices") : localStorage.getItem("nexusPairedDevices")) || "[]"); return Array.isArray(a) ? a.length : 0; } catch (e) { return 0; }
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  function build(cfg) {
    var rail = el("aside", "nx-rail");
    rail.setAttribute("aria-label", T("Yardımcı bilgiler", "Helpful info"));
    var n = deviceCount();
    var st = el("section", "nx-rail-card");
    st.appendChild(el("h3", "", T("Genel Durum", "Overview")));
    st.appendChild(el("p", "nx-rail-big", String(n)));
    st.appendChild(el("p", "nx-rail-sub", n ? T("kayıtlı cihaz", "registered devices") : T("Henüz kayıtlı cihaz yok", "No registered devices yet")));
    if (!n) { var cta = el("a", "nx-rail-cta", ""); cta.href = "nexus-pair.html"; cta.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>' + T("Cihaz Ekle", "Add device") + '</span>'; st.appendChild(cta); }
    rail.appendChild(st);
    if (cfg.how && cfg.how.length) {
      var h = el("section", "nx-rail-card");
      h.appendChild(el("h3", "", T("Bilmen Gerekenler", "Good to know")));
      var ul = el("ul", "nx-rail-list");
      cfg.how.forEach(function (t) { ul.appendChild(el("li", "", t)); });
      h.appendChild(ul); rail.appendChild(h);
    }
    if (cfg.links && cfg.links.length) {
      var l = el("section", "nx-rail-card");
      l.appendChild(el("h3", "", T("İlgili Sayfalar", "Related pages")));
      cfg.links.forEach(function (p) { var a = el("a", "nx-rail-link", p[1]); a.href = p[0]; l.appendChild(a); });
      rail.appendChild(l);
    }
    return rail;
  }

  function mount() {
    var cfg = PAGES[page];
    if (!cfg || !root.classList.contains("nx-desk") || root.classList.contains("nx-desk-auth")) return;
    var main = document.querySelector("body main");
    if (!main || main.querySelector(":scope > .nx-rail")) return;
    main.classList.add("nx-has-rail");
    main.appendChild(build(cfg));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  window.addEventListener("load", function () { setTimeout(mount, 450); });
})();
