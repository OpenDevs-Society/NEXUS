// Abonelik Yönetimi: Whop portalı AÇILMAZ — iptal ve durum zaten whop-account
  // Edge Function'ıyla uygulama içinde yapılıyor (billingAccount('cancel'/'status')).
  // Kayıt VARSA uygulama içi yönetim diyaloğu: taze durum + dönem sonunda iptal.
  // Kayıt YOKSA yönlendirme yapmadan uyarır.
  function openSubscriptionManagement() {
    const plan = nexusGetItem("nexusPlusPlan");
    const ownFamily = plan === "Aile" && nexusGetItem("nexusPlusMember") !== "1";
    if (plan !== "Yıllık" && plan !== "Aylık" && !ownFamily) {
      window.nexusDialog({
        icon: 'info',
        title: nexusT('Aktif abonelik yok', 'No active subscription'),
        message: nexusT('Bu hesapta yönetilecek bir abonelik bulunamadı. NEXUS+ planına katılmak istersen Plus sayfasını kullanabilirsin.', 'There is no subscription to manage on this account. If you want to join NEXUS+, you can do it from the Plus page.'),
        primary: {
          label: nexusT('Tamam', 'OK'),
          onClick: function () { /* yalnızca kapat — yönlendirme yok */ }
        }
      });
      return;
    }
    // Diyaloğu yerel kayıtla anında aç; sunucudan taze durum arka planda gelir.
    if (window.nexusCloud && window.nexusCloud.billingAccount) {
      window.nexusCloud.billingAccount("status").then(function () {
        renderBilling();
      }).catch(function () { /* çevrimdışı: yerel kayıt yeterli */ });
    }
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const endIso = nexusGetItem("nexusPlusEnd");
    const endDate = endIso ? new Date(endIso) : null;
    const hasEnd = endDate && !isNaN(endDate.getTime());
    const dateStr = hasEnd ? endDate.toLocaleDateString((window.nexusLocale || 'tr-TR'), options) : "-";
    const cancelling = nexusGetItem("nexusPlusCancel") === "1";
    if (cancelling) {
      window.nexusDialog({
        icon: 'info',
        title: ownFamily ? 'NEXUS Family' : 'NEXUS+ ' + plan,
        message: hasEnd
          ? (window.nexusT ? nexusT('Aboneliğin dönem sonunda ({0}) sonlanacak. O tarihe kadar NEXUS+ kullanmaya devam edebilirsin.', 'Your subscription ends on {0}. You can keep using NEXUS+ until then.') : 'Aboneliğin dönem sonunda ({0}) sonlanacak. O tarihe kadar NEXUS+ kullanmaya devam edebilirsin.').replace('{0}', dateStr)
          : (window.nexusT ? nexusT('Aboneliğin dönem sonunda sonlanacak; NEXUS+ kullanmaya devam edebilirsin.', 'Your subscription ends at the close of the current period; you can keep using NEXUS+ until then.') : 'Aboneliğin dönem sonunda sonlanacak; NEXUS+ kullanmaya devam edebilirsin.'),
        primary: { label: window.nexusT ? nexusT('Tamam', 'OK') : 'Tamam', onClick: function () {} }
      });
      return;
    }
    window.nexusDialog({
      icon: 'info',
      title: ownFamily ? 'NEXUS Family' : 'NEXUS+ ' + plan,
      message: hasEnd
        ? (window.nexusT ? nexusT('Sonraki yenileme: {0}. İptal edersen bu dönemin sonuna kadar kullanmaya devam edersin; sonraki ödeme alınmaz.', 'Next renewal: {0}. If you cancel, you keep access until the end of this period; no further payment is taken.') : 'Sonraki yenileme: {0}. İptal edersen bu dönemin sonuna kadar kullanmaya devam edersin; sonraki ödeme alınmaz.').replace('{0}', dateStr)
        : (window.nexusT ? nexusT('Aboneliğin aktif. İptal edersen dönemin sonuna kadar kullanmaya devam edersin; sonraki ödeme alınmaz.', 'Your subscription is active. If you cancel, you keep access until the end of the period; no further payment is taken.') : 'Aboneliğin aktif. İptal edersen dönemin sonuna kadar kullanmaya devam edersin; sonraki ödeme alınmaz.'),
      primary: {
        label: nexusT('Dönem sonunda iptal et', 'Cancel at period end'),
        onClick: function () { openCancelConfirm(); }
      },
      secondary: { label: nexusT('Kapat', 'Close'), onClick: function () {} }
    });
  }

  // Dinamik Abonelik Yönetimi (gerçek veri: nexusPlusPlan + nexusPlusSince)
  function renderBilling() {
    const plan = nexusGetItem("nexusPlusPlan"); // 'Yıllık' veya 'Aylık' (sunucudan: Whop webhook'u)
    const title = document.getElementById("sub-title");
    const renewal = document.getElementById("sub-renewal");
    const price = document.getElementById("sub-price");
    const dateFooter = document.getElementById("sub-date-footer");
    const since = document.getElementById("sub-since");
    const options = { year: 'numeric', month: 'long', day: 'numeric' };

    // Gerçek satın Çalışma tarihi (nexus-plus.html yazar); kayıt yoksa satır gizli kalır
    const sinceIso = nexusGetItem("nexusPlusSince");
    const sinceDate = sinceIso ? new Date(sinceIso) : null;
    if (plan && sinceDate && !isNaN(sinceDate.getTime())) {
      var sinceStr = sinceDate.toLocaleDateString((window.nexusLocale || 'tr-TR'), options);
      since.textContent = (window.nexusT ? nexusT("{0} tarihinden beri aktif", "Active since {0}") : "{0} tarihinden beri aktif").replace("{0}", sinceStr);
      since.classList.remove("hidden");
    }

    // Dönem sonu sunucudan gelir (Whop); yoksa plana göre tahmin edilmez, tarih gösterilmez.
    const endIso = nexusGetItem("nexusPlusEnd");
    const endDate = endIso ? new Date(endIso) : null;
    const hasEnd = endDate && !isNaN(endDate.getTime());
    const dateStr = hasEnd ? endDate.toLocaleDateString((window.nexusLocale || 'tr-TR'), options) : "-";
    const cancelling = nexusGetItem("nexusPlusCancel") === "1";

    const member = plan === "Aile" && nexusGetItem("nexusPlusMember") === "1";
    if (plan === "Yıllık" || plan === "Aylık" || plan === "Aile") {
      const priceKey = plan === "Aile" ? "Aile" + (nexusGetItem("nexusPlusInterval") || "Yıllık") : plan;
      title.textContent = plan === "Aile" ? "NEXUS Family" : "NEXUS+ " + plan;
      const cur = nexusGetItem("nexusPlusCurrency") || "TRY";
      const pm = (window.nexusCloud && window.nexusCloud.prices) ? window.nexusCloud.prices(cur) : null;
      // Aile üyesi ödeme yapmaz: fiyat yerine çizgi gösterilir.
      price.textContent = member ? "—" : pm ? pm[priceKey] : "—";
      renewal.textContent = cancelling
        ? (hasEnd ? "İptal edildi — " + dateStr + " tarihine kadar geçerli" : "İptal edildi — dönem sonuna kadar geçerli")
        : (hasEnd ? "Sonraki Yenileme: " + dateStr : "Aboneliğin aktif");
      dateFooter.textContent = dateStr;
      document.querySelector('[data-purpose="payment-notice"]').style.display = (cancelling || !hasEnd) ? 'none' : '';
    } else {
      // Aktif abonelik yoksa
      title.textContent = "NEXUS+";
      price.textContent = "₺0,00";
      renewal.textContent = "Aboneliğin yok. NEXUS+ için Plus sayfasından ücretsiz deneyebilirsin.";
      dateFooter.textContent = "-";
      document.querySelector('[data-purpose="payment-notice"]').style.display = 'none';
    }

    // Yönetim butonu yalnızca aktif abonelikte ve henüz iptal edilmemişse görünür
    document.getElementById("cancel-sub-btn").classList.toggle("hidden", !plan || cancelling || member);
  }

  // Ödeme geçmişi artık Siparişlerim sayfasında (nexus-orders.html).
  document.addEventListener("DOMContentLoaded", () => {
    renderBilling();
    if (window.nexusCloud && window.nexusCloud.billingAccount) {
      window.nexusCloud.billingAccount("status").then(function () {
        renderBilling();
      }).catch(function () {
        if (window.nexusCloud.pullEntitlement) window.nexusCloud.pullEntitlement().then(renderBilling).catch(function () {});
      });
    } else if (window.nexusCloud && window.nexusCloud.enabled()) {
      window.nexusCloud.pullEntitlement().then(renderBilling).catch(function () {});
    }
  });

  function openCancelConfirm() {
    document.getElementById("cancel-sheet").classList.remove("hidden");
  }
  function closeCancelConfirm() {
    document.getElementById("cancel-sheet").classList.add("hidden");
  }
  function cancelSubscription() {
    closeCancelConfirm();
    if (!window.nexusCloud || !window.nexusCloud.billingAccount) {
      document.getElementById("sub-renewal").textContent = "İptal için önce hesabınla giriş yapmalısın.";
      return;
    }
    window.nexusCloud.billingAccount("cancel").then(function () {
      renderBilling();
    }).catch(function () {
      document.getElementById("sub-renewal").textContent = "İptal şu an tamamlanamadı. Biraz sonra yeniden dene.";
    });
  }
  document.getElementById('billing-back').addEventListener('click', function () {
    if (history.length > 1) history.back();
    else location.href = 'nexus-home.html';
  });
  document.getElementById('billing-manage').addEventListener('click', openSubscriptionManagement);
  document.getElementById('cancel-sub-btn').addEventListener('click', openCancelConfirm);
  document.getElementById('cancel-sheet').addEventListener('click', function (event) {
    if (event.target === event.currentTarget) closeCancelConfirm();
  });
  document.getElementById('cancel-sheet-panel').addEventListener('click', function (event) {
    event.stopPropagation();
  });
  document.getElementById('billing-confirm-cancel').addEventListener('click', cancelSubscription);
  document.getElementById('billing-dismiss-cancel').addEventListener('click', closeCancelConfirm);
