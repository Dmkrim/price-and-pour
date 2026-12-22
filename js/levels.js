/* Days 1-20. Numbers only: all texts are in texts.js. cost = cost of one cup in dollars.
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
  L.forEach(function (d, i) { d.id = i + 1; d.loc = i < 10 ? 1 : 2; d.weather = d.weather || 'sunny'; d.crowdLine = d.crowdLine || 'short'; d.goal.type = d.goal.type || 'profit'; });
  root.LEVELS = L;
  root.CASES = { 10: { id: 'hair', people: 40, lo: 10, hi: 50, cost: 10, maxPrice: 60, step: 1 }, 20: { id: 'phone', people: 50, lo: 20, hi: 100, cost: 30, maxPrice: 110, step: 1 } };
  if (typeof module !== 'undefined') module.exports = { LEVELS: L, CASES: root.CASES };
})(typeof window !== 'undefined' ? window : globalThis);
