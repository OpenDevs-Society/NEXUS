(function () {
  lucide.createIcons();
  var devices = [];
  try { devices = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]') || []; } catch (e) {}
  function privateCamera(d) { return (d?.state?.privacy ?? d?.fields?.privacy) === true; }
  function allowed(d) { return !NX.householdAllows || NX.householdAllows(d, 'camera_view'); }
  var cams = devices.filter(function (d) { return window.NX && NX.kindOf(d) === 'camera' && allowed(d); });
  var list = document.getElementById('camera-list');
  var empty = document.getElementById('camera-empty');
  var count = document.getElementById('camera-count');

  if (
    window.nexusHouseholdCloud &&
    typeof window.nexusHouseholdCloud.canViewCamera === 'function' &&
    !window.nexusHouseholdCloud.canViewCamera()
  ) {
    count.textContent = '';
    list.innerHTML =
      '<div class="nx-notice nx-notice--warn" role="status" aria-live="polite">' +
      'Kamera izleme iznin yok. Ev sahibi izni açabilir.' +
      '</div>';
    if (window.lucide) lucide.createIcons();
    return;
  }

  count.textContent = cams.length ? cams.length + ' cihaz' : '';

  if (!cams.length) {
    empty.classList.remove('hidden');
    lucide.createIcons();
    return;
  }

  var esc = NX.escapeHtml;
  // Canlı anlık görüntü: HTTP anlık-görüntü adresi sunan kameralarda yavaş yenileme.
  // RTSP akışı tarayıcıda yoktur; sunmayan kamerada dürüst etiket kalır.
  var SNAP_PATHS = ['/snapshot.jpg', '/snap.jpg', '/cgi-bin/snapshot.cgi', '/onvif/snapshot-media', '/mjpeg'];
  var snapState = {}; // index -> { path: n, dead: bool, busy: bool, uri: string|null }
  function onvifUrlOf(d) {
    return d && d.protocol === 'onvif' && window.nexusLan && window.nexusLan.onvif && typeof window.nexusLan.onvif.snapshotUrl === 'function'
      ? window.nexusLan.onvif.snapshotUrl(d)
      : null;
  }
  function showOnvifBytes(img, result) {
    if (!result || !result.bytes || !result.bytes.length) return false;
    var blobUrl = URL.createObjectURL(new Blob([result.bytes], { type: result.contentType || 'image/jpeg' }));
    var old = img.getAttribute('src');
    img.setAttribute('src', blobUrl);
    if (old && old.indexOf('blob:') === 0) setTimeout(function () { try { URL.revokeObjectURL(old); } catch (e) {} }, 1000);
    return true;
  }
  function snapHostOf(d) {
    var h = String((d && d.host) || '').replace(/^https?:\/\//, '').split('/')[0];
    if (!h) return null;
    if (window.nexusLan && typeof window.nexusLan.addressError === 'function' && window.nexusLan.addressError(h)) return null;
    return h;
  }
  function nativeHttp() {
    var c = window.Capacitor;
    if (!c || !c.isNativePlatform || !c.isNativePlatform()) return null;
    var p = c.Plugins && c.Plugins.CapacitorHttp;
    return p && typeof p.request === 'function' ? p : null;
  }
  function snapTick(idx, host) {
    var st = snapState[idx];
    if (!st || st.dead || st.busy) return;
    var img = list.querySelector('[data-snap="' + idx + '"]');
    if (!img) return;
    st.busy = true;
    var path = SNAP_PATHS[st.path];
    var url = 'http://' + host + path;
    var done = function (ok) {
      st.busy = false;
      if (ok) {
        img.classList.remove('hidden');
        var lbl = list.querySelector('[data-snap-label="' + idx + '"]');
        if (lbl) lbl.textContent = 'Canlı anlık görüntü';
      } else {
        st.path += 1;
        if (st.path >= SNAP_PATHS.length) {
          st.dead = true;
          var lbl2 = list.querySelector('[data-snap-label="' + idx + '"]');
          if (lbl2) lbl2.textContent = 'Görüntü alınamadı — kamera anlık görüntü vermiyor olabilir';
          img.removeAttribute('src');
        }
      }
    };
    if (st.uri) {
      var discoveredUri = st.uri;
      var fallback = function () {
        st.uri = null;
        st.path = 0;
        st.busy = false;
        snapTick(idx, host);
      };
      Promise.resolve()
        .then(function () { return window.nexusLan.onvif.fetchSnapshot(devices[idx], discoveredUri); })
        .then(function (result) {
          if (!showOnvifBytes(img, result)) { fallback(); return; }
          done(true);
        })
        .catch(fallback);
      return;
    }
    var bridge = window.nexusDesktop && typeof window.nexusDesktop.http === 'function' ? window.nexusDesktop.http : null;
    if (bridge) {
      Promise.resolve(bridge({ method: 'GET', url: url, binary: true, timeoutMs: 4000 }))
        .then(function (r) {
          if (!r || r.status !== 200 || !r.bytes || !r.bytes.length) { done(false); return; }
          var bin = new Uint8Array(r.bytes);
          var isJpeg = bin.length > 3 && bin[0] === 0xff && bin[1] === 0xd8;
          var ct = (r.headers && (r.headers['content-type'] || r.headers['Content-Type'])) || '';
          if (!isJpeg && String(ct).indexOf('image') !== 0) { done(false); return; }
          var blobUrl = URL.createObjectURL(new Blob([bin], { type: isJpeg ? 'image/jpeg' : ct }));
          var old = img.getAttribute('src');
          img.setAttribute('src', blobUrl);
          if (old && old.indexOf('blob:') === 0) setTimeout(function () { try { URL.revokeObjectURL(old); } catch (e) {} }, 1000);
          done(true);
        })
        .catch(function () { done(false); });
    } else if (nativeHttp()) {
      // Telefon: https sayfa http görseli yükleyemez; görüntü telefonun ağ yığınından çekilir.
      // /mjpeg bitmeyen bir akıştır, tek istekte alınamaz.
      if (path === '/mjpeg') { done(false); return; }
      var settledN = false;
      var finishN = function (ok) { if (settledN) return; settledN = true; clearTimeout(timerN); done(ok); };
      var timerN = setTimeout(function () { finishN(false); }, 6000);
      Promise.resolve(nativeHttp().request({ method: 'GET', url: url, responseType: 'blob', connectTimeout: 4000, readTimeout: 4000 }))
        .then(function (r) {
          if (settledN) return;
          var data = r && typeof r.data === 'string' ? r.data : '';
          var ct = String((r && r.headers && (r.headers['content-type'] || r.headers['Content-Type'])) || '');
          var isJpeg = data.indexOf('/9j/') === 0;
          if (!r || r.status !== 200 || !data || (!isJpeg && ct.indexOf('image') !== 0)) { finishN(false); return; }
          img.setAttribute('src', 'data:' + (isJpeg ? 'image/jpeg' : ct) + ';base64,' + data.replace(/\s+/g, ''));
          finishN(true);
        })
        .catch(function () { finishN(false); });
    } else {
      // Web: doğrudan img (CORS görsellere işlemez; ulaşılamayan kamera yüklemeyi kilitlemesin diye 4 sn zaman aşımı).
      var probe = new Image();
      var settled = false;
      var finish = function (ok) { if (settled) return; settled = true; clearTimeout(timer); done(ok); };
      var timer = setTimeout(function () { try { probe.src = ''; } catch (e) {} finish(false); }, 4000);
      probe.onload = function () { if (settled) return; img.setAttribute('src', url); finish(true); };
      probe.onerror = function () { finish(false); };
      probe.src = url + (url.indexOf('?') === -1 ? '?' : '&') + '_=' + Date.now();
    }
  }
  list.innerHTML = cams.map(function (d) {
    var i = devices.indexOf(d);
    var status = NX.statusOf(d).text;
    var privacy = privateCamera(d);
    var discovered = !privacy ? onvifUrlOf(d) : null;
    var host = !privacy ? snapHostOf(d) : null;
    if (!host && discovered) host = discovered.replace(/^https?:\/\//, '').split('/')[0];
    snapState[i] = { path: 0, dead: false, busy: false, uri: discovered };
    return '<a href="' + NX.deviceUrl(i) + '" class="block bg-white rounded-3xl p-2 nexus-card-shadow active-scale transition-transform">' +
      // Canlı anlık görüntü yoksa ürün fotoğrafı gerçek görüntü gibi algılanmaz: nötr yer tutucu + dürüst etiket.
      '<div class="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-2">' +
      (host
        ? '<img data-snap="' + i + '" class="h-full w-full object-cover hidden" alt="" loading="lazy" decoding="async">' +
          '<span data-snap-label="' + i + '" class="text-xs font-semibold text-slate-500 dark:text-slate-300">Anlık görüntü deneniyor…</span>'
        : '<img src="' + esc(NX.imageUrl(d)) + '" class="h-16 w-auto object-contain" alt="" loading="lazy" decoding="async">' +
          '<span class="text-xs font-semibold text-slate-500 dark:text-slate-300">Canlı görüntü cihaz uygulamasında</span>') +
      (privacy
        ? '<div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center gap-2 text-white"><i class="w-8 h-8" data-lucide="eye-off"></i><span class="text-xs font-bold tracking-wide">GİZLİLİK MODU</span></div>'
        : '') +
      '<div class="absolute top-3 left-3 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg flex items-center gap-2">' +
      '<span class="w-1.5 h-1.5 ' + (status === 'Çevrimiçi' || status === 'Bağlı' ? 'bg-emerald-400' : 'bg-slate-400') + ' rounded-full"></span>' +
      '<span class="text-white text-[10px] font-bold tracking-wider">' + esc((d.name || 'Kamera').toUpperCase()) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="flex items-center justify-between px-3 py-2">' +
      '<span class="text-xs font-medium text-slate-500">' + esc(status) + (d.room ? ' · ' + esc(d.room) : '') + '</span>' +
      '<span class="nx-linkbtn text-xs">Ayarlar</span>' +
      '</div>' +
      '</a>';
  }).join('');
  lucide.createIcons();

  // Anlık görüntü yenileme (yalnız adresi olan kameralar; gizlilik modundakiler hariç).
  var snapTimer = null;
  function snapAll() {
    cams.forEach(function (d) {
      var i = devices.indexOf(d);
      var privacy = privateCamera(d);
      var host = !privacy ? snapHostOf(d) : null;
      var discovered = !privacy ? onvifUrlOf(d) : null;
      if (!host && discovered) host = discovered.replace(/^https?:\/\//, '').split('/')[0];
      if (host && !privacy && allowed(d)) snapTick(i, host);
    });
  }
  function checkAccess() {
    var current = NX.readDevices ? NX.readDevices() : devices;
    if (!cams.some(function (d) {
      var now = current[devices.indexOf(d)];
      return !now || now.id !== d.id || !allowed(now) || privateCamera(now) !== privateCamera(d);
    })) return;
    clearInterval(snapTimer);
    list.replaceChildren();
    location.reload();
  }
  window.addEventListener('nexusHouseholdChanged', checkAccess);
  window.addEventListener('storage', function (e) {
    if (/nexus(Household|PairedDevices)$/.test(e.key || '')) checkAccess();
  });
  snapAll();
  snapTimer = setInterval(snapAll, 3000);
  window.addEventListener('pagehide', function () { if (snapTimer) clearInterval(snapTimer); });
})();
