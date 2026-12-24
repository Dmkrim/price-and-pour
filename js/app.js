/* Price & Pour - screens and game flow. Numbers come from engine.js, texts from texts.js, pictures from world3d.js */
(function () {
  'use strict';
  var E = Engine, W = World, T = TEXTS, M = E.money, $ = function (s) { return document.querySelector(s); };
  var KEY = 'pricepour1', S = load(), G = null, screen = '', fast = 1, paused = false, frame = 0, guard = false, SKN = { cost: 'Cost', demand: 'Demand', stock: 'Stock', ads: 'Advertising', comp: 'Competition' };
  function fresh() { return { day: 1, stars: {}, best: {}, tries: {}, cash: 20, rep: 50, skill: { cost: 0, demand: 0, stock: 0, ads: 0, comp: 0 }, cards: [], cases: {}, snd: 1, mus: 1, vib: 1, name: '', av: 0, all: 0, seen: {}, up: {}, endless: 0, expert: 0, xstars: {}, tower: 0, d: null, ver: '' }; }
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
  /* a short veil while the pictures of a new place are loading */
  function veil() { if (!W.loading() || window.PPM) return; var v = $('#veil'); v.hidden = false; var n = 0, t = setInterval(function () { if (!W.loading() || ++n > 60) { clearInterval(t); setTimeout(function () { v.hidden = true; }, 60); } }, 60); }
  function toast(t) { var o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { o.classList.remove('on'); }, 2600); }
  var LAB = null, labN = 0; function sp(id) { return id >= 1e5; } function dn(id) { return sp(id) ? 'the Day of the Day' : 'day ' + id; }
  var A = {}; /* actions of buttons */

  /* ---------- screens ---------- */
  function go(name, cls) {
    var was = screen; screen = name; paused = false; closeModal(); $('#labels').innerHTML = $('#fx').innerHTML = ''; LAB = null; if (was !== 'day') $('#toast').classList.remove('on'); W.coin(null); W.view(null);
    var play = ['morning', 'guess', 'day', 'evening', 'crowd', 'result', 'case', 'compare'].indexOf(name) >= 0;
    document.documentElement.classList.toggle('play', play); Strip.slim(name === 'day'); if (was && was !== name) Strip.refresh();
    document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.a === name); });
    if (name !== 'home') guardOn(); W.resize();
  }
  function flat(name, title, icon, h) { go(name); ui('<div class="page"><h1>' + ic(icon, 46) + '<span>' + title + '</span></h1>' + h + '</div>', 'cover'); }
  A.home = function () {
    var l = Math.min(10, Math.floor((Math.min(S.day, 100) - 1) / 10) + 1); go('home'); W.crowdLine.close(); W.towers.hide(); W.D.clear(); W.place(l); veil(); W.setWeather('sunny'); W.props({}); W.extras({}); W.upgrades(S.up); W.time(-.03, true); W.time(.2, false, .022); W.mode('menu'); W.ads(0); W.cups(24); Snd.song(l - 1);
    var done = S.day > 100, d = Math.min(S.day, 100);
    ui('<div id="coin"></div><div class="homeb"><button class="play3" data-a="play">' + ic(done ? 'tower' : 'play', 46) + '<span>Play<small>' + (done ? 'Endless day ' + (S.endless + 1) : 'Day ' + d + ': ' + T.days[d - 1][0]) + '</small></span></button><div class="row">' + btn('shop', 'Upgrades', 'mini', 'shop') + btn('how', 'How to play', 'mini', 'quest') + btn('settings', 'Settings', 'mini', 'gear') + '</div></div>', 'home');
    W.pad(190, 0); setTimeout(coinRect, 30);
  };
  function coinRect() { var c = $('#coin'); if (!c || screen !== 'home') return; var a = c.getBoundingClientRect(), b = $('#stage').getBoundingClientRect(); W.coin({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }); }
  A.play = function () { if (S.day > 100) return A.endless(); day(S.day); };
  A.map = function () {
    var h = '', st = S.expert ? S.xstars : S.stars, now = Math.min(10, Math.floor((Math.min(S.day, 100) - 1) / 10) + 1);
    if (S.day > 100) h += '<div class="panel center"><h2>You own the Lemon Tower</h2><div class="grid2">' + btn('endless', 'Endless ' + (S.endless + 1), 'yes', 'play') + btn('expert', S.expert ? 'Expert: on' : 'Expert: off', S.expert ? 'mint' : '', 'medal') + btn('tower', 'Opening', '', 'tower') + btn('cert', 'Certificate', '', 'medal') + '</div><p class="note">Expert mode: all 100 days again, no hints and higher goals.</p></div>';
    for (var l = 0; l < 10; l++) {
      var open = l * 10 + 1 <= S.day || S.all || S.expert, n = 0; for (var i = l * 10 + 1; i <= l * 10 + 10; i++) n += st[i] || 0;
      h += '<div class="loc' + (open ? '' : ' shut') + '"' + (l + 1 === now ? ' id="nowloc"' : '') + '><img src="img/loc' + (l + 1) + '.webp" alt="" loading="lazy"><b>' + (l + 1) + '. ' + T.loc[l] + '</b>' + (open ? '<em class="ls">' + ic('star', 20, 'still') + n + ' of 30</em><div class="days">' : '<em class="ls">' + ic('lock', 22, 'still') + 'Day ' + (l * 10 + 1) + '</em>');
      if (open) { for (i = l * 10 + 1; i <= l * 10 + 10; i++) { var ok = i <= S.day || S.all || S.expert; h += '<button class="dn' + (ok ? '' : ' off') + (i === S.day ? ' cur' : '') + (LEVELS[i - 1].boss ? ' boss' : '') + '" data-a="day" data-v="' + i + '" aria-label="Day ' + i + (ok ? '' : ', locked') + '">' + (LEVELS[i - 1].boss ? ic('rocco', 34) : ok ? '<em>' + i + '</em>' : ic('lock', 26, 'still')) + '<span>' + (ok ? stars(st[i] || 0, 13) : '') + '</span></button>'; } h += '</div>'; }
      h += '</div>';
    }
    flat('map', 'City map', 'map', h); var c = $('#nowloc'); if (c && now > 1) $('#ui').scrollTop = c.offsetTop - 60;
  };
  /* ---------- upgrades: every one shows its real number before buying ---------- */
  var UP = { stand: [60, 220, 600], sign: [50, 180, 500], juicer: [60, 200, 520], decor: [40, 150, 420], umbrella: [40, 130, 360], music: [45, 150, 400], cooler: [70, 260], helper: [160, 480], duck: [90], straw: [120] };
  var UN = { stand: 1.5, sign: 4, juicer: 10, decor: 2, music: 1, cooler: 25, helper: 12 };
  function upText(k, n) { var v = k === 'umbrella' ? (n ? 55 + 8 * n : 55) : UN[k] * n; return T.up[k][2].replace('{n}', v); }
  function upGain(k) { var id = Math.min(100, S.day), d = LEVELS[id - 1], u = Object.assign({}, S.up), a = E.bestPlan(E.upgraded(d, u), S.rep).profit; u[k] = (u[k] || 0) + 1; return E.r2(E.bestPlan(E.upgraded(d, u), S.rep).profit - a); }
  A.shop = function () {
    var id = Math.min(100, S.day), h = '<p class="note">You have <b>' + M(S.cash) + '</b>. Some things are a bad deal. Look at the number before you buy.</p>';
    Object.keys(UP).forEach(function (k) { var n = S.up[k] || 0, t = T.up[k], p = UP[k][n], g = p && LEVELS[id - 1].weather !== undefined ? upGain(k) : 0; h += '<div class="panel urow">' + ic(t[1], 54) + '<div><b>' + t[0] + '</b><span class="lv">' + UP[k].map(function (_, i) { return '<u class="' + (i < n ? 'on' : '') + '"></u>'; }).join('') + '</span><p>' + (n ? 'Now: ' + upText(k, n) + '. ' : '') + (p ? (n ? 'Next: ' : '') + upText(k, n + 1) + '.' : 'Best level.') + '</p>' + (p ? '<small>Best plan on day ' + id + ': ' + (g > 0 ? '+' + M(g) + ' profit' : 'no extra profit') + '</small>' : '') + '</div>' + (p ? '<button class="b mini ' + (S.cash >= p ? 'yes' : 'poor') + '" data-a="buy" data-v="' + k + '">' + M(p) + '</button>' : ic('check', 40)) + '</div>'; });
    flat('shop', 'Upgrades', 'shop', h + '<p class="note">The day goals do not grow with your upgrades, so good upgrades make days easier.</p>');
  };
  A.buy = function (k) { var n = S.up[k] || 0, p = UP[k][n]; if (!p) return; if (S.cash - p < 10) { toast(S.cash < p ? 'You need ' + M(p - S.cash) + ' more.' : 'Keep at least $10 for lemons.'); return; } S.cash = E.r2(S.cash - p); S.up[k] = n + 1; save(); top(); Snd.play('win'); W.upgrades(S.up); var y = $('#ui').scrollTop; A.shop(); $('#ui').scrollTop = y; toast(T.up[k][0] + ' is on your stand now.'); };
  A.expert = function () { S.expert = S.expert ? 0 : 1; save(); toast(S.expert ? 'Expert mode is on. Good luck!' : 'Normal mode is on.'); A.map(); };
  A.day = function (v) { v = +v; if (v > S.day && !S.all && !S.expert) { toast('Finish day ' + S.day + ' first.'); return; } day(v); };
  A.flip = function (v, el) { el.classList.toggle('fl'); };
  A.profile = function () {
    var h = '<div class="panel center"><div class="avs">'; for (var i = 0; i < 6; i++) h += '<button class="av' + (S.av === i ? ' on' : '') + '" data-a="av" data-v="' + i + '" aria-label="Avatar ' + (i + 1) + '">' + avatar(i, 52) + '</button>';
    h += '</div><input id="pname" maxlength="18" placeholder="Your name" value="' + esc(S.name) + '" aria-label="Your name"></div><div class="panel"><h2>My Price Skill</h2><p class="note">Grows when you choose well without a hint.</p>';
    var ics = { cost: 'lemon', demand: 'crowd', stock: 'cups', ads: 'flyer', comp: 'rocco' }; Object.keys(SKN).forEach(function (k) { h += '<div class="sk">' + ic(ics[k], 36) + '<b>' + SKN[k] + '</b><div class="bar"><u style="width:' + Math.min(100, S.skill[k]) + '%"></u></div><em>' + S.skill[k] + '</em></div>'; });
    flat('profile', 'Profile', 'person', h + '</div>' + '<div class="row">' + btn('settings', 'Settings', 'mini', 'gear') + btn('about', 'About', 'mini', 'info') + '</div>');
  };
  function avatar(i, z) { return ic(['person', 'av1', 'av2', 'av3', 'av4', 'av5'][i], z); }
  A.av = function (v) { S.av = +v; save(); A.profile(); };
  function sw(k, t, i) { return '<button class="sw' + (S[k] ? ' on' : '') + '" data-a="sw" data-v="' + k + '" role="switch" aria-checked="' + !!S[k] + '">' + ic(i, 38) + '<b>' + t + '</b><u></u></button>'; }
  A.settings = function () { flat('settings', 'Settings', 'gear', '<div class="panel">' + sw('mus', 'Music', 'music') + sw('snd', 'Sound', 'sound') + sw('vib', 'Vibration', 'vib') + (S.all || S.seen.tester ? sw('all', 'Test mode: open all days', 'lock') : '') + '</div><div class="grid2">' + btn('backup', 'Backup', '', 'save') + btn('restore', 'Restore', '', 'back') + btn('how', 'How to play', '', 'quest') + btn('about', 'About', '', 'info') + btn('privacy', 'Privacy', '', 'shield') + btn('reset', 'Start again', 'red', 'trash') + '</div>'); };
  A.sw = function (k) { S[k] = S[k] ? 0 : 1; save(); sets(); A.settings(); };
  function sets() { Snd.set('music', !!S.mus); Snd.set('sound', !!S.snd); Snd.set('vib', !!S.vib); }
  A.backup = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'price-and-pour', save: S })], { type: 'application/json' })); a.download = 'price-and-pour-backup.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); toast('Backup file saved.'); };
  A.restore = function () { $('#file').click(); };
  function restore(f) { var r = new FileReader(); r.onload = function () { try { var o = JSON.parse(r.result); if (o.app !== 'price-and-pour' || !o.save || !(o.save.day >= 1)) throw 0; var n = fresh(); Object.keys(n).forEach(function (k) { if (o.save[k] != null && typeof o.save[k] === typeof n[k]) n[k] = o.save[k]; }); S = n; save(); sets(); top(); DU.look(); DU.badge(); toast('Your progress is back.'); A.home(); } catch (e) { toast('This file is not a Price & Pour backup.'); } }; r.readAsText(f); }
  A.reset = function () { modal(ic('trash', 80) + '<h2>Start again?</h2><p>Your stars, money and cards on this phone will be deleted.</p><div class="row">' + btn('close', 'Keep my game', 'mint') + btn('reset2', 'Delete', 'red') + '</div>'); };
  A.reset2 = function () { S = fresh(); save(); sets(); top(); DU.look(); DU.badge(); A.home(); };
  A.how = function () { flat('how', 'How to play', 'quest', T.how.map(function (x) { return '<div class="panel hrow">' + ic(x[0], 58) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></div>'; }).join('') + '<p class="note">' + T.model + '</p>'); };
  A.about = function () { flat('about', 'About', 'info', '<div class="panel center"><img class="spin" data-a="coin5" src="img/coin.webp" width="130" height="130" alt=""><h2>Price &amp; Pour Lemonade Stand</h2><p>Version ' + T.version + '. Made by HiProgress.</p><p>Find the best price. Learn supply and demand while you play.</p><p class="note">' + T.model + '</p><p class="note">People and dogs: Microsoft Rocketbox (MIT). Houses, shops and cars: Gazebo models by Nate Koenig, Cole Biesemeyer and others (CC BY 3.0, changed). Trees: EZ-Tree by Daniel Greenheck (MIT). All licences are in LICENSES.txt.</p><p class="note">Speed now: <b id="fps">' + fpsTxt() + '</b></p></div><div class="row">' + btn('update', 'Check for update', 'mini', 'rewind') + btn('privacy', 'Privacy Policy', 'mini', 'shield') + '</div>'); };
  A.privacy = function () { flat('privacy', 'Privacy Policy', 'shield', '<div class="panel left"><p>This app is made by HiProgress.</p><p><b>No personal data.</b> The app has no login, no tracking and no analytics. Your progress and your name stay only on your phone. The same is true for your Price Detective notes.</p><p><b>Calendar.</b> The reminder is optional. The app opens your calendar with a ready event. It cannot read your calendar.</p><p><b>Internet.</b> The product strip loads pictures of HiProgress products from the internet. The picture server sees a normal picture request, as with every website.</p><p><b>Links.</b> A tap on a product opens products.hiprogress.com in your browser.</p><p><b>Delete.</b> Use Settings, then Start again, or remove the app.</p><p><b>Contact:</b> dmkrim@gmail.com</p></div>'); };
  var c5 = 0; A.coin5 = function () { if (++c5 === 5) { c5 = 0; S.seen.tester = 1; save(); toast('Test mode is in Settings now.'); } };
  A.close = function () { closeModal(); };

  /* ---------- morning ---------- */
  function expertDay(d) { d = Object.assign({}, d, { hint: 0 }); delete d.range; d.goal = Object.assign({}, d.goal); if (d.goal.type === 'profit') d.goal.k = Math.min(0.9, (d.goal.k || 0.7) + 0.1); if (d.id === 1) d.goal = { type: 'profit', k: 0.8 }; return d; }
  A.endless = function () { /* the same mixed day for everybody with the same number, slowly harder */
    var n = S.endless + 1, R = E.rng(n * 97 + 5), pool = LEVELS.filter(function (d) { return d.id > 20 && !d.boss && !d.crazy; }), b = pool[Math.floor(R() * pool.length)], d = Object.assign({}, b, { id: 100 + n, hint: 0, luck: 0.05, crowdLine: n % 5 === 0 ? 'full' : 'short' }); delete d.card;
    d.people = Math.round(b.people * (0.92 + R() * 0.16)); if (!d.bulk) d.cost = E.r2(Math.max(0.5, b.cost + (Math.floor(R() * 5) - 2) * 0.25)); if (!d.chance) d.weather = ['sunny', 'sunny', 'cloudy', 'hot', 'rain'][Math.floor(R() * 5)]; d.goal = { type: 'profit', k: Math.min(0.88, (d.chance || d.helpers ? 0.52 : 0.64) + n * 0.006) }; day(d.id, d);
  };
  function info(id) { if (sp(id)) { var q = Daily.special(id - 1e5); return [q.name, q.text, '']; } return T.days[id - 1] || ['Endless day ' + (id - 100), 'Grandma: "No plan today. Only you, the weather and the people."', '']; }
  function day(id, own) {
    if (sp(id)) Object.keys(S.tries).concat(Object.keys(S.best)).forEach(function (k) { if (sp(+k) && +k !== id) { delete S.tries[k]; delete S.best[k]; } });
    var d = own || LEVELS[id - 1]; if (!own && S.expert) d = expertDay(d); S.tries[id] = (S.tries[id] || 0) + 1; save(); var up = sp(id) ? d : E.upgraded(d, S.up);
    var lo = d.range ? d.range[0] : E.STEP, hi = d.range ? d.range[1] : (d.maxPrice || 6), mx = E.maxCups(up);
    G = { d: d, up: up, own: own, id: id, seed: sp(id) ? id : id * 7919 + S.tries[id] - 1, rep: sp(id) ? 50 : S.rep, guest: sp(id) ? 0 : DU.guest(id), met: 0, lo: lo, hi: hi, mx: mx, plan: { price: d.range ? E.r2(lo) : E.r2(Math.max(1, Math.round((d.lo || 1) * 4) / 4)), cups: d.cupsFixed || Math.round(mx * 0.3), ad: 0, ice: 0, rec: 0, help: 0, bulk: 0, menu: 0, order: 0 }, hinted: false, tips: 0, tipN: 0, rewound: false, guess: null };
    fast = 1; W.crowdLine.close(); W.towers.hide(); W.D.clear(); W.time(-.05, true); morning();
  }
  function scene() { var d = G.d; W.place(d.loc); veil(); Snd.song(d.loc - 1); W.setWeather(d.weather); W.upgrades(S.up); W.props({ truck: d.boss || d.rival, crazy: d.crazy, gran: d.id <= 10 }); look(); }
  function look() { var p = G.plan; W.ads(p.ad, G.d.loc === 10); W.extras({ ice: p.ice, rec: p.rec, help: p.help }); }
  function ctl(k, icon, label, val, lock) { return '<div class="ctl' + (lock ? ' lock' : '') + '" data-k="' + k + '">' + ic(icon, 44) + '<div class="cm"><div class="cl"><span>' + label + '</span><b id="v-' + k + '">' + val + '</b></div><div class="cr"><button class="pm" data-a="step" data-v="' + k + ',-1" aria-label="' + label + ' down">&minus;</button><input type="range" id="r-' + k + '" data-k="' + k + '" aria-label="' + label + '"><button class="pm" data-a="step" data-v="' + k + ',1" aria-label="' + label + ' up">+</button></div></div></div>'; }
  var OK = ['ad', 'ice', 'rec', 'help', 'bulk', 'menu', 'order'];
  function small(k, o, i, d) { /* the numbers of one choice */
    if (k === 'ad') return i ? M(o.cost) + ', +' + o.people + ' people' : 'free'; if (k === 'ice' || k === 'rec') return i ? '+' + M(o.cost) + ' a cup' : 'free'; if (k === 'help') return i ? M(o.cost) + ', ' + Math.round((1 / o.f - 1) * 100) + '% faster' : 'free';
    if (k === 'bulk') return M(o.cost) + ' a cup' + (o.min ? ', pay ' + o.min + ' or more' : ''); if (k === 'menu') return i ? 'signs ' + M(o.cost) : 'free'; return i ? o.n + ' cups x ' + M(o.price) + ', delivery ' + M(o.fee) : 'free';
  }
  function choice(k) { var d = G.d, o = E.options(G.up, k), nm = T.opt[k === 'ad' && d.loc === 10 ? 'stands' : k]; return '<div class="ctl ads" data-g="' + k + '">' + ic(nm.icon, 38) + '<div class="cm"><div class="cl"><span>' + nm.t + '</span></div><div class="tabs">' + o.map(function (x, i) { return '<button data-a="opt" data-v="' + k + ',' + i + '" class="' + (G.plan[k] === i ? 'on' : '') + '">' + T.optName(k, i, d) + '<small>' + small(k, x, i, d) + '</small></button>'; }).join('') + '</div></div></div>'; }
  A.opt = function (v, el) { v = v.split(','); G.plan[v[0]] = +v[1]; el.parentNode.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', i === +v[1]); }); look(); sum(); };
  function goalText() { var d = G.d, g = E.goal(d, G.rep), alt = d.chance ? [T.weather[d.chance.alt].toLowerCase(), E.goal(d, G.rep, d.chance.alt)] : null; return T.goal(g, d, alt); }
  function morning(change) {
    var d = G.d, t = info(d.id); go('morning'); scene(); W.mode('morning'); W.time(.13, false, .032); W.sign(M(G.plan.price)); W.cups(G.plan.cups);
    var has = OK.filter(function (k) { return E.options(d, k); }), wt = d.chance ? T.weather[d.weather] + ' ' + Math.round((1 - d.chance.p) * 100) + '%' : T.weather[d.weather], ws = d.chance ? T.weather[d.chance.alt] + ' ' + Math.round(d.chance.p * 100) + '%' : 'about ' + E.peopleCount(G.up) + ' people';
    var h = '<div class="sheet" id="sheet"><div class="hd"><b>' + (change ? 'Change one thing' : (d.id > 100 ? (sp(d.id) ? 'Today: ' : '') : 'Day ' + d.id + ': ') + t[0]) + '</b></div>';
    if (!change) h += '<p class="news">' + t[1] + (d.rival ? ' <b>Rocco sells here for ' + M(d.rival.price) + '.</b>' : '') + '</p>';
    h += '<div class="chips"><span>' + ic(d.weather, 30) + '<b>' + wt + '</b><small>' + ws + '</small></span><span>' + ic('lemon', 30) + '<b id="unit">' + M(d.cost) + '</b><small>cost of 1 cup</small></span><span>' + ic('target', 30) + '<b>Goal</b><small>' + goalText() + '</small></span></div>';
    if (change) h += '<p class="news">The same people will come again. Pick what to change.</p><div class="tabs pk">' + [['price', 'Price', 'price']].concat(d.cupsFixed ? [] : [['cups', 'Cups', 'cups']]).concat(has.map(function (k) { var o = T.opt[k === 'ad' && d.loc === 10 ? 'stands' : k]; return [k, o.t.split(' ')[0], o.icon]; })).map(function (x) { return '<button data-a="pick" data-v="' + x[0] + '" class="' + (G.pick === x[0] ? 'on' : '') + '">' + ic(x[2], 28) + x[1] + '</button>'; }).join('') + '</div>';
    if (!change || G.pick === 'price') h += ctl('price', 'price', 'Price of 1 cup', M(G.plan.price));
    if (!d.cupsFixed && (!change || G.pick === 'cups')) h += ctl('cups', 'cups', 'Cups to prepare', G.plan.cups);
    has.forEach(function (k) { if (!change || G.pick === k) h += choice(k); });
    h += '<div class="foot"><span id="sum"></span>' + (d.hint === 1 && !change && t[2] ? '<button class="hint" data-a="hint" aria-label="Hint">' + ic('bulb', 34) + '</button>' : '') + btn(change ? 'open' : d.id === 1 ? 'open' : 'guess', change ? 'Play again' : 'Open the stand', 'yes', 'cup') + '</div>';
    if (d.hint === 2 && !change) h += '<p class="tip">' + ic('grandma', 34) + '<span>' + t[2] + '</span></p>';
    h += '</div>'; ui(h, 'bottom scroll'); G.change = !!change; bind(); sum();
    if (d.id === 1 && !S.seen.hand) { var c = $('.cr'); if (c) c.insertAdjacentHTML('beforeend', '<div class="hand">' + ic('hand', 46, 'still') + '</div>'); }
    setTimeout(fit, 20);
  }
  function fit() { var s = $('#sheet'); W.pad(s ? Math.min(s.offsetHeight, $('#stage').offsetHeight * .62) : 0, 0); }
  function lim(k) { return k === 'price' ? [G.lo, G.hi, E.STEP] : k === 'guess' ? [0, G.plan.cups, 1] : k === 'case' ? [G.cs.step || 1, G.cs.maxPrice, G.cs.step || 1] : [1, G.mx, 1]; }
  function bind() { document.querySelectorAll('#ui input[type=range]').forEach(function (r) { var k = r.dataset.k, l = lim(k); r.min = l[0]; r.max = l[1]; r.step = l[2]; r.value = val(k); shade(r); }); }
  function shade(r) { r.style.setProperty('--p', (r.value - r.min) / (r.max - r.min || 1) * 100 + '%'); }
  function val(k) { return k === 'guess' ? G.guess : k === 'case' ? G.casePrice : G.plan[k]; }
  function setVal(k, v) { var l = lim(k); v = E.r2(Math.max(l[0], Math.min(l[1], Math.round(v / l[2]) * l[2]))); if (v === val(k)) return; if (k === 'guess') G.guess = v; else if (k === 'case') G.casePrice = v; else G.plan[k] = v; if (k === 'price') W.sign(M(v)); if (k === 'cups') W.cups(v); var o = $('#v-' + k); o.textContent = k === 'price' ? M(v) : k === 'case' ? '$' + v : v; o.classList.remove('bump'); void o.offsetWidth; o.classList.add('bump'); var r = $('#r-' + k); r.value = v; shade(r); Snd.play('tick'); var hd = $('.hand'); if (hd) { hd.remove(); S.seen.hand = 1; } sum(); }
  A.step = function (v) { v = v.split(','); setVal(v[0], val(v[0]) + (+v[1]) * lim(v[0])[2]); };
  A.pick = function (v) { if (G.first) G.plan = Object.assign({}, G.first.plan); G.pick = v; morning(true); };
  A.hint = function () { G.hinted = true; modal(ic('grandma', 90) + '<h2>Grandma says</h2><p>' + info(G.id)[2] + '</p>' + btn('close', 'Thank you', 'mint')); };
  function sum() { var o = $('#sum'); if (!o) return; var p = G.plan, u = E.cupCost(G.up, p), c = Math.max(p.cups, E.pick(G.up, p, 'bulk').min || 0) * u + E.fixedCost(G.up, p) + (E.pick(G.up, p, 'order').n || 0) * u + (E.pick(G.up, p, 'order').fee || 0), be = E.breakEven(G.up, p); $('#unit').textContent = M(u); o.innerHTML = 'You pay now<b>' + M(c) + '</b>' + (G.d.rent ? '<small>' + (be < 0 ? 'No profit at this price' : 'Break-even: ' + be + ' cups') + '</small>' : ''); }
  A.guess = function () {
    G.guess = Math.round(G.plan.cups * 0.5); go('guess'); W.mode('morning');
    ui('<div class="sheet" id="sheet"><div class="hd"><b>Your guess</b></div><p class="news">How many of your ' + G.plan.cups + ' cups will you sell today? A good guess gives $3.</p>' + ctl('guess', 'cup', 'I will sell', G.guess) + '<div class="foot"><span></span>' + btn('open', 'Start the day', 'yes', 'sunny') + '</div></div>', 'bottom'); bind(); fit();
  };

  /* ---------- the day ---------- */
  A.open = function () {
    if (G.change && G.pick == null) { toast('Pick one thing first.'); return; }
    if (G.change) { var f = G.first.plan; if (['price', 'cups'].concat(OK).every(function (k) { return f[k] === G.plan[k]; })) { toast('Change it a little first.'); return; } }
    go('day'); G.run = new E.Run(G.up, G.plan, { seed: G.seed, rep: G.rep }); G.run.goalDay = G.d; W.towers.hide(); W.setWeather(G.run.weather); W.D.start(G.run, G.guest); W.bank(0); W.time(.15); W.pad(76, 58); fast = G.change ? 2 : 1; G.ev = [11, 24, 36]; G.dogAt = G.d.id >= 4 && G.d.id % 3 === 1 ? 17 : 0; G.qk = 0; if (G.d.chance) setTimeout(function () { if (screen === 'day') toast(G.run.weather === G.d.weather ? 'The forecast was right: ' + T.weather[G.run.weather].toLowerCase() + '.' : 'Surprise! Today it is ' + T.weather[G.run.weather].toLowerCase() + '.'); }, 1300); if (!G.change) G.tips = 0;
    ui('<div class="hud"><span>' + ic('cup', 26) + '<b id="h-s">0</b></span><span>' + ic('cups', 26) + '<b id="h-c">' + G.plan.cups + '</b></span><span>' + ic('coins', 26) + '<b id="h-m">$0</b></span><button data-a="pause" aria-label="Pause">' + ic('pause', 24, 'still') + '</button><div class="bar"><u id="h-t"></u></div></div><div class="why"><span id="w-price"></span><span id="w-soldout"></span><span id="w-line"></span><span id="w-rocco"></span></div><div class="dayb"><button class="sq" data-a="squeeze">' + ic('lemon', 44) + '<span>Serve faster!<small id="rdy"><u></u><u></u><u></u></small></span></button><button class="b spd' + (fast > 1 ? ' on' : '') + '" data-a="speed">' + ic('fast', 26, 'still') + '<span>2x</span></button></div>', 'hudw');
    pop(G.change ? 'Again!' : 'Open!'); Snd.play('bell'); G.words = {};
  };
  A.speed = function (v, el) { fast = fast > 1 ? 1 : 2; el.classList.toggle('on', fast > 1); };
  /* every tap helps: it serves the waiting person faster, or fills up to 3 glasses for the next people */
  A.squeeze = function () {
    if (!G || !G.run || screen !== 'day' || paused) return; var r = G.run.squeeze(); if (!r) return; W.squeeze(); if (r === 'full') { Snd.play('ice'); if (!G.words.rd) word('rd', 'Ready!'); } else Snd.play('squeeze'); Snd.vib(12); ready(); var b = $('.sq'); if (b) { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
    if (!S.seen.fast) { S.seen.fast = 1; save(); paused = true; modal('<div class="gls"><u></u><u></u><u></u></div><h2>Serve faster!</h2><p>Tap to fill 3 glasses. The next people get them at once. Nobody waits, and some tip $1.</p><p class="note">You do not get extra cups to sell.</p>' + btn('resume', 'Got it', 'mint', 'check')); }
  };
  /* a small picture flies over the scene */
  function flyTo(h, a, b, d, end) { var e = document.createElement('div'); e.className = 'fly'; e.innerHTML = h; e.style.transform = 'translate(' + a.x + 'px,' + a.y + 'px)'; $('#fx').appendChild(e); void e.offsetWidth; e.style.transition = 'transform ' + d + 's cubic-bezier(.3,.1,.4,1)'; e.style.transform = 'translate(' + b.x + 'px,' + b.y + 'px)'; setTimeout(function () { e.remove(); if (end && screen === 'day') end(); }, d * 1000); }
  function tag(t, p) { var e = document.createElement('b'); e.className = 'tagw'; e.textContent = t; e.style.left = Math.max(40, Math.min($('#stage').offsetWidth - 40, p.x)) + 'px'; e.style.top = p.y + 'px'; $('#fx').appendChild(e); setTimeout(function () { e.remove(); }, 900); }
  function served(c) {
    var p = W.D.pos(c), st = $('#stage').getBoundingClientRect(), u = $('#rdy'); if (!u) return; var q = u.getBoundingClientRect(), a = { x: q.left - st.left + q.width / 2, y: q.top - st.top };
    flyTo('<u class="gl"></u>', a, p, .42, function () { tag('Fast!', { x: p.x, y: p.y - 34 }); });
    if (++G.qk % 4 === 0 && !G.change) { G.tips += 1; var j = W.project(1.2, 1.3, .2); setTimeout(function () { if (screen !== 'day') return; flyTo(ic('coin', 34), p, j, .6, function () { Snd.play('coin'); tag('+$1 tip', j); }); }, 450); }
  }
  function ready() { var b = G.run.bank, u = document.querySelectorAll('#rdy u'); W.bank(b); for (var i = 0; i < u.length; i++) u[i].style.setProperty('--f', Math.max(0, Math.min(1, b - i)) * 100 + '%'); }
  A.pause = function () { if (screen !== 'day' || paused) return; paused = true; modal(ic('pause', 60, 'still') + '<h2>Pause</h2>' + btn('resume', 'Go on', 'mint', 'play') + btn('again', 'Start this day again', '', 'rewind') + btn('home', 'Main screen', '', 'back')); };
  A.resume = function () { paused = false; closeModal(); };
  A.again = function () { closeModal(); var p = G.plan; day(G.id, G.own); G.plan = p; morning(); };
  function word(k, w) { if (!G.words[k]) { G.words[k] = 1; pop(w); } }
  function stepDay(dt) {
    var r = G.run, ev = r.tick(dt), i; W.D.events(ev);
    for (i = 0; i < ev.length; i++) { var e = ev[i]; if (e.type === 'sold') { if (e.quick) served(e.c); if (W.D.guest === e.c && !G.change) { G.met = G.guest; toast(DU.person(G.guest)[1] + ' is happy to see you.'); } Snd.play(r.sold % 3 ? 'coin' : 'ice'); if (r.sold === 3) word('f', 'Fresh!'); if (r.cups === 0) word('so', 'Sold Out!'); } if (e.type === 'left') { Snd.play('sad'); var w = $('#w-' + e.why); w.innerHTML = ic({ price: 'price', soldout: 'soldout', line: 'clock', rocco: 'rocco' }[e.why], 24) + '<b>' + r.left[e.why] + '</b> ' + T.reasons[e.why]; w.className = 'on'; } if (e.type === 'end') { setTimeout(evening, 900 / fast); } }
    if (ev.length) { $('#h-s').textContent = r.sold; $('#h-c').textContent = r.cups; $('#h-m').textContent = M(r.rev); ready(); }
    if (W.D.guest) { var gp = W.D.guestPos(), gt = $('#gtag'); if (gp && !gt) { $('#labels').insertAdjacentHTML('beforeend', '<div class="lt gt" id="gtag">' + DU.person(G.guest)[1] + '</div>'); gt = $('#gtag'); } if (gt) { gt.hidden = !gp; if (gp) gt.style.transform = 'translate(-50%,-100%) translate(' + Math.max(50, Math.min($('#stage').offsetWidth - 50, gp.x)) + 'px,' + gp.y + 'px)'; } }
    $('#h-t').style.width = Math.min(100, r.t / E.DAY * 100) + '%'; W.time(.15 + Math.min(1, r.t / E.DAY) * .8, false, .5);
    if (!G.change) { if (G.ev.length && r.t > G.ev[0]) { G.ev.shift(); W.tip(); } if (G.dogAt && r.t > G.dogAt) { G.dogAt = 0; Snd.play('dog'); W.dog(function () { toast('The dog took a lemon and ran away!'); }); } }
  }
  function tapScene(x, y) { if (screen !== 'day' || paused) return; var h = W.pick(x, y); if (h) { G.tips += 1; toast(h === 'dog' ? 'You saved the lemon! +$1 tip' : '+$1 tip'); Snd.play('coin'); Snd.vib(20); } else A.squeeze(); }

  /* ---------- evening ---------- */
  function finish() { var r = G.run.result(); r.crowdBuyers = function (p) { return E.buyers(G.run.crowd, p); }; return r; }
  function evening() {
    if (screen !== 'day') return; var r = G.r = finish(); go('evening'); W.time(1.05, false, .03); W.pad(150, 60);
    if (G.change) return compare();
    var l = [{ v: E.r2(r.sales + r.order), col: '#ffc42e', t: r.order ? 'Sales, order' : 'Sales' }, { v: -r.cost, col: '#ff6f61', t: 'Cups' }], ot = [[r.adCost, G.d.loc === 10 ? 'Stands' : 'Ads'], [r.helpCost, 'Helper'], [r.menuCost, 'Signs'], [r.fee, 'Delivery'], [r.rent, 'Rent']].filter(function (x) { return x[0]; }); if (r.other) l.push({ v: -r.other, col: '#1fa2ff', t: ot.length > 1 ? 'Other costs' : ot[0][1] }); l.push({ v: r.profit, col: r.profit >= 0 ? '#2fd0a5' : '#c0392b', t: r.profit >= 0 ? 'Profit' : 'Loss' });
    W.towers.show(l, l.length > 3 ? 1.08 : 1.5); labels(l); var x = [r.sold + ' cups sold']; if (r.waste) x.push(r.waste + ' thrown away'); if (r.spare > 0) x.push(r.spare + ' paid but not used'); if (ot.length > 1) x.push(ot.map(function (q) { return q[1].toLowerCase() + ' ' + M(q[0]); }).join(', ')); if (G.tips) x.push('tips ' + M(G.tips));
    ui('<h2 class="ttl">Evening of ' + dn(G.id) + '</h2><div class="sheet slimm" id="sheet"><p class="news">' + x.join(', ') + '</p>' + btn('after', G.d.crowdLine === 'none' ? 'See my stars' : 'Why? Meet the crowd', 'yes', G.d.crowdLine === 'none' ? 'star' : 'crowd') + '</div>', 'bottom'); Snd.play('coin');
  }
  function labels(l, num) { LAB = l; labN = num; $('#labels').innerHTML = l.map(function (q, i) { return '<div class="lb" id="lb' + i + '"><b></b></div><div class="lt" id="lt' + i + '">' + q.t + '</div>'; }).join(''); }
  function stepLabels() { if (!LAB || !$('#lb0')) return; LAB.forEach(function (q, i) { var p = W.towers.top(i), b = W.towers.base(i); if (!p) return; var e = $('#lb' + i), f = $('#lt' + i); e.style.transform = 'translate(-50%,-100%) translate(' + p.x + 'px,' + p.y + 'px)'; f.style.transform = 'translate(-50%,0) translate(' + b.x + 'px,' + b.y + 'px)'; q.s = (q.s || 0) + (q.v - (q.s || 0)) * .12; if (Math.abs(q.v - q.s) < .06) q.s = q.v; e.firstChild.textContent = labN ? Math.round(q.s) : M(q.s); }); }
  A.after = function () { if (G.d.crowdLine === 'none') return afterCrowd(); crowd(G.d.crowdLine === 'full'); };
  /* ---------- Crowd Line ---------- */
  function crowd(full, cs) {
    go('crowd'); var c = cs ? E.expected({ people: cs.people, lo: cs.lo, hi: cs.hi }, 50, 0).map(function (t, i) { return { top: t.top, m: t.m, k: t.k, look: i * 7919 + 13 }; }) : G.run.crowd, cost = cs ? cs.cost : G.r.unit, day = cs ? { maxPrice: cs.maxPrice } : G.d;
    var ps = cs ? Array.from({ length: Math.floor(cs.maxPrice / (cs.step || 1)) }, function (_, i) { return (i + 1) * (cs.step || 1); }) : E.prices(day), best = null; ps.forEach(function (p) { var v = E.profitAt(c, p, cost); if (!best || v > best.v + 1e-9) best = { p: p, v: v }; });
    var ad = cs ? 0 : E.r2(G.r.other - G.r.fee - E.orderGain(G.up, G.plan));
    G.cl = { c: c, cost: cost, ad: ad, step: cs ? cs.step || 1 : E.STEP, min: ps[0], max: Math.min(ps[ps.length - 1], Math.ceil(Math.max(c.reduce(function (a, b) { return Math.max(a, b.top); }, 0), cost) / (cs ? 1 : E.STEP)) * (cs ? 1 : E.STEP)), best: best, mine: cs ? G.casePrice : G.r.price, price: cs ? G.casePrice : G.r.price, cs: cs, full: full, still: 0, moved: false, found: false, ready: false };
    G.cl.price = Math.min(G.cl.price, G.cl.max);
    W.towers.hide(); W.crowdLine.open({ tops: c.map(function (q) { return q.top; }), looks: c.map(function (q) { return q.look; }), ms: c.map(function (q) { return q.who; }), cost: cost, price: G.cl.price, full: full }); W.time(1.5); W.pad(168, 52);
    ui('<h2 class="ttl">The Crowd Line</h2><div class="tag3 beamtag" id="bt" hidden></div><div class="sheet slimm dark" id="sheet"><p class="news" id="cl-t">' + (full ? 'Everyone comes back. Each column is the most this person will pay.' : 'The same crowd, from the highest price to the lowest.') + '</p><div class="read"><span>' + ic('price', 28) + '<b id="c-p"></b><small>price</small></span><span>' + ic('crowd', 28) + '<b id="c-b"></b><small>buyers</small></span><span>' + ic('coins', 28) + '<b id="c-v"></b><small>profit</small></span></div><div class="row"><button class="pm" data-a="cl" data-v="-1" aria-label="Lower price">&minus;</button><span id="cl-b">' + btn('skip', full ? 'Skip' : 'Skip', 'mini') + '</span><button class="pm" data-a="cl" data-v="1" aria-label="Higher price">+</button></div></div>', 'bottom'); clRead(); Snd.play('crowd');
  }
  function clRead() { var q = G.cl, f = function (x) { return q.cs ? '$' + Math.round(x) : M(x); }; $('#c-p').textContent = f(q.price); $('#c-b').textContent = E.buyers(q.c, q.price) + ' of ' + q.c.length; var v = E.profitAt(q.c, q.price, q.cost, q.ad); $('#c-v').textContent = f(v).replace('$-', '-$'); $('#c-v').className = v < 0 ? 'neg' : ''; $('#bt').textContent = f(q.price); }
  function clSet(p) { var q = G.cl; if (!q || !q.ready) return; p = E.r2(Math.max(q.min, Math.min(q.max, Math.round(p / q.step) * q.step))); if (p === q.price) return; q.price = p; q.still = 0; q.moved = true; if (q.lock) { q.lock = false; W.crowdLine.unlock(); } W.crowdLine.price(p); clRead(); Snd.play('tick'); }
  A.cl = function (v) { clSet(G.cl.price + (+v) * G.cl.step); };
  function stepCl(dt) {
    var q = G.cl, b = $('#bt'); if (!q || !b) return; if (!q.ready && W.crowdLine.ready()) { q.ready = true; b.hidden = false; $('#cl-t').innerHTML = 'Drag the golden beam up and down. Find the price with the <b>most profit</b>.' + (q.ad > 0 ? ' Other costs: ' + M(q.ad) + '.' : ''); }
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
    var c = document.createElement('canvas'), s = $('#gl'), txt = 'I found the sweet spot: ' + M(G.cl.price) + ', ' + dn(G.id); c.width = 1080; c.height = 1350; var x = c.getContext('2d'); W.render(); var k = Math.max(1080 / s.width, 1350 / s.height); x.drawImage(s, (1080 - s.width * k) / 2, (1350 - s.height * k) / 2 + 60, s.width * k, s.height * k);
    var g = x.createLinearGradient(0, 1000, 0, 1350); g.addColorStop(0, 'rgba(10,20,70,0)'); g.addColorStop(.35, 'rgba(10,20,70,.92)'); g.addColorStop(1, 'rgba(10,20,70,1)'); x.fillStyle = g; x.fillRect(0, 1000, 1080, 350); x.font = '64px "Lilita One"'; x.textAlign = 'left';
    var im = new Image(); im.onload = function () { x.drawImage(im, 40, 1100, 210, 210); [['#a85d00', 5], ['#ffd21f', 0]].forEach(function (q) { x.fillStyle = q[0]; x.fillText('I found the sweet spot:', 285, 1185 + q[1]); x.fillText(M(G.cl.price) + ', ' + dn(G.id), 285, 1265 + q[1]); }); c.toBlob(function (b) { var f = new File([b], 'sweet-spot-day-' + G.id + '.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); toast('Picture saved.'); } }, 'image/png'); }; im.src = 'img/coin.webp';
  };
  function afterCrowd() { W.crowdLine.close(); if (G.d.boss) return boss(); result(); }
  function boss() { var r = G.r; go('compare'); scene(); W.setWeather(G.run.weather); W.time(1.06, true); W.pad(150, 60); var l = [{ v: r.profit, col: '#ffc42e', t: 'You, ' + M(r.price), who: { m: 0 }, win: r.goalOk }, { v: r.rocco.profit, col: '#b9c6d3', t: 'Rocco, ' + M(r.rocco.price), who: { m: 2 }, win: !r.goalOk }]; W.towers.show(l, 2.2, true); labels(l); ui('<h2 class="ttl">You against Rocco</h2><div class="sheet slimm" id="sheet"><p class="news">Rocco sold ' + r.rocco.sold + ' cups and earned ' + M(r.rocco.profit) + '. You sold ' + r.sold + ' and earned ' + M(r.profit) + '.</p>' + btn('result', 'See my stars', 'yes', 'star') + '</div>', 'bottom'); setTimeout(function () { if (screen === 'compare') { Snd.play(r.goalOk ? 'win' : 'sad'); if (r.goalOk) { W.confetti(); pop('You win!', true); } } }, 1900); }
  A.result = function () { result(); };

  /* ---------- stars and reward ---------- */
  function result() {
    var r = G.r, d = G.d, id = G.id, first = !S.stars[id] && S.best[id] == null, h = '', extra = [], g = Math.abs((G.guess == null ? -99 : G.guess) - r.sold) <= Math.max(1, Math.round(r.sold * .1)), gain = 0;
    if (!G.paid) {
      G.paid = true; if (g && G.guess != null) { gain += 3; } gain += G.tips; var pb = S.best[id]; gain += pb == null ? r.profit : Math.max(0, r.profit - pb); S.best[id] = pb == null ? r.profit : Math.max(pb, r.profit); S.rep = Math.max(20, Math.min(80, S.rep + r.repChange)); G.g = g && G.guess != null;
      if (!G.hinted) { var k = S.skill, up = function (q, n) { k[q] = Math.min(100, k[q] + n); }; if (r.price > r.unit) up('cost', 1); if ((d.bulk && r.plan.bulk === r.best.bulk) || (d.rent && r.profit > 0)) up('cost', 2); if (r.sweetOk) up('demand', d.hint === 2 ? 1 : 3); if (r.stockOk) up('stock', d.cupsFixed ? 0 : 2); if (d.ads && r.plan.ad === r.best.ad) up('ads', d.id > 50 ? 5 : 4); if (d.rocco && r.goalOk) up('comp', 5); if (d.rival && r.sweetOk) up('comp', 4); }
    } else if (G.r2) { gain += Math.max(0, r.profit - S.best[id]); S.best[id] = Math.max(S.best[id], r.profit); G.r2 = false; }
    S.cash = E.r2(S.cash + gain); if (id > 100) { if (!sp(id) && r.goalOk && id === 101 + S.endless) S.endless++; } else { var st = S.expert ? S.xstars : S.stars; st[id] = Math.max(st[id] || 0, r.stars); if (r.goalOk && id === S.day) S.day = id + 1; } if (id === 1 && S.day === 1) S.day = 2; var loan = S.cash < 10; if (loan) S.cash = 20; if (!G.news) G.news = DU.finish(G, r); save(); top();
    go('result'); W.mode('towers'); W.time(1.15); W.pad(0, 0);
    var row = function (ok, t, x) { return '<div class="rs ' + (ok ? 'ok' : '') + '">' + ic(ok ? 'star' : 'starOff', 38, ok ? '' : 'still') + '<div><b>' + t + '</b><small>' + x + '</small></div></div>'; }, gl = r.goal;
    h = '<div class="sheet res" id="sheet"><div class="big3">' + [0, 1, 2].map(function (i) { return '<span style="animation-delay:' + (.25 + i * .32) + 's" class="' + (i < r.stars ? 'in' : 'no') + '">' + ic(i < r.stars ? 'star' : 'starOff', 72, i < r.stars ? '' : 'still') + '</span>'; }).join('') + '</div><h2>' + (r.stars === 3 ? 'Perfect day!' : r.goalOk ? 'Well done!' : 'Almost! One more try?') + '</h2>' +
      row(r.goalOk, T.goal(gl, d), 'Your profit: ' + M(r.profit) + (r.rocco ? ', Rocco: ' + M(r.rocco.profit) : '')) + row(r.sweetOk, r.price === r.sweet ? 'Sweet spot price' : r.sweetOk ? 'Very near the sweet spot' : 'The sweet spot is waiting', 'You asked ' + M(r.price)) + row(r.stockOk, r.stockOk ? 'Smart stock' : 'Stock', r.waste + (r.waste === 1 ? ' cup' : ' cups') + ' wasted, ' + r.left.soldout + ' people got none') +
      '<p class="tip">' + ic('bulb', 36) + '<span>' + T.explain(r, G.up) + '</span></p>';
    G.news.forEach(function (q) { h += '<p class="plus">' + q[0] + '<span>' + q[1] + '</span></p>'; }); if (G.g) h += '<p class="plus">' + ic('gift', 28) + 'Good guess: +$3</p>'; if (r.greedy) h += '<p class="plus">' + ic('heart', 28) + T.greedy + '</p>'; if (loan) h += '<p class="plus">' + ic('grandma', 34) + T.loan[id % 2] + '</p>';
    var nx = T.days[id]; if (nx && id < 100) h += '<p class="tom">' + ic(LEVELS[id].weather, 26) + '<span>Tomorrow: ' + DU.wx(LEVELS[id].weather) + ', and ' + DU.person(DU.guest(id + 1))[1] + ' brings news.</span></p>';
    var can = d.id >= 12 && !G.rewound, open = sp(id) ? true : id > 100 ? S.endless >= id - 100 : r.goalOk || S.day > id; h += '<div class="grid2">' + (can ? btn('rewind', 'Rewind', 'blue', 'rewind') : btn('retry', 'Play again', '', 'rewind')) + (open ? btn('next', sp(id) ? 'Daily' : id === 100 ? 'Finish' : 'Next day', 'yes', sp(id) ? 'daily' : 'play') : btn('retry', 'Try again', 'yes', 'play')) + (id > 1 ? btn('seecl', 'Crowd Line', 'mini', 'beam') : '') + btn('map', 'Map', 'mini', 'map') + (id > 3 ? btn('shop', 'Upgrades', 'mini', 'shop') + btn('home', 'Main screen', 'mini', 'back') : '') + '</div></div>';
    ui(h, 'bottom scroll'); fit();
    for (var i = 0; i < r.stars; i++) setTimeout(function () { if (screen === 'result') { Snd.play('star'); Snd.vib(18); } }, 350 + i * 320); if (r.stars === 3) setTimeout(function () { if (screen === 'result') { W.confetti(); pop(r.waste === 0 ? 'Perfect Stock!' : 'Smart Price!'); } }, 1300);
    var c = d.card; if (c && S.cards.indexOf(c) < 0) { S.cards.push(c); save(); setTimeout(function () { if (screen === 'result') { modal('<small class="new">New idea card</small><div class="flipin">' + ic(T.cards[c][1], 110) + '</div><h2>' + T.cards[c][0] + '</h2><p>' + T.cards[c][2] + '</p>' + btn('close', 'Got it', 'mint', 'check')); Snd.play('bell'); } }, 1900 + r.stars * 200); }
  }
  A.seecl = function () { crowd(true); }; A.retry = function () { day(G.id, G.own); };
  A.next = function () { if (sp(G.id)) return A.daily(); var cs = CASES[G.id]; if (cs && !S.cases[cs.id] && !S.expert) return caseStart(cs); if (G.id === 100 && !S.expert) return A.tower(); if (G.id === 100) return A.map(); if (G.id > 100) return A.endless(); if (S.day <= G.id) S.day = G.id + 1; save(); day(G.id + 1); };

  /* ---------- Rewind ---------- */
  A.rewind = function () {
    G.rewound = true; G.first = { plan: Object.assign({}, G.plan), r: G.r }; go('compare'); W.towers.hide(); /* same people */
    W.pad(20, 40); ui('<h2 class="ttl">Rewind the Day</h2><div class="vhs"></div>', ''); replay();
  };
  function replay() { /* record the finished day again very fast, then run it backwards */
    var r = new E.Run(G.up, G.first.plan, { seed: G.seed, rep: G.rep }); W.setWeather(r.weather); W.D.start(r, G.guest); var n = 0; while (!r.over && n++ < 3000) { W.D.events(r.tick(.05)); W.D.step(.05); } W.clearFx(); W.time(.95, true); Snd.play('rewind'); Snd.vib(60);
    W.D.rewind(function () { if (screen !== 'compare') return; W.D.clear(); G.pick = null; morning(true); });
  }
  function compare() {
    var a = G.first.r, b = G.r; go('compare'); W.time(1.05, false, .03); W.pad(170, 60); var win = b.profit > a.profit, l = [{ v: a.profit, col: '#aebccb', t: 'Before', who: { m: 0, ghost: 1 }, win: false }, { v: b.profit, col: '#ffc42e', t: 'After', who: { m: 0 }, win: win }]; W.towers.show(l, 2.2, true); labels(l);
    var pk = G.pick, nm = function (r) { return pk === 'price' ? M(r.price) : pk === 'cups' ? r.plan.cups + ' cups' : '"' + T.optName(pk, r.plan[pk], G.d) + '"'; }, was = nm(a), is = nm(b), df = E.r2(b.profit - a.profit);
    ui('<h2 class="ttl">Same people, one change</h2><div class="sheet slimm" id="sheet"><p class="news">You changed ' + was + ' to ' + is + '. ' + (df > 0 ? 'This brought ' + M(df) + ' more profit.' : df < 0 ? 'This took away ' + M(-df) + ' of profit. Now you know!' : 'The profit stayed the same.') + '</p>' + btn('cmpok', win ? 'Keep the new day' : 'Keep the first day', 'yes', 'check') + '</div>', 'bottom');
    setTimeout(function () { if (screen === 'compare') Snd.play(win ? 'win' : 'sad'); if (win) W.confetti(); }, 1700);
  }
  A.cmpok = function () { var a = G.first.r, b = G.r, better = b.stars > a.stars || (b.stars === a.stars && b.profit >= a.profit); if (!better) { G.r = a; G.plan = Object.assign({}, G.first.plan); G.run = E.play(G.up, G.plan, { seed: G.seed, rep: G.rep, goalDay: G.d }); } G.r2 = true; G.change = false; result(); };

  /* ---------- real-life case ---------- */
  function caseStart(cs) { var t = T.cases[cs.id]; G.cs = cs; G.casePrice = Math.round(cs.cost * 1.2 / (cs.step || 1)) * (cs.step || 1); go('case'); W.mode('morning'); W.towers.hide(); ui('<div class="sheet res" id="sheet"><div class="center">' + ic(t.icon, 96) + '</div><h2>' + t.title + '</h2><p>' + t.who + '</p><p><b>' + t.ask + '</b></p>' + ctl('case', 'price', 'Your price', '$' + G.casePrice) + btn('casego', 'Check with the crowd', 'yes', 'crowd') + '</div>', 'bottom scroll'); bind(); fit(); }
  A.casego = function () { crowd(true, G.cs); };
  function caseEnd() { var cs = G.cs, t = T.cases[cs.id]; W.crowdLine.close(); go('case'); S.cases[cs.id] = 1; S.cash = E.r2(S.cash + 5); S.skill.demand = Math.min(100, S.skill.demand + 3); save(); top(); W.mode('towers'); W.time(1.1, true); ui('<div class="sheet res" id="sheet"><div class="center">' + ic(t.icon, 96) + '</div><h2>One more thing</h2><p>' + t.end + '</p><p class="tip">' + ic('check', 36) + '<span><b>' + t.today + '</b></span></p><p class="note">' + T.model + '</p><p class="plus">' + ic('gift', 28) + '+$5 for helping</p>' + btn('casenext', G.id === 100 ? 'Open the tower' : 'Go to ' + T.loc[LEVELS[G.id].loc - 1], 'yes', G.id === 100 ? 'tower' : 'play') + '</div>', 'bottom scroll'); fit(); Snd.play('win'); }
  A.casenext = function () { if (G.id >= 100) return A.tower(); day(G.id + 1); };

  /* ---------- after day 100: the tower opens ---------- */
  A.tower = function () {
    S.day = Math.max(S.day, 101); S.tower = 1; save(); go('compare'); G = G || {}; W.crowdLine.close(); W.towers.hide(); W.D.clear(); W.place(10); veil(); W.setWeather('sunny'); W.props({ crazy: 'gold' }); W.extras({}); W.ads(2, true); W.time(.93, true); W.time(1.12, false, .02); W.mode('tower'); W.pad(190, 50); Snd.play('win');
    ui('<h2 class="ttl">Your Lemon Tower is open!</h2><div class="sheet slimm" id="sheet"><p class="news">From one old stand to the tallest tower in the city. Grandma is so proud. ' + total() + ' of 300 stars.</p><div class="row">' + btn('cert', 'My certificate', 'yes', 'medal') + btn('map', 'Map', 'mint', 'map') + '</div></div>', 'bottom');
    pop('Congratulations!', true); var n = 0, f = setInterval(function () { if (screen !== 'compare' || W.getMode() !== 'tower' || ++n > 14) { clearInterval(f); return; } W.fire(); if (n % 3 === 1) Snd.play('fire'); }, 900);
  };
  A.cert = function () { flat('cert', 'Certificate', 'medal', '<div class="panel center"><canvas id="cc" width="1080" height="1350"></canvas><input id="pname" maxlength="18" placeholder="Your name" value="' + esc(S.name) + '" aria-label="Your name"></div><div class="row">' + btn('sharecert', 'Share', 'yes', 'gift') + btn('map', 'Map', '', 'map') + '</div>'); drawCert(); };
  function drawCert() {
    var c = $('#cc'); if (!c) return; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#fffdf0'); g.addColorStop(1, '#ffe7a0'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); x.lineWidth = 26; x.strokeStyle = '#d99a1a'; x.strokeRect(36, 36, 1008, 1278); x.lineWidth = 6; x.strokeStyle = '#1b88dc'; x.strokeRect(66, 66, 948, 1218);
    var im = new Image(); im.onload = function () { x.drawImage(im, 390, 105, 300, 300); x.textAlign = 'center'; var t = function (s, y, z, col, f) { x.font = z + 'px ' + (f || '"Lilita One"'); x.fillStyle = col; x.fillText(s, 540, y); }; t('Certificate', 510, 96, '#0f5fa6'); t('This is to say that', 590, 40, '#1d3a58', 'Nunito'); t(S.name || 'A great seller', 710, 92, '#c86a00'); t('finished 100 days of', 800, 40, '#1d3a58', 'Nunito'); t('Price & Pour Lemonade Stand', 870, 54, '#0f5fa6'); t('and found the sweet spot of price,', 945, 38, '#1d3a58', 'Nunito'); t('supply and demand.', 995, 38, '#1d3a58', 'Nunito'); t(total() + ' of 300 stars', 1105, 66, '#c86a00'); t(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 1180, 34, '#1d3a58', 'Nunito'); t('HiProgress', 1245, 42, '#d99a1a'); }; im.src = 'img/coin.webp';
  }
  A.sharecert = function () { drawCert(); setTimeout(function () { $('#cc').toBlob(function (b) { send(b, 'price-and-pour-certificate.png', 'I finished 100 days of Price & Pour!'); }, 'image/png'); }, 250); };
  function send(b, name, txt) { var f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: txt }).catch(function () {}); else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); toast('Picture saved.'); } }

  /* ---------- Back button ---------- */
  function guardOn() { if (!guard) { guard = true; try { history.pushState({ pp: 1 }, ''); } catch (e) {} } }
  window.addEventListener('popstate', function () { guard = false; if (!$('#modal').hidden && !paused) { closeModal(); if (screen !== 'home') guardOn(); return; } if (screen === 'day') { if (paused) A.resume(); else A.pause(); guardOn(); return; } if (screen === 'guess') { morning(); return; } if (screen === 'home') return; if (['about', 'how', 'privacy'].indexOf(screen) >= 0) { A.settings(); return; } if (screen === 'cert') { A.map(); return; } if (['tree', 'gifts', 'detective', 'league'].indexOf(screen) >= 0) { A.daily(); return; } if (screen === 'view') { A.collections(); return; } A.home(); });

  /* ---------- input ---------- */
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; Snd.unlock(); var a = b.dataset.a; if (a === 'squeeze' && b.dataset.t && Date.now() - b.dataset.t < 900) { b.dataset.t = 0; return; } if (a !== 'squeeze' && a !== 'step' && a !== 'cl') { Snd.play('tap'); Snd.vib(8); } if (A[a]) A[a](b.dataset.v, b); });
  document.addEventListener('input', function (e) { if (e.target.dataset.k) setVal(e.target.dataset.k, +e.target.value); if (e.target.id === 'pname') { S.name = e.target.value.trim(); save(); if (screen === 'cert') drawCert(); } });
  document.addEventListener('contextmenu', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  function initInput() {
    var st = $('#stage'); $('#file').addEventListener('change', function () { if (this.files[0]) restore(this.files[0]); this.value = ''; });
    st.addEventListener('pointerdown', function (e) { Strip.touched(); Snd.unlock(); if (e.target.closest('button,input,.sheet,.page,a')) return; var b = st.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (screen === 'crowd' && G.cl && G.cl.ready) { G.cl.drag = true; clSet(W.crowdLine.fromScreen(y)); } else if (screen === 'view' || screen === 'tree') turn = e.clientX; else tapScene(x, y); });
    st.addEventListener('pointerdown', function (e) { var b = e.target.closest('.sq'); if (b) { e.preventDefault(); b.dataset.t = Date.now(); A.squeeze(); } });
    var turn = null; window.addEventListener('pointermove', function (e) { if (turn !== null) { W.spin(e.clientX - turn); turn = e.clientX; return; } if (screen === 'crowd' && G && G.cl && G.cl.drag) { clSet(W.crowdLine.fromScreen(e.clientY - st.getBoundingClientRect().top)); G.cl.still = 0; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { turn = null; if (G && G.cl) G.cl.drag = false; }); });
    window.addEventListener('resize', function () { W.resize(); setTimeout(function () { coinRect(); if ($('#sheet') && ['morning', 'guess', 'case', 'result'].indexOf(screen) >= 0) fit(); }, 60); });
    document.addEventListener('visibilitychange', function () { Snd.sleep(document.hidden); if (document.hidden) { DU.leave(); if (screen === 'day' && !paused) A.pause(); } else { DU.back(); if (reg && Date.now() - regT > 36e5) { regT = Date.now(); reg.update().catch(function () {}); } } });
  }

  /* ---------- updates: the new version is loaded quietly and starts only on the main screen ---------- */
  var reg = null, regT = Date.now(), fresh2 = false, asked = false, gone = false;
  /* sometimes the browser keeps a ready version waiting: then one restart of the page helps, never more than one */
  var wait0 = 0; function stuck() { if (!reg || !reg.waiting) { wait0 = 0; return false; } wait0 = wait0 || Date.now(); if (Date.now() - wait0 < 12000) return false; try { if (sessionStorage.ppwait) return false; sessionStorage.ppwait = '1'; } catch (e) { return false; } return true; }
  function renew() { if (gone || document.hidden || !$('#modal').hidden || !(screen === 'home' || (asked && screen === 'about')) || !(fresh2 || stuck())) return; if (screen === 'home' || (asked && screen === 'about')) { gone = true; save(); location.reload(); } }
  function updates() {
    var sw = navigator.serviceWorker, had = !!sw.controller; sw.addEventListener('controllerchange', function () { if (!had) { had = true; return; } fresh2 = true; });
    setInterval(renew, 2000); sw.register('sw.js').then(function (r) { reg = r; }).catch(function () {});
  }
  function news() { if (S.ver === T.version) return; try { sessionStorage.removeItem('ppwait'); } catch (e) {} var old = S.ver || S.day > 1; S.ver = T.version; save(); if (old) setTimeout(function () { toast('The game was updated to ' + T.version + '.'); }, 1800); }
  A.update = function () {
    if (!reg) { toast('Updates do not work here.'); return; } if (fresh2) { asked = true; renew(); return; } if (!navigator.onLine) { toast('No internet now. Try again later.'); return; }
    toast('Looking for a new version...'); regT = Date.now(); reg.update().then(function (r) { r = r || reg; var w = r.installing || r.waiting; if (!w) { if (!fresh2) toast('You have the newest version, ' + T.version + '.'); return; } asked = true; toast('New version found. Loading...'); w.addEventListener('statechange', function () { if (w.state === 'redundant') { asked = false; toast('The update did not finish. Try again later.'); } }); }).catch(function () { toast('Could not check now. Try again later.'); });
  };

  var DU = DailyUI({ A: A, S: function () { return S; }, screen: function () { return screen; }, ic: ic, btn: btn, flat: flat, go: go, ui: ui, modal: modal, closeModal: closeModal, toast: toast, save: save, top: top, esc: esc, stars: stars, total: total, day: day, labels: labels });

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
    fonts.then(function () { set(50); return new Promise(function (r) { setTimeout(r, 30); }); }).then(function () { return W.init($('#gl')); }).then(function () { W.soft(soft); set(100); initInput(); Strip.init(); DU.look(); A.home(); DU.badge(); setTimeout(DU.back, 1400); news(); requestAnimationFrame(loop); setTimeout(function () { $('#splash').classList.add('bye'); setTimeout(function () { var s = $('#splash'); if (s) s.remove(); }, 600); }, 500); window.PP.ready = true; }).catch(function (e) { console.error(e); $('#sbar').outerHTML = '<p>This phone cannot start 3D graphics. Please update Chrome and Android System WebView.</p>'; });
    if ('serviceWorker' in navigator && location.protocol !== 'file:') updates();
  }
  start();
})();
