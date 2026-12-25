var storedPlan = nexusGetItem('nexusSelectedPlan');
let selectedPlan = storedPlan === 'Aylık' ? 'Aylık' : 'Yıllık';
var checkoutReturnFocus = null;

  // Para birimi: Türkçe arayüz TL, diğer diller USD (Whop'ta ayrı planlar).
  // Fiyat tek kaynaktan gelir: cloud-sync.js PRICES tablosu (bu sayfada yüklenir).
  function money() {
    var c = window.nexusCloud;
    return c && c.prices ? c.prices() : {};
  }
  function planPriceText(plan) {
    var m = money();
    var price = plan === 'Yıllık' ? m['Yıllık'] : m['Aylık'];
    var interval = plan === 'Yıllık' ? m.perYear : m.perMonth;
    return price && interval ? price + interval : price || '—';
  }
  function applyPrices() {
    var m = money();
    // Fiyat kaynağı yüklenemediyse (çevrimdışı ilk açılış) metni bozmuyoruz:
    // yalnızca gerçekten gelen değerleri yazıyoruz, aksi halde "undefined" görünürdü.
    var set = function (id, value) {
      if (!value) return;
      var el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    set('pa-price', m['Yıllık']);
    set('pa-sub', m.perMonthOfYear && m.perMonth ? m.perMonthOfYear + m.perMonth : '');
    set('pm-price', m['Aylık']);
    set('pm-sub', m.perMonth);
    set('fam-price', m['AileYıllık']);
    set('fam-sub', m.perYear);
    var legalEl = document.getElementById('legal-line');
    if (legalEl && (m['Yıllık'] || m['Aylık'])) {
      var isAnnual = selectedPlan === 'Yıllık';
      var priceVal = isAnnual ? m['Yıllık'] : m['Aylık'];
      if (priceVal) {
        var tpl = isAnnual
          ? (window.nexusT ? nexusT('7 gün ücretsiz, sonra yılda yalnızca {0}. İstediğiniz zaman iptal edin.', '7 days free, then just {0} per year. Cancel anytime.') : '7 gün ücretsiz, sonra yılda yalnızca {0}. İstediğiniz zaman iptal edin.')
          : (window.nexusT ? nexusT('3 gün ücretsiz, sonra ayda yalnızca {0}. İstediğiniz zaman iptal edin.', '3 days free, then just {0} per month. Cancel anytime.') : '3 gün ücretsiz, sonra ayda yalnızca {0}. İstediğiniz zaman iptal edin.');
        legalEl.textContent = tpl.replace('{0}', priceVal);
      }
    }
  }

  // Initialize selected plan on page load
  applyPrices();
  selectPlan(selectedPlan);
  // #legal-line footer'ı bu sayfa betiğinden SONRA parse edilir. Guard sayesinde yüklemeyi
  // patlatmıyoruz; DOMContentLoaded'da bir kez daha çağırıp yasal satırı doğru fiyatla dolduruyoruz.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyPrices);
  }

  function selectPlan(plan) {
    if (plan !== 'Yıllık' && plan !== 'Aylık') return;
    selectedPlan = plan;
    nexusSetItem('nexusSelectedPlan', selectedPlan);
    var annual = document.getElementById('plan-annual');
    var monthly = document.getElementById('plan-monthly');
    annual.setAttribute('aria-pressed', String(plan === 'Yıllık'));
    monthly.setAttribute('aria-pressed', String(plan === 'Aylık'));
    annual.classList.toggle('border-nexus-purple', plan === 'Yıllık');
    annual.classList.toggle('ring-2', plan === 'Yıllık');
    annual.classList.toggle('ring-nexus-purple', plan === 'Yıllık');
    annual.classList.toggle('border-gray-100', plan !== 'Yıllık');
    monthly.classList.toggle('border-nexus-purple', plan === 'Aylık');
    monthly.classList.toggle('ring-2', plan === 'Aylık');
    monthly.classList.toggle('ring-nexus-purple', plan === 'Aylık');
    monthly.classList.toggle('border-gray-100', plan !== 'Aylık');
    applyPrices();
    if (!nexusGetItem('nexusPlusPlan')) document.getElementById('cta-btn').textContent = 'Ücretsiz Dene';
  }

  function toast(text) {
    if (typeof window.nexusToast === 'function') window.nexusToast(text, { type: 'info', duration: 3200 });
  }

  function showModal(sheet, focusTarget) {
    if (!sheet) return;
    checkoutReturnFocus = document.activeElement;
    sheet.classList.remove('hidden');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    window.requestAnimationFrame(function () {
      var target = focusTarget || sheet.querySelector('button');
      if (target) target.focus();
    });
  }

  function hideModal(sheet) {
    if (!sheet) return;
    sheet.classList.add('hidden');
    sheet.setAttribute('aria-hidden', 'true');
    var anotherOpen = ['checkout-sheet', 'checkout-embed'].some(function (id) {
      var other = document.getElementById(id);
      return other && !other.classList.contains('hidden');
    });
    if (!anotherOpen) document.body.classList.remove('overflow-hidden');
    if (checkoutReturnFocus && typeof checkoutReturnFocus.focus === 'function') checkoutReturnFocus.focus();
  }

  // Ödeme yenileme sorunu: yetki sürer (Whop kartı tekrar dener), kullanıcıya dürüstçe söylenir.
  (function paintPastDue() {
    try {
      if (!nexusGetItem('nexusPlusPastDue')) return;
      var btn = document.getElementById('cta-btn');
      if (!btn || !btn.parentNode) return;
      var box = document.createElement('div');
      box.className = 'mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-700/40 dark:bg-amber-900/20 dark:text-amber-200';
      box.setAttribute('role', 'alert');
      box.textContent = window.nexusT
        ? nexusT('Aboneliğin aktif kalıyor; ancak son ödemen yenilenemedi. Kartını kontrol et — ödeme sağlayıcın tekrar denemeye devam ediyor.', 'Your subscription stays active, but the last payment could not be renewed. Check your card — the payment provider keeps retrying.')
        : 'Aboneliğin aktif kalıyor; ancak son ödemen yenilenemedi. Kartını kontrol et.';
      btn.parentNode.insertBefore(box, btn);
    } catch (e) {}
  })();

  // CTA: abonelik varsa yönetime, yoksa onay ekranına götürür
  function ctaAction() {
    if (nexusGetItem('nexusPlusPlan')) {
      window.location.href = 'nexus-billing.html';
      return;
    }
    openCheckout();
  }

  // Family akışı: yıllık Aile planı (sunucu env'den çözer; tanımlı değilse kasa dürüstçe hata verir).
  var checkoutPlan = null;
  function openFamilyCheckout() {
    if (nexusGetItem('nexusPlusPlan')) { window.location.href = 'nexus-billing.html'; return; }
    var cloud = window.nexusCloud;
    if (!cloud || !cloud.enabled()) {
      toast('Abonelik için bulut hesabı gerekir. Bu sürümde bulut kapalı.');
      return;
    }
    cloud.session().then(function (s) {
      if (!s || !s.email) {
        toast('Abonelik için önce e-posta hesabınla giriş yapmalısın.');
        return;
      }
      checkoutPlan = 'Aile';
      var m = money();
      var firstCharge = new Date();
      firstCharge.setDate(firstCharge.getDate() + 7);
      document.getElementById('co-plan').textContent = 'NEXUS Family (Yıllık)';
      document.getElementById('co-trial').textContent = '7 gün';
      document.getElementById('co-price').textContent = (m['AileYıllık'] || '') + m.perYear;
      document.getElementById('co-date').textContent = firstCharge.toLocaleDateString((window.nexusLocale || 'tr-TR'), { year: 'numeric', month: 'long', day: 'numeric' });
      document.getElementById('co-email').textContent = s.email;
      document.getElementById('checkout-sheet').dataset.email = s.email;
      showModal(document.getElementById('checkout-sheet'), document.getElementById('checkout-confirm'));
    }).catch(function () { toast('Hesap bilgisi alınamadı. Bağlantını kontrol edip yeniden dene.'); });
  }

  // Satın alma, bulut hesabına bağlı olmalı: abonelik hesabın e-postasıyla eşleşir ve her cihazda geçerli olur.
  function openCheckout() {
    checkoutPlan = null;
    var cloud = window.nexusCloud;
    if (!cloud || !cloud.enabled()) {
      toast('Abonelik için bulut hesabı gerekir. Bu sürümde bulut kapalı.');
      return;
    }
    cloud.session().then(function (s) {
      if (!s || !s.email) {
        toast('Abonelik için önce e-posta hesabınla giriş yapmalısın.');
        return;
      }
      const trialDays = selectedPlan === 'Yıllık' ? 7 : 3;
      const firstCharge = new Date();
      firstCharge.setDate(firstCharge.getDate() + trialDays);
      document.getElementById('co-plan').textContent = 'NEXUS+ ' + selectedPlan;
      document.getElementById('co-trial').textContent = trialDays + ' gün';
      document.getElementById('co-price').textContent = planPriceText(selectedPlan);
      document.getElementById('co-date').textContent = firstCharge.toLocaleDateString((window.nexusLocale || 'tr-TR'), { year: 'numeric', month: 'long', day: 'numeric' });
      document.getElementById('co-email').textContent = s.email;
      document.getElementById('checkout-sheet').dataset.email = s.email;
      showModal(document.getElementById('checkout-sheet'), document.getElementById('checkout-confirm'));
    }).catch(function () { toast('Hesap bilgisi alınamadı. Bağlantını kontrol edip yeniden dene.'); });
  }

  function closeCheckout() {
    hideModal(document.getElementById('checkout-sheet'));
  }

  function closeEmbed() {
    var el = document.getElementById('checkout-embed');
    hideModal(el);
    var mount = document.getElementById('checkout-embed-mount');
    if (mount) mount.innerHTML = '';
    var loader = document.getElementById('nxWhopLoader');
    if (loader) loader.remove();
  }

  // Kart bilgisi uygulamaya girmez; ödeme gömülü kasada tamamlanır. Gömülemezse aynı kasa bağlantısı açılır.
  function confirmCheckout() {
    var email = document.getElementById('checkout-sheet').dataset.email || '';
    var currency = window.nexusCloud.currencyForLang();
    var plan = checkoutPlan || selectedPlan;
    var planId = window.nexusCloud.checkoutPlanId ? window.nexusCloud.checkoutPlanId(plan, currency) : '';
    var url = window.nexusCloud.checkoutUrl(plan, email, currency);
    closeCheckout();
    if (!planId && !url && plan !== 'Aile') { toast('Ödeme bağlantısı bulunamadı.'); return; }
    // Ödeme oturumu hesabın kimliğini Whop'a taşır; açılamazsa plan kimliğiyle (e-posta eşleşmesi) devam edilir.
    // Aile'de istemci plan kimliği bilmez; oturum sunucudan (env) çözülür. Oturum açılmazsa dürüstçe söylenir.
    var opening = window.nexusCloud.createCheckoutSession
      ? window.nexusCloud.createCheckoutSession(plan, currency).catch(function () { return null; })
      : Promise.resolve(null);
    opening.then(function (co) {
      if (plan === 'Aile' && !(co && (co.session || co.purchaseUrl))) {
        toast(window.nexusT ? nexusT('Family şu an satışa kapalı.', 'Family is not on sale yet.') : 'Family şu an satışa kapalı.');
        return;
      }
      if (co && co.purchaseUrl) url = co.purchaseUrl;
      mountCheckout(planId, co && co.session, email, url);
    });
  }

  function mountCheckout(planId, sessionId, email, url) {
    var mount = document.getElementById('checkout-embed-mount');
    var sheet = document.getElementById('checkout-embed');
    if (!mount || !sheet || !planId) {
      if (url) window.open(url, '_blank', 'noopener');
      toast('Ödemeyi tamamlayınca bu sayfaya dön; aboneliğin otomatik görünür.');
      return;
    }
    mount.innerHTML = '';
    var box = document.createElement('div');
    box.id = 'whop-embedded-checkout';
    box.setAttribute('data-whop-checkout-plan-id', planId);
    if (sessionId) box.setAttribute('data-whop-checkout-session', sessionId);
    if (email) box.setAttribute('data-whop-checkout-prefill-email', email);
    box.setAttribute('data-whop-checkout-return-url', location.href.split('#')[0]);
    mount.appendChild(box);
    var old = document.getElementById('nxWhopLoader');
    if (old) old.remove();
    var s = document.createElement('script');
    s.id = 'nxWhopLoader';
    s.src = 'https://js.whop.com/static/checkout/loader.js';
    s.async = true;
    document.body.appendChild(s);
    showModal(sheet, document.getElementById('checkout-embed-close'));
    setTimeout(function () {
      if (!mount.querySelector('iframe') && url) {
        window.open(url, '_blank', 'noopener');
        toast('Ödemeyi tamamlayınca bu sayfaya dön; aboneliğin otomatik görünür.');
      }
    }, 4000);
  }

  // Aktif abonelik görünümü (sayfa açılışı + ödeme sonrası ortak)
  function applyActiveState() {
    const plan = nexusGetItem('nexusPlusPlan');
    if (!plan) { document.getElementById('cta-btn').textContent = 'Ücretsiz Dene'; document.getElementById('plan-badge').classList.add('hidden'); return; }
    document.getElementById('cta-btn').textContent = 'Aboneliği Yönet';
    document.getElementById('plan-badge').textContent = 'NEXUS+ ' + plan;
    document.getElementById('plan-badge').classList.remove('hidden');
  }
  applyActiveState();

  // Ödeme başka sekmede/tarayıcıda yapıldığı için sayfaya dönülünce sunucudan durum yenilenir.
  function refreshPlan() {
    if (window.nexusCloud && window.nexusCloud.enabled()) {
      window.nexusCloud.pullEntitlement().then(applyActiveState).catch(function () {});
    }
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') refreshPlan(); });
  window.addEventListener('focus', refreshPlan);
  refreshPlan();

  document.addEventListener('click', function (event) {
    var action = event.target.closest('[data-plus-action]');
    if (action) {
      var name = action.getAttribute('data-plus-action');
      if (name === 'annual-trial') { selectPlan('Yıllık'); ctaAction(); }
      else if (name === 'monthly-trial') { selectPlan('Aylık'); ctaAction(); }
      else if (name === 'family-checkout') openFamilyCheckout();
      else if (name === 'main-cta') ctaAction();
      return;
    }
    var planCard = event.target.closest('[data-plan]');
    if (planCard) { selectPlan(planCard.getAttribute('data-plan')); return; }
    if (event.target.id === 'plus-back') {
      if (window.history.length > 1) window.history.back(); else window.location.href = 'nexus-home.html';
    } else if (event.target.id === 'plus-billing') {
      window.location.href = 'nexus-billing.html';
    } else if (event.target.id === 'checkout-sheet') {
      closeCheckout();
    } else if (event.target.id === 'checkout-embed') {
      closeEmbed();
    } else if (event.target.id === 'checkout-confirm') {
      confirmCheckout();
    } else if (event.target.id === 'checkout-cancel') {
      closeCheckout();
    } else if (event.target.id === 'checkout-embed-close') {
      closeEmbed();
    }
  });

  ['plan-annual', 'plan-monthly'].forEach(function (id) {
    var card = document.getElementById(id);
    card.addEventListener('keydown', function (event) {
      if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      selectPlan(card.getAttribute('data-plan'));
    });
  });

  document.addEventListener('keydown', function (event) {
    var embed = document.getElementById('checkout-embed');
    var confirmation = document.getElementById('checkout-sheet');
    var activeSheet = embed && !embed.classList.contains('hidden') ? embed
      : confirmation && !confirmation.classList.contains('hidden') ? confirmation : null;
    if (event.key === 'Tab' && activeSheet) {
      var items = Array.prototype.filter.call(
        activeSheet.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'),
        function (item) { return item.getClientRects().length > 0; },
      );
      if (!items.length) {
        event.preventDefault();
        activeSheet.focus();
        return;
      }
      var index = items.indexOf(document.activeElement);
      var next = event.shiftKey ? (index <= 0 ? items.length - 1 : index - 1) : (index < 0 || index === items.length - 1 ? 0 : index + 1);
      if (index < 0 || (event.shiftKey && index === 0) || (!event.shiftKey && index === items.length - 1)) {
        event.preventDefault();
        items[next].focus();
      }
      return;
    }
    if (event.key !== 'Escape') return;
    if (embed && !embed.classList.contains('hidden')) {
      event.preventDefault();
      event.stopPropagation();
      closeEmbed();
    } else if (confirmation && !confirmation.classList.contains('hidden')) {
      event.preventDefault();
      event.stopPropagation();
      closeCheckout();
    }
  });
