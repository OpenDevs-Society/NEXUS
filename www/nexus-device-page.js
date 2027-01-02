var params = new URLSearchParams(location.search);
      var INDEX = parseInt(params.get("i"), 10);
      var esc = NX.escapeHtml;
      var confirmRemove = false;
      var renaming = false;

      function goBack() {
        // Önceki sayfaya dön (masaüstü uygulamasında referrer boş olduğundan referrer'a bakmıyoruz); geçmiş yoksa ana sayfa.
        if (history.length > 1) history.back();
        else location.href = "nexus-home.html";
      }

      function current() {
        var devices = NX.readDevices();
        return isFinite(INDEX) && devices[INDEX] ? devices[INDEX] : null;
      }

      function q(v) {
        return "'" + String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
      }
      function icon(name, cls) {
        return '<i data-lucide="' + name + '" class="' + (cls || "w-5 h-5") + '"></i>';
      }
      function deviceActionAttrs(action) {
        if (action.action) return 'data-device-action="' + esc(action.action) + '"';
        var valueType = Array.isArray(action.value) || (action.value && typeof action.value === "object")
          ? "json"
          : typeof action.value;
        var value = valueType === "json" ? JSON.stringify(action.value) : String(action.value);
        return 'data-device-action="set" data-device-field="' + esc(action.field) +
          '" data-device-value="' + esc(value) + '" data-device-value-type="' + valueType + '"';
      }

      // ---------- ortak parçalar ----------
      function card(title, inner, sub) {
        return (
          '<section class="nx-card">' +
          (title
            ? '<div class="flex items-baseline justify-between gap-3 mb-1"><h2 class="nx-h">' +
              esc(title) +
              "</h2>" +
              (sub ? '<span class="nx-sub">' + sub + "</span>" : "") +
              "</div>"
            : "") +
          inner +
          "</section>"
        );
      }

      function seg(field, options, current, label) {
        return (
          '<div class="nx-seg mt-2" role="group" aria-label="' +
          esc(label) +
          '">' +
          options
            .map(function (o) {
              return (
                '<button type="button" aria-pressed="' +
                (String(current) === String(o[0])) +
                '" data-device-action="set" data-device-field="' + esc(field) +
                '" data-device-value="' + esc(String(o[0])) + '" data-device-value-type="' + typeof o[0] + '">' +
                esc(o[1]) +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        );
      }

      // Uzun listeler (efekt, sahne) için seçim kutusu; liste cihazın kendi bildirdiği adlardan gelir
      function pick(field, list, current, label) {
        return (
          '<select class="nx-pick" aria-label="' +
          esc(label) +
          '" data-device-action="set-select" data-device-field="' + esc(field) + '"><option value="">Seç…</option>' +
          list
            .map(function (o) {
              return (
                '<option value="' +
                esc(String(o[0])) +
                '"' +
                (String(current) === String(o[0]) ? " selected" : "") +
                ">" +
                esc(String(o[1])) +
                "</option>"
              );
            })
            .join("") +
          "</select>"
        );
      }

      function toggleRow(field, on, title, desc) {
        return (
          '<div class="nx-row"><div class="min-w-0"><p class="t">' +
          esc(title) +
          "</p>" +
          (desc ? '<p class="d">' + esc(desc) + "</p>" : "") +
          "</div>" +
          '<button type="button" role="switch" aria-checked="' +
          on +
          '" aria-label="' +
          esc(title) +
          '" class="nx-switch" data-device-action="set" data-device-field="' + esc(field) +
          '" data-device-value="' + String(!on) + '" data-device-value-type="boolean"><b></b></button></div>'
        );
      }

      function bigRange(field, value, title, iconName, unit) {
        return (
          '<div class="nx-big"><input type="range" min="0" max="100" step="1" value="' +
          value +
          '" data-nx-fill="' +
          value +
          '" aria-label="' +
          esc(title) +
          '" ' +
          'data-device-action="range" data-device-field="' + esc(field) + '">' +
          '<div class="lbl">' +
          icon(iconName) +
          '<span class="val' +
          (value > 86 ? " on-fill" : "") +
          '" data-unit="' +
          unit +
          '">' +
          value +
          unit +
          "</span></div></div>"
        );
      }

      function previewBig(input) {
        input.style.setProperty("--fill", input.value + "%");
        var val = input.parentNode.querySelector(".val");
        if (val) {
          val.textContent = input.value + val.getAttribute("data-unit");
          val.classList.toggle("on-fill", input.value > 86);
        }
      }

      function readings(list) {
        var any = list.some(function (r) {
          return typeof r[1] === "number" && isFinite(r[1]);
        });
        if (!any)
          return (
            '<p class="nx-notice nx-notice--own-icon" role="status">' +
            icon("activity", "w-4 h-4") +
            "Cihazdan ölçüm verisi bekleniyor</p>"
          );
        return (
          '<div class="grid grid-cols-' +
          Math.min(list.length, 3) +
          ' gap-2 mt-3">' +
          list
            .map(function (r) {
              var ok = typeof r[1] === "number" && isFinite(r[1]);
              return (
                '<div class="nx-tile"><p class="nx-label">' +
                esc(r[0]) +
                '</p><p class="v mt-0.5">' +
                (ok
                  ? r[2] === "°"
                    ? NX.fmtTemp(r[1])
                    : r[1].toLocaleString(window.nexusLocale || "tr-TR") + r[2]
                  : "—") +
                "</p></div>"
              );
            })
            .join("") +
          "</div>"
        );
      }

      function links(list) {
        return card(
          "Kısayollar",
          '<div class="nx-links mt-2">' +
            list
              .map(function (l) {
                return (
                  '<a class="nx-link" href="' +
                  l[0] +
                  '">' +
                  icon(l[2], "w-5 h-5") +
                  "<span>" +
                  esc(l[1]) +
                  "</span>" +
                  icon("chevron-right", "w-4 h-4 chev") +
                  "</a>"
                );
              })
              .join("") +
            "</div>",
        );
      }

      function dial(value, min, max, on, caption) {
        var r = 94,
          C = 2 * Math.PI * r,
          arc = C * 0.75;
        var frac = (value - min) / (max - min);
        return (
          '<div class="nx-dial' +
          (on ? "" : " is-off") +
          '"><svg viewBox="0 0 224 224" aria-hidden="true">' +
          '<circle class="track" cx="112" cy="112" r="' +
          r +
          '" fill="none" stroke-width="16" stroke-linecap="round" stroke-dasharray="' +
          arc +
          " " +
          C +
          '" transform="rotate(135 112 112)"/>' +
          '<circle class="value" cx="112" cy="112" r="' +
          r +
          '" fill="none" stroke-width="16" stroke-linecap="round" stroke-dasharray="' +
          Math.max(0.01, arc * frac) +
          " " +
          C +
          '" transform="rotate(135 112 112)"/>' +
          '</svg><div class="center"><p class="nx-sub font-semibold">' +
          esc(caption) +
          '</p><p class="temp mt-1" aria-live="polite">' +
          NX.fmtTemp(value) +
          "</p></div></div>" +
          '<div class="relative z-10 flex items-center justify-center gap-6 -mt-6">' +
          '<button type="button" class="nx-step" aria-label="Sıcaklığı azalt" ' +
          (value <= min ? "disabled " : "") +
          'data-device-action="set" data-device-field="target" data-device-value="' +
          (value - 0.5) +
          '" data-device-value-type="number">' +
          icon("minus") +
          "</button>" +
          '<span class="nx-sub w-20 text-center">' +
          NX.tempNum(min) +
          "–" +
          NX.tempNum(max) +
          NX.tempSymbol() +
          "</span>" +
          '<button type="button" class="nx-step" aria-label="Sıcaklığı artır" ' +
          (value >= max ? "disabled " : "") +
          'data-device-action="set" data-device-field="target" data-device-value="' +
          (value + 0.5) +
          '" data-device-value-type="number">' +
          icon("plus") +
          "</button></div>"
        );
      }

      function hero(device, extraClass, halo) {
        var status = NX.statusOf(device, INDEX);
        return (
          '<section class="nx-card">' +
          '<div class="flex items-center justify-between gap-2">' +
          '<span class="nx-badge ' +
          status.badge +
          '">' +
          esc(status.text) +
          "</span>" +
          (device.room
            ? '<span class="nx-sub truncate flex items-center gap-1">' +
              icon("map-pin", "w-3.5 h-3.5") +
              esc(device.room) +
              "</span>"
            : "") +
          "</div>" +
          '<div class="nx-hero ' +
          (extraClass || "") +
          '"' +
          (halo ? ' data-nx-halo="' + esc(halo) + '"' : "") +
          '><div class="halo"></div>' +
          '<img src="' +
          NX.imageUrl(device) +
          '" alt="' +
          esc(device.name) +
          '" decoding="async"' +
          (device.id == null
            ? ""
            : ' class="nx-hero-photo" role="button" tabindex="0" aria-label="' +
              (NX.photoOf(device) ? "Fotoğrafı değiştir" : "Fotoğraf ekle") +
              '" data-device-action="open-photo-flow"') +
          "></div></section>"
        );
      }

      // Ürün görseline dokunma: bilgi sayfasındaki "Cihaz fotoğrafı" satırını açar (ekle / değiştir / kaldır)
      function openPhotoFlow() {
        openInfo();
        var b = document.querySelector("#info-body #photo-input + button");
        if (b) b.focus();
      }

      // ---------- şablonlar: aynı işlevi gören cihazlar aynı ekranı paylaşır ----------
      var COLORS = [
        ["#FFB45C", "Sıcak beyaz"],
        ["#FFFFFF", "Beyaz"],
        ["#4C7DFF", "Mavi"],
        ["#22C55E", "Yeşil"],
        ["#EF4444", "Kırmızı"],
        ["#A855F7", "Mor"],
      ];
      var TONE_HALO = {
        warm: "rgba(255,180,92,.45)",
        neutral: "rgba(255,236,200,.45)",
        cool: "rgba(186,214,255,.55)",
      };

      var T = {};
      var DEV = null;
      function F(name) {
        return NX.hasFeature(DEV, name);
      }
      function cards() {
        return Array.prototype.join.call(arguments, "");
      }
      function when(cond, html) {
        return cond ? html : "";
      }

      function presetsCard(st) {
        return card(
          "Hazır ayarlar",
          '<div class="nx-modes nx-modes--3">' +
            preset("Okuma", "book-open", { brightness: 100, tone: "cool", color: "#FFFFFF" }) +
            preset("Dinlenme", "sofa", { brightness: 45, tone: "warm", color: "#FFB45C" }) +
            preset("Gece", "moon", { brightness: 10, tone: "warm", color: "#FFB45C" }) +
            "</div>",
        );
      }

      T.light = function (d, st) {
        var on = st.switch === true;
        var halo = F("color") ? hexA(st.color || "#FFB45C", 0.45) : TONE_HALO[st.tone || "neutral"];
        return {
          html: cards(
            hero(d, on ? "is-on" : "is-off", halo),
            when(
              F("brightness"),
              card(
                "Parlaklık",
                bigRange(
                  "brightness",
                  NX.clamp(st.brightness, 0, 100, 60),
                  "Parlaklık",
                  "sun",
                  "%",
                ),
              ),
            ),
            when(
              F("color"),
              card(
                "Renk",
                '<div class="nx-swatches" role="group" aria-label="Renk">' +
                  COLORS.map(function (c) {
                    return (
                      '<button type="button" class="nx-swatch" data-nx-swatch="' +
                      esc(c[0]) +
                      '" aria-pressed="' +
                      ((st.color || "#FFB45C").toUpperCase() === c[0]) +
                      '" aria-label="' +
                      c[1] +
                      '" data-device-action="set" data-device-field="color" data-device-value="' +
                      esc(c[0]) +
                      '" data-device-value-type="string"></button>'
                    );
                  }).join("") +
                  "</div>",
              ),
            ),
            when(
              F("colorTemp"),
              card(
                "Işık tonu",
                seg(
                  "tone",
                  [
                    ["warm", "Sıcak"],
                    ["neutral", "Doğal"],
                    ["cool", "Soğuk"],
                  ],
                  st.tone || "neutral",
                  "Işık tonu",
                ),
              ),
            ),
            when(F("presets"), presetsCard(st)),
            when(
              F("lightScene"),
              card(
                "Sahne",
                pick(
                  "lightScene",
                  (DEV.options && DEV.options.scenes) || [],
                  st.lightScene || "",
                  "Sahne",
                ),
                DEV.protocol === "hue" ? "Sahnedeki tüm ışıklar değişir" : "",
              ),
            ),
            when(
              F("effect"),
              card(
                "Efekt",
                pick(
                  "effect",
                  ((DEV.options && DEV.options.effects) || []).map(function (e) {
                    return [e, e];
                  }),
                  st.effect || "",
                  "Efekt",
                ),
              ),
            ),
            links([
              ["nexus-lighting-master.html", "Aydınlatma Ustası", "lamp"],
              ["nexus-program.html", "Program ekle", "calendar-clock"],
            ]),
          ),
          action: F("power") ? powerAction(on) : null,
        };
      };

      function preset(name, ic, values) {
        return (
          '<button type="button" class="nx-mode" aria-pressed="false" data-device-action="set" data-device-field="preset" data-device-value-type="json" data-device-value="' +
          esc(JSON.stringify(values)) +
          '">' +
          icon(ic) +
          name +
          "</button>"
        );
      }

      function hexA(hex, a) {
        var n = parseInt(String(hex).replace("#", ""), 16);
        if (!isFinite(n)) return "rgba(var(--nx-accent-rgbc,76,125,255)," + a + ")";
        return (
          "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"
        );
      }

      function round(label, ic, field, value, pressed) {
        return (
          '<button type="button" class="nx-round" aria-pressed="' +
          !!pressed +
          '" data-device-action="set" data-device-field="' + esc(field) + '" data-device-value="' +
          esc(String(value)) + '" data-device-value-type="' + typeof value + '"><span class="c">' +
          icon(ic, "w-6 h-6") +
          "</span>" +
          esc(label) +
          "</button>"
        );
      }

      T.cover = function (d, st) {
        var pos = NX.clamp(st.position, 0, 100, 0);
        var w = Math.max(7, (100 - pos) / 2);
        return {
          html: cards(
            hero(d),
            card(
              "Kontrol",
              when(
                F("position"),
                '<div class="nx-window" aria-hidden="true"><div class="rail"></div><div class="panel l" data-nx-panel-width="' +
                  w +
                  '"></div><div class="panel r" data-nx-panel-width="' +
                  w +
                  '"></div></div>',
              ) +
                '<div class="nx-round-row mt-4">' +
                round("Aç", "chevrons-up", "coverAction", "open", pos === 100) +
                when(F("coverStop"), round("Durdur", "pause", "coverAction", "stop", false)) +
                round("Kapat", "chevrons-down", "coverAction", "close", pos === 0) +
                "</div>" +
                when(
                  F("position"),
                  '<p class="nx-label mt-4">Açıklık</p>' +
                    bigRange("position", pos, "Açıklık", "blinds", "%"),
                ) +
                when(
                  F("tilt"),
                  '<p class="nx-label mt-4">Panjur eğimi</p>' +
                    bigRange("tilt", NX.clamp(st.tilt, 0, 100, 0), "Panjur eğimi", "blinds", "%"),
                ),
            ),
            links([
              ["nexus-program.html", "Program ekle", "calendar-clock"],
              ["nexus-good-morning.html", "Günaydın senaryosu", "sunrise"],
            ]),
          ),
        };
      };

      // İklim paneli: klima, kombi, ısıtıcı, termostat, vantilatör ve sıcaklık sensörleri aynı ekranı kullanır.
      // Hangi bölümün görüneceğini cihazın özellikleri belirler.
      T.climate = function (d, st) {
        var on = F("power") ? st.switch === true : true;
        var thermo = NX.kindOf(d) === "thermostat";
        var min = thermo ? 5 : 16,
          max = 30;
        var t = NX.clamp(st.target, min, max, thermo ? 21 : 22);
        var r = [];
        if (F("readTemp"))
          r.push([F("target") ? "Oda sıcaklığı" : "Sıcaklık", st.temperature, "°"]);
        if (F("readHumidity")) r.push(["Nem", st.humidity, "%"]);
        var toggles =
          when(
            F("swing"),
            toggleRow("swing", st.swing === true, "Salınım", "Yön kanatları / gövde hareket eder"),
          ) +
          when(
            F("sleep"),
            toggleRow(
              "sleep",
              st.sleep === true,
              "Uyku modu",
              "Gece boyunca sıcaklığı yavaşça ayarlar",
            ),
          );
        return {
          top: hero(d, F("power") ? (on ? "is-on" : "is-off") : ""),
          html: cards(
            when(F("target"), card("", dial(t, min, max, on, on ? "Hedef sıcaklık" : "Kapalı"))),
            when(r.length, card("Ölçümler", readings(r))),
            when(
              F("acModes"),
              card(
                "Mod",
                '<div class="nx-modes">' +
                  NX.AC_MODES.filter(function (m) {
                    return !(DEV.options && DEV.options.hvacMap) || DEV.options.hvacMap[m[0]];
                  })
                    .map(function (m) {
                      return (
                        '<button type="button" class="nx-mode" aria-pressed="' +
                        ((st.mode || "auto") === m[0]) +
                        '" data-device-action="set" data-device-field="mode" data-device-value="' +
                        esc(m[0]) +
                        '" data-device-value-type="string">' +
                        icon(m[2]) +
                        m[1] +
                        "</button>"
                      );
                    })
                    .join("") +
                  "</div>",
              ),
            ),
            when(
              F("profile"),
              card(
                "Profil",
                seg(
                  "profile",
                  [
                    ["comfort", "Konfor"],
                    ["eco", "Eko"],
                    ["away", "Evde yok"],
                  ],
                  st.profile || "comfort",
                  "Profil",
                ),
              ),
            ),
            when(
              F("fanSpeed"),
              card(
                "Fan hızı",
                seg(
                  "fan",
                  NX.FAN_SPEEDS.filter(function (o) {
                    return !(DEV.options && DEV.options.fanMap) || DEV.options.fanMap[o[0]];
                  }),
                  st.fan || "auto",
                  "Fan hızı",
                ),
              ),
            ),
            when(toggles, card("", toggles)),
            links([
              ["nexus-room-comfort.html", "Oda Konforu", "thermometer"],
              ["nexus-program.html", "Program ekle", "calendar-clock"],
            ]),
          ),
          action: F("power") ? powerAction(st.switch === true) : null,
        };
      };

      // Kadranlı/kilitli ekranlarda ürün görseli küçük başlık kartında durur
      function miniHeader(d) {
        var status = NX.statusOf(d, INDEX);
        return (
          '<section class="nx-card flex items-center gap-3">' +
          '<img class="device-thumb w-14 h-14 object-contain shrink-0" src="' +
          NX.imageUrl(d) +
          '" alt="">' +
          '<div class="min-w-0 flex-1"><span class="nx-badge ' +
          status.badge +
          '">' +
          esc(status.text) +
          "</span>" +
          '<p class="nx-sub mt-1 truncate">' +
          esc(d.room || "Oda seçilmedi") +
          "</p></div></section>"
        );
      }

      T.lock = function (d, st) {
        var locked = st.locked !== false;
        var settings =
          when(
            F("autoLock"),
            toggleRow(
              "autoLock",
              st.autoLock === true,
              "Otomatik kilit",
              "Kapı kapandıktan sonra kilitlenir",
            ),
          ) +
          when(
            F("lockNotify"),
            toggleRow(
              "notify",
              st.notify !== false,
              "Kilit bildirimleri",
              "Kilit açılınca bildirim gönderir",
            ),
          );
        return {
          top: hero(d),
          html: cards(
            card(
              "",
              '<button type="button" class="nx-lock' +
                (locked ? "" : " open") +
                '" data-device-action="set" data-device-field="locked" data-device-value="' +
                String(!locked) +
                '" data-device-value-type="boolean" aria-label="' +
                (locked ? "Kilidi aç" : "Kilitle") +
                '">' +
                icon(locked ? "lock" : "lock-open", "w-12 h-12") +
                (locked ? "Kilitli" : "Kilit açık") +
                "</button>" +
                '<p class="nx-sub text-center mt-5">' +
                (locked ? "Açmak için dokun" : "Kilitlemek için dokun") +
                "</p>",
            ),
            when(settings, card("Ayarlar", settings)),
            when(F("battery"), card("Durum", readings([["Pil", st.battery, "%"]]))),
            links([
              ["nexus-night-security.html", "Gece Güvenliği", "shield"],
              ["nexus-guest-mode.html", "Misafir modu", "users"],
            ]),
          ),
        };
      };

      T.camera = function (d, st) {
        var privacy = F("privacy") && st.privacy === true;
        var settings =
          when(
            F("privacy"),
            toggleRow("privacy", privacy, "Gizlilik modu", "Kamerayı geçici olarak kapatır"),
          ) +
          when(
            F("motionNotify"),
            toggleRow(
              "notify",
              st.notify !== false,
              "Hareket bildirimi",
              "Hareket algılanınca haber verir",
            ),
          ) +
          when(
            F("nightVision"),
            '<div class="pt-3 border-t border-slate-200/60 dark:border-slate-700/60"><p class="nx-row-t">Gece görüşü</p></div>' +
              seg(
                "night",
                [
                  ["auto", "Otomatik"],
                  ["on", "Açık"],
                  ["off", "Kapalı"],
                ],
                st.night || "auto",
                "Gece görüşü",
              ),
          );
        return {
          top: hero(d),
          html: cards(
            '<section class="nx-preview nx-preview--r28">' +
              (privacy
                ? icon("eye-off", "w-8 h-8") +
                  '<p class="text-sm font-semibold">Gizlilik modu açık</p><p class="text-xs text-slate-400">Kamera kayıt yapmıyor ve görüntü paylaşmıyor.</p>'
                : icon("video-off", "w-8 h-8") +
                  '<p class="text-sm font-semibold">Canlı görüntü burada açılır</p><p class="text-xs text-slate-400">Kameranın akışı NEXUS\'a bağlandığında görüntü gösterilir.</p>') +
              "</section>",
            when(settings, card("Ayarlar", settings)),
            links([
              ["nexus-multi-video.html", "Tüm kameralar", "layout-grid"],
              ["nexus-night-security.html", "Gece Güvenliği", "shield"],
            ]),
          ),
        };
      };

      T.vacuum = function (d, st) {
        var mode = st.mode || "docked";
        var cleaning = mode === "cleaning";
        // Home Assistant süpürgesi yalnızca bildirdiği komutları alır (options.vacuumModes); diğerlerinde hepsi.
        var modes = (DEV.options && DEV.options.vacuumModes) || ["cleaning", "paused", "docked"];
        var next = cleaning ? "paused" : "cleaning";
        var buttons = [["Başlat", "play", "cleaning"], ["Duraklat", "pause", "paused"], ["Üsse dön", "house", "docked"]]
          .map(function (b) { return modes.indexOf(b[2]) === -1 ? "" : round(b[0], b[1], "mode", b[2], mode === b[2]); })
          .join("");
        return {
          html: cards(
            hero(d, cleaning ? "is-on" : ""),
            when(buttons, card("Kontrol", '<div class="nx-round-row">' + buttons + "</div>")),
            when(
              F("suction"),
              card(
                "Emiş gücü",
                seg(
                  "suction",
                  DEV.options && DEV.options.suction
                    ? DEV.options.suction.map(function (s) {
                        return [s, s];
                      })
                    : [
                        ["quiet", "Sessiz"],
                        ["standard", "Standart"],
                        ["strong", "Güçlü"],
                        ["max", "Maks"],
                      ],
                  st.suction || "",
                  "Emiş gücü",
                ),
              ),
            ),
            when(
              F("cleanMode"),
              card(
                "Temizlik modu",
                seg(
                  "cleanMode",
                  [
                    ["vacuum", "Süpür"],
                    ["mop", "Paspas"],
                    ["both", "İkisi"],
                  ],
                  st.cleanMode || "vacuum",
                  "Temizlik modu",
                ),
              ),
            ),
            links([
              ["nexus-cleaning-start.html", "Temizlik Rutini", "sparkles"],
              ["nexus-program.html", "Program ekle", "calendar-clock"],
            ]),
          ),
          action: modes.indexOf(next) !== -1
            ? {
                label: cleaning ? "Duraklat" : "Temizliği başlat",
                icon: cleaning ? "pause" : "play",
                alt: cleaning,
                field: "mode",
                value: next,
              }
            : null,
        };
      };

      T.media = function (d, st) {
        var on = st.switch === true;
        return {
          html: cards(
            hero(d, on ? "is-on" : "is-off"),
            when(
              F("transport"),
              card(
                "Oynatma",
                '<div class="nx-round-row">' +
                  [
                    ["previous", "Önceki", "skip-back"],
                    ["play", "Oynat", "play"],
                    ["pause", "Duraklat", "pause"],
                    ["next", "Sonraki", "skip-forward"],
                  ]
                    .filter(function (t) {
                      return (
                        !(DEV.options && DEV.options.transport) ||
                        DEV.options.transport.indexOf(t[0]) !== -1
                      );
                    })
                    .map(function (t) {
                      return round(t[1], t[2], "transport", t[0], false);
                    })
                    .join("") +
                  "</div>",
              ),
            ),
            when(
              F("volume"),
              card(
                "Ses",
                bigRange(
                  "volume",
                  NX.clamp(st.volume, 0, 100, 30),
                  "Ses",
                  st.muted ? "volume-x" : "volume-2",
                  "%",
                ) +
                  when(
                    F("mute"),
                    '<div class="mt-2">' +
                      toggleRow("muted", st.muted === true, "Sessiz", "") +
                      "</div>",
                  ),
              ),
            ),
            when(
              F("source"),
              card(
                "Kaynak",
                seg(
                  "source",
                  DEV.options && DEV.options.source
                    ? DEV.options.source.map(function (s) {
                        return [s, s];
                      })
                    : [
                        ["tv", "TV"],
                        ["hdmi1", "HDMI 1"],
                        ["hdmi2", "HDMI 2"],
                        ["app", "Uygulama"],
                      ],
                  st.source || "",
                  "Kaynak",
                ),
              ),
            ),
            links([
              ["nexus-movie-mode.html", "Film modu", "clapperboard"],
              ["nexus-program.html", "Program ekle", "calendar-clock"],
            ]),
          ),
          action: F("power") ? powerAction(on) : null,
        };
      };

      // Hava paneli: hava temizleyici, nemlendirici ve hava kalitesi sensörleri
      T.air = function (d, st) {
        var on = st.switch === true;
        var r = [];
        if (F("readPm25")) r.push(["PM2.5", st.pm25, " µg/m³"]);
        if (F("readHumidity")) r.push(["Nem", st.humidity, "%"]);
        var settings =
          when(F("display"), toggleRow("display", st.display !== false, "Ekran ışığı", "")) +
          when(
            F("childLock"),
            toggleRow(
              "childLock",
              st.childLock === true,
              "Çocuk kilidi",
              "Cihaz üzerindeki tuşları kilitler",
            ),
          );
        return {
          html: cards(
            hero(d, F("power") ? (on ? "is-on" : "is-off") : ""),
            when(r.length, card("Hava", readings(r))),
            when(
              F("targetHumidity"),
              card(
                "Hedef nem",
                bigRange(
                  "targetHumidity",
                  NX.clamp(st.targetHumidity, 0, 100, 50),
                  "Hedef nem",
                  "droplets",
                  "%",
                ),
              ),
            ),
            when(
              F("fanSpeed"),
              card("Fan hızı", seg("fan", NX.FAN_SPEEDS, st.fan || "auto", "Fan hızı")),
            ),
            when(settings, card("Ayarlar", settings)),
            links([
              ["nexus-air-quality.html", "Hava Kalitesi", "wind"],
              ["nexus-program.html", "Program ekle", "calendar-clock"],
            ]),
          ),
          action: F("power") ? powerAction(on) : null,
        };
      };

      function powerOnSeg(st, what) {
        return (
          '<p class="nx-row-t">Elektrik gelince</p><p class="nx-row-d">Kesintiden sonra ' +
          what +
          " durumu</p>" +
          seg(
            "powerOn",
            [
              ["off", "Kapalı"],
              ["on", "Açık"],
              ["last", "Son durum"],
            ],
            st.powerOn || "",
            "Elektrik gelince",
          )
        );
      }

      // Prizler, anahtarlar, ev aletleri ve diğer aç/kapat cihazları aynı paneli paylaşır
      T.onoff = function (d, st) {
        var on = st.switch === true;
        var settings =
          when(F("powerOn"), powerOnSeg(st, NX.kindOf(d) === "switch" ? "anahtarın" : "cihazın")) +
          when(
            F("childLock"),
            '<div class="mt-2">' +
              toggleRow(
                "childLock",
                st.childLock === true,
                "Çocuk kilidi",
                "Cihaz üzerindeki tuşu kilitler",
              ) +
              "</div>",
          ) +
          when(
            F("indicator"),
            '<div class="mt-2">' +
              toggleRow("indicator", st.indicator !== false, "Gösterge ışığı", "") +
              "</div>",
          );
        return {
          html: cards(
            hero(d, F("power") ? (on ? "is-on" : "is-off") : ""),
            when(
              F("metering"),
              card(
                "Tüketim",
                readings([
                  ["Anlık güç", st.power, " W"],
                  ["Bugün", st.energyToday, " kWh"],
                ]),
              ),
            ),
            when(
              F("fanSpeed"),
              card(
                "Fan hızı",
                seg(
                  "fan",
                  NX.FAN_SPEEDS.filter(function (o) {
                    return !(DEV.options && DEV.options.fanMap) || DEV.options.fanMap[o[0]];
                  }),
                  st.fan || "",
                  "Fan hızı",
                ),
              ),
            ),
            when(
              F("swing"),
              card("", toggleRow("swing", st.swing === true, "Salınım", "Gövde sağa sola hareket eder")),
            ),
            when(settings, card("Ayarlar", settings)),
            when(F("battery"), card("Durum", readings([["Pil", st.battery, "%"]]))),
            links(
              F("metering")
                ? [
                    ["nexus-energy.html", "Enerji", "zap"],
                    ["nexus-program.html", "Program ekle", "calendar-clock"],
                  ]
                : [
                    ["nexus-program.html", "Program ekle", "calendar-clock"],
                    ["nexus-device-updates.html", "Cihaz güncellemeleri", "refresh-cw"],
                  ],
            ),
          ),
          action: F("power") ? powerAction(on) : null,
        };
      };

      T.garden = function (d, st) {
        var on = st.switch === true;
        var r = [];
        if (F("readSoil")) r.push(["Toprak nemi", st.soilMoisture, "%"]);
        return {
          html: cards(
            hero(d, F("power") ? (on ? "is-on" : "is-off") : ""),
            when(
              F("duration"),
              card(
                "Sulama süresi",
                seg(
                  "duration",
                  [
                    [5, "5 dk"],
                    [10, "10 dk"],
                    [20, "20 dk"],
                    [30, "30 dk"],
                  ],
                  st.duration || 10,
                  "Sulama süresi",
                ),
              ),
            ),
            when(r.length, card("Toprak", readings(r))),
            links([
              ["nexus-program.html", "Sulama programı", "calendar-clock"],
              ["nexus-away-home.html", "Evde yokken", "plane"],
            ]),
          ),
          action: F("power")
            ? F("duration")
              ? {
                  label: on ? "Sulamayı durdur" : "Sulamayı başlat",
                  icon: on ? "square" : "droplets",
                  alt: on,
                  field: "switch",
                  value: !on,
                }
              : powerAction(on)
            : null,
        };
      };

      T.pet = function (d, st) {
        var on = st.switch === true;
        return {
          html: cards(
            hero(d, F("feed") ? "" : on ? "is-on" : "is-off"),
            when(
              F("feed"),
              card(
                "Besleme",
                '<p class="nx-label mt-1">Porsiyon</p>' +
                  seg(
                    "portion",
                    [
                      [1, "1 ölçek"],
                      [2, "2 ölçek"],
                      [3, "3 ölçek"],
                    ],
                    st.portion || 1,
                    "Porsiyon",
                  ) +
                  '<p class="nx-notice nx-notice--own-icon" role="status">' +
                  icon("clock", "w-4 h-4") +
                  (st.lastFed ? "Son besleme: " + esc(st.lastFed) : "Henüz beslenmedi") +
                  "</p>",
              ),
            ),
            when(F("feed") && F("power"), card("", toggleRow("switch", on, "Cihaz açık", ""))),
            links([
              [
                "nexus-program.html",
                F("feed") ? "Besleme programı" : "Program ekle",
                "calendar-clock",
              ],
              ["nexus-away-home.html", "Evde yokken", "plane"],
            ]),
          ),
          action: F("feed")
            ? { label: "Şimdi besle", icon: "bone", action: "feed" }
            : F("power")
              ? powerAction(on)
              : null,
        };
      };

      // Sensörler (hareket, kapı/pencere, alarm, iklim, hava, ortam) ortak sensör panelini kullanır
      var SENSOR_LINKS = {
        motion: [
          ["nexus-night-security.html", "Gece Güvenliği", "shield"],
          ["nexus-instant-notifications.html", "Bildirimler", "bell"],
        ],
        contact: [
          ["nexus-night-security.html", "Gece Güvenliği", "shield"],
          ["nexus-leave-home.html", "Evden çıkış", "door-open"],
        ],
        alarm: [
          ["nexus-ai-protect.html", "AI Koruma", "shield-check"],
          ["nexus-instant-notifications.html", "Bildirimler", "bell"],
        ],
        climatesensor: [
          ["nexus-room-comfort.html", "Oda Konforu", "thermometer"],
          ["nexus-home-health.html", "Ev sağlığı", "heart-pulse"],
        ],
        airsensor: [
          ["nexus-air-quality.html", "Hava Kalitesi", "wind"],
          ["nexus-home-health.html", "Ev sağlığı", "heart-pulse"],
        ],
        envsensor: [
          ["nexus-home-health.html", "Ev sağlığı", "heart-pulse"],
          ["nexus-program.html", "Otomasyon ekle", "calendar-clock"],
        ],
      };
      var NOTIFY_TITLE = {
        motion: "Hareket algılanınca bildir",
        contact: "Açılınca bildir",
        alarm: "Alarm bildirimi",
      };

      T.sensor = function (d, st) {
        var kind = NX.kindOf(d);
        var r = [];
        if (F("readTemp")) r.push(["Sıcaklık", st.temperature, "°"]);
        if (F("readHumidity")) r.push(["Nem", st.humidity, "%"]);
        if (F("readPm25")) r.push(["PM2.5", st.pm25, " µg/m³"]);
        if (F("readValue"))
          r.push([
            (d.options && d.options.label) || "Ölçüm",
            st.value,
            st.unit ? (/^[%°]/.test(st.unit) ? "" : " ") + st.unit : "",
          ]);
        // Pil satırı yalnızca cihaz pil bilgisi gönderdiyse gösterilir (boş "Pil —" satırı olmaz)
        var hasBattery = F("battery") && typeof st.battery === "number";
        if (hasBattery) r.push(["Pil", st.battery, "%"]);
        return {
          html: cards(
            hero(d, F("notify") && st.notify !== false ? "is-on" : ""),
            when(
              r.length,
              card(r.length === 1 && hasBattery ? "Durum" : "Ölçümler", readings(r)),
            ),
            when(
              F("notify"),
              card(
                "Bildirim",
                toggleRow("notify", st.notify !== false, NOTIFY_TITLE[kind] || "Bildirim", ""),
              ),
            ),
            links(SENSOR_LINKS[kind] || SENSOR_LINKS.envsensor),
          ),
        };
      };

      function powerAction(on) {
        // Wake-on-LAN tek yönlüdür: "Kapat" yoktur, her basış yeni bir uyandırma paketi gönderir.
        if (DEV && DEV.protocol === "wol")
          return { label: "Uyandır", icon: "power", alt: false, field: "switch", value: true };
        return {
          label: on ? "Kapat" : "Aç",
          icon: "power",
          alt: on,
          field: "switch",
          value: !on,
        };
      }

      // ---------- bilgi ve yönetim ----------
      function infoRows(d) {
        var lan = d.host && d.protocol && d.protocol !== "unknown";
        var conn = lan
          ? "Yerel ağ · " + (d.brand || d.protocol) + (d.host ? " (" + d.host + ")" : "")
          : "Katalogdan eklendi";
        var nameRow = renaming
          ? '<div class="nx-row"><input id="rename-input" data-enter="saveName" enterkeyhint="done" class="nx-input" value="' +
            esc(d.name) +
            '" maxlength="60" aria-label="Cihaz adı">' +
            '<button type="button" class="nx-btn primary shrink-0" data-device-action="save-name">Kaydet</button></div>'
          : '<button type="button" class="nx-row" data-device-action="start-rename"><div class="min-w-0"><p class="d">Ad</p><p class="t truncate">' +
            esc(d.name) +
            "</p></div>" +
            icon("pencil", "w-4 h-4 text-slate-400") +
            "</button>";
        var remove = confirmRemove
          ? '<div class="nx-row"><p class="t">Cihaz kaldırılsın mı?</p><div class="flex gap-2"><button type="button" class="nx-btn" data-device-action="cancel-remove">Vazgeç</button>' +
            '<button type="button" class="nx-btn primary nx-btn--danger" data-device-action="remove-device">Kaldır</button></div></div>'
          : '<button type="button" class="nx-row" data-device-action="ask-remove"><p class="t nx-danger">Cihazı kaldır</p>' +
            icon("trash-2", "w-4 h-4 nx-danger") +
            "</button>";
        // Fabrika sıfırlama adımları: marka bazlı gerçek yönergeler (uydurma yok;
        // cihazın kendi uygulamasındaki adımın kısa hatırlatıcısı).
        var RESET_HINTS = {
          shelly: "Shelly: cihaz üzerindeki düğmeyi ~10 sn basılı tut (LED hızlı yanıp söner).",
          tasmota: "Tasmota: ayarlar → Reset → Reset device. Veya düğmeyi 40 sn basılı tut.",
          wled: "WLED: ayarlar → Security & Updates → Factory reset.",
          esphome:
            "ESPHome: cihaz donanımına göre düğmeyle veya config'ten 'factory_reset' eylemi.",
          hue: "Hue: ampulü kapat-aç sırasıyla (4 kez) fabrika moduna alır; köprü sıfırlamaları Hue uygulamasından.",
          kasa: "Kasa: cihazı 5 sn prize tak-çıkar; tekrar eşleştirme gerekir.",
          yeelight: "Yeelight: duvar düğmesini 5 kez aç-kapa (reset modu).",
          wiz: "WiZ: duvar düğmesini hızlıca 5 kez aç-kapa.",
          lifx: "LIFX: düğmeyi basılı tutun (LED beyaz döner) sonra bırakın.",
          govee: "Govee LAN: cihazın kendi düğmesiyle veya Govee uygulamasından.",
          sonoff: "Sonoff DIY: düğmeyi 5+ sn basılı tut.",
          tapo: "Tapo: uygulamasından ayarlar → cihazı kaldır/sıfırla; kamera ise SETUP düğmesi 5 sn.",
        };
        function resetHint(d) {
          var brand = String((d && d.brand) || (d && d.protocol) || "").toLowerCase();
          for (var key in RESET_HINTS) if (brand.indexOf(key) !== -1) return RESET_HINTS[key];
          return "Cihazı sıfırlamak için üreticinin uygulamasındaki Fabrika Sıfırlama adımını kullan.";
        }

        var hasPhoto = !!NX.photoOf(d);
        var photoRow =
          d.id == null
            ? ""
            : '<div class="nx-row"><div class="min-w-0"><p class="d">Cihaz fotoğrafı</p>' +
              '<p class="t">Yalnızca bu cihazda saklanır; hiçbir yere yüklenmez.</p>' +
              (photoMsg
                ? '<p class="nx-danger text-sm mt-1" role="alert">' + esc(photoMsg) + "</p>"
                : "") +
              "</div>" +
              '<div class="flex gap-2 shrink-0">' +
              '<input id="photo-input" type="file" accept="image/*" aria-label="Fotoğraf ekle" class="hidden" data-device-action="photo-picked">' +
              '<button type="button" class="nx-btn" data-device-action="pick-photo">' +
              (hasPhoto ? "Fotoğrafı değiştir" : "Fotoğraf ekle") +
              "</button>" +
              (hasPhoto
                ? '<button type="button" class="nx-btn" data-device-action="remove-photo">Fotoğrafı kaldır</button>'
                : "") +
              "</div></div>";
        return (
          nameRow +
          photoRow +
          '<div class="nx-row"><div><p class="d">Oda</p><p class="t">' +
          esc(d.room || "Seçilmedi") +
          "</p></div></div>" +
          '<div class="nx-row"><div><p class="d">Bağlantı</p><p class="t">' +
          esc(conn) +
          "</p></div></div>" +
          '<div class="nx-row"><div class="min-w-0"><p class="d">Fabrika sıfırlama</p><p class="t">' +
          esc(resetHint(d)) +
          "</p></div></div>" +
          remove
        );
      }

      function infoOpen() {
        return !document.getElementById("info-sheet").classList.contains("hidden");
      }
      function fillInfo() {
        var d = current();
        if (!d) return;
        document.getElementById("info-body").innerHTML = infoRows(d);
        if (typeof lucide !== "undefined") lucide.createIcons();
      }
      function openInfo() {
        if (!current()) return;
        fillInfo();
        document.getElementById("info-sheet").classList.remove("hidden");
        var c = document.querySelector("#info-sheet .nx-full-back");
        if (c) c.focus();
      }
      function closeInfo() {
        renaming = false;
        confirmRemove = false;
        photoMsg = "";
        document.getElementById("info-sheet").classList.add("hidden");
        var b = document.getElementById("info-btn");
        if (b) b.focus();
      }
      // Esc ve Android geri tuşu theme.js'te ".modal:not(.hidden)" içindeki ilk "close" düğmesini tıklar
      // (arka plan → closeInfo); burada ayrıca dinlemek geri gitmeyi tetikleyip sayfadan çıkarırdı.

      function startRename() {
        renaming = true;
        render();
        var i = document.getElementById("rename-input");
        if (i) {
          i.focus();
          i.select();
        }
      }
      function saveName() {
        var i = document.getElementById("rename-input");
        if (i) NX.renameDevice(INDEX, i.value);
        renaming = false;
        render();
      }
      var photoMsg = "";
      function onPhotoPicked(input) {
        var file = input.files && input.files[0];
        var d = current();
        if (!file || !d) return;
        NX.photoFromFile(file).then(
          function (dataUrl) {
            photoMsg = NX.setPhoto(d, dataUrl)
              ? ""
              : "Fotoğraf kaydedilemedi; cihaz depolaması dolu olabilir.";
            render();
          },
          function (err) {
            photoMsg =
              err && err.message === "type"
                ? "Seçilen dosya bir resim değil."
                : err && err.message === "size"
                  ? "Fotoğraf çok büyük kaldı; daha küçük bir resim dene."
                  : "Fotoğraf okunamadı; başka bir dosya dene.";
            fillInfo();
          },
        );
      }
      function removePhoto() {
        var d = current();
        photoMsg = d && NX.setPhoto(d, null) ? "" : "Fotoğraf kaldırılamadı.";
        render();
      }
      function askRemove() {
        confirmRemove = true;
        render();
      }
      function cancelRemove() {
        confirmRemove = false;
        render();
      }
      function doRemove() {
        NX.removeDevice(INDEX);
        location.replace("nexus-home.html");
      }

      function set(field, value) {
        NX.setField(INDEX, field, value);
        render();
      }
      function feed() {
        set(
          "lastFed",
          new Date().toLocaleTimeString(window.nexusLocale || "tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
      }

      function applyDynamicStyles(root) {
        root.querySelectorAll("[data-nx-fill]").forEach(function (input) {
          input.style.setProperty("--fill", input.getAttribute("data-nx-fill") + "%");
        });
        root.querySelectorAll("[data-nx-halo]").forEach(function (hero) {
          hero.style.setProperty("--halo", hero.getAttribute("data-nx-halo"));
        });
        root.querySelectorAll("[data-nx-swatch]").forEach(function (swatch) {
          swatch.style.background = swatch.getAttribute("data-nx-swatch");
        });
        root.querySelectorAll("[data-nx-panel-width]").forEach(function (panel) {
          panel.style.width = panel.getAttribute("data-nx-panel-width") + "%";
        });
      }

      function render() {
        var main = document.getElementById("device-main");
        var bar = document.getElementById("device-actionbar");
        var d = current();
        var info = document.getElementById("info-btn");
        if (info) {
          info.disabled = !d;
          info.classList.toggle("invisible", !d);
        }
        if (!d) {
          if (infoOpen()) closeInfo();
          document.getElementById("device-title").textContent = "Cihaz";
          main.innerHTML =
            '<div class="nx-dev-notfound space-y-5">' +
              '<div class="nx-empty nx-empty--hero">' +
                '<div class="nx-empty__icon" aria-hidden="true"><svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01"/></svg></div>' +
                '<p class="nx-empty__title">Cihaz bulunamadı</p>' +
                '<p class="nx-empty__text">Kaldırılmış ya da başka bir hesapta olabilir. Ana sayfaya dönebilir veya yeni cihaz ekleyebilirsin.</p>' +
                '<div class="nx-empty__actions">' +
                  '<a href="nexus-home.html" class="nx-empty__cta inline-flex items-center gap-1.5"><svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>Ana sayfaya dön</a>' +
                '</div>' +
              '</div>' +
              '<div class="nx-dev-notfound-grid">' +
                '<a href="nexus-pair.html" class="nx-dev-nf-card">' +
                  '<span class="nx-dev-nf-ico nx-dev-nf-ico--blue"><i class="w-5 h-5" data-lucide="circle-plus"></i></span>' +
                  '<div><strong>Cihaz Ekle</strong><span>Home Assistant, yerel ağ veya katalogdan yeni cihaz bağla.</span></div>' +
                '</a>' +
                '<a href="nexus-home-network.html" class="nx-dev-nf-card">' +
                  '<span class="nx-dev-nf-ico nx-dev-nf-ico--green"><i class="w-5 h-5" data-lucide="wifi"></i></span>' +
                  '<div><strong>Ev Ağı</strong><span>Yerel ağındaki bağlı cihazların erişim durumunu kontrol et.</span></div>' +
                '</a>' +
                '<a href="nexus-logs.html" class="nx-dev-nf-card">' +
                  '<span class="nx-dev-nf-ico nx-dev-nf-ico--amber"><i class="w-5 h-5" data-lucide="scroll-text"></i></span>' +
                  '<div><strong>Günlükler</strong><span>Son cihaz işlemlerini ve bağlantı kayıtlarını incele.</span></div>' +
                '</a>' +
              '</div>' +
            '</div>';
          bar.classList.add("hidden");
          if (typeof lucide !== "undefined") lucide.createIcons();
          return;
        }
        document.getElementById("device-title").textContent = d.name;
        document.title = "NEXUS - " + d.name;
        var kind = NX.screenOf(d);
        DEV = d;
        var view = (T[kind] || T.onoff)(d, NX.stateOf(d));
        main.setAttribute("data-features", NX.featuresOf(d).join(" "));
        main.setAttribute("data-kind", kind);
        var unlinked = !NX.isLan(d)
          ? '<p class="nx-notice nx-notice--own-icon" role="status">' +
            icon("info", "w-4 h-4") +
            "Bu cihaz yerel ağ üzerinden bağlı değil; komutlar cihaza gönderilmez, bu yüzden kontrol seçenekleri gösterilmiyor." +
            "</p>"
          : "";
        // Wake-on-LAN yalnızca tek yönlü paket gönderir: başarıyı "cihaz uyandı" diye göstermeyiz, yalnızca paketin gittiğini söyleriz.
        var wolSent =
          d.protocol === "wol" && !NX.LAN_ERRORS[INDEX] && NX.lanStatus && NX.lanStatus(INDEX) === "ok"
            ? '<p class="nx-notice nx-notice--own-icon nx-notice--ok" role="status">' +
              icon("send", "w-4 h-4") +
              "Uyandırma paketi gönderildi. Cihazda Wake-on-LAN açıksa birkaç saniye içinde uyanır; uyandığı buradan doğrulanamaz." +
              "</p>"
            : "";
        main.innerHTML =
          unlinked +
          wolSent +
          (NX.LAN_ERRORS[INDEX]
            ? '<p class="nx-notice nx-notice--own-icon nx-notice--error" role="alert">' +
              icon("wifi-off", "w-4 h-4") +
              esc(NX.LAN_ERRORS[INDEX]) +
              "</p>"
            : "") +
          (view.top || "") +
          view.html;
        applyDynamicStyles(main);
        if (infoOpen()) fillInfo();
        // Masaüstünde ilk kart (cihaz görseli) sol sütunda sabit durur ve ana eylem onun altına taşınır
        var lead = main.querySelector(".nx-hero")
          ? main.querySelector(".nx-hero").closest("section")
          : null;
        if (lead) {
          lead.classList.add("nx-desk-lead");
          if (view.action) {
            lead.insertAdjacentHTML(
              "beforeend",
              '<button type="button" class="nx-lead-action' +
                (view.action.alt ? " alt" : "") +
                '" ' +
                deviceActionAttrs(view.action) +
                '>' +
                icon(view.action.icon) +
                esc(view.action.label) +
                "</button>",
            );
          }
        }
        if (view.action) {
          bar.innerHTML =
            '<button type="button" class="' +
            (view.action.alt ? "alt" : "") +
            '" ' +
            deviceActionAttrs(view.action) +
            '>' +
            icon(view.action.icon) +
            esc(view.action.label) +
            "</button>";
          bar.classList.remove("hidden");
        } else {
          bar.classList.add("hidden");
          bar.innerHTML = "";
        }
        if (typeof lucide !== "undefined") lucide.createIcons();
      }

      function setFromData(control) {
        var field = control.getAttribute("data-device-field");
        var value = control.getAttribute("data-device-value");
        var type = control.getAttribute("data-device-value-type") || "string";
        if (!field) return;
        if (type === "boolean") value = value === "true";
        else if (type === "number") value = Number(value);
        else if (type === "json") {
          try { value = JSON.parse(value); } catch (e) { return; }
        }
        set(field, value);
      }
      document.addEventListener("click", function (event) {
        var target = event.target instanceof Element ? event.target : null;
        var control = target && target.closest("[data-device-action]");
        if (!control) return;
        var action = control.getAttribute("data-device-action");
        switch (action) {
          case "back":
            event.preventDefault();
            goBack();
            break;
          case "open-info": openInfo(); break;
          case "close-info": closeInfo(); break;
          case "set": setFromData(control); break;
          case "open-photo-flow": openPhotoFlow(); break;
          case "save-name": saveName(); break;
          case "start-rename": startRename(); break;
          case "cancel-remove": cancelRemove(); break;
          case "remove-device": doRemove(); break;
          case "ask-remove": askRemove(); break;
          case "pick-photo":
            var photoInput = document.getElementById("photo-input");
            if (photoInput) photoInput.click();
            break;
          case "remove-photo": removePhoto(); break;
          case "feed": feed(); break;
        }
      });
      document.addEventListener("change", function (event) {
        var control = event.target;
        if (!(control instanceof HTMLElement)) return;
        var action = control.getAttribute("data-device-action");
        if (action === "set-select" && control.value !== "") set(control.getAttribute("data-device-field"), control.value);
        else if (action === "range") set(control.getAttribute("data-device-field"), Number(control.value));
        else if (action === "photo-picked") onPhotoPicked(control);
      });
      document.addEventListener("input", function (event) {
        var control = event.target;
        if (control instanceof HTMLInputElement && control.getAttribute("data-device-action") === "range") previewBig(control);
      });
      document.addEventListener("keydown", function (event) {
        if ((event.key !== "Enter" && event.key !== " ") || !(event.target instanceof Element)) return;
        var control = event.target.closest('[data-device-action="open-photo-flow"]');
        if (!control) return;
        event.preventDefault();
        openPhotoFlow();
      });

      NX.onError(function (i) {
        if (i === INDEX) render();
      });
      // Yerel ağ cihazıysa gerçek durumu cihazdan oku
      if (isFinite(INDEX)) NX.refreshFromDevice(INDEX);
      if (typeof lucide !== "undefined") lucide.createIcons();
      render();
      window.addEventListener("pageshow", render);
