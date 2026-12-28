(function () {
  var tr = /^tr\b/i.test(navigator.language || "");
  document.documentElement.lang = tr ? "tr" : "en";
  function set(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  function show(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove("hidden");
  }
  set(
    "sec-note",
    tr
      ? "Güvenli yönlendirme · Giriş bilgisi tarayıcı geçmişine kaydedilmez"
      : "Secure redirect · Sign-in data is never stored in browser history",
  );
  set("ok-s1", "Google");
  set("ok-s2", tr ? "Aktarım" : "Transfer");
  set("ok-s3", tr ? "Uygulama" : "App");
  set("fl-s1", "Google");
  set("fl-s2", tr ? "Aktarım" : "Transfer");
  set("fl-s3", tr ? "Uygulama" : "App");

  var hash = location.hash && location.hash.length > 1 ? location.hash.slice(1) : "";
  var query = location.search && location.search.length > 1 ? location.search.slice(1) : "";
  // nx_state query'de, bearer hash'te gelebilir; birini düşürmek login-CSRF koruması kırardı.
  // Duplicate değerler de korunur ki uygulama çakışan state'i reddedebilsin.
  var raw = query && hash ? query + "&" + hash : (query || hash);
  var params = new URLSearchParams(raw);
  var hasToken = !!(params.get("access_token") && params.get("refresh_token"));
  var error = params.get("error") || "";
  var appUrl = "nexus://auth" + (raw ? "#" + raw : "");

  // Belirteçleri tarayıcı geçmişinde bırakma; ilgisiz query/hash parametrelerini koru.
  try {
    var authKeys = ["access_token", "refresh_token", "expires_in", "expires_at", "token_type",
      "provider_token", "provider_refresh_token", "type", "code", "error", "error_code",
      "error_description", "nx_state"];
    function clean(rawValue) {
      var cleanParams = new URLSearchParams(rawValue);
      authKeys.forEach(function (key) { cleanParams.delete(key); });
      return cleanParams.toString();
    }
    var cleanQuery = clean(query);
    var cleanHash = clean(hash);
    history.replaceState(null, "", location.pathname + (cleanQuery ? "?" + cleanQuery : "") +
      (cleanHash ? "#" + cleanHash : ""));
  } catch (e) {}

  if (hasToken) {
    show("ok");
    if (tr) {
      document.title = "NEXUS — Giriş tamamlandı";
      set("ok-title", "Giriş tamamlandı");
      set("ok-text", "NEXUS uygulaması açılıyor. Açılmazsa aşağıdaki düğmeye dokun.");
      set("open-app", "NEXUS’u aç");
      set("no-app", "Uygulama yüklü değil mi?");
      set("download-link", "Android sürümünü indir");
      document.getElementById("download-link").href = "/tr/#downloads";
    } else {
      document.title = "NEXUS — Signed in";
      set("ok-title", "Signed in");
      set("ok-text", "Opening the NEXUS app. If it does not open, tap the button below.");
      set("open-app", "Open NEXUS");
      set("no-app", "App not installed?");
      set("download-link", "Download the Android version");
      document.getElementById("download-link").href = "/#downloads";
    }
    var open = document.getElementById("open-app");
    if (open) open.setAttribute("href", appUrl);
    // Özel şemayı kendiliğinden açmayı dene; tarayıcı engellerse düğme hazır.
    setTimeout(function () {
      try {
        location.href = appUrl;
      } catch (e) {}
    }, 450);
    return;
  }

  show("fail");
  if (tr) {
    document.title = "NEXUS — Giriş tamamlanamadı";
    set("fail-title", "Giriş tamamlanamadı");
    set("fail-text", "Bağlantının süresi dolmuş olabilir. NEXUS’a dönüp yeniden dene.");
    set("back-app", "NEXUS’a dön");
  } else {
    document.title = "NEXUS — Sign-in failed";
    set("fail-title", "Sign-in failed");
    set("fail-text", "The link may have expired. Go back to NEXUS and try again.");
    set("back-app", "Return to NEXUS");
  }
  if (error) {
    var desc = params.get("error_description") || error;
    desc = desc.replace(/\+/g, " ");
    set("fail-text", desc);
  }
})();
