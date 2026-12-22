/* Daily logic without graphics: everything is calculated from the date on the phone, no internet needed. */
(function (root) {
  'use strict';
  var X = root.EXTRAS || (typeof require !== 'undefined' ? require('./extras.js') : null), E = root.Engine || (typeof require !== 'undefined' ? require('./engine.js') : null);
  var SHOP = 0.5, STORE = 60, KEEP = 7;
  function dayNo(ms) { var d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / 86400000); }
  function week(n) { return Math.floor((n + 3) / 7); } /* weeks start on Monday */
  /* lemon price of a real day: slow waves of supply plus small daily moves, $0.20 to $0.90 for the lemons of one cup */
  function price(n) { var w = Math.sin(n * 0.61) * 0.17 + Math.sin(n * 0.23 + 1.3) * 0.11 + (E.rng(n * 31 + 7)() - 0.5) * 0.14; return E.r2(Math.max(0.2, Math.min(0.9, Math.round((0.52 + w) * 20) / 20))); }
  function news(n) { var d = price(n) - price(n - 1), l = d > 0.04 ? 'up' : d < -0.04 ? 'down' : 'same', a = X.news[l]; return a[Math.floor(E.rng(n * 17 + 3)() * a.length)]; }
  function fresh(n) { return { first: n, store: [], tree: { grow: 0, water: 0, left: 0, at: 0 }, streak: 0, played: 0, saver: -1, cal: 0, calDay: 0, dod: {}, notes: [], noteDay: 0, week: week(n), pts: 0, last: 0, bestWeek: 0, reg: {}, rec: [0], drink: 0, dec: [], show: [], away: 0, rem: 0 }; }
  function clean(D, n) { D.store = D.store.filter(function (b) { return n - b[1] < KEEP && b[0] > 0; }); var w = week(n); if (w > D.week) { D.last = w === D.week + 1 ? D.pts : 0; D.bestWeek = Math.max(D.bestWeek, D.pts); D.pts = 0; D.week = w; } return D; }
  function stored(D) { return D.store.reduce(function (s, b) { return s + b[0]; }, 0); }
  function add(D, n, q, paid) { q = Math.min(q, STORE - stored(D)); if (q > 0) { var b = D.store.filter(function (x) { return x[1] === n && x[2] === paid; })[0]; if (b) b[0] += q; else D.store.push([q, n, paid]); } return Math.max(0, q); }
  /* the oldest lemons go first; every stored lemon saves the shop price of the lemons for one cup */
  function use(D, cups) { var k = 0; D.store.sort(function (a, b) { return a[1] - b[1]; }); D.store.forEach(function (b) { var t = Math.min(b[0], cups - k); b[0] -= t; k += t; }); D.store = D.store.filter(function (b) { return b[0] > 0; }); return { n: k, save: E.r2(k * SHOP) }; }
  /* one free Streak Saver every week */
  function play(D, n) { var r = ''; if (D.played === n) return r; if (D.played === n - 1) D.streak++; else if (D.played && D.played === n - 2 && D.saver !== week(n)) { D.saver = week(n); D.streak++; r = 'saver'; } else D.streak = 1; D.played = n; return r || 'new'; }
  function alive(D, n) { return D.played >= n - 1 || (D.played === n - 2 && D.saver !== week(n)) ? D.streak : 0; }
  /* lemon tree: grows with water, gives 1 lemon every 4 hours, never dies */
  function treeLemons(D, ms) { if (D.tree.grow < 2) return 0; var max = Math.min(12, 2 + D.tree.grow); return Math.min(max, Math.floor(((ms - D.tree.at) / 3600000) / 4)); }
  function water(D, n, ms) { if (D.tree.water === n) return false; D.tree.water = n; D.tree.grow = Math.min(14, D.tree.grow + 1); if (D.tree.grow === 2) D.tree.at = ms - 8 * 3600000; return true; }
  /* helper sells while the app is closed, full after 24 hours */
  function away(D, ms, loc) { if (!D.away || ms < D.away) return 0; var h = Math.min(24, (ms - D.away) / 3600000); return Math.floor(h * (0.4 + loc * 0.2)); }
  function special(n) { var i = (n * 7 + Math.floor(n / 16)) % X.rules.length, q = X.rules[i], R = E.rng(n * 13 + 1), d = { people: 44, lo: 1, hi: 5, cost: 1, weather: 'sunny', hint: 0, luck: 0.03, goal: { type: 'profit', k: 0.7 }, crowdLine: 'full', loc: 1 + Math.floor(R() * 10), id: 100000 + n }; Object.keys(q[2]).forEach(function (k) { d[k] = JSON.parse(JSON.stringify(q[2][k])); }); return { day: d, name: q[0], text: q[1], i: i }; }
  function gift(D, n) { return D.calDay < n ? X.gifts[D.cal % 28] : null; }
  root.Daily = { SHOP: SHOP, STORE: STORE, KEEP: KEEP, dayNo: dayNo, week: week, price: price, news: news, fresh: fresh, clean: clean, stored: stored, add: add, use: use, play: play, alive: alive, treeLemons: treeLemons, water: water, away: away, special: special, gift: gift };
  if (typeof module !== 'undefined') module.exports = root.Daily;
})(typeof window !== 'undefined' ? window : globalThis);
