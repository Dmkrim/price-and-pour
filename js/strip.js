/* HiProgress product strip: same style as Promotion Warfare. One strip at the very bottom of every screen.
   - random products, new ones on every screen and every 10 seconds, with a 3D flip
   - slim during a day; taps are ignored for half a second after the player touches the game
   - no internet: pictures seen before come from the app cache; others show a HiProgress tile */
(function () {
  'use strict';
  var D = window.HP_PRODUCTS, el, timer = 0, bag = [], shown = {}, lastTouch = 0;
  if (!D || !D.list || !D.list.length) { window.Strip = { init: function () {}, refresh: function () {}, slim: function () {}, touched: function () {} }; return; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function next() {
    if (!bag.length) { bag = D.list.map(function (_, i) { return i; }); for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; } }
    for (var k = 0; k < bag.length; k++) if (!shown[bag[k]]) return bag.splice(k, 1)[0];
    return bag.shift();
  }
  function build() {
    var n = el.clientWidth >= 370 ? 3 : 2; if (el.getAttribute('data-n') == n) return;
    var h = '<a class="hp-ad" href="' + D.site + '" target="_blank" rel="noopener noreferrer" aria-label="Ad: HiProgress products"><b>Ad</b></a>';
    for (var i = 0; i < n; i++) h += '<a class="hp-card" target="_blank" rel="noopener noreferrer"></a>';
    el.innerHTML = h; el.setAttribute('data-n', n); el.classList.toggle('hp-3', n === 3);
  }
  function fill(a, p) {
    a.href = D.site + p[1] + '.html'; a.setAttribute('aria-label', 'Ad: ' + p[0] + ' (HiProgress)');
    a.innerHTML = '<i class="hp-pic"><img alt="" referrerpolicy="no-referrer" src="' + D.img + p[2] + '"></i><span>' + esc(p[0]) + '</span>';
    a.querySelector('img').onerror = function () { this.remove(); };
  }
  function render(animate) {
    if (!el) return; build(); var before = shown; shown = {};
    Object.keys(before).forEach(function (k) { shown[k] = 1; });
    var now = {};
    [].forEach.call(el.querySelectorAll('.hp-card'), function (a, i) {
      var k = next(), p = D.list[k]; shown[k] = 1; now[k] = 1;
      if (!animate || !a.innerHTML) { fill(a, p); return; }
      setTimeout(function () { a.classList.remove('in'); a.classList.add('out'); setTimeout(function () { fill(a, p); a.classList.remove('out'); a.classList.add('in'); }, 430); }, i * 160);
    });
    shown = now;
  }
  function restart() { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) render(true); }, 10000); }
  window.Strip = {
    init: function () {
      el = document.getElementById('hp-strip'); render(false); restart();
      el.addEventListener('click', function (e) { if (Date.now() - lastTouch < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
      var rw = 0; window.addEventListener('resize', function () { clearTimeout(rw); rw = setTimeout(function () { var w = el.getAttribute('data-n'); build(); if (w !== el.getAttribute('data-n')) render(false); }, 300); });
    },
    refresh: function () { render(true); restart(); },
    slim: function (b) { document.documentElement.classList.toggle('slim', b); },
    touched: function () { lastTouch = Date.now(); }
  };
})();
