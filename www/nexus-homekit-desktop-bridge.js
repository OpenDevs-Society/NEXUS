(function () {
        "use strict";
        // Masaüstü HomeKit köprüsü — yalnız bilgisayar kabuğunda (nexusDesktop.kit) çalışır.
        // Web/telefon sürümünde panel gizli kalır; akış: HAP karakteristiği → main.cjs → buradaki
        // executor → NEXUS'un kendi setField yolu (LAN protokolleri + doğrulamaları aynı).
        if (!window.nexusDesktop || !window.nexusDesktop.kit) return;
        var K = window.nexusDesktop.kit;
        var NXa = window.NX;
        var panel = document.getElementById("nx-kit-panel");
        var pill = document.getElementById("nx-kit-pill");
        var elStatus = document.getElementById("nx-kit-status");
        var pinRow = document.getElementById("nx-kit-pin-row");
        var elPin = document.getElementById("nx-kit-pin");
        var btn = document.getElementById("nx-kit-toggle");
        var elErr = document.getElementById("nx-kit-error");
        if (!panel || !NXa || !btn) return;
        panel.classList.remove("hidden");
        var dw = document.querySelector('[data-purpose="kit-hero-desktop-wrap"]');
        var mh = document.querySelector('[data-purpose="kit-hero-mobile"]');
        var hl = document.querySelector('[data-purpose="ha-open-link"]');
        var hs = document.querySelector('[data-purpose="ha-steps-wrap"]');
        if (dw) dw.classList.remove("hidden");
        if (mh) mh.classList.add("hidden");
        if (hl) hl.classList.add("hidden");
        if (hs) hs.classList.add("hidden");
        var running = false;
        var lastSeen = {}; // id → { switch, brightness } (diferansiyel pushState için)

        // v1 dürüst kapsam: yerel ağda, anahtar yeteneği olan cihazlar.
        function devices4Kit() {
          var out = [];
          var devices = NXa.readDevices();
          for (var i = 0; i < devices.length; i++) {
            var d = devices[i];
            if (!NXa.isLan(d) || !NXa.hasCap(d, "switch")) continue;
            var isLight = NXa.kindOf(d) === "light";
            var st = NXa.stateOf(d) || {};
            out.push({
              id: String(d.id || "dev-" + i),
              name: String(d.name || "Cihaz"),
              category: isLight ? "light" : "outlet",
              brightness: isLight && NXa.hasCap(d, "brightness"),
              state: {
                switch: !!st.switch,
                brightness: typeof st.brightness === "number" ? st.brightness : 100,
              },
            });
          }
          return out;
        }

        function fail(e) {
          if (elErr) {
            elErr.textContent = String((e && e.message) || e);
            elErr.classList.remove("hidden");
          }
          K.status().then(paint, function () {});
        }

        function paint(st) {
          st = st || {};
          running = !!st.running;
          // Köprü bu kurulumda hiç çalışamayacaksa (paketleme/destek farkı) bunu Başlat'a
          // basmadan SÖYLERİZ: kullanıcı "Kapalı" görüp denemek zorunda kalmasın.
          var nedekli = !running && st.lastError ? String(st.lastError) : "";
          if (pill) pill.textContent = running ? "Köprü çalışıyor" : nedekli ? "Köprü kullanılamıyor" : "Kapalı";
          elStatus.textContent = running
            ? "Çalışıyor · port " + st.port + " · " + st.accessoryCount + " cihaz"
            : nedekli || "Kapalı";
          if (running && st.pincode) {
            pinRow.classList.remove("hidden");
            elPin.textContent = st.pincode;
          } else {
            pinRow.classList.add("hidden");
          }
          btn.textContent = running ? "Köprüyü Durdur" : "Köprüyü Başlat";
          btn.disabled = !!st.starting;
        }

        // Apple Ev'den gelen komut: cihazı id ile bul, uygulamanın kendi komut yolundan uygula.
        K.onCommand(function (cmd) {
          var seq = cmd && cmd.seq;
          var done = function (ok, state, err) {
            try {
              K.commandResult({ seq: seq, ok: ok, state: state, error: err });
            } catch (e) {}
          };
          try {
            if (!cmd || !cmd.device) return done(false, null, "geçersiz komut");
            var devices = NXa.readDevices();
            var index = -1;
            for (var i = 0; i < devices.length; i++) {
              if (String(devices[i].id) === String(cmd.device.id)) {
                index = i;
                break;
              }
            }
            var dev = index >= 0 ? devices[index] : null;
            if (!dev || !NXa.hasCap(dev, "switch")) return done(false, null, "cihaz bulunamadı");
            var st = dev;
            var patch = cmd.patch || {};
            if ("switch" in patch) st = NXa.setField(index, "switch", !!patch.switch) || st;
            if ("brightness" in patch && NXa.hasCap(dev, "brightness"))
              st = NXa.setField(index, "brightness", Number(patch.brightness) | 0) || st;
            var s = NXa.stateOf(st) || {};
            var state = { switch: !!s.switch };
            if (typeof s.brightness === "number") state.brightness = s.brightness;
            lastSeen[String(cmd.device.id)] = state;
            done(true, state);
          } catch (e) {
            done(false, null, String((e && e.message) || e));
          }
        });

        // Kullanıcı uygulamadan anahtar çevirirse 3 sn'de bir fark yoluyla Home'a yansıtılır.
        setInterval(function () {
          if (!running) return;
          var devices = NXa.readDevices();
          for (var i = 0; i < devices.length; i++) {
            var d = devices[i];
            var id = String(d.id);
            var st = NXa.stateOf(d) || {};
            var cur = { switch: !!st.switch };
            var bri = typeof st.brightness === "number" ? st.brightness : 100;
            var prev = lastSeen[id];
            if (!prev) {
              lastSeen[id] = cur;
              continue;
            }
            var pBri = typeof prev.brightness === "number" ? prev.brightness : 100;
            if (cur.switch !== prev.switch || bri !== pBri) {
              lastSeen[id] = cur;
              var patch = { switch: cur.switch };
              if (bri !== 100 || prev.brightness != null) patch.brightness = bri;
              try {
                K.pushState(id, patch);
              } catch (e) {}
            }
          }
        }, 3000);

        btn.addEventListener("click", function () {
          if (elErr) {
            elErr.classList.add("hidden");
            elErr.textContent = "";
          }
          if (running) {
            K.stop().then(paint, fail);
            return;
          }
          var list = devices4Kit();
          if (!list.length) {
            fail(new Error("Paylaşılacak cihaz yok: yerel ağda anahtar yeteneği olan cihaz lazım"));
            return;
          }
          btn.disabled = true;
          K.start({ devices: list })
            .then(function (st) {
              paint(st);
              if (!st || !st.running) fail(new Error((st && st.lastError) || "köprü başlamadı"));
            })
            .catch(fail);
        });

        K.status()
          .then(function (st) {
            paint(st);
            if (st && st.running) lastSeen = {};
          })
          .catch(function () {});
      })();