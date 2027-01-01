function toggleHomeSelector() {
  const modal = document.getElementById('home-selector-modal');
  const backdrop = document.getElementById('home-selector-backdrop');

  // If it's currently hidden (-translate-y-full)
  if (modal.classList.contains('-translate-y-full')) {
    // Show it
    modal.classList.remove('-translate-y-full');
    modal.classList.add('translate-y-0');

    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    backdrop.classList.add('opacity-100', 'pointer-events-auto');
  } else {
    // Hide it
    modal.classList.remove('translate-y-0');
    modal.classList.add('-translate-y-full');

    backdrop.classList.remove('opacity-100', 'pointer-events-auto');
    backdrop.classList.add('opacity-0', 'pointer-events-none');
  }
}

if (window.NexusSheetGestures) {
  window.NexusSheetGestures.bindTopSheet({
    sheetId: 'home-selector-modal',
    handleId: 'home-selector-handle',
    backdropId: 'home-selector-backdrop',
    isOpen: function () { return document.getElementById('home-selector-modal').classList.contains('translate-y-0'); },
    close: toggleHomeSelector
  });
}

(function () {
  var bar = document.getElementById('discover-jump');
  if (!bar) return;
  bar.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('button[data-jump]') : null;
    if (!btn) return;
    var target = document.querySelector(btn.getAttribute('data-jump'));
    if (!target) return;
    bar.querySelectorAll('button').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    if (typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (bar.scrollWidth > bar.clientWidth && typeof bar.scrollTo === 'function') {
      bar.scrollTo({
        left: Math.max(0, btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2),
        behavior: 'smooth'
      });
    }
  });
})();

(function () {
  var input = document.getElementById('discover-search');
  var clearBtn = document.getElementById('discover-search-clear');
  var emptyMsg = document.getElementById('discover-search-empty');
  if (!input) return;
  function norm(s) { return String(s || '').toLocaleLowerCase('tr').trim(); }
  function apply() {
    var q = norm(input.value);
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', !q);
      clearBtn.classList.toggle('flex', !!q);
    }
    document.getElementById('discover-jump')?.classList.toggle('hidden', !!q);
    var totalShown = 0;
    document.querySelectorAll('.nx-disc-row').forEach(function (row) {
      var shown = 0;
      row.querySelectorAll(':scope > a').forEach(function (card) {
        var hit = !q || norm(card.textContent).indexOf(q) !== -1;
        card.classList.toggle('hidden', !hit);
        if (hit) shown++;
      });
      var heading = row.previousElementSibling;
      row.classList.toggle('hidden', shown === 0);
      if (heading && heading.tagName === 'H3') heading.classList.toggle('hidden', shown === 0);
      totalShown += shown;
    });
    if (emptyMsg) emptyMsg.classList.toggle('hidden', totalShown > 0);
    document.querySelectorAll('.nx-disc-row').forEach(function (row) {
      if (row._nxUpdateDiscDots) row._nxUpdateDiscDots();
    });
  }
  input.addEventListener('input', apply);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && input.value) { e.preventDefault?.(); e.stopPropagation?.(); input.value = ''; apply(); }
  });
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      apply();
      input.focus();
    });
  }
  // bfcache/form restore dolu bir arama bıraktıysa ilk boyada da aynı filtreyi uygula.
  apply();
})();

// Telefonda Discover kartları gerçek bir carousel olarak çalışır: tam genişlik,
// scroll-snap ve dokunulabilir sayfa göstergesi. Masaüstü/tablet gridlerine dokunmaz.
(function () {
  function visibleCards(row) {
    return Array.prototype.filter.call(row.querySelectorAll(':scope > a'), function (card) {
      return !card.classList.contains('hidden');
    });
  }
  function init() {
    document.querySelectorAll('.nx-disc-row').forEach(function (row) {
      if (row._nxDiscDotsReady) return;
      row._nxDiscDotsReady = true;
      var dots = document.createElement('div');
      dots.className = 'nx-disc-dots';
      dots.setAttribute('aria-label', 'Kart sayfaları');
      row.parentNode.insertBefore(dots, row.nextSibling);
      function update() {
        var cards = visibleCards(row);
        var index = 0;
        if (cards.length) {
          var rowLeft = row.getBoundingClientRect().left;
          var best = Infinity;
          cards.forEach(function (card, i) {
            var distance = Math.abs(card.getBoundingClientRect().left - rowLeft);
            if (distance < best) { best = distance; index = i; }
          });
        }
        if (row._nxDiscIndex === index && row._nxDiscCount === cards.length && dots.childElementCount === cards.length) return;
        row._nxDiscIndex = index;
        row._nxDiscCount = cards.length;
        dots.innerHTML = '';
        dots.classList.toggle('hidden', cards.length < 2);
        cards.forEach(function (card, i) {
          var button = document.createElement('button');
          button.type = 'button';
          button.className = i === index ? 'is-active' : '';
          button.setAttribute('aria-label', (i + 1) + '. kart');
          button.setAttribute('aria-pressed', i === index ? 'true' : 'false');
          button.addEventListener('click', function () {
            var left = row.scrollLeft + card.getBoundingClientRect().left - row.getBoundingClientRect().left;
            if (typeof row.scrollTo === 'function') row.scrollTo({ left: left, behavior: 'smooth' });
            else row.scrollLeft = left;
          });
          dots.appendChild(button);
        });
      }
      row._nxUpdateDiscDots = update;
      row.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
    document.querySelector('[data-purpose="home-selector"]').addEventListener('click', toggleHomeSelector);
    document.getElementById('home-selector-backdrop').addEventListener('click', toggleHomeSelector);
    document.getElementById('home-selector-close').addEventListener('click', toggleHomeSelector);
    document.getElementById('home-selector-active').addEventListener('click', toggleHomeSelector);
