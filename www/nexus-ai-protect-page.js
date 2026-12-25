(function () {
  var back = document.getElementById("ai-protect-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
})();

// AI Koruma: eklenen cihazların gerçek durumuna göre güvenlik taraması.
// Açık kilit, gizlilik modundaki kamera, bildirimi kapalı sensör ve yerel ağda ulaşılamayan cihazları bulur.
var SCAN_KEY = 'nexusAiProtectScan';
function esc(v) { return NX.escapeHtml(v); }

function readScan() { try { return JSON.parse(nexusGetItem(SCAN_KEY) || 'null'); } catch (e) { return null; } }

function renderScan(scan) {
  var title = document.getElementById('ai-protect-title');
  var subtitle = document.getElementById('ai-protect-subtitle');
  var events = document.getElementById('ai-protect-events');
  var dot = document.querySelector('.absolute.top-2.right-2');
  if (!scan) {
    title.textContent = 'Henüz tarama yapılmadı';
    subtitle.textContent = 'Derin tarama, eklediğin cihazların güvenlik durumunu kontrol eder.';
    if (dot) dot.className = 'absolute top-2 right-2 w-4 h-4 border-2 border-white rounded-full bg-slate-300';
    return;
  }
  var issues = scan.findings.filter(function (f) { return f.level !== 'ok'; });
  title.textContent = issues.length ? issues.length + ' konu dikkat istiyor' : 'Sorun bulunmadı';
  subtitle.textContent = scan.checked + ' cihaz tarandı · ' + scan.time;
  if (dot) dot.className = 'absolute top-2 right-2 w-4 h-4 border-2 border-white rounded-full ' + (issues.length ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse');
  if (!scan.findings.length) {
    events.innerHTML = '<p class="text-sm font-bold text-slate-900">Güvenlik cihazı yok</p><p class="text-[11px] font-medium text-slate-500 mt-1">Kilit, kamera veya sensör eklediğinde tarama onları da kontrol eder.</p>' +
      '<a href="nexus-pair.html" class="mt-3 inline-flex min-h-[40px] items-center rounded-full bg-[#4C7DFF] px-4 text-xs font-bold text-white">Cihaz ekle</a>';
    return;
  }
  var tone = { risk: 'text-rose-600 bg-rose-500/10', warn: 'text-amber-700 bg-amber-500/10', ok: 'text-emerald-700 bg-emerald-500/10' };
  var label = { risk: 'Risk', warn: 'Dikkat', ok: 'Tamam' };
  events.className = 'bg-white/90 backdrop-blur-xl border border-white/60 rounded-[1.6rem] p-2 text-left divide-y divide-slate-100';
  var known = NX.readDevices();
  events.innerHTML = scan.findings.map(function (f) {
    // Tarama kaydı yalnız sıra ve ad tutar; ad hâlâ aynı cihaza aitse görseli gösterilir
    var dev = known[f.index] && known[f.index].name === f.name ? known[f.index] : null;
    return '<a href="nexus-device.html?i=' + f.index + '" class="flex items-center justify-between gap-3 p-3 min-h-[52px]">' +
      '<span class="min-w-0 flex items-center gap-3">' + (dev ? NX.thumbHtml(dev, 'w-10 h-10 object-contain shrink-0') : '') +
      '<span class="min-w-0"><span class="block text-sm font-bold text-slate-900 truncate">' + esc(f.name) + '</span>' +
      '<span class="block text-[12px] font-medium text-slate-500">' + esc(f.text) + '</span></span></span>' +
      '<span class="shrink-0 text-[11px] font-bold px-2 py-1 rounded-lg ' + tone[f.level] + '">' + label[f.level] + '</span></a>';
  }).join('');
}

function deepScan() {
  var btn = document.getElementById('deep-scan-btn');
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Taranıyor…';
  var devices = NX.readDevices();
  var lan = [];
  devices.forEach(function (d, i) { if (NX.isLan(d)) lan.push(i); });
  Promise.all(lan.map(function (i) { return NX.refreshFromDevice(i); })).then(function () {
    var list = NX.readDevices();
    var findings = [];
    list.forEach(function (d, i) {
      var k = NX.kindOf(d), st = NX.stateOf(d);
      if (NX.isLan(d) && NX.LAN_ONLINE[i] === false) findings.push({ index: i, name: d.name, level: 'warn', text: 'Yerel ağda ulaşılamıyor' });
      if (k === 'lock') findings.push(st.locked === false ? { index: i, name: d.name, level: 'risk', text: 'Kilit açık' } : { index: i, name: d.name, level: 'ok', text: 'Kilitli' });
      if (k === 'camera') {
        if (st.privacy === true) findings.push({ index: i, name: d.name, level: 'warn', text: 'Gizlilik modunda — kayıt yapmıyor' });
        else if (st.notify === false) findings.push({ index: i, name: d.name, level: 'warn', text: 'Hareket bildirimi kapalı' });
        else findings.push({ index: i, name: d.name, level: 'ok', text: 'İzlemede' });
      }
      if (k === 'motion' || k === 'contact' || k === 'alarm') {
        findings.push(st.notify === false ? { index: i, name: d.name, level: 'warn', text: 'Bildirimler kapalı' } : { index: i, name: d.name, level: 'ok', text: 'Bildirimler açık' });
      }
    });
    var order = { risk: 0, warn: 1, ok: 2 };
    findings.sort(function (a, b) { return order[a.level] - order[b.level]; });
    var scan = { time: new Date().toLocaleString((window.nexusLocale || 'tr-TR'), { dateStyle: 'short', timeStyle: 'short' }), checked: list.length, findings: findings };
    nexusSetItem(SCAN_KEY, JSON.stringify(scan));
    renderScan(scan);
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Yeniden Tara';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  var last = readScan();
  renderScan(last);
  if (last) document.querySelector('#deep-scan-btn span').textContent = 'Yeniden Tara';
  // Taranacak cihaz yokken "Başlat" gösterme: dürüst eylem "Önce cihaz ekle".
  var noDevices = !NX.readDevices().length;
  if (noDevices) document.querySelector('#deep-scan-btn span').textContent = nexusT('Önce cihaz ekle', 'Add a device first');
  document.getElementById('deep-scan-btn').addEventListener('click', function () {
    if (!NX.readDevices().length) { location.href = 'nexus-pair.html'; return; }
    deepScan();
  });
});
