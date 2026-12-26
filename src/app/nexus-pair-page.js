(function () {
  var back = document.getElementById("pair-back");
  if (back) {
    back.addEventListener("click", function (event) {
      if (window.history.length <= 1) return;
      event.preventDefault();
      window.history.back();
    });
  }

  var help = document.getElementById("pair-help-btn");
  if (help) help.addEventListener("click", openHelp);

  ["pair-method-scan", "lan-auto-btn"].forEach(function (id) {
    var button = document.getElementById(id);
    if (button) button.addEventListener("click", function () { startAutoScan(); });
  });

  var connectHomeAssistant = document.getElementById("ha-direct-connect-btn");
  if (connectHomeAssistant) connectHomeAssistant.addEventListener("click", connectHaDirect);

  var manualCatalog = document.getElementById("pair-manual-catalog-btn");
  if (manualCatalog) manualCatalog.addEventListener("click", function () { openCatalogCategory("all"); });

  var canScan = !!(
    window.nexusLan &&
    typeof window.nexusLan.usingNativeTransport === "function" &&
    window.nexusLan.usingNativeTransport()
  );
  if (canScan) return;

  var scanButton = document.getElementById("pair-method-scan");
  var radarWrap = document.getElementById("pair-lan-radar-wrap");
  var methods = document.querySelector('[data-purpose="pair-methods"]');
  if (scanButton) scanButton.classList.add("hidden");
  if (radarWrap) radarWrap.classList.add("hidden");
  if (methods) {
    methods.classList.remove("grid-cols-3");
    methods.classList.add("grid-cols-2");
  }

  var subtitle = document.getElementById("pair-hero-sub");
  if (subtitle) {
    subtitle.textContent = window.nexusT
      ? window.nexusT(
          "Cihazlarını QR kod, kurulum kodu, Home Assistant ya da manuel katalog ile ekleyebilirsin.",
          "Add devices via QR code, setup code, Home Assistant, or the manual catalog.",
        )
      : "Cihazlarını QR kod, kurulum kodu, Home Assistant ya da manuel katalog ile ekleyebilirsin.";
  }
})();
