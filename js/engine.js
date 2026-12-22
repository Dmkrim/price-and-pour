/* Price & Pour - market engine V02. No graphics and no texts in this file, so it can be tested alone.
   The rules are real, never random tricks:
   - every customer has a hidden top price; he buys only if price <= top price, a cup is ready and the line is not too long
   - weather, ice, recipe, quality and reputation move the top prices; weather and place change how many people come
   - advertising (or a second stand) brings more people, it never makes them ready to pay more
   - a rival in the same place takes the customers who get a better deal from him
   - profit = sales + orders - cost of ALL prepared cups - advertising - helper - rent                              */
(function (root) {
  'use strict';
  var STEP = 0.25, DAY = 50, ARRIVE_FROM = 2.5, ARRIVE_TO = 45, MAX_LINE = 6, SERVE = 0.85, BANK = 3;
  var WEATHER = {
    sunny:  { people: 1.00, pay: 1.00, ice: [0.90, 1.03, 1.05] }, hot:    { people: 1.25, pay: 1.20, ice: [0.78, 0.96, 1.10] },
    cloudy: { people: 0.80, pay: 0.92, ice: [1.00, 1.01, 0.95] }, rain:   { people: 0.55, pay: 0.85, ice: [1.02, 0.96, 0.88] },
    snow:   { people: 0.60, pay: 0.90, ice: [1.05, 0.92, 0.82] }
  };
  var OPTS = ['ad', 'ice', 'rec', 'help', 'bulk', 'menu', 'order'];
  function rng(seed) { var a = (seed * 2654435761) >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function fr(x) { return x - Math.floor(x); }
  function money(x) { x = r2(x); var s = Math.abs(x).toFixed(2); if (/\.00$/.test(s) && Math.abs(x) >= 10) s = s.slice(0, -3); return (x < 0 ? '-$' : '$') + s; }
  function full(p) { var q = { price: p.price, cups: p.cups }; OPTS.forEach(function (k) { q[k] = p[k] || 0; }); return q; }
  /* the list of choices of one kind on this day */
  function options(day, k) {
    if (k === 'ice') return day.ice ? [{ cost: 0 }, { cost: day.ice }, { cost: r2(day.ice * 2) }] : null;
    if (k === 'bulk') return day.bulk ? [{ cost: day.cost, min: 0 }].concat(day.bulk) : null;
    return { ad: day.ads, rec: day.recipes, help: day.helpers, menu: day.menus, order: day.orders }[k] || null;
  }
  function pick(day, plan, k) { var o = options(day, k); return o ? o[plan[k] || 0] || o[0] : { cost: 0, people: 0 }; }
  function cupCost(day, plan) { return r2((day.bulk ? pick(day, plan, 'bulk').cost : day.cost) + (day.recipes ? pick(day, plan, 'rec').cost : 0) + (day.ice ? pick(day, plan, 'ice').cost : 0)); }
  function fixedCost(day, plan) { return r2(pick(day, plan, 'ad').cost + pick(day, plan, 'help').cost + pick(day, plan, 'menu').cost + (day.rent || 0)); }
  function orderGain(day, plan) { var o = pick(day, plan, 'order'); return o.n ? r2(o.n * (o.price - cupCost(day, plan)) - (o.fee || 0)) : 0; }

  /* people spread evenly over their top prices, from lo to hi. "groups" lets a day mix kinds of people */
  function tops(day, n, pay) {
    var out = [], gs = day.groups || [{ share: 1, lo: day.lo, hi: day.hi }], left = n;
    gs.forEach(function (g, gi) { var k = gi === gs.length - 1 ? left : Math.round(n * g.share); left -= k; for (var i = 0; i < k; i++) out.push(Math.round((g.lo + (g.hi - g.lo) * (i + 0.5) / k) * pay * 1000) / 1000); });
    return out;
  }
  function wx(day) { return WEATHER[day.weather || 'sunny']; }
  function payFactor(day, rep) { var r = rep == null ? 50 : rep; return wx(day).pay * (day.quality || 1) * (day.payUp || 1) * (1 + (r - 50) / 50 * 0.05); }
  function peopleCount(day) { var w = wx(day).people; if (day.weather === 'rain' && day.rainFix) w = Math.max(w, day.rainFix); return Math.round(day.people * w * (day.peopleUp || 1)); }
  /* what this person would really pay HERE today, after recipe, ice, the rival's offer and the menu */
  function person(day, plan, top, i) {
    var taste = fr(i * 0.618034 + 0.31), loyal = fr(i * 0.754878 + 0.17), rec = day.recipes ? pick(day, plan, 'rec') : null, q = 1 + (rec ? rec.q * (0.4 + 1.2 * taste) : 0);
    if (day.ice) q *= wx(day).ice[plan.ice || 0];
    var t = top * q, c = { raw: top, base: t, top: t, m: 1, k: 1 }, menu = day.menus ? pick(day, plan, 'menu').kind : '';
    if (day.rival) { var rs = top * (1 + (day.rival.q || 0) * (0.4 + 1.2 * taste)) - day.rival.price; c.rs = rs; if (rs > 0) c.top = Math.min(t, t - Math.max(0, rs - loyal * 0.12 * top)); }
    if (fr(i * 0.56984 + 0.42) < (day.big || 0)) c.big = 1; if (fr(i * 0.324718 + 0.23) < (day.slow || 0)) c.slow = 1;
    if (menu === 'sizes' && c.big) { c.m = 1.6; c.k = 1.45; } if (menu === 'happy' && c.slow) { c.top /= 0.7; c.m = 0.7; }
    c.top = Math.round(c.top * 1000) / 1000; return c;
  }
  function build(day, n, rep, plan) { var p = payFactor(day, rep); return tops(day, n, p).concat(tops(day, pick(day, plan, 'ad').people, p)).map(function (t, i) { return person(day, plan, t, i); }); }
  function asPlan(x) { return typeof x === 'object' && x ? x : { ad: x || 0 }; }
  /* the crowd the player can expect (used for hints, goals and the sweet spot star: judged by the plan, not by luck) */
  function expected(day, rep, plan) { return build(day, peopleCount(day), rep, asPlan(plan)); }
  /* the crowd that really comes: a few more or fewer people */
  function crowd(day, seed, rep, plan) {
    plan = asPlan(plan); var R = rng(seed * 131 + 7), n = peopleCount(day), v = day.luck || 0; n = Math.max(3, Math.round(n * (1 + (R() * 2 - 1) * v)));
    var a = build(day, n, rep, plan).map(function (c, i) { c.id = i; c.ad = i >= n; c.look = Math.floor(R() * 1e6); c.state = 'wait'; c.reason = ''; return c; });
    a.forEach(function (c) { var q = rng(seed * 977 + c.id * 31 + (c.ad ? 5000 : 0)); c.kk = q(); (day.rushes || (day.rush ? [day.rush] : [])).forEach(function (r) { if (q() < (r[2] || 0.55)) c.kk = r[0] + q() * (r[1] - r[0]); }); if (day.slow) c.kk = c.slow ? 0.3 + c.kk * 0.35 : (c.kk < 0.5 ? c.kk * 0.6 : 0.7 + (c.kk - 0.5) * 0.6); });
    var s = a.slice().sort(function (x, y) { return x.kk - y.kk; }), burst = day.rush || day.rushes || day.slow;
    s.forEach(function (c, i) { c.at = ARRIVE_FROM + (ARRIVE_TO - ARRIVE_FROM) * (burst ? c.kk : 0.7 * (i + 0.5) / s.length + 0.3 * c.kk); });
    s.sort(function (x, y) { return x.at - y.at; });
    /* first days: people come in small groups, so there is a short line and fast hands are useful */
    if (day.together) s.forEach(function (c, i) { var g = Math.floor(i / day.together), k = Math.ceil(s.length / day.together); c.at = ARRIVE_FROM + (ARRIVE_TO - ARRIVE_FROM) * (g + 0.35) / k + (i % day.together) * 0.45; });
    if (day.quick) { var hi = s.reduce(function (m, c) { return c.top > m.top ? c : m; }, s[0]), at = hi.at; hi.at = s[0].at; s[0].at = at; hi.at = 2.2; s.sort(function (x, y) { return x.at - y.at; }); }
    return s;
  }
  function topOf(x) { return x.top != null ? x.top : x; }
  function buyers(list, price) { var n = 0; for (var i = 0; i < list.length; i++) if (topOf(list[i]) >= price - 1e-9) n++; return n; }
  /* profit at a price when the number of cups fits the buyers */
  function profitAt(list, price, cost, fixed) { var s = 0; for (var i = 0; i < list.length; i++) { var c = list[i]; if (topOf(c) >= price - 1e-9) s += price * (c.m || 1) - cost * (c.k || 1); } return r2(s - (fixed || 0)); }
  function prices(day) { var a = []; for (var p = STEP; p <= (day.maxPrice || 6) + 1e-9; p += STEP) a.push(r2(p)); return a; }
  function sweet(list, cost, day) { var best = null; prices(day || {}).forEach(function (p) { var v = profitAt(list, p, cost); if (!best || v > best.profit + 1e-9) best = { price: p, profit: v, buyers: buyers(list, p) }; }); return best; }

  function weathers(day) { return day.chance ? [[day.weather, 1 - day.chance.p], [day.chance.alt, day.chance.p]] : [[day.weather || 'sunny', 1]]; }
  function withWeather(day, w) { return w === day.weather ? day : Object.assign({}, day, { weather: w }); }
  /* money of a plan on paper: average people, no waiting line */
  function paper(day, plan, rep, w) {
    var d = withWeather(day, w || day.weather), l = expected(d, rep, plan), b = buyers(l, plan.price), c = cupCost(d, plan), sold = Math.min(b, plan.cups), rev = 0, extra = 0;
    for (var i = 0; i < l.length; i++) if (l[i].top >= plan.price - 1e-9) { rev += plan.price * l[i].m; extra += c * (l[i].k - 1); }
    var f = b ? sold / b : 0, buy = Math.max(plan.cups, pick(d, plan, 'bulk').min || 0); return rev * f - extra * f - buy * c - fixedCost(d, plan) + orderGain(d, plan);
  }
  function average(day, plan, rep) { return weathers(day).reduce(function (s, w) { return s + w[1] * paper(day, plan, rep, w[0]); }, 0); }
  function bestCups(day, plan, rep) { var best = null; weathers(day).forEach(function (w) { var d = withWeather(day, w[0]), n = buyers(expected(d, rep, plan), plan.price), m = pick(d, plan, 'bulk').min || 0; [n].forEach(function (c) { var q = Object.assign({}, plan, { cups: c }), v = average(day, q, rep); if (!best || v > best.v + 1e-9) best = { cups: c, v: v }; }); }); return best; }
  var memo = {};
  function combos(day) { var out = [{}]; OPTS.forEach(function (k) { var o = options(day, k); if (!o || k === 'help') return; var n = []; out.forEach(function (p) { o.forEach(function (_, i) { var q = Object.assign({}, p); q[k] = i; n.push(q); }); }); out = n; }); return out; }
  function bestFor(day, base, rep) { var best = null; prices(day).forEach(function (p) { var q = Object.assign({}, base, { price: p }), b = bestCups(day, q, rep); if (!best || b.v > best.profit + 1e-9) { q.cups = b.cups; q.profit = b.v; best = q; } }); return best; }
  function bestPlan(day, rep) {
    var key = JSON.stringify([day, rep]); if (memo[key]) return Object.assign({}, memo[key]);
    var best = null; combos(day).forEach(function (o) { var b = bestFor(day, o, rep); if (!best || b.profit > best.profit + 1e-9) best = b; });
    if (day.helpers) { /* here waiting decides, so real days are played: average of 3 days, one tap per second */
      var top = null; day.helpers.forEach(function (_, h) { for (var j = -2; j <= 2; j++) { var p = r2(best.price + j * STEP); if (p < STEP) continue; var q = Object.assign({}, best, { price: p, help: h }), c = bestCups(day, q, rep).cups; [c, Math.round(c * 0.88), Math.round(c * 0.75)].forEach(function (cc) { q = Object.assign({}, q, { cups: cc }); var v = 0; for (var s = 1; s <= 3; s++) v += money0(day, q, rep, s) / 3; if (!top || v > top.profit + 1e-9) { q.profit = v; top = q; } }); } }); best = top;
    }
    best = Object.assign(full(best), { profit: r2(best.profit) }); memo[key] = best; return Object.assign({}, best);
  }
  function money0(day, plan, rep, seed) { var run = play(Object.assign({}, day, { goal: { type: 'any' } }), plan, { rep: rep, seed: seed * 7717, taps: 1 }); return tally(run).profit; }

  /* One running day. The game calls tick() in real time, the tests call it in a loop: the same code. */
  function Run(day, plan, opt) {
    opt = opt || {}; this.base = opt.base || day; this.plan = full(plan); this.rep = opt.rep == null ? 50 : opt.rep; this.seed = opt.seed || 1;
    if (day.chance) { var luck = rng(this.seed * 389 + 11)(); day = withWeather(day, luck < day.chance.p ? day.chance.alt : day.weather); } this.day = day; this.weather = day.weather || 'sunny';
    this.crowd = crowd(day, this.seed, this.rep, this.plan); this.t = 0; this.i = 0; this.line = []; this.work = 0; this.bank = 0; this.sold = 0; this.rev = 0; this.extra = 0; this.cups = plan.cups; this.over = false; this.taps = 0; this.quick = 0;
    this.left = { price: 0, soldout: 0, line: 0, rocco: 0 }; this.serve = (day.serve || SERVE) * (day.serveUp || 1) * (pick(day, this.plan, 'help').f || 1); this.maxLine = (day.maxLine || MAX_LINE) + (day.lineUp || 0);
  }
  /* a tap always helps: it serves the waiting person faster, or fills up to 3 fresh cups for the next people */
  Run.prototype.squeeze = function () { if (this.over) return false; this.taps++; if (this.line.length) { this.work += this.serve * 0.4; return 'serve'; } if (this.cups <= 0) return false; if (this.bank >= Math.min(BANK, this.cups)) return 'full'; this.bank = Math.min(BANK, this.bank + 0.34); if (BANK - this.bank < 0.03) this.bank = BANK; return 'fill'; };
  Run.prototype.sell = function (ev, quick) { var b = this.line.shift(), c = cupCost(this.day, this.plan); b.state = 'bought'; this.sold++; this.cups--; this.rev += this.plan.price * b.m; this.extra += c * (b.k - 1); if (quick) this.quick++; ev.push({ type: 'sold', c: b, quick: quick }); };
  Run.prototype.tick = function (dt) {
    var ev = []; if (this.over) return ev; this.t += dt;
    while (this.i < this.crowd.length && this.crowd[this.i].at <= this.t) {
      var c = this.crowd[this.i++], why = '';
      if (c.top < this.plan.price - 1e-9) why = c.rs > 0 && c.base >= this.plan.price - 1e-9 ? 'rocco' : (c.rs > 0 ? 'rocco' : 'price');
      else if (this.cups - this.line.length <= 0) why = 'soldout'; else if (this.line.length >= this.maxLine) why = 'line';
      if (why) { c.state = 'left'; c.reason = why; this.left[why]++; ev.push({ type: 'left', c: c, why: why }); } else { c.state = 'line'; this.line.push(c); ev.push({ type: 'join', c: c }); }
    }
    if (this.line.length) {
      while (this.line.length && this.bank >= 0.99) { this.bank = Math.max(0, this.bank - 1); this.sell(ev, 1); }
      if (this.line.length) { this.work += dt; while (this.line.length && this.work >= this.serve) { this.work -= this.serve; this.sell(ev, 0); } }
    } else this.work = 0;
    if (this.i >= this.crowd.length && !this.line.length && this.t >= DAY) { this.over = true; ev.push({ type: 'end' }); }
    return ev;
  };
  function tally(run) {
    var d = run.day, p = run.plan, c = cupCost(d, p), o = pick(d, p, 'order'), buy = Math.max(p.cups, pick(d, p, 'bulk').min || 0), r = { price: p.price, plan: p, people: run.crowd.length, sold: run.sold, left: run.left, waste: run.cups, unit: c, spare: buy - p.cups, sales: r2(run.rev), order: o.n ? r2(o.n * o.price) : 0, orderN: o.n || 0 };
    r.cost = r2(buy * c + run.extra + (o.n || 0) * c); r.wasteCost = r2(run.cups * c); r.adCost = pick(d, p, 'ad').cost; r.helpCost = pick(d, p, 'help').cost; r.menuCost = pick(d, p, 'menu').cost; r.fee = o.fee || 0; r.rent = d.rent || 0; r.other = r2(r.adCost + r.helpCost + r.menuCost + r.fee + r.rent);
    r.profit = r2(r.sales + r.order - r.cost - r.other); return r;
  }
  Run.prototype.result = function () {
    var d = this.day, p = this.plan, r = tally(this), base = this.base; r.rep = this.rep; r.weather = this.weather; r.wanted = buyers(this.crowd, p.price); r.best = bestPlan(base, this.rep);
    var opt = Object.assign({}, p); var sw = bestFor(base, opt, this.rep), me = bestCups(base, p, this.rep); r.sweet = sw.price; r.real = sweet(this.crowd, r.unit, d); r.bestCups = me.cups;
    var fx = fixedCost(base, p) - orderGain(base, p), spare = pick(base, p, 'bulk').min || 0;
    if (d.rocco) { var rb = d.rival ? this.crowd.filter(function (c) { return c.rs > 0 && c.top < p.price - 1e-9; }).length : buyers(this.crowd.filter(function (c) { return !c.ad; }).map(function (c) { return c.raw; }), d.rocco.price); r.rocco = { price: d.rocco.price, sold: rb, profit: r2(rb * (d.rocco.price - d.rocco.cost)) }; }
    r.goal = goal(this.goalDay || base, this.rep, this.weather); r.goalOk = goalOk(r); r.sweetOk = sw.profit + fx > 0 ? me.v + fx >= (sw.profit + fx) * 0.93 - 1e-9 : false;
    var plenty = r.waste <= Math.max(1, Math.floor(p.cups * 0.12)), few = r.left.soldout <= Math.max(1, Math.floor(r.wanted * 0.12)), planned = !!base.chance && Math.abs(p.cups - me.cups) <= Math.max(1, me.cups * 0.12) || !!base.helpers && Math.abs(p.cups - r.best.cups) <= Math.max(1, r.best.cups * 0.15) && r.waste <= p.cups * 0.25;
    r.stockOk = p.cups > 0 && r.sold > 0 && ((plenty && few) || planned); r.stars = (r.goalOk ? 1 : 0) + (r.sweetOk ? 1 : 0) + (r.stockOk ? 1 : 0);
    var calm = Object.assign({}, base, { weather: 'sunny' }); delete calm.chance; var normal = bestFor(calm, opt, 50).price;
    r.greedy = d.weather === 'hot' && p.price >= normal + 0.75; r.repChange = r.greedy ? -8 : (r.left.soldout > r.wanted * 0.3 ? -2 : 2); return r;
  };
  /* goals are always calculated from the real market of the day, without the player's upgrades */
  function goal(d, rep, w) {
    var g = d.goal || { type: 'profit', k: 0.7 }, b = bestPlan(d, rep), v = d.chance ? paper(d, b, rep, w || d.weather) : b.profit;
    var bad = d.chance && w && w !== d.weather; return { type: g.type, profit: bad ? Math.floor(v * (g.k || 0.7) - Math.abs(v) * 0.2 - 8) : Math.max(1, Math.floor(v * (g.k || 0.7))), minSold: g.minSold ? Math.max(3, Math.floor(b.cups * g.minSold)) : 0 };
  }
  function goalOk(r) {
    var g = r.goal; if (g.type === 'any') return r.sold > 0;
    if (g.type === 'nowaste') return r.waste === 0 && r.sold >= g.minSold && r.profit > 0;
    if (g.type === 'people') return r.sold >= g.minSold && r.profit > 0;
    if (g.type === 'sweet') return Math.abs(r.price - r.sweet) <= STEP + 1e-9 && r.profit > 0;
    if (g.type === 'rocco') return r.profit > r.rocco.profit; return r.profit >= g.profit;
  }
  function play(day, plan, opt) { var run = new Run(day, plan, opt), dt = 0.05, k = 0, rate = (opt && opt.taps) || 0, n = 0; if (opt && opt.goalDay) run.goalDay = opt.goalDay; while (!run.over && n++ < 6000) { k += rate * dt; while (k >= 1) { k--; run.squeeze(); } run.tick(dt); } return run; }
  function maxCups(day) { var m = Math.max.apply(null, weathers(day).map(function (w) { return peopleCount(withWeather(day, w[0])); })), a = Math.max.apply(null, (day.ads || [{ people: 0 }]).map(function (x) { return x.people; })); return Math.ceil((m + a) * 1.1 / 5) * 5; }
  function breakEven(day, plan) { var f = fixedCost(day, plan) - Math.max(0, orderGain(day, plan)), m = plan.price - cupCost(day, plan); return m > 0 ? Math.max(0, Math.ceil(f / m - 1e-9)) : -1; }
  /* upgrades change one real number each */
  function upgraded(day, u) { u = u || {}; var d = Object.assign({}, day); d.peopleUp = 1 + 0.04 * (u.sign || 0); d.payUp = 1 + 0.02 * (u.decor || 0); d.serveUp = Math.max(0.5, 1 - 0.1 * (u.juicer || 0) - 0.12 * (u.helper || 0)); d.lineUp = (u.music || 0); if (u.umbrella) d.rainFix = 0.55 + 0.08 * u.umbrella; if (d.ice && u.cooler) d.ice = r2(d.ice * (1 - 0.25 * u.cooler)); if (u.stand) d.quality = (d.quality || 1) * (1 + 0.015 * u.stand); return d; }

  root.Engine = { STEP: STEP, DAY: DAY, MAX_LINE: MAX_LINE, BANK: BANK, OPTS: OPTS, WEATHER: WEATHER, rng: rng, r2: r2, money: money, crowd: crowd, expected: expected, buyers: buyers, profitAt: profitAt, prices: prices, sweet: sweet, bestPlan: bestPlan, bestFor: bestFor, Run: Run, play: play, goal: goal, peopleCount: peopleCount, maxCups: maxCups, options: options, pick: pick, cupCost: cupCost, fixedCost: fixedCost, orderGain: orderGain, breakEven: breakEven, upgraded: upgraded, paper: paper, adOf: function (d, i) { return pick(d, { ad: i }, 'ad'); } };
  if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
