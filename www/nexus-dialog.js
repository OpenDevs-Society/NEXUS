/**
 * NEXUS — ortak uyarı penceresi (masaüstü ve mobil). Tarayıcının alert/toast'u yerine
 * ekranın ortasında, uygulamanın görünümüyle uyumlu bir kart açar.
 * Kullanım: nexusDialog({ title, message, primary: { label, onClick }, secondary: { label, onClick } })
 */
(function () {
  if (window.nexusDialog) return;

  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">';
  var ICONS = {
    info: SVG + '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg>',
    language: SVG + '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/></svg>',
    temperature: SVG + '<path d="M14 14.76V5a2 2 0 0 0-4 0v9.76a4 4 0 1 0 4 0z"/></svg>',
    warning: SVG + '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
    check: SVG + '<path d="M20 6 9 17l-5-5"/></svg>'
  };

  var STYLE_ID = 'nx-dialog-style';
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent =
      '.nx-dlg-back{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'background:rgba(15,23,42,.45);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:nxDlgFade .18s ease-out}' +
      '.nx-dlg{width:min(92vw,380px);border-radius:24px;padding:24px 22px 18px;background:#fff;color:#0f172a;' +
      'box-shadow:0 24px 60px -20px rgba(15,23,42,.45);animation:nxDlgPop .22s cubic-bezier(.2,.9,.3,1.2)}' +
      'html.dark .nx-dlg,html[data-theme="dark"] .nx-dlg{background:#1e293b;color:#f1f5f9}' +
      '.nx-dlg{text-align:center}' +
      '.nx-dlg-head{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 6px}' +
      '.nx-dlg-ico{display:inline-flex;flex:none;width:20px;height:20px;color:var(--nx-accent,#4C7DFF)}' +
      'html.dark .nx-dlg-ico{color:#8fb0ff}' +
      '.nx-dlg-ico svg{width:20px;height:20px}' +
      '.nx-dlg-title{font-size:18px;font-weight:800;letter-spacing:-.01em;margin:0}' +
      '.nx-dlg-msg{font-size:14.5px;line-height:1.5;color:#64748b;margin:0 0 20px}' +
      'html.dark .nx-dlg-msg{color:#94a3b8}' +
      '.nx-dlg-actions{display:flex;flex-direction:column;gap:8px}' +
      '.nx-dlg-btn{width:100%;min-height:48px;border-radius:14px;border:0;font-size:15px;font-weight:700;cursor:pointer;transition:transform .15s ease}' +
      '.nx-dlg-btn:active{transform:scale(.98)}' +
      '.nx-dlg-primary{color:#fff;background:linear-gradient(135deg,var(--nx-accent-dark-text,#6f9bff),var(--nx-accent,#4C7DFF) 60%,var(--nx-accent-grad-end,#8b7bff));box-shadow:0 12px 24px -12px rgba(var(--nx-accent-rgbc,76,125,255),.75)}' +
      '.nx-dlg-secondary{background:transparent;color:#64748b}' +
      '.nx-dlg-input{width:100%;box-sizing:border-box;min-height:48px;margin:0 0 16px;padding:0 14px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;font:600 15px/1.2 Inter,system-ui,sans-serif}' +
      'html.dark .nx-dlg-input,html[data-theme="dark"] .nx-dlg-input{background:#0f172a;border-color:#334155;color:#f1f5f9}' +
      '.nx-dlg-list{display:flex;flex-direction:column;gap:8px;margin:0 0 16px}' +
      '.nx-dlg-opt{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;padding:0 16px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;font-size:15px;font-weight:600;cursor:pointer;text-align:left}' +
      'html.dark .nx-dlg-opt,html[data-theme="dark"] .nx-dlg-opt{background:#0f172a;border-color:#334155;color:#f1f5f9}' +
      '.nx-dlg-opt.is-selected{border-color:var(--nx-accent,#4C7DFF);box-shadow:0 0 0 1px var(--nx-accent,#4C7DFF) inset;color:var(--nx-accent-press,#3F6FFF)}' +
      '.nx-dlg-opt i{font-style:normal;font-weight:800;color:var(--nx-accent,#4C7DFF)}' +
      '@keyframes nxDlgFade{from{opacity:0}to{opacity:1}}' +
      '@keyframes nxDlgPop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}' +
      '.nx-cp-dlg{width:min(94vw,420px);max-height:92dvh;overflow-y:auto;text-align:left;padding:20px 20px 18px}' +
      '.nx-cp-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}' +
      '.nx-cp-top .nx-dlg-head{margin:0;justify-content:flex-start}' +
      '.nx-cp-x{width:40px;height:40px;border-radius:9999px;border:0;background:transparent;color:#64748b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}' +
      'html.dark .nx-cp-x{color:#94a3b8}' +
      '.nx-cp-preview{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid rgba(148,163,184,.24);background:#f8fafc;margin-bottom:14px}' +
      'html.dark .nx-cp-preview{background:#0f172a;border-color:#334155}' +
      '.nx-cp-prev-pill{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:9999px;color:#fff;font:800 13px/1 Inter,sans-serif;box-shadow:0 8px 18px -8px rgba(15,23,42,.4)}' +
      '.nx-cp-prev-chip{padding:6px 10px;border-radius:10px;font:700 12px/1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.03em}' +
      '.nx-cp-sat{position:relative;width:100%;height:152px;border-radius:16px;cursor:crosshair;touch-action:none;margin-bottom:12px;box-shadow:inset 0 0 0 1px rgba(15,23,42,.1)}' +
      '.nx-cp-sat-bg{position:absolute;inset:0;border-radius:16px;overflow:hidden;pointer-events:none}' +
      '.nx-cp-sat-w,.nx-cp-sat-b{position:absolute;inset:0;pointer-events:none}' +
      '.nx-cp-sat-w{background:linear-gradient(to right,#fff,rgba(255,255,255,0))}' +
      '.nx-cp-sat-b{background:linear-gradient(to top,#000,rgba(0,0,0,0))}' +
      '.nx-cp-thumb{position:absolute;width:20px;height:20px;border-radius:9999px;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45),inset 0 0 0 1px rgba(0,0,0,.25);transform:translate(-50%,-50%);pointer-events:none}' +
      '.nx-cp-hue{position:relative;height:32px;display:flex;align-items:center;cursor:pointer;touch-action:none;margin-bottom:14px}' +
      '.nx-cp-hue-track{width:100%;height:14px;border-radius:9999px;background:linear-gradient(90deg,#ff0000 0%,#ffff00 17%,#00ff00 33%,#00ffff 50%,#0000ff 67%,#ff00ff 83%,#ff0000 100%);box-shadow:inset 0 0 0 1px rgba(15,23,42,.12)}' +
      '.nx-cp-hue-thumb{position:absolute;width:22px;height:22px;border-radius:9999px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);transform:translateX(-50%);pointer-events:none}' +
      '.nx-cp-swatches{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:14px}' +
      '.nx-cp-sw{height:38px;border-radius:12px;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:inset 0 0 0 1px rgba(15,23,42,.1);transition:transform .12s ease}' +
      '.nx-cp-sw:active{transform:scale(.94)}' +
      '.nx-cp-sw.is-on{box-shadow:0 0 0 2.5px #fff,0 0 0 4.5px currentColor}' +
      'html.dark .nx-cp-sw.is-on{box-shadow:0 0 0 2.5px #1e293b,0 0 0 4.5px currentColor}' +
      '.nx-cp-hex-row{display:flex;align-items:center;gap:10px;margin-bottom:16px;padding:6px 12px;border-radius:14px;border:1px solid #e2e8f0;background:#f8fafc}' +
      'html.dark .nx-cp-hex-row{background:#0f172a;border-color:#334155}' +
      '.nx-cp-dot{width:24px;height:24px;border-radius:8px;flex:none;box-shadow:inset 0 0 0 1px rgba(15,23,42,.12)}' +
      '.nx-cp-hex-lbl{font:700 12px/1 ui-monospace,monospace;color:#64748b}' +
      '.nx-cp-hex{flex:1;min-width:0;min-height:36px;border:0;background:transparent;color:#0f172a;font:700 15px/1 ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;outline:none;box-shadow:none !important}' +
      'html.dark .nx-cp-hex{color:#f8fafc}' +
      '.nx-cp-acts{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '@media(pointer:coarse){.nx-cp-sw{height:44px}.nx-cp-hue{height:44px}.nx-cp-x{width:44px;height:44px}}';
    document.head.appendChild(s);
  }

  function close(back) {
    if (back && back.parentNode) back.parentNode.removeChild(back);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('keydown', trapTab, true);
    // Odak, pencereyi açan öğeye döner: klavye/ekran okuyucu kullanıcısı yerini
    // kaybetmez. Açan öğe arada kaldırıldıysa sessizce geçilir.
    try {
      if (back && back.__nxFocusReturn && document.contains(back.__nxFocusReturn) && typeof back.__nxFocusReturn.focus === 'function') back.__nxFocusReturn.focus();
    } catch (e) {}
  }
  var current = null;
  function onKey(e) {
    if (e.key === 'Escape' && current) {
      // Ortak katman bu tuşu sahiplenir: yayılımı durdurmadan bırakırsak theme.js'in
      // genel "geri" davranışı (history.back) aynı Escape'de sayfayı uzaklaştırır.
      e.stopPropagation();
      close(current);
      current = null;
    }
  }
  // Sekme döngüsü: odak diyalogda kalır (aria-modal doğru çalışsın).
  function trapTab(e) {
    if (e.key !== 'Tab' || !current) return;
    var card = current.querySelector('.nx-dlg');
    if (!card) return;
    var focusables = card.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !card.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  window.nexusDialog = function (opts) {
    opts = opts || {};
    injectStyle();
    if (current) { close(current); current = null; }

    var back = document.createElement('div');
    back.className = 'nx-dlg-back';
    // Bozucu işlemler (silme, ayrılma) alertdialog rolü alır: ekran okuyucu ciddiyeti
    // böyle anlar. Görsel görünüm aynı kalır.
    back.setAttribute('role', opts.destructive ? 'alertdialog' : 'dialog');
    back.setAttribute('aria-modal', 'true');
    back.__nxFocusReturn = document.activeElement;

    var card = document.createElement('div');
    card.className = 'nx-dlg';

    // Simge diyaloğun içeriğine göre seçilir (ör. dil, sıcaklık, uyarı); verilmezse nötr bilgi simgesi.
    // Başlık satırı: küçük, kutusuz simge + başlık. Aynı yerleşim tüm diyaloglarda geçerli.
    var head = document.createElement('div');
    head.className = 'nx-dlg-head';
    var ico = document.createElement('span');
    ico.className = 'nx-dlg-ico';
    ico.setAttribute('aria-hidden', 'true');
    ico.innerHTML = ICONS[opts.icon] || ICONS.info;
    head.appendChild(ico);

    var title = document.createElement('h2');
    title.className = 'nx-dlg-title';
    title.id = 'nx-dlg-title';
    title.textContent = opts.title || 'NEXUS';
    head.appendChild(title);
    card.appendChild(head);
    back.setAttribute('aria-labelledby', 'nx-dlg-title');

    if (opts.message) {
      var msg = document.createElement('p');
      msg.className = 'nx-dlg-msg';
      msg.textContent = opts.message;
      card.appendChild(msg);
    }

    var field = null;
    if (opts.input) {
      field = document.createElement('input');
      field.className = 'nx-dlg-input';
      field.type = 'text';
      field.maxLength = opts.input.maxLength || 60;
      field.placeholder = opts.input.placeholder || '';
      field.value = opts.input.value || '';
      field.setAttribute('aria-label', opts.title || 'NEXUS');
      card.appendChild(field);
    }

    var actions = document.createElement('div');
    actions.className = 'nx-dlg-actions';

    function button(cfg, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nx-dlg-btn ' + cls;
      b.textContent = cfg.label || 'Tamam';
      b.addEventListener('click', function () {
        var value = field ? field.value : undefined;
        close(back);
        current = null;
        if (typeof cfg.onClick === 'function') cfg.onClick(value);
      });
      return b;
    }
    // Seçenek listesi: her satır bir seçenek; seçilince onSelect(value) çağrılır ve pencere kapanır.
    if (Array.isArray(opts.options)) {
      var list = document.createElement('div');
      list.className = 'nx-dlg-list';
      opts.options.forEach(function (o) {
        var row = document.createElement('button');
        row.type = 'button';
        row.className = 'nx-dlg-opt' + (o.selected ? ' is-selected' : '');
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', o.selected ? 'true' : 'false');
        row.innerHTML = '<span></span><i aria-hidden="true">' + (o.selected ? '✓' : '') + '</i>';
        row.firstChild.textContent = o.label;
        row.addEventListener('click', function () {
          close(back);
          current = null;
          if (typeof opts.onSelect === 'function') opts.onSelect(o.value);
        });
        list.appendChild(row);
      });
      card.appendChild(list);
    }
    if (opts.primary) actions.appendChild(button(opts.primary, 'nx-dlg-primary'));
    if (opts.secondary) actions.appendChild(button(opts.secondary, 'nx-dlg-secondary'));
    if (Array.isArray(opts.options) && !opts.secondary) actions.appendChild(button({ label: 'Vazgeç' }, 'nx-dlg-secondary'));
    if (!opts.primary && !opts.secondary && !Array.isArray(opts.options)) actions.appendChild(button({ label: 'Tamam' }, 'nx-dlg-primary'));
    card.appendChild(actions);

    back.appendChild(card);
    back.addEventListener('click', function (e) {
      if (e.target === back) { close(back); current = null; }
    });
    document.body.appendChild(back);
    document.addEventListener('keydown', onKey);
    if (field && opts.primary) {
      field.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var primary = actions.querySelector('.nx-dlg-primary');
        if (primary) primary.click();
      });
    }
    current = back;
    document.addEventListener('keydown', trapTab, true);
    if (field) { field.focus(); field.select(); }
    else { var first = actions.querySelector('button'); if (first) first.focus(); }
    // Diyalog içeriği ekran okuyucuya da duyurulur: modal, bazı okuyucularda rol
    // etiketiyle yetinir; başlık + mesajı açıkça söylemek her ortamda çalışır.
    if (window.nexusAnnounce) window.nexusAnnounce((opts.title || '') + (opts.message ? ' — ' + opts.message : ''), { tone: opts.destructive ? 'error' : 'status' });
    return back;
  };

  // Özel NEXUS Renk Paleti: işletim sistemi <input type="color"> açılır penceresi yerine uygulama içi spektrum, ton ve hazır palet sunar.
  window.nexusOpenColorPicker = function (opts) {
    opts = opts || {};
    injectStyle();
    if (current) close(current);
    previousFocus = document.activeElement;

    function normHex(h) {
      var m = /^#?([0-9a-f]{6})$/i.exec(String(h || '').trim());
      return m ? ('#' + m[1].toLowerCase()) : '#4c7dff';
    }
    function hexToHsv(hex) {
      var n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
      var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      var h = 0, s = max === 0 ? 0 : d / max, v = max;
      if (d !== 0) {
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
        h *= 60;
      }
      return { h: h, s: s, v: v };
    }
    function hsvToHex(h, s, v) {
      h = ((h % 360) + 360) % 360;
      var c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c, r = 0, g = 0, b = 0;
      if (h < 60) { r = c; g = x; }
      else if (h < 120) { r = x; g = c; }
      else if (h < 180) { g = c; b = x; }
      else if (h < 240) { g = x; b = c; }
      else if (h < 300) { r = x; b = c; }
      else { r = c; b = x; }
      var toHex = function (k) { return Math.round((k + m) * 255).toString(16).padStart(2, '0'); };
      return '#' + toHex(r) + toHex(g) + toHex(b);
    }
    function safeAccent(hex) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      var lum = function (cr, cg, cb) {
        var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
        return 0.2126 * f(cr) + 0.7152 * f(cg) + 0.0722 * f(cb);
      };
      for (var i = 0; i < 20 && lum(r, g, b) > 0.30; i++) { r = Math.round(r * 0.92); g = Math.round(g * 0.92); b = Math.round(b * 0.92); }
      return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
    }

    var state = hexToHsv(normHex(opts.value));
    var PALETTE = ['#4c7dff', '#2563eb', '#7c5cfc', '#9333ea', '#d6336c', '#e11d48', '#d9531e', '#d97706', '#12906b', '#059669', '#0e8a9a', '#0284c7'];

    var back = document.createElement('div');
    back.className = 'nx-dlg-back';
    var card = document.createElement('div');
    card.className = 'nx-dlg nx-cp-dlg';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', opts.title || 'Özel renk seç');

    var top = document.createElement('div');
    top.className = 'nx-cp-top';
    var head = document.createElement('div');
    head.className = 'nx-dlg-head';
    var hTitle = document.createElement('h2');
    hTitle.className = 'nx-dlg-title';
    hTitle.textContent = opts.title || 'Özel renk seç';
    head.appendChild(hTitle);
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'nx-cp-x';
    closeBtn.setAttribute('aria-label', 'Vazgeç');
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
    closeBtn.onclick = function () { close(back); current = null; };
    top.appendChild(head);
    top.appendChild(closeBtn);
    card.appendChild(top);

    var preview = document.createElement('div');
    preview.className = 'nx-cp-preview';
    var pill = document.createElement('span');
    pill.className = 'nx-cp-prev-pill';
    pill.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1.5 3.3A1.6 1.6 0 0 1 12 22z"/></svg><span>NEXUS</span>';
    var chip = document.createElement('span');
    chip.className = 'nx-cp-prev-chip';
    preview.appendChild(pill);
    preview.appendChild(chip);
    card.appendChild(preview);

    var sat = document.createElement('div');
    sat.className = 'nx-cp-sat';
    var satBg = document.createElement('div');
    satBg.className = 'nx-cp-sat-bg';
    satBg.innerHTML = '<div class="nx-cp-sat-w"></div><div class="nx-cp-sat-b"></div>';
    sat.appendChild(satBg);
    var satThumb = document.createElement('div');
    satThumb.className = 'nx-cp-thumb';
    sat.appendChild(satThumb);
    card.appendChild(sat);

    var hue = document.createElement('div');
    hue.className = 'nx-cp-hue';
    hue.setAttribute('role', 'slider');
    hue.setAttribute('tabindex', '0');
    hue.setAttribute('aria-label', 'HEX');
    hue.setAttribute('aria-valuemin', '0');
    hue.setAttribute('aria-valuemax', '360');
    hue.innerHTML = '<div class="nx-cp-hue-track"></div>';
    var hueThumb = document.createElement('div');
    hueThumb.className = 'nx-cp-hue-thumb';
    hue.appendChild(hueThumb);
    card.appendChild(hue);

    var swWrap = document.createElement('div');
    swWrap.className = 'nx-cp-swatches';
    var swBtns = PALETTE.map(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nx-cp-sw';
      b.style.background = c;
      b.style.color = c;
      b.setAttribute('aria-label', c.toUpperCase());
      b.onclick = function () {
        state = hexToHsv(c);
        syncUi(c);
      };
      swWrap.appendChild(b);
      return { hex: c, el: b };
    });
    card.appendChild(swWrap);

    var hexRow = document.createElement('div');
    hexRow.className = 'nx-cp-hex-row';
    var dot = document.createElement('span');
    dot.className = 'nx-cp-dot';
    var hexLbl = document.createElement('span');
    hexLbl.className = 'nx-cp-hex-lbl';
    hexLbl.textContent = 'HEX';
    var hexInp = document.createElement('input');
    hexInp.type = 'text';
    hexInp.className = 'nx-cp-hex';
    hexInp.maxLength = 7;
    hexInp.setAttribute('aria-label', 'HEX');
    hexRow.appendChild(dot);
    hexRow.appendChild(hexLbl);
    hexRow.appendChild(hexInp);
    card.appendChild(hexRow);

    var acts = document.createElement('div');
    acts.className = 'nx-cp-acts';
    var cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'nx-dlg-btn nx-dlg-secondary';
    cancelBtn.textContent = 'Vazgeç';
    cancelBtn.onclick = function () { close(back); current = null; };
    var okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'nx-dlg-btn nx-dlg-primary';
    okBtn.textContent = 'Tamam';
    okBtn.onclick = function () {
      var picked = hsvToHex(state.h, state.s, state.v);
      close(back);
      current = null;
      if (typeof opts.onSelect === 'function') opts.onSelect(picked);
    };
    acts.appendChild(cancelBtn);
    acts.appendChild(okBtn);
    card.appendChild(acts);

    function syncUi(overrideHex) {
      var hex = overrideHex ? normHex(overrideHex) : hsvToHex(state.h, state.s, state.v);
      var uiHex = opts.showContrastPreview ? safeAccent(hex) : hex;
      var hueCss = 'hsl(' + Math.round(state.h) + ', 100%, 50%)';
      satBg.style.background = hueCss;
      satThumb.style.left = Math.round(state.s * 100) + '%';
      satThumb.style.top = Math.round((1 - state.v) * 100) + '%';
      satThumb.style.background = hex;
      hueThumb.style.left = Math.max(2, Math.min(98, (state.h / 360) * 100)) + '%';
      hueThumb.style.background = hueCss;
      hue.setAttribute('aria-valuenow', String(Math.round(state.h)));
      dot.style.background = hex;
      pill.style.background = uiHex;
      chip.textContent = uiHex.toUpperCase();
      chip.style.background = uiHex + '1a';
      chip.style.color = uiHex;
      okBtn.style.background = uiHex;
      if (document.activeElement !== hexInp) hexInp.value = hex.toUpperCase();
      swBtns.forEach(function (it) {
        var active = it.hex === hex;
        it.el.classList.toggle('is-on', active);
        it.el.innerHTML = active ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' : '';
      });
    }

    function bindDrag(el, update) {
      el.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
        update(e);
        var move = function (ev) { update(ev); };
        var up = function () {
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
          document.removeEventListener('pointercancel', up);
        };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
        document.addEventListener('pointercancel', up);
      });
    }
    bindDrag(sat, function (e) {
      var r = sat.getBoundingClientRect();
      state.s = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1)));
      state.v = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / (r.height || 1)));
      syncUi();
    });
    bindDrag(hue, function (e) {
      var r = hue.getBoundingClientRect();
      state.h = Math.max(0, Math.min(359, ((e.clientX - r.left) / (r.width || 1)) * 360));
      syncUi();
    });
    hue.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); state.h = (state.h + 10) % 360; syncUi(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); state.h = (state.h + 350) % 360; syncUi(); }
    });
    hexInp.addEventListener('input', function () {
      var m = /^#?([0-9a-f]{6})$/i.exec(hexInp.value.trim());
      if (!m) return;
      var parsed = '#' + m[1].toLowerCase();
      state = hexToHsv(parsed);
      syncUi(parsed);
    });
    hexInp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); okBtn.click(); }
    });

    syncUi();
    back.appendChild(card);
    back.addEventListener('click', function (e) { if (e.target === back) { close(back); current = null; } });
    document.body.appendChild(back);
    document.addEventListener('keydown', onKey);
    current = back;
    document.addEventListener('keydown', trapTab, true);
    okBtn.focus();
    return back;
  };
})();
