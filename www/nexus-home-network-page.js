// Durumlar gerçek cihaz okumasından gelir (nexusLan.read). Henüz kontrol edilmemiş cihaz "Kontrol edilmedi"
      // diye gösterilir; sonuç uydurulmaz. Bu ortamda yerel ağa erişim yoksa (ör. düz tarayıcı) bunu açıkça söyler.
      lucide.createIcons();
      var CHECK_TIMEOUT_MS = 8000;
      var results = {};

      function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
      }
      function pairedDevices() {
        try {
          var list = JSON.parse(nexusGetItem("nexusPairedDevices") || "[]");
          return Array.isArray(list) ? list : [];
        } catch (e) {
          return [];
        }
      }
      function lanDevices() {
        var all = pairedDevices();
        var out = [];
        all.forEach(function (d, index) {
          if (d && typeof d.host === "string" && d.host && d.protocol) out.push({ device: d, index: index });
        });
        return out;
      }
      function lanReady() {
        return !!(window.nexusLan && window.nexusLan.usingNativeTransport && window.nexusLan.usingNativeTransport());
      }
      function plainHost(host) {
        return String(host).replace(/^https?:\/\//i, "").replace(/\/+$/, "");
      }

      function renderAccess() {
        var title = document.getElementById("net-title");
        var text = document.getElementById("net-text");
        var icon = document.getElementById("net-icon");
        var ready = lanReady();
        title.textContent = ready
          ? nexusT("Bu cihaz yerel ağa erişebilir", "This device can reach your local network")
          : nexusT("Bu ortamda yerel ağa erişilemiyor", "The local network is not reachable here");
        text.textContent = ready
          ? nexusT("Cihazlarını burada kontrol edebilirsin. Yerel adres yanıt vermezse isteğe bağlı uzak adres denenir.", "You can check your devices here. If the local address does not answer, the optional remote address is tried.")
          : nexusT("Tarayıcı, evindeki cihazlarla doğrudan konuşamaz. Cihaz kontrolü için masaüstü veya mobil uygulamayı kullan.", "A browser cannot talk to your home devices directly. Use the desktop or mobile app to control devices.");
        icon.className = "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 " +
          (ready ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600");
      }

      function badge(state) {
        var map = {
          idle: ["bg-slate-100 text-slate-500", nexusT("Kontrol edilmedi", "Not checked")],
          busy: ["bg-slate-100 text-slate-500", nexusT("Kontrol ediliyor…", "Checking…")],
          ok: ["bg-emerald-50 text-emerald-600", nexusT("Ulaşılıyor", "Reachable")],
          fail: ["bg-red-50 text-red-600", nexusT("Ulaşılamıyor", "Not reachable")]
        };
        var pick = map[state] || map.idle;
        // Durum: renkli nokta + kısa etiket, adın altında (rozet hap kutusu adı kırpıyordu)
        var b = el("span", "net-badge net-dot net-dot--" + state, pick[1]);
        if (state === "fail") {
          b.title = nexusT("Cihazın yerel ağı yanıt vermedi. Aynı Wi-Fi ağında olduğundan ve cihazın açık olduğundan emin ol; ardından yeniden dene.", "The device did not answer on your local network. Check that it is on the same Wi-Fi and powered on, then retry.");
        }
        return b;
      }

      function renderList() {
        var list = document.getElementById("net-list");
        var checkAllBtn = document.getElementById("net-check-all");
        var rows = lanDevices();
        list.innerHTML = "";
        checkAllBtn.classList.toggle("hidden", !(rows.length && lanReady()));
        if (!rows.length) {
          var box = el("div", "nx-empty");
          var ic = el("div", "nx-empty__icon");
          ic.setAttribute("aria-hidden", "true");
          var i = document.createElement("i");
          i.setAttribute("data-lucide", "router");
          ic.appendChild(i);
          box.appendChild(ic);
          box.appendChild(el("p", "nx-empty__title", nexusT("Ağda eklenmiş cihaz yok", "No devices on your network yet")));
          box.appendChild(el("p", "nx-empty__text", nexusT("Önce Cihaz Ekle'den cihazlarını bul. Yerel ağdaki cihazlar burada listelenir.", "First find your devices from Add Device. Devices on your local network are listed here.")));
          var link = el("a", "nx-empty__cta inline-flex items-center gap-1.5", "");
          link.href = "nexus-pair.html";
          link.innerHTML = '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M12 5v14M5 12h14"/></svg>';
          link.appendChild(document.createTextNode(nexusT("Cihaz Ekle", "Add Device")));
          box.appendChild(link);
          list.appendChild(box);
          lucide.createIcons();
          return;
        }
        rows.forEach(function (row) {
          var d = row.device;
          var state = results[row.index] || "idle";
          var card = el("div", "bg-white rounded-2xl menu-container-shadow p-4 flex items-center justify-between gap-3");
          var left = el("div", "min-w-0 flex items-center gap-3");
          // Diğer ekranlarla aynı görsel kimlik: ürün görseli (görsel bulunamazsa hiçbir şey çizilmez)
          if (window.NX && NX.thumbHtml) {
            var thumb = document.createElement("span");
            thumb.className = "shrink-0 flex";
            thumb.innerHTML = NX.thumbHtml(d, "w-11 h-11 object-contain shrink-0");
            if (thumb.firstChild) left.appendChild(thumb);
          }
          var info = el("div", "min-w-0");
          info.appendChild(el("p", "font-bold leading-tight line-clamp-2 break-words", d.name || nexusT("Adsız cihaz", "Unnamed device")));
          var addr = el("p", "text-xs text-slate-400 mt-0.5 truncate", plainHost(d.host));
          addr.setAttribute("data-no-i18n", "");
          info.appendChild(addr);
          info.appendChild(badge(state));
          left.appendChild(info);
          var right = el("div", "flex flex-col items-end gap-2 flex-shrink-0");
          if (lanReady()) {
            var btn = el("button", "net-check-btn");
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/></svg>';
            btn.appendChild(el("span", null, state === "fail" ? nexusT("Yeniden dene", "Retry") : nexusT("Kontrol et", "Check")));
            btn.type = "button";
            btn.disabled = state === "busy";
            btn.addEventListener("click", function () { checkOne(row); });
            right.appendChild(btn);
          }
          card.appendChild(left);
          card.appendChild(right);
          list.appendChild(card);
        });
      }

      function checkOne(row) {
        if (!lanReady() || results[row.index] === "busy") return Promise.resolve();
        results[row.index] = "busy";
        renderList();
        var timer;
        var timeout = new Promise(function (_, reject) {
          timer = setTimeout(function () { reject(new Error("zaman aşımı")); }, CHECK_TIMEOUT_MS);
        });
        return Promise.race([Promise.resolve().then(function () { return window.nexusLan.read(row.device); }), timeout])
          .then(function () { results[row.index] = "ok"; })
          .catch(function () { results[row.index] = "fail"; })
          .then(function () { clearTimeout(timer); renderList(); });
      }

      function checkAll() {
        var rows = lanDevices();
        // Ağı boğmamak için sırayla kontrol edilir.
        rows.reduce(function (chain, row) { return chain.then(function () { return checkOne(row); }); }, Promise.resolve());
      }

      var back = document.getElementById("network-back-link");
      if (back) back.addEventListener("click", function (event) {
        event.preventDefault();
        if (window.history.length > 1) window.history.back();
        else window.location.href = back.getAttribute("href") || "nexus-profile.html";
      });
      var checkAllButton = document.getElementById("net-check-all");
      if (checkAllButton) checkAllButton.addEventListener("click", checkAll);

      renderAccess();
      renderList();
      window.addEventListener("pageshow", function () { renderAccess(); renderList(); });
