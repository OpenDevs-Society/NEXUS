(function () {
  var back = document.getElementById("services-back-link");
  if (back) {
    back.addEventListener("click", function (event) {
      event.preventDefault();
      if (window.history.length > 1) window.history.back();
      else window.location.href = back.getAttribute("href") || "nexus-home.html";
    });
  }
})();

// Hiçbir hizmet "bağlıymış" gibi gösterilmez: durum, gerçek eklenmiş cihazlardan ve bu uygulamanın
    // gerçek yeteneklerinden (nexusLan) okunur. Çalışmayan hizmetler listeye hiç konmaz.
    // Eski sürümde yerel olarak kaydedilmiş sahte "bağlı" durumu temizlenir.
    try { nexusSetItem('nexusConnectedServices', '[]'); } catch (e) {}

    var CATEGORIES = [
      {
        title: ['Cihaz Bağlantıları', 'Device Connections'],
        items: [
          { icon: 'house', title: ['Home Assistant', 'Home Assistant'], desc: ['Kendi sunucundaki cihazlar', 'Devices on your own server'], protocol: 'homeassistant', need: 'lan' },
          { icon: 'lightbulb', title: ['Philips Hue', 'Philips Hue'], desc: ['Hue köprüsüne bağlı ışıklar', 'Lights on a Hue bridge'], protocol: 'hue', need: 'lan' }
        ]
      },
      {
        title: ['AI Konnektörleri', 'AI Connectors'],
        items: [
          { icon: 'sparkles', title: ['NEXUS Asistan', 'NEXUS Assistant'], desc: ['Uygulama içinde sohbet et', 'Chat inside the app'], ready: true, href: 'nexus-chat.html', cta: ['Aç', 'Open'] }
        ]
      }
    ];

    function L(pair) { return nexusT(pair[0], pair[1]); }
    function el(tag, cls, text) {
      var node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    }
    function paired() {
      try { var d = JSON.parse(nexusGetItem('nexusPairedDevices') || '[]'); return Array.isArray(d) ? d : []; } catch (e) { return []; }
    }
    function countFor(protocol) {
      return paired().filter(function (d) { return d && d.protocol === protocol; }).length;
    }
    function hasPlus() {
      try { return !!nexusGetItem('nexusPlusPlan'); } catch (e) { return false; }
    }
    function available(need) {
      var lan = window.nexusLan;
      if (!lan) return false;
      var secure = lan.hasSecure ? lan.hasSecure() : {};
      if (need === 'mqtt') return !!secure.mqtt;
      if (need === 'tuya') return !!secure.tuya;
      if (need === 'tapo') return !!secure.tapo;
      return !!(lan.usingNativeTransport && lan.usingNativeTransport());
    }

    function pill(text, cls) {
      return el('span', 'flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ' + cls, text);
    }

    function rowFor(item) {
      var wrapTag = item.href ? 'a' : 'article';
      var row = el(wrapTag, 'bg-white rounded-2xl menu-container-shadow p-4 flex items-center justify-between gap-3' + (item.href ? ' active:bg-slate-50 transition-colors' : ''));
      if (item.href) row.href = item.href;
      var left = el('div', 'flex items-center gap-4 min-w-0');
      var ic = el('div', 'w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 flex-shrink-0');
      var i = document.createElement('i');
      i.className = 'w-6 h-6';
      i.setAttribute('data-lucide', item.icon);
      ic.appendChild(i);
      var text = el('div', 'min-w-0');
      text.appendChild(el('h2', 'font-bold leading-tight', L(item.title)));
      var sub = L(item.desc);
      var subColor = 'text-slate-400';
      var badge;
      if (item.ready) {
        badge = pill(L(item.cta || ['Hazır', 'Ready']), 'bg-[#4C7DFF]/10 text-[#4C7DFF]');
      } else {
        var n = countFor(item.protocol);
        if (n > 0) {
          sub = (n === 1
            ? (window.nexusT ? nexusT('{0} cihaz bağlı', '{0} device connected') : '{0} cihaz bağlı')
            : (window.nexusT ? nexusT('{0} cihaz bağlı', '{0} devices connected') : '{0} cihaz bağlı')
          ).replace('{0}', String(n));
          subColor = 'text-emerald-600';
          badge = pill(nexusT('Bağlı', 'Connected'), 'bg-emerald-50 text-emerald-600');
        } else if (item.protocol === 'homeassistant' || available(item.need)) {
          sub = item.protocol === 'homeassistant'
            ? nexusT('Sunucu adresi ve erişim jetonu ile ücretsiz bağlan.', 'Connect free with your server address and access token.')
            : nexusT('Henüz bağlı cihaz yok. Cihaz Ekle ağını tarayınca bulur.', 'No connected devices yet. Add Device finds them while scanning your network.');
          badge = pill(nexusT('Ekle', 'Add'), 'bg-[#4C7DFF]/10 text-[#4C7DFF]');
          row = rewrap(row, item.protocol === 'homeassistant' ? 'nexus-pair.html#ha-direct-section' : 'nexus-pair.html');
        } else {
          // Desteklenmeyen platformda "Kullanılamıyor" satırı gösterilmez.
          return null;
        }
      }
      text.appendChild(el('p', 'text-xs mt-0.5 ' + subColor, sub));
      left.appendChild(ic);
      left.appendChild(text);
      row.appendChild(left);
      row.appendChild(badge);
      return row;
    }

    // Bağlantılı olmayan bir <article> satırını bağlantıya çevirir (aynı sınıflar, aynı içerik sırası).
    function rewrap(row, href) {
      var a = el('a', row.className + ' active:bg-slate-50 transition-colors');
      a.href = href;
      return a;
    }

    function render() {
      var root = document.getElementById('services-root');
      root.innerHTML = '';
      CATEGORIES.forEach(function (cat) {
        var rows = [];
        cat.items.forEach(function (item) {
          var row = rowFor(item);
          if (row) rows.push(row);
        });
        if (!rows.length) return;
        root.appendChild(el('h3', 'text-lg font-bold mt-6 mb-3', L(cat.title)));
        var list = el('section', 'space-y-3');
        rows.forEach(function (r) { list.appendChild(r); });
        root.appendChild(list);
      });
      lucide.createIcons();
    }

    render();
    window.addEventListener('pageshow', render);
