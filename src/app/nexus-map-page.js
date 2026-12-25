/* ---------- Leaflet haritası (tam etkileşimli) ---------- */
    var map = L.map('map', { zoomControl: false, attributionControl: true })
      .setView([41.015, 28.985], 15);
    map.attributionControl.setPrefix(false); // "Leaflet" yazısını kaldır
    var tiles = null;
    /* ---------- Çevrimdışı / harita karolarına ulaşılamıyor durumu ----------
       OSM karoları ve Nominatim internet ister. Bağlantı yokken boş harita
       yerine ne olduğunu ve ne yapılabileceğini söyle; adres yazma/kaydetme
       internet gerektirmediği için yol her zaman açık kalır. */
    var offlineNote = document.getElementById('offline-note');
    var tileErrors = 0;
    var OFFLINE_TR = 'Çevrimdışısın — harita yüklenemiyor. Yazdığın adres yine de kaydedilebilir.';
    var OFFLINE_EN = "You're offline — the map can't load. You can still save the address you type.";
    var TILE_TR = 'Harita karolarına ulaşılamıyor. Adres girerek veya haritayı sürükleyerek konum seçebilirsin.';
    var TILE_EN = "Can't reach map tiles. Enter an address or drag the map to pick a location.";
    function showOffline(msg) {
      document.body.classList.toggle('nx-map-offline', !!msg);
      if (!offlineNote) return;
      offlineNote.textContent = msg || '';
      offlineNote.classList.toggle('hidden', !msg);
    }
    function showOfflineForConnection() {
      showOffline(navigator.onLine === false ? nexusT(OFFLINE_TR, OFFLINE_EN) : nexusT(TILE_TR, TILE_EN));
    }
    function ensureMapTiles() {
      if (tiles || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
      }).addTo(map);
      tiles.on('tileerror', function () {
        tileErrors += 1;
        if (tileErrors >= 3) showOfflineForConnection();
      });
      tiles.on('tileload', function (e) {
        var img = e && e.tile;
        if (img && (img.naturalWidth === 0 || (img.classList && img.classList.contains('nx-img-fallback')))) return;
        if (tileErrors) { tileErrors = 0; showOffline(''); }
      });
    }
    ensureMapTiles();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) showOfflineForConnection();
    window.addEventListener('online', function () {
      tileErrors = 0;
      showOffline('');
      ensureMapTiles();
    });
    window.addEventListener('offline', showOfflineForConnection);

    /* ---------- Mod: varsayılan hava durumu / enerji / beceri tetikleyicisi ---------- */
    var returnParam = new URLSearchParams(location.search).get('return');
    var energyMode = returnParam === 'energy';
    var skillsMode = returnParam === 'skills';
    var homeLocMode = energyMode || skillsMode;
    var returnPage = energyMode ? 'nexus-energy-strategy.html' : (skillsMode ? 'nexus-skills.html' : 'nexus-home.html');
    var storageKey = homeLocMode ? 'nexusHomeLocation' : 'nexusWeatherLocation';
    // Koordinatlar da kaydedilir: hava durumu kartı sokak/mahalle adlarını
    // geokodlayamadığında doğrudan bu koordinatları kullanır.
    var coordsKey = homeLocMode ? 'nexusHomeCoords' : 'nexusWeatherCoords';
    var cancelLink = document.getElementById('cancel-link');
    var saveLink = document.getElementById('save-link');
    cancelLink.href = returnPage;
    if (homeLocMode) document.getElementById('map-title').textContent = 'Ev Konumu';

    /* ---------- Kayıtlı konumu yükle ---------- */
    var pending = null; // henüz kaydedilmemiş seçim
    (function () {
      var saved = nexusGetItem(storageKey);
      if (!saved) return;
      if (looksLikeCoords(saved)) {
        // Eski kayıt: ters geokodlama yapılamadığından konum adına koordinat metni
        // yazılmış olabilir. Koordinatı GÖSTERMEYELİM: etiketle başla, gerçek yer
        // adı çözülürse kaydı da sessizce düzelt.
        var nice = coordsFallbackName();
        document.getElementById('address-input').value = nice;
        document.getElementById('pin-label').textContent = nice;
        var cOld = null;
        try { cOld = JSON.parse(nexusGetItem(coordsKey) || 'null'); } catch (e) {}
        if (cOld && isFinite(cOld.lat) && isFinite(cOld.lon)) {
          resolvePlaceName(cOld.lat, cOld.lon).then(function (name) {
            if (name === coordsFallbackName()) return; // çözülemedi: etiketi koru
            nexusSetItem(storageKey, name);
            document.getElementById('address-input').value = name;
            document.getElementById('pin-label').textContent = name;
          });
        }
        return;
      }
      document.getElementById('address-input').value = saved;
      document.getElementById('pin-label').textContent = saved;
    })();

    /* ---------- Gerçek adres arama (OpenStreetMap Nominatim) ---------- */
    var addressInput = document.getElementById('address-input');
    addressInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); searchAddress(); }
    });
    function showPermCard(msg) {
      var card = document.getElementById('loc-perm-card');
      if (!card) return;
      document.getElementById('loc-perm-text').textContent = msg || '';
      card.classList.toggle('hidden', !msg);
    }
    function setStatus(msg) {
      if (msg) showPermCard('');
      var el = document.getElementById('search-status');
      el.textContent = msg || '';
      el.classList.toggle('hidden', !msg);
    }
    function searchAddress() {
      var q = addressInput.value.trim();
      if (!q) { addressInput.focus(); return; }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setStatus(nexusT('Arama servisine ulaşılamadı, yazdığın adres kullanılacak.', 'Search service unreachable; your typed address will be used.'));
        var offlineName = looksLikeCoords(q) ? coordsFallbackName() : q;
        addressInput.value = offlineName;
        selectLocation(offlineName);
        return;
      }
      setStatus('Aranıyor…');
      fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=tr&q=' + encodeURIComponent(q))
        .then(function (r) { return r.json(); })
        .then(function (results) {
          if (!results.length) { setStatus('Sonuç bulunamadı, adresi kontrol et.'); return; }
          setStatus('');
          var r = results[0];
          moveMap(parseFloat(r.lat), parseFloat(r.lon));
          selectLocation(shortName(r.display_name), parseFloat(r.lat), parseFloat(r.lon));
        })
        .catch(function () {
          // Çevrimdışı: yazılan adres yine de seçim olarak kullanılabilir.
          // (Kullanıcı koordinat yazmışsa da koordinat gösterilmemeli; etikete çevrilir.)
          setStatus('Arama servisine ulaşılamadı, yazdığın adres kullanılacak.');
          var name = looksLikeCoords(q) ? coordsFallbackName() : q;
          addressInput.value = name;
          selectLocation(name);
        });
    }
    function shortName(displayName) {
      // "Cadde, Mahalle, İlçe, İl, ..." -> ilk 2 parça yeterli
      return displayName.split(',').slice(0, 2).join(',').trim();
    }
    /* Koordinat hiçbir yerde metin olarak GÖSTERİLMEZ ya da konum adı olarak
       KAYDEDİLMEZ. Adres servislerine ulaşılamazsa anlaşılır bir etiket kullanılır;
       koordinatlar yalnızca coordsKey kaydında sayısal olarak yaşamaya devam eder.
       (Etiket fonksiyon içinde sabit olarak tutulur: sayfanın başındaki kayıt
       yükleme bloğu bu yardımcıları daha önce çağırabildiği için var'a bağlı kalmaz.) */
    function coordsFallbackName() { return nexusT('Seçilen Konum', 'Selected location'); }
    function looksLikeCoords(value) {
      return /-?\d{1,3}\.\d{2,}\s*,\s*-?\d{1,3}\.\d{2,}/.test(String(value || ''));
    }
    function nominatimName(lat, lon) {
      return fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=tr&lat=' + lat + '&lon=' + lon)
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.display_name) throw new Error('isim çözülemedi');
          return shortName(r.display_name);
        });
    }
    // Nominatim ulaşılamazsa yedek servis (BigDataCloud) ile aynı işi dener.
    function bigdatacloudName(lat, lon) {
      return fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + lat + '&longitude=' + lon + '&localityLanguage=tr', { headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('geo hatası'); return r.json(); })
        .then(function (d) {
          var local = String((d && (d.locality || d.city)) || '').trim();
          var region = String((d && d.principalSubdivision) || '').trim();
          var text = (local && region && local.toLowerCase() !== region.toLowerCase()) ? (local + ', ' + region) : (local || region);
          if (!text) throw new Error('isim çözülemedi');
          return text;
        });
    }
    function resolvePlaceName(lat, lon, fallback) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return Promise.resolve(fallback || coordsFallbackName());
      }
      return nominatimName(lat, lon)
        .catch(function () { return bigdatacloudName(lat, lon); })
        .catch(function () { return fallback || coordsFallbackName(); });
    }
    function moveMap(lat, lon) {
      programmaticMove = true;
      map.setView([lat, lon], 16);
    }

    /* ---------- Manuel seçim: haritayı sürükle, pin ortada kalır, bırakınca seçilir ---------- */
    var programmaticMove = false;
    var dragTimer = null;
    map.on('movestart', function () {
      if (!programmaticMove) document.getElementById('confirm-bar').classList.remove('show');
    });
    map.on('moveend', function () {
      if (programmaticMove) { programmaticMove = false; return; }
      // Kısa bekleme: art arda sürüklemelerde gereksiz istek atma
      clearTimeout(dragTimer);
      dragTimer = setTimeout(function () {
        var c = map.getCenter();
        setStatus('Konum alınıyor…');
        // İki servis dener; ikisi de başarısızsa asla koordinat değil, etiket döner.
        resolvePlaceName(c.lat, c.lng).then(function (name) {
          setStatus('');
          addressInput.value = name;
          selectLocation(name, c.lat, c.lng);
        });
      }, 500);
    });
    /* Tıklanan noktayı da seç: harita tıklanan yere kayar, pin oraya oturur */
    map.on('click', function (e) {
      map.panTo(e.latlng); // moveend tetiklenir, seçim otomatik yapılır
    });

    /* ---------- Konumumu bul: gerçek geolocation + ters geokodlama ---------- */
    function isNative() {
      return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    }
    var permBtn = document.getElementById('loc-perm-btn');
    if (permBtn) permBtn.addEventListener('click', function () { showPermCard(''); locateMe(false); });
    async function locateMe(silent) {
      setStatus('Konumun bulunuyor...');
      try {
        let lat, lon;
        var geo = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation;
        if (isNative() && geo) {
          // Önce izin durumunu kontrol et, gerekiyorsa kullanıcıdan iste
          var perm = await geo.checkPermissions();
          if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
            perm = await geo.requestPermissions();
          }
          if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
            setStatus('');
            if (!silent) showPermCard('Konum izni verilmedi. Uygulama ayarlarından izin verebilirsin.');
            return;
          }
          const position = await geo.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
          lat = position.coords.latitude;
          lon = position.coords.longitude;
        } else {
          if (!navigator.geolocation) {
            setStatus('Cihazın konum servisini desteklemiyor.');
            return;
          }
          const p = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
          });
          lat = p.coords.latitude;
          lon = p.coords.longitude;
        }

        moveMap(lat, lon);
        resolvePlaceName(lat, lon, nexusT('Mevcut Konum', 'Current location')).then(function (name) {
          setStatus('');
          addressInput.value = name;
          selectLocation(name, lat, lon);
        });
      } catch (e) {
        // Hataya özel mesaj: izin reddi / GPS kapalı / zaman aşımı
        var msg = 'Konum alınamadı, tekrar dene.';
        var raw = (e && (e.message || '')) + '';
        if (e && e.code === 1) msg = 'Konum izni verilmedi. Uygulama ayarlarından izin verebilirsin.';
        else if (e && e.code === 2) msg = 'Konum belirlenemedi. Cihazın konum (GPS) servisi kapalı olabilir.';
        else if (e && e.code === 3) msg = 'Konum araması zaman aşımına uğradı, tekrar dene.';
        else if (raw.toLowerCase().indexOf('location services') !== -1 || raw.toLowerCase().indexOf('disabled') !== -1) msg = 'Cihazın konum (GPS) servisi kapalı. Açıp tekrar dene.';
        if (e && e.code === 1) { setStatus(''); showPermCard(msg); }
        else setStatus(silent ? '' : msg);
      }
    }

    /* ---------- Seçim + Kaydet/İptal onayı ---------- */
    var pendingCoords = null; // seçimin koordinatları (kaydedilince kalıcı olur)
    function selectLocation(name, lat, lon) {
      pending = name;
      if (typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon)) {
        pendingCoords = { lat: lat, lon: lon };
      } else {
        var c = map.getCenter();
        pendingCoords = { lat: c.lat, lon: c.lng };
      }
      document.getElementById('pin-label').textContent = name;
      document.getElementById('confirm-address').textContent = name;
      document.getElementById('confirm-bar').classList.add('show');
    }
    function discardLocation() {
      pending = null;
      pendingCoords = null;
      document.getElementById('confirm-bar').classList.remove('show');
      var saved = nexusGetItem(storageKey);
      document.getElementById('pin-label').textContent = saved || 'Konum seçilmedi';
      addressInput.value = saved || '';
    }
    function saveCoords() {
      if (pendingCoords) {
        try { nexusSetItem(coordsKey, JSON.stringify(pendingCoords)); } catch (e) {}
      }
    }
    function saveLocation() {
      if (pending) { nexusSetItem(storageKey, pending); saveCoords(); }
      location.href = returnPage;
    }
    // Üstteki Kaydet de aynı davranır: bekleyen seçim varsa kalıcı olur
    saveLink.addEventListener('click', function (e) {
      e.preventDefault();
      var value = pending || addressInput.value.trim();
      if (value) { nexusSetItem(storageKey, value); saveCoords(); }
      location.href = returnPage;
    });

    // Otomatik konum bulma (sayfa yüklendiğinde)
    window.addEventListener('load', function() {
      // Kayıtlı konum yoksa mevcut konumu otomatik bul (sessiz mod: geçici hataları gösterme)
      locateMe(true);
    });
    document.getElementById('map-clear-address').addEventListener('click', function () {
      document.getElementById('address-input').value = '';
      document.getElementById('address-input').focus();
    });
    document.querySelector('[data-purpose="locate-me"]').addEventListener('click', function () { locateMe(); });
    document.getElementById('map-discard-location').addEventListener('click', discardLocation);
    document.getElementById('map-save-location').addEventListener('click', saveLocation);
