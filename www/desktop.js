/**
 * NEXUS — Masaüstü düzeni
 * Telefon tasarımına dokunmaz. Masaüstünde (masaüstü uygulaması ya da fareli geniş ekran)
 * aynı nexus sayfaları sol menülü, ortalanmış içerik sütunlu düzene geçer.
 * Telefon ve dikey tablet telefon tasarımını korur; 1024px ve üzeri pencere (bilgisayar, yatay tablet)
 * sol menülü kabuğa geçer. theme.js tarafından yüklenir.
 */
(function () {
  if (typeof window === "undefined") return;
  if (window.__nexusDesktop) return;
  window.__nexusDesktop = true;

  var MQ = window.matchMedia("(min-width: 1024px)");
  var MQT = window.matchMedia("(min-width: 640px)");
  // Platform kimliği (theme.js ile senkron): desktop (Electron) | mobile (telefon) | tablet | web
  var PLAT = (function () {
    if (typeof window.__nexusDetectPlatform === "function") return window.__nexusDetectPlatform();
    try {
      if (window.nexusDesktop) return "desktop";
      var isCap = !!(window.Capacitor && typeof Capacitor.isNativePlatform === "function" && Capacitor.isNativePlatform());
      var isCoarse = !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
      if (isCap || isCoarse) {
        var sw = (window.screen && screen.width) || window.innerWidth || 0;
        var sh = (window.screen && screen.height) || window.innerHeight || 0;
        var shortEdge = Math.min(sw || window.innerWidth || 0, sh || window.innerHeight || 0);
        return shortEdge > 0 && shortEdge < 600 ? "mobile" : "tablet";
      }
    } catch (e) {}
    return "web";
  })();
  // Telefon: her yönde/boyutta mobil düzende kalır; Electron masaüstü ve tabletlerden izole edilir.
  var MOBILE_DEVICE = PLAT === "mobile";
  var root = document.documentElement;
  var rawPage = (location.pathname.split("/").pop() || "").toLowerCase();
  var page = rawPage || "index.html";

  // Giriş/kayıt/onboarding ekranlarında menü yok; ortalanmış tek kart
  var AUTH = [
    "nexus-login.html", "nexus-register.html", "nexus-forgot-password.html", "nexus-onboarding.html", "index.html",
    "nexus-login", "nexus-register", "nexus-forgot-password", "nexus-onboarding", "index", ""
  ];
  // Geniş içerikli (ızgara/pano) sayfalar (~1080–1280px odaklanmış masaüstü çalışma alanı)
  var WIDE = ["nexus-home.html", "nexus-smart.html", "nexus-discover.html", "nexus-integrations.html",
    "nexus-pair.html", "nexus-map.html", "nexus-household.html", "nexus-multi-video.html",
    "nexus-energy.html", "nexus-device.html", "nexus-chat.html", "nexus-plus.html",
    "nexus-profile.html", "nexus-messages.html", "nexus-services.html", "nexus-billing.html",
    "nexus-homekit.html", "nexus-skills.html", "nexus-program.html", "nexus-menu.html", "nexus-orders.html",
    "nexus-settings.html", "nexus-account-security.html", "nexus-instant-notifications.html",
    "nexus-air-quality.html", "nexus-ai-protect.html", "nexus-device-updates.html", "nexus-home-schedule.html",
    "nexus-home-network.html", "nexus-room-scenes.html", "nexus-logs.html", "nexus-board.html",
    "nexus-energy-devices.html", "nexus-energy-strategy.html",
    "nexus-away-home.html", "nexus-cleaning-start.html", "nexus-good-morning.html", "nexus-guest-mode.html",
    "nexus-home-health.html", "nexus-leave-home-summary.html", "nexus-leave-home.html", "nexus-lighting-master.html",
    "nexus-movie-mode.html", "nexus-night-security.html", "nexus-room-comfort.html", "nexus-sleep-mode.html",
    "nexus-sleep-prep.html", "nexus-welcome-home.html", "nexus-smart-app-detail.html"];
  // Tam ekran genişlik kullanan yoğun çok sütunlu panolar ve bento merkezleri (1600px+ ekranda tam yayılır).
  // Odaklanmış tek konulu çalışma alanları ve ayar formları aşırı ince şeritlere gerilmemesi için
  // dengeli masaüstü sütununda (1080–1280px) kalır.
  var FILL_WIDE = ["nexus-home.html", "nexus-smart.html", "nexus-discover.html", "nexus-integrations.html",
    "nexus-multi-video.html", "nexus-energy.html", "nexus-device.html", "nexus-map.html",
    "nexus-profile.html", "nexus-household.html", "nexus-messages.html", "nexus-skills.html"];

  function get(key) {
    try { return typeof nexusGetItem === "function" ? nexusGetItem(key) : localStorage.getItem(key); } catch (e) { return null; }
  }
  // Görünen ad: kayıtlı ad, yoksa oturumdaki e-postanın adı; ikisi de yoksa "Misafir".
  function displayName() {
    var n = get("nexusUserName");
    if (n) return n;
    var acct = "";
    try { acct = localStorage.getItem("nexusCurrentUser") || ""; } catch (e) {}
    return acct && acct.indexOf("@") > 0 ? acct.split("@")[0] : "Misafir";
  }
  function set(key, val) {
    try { if (typeof nexusSetItem === "function") nexusSetItem(key, val); else localStorage.setItem(key, val); } catch (e) {}
  }

  function isLoggedIn() {
    try {
      var u = get("nexusCurrentUser");
      return !!(u && String(u).trim());
    } catch (e) { return false; }
  }

  function isAuthPage() {
    var clean = (location.pathname.split("/").pop() || "").toLowerCase();
    if (!clean || clean === "index.html" || clean === "index") return true;
    return AUTH.indexOf(clean) !== -1 || AUTH.indexOf(clean.replace(/\.html$/, "")) !== -1;
  }

  var NAV = [
    { group: "", items: [
      ["home", "Ev", "nexus-home.html", "home"],
      ["smart", "Akıllı", "nexus-smart.html", "layout-grid"],
      ["discover", "Keşfet", "nexus-discover.html", "compass"]
    ] },
    { group: "Yönet", items: [
      ["pair", "Cihaz Ekle", "nexus-pair.html", "circle-plus"],
      ["energy", "AI Enerji Tasarrufu", "nexus-energy.html", "zap"],
      ["household", "Aile", "nexus-household.html", "users"],
      ["messages", "Mesaj Merkezi", "nexus-messages.html", "bell"]
    ] },
    { group: "Hesap", items: [
      ["profile", "Profil", "nexus-profile.html", "user"],
      ["settings", "Ayarlar", "nexus-settings.html", "settings"]
    ] }
  ];

  // Alt sayfaların hangi menü öğesine ait olduğu
  var PARENT = {
    "nexus-device.html": "home", "nexus-integrations.html": "pair", "nexus-scan.html": "pair", "nexus-setup-code.html": "pair",
    "nexus-energy-devices.html": "energy", "nexus-energy-strategy.html": "energy",
    "nexus-smart-app-detail.html": "smart", "nexus-skills.html": "smart", "nexus-program.html": "smart", "nexus-scenario-settings.html": "smart",
    "nexus-cards.html": "home", "nexus-map.html": "home", "nexus-lighting-master.html": "discover", "nexus-cleaning-start.html": "discover",
    "nexus-air-quality.html": "discover", "nexus-room-comfort.html": "discover", "nexus-movie-mode.html": "discover", "nexus-multi-video.html": "discover",
    "nexus-night-security.html": "discover", "nexus-ai-protect.html": "discover", "nexus-home-health.html": "discover",
    "nexus-user-info.html": "profile", "nexus-account-security.html": "profile", "nexus-menu.html": "profile",
    "nexus-orders.html": "profile", "nexus-home-network.html": "profile",
    "nexus-feedback.html": "settings", "nexus-privacy-mode.html": "settings", "nexus-instant-notifications.html": "settings",
    "nexus-device-updates.html": "settings", "nexus-dnd.html": "settings", "nexus-logs.html": "settings", "nexus-services.html": "settings",
    "nexus-homekit.html": "settings", "nexus-siri-shortcuts.html": "settings", "nexus-carplay.html": "settings", "nexus-web.html": "settings",
    "nexus-guest-mode.html": "household", "nexus-board.html": "household"
  };

  var activeKey = null;
  NAV.forEach(function (g) { g.items.forEach(function (it) { if (it[2] === page) activeKey = it[0]; }); });
  if (!activeKey) activeKey = PARENT[page] || null;

  root.setAttribute("data-nx-page", page.replace(/^nexus-|\.html$/g, ""));

  function isDesk() { return PLAT === "desktop" || (!MOBILE_DEVICE && MQ.matches); }
  function isTab() { return !isDesk() && (PLAT === "tablet" || (!MOBILE_DEVICE && MQT.matches)); }

  var SIDE_ICONS = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "layout-grid": '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    compass: '<path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/>',
    "circle-plus": '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    "panel-left-open": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m14 9 3 3-3 3"/>',
    "panel-left-close": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="m16 15-3-3 3-3"/>'
  };
  function sideSvg(name) {
    var body = SIDE_ICONS[name];
    return body
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>"
      : '<i data-lucide="' + esc(name) + '"></i>';
  }

  // Sol menü: tam genişlik ↔ dar simge şeridi. Tercih saklanır ("1" dar, "0" geniş); hiç seçilmediyse
  // pencere dar olunca (1100px altı) kendiliğinden daralır; 1024px altında (900px Electron) her zaman dardır. Ctrl+B ile de değişir.
  var SIDE_KEY = "nexusSideCollapsed";
  function sidePref() { try { return localStorage.getItem(SIDE_KEY); } catch (e) { return null; } }
  function applySide() {
    var p = sidePref();
    var collapsed = window.innerWidth < 1024 || p === "1" || (p !== "0" && window.innerWidth < 1100);
    root.classList.toggle("nx-side-collapsed", collapsed);
    var btn = document.getElementById("nx-side-toggle");
    if (btn) {
      var label = collapsed ? "Menüyü genişlet (Ctrl+B)" : "Menüyü daralt (Ctrl+B)";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      btn.title = label;
      btn.innerHTML = sideSvg(collapsed ? "panel-left-open" : "panel-left-close");
    }
    // Daralmış menüde yazılar gizli: simgenin üstüne gelince adı görünsün
    var links = document.querySelectorAll(".nx-side-link");
    for (var i = 0; i < links.length; i++) {
      var span = links[i].querySelector("span");
      if (collapsed && span) links[i].setAttribute("title", span.textContent);
      else links[i].removeAttribute("title");
    }
  }
  function toggleSide() {
    var collapsed = root.classList.contains("nx-side-collapsed");
    try { localStorage.setItem(SIDE_KEY, collapsed ? "0" : "1"); } catch (e) {}
    applySide();
  }
  var sideResizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(sideResizeTimer);
    sideResizeTimer = setTimeout(applySide, 120);
  });

  function applyMode() {
    var on = isDesk();
    var tab = isTab();
    var authMode = isAuthPage() || !isLoggedIn();
    root.classList.remove("nx-plat-desktop", "nx-plat-mobile", "nx-plat-tablet", "nx-plat-web");
    root.classList.add("nx-plat-" + PLAT);
    root.classList.toggle("nx-desk", on);
    root.classList.toggle("nx-desk-auth", on && authMode);
    root.classList.toggle("nx-logged-in", isLoggedIn() && !authMode);
    root.classList.toggle("nx-desk-wide", on && !authMode && WIDE.indexOf(page) !== -1);
    root.classList.toggle("nx-desk-fill", on && !authMode && FILL_WIDE.indexOf(page) !== -1);
    root.classList.toggle("nx-tab", tab);
    root.classList.toggle("nx-mobile", !on && !tab);
    applySide(); // ilk boyamadan önce: menü genişliği titremesin

    if (authMode) {
      var existingSide = document.getElementById("nx-side");
      if (existingSide) existingSide.remove();
    }
  }
  applyMode(); // ilk boyamadan önce: titreme olmasın

  // AÇILIŞ KAPISI (yalnızca listedeki sayfalarda; CSS kuralı html.nx-desk kapsamlı
  // olduğu için telefon/tablet etkilenmez): Ölçümler bu sayfalarda sayfa betiklerinin
  // içeriği DOMContentLoaded/load sırasında eklediğini, ilk boyamanın ise ÖNCEDEN
  // yapıldığını gösterdi — kullanıcı içeriğin oturmasını/kaymasını görüyordu (CLS).
  // Kapı gövdeyi tüm açılış betikleri bitene kadar (load olayı) gizli tutar; ilk
  // görünen kare hazır sayfa olur. load gecikirse 1500 ms failsafe kapıyı açar.
  var BOOT_GATE = ["home", "energy", "pair", "integrations", "home-network", "cards",
    "welcome-home", "room-comfort", "guest-mode", "leave-home-summary",
    "away-home", "good-morning", "leave-home", "movie-mode", "night-security", "sleep-mode"];
  if (BOOT_GATE.indexOf(page.replace(/^nexus-|\.html$/g, "")) !== -1) {
    root.classList.add("nx-booting");
    var liftBoot = function () {
      if (root.classList.contains("nx-booted")) return;
      root.classList.add("nx-booted");
      root.classList.remove("nx-booting");
    };
    if (document.readyState === "complete") liftBoot();
    else window.addEventListener("load", liftBoot);
    setTimeout(liftBoot, 1500);
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function buildSidebar() {
    if (isAuthPage() || !isLoggedIn()) {
      var existingSide = document.getElementById("nx-side");
      if (existingSide) existingSide.remove();
      return;
    }
    if (document.getElementById("nx-side")) return;
    var name = displayName();
    var initials = name.trim().split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr-TR");
    var avatar = get("nexusAvatar");
    var avatarHtml = avatar
      ? '<img src="' + esc(avatar) + '" alt="" class="nx-side-avatar" style="object-fit:cover;" onerror="this.outerHTML=\'<span class=\\\'nx-side-avatar\\\'>' + esc(initials || "M") + '</span>\'"/>'
      : '<span class="nx-side-avatar">' + esc(initials || "M") + '</span>';
    var dark = root.classList.contains("dark");
    var html = '<a href="nexus-home.html" class="nx-side-brand" aria-label="NEXUS ana sayfa">' +
      '<span class="nx-side-logo" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M10.5 22.5V10.5L21.5 22.5V10.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      "<span>NEXUS</span></a>" +
      '<button type="button" id="nx-side-toggle" class="nx-side-toggle" aria-label="Menüyü daralt (Ctrl+B)"></button>' +
      '<nav class="nx-side-nav" aria-label="Ana menü">' +
      NAV.map(function (g) {
        return (g.group ? '<p class="nx-side-group">' + esc(g.group) + "</p>" : "") + g.items.map(function (it) {
          var active = it[0] === activeKey;
          return '<a href="' + it[2] + '" class="nx-side-link' + (active ? " is-active" : "") + '"' + (active ? ' aria-current="page"' : "") + ">" +
            sideSvg(it[3]) + "<span>" + esc(it[1]) + "</span></a>";
        }).join("");
      }).join("") + "</nav>" +
      '<a href="nexus-chat.html" class="nx-side-ai' + (page === "nexus-chat.html" ? " is-active" : "") + '"><span class="nx-side-ai-ico" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M10.5 22.5V10.5L21.5 22.5V10.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="nx-side-ai-dot" aria-hidden="true"></span></span><span class="nx-side-ai-txt"><b>NEXUS AI\'a sor</b><small>Sor · kontrol et</small></span><svg class="nx-side-ai-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>' +
      '<div class="nx-side-foot">' +
      '<a href="nexus-profile.html" class="nx-side-user">' + avatarHtml + '<span class="min-w-0"><b title="' + esc(name) + '">' + esc(name) + '</b><small>Profili görüntüle</small></span></a>' +
      '<button type="button" id="nx-side-upd" class="nx-side-upd" hidden></button>' +
      '<button type="button" class="nx-side-theme" id="nx-side-theme" aria-label="Temayı değiştir" title="Temayı değiştir">' + sideSvg(dark ? "sun" : "moon") + "</button>" +
      "</div>";
    var aside = document.createElement("aside");
    aside.id = "nx-side";
    aside.className = "nx-side";
    aside.innerHTML = html;
    document.body.insertBefore(aside, document.body.firstChild);
    // NEXUS AI kartındaki nokta gerçek bağlantıyı gösterir: çevrimiçiyken yeşil, internet yokken gri
    // (o sırada yapay zekâ sohbeti yanıt veremez; cihaz komutları yine yerelde çalışır).
    var aiCard = aside.querySelector(".nx-side-ai");
    if (aiCard) {
      var T = window.nexusT || function (tr) { return tr; };
      var syncOnline = function () {
        var on = navigator.onLine !== false;
        aiCard.classList.toggle("is-offline", !on);
        aiCard.title = on ? T("NEXUS AI hazır", "NEXUS AI is ready") : T("İnternet yok: yapay zekâ yanıt veremez, cihaz komutları çalışır", "Offline: AI replies are unavailable, device commands still work");
      };
      syncOnline();
      window.addEventListener("online", syncOnline);
      window.addEventListener("offline", syncOnline);
    }
    // Menü sabit bir yüzeydir: bağlantı listesinin (nx-side-nav) kaydırma konumu
    // sayfa değişse de korunur. Menünün kendisi (aside) overflow:clip — hiçbir
    // şey onu kaydıramaz; eskiden aside üzerinden saklanan konum, odak kaydırmalarıyla
    // menü içeriğini istemsizce "bir tık" aşağı itiyordu.
    var sideNav = aside.querySelector(".nx-side-nav");
    if (sideNav) {
      try { sideNav.scrollTop = +sessionStorage.getItem("nxSideNavScroll") || 0; } catch (e) {}
      sideNav.addEventListener("scroll", function () {
        try { sessionStorage.setItem("nxSideNavScroll", sideNav.scrollTop); } catch (e) {}
      }, { passive: true });
    }
    try { sessionStorage.removeItem("nxSideScroll"); } catch (e) {} // eski anahtar temizliği
    document.getElementById("nx-side-theme").addEventListener("click", function () {
      var on = document.documentElement.classList.contains("dark");
      set("nexusThemeSystem", "false");
      set("nexusDarkMode", on ? "false" : "true");
      window.dispatchEvent(new Event("themeChanged"));
      var btn = document.getElementById("nx-side-theme");
      btn.innerHTML = sideSvg(on ? "moon" : "sun");
    });
    document.getElementById("nx-side-toggle").addEventListener("click", toggleSide);
    applySide(); // düğmenin simgesi/etiketi ve (daralmışsa) bağlantı ipuçları
    if (window.lucide) lucide.createIcons();
    wireSideUpdate();
    window.addEventListener("nexusAvatarChanged", function () {
      var sideUser = document.querySelector(".nx-side-user");
      if (!sideUser) return;
      var av = get("nexusAvatar");
      var nm = displayName();
      var inits = nm.trim().split(/\s+/).map(function (p) { return p.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr-TR");
      var currentAv = sideUser.querySelector(".nx-side-avatar");
      if (currentAv) {
        if (av) {
          if (currentAv.tagName === "IMG") {
            currentAv.src = av;
          } else {
            var newImg = document.createElement("img");
            newImg.src = av;
            newImg.className = "nx-side-avatar";
            newImg.style.objectFit = "cover";
            newImg.onerror = function() { newImg.outerHTML = '<span class="nx-side-avatar">' + esc(inits || "M") + '</span>'; };
            currentAv.replaceWith(newImg);
          }
        } else {
          if (currentAv.tagName === "IMG") {
            var span = document.createElement("span");
            span.className = "nx-side-avatar";
            span.textContent = inits || "M";
            currentAv.replaceWith(span);
          }
        }
      }
    });
  }

  // Güncelleme bulununca menüde hızlı indirme/kurma butonu. Yalnızca masaüstü uygulamasında çalışır.
  function wireSideUpdate() {
    var api = window.nexusDesktop && window.nexusDesktop.updates;
    var btn = document.getElementById("nx-side-upd");
    if (!api || !btn) return;
    var T = window.nexusT || function (tr) { return tr; };
    var ICON_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
    var ICON_RESTART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>';
    var current = null;
    function setLabel(text) { btn.title = text; btn.setAttribute("aria-label", text); }
    function render(st) {
      if (!st) return;
      current = st;
      var v = st.availableVersion ? " " + st.availableVersion : "";
      var show = st.state === "available" || st.state === "downloading" || st.state === "ready";
      btn.hidden = !show;
      btn.disabled = st.state === "downloading";
      btn.classList.toggle("is-available", st.state === "available" || st.state === "ready");
      if (st.state === "available") { btn.innerHTML = ICON_DOWN; setLabel(T("Yeni sürüm{0} — indir", "New version{0} — download").split("{0}").join(v)); }
      else if (st.state === "downloading") { btn.innerHTML = '<span class="nx-side-upd-pct">' + (st.progress || 0) + "</span>"; setLabel(T("İndiriliyor %{0}", "Downloading {0}%").split("{0}").join(st.progress || 0)); }
      else if (st.state === "ready") { btn.innerHTML = ICON_RESTART; setLabel(T("Güncelleme hazır — kur ve yeniden başlat", "Update ready — install and restart")); }
    }
    btn.addEventListener("click", function () {
      if (!current) return;
      if (current.state === "available") api.download();
      else if (current.state === "ready") api.install();
    });
    api.onState(render);
    if (api.getState) api.getState().then(render);
  }

  // Sabit konumlu öğeleri masaüstü düzenine göre sınıflandır
  function classifyFixed() {
    if (!isDesk() && !isTab()) { stickyHeader(); return; } // mobil/tablet: başlık her zaman görünür (standart davranış)
    var vh = window.innerHeight;
    Array.prototype.forEach.call(document.body.querySelectorAll("*"), function (el) {
      if (el.id === "nx-side" || el.closest("#nx-side")) return;
      var cs = getComputedStyle(el);
      if (cs.position !== "fixed") return;
      if (el.classList.contains("nexus-ai-fab") || el.classList.contains("nx-chat-hist") || el.classList.contains("nx-full")) return;
      var navLike = el.matches('nav[data-purpose="bottom-nav"]') ||
        (el.tagName === "NAV" && el.querySelector('a[href="nexus-home.html"]') && el.querySelector('a[href="nexus-profile.html"]'));
      if (navLike) { el.classList.add("nx-desk-hide"); return; }
      var r = el.getBoundingClientRect();
      var cls = String(el.className || "");
      if (/(^|\s)inset-0(\s|$)/.test(cls) || (r.height >= vh * 0.9 && r.width >= window.innerWidth * 0.9)) {
        // Yüklenişte görünen tam ekran kapsayıcı sayfanın kendisidir (ör. QR tarama); gizli olanlar modal arka planıdır
        var visible = cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.5 && !/hidden/.test(cls);
        el.classList.add(visible && !el.classList.contains("nx-desk-overlay") ? "nx-desk-page" : "nx-desk-overlay");
        return;
      }
      var bottomAnchored = cs.bottom === "0px" || /bottom-0/.test(cls);
      if (bottomAnchored && (/sheet|rounded-t/.test(cls))) { el.classList.add("nx-desk-sheet"); return; }
      if (el.classList.contains("qs-screen")) return;
      if (bottomAnchored) { el.classList.add("nx-desk-bottom"); return; }
      if (cs.top === "0px" && r.width >= window.innerWidth * 0.6) el.classList.add("nx-desk-top");
    });
    // Sayfa gövdesindeki doğrudan içerik blokları ortalanmış sütuna alınır.
    // .nx-sr-only (ekran okuyucu live bölgesi) kesinlikle hariç: sütun kuralının
    // width/padding dayatması 1px'lik mutlak kutuyu genişletip görünmez kutuyla
    // belgeyi yatay kaydırılabilir yapıyordu (33 sayfada +64px).
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE|ASIDE)$/.test(el.tagName) || el.id === "nx-side") return;
      if (el.classList.contains("nx-sr-only")) return;
      if (getComputedStyle(el).position === "fixed") return;
      el.classList.add("nx-desk-col");
    });
    root.classList.add("nx-desk-ready"); // ilk boyama CSS kısıtı kalksın; kesin sınıflı kurallar devralır
    stickyHeader();
  }

  // Masaüstünde üst başlık ve hemen altındaki sekme çubuğu kaydırmada yerinde kalır (sticky).
  // Sekme çubuğu, başlığın yüksekliği kadar aşağıdan yapışır.
  function stickyHeader() {
    // Standart davranış (tüm platformlar): sayfa başlığı her zaman görünür — yapışkan + zemini boyalı.
    // Önce gövdenin doğrudan çocuğu olan başlık; yoksa sayfanın kendi başlığı bulunur
    // (20-220px yükseklik, sayfa üstünde, absolute veya sabit panel içinde olmayan).
    var header = document.querySelector("body > header.nx-desk-col");
    if (!header) {
      var list = document.querySelectorAll("header");
      for (var i = 0; i < list.length; i++) {
        var h = list[i], r = h.getBoundingClientRect();
        if (!h.offsetHeight || h.offsetHeight > 220 || r.height < 20) continue;
        if (r.top + (window.scrollY || 0) > 40) continue; // gövdede padding olan sayfalar (örn. plus p-6) için tolerans
        if (getComputedStyle(h).position === "absolute") continue;
        if (h.closest("nav, .sheet, .qa-sheet, [role=dialog], .nx-desk-sheet, .nx-desk-overlay")) continue;
        var ok = true;
        for (var n = h.parentElement; n && n !== document.body; n = n.parentElement) {
          if (getComputedStyle(n).position === "fixed") { ok = false; break; }
        }
        if (ok) { header = h; break; }
      }
    }
    if (!header) return;
    if (header.offsetHeight > 220) return; // kahraman başlıklar (harita vb.) kendi tasarımıyla kalır
    // Önceki çağrıda yazdığımız zemin rengini sıfırla: tema (açık/koyu) değişince eski renk kalmasın
    var prevTabs = header.__nxAutoTabs;
    // Otomatik gizlenen başlığın zemini theme.js boyar (opak, kaydırma konumuna göre);
    // burada sıfırlamak/boyamak yarı saydam bant yaratırdı.
    if (!header.__nxHdrAuto) {
      if (header.__nxAutoBg) { header.style.background = ""; header.style.backdropFilter = ""; header.style.webkitBackdropFilter = ""; header.__nxAutoBg = false; }
      if (prevTabs) { prevTabs.style.background = ""; prevTabs.style.backdropFilter = ""; prevTabs.style.webkitBackdropFilter = ""; header.__nxAutoTabs = null; }
    }
    if (!header.__nxThemeWatch && window.MutationObserver) {
      header.__nxThemeWatch = true;
      new MutationObserver(function () { stickyHeader(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }
    var pageBg = getComputedStyle(document.body).backgroundColor;
    var gradientBody = pageBg === "rgba(0, 0, 0, 0)" && getComputedStyle(document.body).backgroundImage !== "none";
    if (pageBg === "rgba(0, 0, 0, 0)") {
      // Gövde saydamsa (degrade arka plan) başlık, sayfanın gerçek zemin rengini alır; sabit gri-lila bir bant görünmesin
      var rootBg = getComputedStyle(document.documentElement).backgroundColor;
      pageBg = rootBg && rootBg !== "rgba(0, 0, 0, 0)" ? rootBg : document.documentElement.classList.contains("dark") ? "#0f172a" : "#F3F2F9";
    }
    header.style.position = "sticky";
    header.style.top = "0";
    header.style.zIndex = "30";
    // theme.js otomatik gizlenen başlığın zeminini kendisi boyar (kaydırma konumuna göre); burada boyanmaz.
    if (!header.__nxHdrAuto && getComputedStyle(header).backgroundColor === "rgba(0, 0, 0, 0)") {
      var m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(pageBg);
      var pr = null;
      if (m) pr = [+m[1], +m[2], +m[3]];
      else {
        var hx = /^#([0-9a-f]{6})$/i.exec(pageBg);
        if (hx) pr = [parseInt(hx[1].slice(0, 2), 16), parseInt(hx[1].slice(2, 4), 16), parseInt(hx[1].slice(4, 6), 16)];
      }
      // Boya, başlık metniyle kontrastı 3:1'in altına düşürürse BOYAMA (örn. scan: koyu sayfa,
      // açık renkli başlık metni — lavanta zemine boyamak metni okunmaz yapardı)
      var tcm = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(getComputedStyle(header).color);
      var okPaint = true;
      if (pr && tcm) {
        var nxLum = function (c) {
          var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
          return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
        };
        var l1 = nxLum(pr), l2 = nxLum([+tcm[1], +tcm[2], +tcm[3]]);
        okPaint = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) >= 3;
      }
      if (okPaint && pr) {
        if (gradientBody) {
          // Degrade zeminde düz renkli bir bant, degradenin ilerleyen tonundan ayrışır: yarı saydam + bulanıklık
          header.style.background = "rgba(" + pr[0] + "," + pr[1] + "," + pr[2] + ",0.22)";
          header.style.backdropFilter = "blur(14px)";
          header.style.webkitBackdropFilter = "blur(14px)";
        } else header.style.background = pageBg;
        header.__nxAutoBg = true;
      }
    }
    // Sekme çubuğu: başlıktan sonra gelen ilk sabit olmayan NAV (alt gezinme sabit olduğu için atlanır)
    var tabs = null;
    for (var s = header.nextElementSibling; s; s = s.nextElementSibling) {
      var isTabBar = s.tagName === "NAV" || s.getAttribute("data-purpose") === "message-tabs" || !!s.querySelector("#tabs");
      if (isTabBar && getComputedStyle(s).position !== "fixed") { tabs = s; break; }
    }
    if (tabs) {
      tabs.style.position = "sticky";
      tabs.style.top = header.offsetHeight + "px";
      tabs.style.zIndex = "29";
      header.__nxAutoTabs = tabs;
      // Zemin boyası: otomatik gizleme aktifken theme.js boyar (opak); burada boyanmaz.
      if (!header.__nxHdrAuto) {
        // Sekme çubuğu başlıkla aynı zemini alır (degrade sayfada aynı yarı saydam ton), aradan çizgi görünmesin
        var tm = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(pageBg);
        if (gradientBody && tm) {
          tabs.style.background = "rgba(" + tm[1] + "," + tm[2] + "," + tm[3] + ",0.22)";
          tabs.style.backdropFilter = "blur(14px)";
          tabs.style.webkitBackdropFilter = "blur(14px)";
        } else tabs.style.background = pageBg;
      }
    }

    // Kaydırınca gizlenme/geri gelme ve zemin rengi theme.js'tedir (tüm ekranlarda aynı davranış).
  }

  // Telefon tasarımında arka plan çoğu sayfada en dıştaki sarmalayıcıdadır; masaüstünde
  // sütunun dışı beyaz kalmasın diye o arka plan sayfa gövdesine taşınır.
  var bgOwner = null;
  function transferBackground() {
    var body = document.body;
    if (bgOwner) { bgOwner.style.removeProperty("background"); bgOwner = null; }
    body.style.removeProperty("background-image");
    body.style.removeProperty("background-color");
    body.style.removeProperty("background-attachment");
    if (!isDesk() && !isTab()) return;
    // QR sayfası siyah kalır; harita ve Plus sayfaları kendi özel arka plan/kart yüzeylerini korur.
    var curPage = root.getAttribute("data-nx-page");
    if (curPage === "scan" || curPage === "plus" || curPage === "map") return;
    var vh = window.innerHeight;
    var cols = document.querySelectorAll("body > .nx-desk-col");
    for (var i = 0; i < cols.length; i++) {
      var el = cols[i];
      if (/^(SECTION|ARTICLE|HEADER|FOOTER|BUTTON|A)$/.test(el.tagName)) continue;
      var cs = getComputedStyle(el);
      var hasBg = cs.backgroundImage !== "none" || !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(cs.backgroundColor);
      if (!hasBg || el.getBoundingClientRect().height < vh * 0.6 || el.getBoundingClientRect().width < window.innerWidth * 0.75) continue;
      body.style.backgroundImage = cs.backgroundImage;
      body.style.backgroundColor = cs.backgroundColor;
      body.style.backgroundAttachment = "fixed";
      el.style.setProperty("background", "transparent", "important");
      bgOwner = el;
      break;
    }
  }

  function ensureIcons(cb) {
    if (window.lucide) return cb();
    var s = document.createElement("script");
    s.src = "js/lucide.js";
    s.onload = function () { if (window.lucide) lucide.createIcons(); cb(); };
    document.head.appendChild(s);
  }

  // Ayar türü uzun listeler masaüstünde iki bölmeli: solda bölüm listesi (sayfadaki gerçek başlıklardan),
  // sağda içerik. Bölüme tıklayınca oraya kayar; kaydırdıkça etkin bölüm vurgulanır. Telefonda gizlidir (CSS).
  var TWO_PANE = ["nexus-settings.html", "nexus-account-security.html", "nexus-instant-notifications.html"];
  function buildPaneNav() {
    if (TWO_PANE.indexOf(page) === -1) return;
    var main = document.querySelector("main");
    if (!main || main.querySelector(".nx-pane-nav")) return;
    var items = [];
    Array.prototype.forEach.call(main.querySelectorAll(":scope > *, :scope > .nx-settings-masonry > *, :scope > .nx-notif-masonry > *"), function (el, n) {
      if (el.classList && (el.classList.contains("nx-settings-masonry") || el.classList.contains("nx-notif-masonry"))) return;
      if (/^(SCRIPT|STYLE)$/.test(el.tagName)) return;
      var h = el.querySelector("h2, h3");
      if (!h) return;
      var label = String(h.textContent || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      if (!el.id) el.id = "nx-pane-" + n;
      items.push({ el: el, label: label });
    });
    if (items.length < 3) return;
    var nav = document.createElement("nav");
    nav.className = "nx-pane-nav";
    nav.setAttribute("aria-label", window.nexusT ? window.nexusT("Bölümler", "Sections") : "Bölümler");
    items.forEach(function (it) {
      var a = document.createElement("a");
      a.href = "#" + it.el.id;
      a.textContent = it.label;
      a.addEventListener("click", function (e) {
        e.preventDefault();
        it.el.scrollIntoView({ behavior: "smooth", block: "start" });
        mark(a);
      });
      it.link = a;
      nav.appendChild(a);
    });
    function mark(a) {
      Array.prototype.forEach.call(nav.children, function (x) { x.classList.toggle("is-active", x === a); });
    }
    mark(items[0].link);
    main.insertBefore(nav, main.firstChild);
    root.classList.add("nx-two-pane");
    // Nav, sabit sayfa basliginin (sticky top-0) altina yapisir; baslik yuksekligi
    // sayfaya gore degistigi icin offset olculur (CSS'teki 16px yalnih fallback'tir).
    function syncNavTop() {
      var hdr = document.querySelector("header");
      var h = hdr ? hdr.offsetHeight : 0;
      nav.style.top = (h > 0 ? h + 16 : 16) + "px";
    }
    syncNavTop();
    window.addEventListener("resize", syncNavTop);
    window.addEventListener("load", syncNavTop);
    // Scroll-spy konum tabanlı: görünümün ~%35 çizgisini geçen son görünür bölüm vurgulanır.
    // Önceki IntersectionObserver (%20–%30 bandı) sayfa sonundaki kısa bölümü (ör. "Hata Raporu")
    // en alta inilse bile kesiştiremezdi; vurgu bir önceki bölümde takılı kalırdı. Sayfa en alta
    // kaydırılınca son görünür bölüm zorla etkin yapılır.
    var spyQueued = false;
    function spy() {
      var vis = items.filter(function (it) { return !it.link.hidden; });
      if (!vis.length) return;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var docEl = document.documentElement;
      var scrollTop = window.pageYOffset || docEl.scrollTop || 0;
      var atBottom = docEl.scrollHeight - vh > 8 && scrollTop + vh >= docEl.scrollHeight - 8;
      if (atBottom) { mark(vis[vis.length - 1].link); return; }
      var line = vh * 0.35;
      var current = vis[0];
      vis.forEach(function (it) {
        if (it.el.getBoundingClientRect().top <= line) current = it;
      });
      mark(current.link);
    }
    function queueSpy() {
      if (spyQueued) return;
      spyQueued = true;
      requestAnimationFrame(function () { spyQueued = false; spy(); });
    }
    window.addEventListener("scroll", queueSpy, { passive: true });
    window.addEventListener("resize", queueSpy);
    // Gizli bölümler (ör. web'de Masaüstü Uygulaması, aramada eşleşmeyenler) listede de gizlenir
    function syncHidden() {
      items.forEach(function (it) { it.link.hidden = it.el.classList.contains("hidden") || it.el.hidden || getComputedStyle(it.el).display === "none"; });
    }
    syncHidden();
    window.nexusSyncPaneNav = syncHidden;
    window.addEventListener("load", function () { syncHidden(); spy(); });
    var search = document.getElementById("settings-search");
    if (search) search.addEventListener("input", function () { setTimeout(function () { syncHidden(); spy(); }, 0); });
    var searchClear = document.getElementById("settings-search-clear");
    if (searchClear) searchClear.addEventListener("click", function () { setTimeout(function () { syncHidden(); spy(); }, 0); });
  }

  function init() {
    applyMode();
    if (isDesk()) buildSidebar();
    classifyFixed();
    transferBackground();
    try { buildPaneNav(); } catch (e) { /* iki bölmeli düzen isteğe bağlı */ }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // ERKEN KURULUM: sidebar ve iki-bölmeli düzen İLK boyadan önce varsın.
  // body (ve main) oluşur oluşmaz kurulur; DOMContentLoaded beklenmez. Uzun sayfalarda ilk boya
  // DCL'den önce gerçekleşebiliyor; menü/bölme navigasyonu sonradan belirince geçişte içerik
  // "önce büyük görünüp sonra bizim düzene oturuyor" hissi veriyordu. init() yine çalışır;
  // buildSidebar mevcut #nx-side varsa, buildPaneNav nx-two-pane varsa geri döner (idempotent).
  (function bootEarly() {
    var moSide = null, moPane = null;
    function trySide() {
      if (!document.body) return false;
      try { if (isDesk()) buildSidebar(); } catch (e) {}
      return true;
    }
    function tryPane() {
      if (!document.body) return false;
      if (root.classList.contains("nx-two-pane")) return true;
      if (!document.querySelector("main")) return false;
      try { buildPaneNav(); } catch (e) {}
      return true;
    }
    if (!trySide()) {
      moSide = new MutationObserver(function () { if (trySide()) { moSide.disconnect(); moSide = null; } });
      moSide.observe(document.documentElement, { childList: true });
    }
    if (!tryPane()) {
      moPane = new MutationObserver(function () { if (tryPane()) { moPane.disconnect(); moPane = null; } });
      moPane.observe(document.documentElement, { childList: true, subtree: true });
    }
    document.addEventListener("DOMContentLoaded", function () {
      if (moSide) { moSide.disconnect(); moSide = null; }
      if (moPane) { moPane.disconnect(); moPane = null; }
    });
  })();
  window.addEventListener("load", function () { classifyFixed(); transferBackground(); });
  [MQ, MQT].forEach(function (q) { q.addEventListener ? q.addEventListener("change", init) : q.addListener(init); });
  window.addEventListener("orientationchange", function () { setTimeout(init, 60); });
  window.addEventListener("themeChanged", function () {
    setTimeout(transferBackground, 0);
    var btn = document.getElementById("nx-side-theme");
    if (btn) btn.innerHTML = sideSvg(root.classList.contains("dark") ? "sun" : "moon");
  });
  // ---- Masaüstüne özel: klavye kısayolları ve fare ipuçları (telefonda çalışmaz) ----
  function typingTarget(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
  function visible(el) {
    var cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" && cs.pointerEvents !== "none" && el.getBoundingClientRect().width > 0;
  }
  function closeTopSheet() {
    var bd = document.querySelectorAll('[id$="backdrop"]');
    for (var i = 0; i < bd.length; i++) {
      if (bd[i].classList.contains("hidden") || !visible(bd[i])) continue;
      bd[i].click();
      return true;
    }
    return false;
  }
  function addTips() {
    if (!isDesk()) return;
    var iconBtns = document.querySelectorAll("a[aria-label], button[aria-label]");
    for (var i = 0; i < iconBtns.length; i++) if (!iconBtns[i].title) iconBtns[i].title = iconBtns[i].getAttribute("aria-label");
    var links = document.querySelectorAll(".nx-side-link");
    for (var j = 0; j < links.length && j < 5; j++) links[j].title = links[j].textContent.trim() + " (Alt+" + (j + 1) + ")";
  }
  window.addEventListener("load", function () { setTimeout(addTips, 400); });
  document.addEventListener("keydown", function (e) {
    if (!isDesk() || e.defaultPrevented) return;
    if (isAuthPage() || !isLoggedIn()) return;
    if (e.key === "Escape") { if (closeTopSheet()) e.preventDefault(); return; }
    // Ctrl/Cmd+B: menüyü daralt / genişlet (yazı alanında yazarken tetiklenmez)
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === "b" || e.key === "B")) {
      var tg = e.target && e.target.tagName;
      if (tg === "INPUT" || tg === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      toggleSide();
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    if (e.altKey && /^[1-5]$/.test(e.key)) {
      var link = document.querySelectorAll(".nx-side-link")[Number(e.key) - 1];
      if (link && !link.classList.contains("is-active")) { e.preventDefault(); location.href = link.getAttribute("href"); }
      return;
    }
    if (e.key === "/" && !e.altKey && !typingTarget(e.target)) {
      var fields = document.querySelectorAll('input[type="text"], input[type="search"], input:not([type]), textarea');
      for (var k = 0; k < fields.length; k++) {
        if (!visible(fields[k]) || fields[k].disabled || fields[k].readOnly) continue;
        e.preventDefault(); fields[k].focus(); return;
      }
    }
  });

  // Geniş ekran yardımcı paneli (kısa sayfaların sağındaki boşluğu gerçek içerikle doldurur)
  if ((isDesk() || isTab()) && !isAuthPage()) {
    var railScript = document.createElement("script");
    railScript.src = "desktop-rail.js";
    (document.head || root).appendChild(railScript);
  }

  // Geniş ve yüksek pencerede seyrek sayfalar üste yığılıp altı boş kalmasın: yalnız kısa
  // sayfaların dikey dengesi korunur. Geniş ekran zoom'u kullanılmaz; tipografi ve içerik
  // genişliği tüm sayfalarda aynı kalır. Kullanıcı sayfaya dokunduktan sonra yer değiştirmez.
  (function balanceTallScreens() {
    if (isAuthPage() || /^(chat|map|scan)$/.test(root.getAttribute("data-nx-page") || "")) return;
    var touched = false, frame = 0;
    function contentBottom(scope) {
      var bottom = 0;
      scope.forEach(function (box) {
        Array.prototype.forEach.call(box.querySelectorAll("*"), function (el) {
          if (!el.getClientRects().length) return;
          var s = getComputedStyle(el);
          if (s.visibility === "hidden" || Number(s.opacity) === 0 || s.position === "fixed") return;
          var leaf = /^(IMG|svg|INPUT|BUTTON|SELECT|TEXTAREA|CANVAS)$/.test(el.tagName) ||
            Array.prototype.some.call(el.childNodes, function (c) { return c.nodeType === 3 && c.nodeValue.trim(); });
          if (leaf) bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
        });
      });
      return bottom;
    }
    var observer = null;
    function balance() {
      frame = 0;
      var main = document.querySelector("main");
      if (!main) return;
      var roomy = isDesk() && window.innerWidth >= 1700 && window.innerHeight >= 900;
      main.style.marginTop = "";
      // Zoom, 1920px gibi geniş pencerelerde bazı sayfaların içerik sütununu ve yazısını
      // diğerlerinden büyütüyordu. Dikey denge için margin yeterlidir; ölçek sabit kalır.
      // Yalnız kısa sayfalar aşağı alınır. Başlığı <main> içinde olanlar (ana sayfa vb.) ve uzun sayfalar
      // yukarıda kalır; yoksa başlıkla içerik arasında boşluk açılır ya da sayfanın altı taşar.
      if (roomy && window.scrollY === 0 && !main.querySelector(":scope > header")) {
        var footer = main.parentElement.querySelector(":scope > footer");
        var bottom = contentBottom(footer ? [main, footer] : [main]);
        if (bottom > 0 && bottom < window.innerHeight * 0.62) {
          main.style.marginTop = Math.round((window.innerHeight - bottom - 32) * 0.4) + "px";
        }
      }
      if (observer) observer.takeRecords(); // kendi stil değişikliğimiz yeni bir tur başlatmasın
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(balance); }
    function watch() {
      var main = document.querySelector("main");
      if (!main) return;
      schedule();
      observer = new MutationObserver(function () { if (!touched) schedule(); });
      observer.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "style"] });
      ["pointerdown", "keydown", "wheel"].forEach(function (type) {
        window.addEventListener(type, function () { touched = true; observer.disconnect(); }, { once: true, passive: true });
      });
      window.addEventListener("load", function () { if (!touched) schedule(); });
      window.addEventListener("resize", schedule);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
    else watch();
  })();

  window.nexusLayout = { isDesk: isDesk, isTab: isTab, isMobileDevice: MOBILE_DEVICE, refresh: function () { classifyFixed(); transferBackground(); } };
})();
