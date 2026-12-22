/* Days 1-100. Numbers only: all texts are in texts.js. cost = cost of one cup in dollars.
   range = safe price limits (early help). hint: 2 = price tip shown, 1 = only on tap, 0 = none. */
(function (root) {
  var L = [
    { people: 16, lo: 0.75, hi: 3.0, cost: 0.50, range: [1, 2.5], cupsFixed: 10, quick: 1, hint: 2, goal: { type: 'any' }, crowdLine: 'none', card: 'profit' },
    { people: 20, lo: 0.75, hi: 3.0, cost: 0.50, range: [1, 2.5], hint: 2, goal: { k: 0.45 }, card: 'stock' },
    { people: 22, lo: 0.75, hi: 3.0, cost: 1.00, range: [1, 3], hint: 2, goal: { k: 0.55 }, card: 'cost' },
    { people: 24, lo: 0.75, hi: 3.25, cost: 0.50, range: [0.75, 3], hint: 1, goal: { type: 'nowaste', minSold: 0.5 } },
    { people: 30, lo: 0.75, hi: 3.0, cost: 0.50, weather: 'cloudy', range: [0.75, 3], hint: 1, luck: 0.05, goal: { k: 0.62 } },
    { people: 28, lo: 1.0, hi: 3.75, cost: 1.50, hint: 1, luck: 0.05, goal: { k: 0.65 } },
    { people: 40, lo: 2.0, hi: 5.0, cost: 0.75, hint: 1, luck: 0.05, goal: { k: 0.7 }, crazy: 'film' },
    { people: 44, lo: 0.75, hi: 3.25, cost: 0.50, weather: 'rain', hint: 1, luck: 0.06, goal: { k: 0.66 } },
    { people: 38, lo: 1.0, hi: 3.75, cost: 1.25, weather: 'cloudy', hint: 1, luck: 0.06, rush: [0.35, 0.6], goal: { k: 0.68 } },
    { people: 40, lo: 0.75, hi: 3.25, cost: 0.50, hint: 1, luck: 0.04, goal: { type: 'rocco' }, rocco: { price: 1.00, cost: 0.25 }, boss: 1, crowdLine: 'full' },

    { people: 40, lo: 1.0, hi: 5.0, cost: 1.00, hint: 1, goal: { k: 0.66 }, crowdLine: 'full', card: 'demand' },
    { people: 42, lo: 1.0, hi: 4.0, cost: 1.00, hint: 1, luck: 0.04, goal: { k: 0.7 }, card: 'rewind' },
    { people: 44, lo: 1.0, hi: 5.5, cost: 1.00, hint: 1, luck: 0.05, goal: { k: 0.74 }, card: 'sweet' },
    { people: 46, cost: 0.75, groups: [{ share: 0.6, lo: 0.75, hi: 2.0 }, { share: 0.4, lo: 3.25, hi: 5.25 }], hint: 1, luck: 0.05, goal: { k: 0.74 } },
    { people: 40, lo: 1.0, hi: 5.0, cost: 1.00, weather: 'hot', hint: 1, luck: 0.05, goal: { k: 0.74 } },
    { people: 40, lo: 1.0, hi: 5.0, cost: 1.00, hint: 1, luck: 0.05, ads: [{ cost: 0, people: 0 }, { cost: 8, people: 12 }, { cost: 30, people: 20 }], goal: { k: 0.76 }, card: 'ads' },
    { people: 56, lo: 1.5, hi: 6.0, cost: 1.00, hint: 1, luck: 0.06, rush: [0.4, 0.7], ads: [{ cost: 0, people: 0 }, { cost: 25, people: 10 }, { cost: 45, people: 18 }], goal: { k: 0.72 }, crazy: 'dogs' },
    { people: 44, lo: 0.75, hi: 4.25, cost: 1.25, hint: 0, luck: 0.05, goal: { type: 'sweet' } },
    { people: 56, lo: 1.0, hi: 4.5, cost: 1.75, weather: 'cloudy', hint: 0, luck: 0.07, ads: [{ cost: 0, people: 0 }, { cost: 14, people: 14 }, { cost: 28, people: 24 }], goal: { k: 0.78 } },
    { people: 48, lo: 1.0, hi: 5.0, cost: 1.00, hint: 0, luck: 0.05, ads: [{ cost: 0, people: 0 }, { cost: 10, people: 14 }, { cost: 30, people: 20 }], goal: { type: 'rocco' }, rocco: { price: 4.00, cost: 0.75 }, boss: 1, crowdLine: 'full' }
  ];
  L.slice(0, 6).forEach(function (d) { d.serve = 1.6; d.together = 4; }); L.slice(6, 8).forEach(function (d) { d.serve = 1.1; });
  var F0 = { cost: 0, people: 0 }, B = ['Beach', 0];
  function A() { L.push.apply(L, arguments); }
  /* 21-30 Beach: ice and forecast */
  A({ people: 44, lo: 1.0, hi: 5.0, cost: 0.75, weather: 'hot', ice: 0.15, hint: 1, luck: .04, goal: { k: .7 }, crowdLine: 'full', card: 'ice' },
    { people: 48, lo: 1.0, hi: 5.0, cost: 0.75, weather: 'cloudy', ice: 0.15, hint: 1, luck: .04, goal: { k: .74 } },
    { people: 46, lo: 1.0, hi: 5.0, cost: 0.50, weather: 'sunny', chance: { alt: 'rain', p: .3 }, ice: 0.15, hint: 1, luck: .04, goal: { k: .62 }, card: 'forecast' },
    { people: 44, lo: 1.0, hi: 4.5, cost: 0.75, weather: 'hot', chance: { alt: 'cloudy', p: .4 }, ice: 0.15, hint: 1, luck: .05, goal: { k: .62 } },
    { people: 50, lo: 1.0, hi: 4.0, cost: 1.00, weather: 'sunny', hint: 1, luck: .05, ice: 0.10, goal: { type: 'nowaste', minSold: .6 } },
    { people: 56, lo: 1.0, hi: 5.0, cost: 0.50, weather: 'cloudy', chance: { alt: 'rain', p: .4 }, ice: 0.10, hint: 0, luck: .05, goal: { k: .64 } },
    { people: 50, lo: 2.0, hi: 6.5, cost: 0.75, weather: 'hot', ice: 0.20, hint: 1, luck: .06, maxPrice: 8, goal: { k: .76 }, crazy: 'surf', rush: [.3, .65] },
    { people: 48, lo: 1.0, hi: 5.0, cost: 1.50, weather: 'hot', ice: 0.25, hint: 0, luck: .06, goal: { k: .76 } },
    { people: 54, lo: 1.0, hi: 4.5, cost: 0.75, weather: 'sunny', chance: { alt: 'hot', p: .4 }, ice: 0.20, hint: 0, luck: .06, goal: { k: .66 } },
    { people: 46, lo: 1.0, hi: 5.0, cost: 0.75, weather: 'hot', ice: 0.15, hint: 0, luck: .05, goal: { type: 'rocco' }, rocco: { price: 2.00, cost: .5 }, boss: 1, crowdLine: 'full' });
  /* 31-40 Stadium: rush hour, helper, stock */
  var H = function (a, b) { return [{ cost: 0, f: 1 }, { cost: a, f: .6 }, { cost: b, f: .38 }]; };
  A({ people: 56, lo: 1.5, hi: 6.0, cost: 1.00, rushes: [[.2, .42, .5], [.62, .8, .5]], serve: 2.1, helpers: H(5, 24), hint: 1, goal: { k: .6 }, crowdLine: 'full', card: 'rush' },
    { people: 60, lo: 1.5, hi: 6.0, cost: 1.00, rushes: [[.3, .55, .5]], serve: 1.6, helpers: H(5, 30), hint: 1, luck: .03, goal: { k: .7 } },
    { people: 54, lo: 1.5, hi: 5.5, cost: 1.25, rushes: [[.2, .4, .5], [.6, .8, .5]], serve: 1.9, helpers: H(4, 30), hint: 1, luck: .04, goal: { type: 'people', minSold: .8 }, card: 'lost' },
    { people: 34, lo: 1.5, hi: 6.0, cost: 1.25, serve: 1.0, helpers: H(14, 30), hint: 1, luck: .04, goal: { k: .74 } },
    { people: 60, lo: 1.5, hi: 5.0, cost: 2.00, rushes: [[.35, .6, .5]], serve: .9, helpers: H(8, 24), hint: 1, luck: .05, goal: { k: .7 } },
    { people: 62, lo: 1.0, hi: 6.0, cost: 1.00, weather: 'cloudy', rushes: [[.15, .35, .5], [.65, .85, .5]], serve: 2.2, helpers: H(5, 20), hint: 0, luck: .05, goal: { k: .62 } },
    { people: 70, lo: 2.5, hi: 7.5, cost: 1.00, rushes: [[.3, .7, .7]], serve: 1.9, helpers: H(16, 24), hint: 1, luck: .05, maxPrice: 9, goal: { k: .7 }, crazy: 'final' },
    { people: 56, lo: 1.5, hi: 5.0, cost: 1.75, rushes: [[.2, .4, .6]], serve: 1.0, helpers: H(9, 30), hint: 0, luck: .06, goal: { type: 'nowaste', minSold: .45 } },
    { people: 48, lo: 1.5, hi: 6.0, cost: 1.50, weather: 'hot', rushes: [[.3, .55, .5]], serve: 2.1, helpers: H(5, 24), hint: 0, luck: .05, goal: { k: .62 } },
    { people: 58, lo: 1.5, hi: 6.0, cost: 1.00, rushes: [[.2, .4, .5], [.6, .8, .5]], serve: 2.0, helpers: H(5, 20), hint: 0, luck: .04, goal: { type: 'rocco' }, rocco: { price: 5.40, cost: 1 }, boss: 1, crowdLine: 'full' });
  /* 41-50 Farmers Market: supply and buying in bulk */
  A({ people: 46, lo: 2.0, hi: 6.0, cost: 2.25, hint: 1, goal: { k: .72 }, crowdLine: 'full', card: 'supply' },
    { people: 50, lo: 1.5, hi: 5.5, cost: 0.50, hint: 1, luck: .03, goal: { k: .74 } },
    { people: 52, lo: 1.5, hi: 6.0, cost: 1.50, bulk: [{ cost: 1.00, min: 30 }, { cost: .75, min: 60 }], hint: 1, luck: .04, goal: { k: .76 }, card: 'bulk' },
    { people: 36, lo: 1.5, hi: 6.0, cost: 1.25, bulk: [{ cost: 1.00, min: 40 }, { cost: .75, min: 70 }], hint: 1, luck: .04, goal: { k: .76 } },
    { people: 62, lo: 1.0, hi: 5.0, cost: 1.75, weather: 'sunny', bulk: [{ cost: 1.00, min: 35 }, { cost: .75, min: 45 }], hint: 1, luck: .04, goal: { k: .76 } },
    { people: 56, lo: 1.5, hi: 5.0, cost: 2.50, hint: 0, luck: .05, goal: { type: 'sweet' } },
    { people: 60, lo: 2.0, hi: 7.0, cost: 1.75, bulk: [{ cost: 1.50, min: 35 }, { cost: 1.25, min: 70 }], hint: 1, luck: .05, maxPrice: 8, goal: { k: .76 }, crazy: 'lemon', rush: [.3, .6] },
    { people: 54, lo: 1.5, hi: 5.5, cost: 2.00, weather: 'rain', bulk: [{ cost: 1.25, min: 30 }, { cost: 1.00, min: 50 }], hint: 0, luck: .05, goal: { k: .74 } },
    { people: 60, lo: 1.5, hi: 6.0, cost: 2.00, weather: 'cloudy', bulk: [{ cost: 1.50, min: 28 }, { cost: 1.25, min: 55 }], hint: 0, luck: .06, goal: { k: .78 } },
    { people: 56, lo: 1.5, hi: 6.0, cost: 1.75, bulk: [{ cost: 1.25, min: 26 }, { cost: 1.00, min: 60 }], hint: 0, luck: .04, goal: { type: 'rocco' }, rocco: { price: 2.50, cost: 1.25 }, boss: 1, crowdLine: 'full' });
  /* 51-60 Shopping Street: posters, music, social media */
  var AD = function (a, b, c) { return [F0, { cost: a[0], people: a[1] }, { cost: b[0], people: b[1] }, { cost: c[0], people: c[1] }]; };
  A({ people: 40, lo: 2.0, hi: 7.0, cost: 1.25, ads: AD([10, 10], [20, 12], [45, 16]), hint: 1, maxPrice: 8, goal: { k: .76 }, crowdLine: 'full', card: 'adprofit' },
    { people: 44, lo: 1.5, hi: 5.0, cost: 2.00, ads: AD([12, 10], [20, 14], [30, 18]), hint: 1, luck: .03, goal: { k: .76 } },
    { people: 38, lo: 2.0, hi: 8.0, cost: 1.00, ads: AD([14, 8], [22, 16], [32, 24]), hint: 1, luck: .04, maxPrice: 9, goal: { k: .78 } },
    { people: 48, lo: 1.5, hi: 5.0, cost: 1.50, weather: 'rain', ads: AD([8, 14], [24, 18], [40, 22]), hint: 1, luck: .04, goal: { k: .72 } },
    { people: 42, cost: 1.25, groups: [{ share: .55, lo: 1.5, hi: 3.0 }, { share: .45, lo: 4.5, hi: 8.0 }], ads: AD([16, 8], [18, 14], [50, 20]), hint: 1, luck: .04, maxPrice: 9, goal: { k: .76 } },
    { people: 44, lo: 2.0, hi: 6.5, cost: 2.25, ads: AD([12, 6], [22, 10], [34, 14]), hint: 0, luck: .05, maxPrice: 8, goal: { k: .8 } },
    { people: 50, lo: 3.0, hi: 9.0, cost: 1.25, ads: AD([40, 8], [60, 12], [90, 18]), hint: 1, luck: .05, maxPrice: 10, goal: { k: .76 }, crazy: 'fashion', rush: [.3, .6] },
    { people: 46, lo: 1.5, hi: 6.0, cost: 1.75, ads: AD([9, 12], [26, 14], [44, 24]), hint: 0, luck: .05, goal: { type: 'sweet' } },
    { people: 40, lo: 2.0, hi: 7.0, cost: 1.50, weather: 'cloudy', ads: AD([18, 10], [20, 16], [52, 24]), hint: 0, luck: .06, maxPrice: 8, goal: { k: .8 } },
    { people: 44, lo: 2.0, hi: 7.0, cost: 1.25, ads: AD([12, 12], [30, 16], [60, 22]), hint: 0, luck: .04, maxPrice: 8, goal: { type: 'rocco' }, rocco: { price: 5.75, cost: 1 }, boss: 1, crowdLine: 'full' });
  /* 61-70 Food Court: a rival in the same place, recipes */
  var RC = function (a, qa, b, qb) { return [{ cost: 0, q: 0 }, { cost: a, q: qa }, { cost: b, q: qb }]; };
  A({ people: 56, lo: 2.0, hi: 7.0, cost: 1.00, rival: { price: 3.50, q: 0 }, hint: 1, maxPrice: 8, goal: { k: .74 }, crowdLine: 'full', card: 'compete' },
    { people: 58, lo: 2.0, hi: 7.0, cost: 1.00, rival: { price: 2.50, q: -.1 }, hint: 1, luck: .03, maxPrice: 8, goal: { k: .74 } },
    { people: 54, lo: 2.0, hi: 7.0, cost: 1.00, rival: { price: 3.00, q: 0 }, recipes: RC(.4, .15, 1.0, .35), hint: 1, luck: .03, maxPrice: 9, goal: { k: .76 }, card: 'quality' },
    { people: 56, lo: 1.5, hi: 5.0, cost: 1.00, rival: { price: 2.25, q: 0 }, recipes: RC(.5, .08, 1.25, .2), hint: 1, luck: .04, goal: { k: .74 } },
    { people: 50, lo: 2.0, hi: 7.0, cost: 1.25, weather: 'hot', rival: { price: 4.50, q: .1 }, recipes: RC(.5, .12, 1.0, .3), hint: 0, luck: .04, maxPrice: 9, goal: { k: .78 } },
    { people: 58, lo: 2.0, hi: 6.5, cost: 1.25, rival: { price: 2.75, q: 0 }, recipes: RC(.75, .25, 1.5, .4), hint: 0, luck: .05, maxPrice: 9, goal: { type: 'people', minSold: .72 } },
    { people: 64, lo: 3.0, hi: 8.0, cost: 1.00, rival: { price: 4.00, q: 0 }, recipes: RC(.5, .2, 1.25, .3), hint: 1, luck: .05, maxPrice: 10, goal: { k: .6 }, crazy: 'cook', rush: [.35, .65] },
    { people: 56, lo: 2.0, hi: 6.0, cost: 1.75, weather: 'cloudy', rival: { price: 3.25, q: 0 }, recipes: RC(.5, .2, 1.0, .25), hint: 0, luck: .05, maxPrice: 8, goal: { k: .78 } },
    { people: 60, lo: 2.0, hi: 7.0, cost: 1.25, rival: { price: 2.50, q: 0 }, recipes: RC(.4, .1, 1.1, .35), hint: 0, luck: .04, maxPrice: 9, goal: { k: .66 } },
    { people: 60, lo: 2.0, hi: 7.0, cost: 1.00, rival: { price: 2.25, q: -.05 }, recipes: RC(.4, .2, 1.0, .3), hint: 0, luck: .03, maxPrice: 9, goal: { type: 'rocco' }, rocco: { price: 2.25, cost: .75 }, boss: 1, crowdLine: 'full' });
  /* 71-80 Business District: rent, break-even, office orders */
  var OF = function (n, p, f) { return { n: n, price: p, fee: f, cost: 0 }; }, NO = { n: 0, cost: 0 };
  A({ people: 48, lo: 3.0, hi: 9.0, cost: 1.50, rent: 40, hint: 1, maxPrice: 11, goal: { k: .74 }, crowdLine: 'full', card: 'rent' },
    { people: 50, cost: 1.50, groups: [{ share: .5, lo: 2, hi: 4.5 }, { share: .5, lo: 6.5, hi: 10.5 }], rent: 60, hint: 1, luck: .03, maxPrice: 11, goal: { k: .76 } },
    { people: 44, lo: 3.0, hi: 9.0, cost: 2.00, rent: 50, hint: 1, luck: .04, maxPrice: 11, goal: { k: .76 } },
    { people: 44, lo: 3.0, hi: 9.0, cost: 1.50, rent: 50, orders: [NO, OF(20, 3.0, 5), OF(30, 2.0, 25)], hint: 1, luck: .03, maxPrice: 11, goal: { k: .8 }, card: 'order' },
    { people: 46, lo: 3.0, hi: 8.0, cost: 2.50, rent: 45, orders: [NO, OF(25, 2.75, 20), OF(40, 2.5, 10)], hint: 1, luck: .04, maxPrice: 11, goal: { k: .78 } },
    { people: 50, cost: 2.00, groups: [{ share: .4, lo: 2, hi: 5 }, { share: .6, lo: 5, hi: 10 }], weather: 'rain', rent: 30, orders: [NO, OF(15, 5, 10), OF(30, 3.5, 15)], hint: 0, luck: .05, maxPrice: 11, goal: { k: .78 } },
    { people: 56, lo: 4.0, hi: 11., cost: 1.50, rent: 80, orders: [NO, OF(50, 2.0, 40), OF(20, 2.5, 30)], hint: 1, luck: .05, maxPrice: 13, goal: { k: .76 }, crazy: 'robot', rush: [.3, .6] },
    { people: 48, lo: 3.0, hi: 8.0, cost: 2.25, rent: 55, hint: 0, luck: .05, maxPrice: 11, goal: { type: 'sweet' } },
    { people: 46, lo: 3.0, hi: 9.0, cost: 2.50, weather: 'cloudy', rent: 45, orders: [NO, OF(30, 4.0, 15), OF(60, 3.0, 20)], hint: 0, luck: .06, maxPrice: 11, goal: { k: .8 } },
    { people: 50, lo: 3.0, hi: 9.0, cost: 1.50, rent: 60, orders: [NO, OF(20, 3.5, 10), OF(40, 2.0, 30)], hint: 0, luck: .04, maxPrice: 11, goal: { type: 'rocco' }, rocco: { price: 8.00, cost: 1.5 }, boss: 1, crowdLine: 'full' });
  /* 81-90 Festival: sizes and happy hour */
  var MN = function (s, h) { return [{ kind: '', cost: 0 }, { kind: 'sizes', cost: s }, { kind: 'happy', cost: h }]; };
  A({ people: 52, lo: 2.0, hi: 7.0, cost: 1.00, big: .5, menus: MN(15, 8).slice(0, 2), hint: 1, maxPrice: 8, goal: { k: .78 }, crowdLine: 'full', card: 'sizes' },
    { people: 54, lo: 2.0, hi: 7.0, cost: 1.25, big: .12, menus: MN(25, 8).slice(0, 2), hint: 1, luck: .03, maxPrice: 8, goal: { k: .78 } },
    { people: 60, cost: .75, groups: [{ share: 1, lo: 1.5, hi: 6.5 }], big: .1, slow: .5, menus: MN(30, 4), hint: 1, luck: .03, maxPrice: 8, goal: { k: .78 }, card: 'happy' },
    { people: 56, lo: 2.0, hi: 7.0, cost: 1.50, big: .45, slow: .3, menus: MN(20, 10), hint: 1, luck: .04, maxPrice: 8, goal: { k: .8 } },
    { people: 52, lo: 2.0, hi: 7.0, cost: 2.00, weather: 'hot', big: .15, slow: .2, menus: MN(35, 15), hint: 0, luck: .04, maxPrice: 9, goal: { k: .8 } },
    { people: 58, lo: 2.0, hi: 6.5, cost: 1.25, weather: 'cloudy', chance: { alt: 'rain', p: .25 }, big: .5, slow: .2, menus: MN(18, 12), hint: 0, luck: .04, maxPrice: 8, goal: { k: .7 } },
    { people: 66, lo: 3.0, hi: 9.0, cost: 1.25, big: .6, slow: .2, menus: MN(30, 20), hint: 1, luck: .05, maxPrice: 11, goal: { k: .78 }, crazy: 'star', rush: [.4, .7] },
    { people: 56, lo: 2.0, hi: 6.5, cost: 1.75, big: .2, slow: .3, menus: MN(40, 20), hint: 0, luck: .05, maxPrice: 8, goal: { type: 'sweet' } },
    { people: 54, lo: 2.0, hi: 7.0, cost: 1.50, big: .4, slow: .3, menus: MN(24, 14), ads: [F0, { cost: 20, people: 12 }], hint: 0, luck: .06, maxPrice: 8, goal: { k: .8 } },
    { people: 58, lo: 2.0, hi: 7.0, cost: 1.25, big: .5, slow: .3, menus: MN(20, 12), hint: 0, luck: .04, maxPrice: 8, goal: { type: 'rocco' }, rocco: { price: 2.75, cost: 1.00 }, boss: 1, crowdLine: 'full' });
  /* 91-100 Lemon Tower: several stands, managers, everything together */
  var SD = function (a, na, b, nb) { return [F0, { cost: a, people: na }, { cost: b, people: nb }]; };
  A({ people: 32, lo: 3.0, hi: 10., cost: 1.50, ads: SD(40, 20, 90, 34), rent: 20, hint: 1, maxPrice: 12, goal: { k: .78 }, crowdLine: 'full', card: 'grow' },
    { people: 36, lo: 2.0, hi: 6.5, cost: 2.00, ads: SD(45, 18, 80, 34), rent: 20, hint: 1, luck: .03, maxPrice: 9, goal: { k: .78 } },
    { people: 30, lo: 3.0, hi: 9.0, cost: 1.75, ads: SD(45, 16, 60, 34), recipes: RC(.5, .08, 1.25, .3), rent: 25, hint: 1, luck: .03, maxPrice: 12, goal: { k: .7 } },
    { people: 34, lo: 2.5, hi: 8.0, cost: 2.50, ads: SD(30, 18, 85, 32), bulk: [{ cost: 1.75, min: 30 }, { cost: 1.50, min: 70 }], rent: 12, hint: 0, luck: .04, maxPrice: 10, goal: { k: .6 } },
    { people: 32, lo: 3.0, hi: 9.0, cost: 1.50, weather: 'sunny', chance: { alt: 'rain', p: .3 }, ads: SD(35, 18, 95, 32), rent: 20, hint: 1, luck: .04, maxPrice: 11, goal: { k: .5 }, card: 'plan' },
    { people: 34, lo: 3.0, hi: 9.0, cost: 1.75, ads: SD(40, 18, 70, 32), orders: [NO, OF(30, 3.0, 20), OF(50, 2.0, 10)], rent: 40, hint: 0, luck: .04, maxPrice: 11, goal: { k: .68 } },
    { people: 40, lo: 4.0, hi: 12., cost: 1.50, ads: SD(50, 16, 90, 30), recipes: RC(.75, .15, 1.5, .25), rent: 40, hint: 1, luck: .03, maxPrice: 15, goal: { k: .55 }, crazy: 'gold', rush: [.3, .6] },
    { people: 34, lo: 2.5, hi: 8.0, cost: 2.00, weather: 'cloudy', ads: SD(45, 14, 60, 34), big: .5, menus: MN(20, 12).slice(0, 2), rent: 10, hint: 0, luck: .04, maxPrice: 10, goal: { k: .7 } },
    { people: 36, lo: 3.0, hi: 9.0, cost: 2.25, ads: SD(40, 16, 95, 30), rival: { price: 4.50, q: 0 }, recipes: RC(.5, .2, 1.25, .3), rent: 25, hint: 0, luck: .04, maxPrice: 12, goal: { k: .68 } },
    { people: 38, lo: 3.0, hi: 10., cost: 1.75, ads: SD(45, 18, 75, 32), recipes: RC(.5, .15, 1.5, .25), rent: 30, hint: 0, luck: .03, maxPrice: 13, goal: { type: 'rocco' }, rocco: { price: 8.25, cost: 1.75 }, boss: 1, crowdLine: 'full' });
  L.slice(30, 40).forEach(function (d) { d.maxLine = 4; if (d.rushes) { d.serve *= 1.12; d.rushes.forEach(function (r) { r[2] = r[2] + 0.15; }); } });
  var CX = { 4: 'waste', 14: 'segment', 15: 'peak', 34: 'idle', 52: 'margin', 62: 'pricewar', 78: 'fixed', 88: 'simple' }; Object.keys(CX).forEach(function (k) { L[k - 1].card = L[k - 1].card || CX[k]; });
  L.forEach(function (d, i) { d.id = i + 1; d.loc = Math.floor(i / 10) + 1; d.weather = d.weather || 'sunny'; d.crowdLine = d.crowdLine || 'short'; d.goal.type = d.goal.type || 'profit'; });
  root.LEVELS = L;
  root.CASES = { 10: { id: 'hair', people: 40, lo: 10, hi: 50, cost: 10, maxPrice: 60, step: 1 }, 20: { id: 'phone', people: 50, lo: 20, hi: 100, cost: 30, maxPrice: 110 },
    30: { id: 'taxi', people: 40, lo: 8, hi: 40, cost: 8, maxPrice: 50 }, 40: { id: 'bakery', people: 60, lo: 2, hi: 14, cost: 3, maxPrice: 18 }, 50: { id: 'flowers', people: 50, lo: 15, hi: 65, cost: 25, maxPrice: 80 },
    60: { id: 'gym', people: 48, lo: 20, hi: 90, cost: 12, maxPrice: 110 }, 70: { id: 'pizza', people: 60, lo: 6, hi: 24, cost: 6, maxPrice: 30 }, 80: { id: 'photo', people: 40, lo: 60, hi: 240, cost: 40, maxPrice: 300, step: 5 },
    90: { id: 'craft', people: 50, lo: 10, hi: 60, cost: 16, maxPrice: 75 }, 100: { id: 'you', people: 50, lo: 20, hi: 120, cost: 25, maxPrice: 140 } };
  if (typeof module !== 'undefined') module.exports = { LEVELS: L, CASES: root.CASES };
})(typeof window !== 'undefined' ? window : globalThis);
