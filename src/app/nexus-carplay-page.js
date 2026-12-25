if (!(window.NEXUS_FEATURES && window.NEXUS_FEATURES.carplay)) {
  window.location.replace("nexus-home.html");
}

function setupCarplayPage() {
  var back = document.getElementById("carplay-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
  if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupCarplayPage);
else setupCarplayPage();
