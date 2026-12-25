(function () {
  var back = document.getElementById("orders-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-profile.html";
    });
  }
})();

// Siparişler yalnızca sunucudaki gerçek ödeme kayıtlarından (Whop, whop-account işlevi) gelir.
      // Kayıt yoksa ya da sunucuya ulaşılamıyorsa dürüstçe söylenir; örnek/uydurma satır gösterilmez.
      lucide.createIcons();
      (function () {
        var list = document.getElementById("orders-list");
        var status = document.getElementById("orders-status");

        function el(tag, cls, text) {
          var node = document.createElement(tag);
          if (cls) node.className = cls;
          if (text != null) node.textContent = text;
          return node;
        }
        function empty(icon, title, text, href, label) {
          list.innerHTML = "";
          var box = el("div", "nx-empty");
          var ic = el("div", "nx-empty__icon");
          ic.setAttribute("aria-hidden", "true");
          var i = document.createElement("i");
          i.setAttribute("data-lucide", icon);
          ic.appendChild(i);
          box.appendChild(ic);
          box.appendChild(el("p", "nx-empty__title", title));
          box.appendChild(el("p", "nx-empty__text", text));
          if (href) {
            var a = el("a", "nx-empty__cta inline-flex items-center gap-1.5", "");
            a.href = href;
            a.innerHTML = '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>';
            a.appendChild(document.createTextNode(label));
            box.appendChild(a);
          }
          list.appendChild(box);
          lucide.createIcons();
        }
        function fmtDate(iso) {
          var d = iso ? new Date(iso) : null;
          if (!d || isNaN(d.getTime())) return "";
          return d.toLocaleDateString(window.nexusLocale || "tr-TR", { year: "numeric", month: "long", day: "numeric" });
        }
        function statusText(raw) {
          var s = String(raw || "").toLowerCase();
          if (s === "paid" || s === "succeeded" || s === "completed") return nexusT("Ödendi", "Paid");
          if (s === "failed" || s === "past_due" || s === "uncollectible") return nexusT("Başarısız", "Failed");
          if (s === "refunded") return nexusT("İade edildi", "Refunded");
          if (s === "pending" || s === "open") return nexusT("Bekliyor", "Pending");
          return raw ? String(raw) : "";
        }

        function renderPlan() {
          var plan = nexusGetItem("nexusPlusPlan");
          var ownFamily = plan === "Aile" && nexusGetItem("nexusPlusMember") !== "1";
          if (plan !== "Yıllık" && plan !== "Aylık" && !ownFamily) return;
          var box = document.getElementById("orders-plan");
          document.getElementById("orders-plan-title").textContent =
            ownFamily ? "NEXUS Family" : "NEXUS+ " + (plan === "Yıllık" ? nexusT("Yıllık", "Yearly") : nexusT("Aylık", "Monthly"));
          var end = fmtDate(nexusGetItem("nexusPlusEnd"));
          var note = nexusGetItem("nexusPlusCancel") === "1"
            ? (end ? (window.nexusT ? nexusT("Dönem sonunda sona erecek: {0}", "Ends at period end: {0}") : "Dönem sonunda sona erecek: {0}").replace("{0}", end) : (window.nexusT ? nexusT("Dönem sonunda sona erecek.", "Ends at period end.") : "Dönem sonunda sona erecek."))
            : (end ? (window.nexusT ? nexusT("Sonraki yenileme: {0}", "Next renewal: {0}") : "Sonraki yenileme: {0}").replace("{0}", end) : (window.nexusT ? nexusT("Aboneliğin aktif.", "Your subscription is active.") : "Aboneliğin aktif."));
          document.getElementById("orders-plan-note").textContent = note;
          box.classList.remove("hidden");
        }

        function renderPayments(payments) {
          var rows = Array.isArray(payments) ? payments.filter(function (p) { return p && (p.amount || p.status); }) : [];
          if (!rows.length) {
            empty(
              "package",
              nexusT("Henüz siparişin yok", "You have no orders yet"),
              nexusT("NEXUS+ satın aldığında ödemelerin burada listelenir.", "When you buy NEXUS+, your payments are listed here."),
              "nexus-plus.html",
              nexusT("NEXUS+ planlarını gör", "See NEXUS+ plans")
            );
            return;
          }
          list.innerHTML = "";
          rows.forEach(function (p) {
            var card = el("div", "bg-white rounded-2xl menu-container-shadow p-4 flex items-center justify-between gap-3");
            var left = el("div", "min-w-0");
            left.appendChild(el("p", "font-bold leading-tight", "NEXUS+"));
            var when = fmtDate(p.createdAt);
            if (when) left.appendChild(el("p", "text-xs text-slate-400 mt-0.5", when));
            var right = el("div", "text-right flex-shrink-0");
            right.appendChild(el("p", "font-bold", [p.amount, p.currency].filter(Boolean).join(" ")));
            var st = statusText(p.status);
            if (st) right.appendChild(el("p", "text-xs text-slate-500 mt-0.5", st));
            card.appendChild(left);
            card.appendChild(right);
            list.appendChild(card);
          });
        }

        renderPlan();
        var cloud = window.nexusCloud;
        if (!cloud || !cloud.enabled || !cloud.enabled() || !cloud.billingAccount) {
          empty("cloud-off", nexusT("Siparişler bulut hesabıyla görünür", "Orders need a cloud account"), nexusT("Ödeme kayıtları sunucuda tutulur. Bulut hesabınla giriş yapınca burada görünür.", "Payment records are kept on the server. They appear here once you sign in with your cloud account."), "nexus-account-security.html", nexusT("Hesap ve güvenlik", "Account and security"));
          return;
        }
        status.textContent = nexusT("Ödemeler alınıyor…", "Loading payments…");
        cloud.session().then(function (current) {
          if (!current) {
            status.textContent = "";
            empty("log-in", nexusT("Önce bulut hesabınla giriş yap", "Sign in with your cloud account first"), nexusT("Ödeme kayıtlarını görmek için giriş gerekir.", "You need to sign in to see payment records."), "nexus-login.html", nexusT("Oturum Aç", "Sign in"));
            return null;
          }
          return cloud.billingAccount("status").then(function (data) {
            status.textContent = "";
            renderPayments(data && data.payments);
          });
        }).catch(function () {
          status.textContent = "";
          empty("wifi-off", nexusT("Siparişler alınamadı", "Could not load orders"), nexusT("Sunucuya ulaşılamadı. Bağlantını kontrol edip sayfayı yeniden aç.", "The server could not be reached. Check your connection and reopen the page."));
        });
      })();
