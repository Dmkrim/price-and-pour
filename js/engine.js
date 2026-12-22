/* Price & Pour - market engine. No graphics and no texts in this file, so it can be tested alone.
   The rules are real, never random tricks:
   - every customer has a hidden top price
   - he buys only if price <= top price, a cup is ready and the line is not too long
   - weather, quality and reputation move the top prices; weather and place change how many people come
   - advertising brings more people of the same kind, it never makes them ready to pay more
   - profit = sales - cost of ALL prepared cups - advertising - rent                                  */
(function (root) {
  'use strict';
  var STEP = 0.25, DAY = 50, ARRIVE_FROM = 2.5, ARRIVE_TO = 45, MAX_LINE = 6, SERVE = 0.85;
  var WEATHER = {
    sunny:  { people: 1.00, pay: 1.00 }, hot:    { people: 1.25, pay: 1.20 },
    cloudy: { people: 0.80, pay: 0.92 }, rain:   { people: 0.55, pay: 0.85 }
  };
  function rng(seed) { var a = (seed * 2654435761) >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }
  function money(x) { x = r2(x); var s = Math.abs(x).toFixed(2); if (/\.00$/.test(s) && Math.abs(x) >= 10) s = s.slice(0, -3); return (x < 0 ? '-$' : '$') + s; }

  /* people spread evenly over their top prices, from lo to hi. "groups" lets a day mix kinds of people */
  function tops(day, n, pay) {
    var out = [], gs = day.groups || [{ share: 1, lo: day.lo, hi: day.hi }], left = n;
    gs.forEach(function (g, gi) {
      var k = gi === gs.length - 1 ? left : Math.round(n * g.share); left -= k;
      for (var i = 0; i < k; i++) out.push(r2((g.lo + (g.hi - g.lo) * (i + 0.5) / k) * pay * 1000) / 1000);
    });
    return out;
  }
  function payFactor(day, rep) { var w = WEATHER[day.weather || 'sunny'], r = rep == null ? 50 : rep; return w.pay * (day.quality || 1) * (1 + (r - 50) / 50 * 0.05); }
  function peopleCount(day) { return Math.round(day.people * WEATHER[day.weather || 'sunny'].people); }
  function adOf(day, i) { return (day.ads && day.ads[i || 0]) || { cost: 0, people: 0 }; }

  /* the crowd the player can expect (used for hints, goals and the sweet spot star: judged by the plan, not by luck) */
  function expected(day, rep, ad) { var p = payFactor(day, rep); return tops(day, peopleCount(day), p).concat(tops(day, adOf(day, ad).people, p)); }
  /* the crowd that really comes: a few more or fewer people */
  function crowd(day, seed, rep, ad) {
    var R = rng(seed * 131 + 7), n = peopleCount(day), v = day.luck || 0;
    n = Math.max(3, Math.round(n * (1 + (R() * 2 - 1) * v)));
    var p = payFactor(day, rep), list = tops(day, n, p), base = list.length;
    list = list.concat(tops(day, adOf(day, ad).people, p));
    var a = list.map(function (t, i) { return { id: i, top: t, ad: i >= base, look: Math.floor(R() * 1e6), k: 0, state: 'wait', reason: '' }; });
    /* order of arrival: own random stream per person, so the same people come at the same moment after Rewind */
    a.forEach(function (c) { var q = rng(seed * 977 + c.id * 31 + (c.ad ? 5000 : 0)); c.k = q(); if (day.rush && q() < 0.55) c.k = day.rush[0] + q() * (day.rush[1] - day.rush[0]); });
    var s = a.slice().sort(function (x, y) { return x.k - y.k; });
    if (day.rush) s.forEach(function (c) { c.at = ARRIVE_FROM + (ARRIVE_TO - ARRIVE_FROM) * c.k; });
    else s.forEach(function (c, i) { c.at = ARRIVE_FROM + (ARRIVE_TO - ARRIVE_FROM) * (0.7 * (i + 0.5) / s.length + 0.3 * c.k); });
    s.sort(function (x, y) { return x.at - y.at; });
    if (day.quick) { /* day 1: the first person comes at once and has a high top price */
      var hi = s.reduce(function (m, c) { return c.top > m.top ? c : m; }, s[0]), at = hi.at; hi.at = s[0].at; s[0].at = at; if (hi === s[0]) hi.at = at;
      hi.at = 2.2; s.sort(function (x, y) { return x.at - y.at; });
    }
    return s;
  }
  function buyers(list, price) { var n = 0; for (var i = 0; i < list.length; i++) if ((list[i].top != null ? list[i].top : list[i]) >= price - 1e-9) n++; return n; }
  /* profit at a price when the number of cups fits the buyers */
  function profitAt(list, price, cost, fixed) { return r2(buyers(list, price) * (price - cost) - (fixed || 0)); }
  function prices(day) { var a = []; for (var p = STEP; p <= (day.maxPrice || 6) + 1e-9; p += STEP) a.push(r2(p)); return a; }
  function sweet(list, cost, day) {
    var best = null; prices(day || {}).forEach(function (p) { var v = profitAt(list, p, cost); if (!best || v > best.profit + 1e-9) best = { price: p, profit: v, buyers: buyers(list, p) }; });
    return best;
  }
  function bestPlan(day, rep) {
    var best = null; (day.ads || [{ cost: 0, people: 0 }]).forEach(function (ad, i) {
      var s = sweet(expected(day, rep, i), day.cost, day), v = r2(s.profit - ad.cost - (day.rent || 0));
      if (!best || v > best.profit + 1e-9) best = { price: s.price, cups: s.buyers, ad: i, profit: v };
    });
    return best;
  }

  /* One running day. The game calls tick() in real time, the tests call it in a loop: the same code. */
  function Run(day, plan, opt) {
    opt = opt || {}; this.day = day; this.plan = { price: plan.price, cups: plan.cups, ad: plan.ad || 0 };
    this.rep = opt.rep == null ? 50 : opt.rep; this.seed = opt.seed || 1;
    this.crowd = crowd(day, this.seed, this.rep, this.plan.ad);
    this.t = 0; this.i = 0; this.line = []; this.work = 0; this.sold = 0; this.cups = plan.cups; this.over = false; this.taps = 0;
    this.left = { price: 0, soldout: 0, line: 0 }; this.serve = day.serve || SERVE;
  }
  Run.prototype.squeeze = function () { if (this.line.length && !this.over) { this.work += this.serve * 0.4; this.taps++; return true; } return false; };
  Run.prototype.tick = function (dt) {
    var ev = []; if (this.over) return ev; this.t += dt;
    while (this.i < this.crowd.length && this.crowd[this.i].at <= this.t) {
      var c = this.crowd[this.i++], why = '';
      if (c.top < this.plan.price - 1e-9) why = 'price';
      else if (this.cups - this.line.length <= 0) why = 'soldout';
      else if (this.line.length >= MAX_LINE) why = 'line';
      if (why) { c.state = 'left'; c.reason = why; this.left[why]++; ev.push({ type: 'left', c: c, why: why }); }
      else { c.state = 'line'; this.line.push(c); ev.push({ type: 'join', c: c }); }
    }
    if (this.line.length) {
      this.work += dt;
      while (this.line.length && this.work >= this.serve) { this.work -= this.serve; var b = this.line.shift(); b.state = 'bought'; this.sold++; this.cups--; ev.push({ type: 'sold', c: b }); }
    } else this.work = 0;
    if (this.i >= this.crowd.length && !this.line.length && this.t >= DAY) { this.over = true; ev.push({ type: 'end' }); }
    return ev;
  };
  Run.prototype.result = function () {
    var d = this.day, p = this.plan, ad = adOf(d, p.ad), exp = expected(d, this.rep, p.ad), best = bestPlan(d, this.rep);
    var sw = sweet(exp, d.cost, d), planProfit = profitAt(exp, p.price, d.cost), r = {
      price: p.price, plan: p, people: this.crowd.length, sold: this.sold, left: this.left, waste: this.cups,
      wanted: buyers(this.crowd, p.price), sales: r2(this.sold * p.price), cost: r2(p.cups * d.cost), wasteCost: r2(this.cups * d.cost), adCost: ad.cost, rent: d.rent || 0,
      sweet: sw.price, real: sweet(this.crowd, d.cost, d), best: best
    };
    r.profit = r2(r.sales - r.cost - r.adCost - r.rent);
    if (d.rocco) { var rb = buyers(this.crowd.filter(function (c) { return !c.ad; }), d.rocco.price); r.rocco = { price: d.rocco.price, sold: rb, profit: r2(rb * (d.rocco.price - d.rocco.cost)) }; }
    r.goal = goal(d, this.rep, this.crowd);
    r.goalOk = goalOk(r); r.sweetOk = sw.profit > 0 ? planProfit >= sw.profit * 0.93 - 1e-9 : false;
    r.stockOk = p.cups > 0 && r.sold > 0 && r.waste <= Math.max(1, Math.floor(p.cups * 0.12)) && r.left.soldout <= Math.max(1, Math.floor(r.wanted * 0.12));
    r.stars = (r.goalOk ? 1 : 0) + (r.sweetOk ? 1 : 0) + (r.stockOk ? 1 : 0);
    /* a very high price on a very hot day: money today, less trust tomorrow */
    var calm = Object.assign({}, d, { weather: 'sunny' }), normal = sweet(expected(calm, 50, 0), d.cost, d).price;
    r.greedy = d.weather === 'hot' && p.price >= normal + 0.75;
    r.repChange = r.greedy ? -8 : (r.left.soldout > r.wanted * 0.3 ? -2 : 2);
    return r;
  };
  /* goals are always calculated from the real market of the day */
  function goal(d, rep) {
    var g = d.goal || { type: 'profit', k: 0.7 }, b = bestPlan(d, rep), v = Math.max(1, Math.floor(b.profit * (g.k || 0.7)));
    return { type: g.type, profit: v, minSold: g.minSold ? Math.max(3, Math.floor(b.cups * g.minSold)) : 0, budget: g.budget || 0 };
  }
  function goalOk(r) {
    var g = r.goal;
    if (g.type === 'any') return r.sold > 0;
    if (g.type === 'nowaste') return r.waste === 0 && r.sold >= g.minSold && r.profit > 0;
    if (g.type === 'sweet') return Math.abs(r.price - r.sweet) <= STEP + 1e-9 && r.profit > 0;
    if (g.type === 'rocco') return r.profit > r.rocco.profit;
    return r.profit >= g.profit;
  }
  function play(day, plan, opt) { /* full day without graphics; opt.taps = squeezes per second */
    var run = new Run(day, plan, opt), dt = 0.05, k = 0, rate = (opt && opt.taps) || 0, n = 0;
    while (!run.over && n++ < 4000) { k += rate * dt; while (k >= 1) { k--; run.squeeze(); } run.tick(dt); }
    return run;
  }
  function maxCups(day) { return Math.ceil((peopleCount(day) + Math.max.apply(null, (day.ads || [{ people: 0 }]).map(function (a) { return a.people; }))) * 1.1 / 5) * 5; }

  root.Engine = { STEP: STEP, DAY: DAY, MAX_LINE: MAX_LINE, WEATHER: WEATHER, rng: rng, r2: r2, money: money, crowd: crowd, expected: expected, buyers: buyers, profitAt: profitAt, prices: prices, sweet: sweet, bestPlan: bestPlan, Run: Run, play: play, goal: goal, peopleCount: peopleCount, maxCups: maxCups, adOf: adOf };
  if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
