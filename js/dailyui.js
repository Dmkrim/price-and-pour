/* Screens of the daily part: gifts, streak, lemon tree, market, Day of the Day, detective, league, collections. Logic is in daily.js, texts of the characters in extras.js */
window.DailyUI = function (c) {
  'use strict';
  var L = Daily, X = EXTRAS, M = Engine.money, r2 = Engine.r2, W = World, T = TEXTS, A = c.A, ic = c.ic, btn = c.btn, flat = c.flat, tab = 'rec', cur = null, ref = null, why = 0, hour = 19;
  function ms() { return window.PPT || Date.now(); }
  function today() { return L.dayNo(ms()); }
  function D() { var n = today(), S = c.S(); if (!S.d) S.d = L.fresh(n); if (ref !== S.d) ref = S.d = Object.assign(L.fresh(n), S.d); return L.clean(S.d, n); }
  function pay(v) { var S = c.S(); S.cash = r2(S.cash + v); }
  function done() { c.save(); c.top(); badge(); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function badge() { var d = D(), n = today(), on = L.gift(d, n) || d.tree.water !== n || L.treeLemons(d, ms()) >= 4 || d.box >= 1, b = document.querySelector('#nav [data-a=daily]'); if (b) b.classList.toggle('dot', !!on); }
  function newRecipe(d) { for (var i = 0; i < 40; i++) if (d.rec.indexOf(i) < 0) { d.rec.push(i); return i; } return -1; }
  function look() { var d = D(); W.drink(X.recipes[d.drink] ? X.recipes[d.drink][1] : '#ffd935'); W.decor(d.show); }
  function wx(w) { return { sunny: 'sunny day', hot: 'hot day', cloudy: 'cloudy day', rain: 'rainy day', snow: 'snow' }[w]; }

  /* ---------- helper: sells a little while the app is closed ---------- */
  function leave() { var d = D(); d.away = ms(); c.save(); }
  function back() { var d = D(), S = c.S(), l = Math.min(10, Math.floor((Math.min(S.day, 100) - 1) / 10) + 1), v = S.day > 3 ? L.away(d, ms(), l) : 0; if (!d.away) { d.away = ms(); c.save(); } if (v < 1) return badge(); d.box = Math.min(Math.floor(24 * (0.4 + l * 0.2)), (d.box || 0) + v); d.away = ms(); c.save(); badge(); if (c.screen() === 'home') c.modal(ic('coins', 100) + '<h2>Welcome back!</h2><p>Your helper sold a little while you were away.</p>' + btn('box', 'Collect ' + M(d.box), 'yes', 'coin')); }
  A.box = function () { var d = D(); c.closeModal(); if (!d.box) return; pay(d.box); c.toast('+' + M(d.box) + ' from your helper'); d.box = 0; Snd.play('win'); done(); if (c.screen() === 'daily') A.daily(); };

  /* ---------- Daily page ---------- */
  function tile(a, i, t, s, on) { return '<button class="tile' + (on ? ' dot' : '') + '" data-a="' + a + '">' + ic(i, 62) + '<b>' + t + '</b><small>' + s + '</small></button>'; }
  function tomorrow() { var S = c.S(), i = Math.min(S.day, 100), d = LEVELS[i - 1], g = S.day <= 100 ? person(guest(i)) : null, sp = L.special(today() + 1); return 'Tomorrow: ' + sp.name + (g ? '. Next game day: ' + wx(d.weather) + ', and ' + g[1] + ' brings news.' : '.'); }
  A.daily = function () {
    var d = D(), n = today(), S = c.S(), st = L.alive(d, n), sp = L.special(n), g = L.gift(d, n), t = d.tree, lem = L.treeLemons(d, ms()), can = S.day > 3, h = '';
    if (d.box >= 1) h += '<div class="panel drow">' + ic('coins', 60) + '<div><b>Helper</b><p>Sold a little while you were away.</p></div>' + btn('box', '+' + M(d.box), 'yes mini') + '</div>';
    h += '<div class="panel center sunp">' + ic('sunny', 64 + Math.min(st, 14) * 5) + '<h2>' + (st ? plural(st, 'day') + ' in a row' : 'Start your sun today') + '</h2><p>' + (d.played === n ? 'Done for today. Your sun is shining.' : 'Play one day today and your sun grows.') + '</p><small>' + (d.saver === L.week(n) ? 'Streak Saver: used this week.' : 'Streak Saver: ready. It saves one missed day every week.') + '</small></div>';
    h += '<div class="panel dod"><div class="drow">' + ic(sp.day.rival ? 'rocco' : sp.day.weather, 66) + '<div><small class="new">Day of the Day</small><b>' + sp.name + '</b><p>' + sp.text + '</p></div></div><div class="row">' + (d.dod[n] ? '<span class="st3">' + c.stars(d.dod[n], 26) + '</span>' : '') + btn('special', can ? (d.dod[n] != null ? 'Play again' : 'Play') : 'Opens after day 3', can ? 'yes' : 'poor', can ? 'play' : 'lock') + '</div><small>The same rule for everybody today.</small></div>';
    h += '<div class="tiles">' + tile('gifts', 'gift', 'Gift calendar', g ? 'Your gift is here!' : 'Next gift tomorrow', g) + tile('tree', 'tree', 'My Lemon Tree', t.water !== n ? 'Give it water' : lem ? plural(lem, 'lemon') + ' ready' : 'Growing', t.water !== n || lem >= 4) + tile('detective', 'detect', 'Price Detective', d.noteDay === n ? 'Done for today' : 'Write one real price') + tile('league', 'league', 'Weekly league', plural(d.pts, 'point') + ' this week') + '</div>';
    h += '<p class="tom pan2">' + ic(LEVELS[Math.min(S.day, 100) - 1].weather, 30) + '<span>' + tomorrow() + '</span></p>'; if (n > d.first) h += '<div class="row">' + btn('remind', 'Remind me daily', 'mini', 'bell') + '</div>';
    flat('daily', 'Daily', 'daily', h); badge();
  };
  A.special = function () { if (c.S().day <= 3) { c.toast('First finish day 3. Then this opens.'); return; } var sp = L.special(today()); sp.day.loc = Math.min(sp.day.loc, 10); c.day(sp.day.id, sp.day); };

  /* ---------- 28 gifts ---------- */
  function gname(g) { return g[0] === 'cash' ? '$' + g[1] : g[0] === 'lemons' ? g[1] + ' lemons' : g[0] === 'recipe' ? 'New recipe' : X.decor.filter(function (q) { return q[0] === g[1]; })[0][1]; }
  A.gifts = function () {
    var d = D(), n = today(), k = d.cal % 28, g = L.gift(d, n), h = '<p class="note">One box every day. If you miss a day, your calendar waits for you.</p><div class="cal">';
    for (var i = 0; i < 28; i++) { var big = i % 7 === 6, open = i < k || (!g && k === 0 && d.cal > 0), now = g && i === k; h += '<button class="gb' + (big ? ' big' : '') + (open ? ' open' : '') + (now ? ' now' : '') + '" data-a="gift" data-v="' + i + '" aria-label="Gift ' + (i + 1) + '">' + (open ? ic('check', 30, 'still') : ic('gift', big ? 46 : 38, now ? '' : 'still')) + '<em>' + (i + 1) + '</em></button>'; }
    flat('gifts', 'Gift calendar', 'gift', h + '</div><p class="note">Big gifts wait on days 7, 14, 21 and 28.</p><div class="row">' + btn('daily', 'Back', 'mini', 'back') + '</div>');
  };
  A.gift = function (v) {
    var d = D(), n = today(), g = L.gift(d, n), k = d.cal % 28; if (!g || +v !== k) { c.toast(+v < k ? 'This box is open already.' : g ? 'Open box ' + (k + 1) + ' first.' : 'The next box opens tomorrow.'); return; }
    var pic = 'coins', t = gname(g); if (g[0] === 'cash') pay(g[1]); if (g[0] === 'lemons') { pic = 'lemon'; if (!L.add(d, n, g[1], 0)) { pay(3); t = '$3 (your lemon box is full)'; } }
    if (g[0] === 'recipe') { var r = newRecipe(d); if (r < 0) { pay(15); t = '$15'; } else { pic = 'rec' + r; t = X.recipes[r][0]; } }
    if (g[0] === 'decor') { if (d.dec.indexOf(g[1]) >= 0) { pay(40); t = '$40'; } else { d.dec.push(g[1]); if (d.show.length < 3) d.show.push(g[1]); look(); pic = 'dec_' + g[1]; } }
    d.cal++; d.calDay = n; done(); A.gifts(); Snd.play('win'); Snd.vib(30); c.modal('<small class="new">Gift ' + (k + 1) + '</small><div class="openb">' + ic(pic, 130) + '</div><h2>' + t + '</h2>' + (g[0] === 'decor' && pic !== 'coins' ? '<p>It stands next to your stand now.</p>' : '') + btn('close', 'Thank you', 'mint', 'check'));
  };

  /* ---------- lemon tree ---------- */
  function garden() { W.props({}); W.ads(0); W.extras({}); W.setWeather('sunny'); W.time(0.35, true); W.pad(150, 0); }
  A.tree = function () {
    var d = D(), n = today(), t = d.tree, lem = L.treeLemons(d, ms()), wet = t.water === n; c.go('tree'); garden(); W.view({ type: 'tree', grow: t.grow, lemons: lem });
    var s = t.grow < 2 ? (wet ? 'It is growing. Come back tomorrow with more water.' : 'A young lemon tree. Give it water once a day.') : lem ? 'Your lemons are ready. Your tree got water on ' + plural(t.grow, 'day') + '.' : 'New lemons grow all day and all night.';
    c.ui('<h2 class="ttl">My Lemon Tree</h2><div class="sheet slimm" id="sheet"><p class="news">' + s + (wet ? '' : ' If you forget, it simply waits.') + '</p><div class="row">' + (wet ? '' : btn('water', 'Water', 'blue', 'drop')) + (lem ? btn('collect', 'Collect ' + lem, 'yes', 'lemon') : '') + btn('daily', 'Back', 'mini', 'back') + '</div></div>', 'bottom');
  };
  A.water = function () { var d = D(); if (!L.water(d, today(), ms())) return; W.rain1(); Snd.play('water'); done(); setTimeout(function () { if (c.screen() === 'tree') A.tree(); }, 900); };
  A.collect = function () { var d = D(), k = L.treeLemons(d, ms()), a = L.add(d, today(), k, 0); if (!k) return; if (!a) { c.toast('Your lemon box is full. Play a day to use them.'); return; } d.tree.at = ms(); W.pick1(); Snd.play('squeeze'); Snd.vib(15); done(); c.toast('+' + plural(a, 'lemon') + ' in your lemon box'); setTimeout(function () { if (c.screen() === 'tree') A.tree(); }, 700); };

  /* ---------- lemon market: the price changes every real day ---------- */
  A.market = function (v, keep) {
    var d = D(), n = today(), p = L.price(n), have = L.stored(d), S = c.S(), y = keep === 'k' ? document.querySelector('#ui').scrollTop : 0, left = 30 - (d.bought && d.bought[0] === n ? d.bought[1] : 0), h = '', mx = 0.95, bars = '';
    for (var i = 6; i >= 0; i--) { var q = L.price(n - i); bars += '<div><b>' + M(q) + '</b><u style="height:' + Math.round(q / mx * 92) + 'px" class="' + (i ? '' : 'now ') + (q < L.SHOP ? 'low' : q > L.SHOP ? 'high' : '') + '"></u><small>' + (i ? new Date((n - i) * 864e5 + 432e5).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }) : 'Today') + '</small></div>'; }
    h += '<div class="panel center"><p class="news"><b>' + L.news(n) + '</b></p><div class="mk">' + ic('lemon', 84) + '<div><span>Price of 1 lemon today</span><b>' + M(p) + '</b><small>The shop price is always ' + M(L.SHOP) + '.</small></div></div><div class="bars">' + bars + '</div></div>';
    h += '<div class="panel center"><div class="drow">' + ic('market', 60) + '<div><b>My lemon box: ' + have + ' of ' + L.STORE + '</b><p>' + (have ? 'They wait up to a week. Use them on your next days.' : 'Empty. Buy when the price is low.') + '</p></div></div><div class="row">' + [5, 10, 30].map(function (k) { var ok = S.cash - k * p >= 5 && have + k <= L.STORE && k <= left; return '<button class="b mini ' + (ok ? 'yes' : 'poor') + '" data-a="lbuy" data-v="' + k + '"><span>' + k + ' lemons<br>' + M(r2(k * p)) + '</span></button>'; }).join('') + '</div><p class="note">You can buy ' + plural(left, 'more lemon') + ' today.</p></div>';
    h += '<div class="panel left"><p>' + ic('bulb', 34) + ' <b>How it helps:</b> each stored lemon saves you ' + M(L.SHOP) + ' in the evening. So buy below ' + M(L.SHOP) + '. Above it, wait.</p><p><b>Why does the price move?</b> Few lemons and many buyers: the price goes up. Many lemons: it goes down.</p></div>';
    flat('market', 'Lemon Market', 'market', h); if (y) document.querySelector('#ui').scrollTop = y;
  };
  A.lbuy = function (v) {
    var d = D(), n = today(), k = +v, p = L.price(n), S = c.S(), b = d.bought && d.bought[0] === n ? d.bought[1] : 0; if (b + k > 30) { c.toast('The farmer sells you 30 lemons a day.'); return; } if (L.stored(d) + k > L.STORE) { c.toast('Your box holds ' + L.STORE + ' lemons.'); return; } if (S.cash - k * p < 5) { c.toast('Keep at least $5.'); return; }
    pay(-r2(k * p)); L.add(d, n, k, p); d.bought = [n, b + k]; done(); Snd.play('coin'); c.toast(p < L.SHOP ? 'Good deal: you will save ' + M(r2(k * (L.SHOP - p))) + '.' : p > L.SHOP ? 'Today lemons cost more than in the shop.' : 'Same price as in the shop.'); A.market(0, 'k');
  };

  /* ---------- price detective ---------- */
  var WHY = ['Many people want it', 'There are only a few', 'Good place or time', 'Famous name', 'It costs a lot to make', 'I do not know yet'];
  A.detective = function () {
    var d = D(), ok = d.noteDay !== today(), h = '<div class="panel"><h2>Which price surprised you today?</h2>' + (ok ? '<label>What was it?<input class="inp" id="nt" maxlength="40" placeholder="Coffee at the station"></label><label>How much?<input class="inp" id="np" maxlength="12" inputmode="decimal" placeholder="4.50"></label><p class="news">Your guess: why this price?</p><div class="whys">' + WHY.map(function (w, i) { return '<button class="' + (i === why ? 'on' : '') + '" data-a="why" data-v="' + i + '">' + w + '</button>'; }).join('') + '</div><div class="row">' + btn('note', 'Save, +$4', 'yes', 'check') + '</div>' : '<p>Good work today! Come back tomorrow with a new price.</p>') + '<p class="note">Your notes stay only on this phone.</p></div>';
    if (d.notes.length) h += '<h2>My case book</h2>' + d.notes.map(function (q, i) { return '<div class="panel drow nrow">' + ic('detect', 40, 'still') + '<div><b>' + c.esc(q[0]) + ': ' + c.esc(q[1]) + '</b><p>' + WHY[q[2]] + '</p></div><button class="x" data-a="ndel" data-v="' + i + '" aria-label="Delete note">' + ic('trash', 30, 'still') + '</button></div>'; }).join('');
    flat('detective', 'Price Detective', 'detect', h + '<div class="row">' + btn('daily', 'Back', 'mini', 'back') + '</div>');
  };
  A.why = function (v, el) { why = +v; [].forEach.call(el.parentNode.children, function (b, i) { b.classList.toggle('on', i === why); }); };
  A.note = function () { var d = D(), t = document.querySelector('#nt').value.trim(), p = document.querySelector('#np').value.trim(); if (!t || !/\d/.test(p)) { c.toast('Write the thing and its price.'); return; } if (d.noteDay === today()) return; d.notes.unshift([t, p, why]); d.notes = d.notes.slice(0, 60); d.noteDay = today(); pay(4); done(); Snd.play('win'); A.detective(); c.toast(why === 5 ? '+$4. Look again next week, maybe you will see why.' : '+$4. You think like a seller!'); };
  A.ndel = function (v) { D().notes.splice(+v, 1); c.save(); A.detective(); };

  /* ---------- weekly league: this week against your own ghosts ---------- */
  A.league = function () {
    var d = D(), left = 7 - ((today() + 3) % 7), b = Math.max(d.bestWeek, d.last), l = [{ v: d.last, col: '#aebccb', t: 'Last week', who: { m: 0, ghost: 1 }, win: false }, { v: d.pts, col: '#ffc42e', t: 'This week', who: { m: 0 }, win: d.pts > 0 && d.pts >= b }, { v: b, col: '#7fc4f2', t: 'Best week', who: { m: 0, ghost: 1 }, win: false }];
    c.go('league'); W.crowdLine.close(); W.D.clear(); W.props({}); W.ads(0); W.extras({}); W.setWeather('sunny'); W.time(0.4, true); W.pad(170, 60); W.towers.show(l, 1.5, true); c.labels(l, 1);
    var txt = !b ? 'Your first week. Set a good number to beat!' : d.pts > b ? 'A new record! You are faster than all your ghosts.' : plural(b - d.pts + 1, 'point') + ' more and you beat your best ghost.';
    c.ui('<h2 class="ttl">Weekly league</h2><div class="sheet slimm" id="sheet"><p class="news">' + txt + ' ' + plural(left, 'day') + ' left.</p><p class="note">Each star gives 10 points. The Day of the Day gives double.</p><div class="row">' + btn('daily', 'Back', 'mini', 'back') + btn('play', 'Play', 'yes', 'play') + '</div></div>', 'bottom');
  };

  /* ---------- regular customers ---------- */
  function guest(id) { return 3 + ((id * 7 + Math.floor(id / 29)) % 29); }
  function person(m) { return X.regulars.filter(function (q) { return q[0] === m; })[0]; }
  function parts(q) { var S = c.S(); if (q[0] === 1) return S.day > 100 ? 3 : S.day > 10 ? 2 : 1; var v = D().reg[q[0]]; return v ? Math.min(3, v[0]) : 0; }
  /* a story part is a reward for a sold cup, once per game day */
  function visit(m, id) { var d = D(), v = d.reg[m] || (d.reg[m] = [0, 0]); if (v[1] === id) return 0; v[1] = id; v[0]++; return v[0] <= 3 ? v[0] : 0; }

  /* called once when a day is finished and paid */
  function finish(G, r) {
    var d = D(), n = today(), out = [], sp = G.id >= 1e5, u = L.use(d, r.plan.cups), S = c.S(); if (u.n) { pay(u.save); out.push([ic('lemon', 28), 'Stored lemons used: ' + u.n + '. You saved ' + M(u.save) + '.']); }
    var pl = L.play(d, n); if (pl) out.push([ic('sunny', 30), (pl === 'saver' ? 'Streak Saver helped! ' : '') + 'Your sun grows: ' + plural(d.streak, 'day') + ' in a row']);
    d.pts += r.stars * (sp ? 20 : 10); if (sp) { var was = d.dod[G.id - 1e5] || 0; d.dod = {}; d.dod[G.id - 1e5] = Math.max(was, r.stars); if (r.stars > was) { pay((r.stars - was) * 5); out.push([ic('gift', 28), 'Day of the Day: +' + M((r.stars - was) * 5)]); } }
    if (G.met) { var k = visit(G.met, G.id), q = person(G.met); if (k) out.push([ic('reg' + G.met, 40), '<button class="lnk" data-a="story" data-v="' + G.met + ',' + k + '">' + q[1] + ' has news. Read it</button>']); }
    if (!d.rs) d.rs = 0; if (Math.floor(c.total() / 6) > d.rs) { d.rs++; var i = newRecipe(d); if (i >= 0) out.push([ic('rec' + i, 34), 'New recipe: ' + X.recipes[i][0]]); } done(); return out;
  }
  A.story = function (v) { v = v.split(','); var q = person(+v[0]); c.modal(ic('reg' + q[0], 120) + '<h2>' + q[1] + '</h2><p>' + q[2 + +v[1]] + '</p>' + btn('close', 'Nice', 'mint', 'check')); };

  /* ---------- collections ---------- */
  A.collections = function (v) {
    if (v) tab = v; var d = D(), S = c.S(), ks = Object.keys(T.cards), np = X.regulars.filter(parts).length, h = '<div class="tabs ct">' + [['rec', 'Recipes', d.rec.length, 40], ['idea', 'Ideas', S.cards.length, ks.length], ['reg', 'People', np, 30], ['dec', 'Stand', d.dec.length, 25]].map(function (t) { return '<button data-a="collections" data-v="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '<small>' + t[2] + ' of ' + t[3] + '</small></button>'; }).join('') + '</div>';
    var it = function (k, i, i2, t, has) { return '<button class="it' + (has ? '' : ' none') + (i2 ? ' use' : '') + '" data-a="item" data-v="' + k + '">' + ic(has ? i : 'lock', has ? 66 : 38, 'still') + '<b>' + t + '</b></button>'; };
    if (tab === 'rec') h += '<p class="note">Six new stars bring a new recipe. Tap one, then turn it with your finger.</p><div class="its">' + X.recipes.map(function (r, i) { var o = d.rec.indexOf(i) >= 0; return it(i, 'rec' + i, d.drink === i, o ? r[0] : 'Play on', o); }).join('') + '</div>';
    if (tab === 'reg') h += '<p class="note">They remember you. Sell them a cup on different days to hear their story.</p><div class="its">' + X.regulars.map(function (q) { var o = parts(q); return it(q[0], q[0] === 1 ? 'grandma' : 'reg' + q[0], 0, o ? q[1] : 'Not met yet', o); }).join('') + '</div>';
    if (tab === 'dec') h += '<p class="note">Buy decorations with your coins. Up to three stand next to your stand.</p><div class="its">' + X.decor.map(function (q) { return it(q[0], 'dec_' + q[0], d.show.indexOf(q[0]) >= 0, q[1] + (d.dec.indexOf(q[0]) >= 0 ? '' : '<small>$' + q[2] + '</small>'), 1); }).join('') + '</div>';
    if (tab === 'idea') { h += '<p class="note">Tap a card to turn it.</p><div class="ideas">'; ks.forEach(function (k) { var q = T.cards[k], has = S.cards.indexOf(k) >= 0; h += has ? '<button class="idea" data-a="flip"><div><section>' + ic(q[1], 74) + '<b>' + q[0] + '</b></section><section class="bk">' + q[2] + '</section></div></button>' : '<div class="idea none"><div><section>' + ic('lock', 54, 'still') + '<b>Play on</b></section></div></div>'; }); h += '</div>'; }
    flat('collections', 'Collections', 'cards', h);
  };
  A.item = function (v) {
    var d = D(), t = '', x = '', b = '', o; if (tab === 'rec') { v = +v; if (d.rec.indexOf(v) < 0) { c.toast('Get more stars for this recipe.'); return; } var r = X.recipes[v]; t = r[0]; x = r[3]; o = { type: 'recipe', col: r[1], gr: r[2] }; b = d.drink === v ? '<span class="ony">On your stand</span>' : btn('pour', 'Sell this one', 'yes', 'cup'); }
    else if (tab === 'reg') { v = +v; var q = person(v), k = parts(q); if (!k) { c.toast('You will meet this person on another day.'); return; } t = q[1]; x = '<b>' + q[2] + '.</b> ' + q.slice(3, 3 + k).join(' ') + (k < 3 ? ' <i>More news on another day.</i>' : ''); o = { type: 'person', m: v }; }
    else { var e = X.decor.filter(function (z) { return z[0] === v; })[0], own = d.dec.indexOf(v) >= 0, on = d.show.indexOf(v) >= 0; t = e[1]; x = own ? (on ? 'It stands next to your stand.' : 'It waits in your box.') : 'Price: $' + e[2] + '. Only for beauty: it does not change your sales.'; o = { type: 'decor', k: v }; b = own ? btn('put', on ? 'Put away' : 'Put on my stand', on ? '' : 'yes', 'shop') : btn('dbuy', 'Buy for $' + e[2], c.S().cash - e[2] >= 10 ? 'yes' : 'poor', 'coin'); }
    cur = v; c.go('view'); garden(); W.view(o); c.ui('<h2 class="ttl">' + t + '</h2><div class="sheet slimm" id="sheet"><p class="news">' + x + '</p><div class="row">' + b + btn('collections', 'Back', 'mini', 'back') + '</div></div>', 'bottom'); W.pad(document.querySelector('#sheet').offsetHeight + 16, 40); if (!c.S().seen.turn) { c.S().seen.turn = 1; c.save(); c.toast('Turn it with your finger.'); }
  };
  A.pour = function () { var d = D(); d.drink = cur; look(); done(); Snd.play('squeeze'); c.toast('This drink is on your stand now.'); A.item(cur); };
  A.put = function () { var d = D(), i = d.show.indexOf(cur); if (i >= 0) d.show.splice(i, 1); else { if (d.show.length > 2) d.show.shift(); d.show.push(cur); } look(); done(); Snd.play('whoosh'); A.item(cur); };
  A.dbuy = function () { var d = D(), e = X.decor.filter(function (z) { return z[0] === cur; })[0], S = c.S(); if (S.cash - e[2] < 10) { c.toast('You need ' + M(e[2] + 10 - S.cash) + ' more. Keep $10 for lemons.'); return; } pay(-e[2]); d.dec.push(cur); if (d.show.length > 2) d.show.shift(); d.show.push(cur); look(); done(); Snd.play('win'); A.item(cur); };

  /* ---------- reminder: an event in the phone calendar ---------- */
  A.remind = function () { c.modal(ic('bell', 90) + '<h2>Remind me daily</h2><p>This makes a daily event in your own calendar. You can delete it there at any time.</p><div class="tabs">' + [8, 13, 19].map(function (h) { return '<button data-a="rhour" data-v="' + h + '" class="' + (h === hour ? 'on' : '') + '">' + h + ':00</button>'; }).join('') + '</div>' + btn('rgo', 'Open my calendar', 'yes', 'daily') + btn('rfile', 'Save a calendar file', '', 'save') + btn('close', 'Not now', '')); };
  A.rhour = function (v, el) { hour = +v; [].forEach.call(el.parentNode.children, function (b) { b.classList.toggle('on', b === el); }); };
  function stamp(m) { var d = new Date(ms() + 864e5), p = function (x) { return (x < 10 ? '0' : '') + x; }; return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + 'T' + p(hour) + p(m) + '00'; }
  A.rgo = function () { window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Price & Pour: open my stand') + '&details=' + encodeURIComponent('Lemon price, gift and Day of the Day.') + '&dates=' + stamp(0) + '/' + stamp(10) + '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY'), '_blank', 'noopener'); c.closeModal(); };
  A.rfile = function () { var t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HiProgress//Price and Pour//EN', 'BEGIN:VEVENT', 'UID:price-and-pour-daily@hiprogress', 'DTSTAMP:' + new Date(ms()).toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp(0), 'DTEND:' + stamp(10), 'RRULE:FREQ=DAILY', 'SUMMARY:Price & Pour: open my stand', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Price & Pour', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'price-and-pour-reminder.ics'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); c.closeModal(); c.toast('File saved. Open it to add the event.'); };

  return { D: D, badge: badge, look: look, leave: leave, back: back, guest: guest, person: person, finish: finish, special: function () { return L.special(today()); }, tomorrow: tomorrow, wx: wx };
};
