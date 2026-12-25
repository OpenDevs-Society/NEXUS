(function () {
  var back = document.getElementById("air-quality-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
})();

function renderAirQualityState(state, hasState) {
    const aqi = document.getElementById('air-quality-aqi');
    const badge = document.getElementById('air-quality-badge');
    const temp = document.getElementById('air-quality-temp');
    const humidity = document.getElementById('air-quality-humidity');
    const purifierTitle = document.getElementById('air-purifier-title');
    const purifierStatus = document.getElementById('air-purifier-status');
    const hasAqi = hasState && typeof state.aqi === 'number';
    if (aqi) { aqi.textContent = hasAqi ? state.aqi : '—'; aqi.classList.toggle('nx-aq-empty', !hasAqi); }
    if (temp) temp.textContent = hasState && typeof state.temp !== 'undefined' ? state.temp + '°C' : '—°C';
    if (humidity) humidity.textContent = hasState && typeof state.humidity !== 'undefined' ? '%' + state.humidity : '—';
    if (badge) {
        let label = 'Ölçüm Yok', color = 'slate';
        if (hasAqi) {
            label = state.aqi >= 100 ? 'Kotu Seviye' : state.aqi >= 50 ? 'Orta Seviye' : 'Iyi Seviye';
            color = state.aqi >= 100 ? 'rose' : state.aqi >= 50 ? 'amber' : 'emerald';
        }
        badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 bg-' + color + '-50 rounded-full mb-6';
        badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-' + color + '-500"></span><span class="text-xs font-bold text-' + color + '-600">' + label + '</span>';
    }
    if (purifierTitle) purifierTitle.textContent = hasState ? 'Arıtıcı kontrolü' : 'Arıtıcı bağlı değil';
    // Arıtıcı yokken basılamayan bir anahtar gösterilmez; gerçek "Cihaz ekle" bağlantısı gösterilir.
    const purifierToggle = document.getElementById('air-purifier-toggle');
    const purifierAdd = document.getElementById('air-purifier-add');
    const purifierTips = document.getElementById('air-purifier-tips');
    if (purifierToggle) {
      purifierToggle.classList.toggle('hidden', !hasState);
      purifierToggle.style.display = hasState ? 'inline-flex' : 'none';
    }
    if (purifierAdd) purifierAdd.classList.toggle('hidden', !!hasState);
    if (purifierTips) purifierTips.classList.toggle('hidden', !!hasState);
    if (purifierStatus) purifierStatus.textContent = hasState ? (state.purifier ? 'Açık' : 'Kapalı') : 'Cihaz eklenince kontrol görünür.';
}
document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('input[type="checkbox"]');
    const state = JSON.parse(nexusGetItem('nexusAirQualityData') || '{"purifier":false}');
    if(toggle) {
        toggle.checked = !!state.purifier;
        toggle.addEventListener('change', (e) => {
            state.purifier = e.target.checked;
            nexusSetItem('nexusAirQualityData', JSON.stringify(state));
            renderAirQualityState(state, true);
        });
    }
    renderAirQualityState(state, nexusGetItem('nexusAirQualityData') !== null);
});
