/* Price & Pour - screens and game flow. Numbers come from engine.js, texts from texts.js, pictures from world3d.js */
(function () {
  'use strict';
  var E = Engine, W = World, T = TEXTS, M = E.money, $ = function (s) { return document.querySelector(s); };
  var KEY = 'pricepour1', S = load(), G = null, screen = '', fast = 1, paused = false, frame = 0, guard = false, SKN = { cost: 'Cost', demand: 'Demand', stock: 'Stock', ads: 'Advertising', comp: 'Competition' };
  function fresh() { return { day: 1, stars: {}, best: {}, tries: {}, cash: 20, rep: 50, skill: { cost: 0, demand: 0, stock: 0, ads: 0, comp: 0 }, cards: [], cases: {}, snd: 1, mus: 1, vib: 1, name: '', av: 0, all: 0, seen: {} }; }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.day) return Object.assign(fresh(), s); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function ic(n, z, cls) { return '<i class="ic ' + (cls || '') + '" style="--z:' + (z || 34) + 'px;background-image:url(icons3d/' + n + '.webp)"></i>'; }
  function btn(id, txt, cls, icon) { return '<button class="b ' + (cls || '') + '" data-a="' + id + '">' + (icon ? ic(icon, 28) : '') + '<span>' + txt + '</span></button>'; }
  function stars(n, z) { var h = ''; for (var i = 0; i < 3; i++) h += ic(i < n ? 'star' : 'starOff', z, 'still'); return h; }
  function total() { return Object.keys(S.stars).reduce(function (a, k) { return a + S.stars[k]; }, 0); }
  function top() { $('#cash').textContent = M(S.cash); $('#tstars').textContent = total(); }
  function ui(h, cls) { var u = $('#ui'); u.className = cls || ''; u.innerHTML = h; u.scrollTop = 0; return u; }
  function pop(w, big) { var p = document.createElement('div'); p.className = 'pop' + (big ? ' big' : '') + (screen === 'result' ? ' hi' : ''); p.textContent = w; $('#fx').appendChild(p); setTimeout(function () { p.remove(); }, big ? 2100 : 1250); }
  function modal(h, cls) { var m = $('#modal'); m.innerHTML = '<div class="card3 ' + (cls || '') + '">' + h + '</div>'; m.hidden = false; Snd.play('whoosh'); }
  function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
  function toast(t) { var o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { o.classList.remove('on'); }, 2600); }
  var A = {}; /* actions of buttons */

  /* ---------- screens ---------- */
  function go(name, cls) {
    var was = screen; screen = name; paused = false; closeModal(); $('#labels').innerHTML = $('#fx').innerHTML = ''; W.coin(null);
    var play = ['morning', 'guess', 'day', 'evening', 'crowd', 'result', 'case', 'compare'].indexOf(name) >= 0;
    document.documentElement.classList.toggle('play', play); Strip.slim(name === 'day'); if (was && was !== name) Strip.refresh();
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.a === name); });
    if (name !== 'home') guardOn(); W.resize();
  }
  function flat(name, title, icon, h) { go(name); ui('<div class="page"><h1>' + ic(icon, 46) + '<span>' + title + '</span></h1>' + h + '</div>', 'cover'); }
  A.home = function () {
    go('home'); W.crowdLine.close(); W.towers.hide(); W.D.clear(); W.place(S.day > 10 ? 2 : 1); W.setWeather('sunny'); W.props({}); W.time(.3); W.mode('menu'); W.ads(false); W.cups(24); Snd.song(S.day > 10 ? 1 : 0);
    var d = Math.min(S.day, 20);
    ui('<div id="coin"></div><div class="homeb"><button class="play3" data-a="play">' + ic('play', 46) + '<span>Play<small>' + (S.day > 20 ? 'All 20 days done' : 'Day ' + d + ': ' + T.days[d - 1][0]) + '</small></span></button><div class="row">' + btn('how', 'How to play', 'mini', 'quest') + btn('settings', 'Settings', 'mini', 'gear') + '</div></div>', 'home');
    W.pad(190, 0); setTimeout(coinRect, 30);
  };
  function coinRect() { var c = $('#coin'); if (!c || screen !== 'home') return; var a = c.getBoundingClientRect(), b = $('#stage').getBoundingClientRect(); W.coin({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }); }
  A.play = function () { if (S.day > 20) return A.map(); day(S.day); };
  A.map = function () {
    var h = ''; [0, 1].forEach(function (l) {
      h += '<div class="loc"><img src="img/loc' + (l + 1) + '.webp" alt=""><b>' + (l + 1) + '. ' + T.loc[l] + '</b><div class="days">';
      for (var i = l * 10 + 1; i <= l * 10 + 10; i++) { var ok = i <= S.day || S.all; h += '<button class="dn' + (ok ? '' : ' off') + (i === S.day ? ' cur' : '') + (LEVELS[i - 1].boss ? ' boss' : '') + '" data-a="day" data-v="' + i + '" aria-label="Day ' + i + (ok ? '' : ', locked') + '">' + (LEVELS[i - 1].boss ? ic('rocco', 34) : ok ? '<em>' + i + '</em>' : ic('lock', 26, 'still')) + '<span>' + (ok ? stars(S.stars[i] || 0, 13) : '') + '</span></button>'; }
      h += '</div></div>';
    });
    h += '<h2>Next places</h2><div class="soon">'; for (var k = 2; k < 10; k++) h += '<div>' + ic('lock', 30, 'still') + '<span>' + (k + 1) + '. ' + T.loc[k] + '</span></div>'; h += '</div><p class="note">Days 21 to 100 open in version V02.</p>';
    flat('map', 'City map', 'map', h);
  };
  A.day = function (v) { v = +v; if (v > S.day && !S.all) { toast('Finish day ' + S.day + ' first.'); return; } day(v); };
  function soon(n, t, i, x) { flat(n, t, i, '<div class="panel center">' + ic(i, 130) + '<h2>Opens in version V03</h2><p>' + x + '</p></div>'); }
  A.daily = function () { soon('daily', 'Daily', 'daily', 'Gift calendar, daily sun, your lemon tree and a special day for everyone.'); };
  A.market = function () { soon('market', 'Lemon Market', 'market', 'The lemon price will change every real day. Buy cheap today and use the lemons this week.'); };
  A.collections = function () {
    var h = '<p class="note">Idea cards: ' + S.cards.length + ' of 7. Tap a card to turn it.</p><div class="ideas">';
    Object.keys(T.cards).forEach(function (k) { var c = T.cards[k], has = S.cards.indexOf(k) >= 0; h += has ? '<button class="idea" data-a="flip"><div><section>' + ic(c[1], 74) + '<b>' + c[0] + '</b></section><section class="bk">' + c[2] + '</section></div></button>' : '<div class="idea none"><div><section>' + ic('lock', 54, 'still') + '<b>Play on</b></section></div></div>'; });
    flat('collections', 'Collections', 'cards', h + '</div><p class="note">Recipes, regular customers and decorations open in V03.</p>');
  };
  A.flip = function (v, el) { el.classList.toggle('fl'); };
  A.profile = function () {
    var h = '<div class="panel center"><div class="avs">'; for (var i = 0; i < 6; i++) h += '<button class="av' + (S.av === i ? ' on' : '') + '" data-a="av" data-v="' + i + '" aria-label="Avatar ' + (i + 1) + '">' + avatar(i, 52) + '</button>';
    h += '</div><input id="pname" maxlength="18" placeholder="Your name" value="' + esc(S.name) + '" aria-label="Your name"></div><div class="panel"><h2>My Price Skill</h2><p class="note">Grows when you choose well without a hint.</p>';
    var ics = { cost: 'lemon', demand: 'crowd', stock: 'cups', ads: 'flyer', comp: 'rocco' }; Object.keys(SKN).forEach(function (k) { h += '<div class="sk">' + ic(ics[k], 36) + '<b>' + SKN[k] + '</b><div class="bar"><u style="width:' + Math.min(100, S.skill[k]) + '%"></u></div><em>' + S.skill[k] + '</em></div>'; });
    flat('profile', 'Profile', 'person', h + '</div>' + '<div class="row">' + btn('settings', 'Settings', 'mini', 'gear') + btn('about', 'About', 'mini', 'info') + '</div>');
  };
  function avatar(i, z) { return '<span style="display:inline-block;filter:hue-rotate(' + [0, 0, 0, 150, 60, 210][i] + 'deg)">' + ic(['person', 'grandma', 'rocco', 'person', 'person', 'person'][i], z) + '</span>'; }
  A.av = function (v) { S.av = +v; save(); A.profile(); };
  function sw(k, t, i) { return '<button class="sw' + (S[k] ? ' on' : '') + '" data-a="sw" data-v="' + k + '" role="switch" aria-checked="' + !!S[k] + '">' + ic(i, 38) + '<b>' + t + '</b><u></u></button>'; }
  A.settings = function () { flat('settings', 'Settings', 'gear', '<div class="panel">' + sw('mus', 'Music', 'music') + sw('snd', 'Sound', 'sound') + sw('vib', 'Vibration', 'vib') + sw('all', 'Test mode: open all days', 'lock') + '</div><div class="grid2">' + btn('backup', 'Backup', '', 'save') + btn('restore', 'Restore', '', 'back') + btn('how', 'How to play', '', 'quest') + btn('about', 'About', '', 'info') + btn('privacy', 'Privacy', '', 'shield') + btn('reset', 'Start again', 'red', 'trash') + '</div>'); };
  A.sw = function (k) { S[k] = S[k] ? 0 : 1; save(); sets(); A.settings(); };
  function sets() { Snd.set('music', !!S.mus); Snd.set('sound', !!S.snd); Snd.set('vib', !!S.vib); }
  A.backup = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'price-and-pour', save: S })], { type: 'application/json' })); a.download = 'price-and-pour-backup.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); toast('Backup file saved.'); };
  A.restore = function () { $('#file').click(); };
  function restore(f) { var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (o.app !== 'price-and-pour' || !o.save || !(o.save.day >= 1)) throw 0; var n = fresh(); Object.keys(n).forEach(function (k) { if (typeof o.save[k] === typeof n[k]) n[k] = o.save[k]; }); S = n; save(); sets(); top(); toast('Your progress is back.'); A.home(); } catch (e) { toast('This file is not a Price & Pour backup.'); } }; r.readAsText(f); }
  A.reset = function () { modal(ic('trash', 80) + '<h2>Start again?</h2><p>Your stars, money and cards on this phone will be deleted.</p><div class="row">' + btn('close', 'Keep my game', 'mint') + btn('reset2', 'Delete', 'red') + '</div>'); };
  A.reset2 = function () { S = fresh(); save(); sets(); top(); A.home(); };
  A.how = function () { flat('how', 'How to play', 'quest', T.how.map(function (x) { return '<div class="panel hrow">' + ic(x[0], 58) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></div>'; }).join('') + '<p class="note">' + T.model + '</p>'); };
  A.about = function () { flat('about', 'About', 'info', '<div class="panel center"><img class="spin" src="img/coin.webp" width="130" height="130" alt=""><h2>Price &amp; Pour: Lemonade Stand</h2><p>Version ' + T.version + '. Made by HiProgress.</p><p>Find the best price. Learn supply and demand while you play.</p><p class="note">' + T.model + '</p><p class="note">Speed now: <b id="fps">' + fpsTxt() + '</b></p></div><div class="row">' + btn('privacy', 'Privacy Policy', 'mini', 'shield') + '</div>'); };
  A.privacy = function () { flat('privacy', 'Privacy Policy', 'shield', '<div class="panel left"><p>This app is made by HiProgress.</p><p><b>No personal data.</b> The app has no login, no tracking and no analytics. Your progress and your name stay only on your phone.</p><p><b>Internet.</b> The product strip loads pictures of HiProgress products from the internet. The picture server sees a normal picture request, as with every website.</p><p><b>Links.</b> A tap on a product opens products.hiprogress.com in your browser.</p><p><b>Delete.</b> Use Settings, then Start again, or remove the app.</p><p><b>Contact:</b> dmkrim@gmail.com</p></div>'); };
  A.close = function () { closeModal(); };

  /* ---------- morning ---------- */
  function day(id) {
    var d = LEVELS[id - 1]; S.tries[id] = (S.tries[id] || 0) + 1; save();
    var b = E.bestPlan(d, S.rep), lo = d.range ? d.range[0] : E.STEP, hi = d.range ? d.range[1] : 6, mx = E.maxCups(d);
    G = { d: d, id: id, seed: id * 7919 + S.tries[id] - 1, rep: S.rep, lo: lo, hi: hi, mx: mx, plan: { price: d.range ? E.r2(lo) : 1, cups: d.cupsFixed || Math.round(mx * 0.3), ad: 0 }, hinted: false, tips: 0, tipN: 0, rewound: false, guess: null };
    fast = 1; W.crowdLine.close(); W.towers.hide(); W.D.clear(); morning();
  }
  function scene() { var d = G.d; W.place(d.loc); Snd.song(d.loc - 1); W.setWeather(d.weather); W.props({ truck: d.boss, film: d.crazy === 'film', dogs: d.crazy === 'dogs', gran: d.id <= 10 }); }
  function ctl(k, icon, label, val, lock) { return '<div class="ctl' + (lock ? ' lock' : '') + '" data-k="' + k + '">' + ic(icon, 44) + '<div class="cm"><div class="cl"><span>' + label + '</span><b id="v-' + k + '">' + val + '</b></div><div class="cr"><button class="pm" data-a="step" data-v="' + k + ',-1" aria-label="' + label + ' down">&minus;</button><input type="range" id="r-' + k + '" data-k="' + k + '" aria-label="' + label + '"><button class="pm" data-a="step" data-v="' + k + ',1" aria-label="' + label + ' up">+</button></div></div></div>'; }
  function morning(change) {
    var d = G.d, t = T.days[d.id - 1], g = E.goal(d, G.rep); go('morning'); scene(); W.mode('morning'); W.time(.12, false); W.sign(M(G.plan.price)); W.cups(G.plan.cups); W.ads(!!G.plan.ad);
    var h = '<div class="sheet" id="sheet"><div class="hd"><b>' + (change ? 'Change one thing' : 'Day ' + d.id + ': ' + t[0]) + '</b></div>';
    if (!change) h += '<p class="news">' + t[1] + '</p>';
    h += '<div class="chips"><span>' + ic(d.weather, 30) + '<b>' + T.weather[d.weather] + '</b><small>about ' + E.peopleCount(d) + ' people</small></span><span>' + ic('lemon', 30) + '<b>' + M(d.cost) + '</b><small>cost of 1 cup</small></span><span>' + ic('target', 30) + '<b>Goal</b><small>' + T.goal(g, d) + '</small></span></div>';
    if (change) { h += '<p class="news">The same people will come again. Pick what to change.</p><div class="tabs">' + [['price', 'Price', 'price'], ['cups', 'Cups', 'cups']].concat(d.ads ? [['ad', 'Flyers', 'flyer']] : []).map(function (x) { return '<button data-a="pick" data-v="' + x[0] + '" class="' + (G.pick === x[0] ? 'on' : '') + '">' + ic(x[2], 28) + x[1] + '</button>'; }).join('') + '</div>'; }
    if (!change || G.pick === 'price') h += ctl('price', 'price', 'Price of 1 cup', M(G.plan.price));
    if (!d.cupsFixed && (!change || G.pick === 'cups')) h += ctl('cups', 'cups', 'Cups to prepare', G.plan.cups);
    if (d.ads && (!change || G.pick === 'ad')) h += '<div class="ctl ads">' + ic('flyer', 44) + '<div class="tabs">' + d.ads.map(function (a, i) { return '<button data-a="ad" data-v="' + i + '" class="' + (G.plan.ad === i ? 'on' : '') + '">' + (i ? M(a.cost) + '<small>+' + a.people + ' people</small>' : 'No flyers<small>free</small>') + '</button>'; }).join('') + '</div></div>';
    h += '<div class="foot"><span id="sum"></span>' + (d.hint === 1 && !change && t[2] ? '<button class="hint" data-a="hint" aria-label="Hint">' + ic('bulb', 34) + '</button>' : '') + btn(change ? 'open' : d.id === 1 ? 'open' : 'guess', change ? 'Play again' : 'Open the stand', 'yes', 'cup') + '</div>';
    if (d.hint === 2 && !change) h += '<p class="tip">' + ic('grandma', 34) + '<span>' + t[2] + '</span></p>';
    h += '</div>'; ui(h, 'bottom'); G.change = !!change; bind(); sum();
    if (d.id === 1 && !S.seen.hand) { var c = $('.cr'); if (c) c.insertAdjacentHTML('beforeend', '<div class="hand">' + ic('hand', 46, 'still') + '</div>'); }
    setTimeout(fit, 20);
  }
  function fit() { var s = $('#sheet'); W.pad(s ? s.offsetHeight : 0, 0); }
  function lim(k) { return k === 'price' ? [G.lo, G.hi, E.STEP] : k === 'guess' ? [0, G.plan.cups, 1] : k === 'case' ? [1, G.cs.maxPrice, 1] : [1, G.mx, 1]; }
  function bind() { document.querySelectorAll('#ui input[type=range]').forEach(function (r) { var k = r.dataset.k, l = lim(k); r.min = l[0]; r.max = l[1]; r.step = l[2]; r.value = val(k); shade(r); }); }
  function shade(r) { r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min || 1) * 100 + '%'); }
  function val(k) { return k === 'guess' ? G.guess : k === 'case' ? G.casePrice : G.plan[k]; }
  function setVal(k, v) { var l = lim(k); v = E.r2(Math.max(l[0], Math.min(l[1], Math.round(v / l[2]) * l[2]))); if (v === val(k)) return; if (k === 'guess') G.guess = v; else if (k === 'case') G.casePrice = v; else G.plan[k] = v; if (k === 'price') W.sign(M(v)); if (k === 'cups') W.cups(v); var o = $('#v-' + k); o.textContent = k === 'price' ? M(v) : k === 'case' ? '$' + v : v; o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump'); var r = $('#r-' + k); r.value = v; shade(r); Snd.play('tick'); var hd = $('.hand'); if (hd) { hd.remove(); S.seen.hand = 1; } sum(); }
  A.step = function (v) { v = v.split(','); setVal(v[0], val(v[0]) + (+v[1]) * lim(v[0])[2]); };
  A.ad = function (v) { G.plan.ad = +v; W.ads(+v > 0); document.querySelectorAll('.ads button').forEach(function (b, i) { b.classList.toggle('on', i === +v); }); sum(); };
  A.pick = function (v) { if (G.first) G.plan = Object.assign({}, G.first.plan); G.pick = v; morning(true); };
  A.hint = function () { G.hinted = true; modal(ic('grandma', 90) + '<h2>Grandma says</h2><p>' + T.days[G.id - 1][2] + '</p>' + btn('close', 'Thank you', 'mint')); };
  function sum() { var o = $('#sum'); if (!o) return; var p = G.plan, a = E.adOf(G.d, p.ad).cost, c = E.r2(p.cups * G.d.cost); o.innerHTML = 'You pay now<b>' + M(c + a) + '</b>'; }
  A.guess = function () {
    G.guess = Math.round(G.plan.cups * 0.5); go('guess'); W.mode('morning');
    ui('<div class="sheet" id="sheet"><div class="hd"><b>Your guess</b></div><p class="news">How many of your ' + G.plan.cups + ' cups will you sell today? A good guess gives $3.</p>' + ctl('guess', 'cup', 'I will sell', G.guess) + '<div class="foot"><span></span>' + btn('open', 'Start the day', 'yes', 'sunny') + '</div></div>', 'bottom'); bind(); fit();
  };

  /* ---------- the day ---------- */
  A.open = function () {
    if (G.change && G.pick == null) { toast('Pick one thing first.'); return; }
    if (G.change) { var f = G.first.plan; if (f.price === G.plan.price && f.cups === G.plan.cups && f.ad === G.plan.ad) { toast('Change it a little first.'); return; } }
    go('day'); G.run = new E.Run(G.d, G.plan, { seed: G.seed, rep: G.rep }); W.towers.hide(); W.D.start(G.run); W.time(.15); W.pad(76, 58); fast = G.change ? 2 : 1; G.ev = [11, 24, 36]; G.dogAt = G.d.id >= 4 && G.d.id % 3 === 1 ? 17 : 0; if (!G.change) G.tips = 0;
    ui('<div class="hud"><span>' + ic('cup', 26) + '<b id="h-s">0</b></span><span>' + ic('cups', 26) + '<b id="h-c">' + G.plan.cups + '</b></span><span>' + ic('coins', 26) + '<b id="h-m">$0</b></span><button data-a="pause" aria-label="Pause">' + ic('pause', 24, 'still') + '</button><div class="bar"><u id="h-t"></u></div></div><div class="why"><span id="w-price"></span><span id="w-soldout"></span><span id="w-line"></span></div><div class="dayb"><button class="sq" data-a="squeeze">' + ic('lemon', 44) + '<span>Squeeze!</span></button><button class="b spd' + (fast > 1 ? ' on' : '') + '" data-a="speed">' + ic('fast', 26, 'still') + '<span>2x</span></button></div>', 'hudw');
    pop(G.change ? 'Again!' : 'Open!'); Snd.play('bell'); G.words = {};
  };
  A.speed = function (v, el) { fast = fast > 1 ? 1 : 2; el.classList.toggle('on', fast > 1); };
  A.squeeze = function () { if (!G || !G.run || screen !== 'day' || paused) return; W.squeeze(); G.run.squeeze(); Snd.play('squeeze'); Snd.vib(12); };
  A.pause = function () { if (screen !== 'day' || paused) return; paused = true; modal(ic('pause', 60, 'still') + '<h2>Pause</h2>' + btn('resume', 'Go on', 'mint', 'play') + btn('again', 'Start this day again', '', 'rewind') + btn('home', 'Main screen', '', 'back')); };
  A.resume = function () { paused = false; closeModal(); };
  A.again = function () { closeModal(); var p = G.plan; day(G.id); G.plan = p; morning(); };
  function word(k, w) { if (!G.words[k]) { G.words[k] = 1; pop(w); } }
  function stepDay(dt) {
    var r = G.run, ev = r.tick(dt), i; W.D.events(ev);
    for (i = 0; i < ev.length; i++) { var e = ev[i]; if (e.type === 'sold') { Snd.play(r.sold % 3 ? 'coin' : 'ice'); if (r.sold === 3) word('f', 'Fresh!'); if (r.cups === 0) word('so', 'Sold Out!'); } if (e.type === 'left') { Snd.play('sad'); var w = $('#w-' + e.why); w.innerHTML = ic({ price: 'price', soldout: 'soldout', line: 'clock' }[e.why], 24) + '<b>' + r.left[e.why] + '</b> ' + T.reasons[e.why]; w.className = 'on'; } if (e.type === 'end') { setTimeout(evening, 900 / fast); } }
    if (ev.length) { $('#h-s').textContent = r.sold; $('#h-c').textContent = r.cups; $('#h-m').textContent = M(r.sold * r.plan.price); }
    $('#h-t').style.width = Math.min(100, r.t / E.DAY * 100) + '%'; W.time(.15 + Math.min(1, r.t / E.DAY) * .8);
    if (!G.change) { if (G.ev.length && r.t > G.ev[0]) { G.ev.shift(); W.tip(); } if (G.dogAt && r.t > G.dogAt) { G.dogAt = 0; Snd.play('dog'); W.dog(function () { toast('The dog took a lemon and ran away!'); }); } }
  }
  function tapScene(x, y) { if (screen !== 'day' || paused) return; var h = W.pick(x, y); if (h) { G.tips += 1; toast(h === 'dog' ? 'You saved the lemon! +$1 tip' : '+$1 tip'); Snd.play('coin'); Snd.vib(20); } else A.squeeze(); }

  /* ---------- evening ---------- */
  function finish() { var r = G.run.result(); r.crowdBuyers = function (p) { return E.buyers(G.run.crowd, p); }; return r; }
  function evening() {
    if (screen !== 'day') return; var r = G.r = finish(); go('evening'); W.time(1.08); W.pad(150, 60);
    if (G.change) return compare();
    var l = [{ v: r.sales, col: '#ffc42e', t: 'Sales' }, { v: -r.cost, col: '#ff6f61', t: 'Cups' }]; if (r.adCost) l.push({ v: -r.adCost, col: '#1fa2ff', t: 'Flyers' }); l.push({ v: r.profit, col: r.profit >= 0 ? '#2fd0a5' : '#c0392b', t: r.profit >= 0 ? 'Profit' : 'Loss' });
    W.towers.show(l, l.length > 3 ? 1.2 : 1.5); labels(l); var x = [r.sold + ' cups sold']; if (r.waste) x.push(r.waste + ' thrown away'); if (G.tips) x.push('tips ' + M(G.tips));
    ui('<h2 class="ttl">Evening of day ' + G.id + '</h2><div class="sheet slimm" id="sheet"><p class="news">' + x.join(', ') + '</p>' + btn('after', G.d.crowdLine === 'none' ? 'See my stars' : 'Why? Meet the crowd', 'yes', G.d.crowdLine === 'none' ? 'star' : 'crowd') + '</div>', 'bottom'); Snd.play('coin');
  }
  function labels(l) { G.lab = l; $('#labels').innerHTML = l.map(function (q, i) { return '<div class="lb" id="lb' + i + '"><b></b></div><div class="lt" id="lt' + i + '">' + q.t + '</div>'; }).join(''); }
  function stepLabels() { if (!G || !G.lab || !$('#lb0')) return; G.lab.forEach(function (q, i) { var p = W.towers.top(i), b = W.towers.base(i); if (!p) return; var e = $('#lb' + i), f = $('#lt' + i); e.style.transform = 'translate(-50%,-100%) translate(' + p.x + 'px,' + p.y + 'px)'; f.style.transform = 'translate(-50%,0) translate(' + b.x + 'px,' + b.y + 'px)'; q.s = (q.s || 0) + (q.v - (q.s || 0)) * .12; if (Math.abs(q.v - q.s) < .06) q.s = q.v; e.firstChild.textContent = M(q.s); }); }
  A.after = function () { if (G.d.crowdLine === 'none') return afterCrowd(); crowd(G.d.crowdLine === 'full'); };
  /* ---------- Crowd Line ---------- */
  function crowd(full, cs) {
    go('crowd'); var c = cs ? E.expected({ people: cs.people, lo: cs.lo, hi: cs.hi }, 50, 0).map(function (t, i) { return { top: t, look: i * 7919 + 13 }; }) : G.run.crowd, cost = cs ? cs.cost : G.d.cost, day = cs ? { maxPrice: cs.maxPrice } : G.d;
    var ps = cs ? Array.from({ length: cs.maxPrice }, function (_, i) { return i + 1; }) : E.prices(day), best = null; ps.forEach(function (p) { var v = E.profitAt(c, p, cost); if (!best || v > best.v + 1e-9) best = { p: p, v: v }; });
    var ad = cs ? 0 : E.adOf(G.d, G.plan.ad).cost;
    G.cl = { c: c, cost: cost, ad: ad, step: cs ? 1 : E.STEP, min: ps[0], max: Math.min(ps[ps.length - 1], Math.ceil(Math.max(c.reduce(function (a, b) { return Math.max(a, b.top); }, 0), cost) / (cs ? 1 : E.STEP)) * (cs ? 1 : E.STEP)), best: best, mine: cs ? G.casePrice : G.r.price, price: cs ? G.casePrice : G.r.price, cs: cs, full: full, still: 0, moved: false, found: false, ready: false };
    G.cl.price = Math.min(G.cl.price, G.cl.max);
    W.towers.hide(); W.crowdLine.open({ tops: c.map(function (q) { return q.top; }), looks: c.map(function (q) { return q.look; }), cost: cost, price: G.cl.price, full: full }); W.time(1.5); W.pad(168, 52);
    ui('<h2 class="ttl">The Crowd Line</h2><div class="tag3 beamtag" id="bt" hidden></div><div class="sheet slimm dark" id="sheet"><p class="news" id="cl-t">' + (full ? 'Everyone comes back. Each column is the most this person will pay.' : 'The same crowd, from the highest price to the lowest.') + '</p><div class="read"><span>' + ic('price', 28) + '<b id="c-p"></b><small>price</small></span><span>' + ic('crowd', 28) + '<b id="c-b"></b><small>buyers</small></span><span>' + ic('coins', 28) + '<b id="c-v"></b><small>profit</small></span></div><div class="row"><button class="pm" data-a="cl" data-v="-1" aria-label="Lower price">&minus;</button><span id="cl-b">' + btn('skip', full ? 'Skip' : 'Skip', 'mini') + '</span><button class="pm" data-a="cl" data-v="1" aria-label="Higher price">+</button></div></div>', 'bottom'); clRead(); Snd.play('crowd');
  }
  function clRead() { var q = G.cl, f = function (x) { return q.cs ? '$' + Math.round(x) : M(x); }; $('#c-p').textContent = f(q.price); $('#c-b').textContent = E.buyers(q.c, q.price) + ' of ' + q.c.length; var v = E.profitAt(q.c, q.price, q.cost, q.ad); $('#c-v').textContent = f(v).replace('$-', '-$'); $('#c-v').className = v < 0 ? 'neg' : ''; $('#bt').textContent = f(q.price); }
  function clSet(p) { var q = G.cl; if (!q || !q.ready) return; p = E.r2(Math.max(q.min, Math.min(q.max, Math.round(p / q.step) * q.step))); if (p === q.price) return; q.price = p; q.still = 0; q.moved = true; if (q.lock) { q.lock = false; W.crowdLine.unlock(); } W.crowdLine.price(p); clRead(); Snd.play('tick'); }
  A.cl = function (v) { clSet(G.cl.price + (+v) * G.cl.step); };
  function stepCl(dt) {
    var q = G.cl, b = $('#bt'); if (!q || !b) return; if (!q.ready && W.crowdLine.ready()) { q.ready = true; b.hidden = false; $('#cl-t').innerHTML = 'Drag the golden beam up and down. Find the price with the <b>most profit</b>.' + (q.ad ? ' Flyers: ' + M(q.ad) + '.' : ''); }
    if (!q.ready) return; var y = W.project(0, W.crowdLine.yOf(q.price), 1.05).y; b.style.transform = 'translate(0,-50%) translateY(' + y + 'px)'; q.still += dt;
    if (!q.lock && !q.drag && q.still > .35 && E.profitAt(q.c, q.price, q.cost) >= q.best.v - 1e-9 && (q.moved || q.still > 1.4)) {
      q.lock = true; W.crowdLine.lock(); Snd.play('lock'); setTimeout(function () { Snd.play('fire'); }, 500); Snd.vib([30, 40, 90]); pop('SWEET SPOT!', true); var f = function (x) { return q.cs ? '$' + x : M(x); };
      $('#cl-t').innerHTML = q.mine === q.price ? 'Your price was exactly the best one for this crowd!' : 'You asked ' + f(q.mine) + '. The best price for this crowd was ' + f(q.price) + '.'; q.found = true; clDone();
    } else if (!q.found && q.still > 9 && !q.help) { q.help = 1; clDone('Show me'); }
  }
  function clDone(show) { $('#cl-b').innerHTML = show ? btn('show', show, 'mini', 'bulb') + btn('skip', 'Next', 'mini') : btn('skip', 'Next', 'yes', 'check') + (G.cl.cs ? '' : btn('share', 'Share', 'mini', 'gift')); }
  A.show = function () { var q = G.cl; q.auto = setInterval(function () { if (screen !== 'crowd' || q !== G.cl || Math.abs(q.price - q.best.p) < 1e-6) { clearInterval(q.auto); return; } clSet(q.price + Math.sign(q.best.p - q.price) * q.step); }, 160); };
  A.skip = function () { if (G.cl && G.cl.cs) return caseEnd(); afterCrowd(); };
  A.share = function () {
    var c = document.createElement('canvas'), s = $('#gl'), txt = 'I found the sweet spot: ' + M(G.cl.price) + ', day ' + G.id; c.width = 1080; c.height = 1350; var x = c.getContext('2d'); W.render(); var k = Math.max(1080 / s.width, 1350 / s.height); x.drawImage(s, (1080 - s.width * k) / 2, (1350 - s.height * k) / 2 + 60, s.width * k, s.height * k);
    var g = x.createLinearGradient(0, 1000, 0, 1350); g.addColorStop(0, 'rgba(10,20,70,0)'); g.addColorStop(.35, 'rgba(10,20,70,.92)'); g.addColorStop(1, 'rgba(10,20,70,1)'); x.fillStyle = g; x.fillRect(0, 1000, 1080, 350); x.font = '64px "Lilita One"'; x.textAlign = 'left';
    var im = new Image(); im.onload = function () { x.drawImage(im, 40, 1100, 210, 210); [['#a85d00', 5], ['#ffd21f', 0]].forEach(function (q) { x.fillStyle = q[0]; x.fillText('I found the sweet spot:', 285, 1185 + q[1]); x.fillText(M(G.cl.price) + ', day ' + G.id, 285, 1265 + q[1]); }); c.toBlob(function (b) { var f = new File([b], 'sweet-spot-day-' + G.id + '.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); toast('Picture saved.'); } }, 'image/png'); }; im.src = 'img/coin.webp';
  };
  function afterCrowd() { W.crowdLine.close(); if (G.d.boss) return boss(); result(); }
  function boss() { var r = G.r; go('compare'); W.time(1.08, true); scene(); W.pad(150, 60); var l = [{ v: r.profit, col: '#ffc42e', t: 'You, ' + M(r.price), who: { cloth: '#2fd0a5', hair: '#6b3f22' }, win: r.goalOk }, { v: r.rocco.profit, col: '#b9c6d3', t: 'Rocco, ' + M(r.rocco.price), who: { cloth: '#e0a800', hair: '#1c1c26', hat: '#7a1f2b' }, win: !r.goalOk }]; W.towers.show(l, 2.2, true); labels(l); ui('<h2 class="ttl">You against Rocco</h2><div class="sheet slimm" id="sheet"><p class="news">Rocco sold ' + r.rocco.sold + ' cups and earned ' + M(r.rocco.profit) + '. You sold ' + r.sold + ' and earned ' + M(r.profit) + '.</p>' + btn('result', 'See my stars', 'yes', 'star') + '</div>', 'bottom'); setTimeout(function () { if (screen === 'compare') { Snd.play(r.goalOk ? 'win' : 'sad'); if (r.goalOk) { W.confetti(); pop('You win!', true); } } }, 1900); }
  A.result = function () { result(); };

  /* ---------- stars and reward ---------- */
  function result() {
    var r = G.r, d = G.d, id = G.id, first = !S.stars[id] && S.best[id] == null, h = '', extra = [], g = Math.abs((G.guess == null ? -99 : G.guess) - r.sold) <= Math.max(1, Math.round(r.sold * .1)), gain = 0;
    if (!G.paid) {
      G.paid = true; if (g && G.guess != null) { gain += 3; } gain += G.tips; var pb = S.best[id]; gain += pb == null ? r.profit : Math.max(0, r.profit - pb); S.best[id] = pb == null ? r.profit : Math.max(pb, r.profit); S.rep = Math.max(20, Math.min(80, S.rep + r.repChange)); G.g = g && G.guess != null;
      if (!G.hinted) { var k = S.skill, up = function (q, n) { k[q] = Math.min(100, k[q] + n); }; if (r.price > d.cost) up('cost', 1); if (r.sweetOk) up('demand', d.hint === 2 ? 1 : 3); if (r.stockOk) up('stock', d.cupsFixed ? 0 : 2); if (d.ads && r.plan.ad === r.best.ad) up('ads', 4); if (d.rocco && r.goalOk) up('comp', 5); }
    } else if (G.r2) { gain += Math.max(0, r.profit - S.best[id]); S.best[id] = Math.max(S.best[id], r.profit); G.r2 = false; }
    S.cash = E.r2(S.cash + gain); S.stars[id] = Math.max(S.stars[id] || 0, r.stars); if (r.goalOk && id === S.day) S.day = id + 1; if (id === 1 && S.day === 1) S.day = 2; var loan = S.cash < 10; if (loan) S.cash = 20; save(); top();
    go('result'); W.mode('towers'); W.time(1.15); W.pad(0, 0);
    var row = function (ok, t, x) { return '<div class="rs ' + (ok ? 'ok' : '') + '">' + ic(ok ? 'star' : 'starOff', 38, ok ? '' : 'still') + '<div><b>' + t + '</b><small>' + x + '</small></div></div>'; }, gl = r.goal;
    h = '<div class="sheet res" id="sheet"><div class="big3">' + [0, 1, 2].map(function (i) { return '<span style="animation-delay:' + (.25 + i * .32) + 's" class="' + (i < r.stars ? 'in' : 'no') + '">' + ic(i < r.stars ? 'star' : 'starOff', 72, i < r.stars ? '' : 'still') + '</span>'; }).join('') + '</div><h2>' + (r.stars === 3 ? 'Perfect day!' : r.goalOk ? 'Well done!' : 'Almost! One more try?') + '</h2>' +
      row(r.goalOk, T.goal(gl, d), 'Your profit: ' + M(r.profit)) + row(r.sweetOk, r.price === r.sweet ? 'Sweet spot price' : r.sweetOk ? 'Very near the sweet spot' : 'The sweet spot is waiting', 'You asked ' + M(r.price)) + row(r.stockOk, r.stockOk ? 'Smart stock' : 'Stock', r.waste + ' cups wasted, ' + r.left.soldout + ' people got none') +
      '<p class="tip">' + ic('bulb', 36) + '<span>' + T.explain(r, d) + '</span></p>';
    if (G.g) h += '<p class="plus">' + ic('gift', 28) + 'Good guess: +$3</p>'; if (r.greedy) h += '<p class="plus">' + ic('heart', 28) + T.greedy + '</p>'; if (loan) h += '<p class="plus">' + ic('grandma', 34) + T.loan[id % 2] + '</p>';
    var nx = T.days[id]; if (nx && id < 20) h += '<p class="tom">' + ic(LEVELS[id].weather, 26) + ' Tomorrow: ' + nx[0] + '</p>';
    var can = d.id >= 12 && !G.rewound, open = r.goalOk || S.day > id; h += '<div class="grid2">' + (can ? btn('rewind', 'Rewind', 'blue', 'rewind') : btn('retry', 'Play again', '', 'rewind')) + (open ? btn('next', id === 20 ? 'Finish' : 'Next day', 'yes', 'play') : btn('retry', 'Try again', 'yes', 'play')) + (id > 1 ? btn('seecl', 'Crowd Line', 'mini', 'beam') : '') + btn('map', 'Map', 'mini', 'map') + '</div></div>';
    ui(h, 'bottom scroll'); fit();
    for (var i = 0; i < r.stars; i++) setTimeout(function () { if (screen === 'result') { Snd.play('star'); Snd.vib(18); } }, 350 + i * 320); if (r.stars === 3) setTimeout(function () { if (screen === 'result') { W.confetti(); pop(r.waste === 0 ? 'Perfect Stock!' : 'Smart Price!'); } }, 1300);
    var c = d.card; if (c && S.cards.indexOf(c) < 0) { S.cards.push(c); save(); setTimeout(function () { if (screen === 'result') { modal('<small class="new">New idea card</small><div class="flipin">' + ic(T.cards[c][1], 110) + '</div><h2>' + T.cards[c][0] + '</h2><p>' + T.cards[c][2] + '</p>' + btn('close', 'Got it', 'mint', 'check')); Snd.play('bell'); } }, 1900 + r.stars * 200); }
  }
  A.seecl = function () { crowd(true); }; A.retry = function () { day(G.id); };
  A.next = function () { var cs = CASES[G.id]; if (cs && !S.cases[cs.id]) return caseStart(cs); if (G.id >= 20) return A.map(); if (S.day <= G.id) S.day = G.id + 1; save(); day(G.id + 1); };

  /* ---------- Rewind ---------- */
  A.rewind = function () {
    G.rewound = true; G.first = { plan: Object.assign({}, G.plan), r: G.r }; go('compare'); W.towers.hide(); /* same people */
    W.pad(20, 40); ui('<h2 class="ttl">Rewind the Day</h2><div class="vhs"></div>', ''); replay();
  };
  function replay() { /* record the finished day again very fast, then run it backwards */
    var r = new E.Run(G.d, G.first.plan, { seed: G.seed, rep: G.rep }); W.D.start(r); var n = 0; while (!r.over && n++ < 3000) { W.D.events(r.tick(.05)); W.D.step(.05); } W.clearFx(); W.time(.95, true); Snd.play('rewind'); Snd.vib(60);
    W.D.rewind(function () { if (screen !== 'compare') return; W.D.clear(); G.pick = null; morning(true); });
  }
  function compare() {
    var a = G.first.r, b = G.r; go('compare'); W.time(1.08); W.pad(170, 60); var win = b.profit > a.profit, l = [{ v: a.profit, col: '#aebccb', t: 'Before', who: { cloth: '#9fb2c6', skin: '#c9d6e3', hair: '#8296aa', pants: '#8296aa' }, win: false }, { v: b.profit, col: '#ffc42e', t: 'After', who: { cloth: '#2fd0a5', hair: '#6b3f22' }, win: win }]; W.towers.show(l, 2.2, true); labels(l);
    var pk = G.pick, was = pk === 'price' ? M(a.price) : pk === 'cups' ? a.plan.cups + ' cups' : a.plan.ad ? M(a.adCost) + ' flyers' : 'no flyers', is = pk === 'price' ? M(b.price) : pk === 'cups' ? b.plan.cups + ' cups' : b.plan.ad ? M(b.adCost) + ' flyers' : 'no flyers', df = E.r2(b.profit - a.profit);
    ui('<h2 class="ttl">Same people, one change</h2><div class="sheet slimm" id="sheet"><p class="news">You changed ' + was + ' to ' + is + '. ' + (df > 0 ? 'This brought ' + M(df) + ' more profit.' : df < 0 ? 'This took away ' + M(-df) + ' of profit. Now you know!' : 'The profit stayed the same.') + '</p>' + btn('cmpok', win ? 'Keep the new day' : 'Keep the first day', 'yes', 'check') + '</div>', 'bottom');
    setTimeout(function () { if (screen === 'compare') Snd.play(win ? 'win' : 'sad'); if (win) W.confetti(); }, 1700);
  }
  A.cmpok = function () { var a = G.first.r, b = G.r, better = b.stars > a.stars || (b.stars === a.stars && b.profit >= a.profit); if (!better) { G.r = a; G.plan = Object.assign({}, G.first.plan); G.run = E.play(G.d, G.plan, { seed: G.seed, rep: G.rep }); } G.r2 = true; G.change = false; result(); };

  /* ---------- real-life case ---------- */
  function caseStart(cs) { var t = T.cases[cs.id]; G.cs = cs; G.casePrice = Math.round(cs.cost * 1.2); go('case'); W.mode('morning'); W.towers.hide(); ui('<div class="sheet res" id="sheet"><div class="center">' + ic(t.icon, 96) + '</div><h2>' + t.title + '</h2><p>' + t.who + '</p><p><b>' + t.ask + '</b></p>' + ctl('case', 'price', 'Your price', '$' + G.casePrice) + btn('casego', 'Check with the crowd', 'yes', 'crowd') + '</div>', 'bottom scroll'); bind(); fit(); }
  A.casego = function () { crowd(true, G.cs); };
  function caseEnd() { var cs = G.cs, t = T.cases[cs.id]; W.crowdLine.close(); go('case'); S.cases[cs.id] = 1; S.cash = E.r2(S.cash + 5); S.skill.demand = Math.min(100, S.skill.demand + 3); save(); top(); W.mode('towers'); W.time(1.1, true); ui('<div class="sheet res" id="sheet"><div class="center">' + ic(t.icon, 96) + '</div><h2>One more thing</h2><p>' + t.end + '</p><p class="tip">' + ic('check', 36) + '<span><b>' + t.today + '</b></span></p><p class="note">' + T.model + '</p><p class="plus">' + ic('gift', 28) + '+$5 for helping</p>' + btn('casenext', G.id === 20 ? 'Finish V01' : 'Go to ' + T.loc[LEVELS[G.id].loc - 1], 'yes', 'play') + '</div>', 'bottom scroll'); fit(); Snd.play('win'); }
  A.casenext = function () { if (G.id >= 20) { S.day = Math.max(S.day, 21); save(); A.map(); modal(ic('trophy', 120) + '<h2>20 days done!</h2><p>You finished Home Street and City Park with ' + total() + ' of 60 stars. The Beach opens in V02.</p>' + btn('close', 'Thank you', 'mint')); return; } day(G.id + 1); };

  /* ---------- Back button ---------- */
  function guardOn() { if (!guard) { guard = true; try { history.pushState({ pp: 1 }, ''); } catch (e) {} } }
  window.addEventListener('popstate', function () { guard = false; if (!$('#modal').hidden && !paused) { closeModal(); if (screen !== 'home') guardOn(); return; } if (screen === 'day') { if (paused) A.resume(); else A.pause(); guardOn(); return; } if (screen === 'guess') { morning(); return; } if (screen === 'home') return; if (['about', 'how', 'privacy'].indexOf(screen) >= 0) { A.settings(); return; } A.home(); });

  /* ---------- input ---------- */
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; Snd.unlock(); var a = b.dataset.a; if (a !== 'squeeze' && a !== 'step' && a !== 'cl') { Snd.play('tap'); Snd.vib(8); } if (A[a]) A[a](b.dataset.v, b); });
  document.addEventListener('input', function (e) { if (e.target.dataset.k) setVal(e.target.dataset.k, +e.target.value); if (e.target.id === 'pname') { S.name = e.target.value.trim(); save(); } });
  document.addEventListener('contextmenu', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  function initInput() {
    var st = $('#stage'); $('#file').addEventListener('change', function () { if (this.files[0]) restore(this.files[0]); this.value = ''; });
    st.addEventListener('pointerdown', function (e) { Strip.touched(); Snd.unlock(); if (e.target.closest('button,input,.sheet,.page,a')) return; var b = st.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (screen === 'crowd' && G.cl && G.cl.ready) { G.cl.drag = true; clSet(W.crowdLine.fromScreen(y)); } else tapScene(x, y); });
    window.addEventListener('pointermove', function (e) { if (screen === 'crowd' && G && G.cl && G.cl.drag) { clSet(W.crowdLine.fromScreen(e.clientY - st.getBoundingClientRect().top)); G.cl.still = 0; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (G && G.cl) G.cl.drag = false; }); });
    window.addEventListener('resize', function () { W.resize(); setTimeout(function () { coinRect(); if ($('#sheet') && ['morning', 'guess', 'case', 'result'].indexOf(screen) >= 0) fit(); }, 60); });
    document.addEventListener('visibilitychange', function () { Snd.sleep(document.hidden); if (document.hidden && screen === 'day' && !paused) A.pause(); });
  }

  /* ---------- main loop with automatic quality ---------- */
  var last = 0, acc = 0, cnt = 0, fps = 0, q = 0, bad = 0;
  function fpsTxt() { return fps ? Math.round(fps) + ' frames per second, 3D quality ' + ['high', 'medium', 'light'][q] : 'measuring'; }
  function tick(dt) { var sim = 0; if (screen === 'day' && !paused && G.run) { sim = dt * fast; if (!G.run.over) stepDay(sim); } var cover = $('#ui').classList.contains('cover'); W.update(dt, sim); if (screen === 'crowd') stepCl(dt); stepLabels(); if (!cover) W.render(); }
  function loop(t) { requestAnimationFrame(loop); if (window.PP.manual || document.hidden) { last = t; return; } var raw = (t - last) / 1000; last = t; if (raw > 0 && raw < .5 && !$('#ui').classList.contains('cover')) { acc += raw; if (++cnt >= 90) { fps = cnt / acc; acc = cnt = 0; var f = $('#fps'); if (f) f.textContent = fpsTxt(); if (fps < 42) { if (++bad >= 2 && q < 2) { bad = 0; W.quality(++q); } } else bad = 0; } } tick(Math.min(.05, Math.max(.001, raw))); }
  window.PP = { manual: !!window.PPM, tick: tick, A: A, get S() { return S; }, get G() { return G; }, get screen() { return screen; }, clSet: clSet, fps: function () { return fps; } };

  function start() {
    var soft = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; document.documentElement.classList.toggle('soft', !!soft); sets(); top();
    var bar = $('#sbar u'), set = function (p) { bar.style.width = p + '%'; }; set(25);
    var fonts = document.fonts ? Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('700 16px Nunito')]).catch(function () {}) : Promise.resolve();
    fonts.then(function () { set(50); return new Promise(function (r) { setTimeout(r, 30); }); }).then(function () { return W.init($('#gl')); }).then(function () { W.soft(soft); set(100); initInput(); Strip.init(); A.home(); requestAnimationFrame(loop); setTimeout(function () { $('#splash').classList.add('bye'); setTimeout(function () { var s = $('#splash'); if (s) s.remove(); }, 600); }, 500); window.PP.ready = true; }).catch(function (e) { console.error(e); $('#sbar').outerHTML = '<p>This phone cannot start 3D graphics. Please update Chrome and Android System WebView.</p>'; });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  start();
})();
