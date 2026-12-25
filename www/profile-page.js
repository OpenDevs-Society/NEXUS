(function () {
  var u = String(localStorage.getItem("nexusCurrentUser") || "")
    .trim()
    .toLowerCase();
  var guest = !u || u === "demo" || u === "guest" || u === "misafir";
  var el = document.getElementById("guest-welcome");
  if (el && guest) el.classList.remove("hidden");
})();

// Initialize Lucide icons
lucide.createIcons();
// Kullanıcı Bilgileri sayfasında yapılan ad/fotoğraf değişiklikleriyle senkron — gerçek veri yoksa nötr yer tutucu kalır
(function () {
  function refreshProfile() {
    var name = nexusGetItem("nexusUserName");
    // Ad girilmemiş ama oturum açıksa "Misafir" yazmak yanlış: e-posta adı gösterilir.
    if (!name) {
      var acct = "";
      try {
        acct = localStorage.getItem("nexusCurrentUser") || "";
      } catch (e) {}
      if (acct && acct.indexOf("@") > 0) name = acct.split("@")[0];
    }
    if (name) document.getElementById("profile-name").textContent = name;
    var avatar = nexusGetItem("nexusAvatar");
    var img = document.getElementById("profile-avatar");
    var ph = document.getElementById("profile-avatar-placeholder");
    if (avatar && img && ph) {
      img.onerror = function () {
        img.classList.add("hidden");
        ph.classList.remove("hidden");
      };
      img.src = avatar;
      img.classList.remove("hidden");
      ph.classList.add("hidden");
    } else if (img && ph) {
      img.src = "";
      img.classList.add("hidden");
      ph.classList.remove("hidden");
    }
  }
  refreshProfile();
  window.addEventListener("nexusAvatarChanged", refreshProfile);
  window.addEventListener("storage", function (e) {
    if (e.key && e.key.includes("nexusAvatar")) refreshProfile();
  });
})();
// Masaüstünde HomeKit köprüsü gerçek: rozet "Rehber" değil "Köprü" der.
// Web/telefonda köprü olmadığından yol gösteren "Rehber" kalır.
(function () {
  if (!(window.nexusDesktop && window.nexusDesktop.kit)) return;
  var rows = document.querySelectorAll('a[href="nexus-homekit.html"]');
  for (var i = 0; i < rows.length; i++) {
    var badge = rows[i].querySelector("span.rounded-full");
    if (badge && /Rehber/.test(badge.textContent || "")) {
      badge.textContent = "Köprü";
      badge.className = badge.className.replace(
        /text-slate-500\s+bg-slate-100/,
        "text-emerald-600 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-900/40",
      );
    }
  }
})();
