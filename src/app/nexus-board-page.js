(function () {
  var back = document.getElementById("board-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-messages.html";
    });
  }
})();

(function () {
        "use strict";
        var HC = window.nexusHouseholdCloud;
        var listEl = document.getElementById("board-list");
        var banner = document.getElementById("state-banner");
        var form = document.getElementById("add-form");
        var input = document.getElementById("add-input");
        var kindToggle = document.getElementById("kind-toggle");
        var kindLabel = document.getElementById("kind-label");
        var kind = "item"; // 'item' | 'note'
        var homeId = "";
        var items = [];
        var loading = true;

        function esc(value) {
          return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
        }
        function setBanner(text) {
          if (!text) { banner.classList.add("hidden"); banner.textContent = ""; return; }
          banner.textContent = text;
          banner.classList.remove("hidden");
        }
        kindToggle.addEventListener("click", function () {
          kind = kind === "item" ? "note" : "item";
          kindLabel.textContent = kind === "item" ? "Liste" : "Not";
          kindToggle.querySelector("i,svg").outerHTML = '<i class="w-4 h-4" data-lucide="' + (kind === "item" ? "list-check" : "sticky-note") + '"></i>';
          lucide.createIcons();
        });

        // Panonun evi: sohbetle aynı kural — ilk bulut ev (çok evliyse seçici burada yoktur).
        function resolveHome() {
          var homes = (HC && HC.homes ? HC.homes() : []).filter(function (h) { return h && h.cloud; });
          return homes[0] || null;
        }

        function timeLabel(iso) {
          var d = new Date(iso);
          var today = new Date();
          if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
          return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
        }

        function rowHtml(item) {
          var mine = item.created_by === myId();
          var isItem = item.kind === "item";
          var lead = isItem
            ? '<button type="button" data-toggle="' + esc(item.id) + '" aria-pressed="' + (item.done ? "true" : "false") + '" aria-label="' + (item.done ? "Geri al" : "Tamamla") + '" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ' + (item.done ? "border-[#4C7DFF] bg-[#4C7DFF] text-white" : "border-slate-300 dark:border-slate-600") + '">' + (item.done ? '<i class="w-4 h-4" data-lucide="check"></i>' : "") + "</button>"
            : '<span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#4C7DFF]/10 text-[#4C7DFF]"><i class="w-4 h-4" data-lucide="sticky-note"></i></span>';
          var del = mine
            ? '<button type="button" data-del="' + esc(item.id) + '" aria-label="Sil" class="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-300 hover:text-red-500 active:scale-90 transition-all"><i class="w-4 h-4" data-lucide="trash-2"></i></button>'
            : "";
          return '<article class="mb-2.5 flex items-center gap-3 rounded-2xl bg-white p-4 menu-container-shadow dark:bg-slate-900">' +
            lead +
            '<div class="min-w-0 flex-1"><p class="break-words text-[15px] font-medium leading-snug ' + (item.done ? "text-slate-400 line-through" : "") + '">' + esc(item.body) + "</p>" +
            '<p class="mt-0.5 text-[11px] font-medium text-slate-400">' + esc(item.author_name || "Bir üye") + " · " + esc(timeLabel(item.created_at)) + (isItem && item.done && item.done_by && item.done_by !== item.created_by ? " · " + esc(item.doneByName || "üye") + " tamamladı" : "") + "</p></div>" +
            del + "</article>";
        }

        function myId() {
          var h = resolveHome();
          return h && h.myUserId ? h.myUserId : "";
        }

        function render() {
          if (loading) { listEl.innerHTML = '<p class="mt-10 text-center text-sm text-slate-400">Pano yükleniyor…</p>'; return; }
          if (!items.length) {
            listEl.innerHTML = '<div class="mx-auto mt-12 max-w-xs text-center"><div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4C7DFF]/10 text-[#4C7DFF]"><i class="w-7 h-7" data-lucide="clipboard-list"></i></div>' +
              '<p class="text-lg font-bold">Pano boş</p><p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Alışveriş listesi, ev işleri ya da kısa notlar — ailenle paylaştığın ilk maddeyi ekle.</p></div>';
            lucide.createIcons();
            return;
          }
          var doneItems = items.filter(function (x) { return x.kind === "item"; });
          var notes = items.filter(function (x) { return x.kind === "note"; });
          var html = "";
          if (notes.length) {
            html += '<p class="mb-2 px-1 text-sm font-medium text-slate-500">Notlar</p>' + notes.map(rowHtml).join("");
          }
          if (doneItems.length) {
            var open = doneItems.filter(function (x) { return !x.done; });
            var closed = doneItems.filter(function (x) { return x.done; });
            html += '<p class="mb-2 mt-4 px-1 text-sm font-medium text-slate-500">Liste' + (closed.length ? " · " + open.length + "/" + doneItems.length : "") + "</p>" + open.concat(closed).map(rowHtml).join("");
          }
          listEl.innerHTML = html;
          lucide.createIcons();
        }

        function reload() {
          var home = resolveHome();
          if (!home) {
            loading = false;
            form.classList.add("hidden");
            listEl.innerHTML = '<div class="nx-empty nx-empty--page"><div class="nx-empty__icon" aria-hidden="true"><svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M5 10v10h14V10"/></svg></div><p class="nx-empty__title">Henüz bir evin yok</p><p class="nx-empty__text">Ev Panosu evin üyeleri arasındadır. Ev Yönetimi\'nden ev oluştur ya da davetle katıl.</p>' +
              '<a href="nexus-household.html" class="nx-empty__cta">Ev Yönetimi</a></div>';
            lucide.createIcons();
            return;
          }
          homeId = home.id;
          // done_by kimliğini adla göstermek için üye önbelleği kullanılır.
          HC.listBoard(homeId).then(function (rows) {
            loading = false;
            items = rows || [];
            items.forEach(function (it) {
              if (it.done_by) {
                var m = home.members.filter(function (x) { return x.userId === it.done_by; })[0];
                it.doneByName = m && m.name ? m.name : "";
              }
            });
            setBanner("");
            form.classList.remove("hidden");
            render();
          }, function (e) {
            loading = false;
            render();
            setBanner(e.message + " Pano şu an kapalı.");
          });
        }

        form.addEventListener("submit", function (ev) {
          ev.preventDefault();
          var text = input.value;
          // Sessiz dönme: boş metinde ya da hata olduğunda kullanıcı ne olduğunu görsün.
          function say(msg, type) { if (window.nexusToast) window.nexusToast(msg, { type: type }); else setBanner(msg); }
          if (!text.trim()) { say(kind === "note" ? "Önce notunu yaz." : "Önce eklenecek maddeyi yaz.", "error"); input.focus(); return; }
          if (!homeId) { say("Pano için önce bir ev gerekli.", "error"); return; }
          var addBtn = form.querySelector('button[type="submit"]');
          addBtn.disabled = true;
          HC.addBoardItem(homeId, text, kind).then(function () {
            input.value = "";
            setBanner("");
            reload();
            input.focus();
          }, function (e) { say(e.message || "Eklenemedi.", "error"); }).then(function () { addBtn.disabled = false; });
        });

        listEl.addEventListener("click", function (ev) {
          var t = ev.target.closest("button");
          if (!t) return;
          if (t.hasAttribute("data-toggle")) {
            var id = t.getAttribute("data-toggle");
            var cur = items.filter(function (x) { return x.id === id; })[0];
            HC.setBoardDone(homeId, id, !(cur && cur.done)).then(reload, function (e) { setBanner(e.message); });
          } else if (t.hasAttribute("data-del")) {
            var delId = t.getAttribute("data-del");
            window.nexusDialog({
              icon: "warning", title: "Maddeyi Sil", message: "Bu madde panodan tüm üyeler için kaldırılır.",
              primary: { label: "Sil", onClick: function () {
                HC.deleteBoardItem(homeId, delId).then(reload, function (e) { setBanner(e.message); });
              } },
              secondary: { label: "Vazgeç" }
            });
          }
        });

        // Pano canlı akar: Realtime INSERT/UPDATE/DELETE → yeniden yükle (basit ve doğru).
        window.addEventListener("nexusBoardChanged", function () { if (!document.hidden) reload(); });
        document.addEventListener("visibilitychange", function () { if (!document.hidden) reload(); });

        if (!HC) {
          listEl.innerHTML = '<div class="nx-empty nx-empty--page"><div class="nx-empty__icon" aria-hidden="true"><i class="w-7 h-7" data-lucide="clipboard-list"></i></div><p class="nx-empty__title">Ev Panosu bu sürümde kullanılamıyor.</p></div>';
          if (window.lucide) lucide.createIcons();
          form.classList.add("hidden");
          return;
        }
        HC.status().then(function (st) {
          if (!st.ok) {
            loading = false;
            form.classList.add("hidden");
            listEl.innerHTML = st.reason === "cloud-off"
              ? '<div class="nx-empty nx-empty--page"><div class="nx-empty__icon" aria-hidden="true"><i class="w-7 h-7" data-lucide="cloud-off"></i></div><p class="nx-empty__title">Bulut bağlantısı kapalı olduğu için pano kullanılamıyor.</p></div>'
              : '<div class="nx-empty nx-empty--page"><div class="nx-empty__icon" aria-hidden="true"><i class="w-7 h-7" data-lucide="clipboard-list"></i></div><p class="nx-empty__title">Ev Panosu seni bekliyor</p><p class="nx-empty__text">Aile ve ev halkıyla notlarını, alışveriş listelerini ve yapılacakları paylaş.</p><ul class="nx-guest-benefits"><li><span>1</span><span>Notlar ev üyelerinin hepsinde anında görünür.</span></li><li><span>2</span><span>Yapılacakları tamamlayınca herkes görür.</span></li><li><span>3</span><span>Hesabınla her cihazdan aynı panoya ulaşırsın.</span></li></ul><div class="nx-guest-actions"><a href="nexus-login.html" class="is-primary">Oturum Aç</a><a href="nexus-register.html" class="is-ghost">Hesap Oluştur</a></div></div>';
            lucide.createIcons();
            return;
          }
          HC.refresh().then(function () { reload(); }, function () { reload(); });
        });
      })();
