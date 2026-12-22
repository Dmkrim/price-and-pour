/* All texts of the game. Simple English. Every number in an explanation comes from the engine (r = result of the day). */
(function (root) {
  var M = root.Engine ? root.Engine.money : function (x) { return '$' + x; };
  var T = root.TEXTS = {
    app: 'Price & Pour', version: 'V01.1',
    loc: ['Home Street', 'City Park', 'Beach', 'Stadium', 'Farmers Market', 'Shopping Street', 'Food Court', 'Business District', 'Festival', 'Lemon Tower'],
    days: [
      ['Your first cup', 'Grandma: "My stand and my recipe are yours now. Set a price!"', 'Most people here pay more than one dollar.'],
      ['How many cups?', 'Grandma: "Cups that nobody buys go in the bin. Choose well!"', 'Fill about half as many cups as people.'],
      ['Lemons cost more', 'News: a truck full of lemons is late. One cup costs more today.', 'When a cup costs more, a very low price leaves nothing for you.'],
      ['Waste nothing', 'Grandma: "Today I want an empty table in the evening."', 'Prepare a few cups fewer than you think.'],
      ['Gray sky', 'News: clouds all day. Fewer people will walk by.', 'Fewer people means fewer cups. A smaller price step can help.'],
      ['Expensive lemons', 'News: lemon thieves in town! One cup now costs a lot.', 'First look at the cost of one cup. Your price must be well above it.'],
      ['Crazy Day: film crew!', 'News: a movie is filmed on your street. The actors are very thirsty!', 'These people pay more than your neighbors.'],
      ['Rain, rain, rain', 'News: rain until the evening. Take an umbrella.', 'Rain brings fewer people. Prepare fewer cups.'],
      ['Everyone at once', 'News: the bus comes at noon. A long line is possible.', 'Tap fast when the line grows. Nobody likes to wait.'],
      ['Boss day: Rival Rocco', 'Rocco: "I sell for one dollar! Everybody loves me! You will lose!"', 'Rocco sells many cups. But what is left for him from every cup?'],
      ['Welcome to City Park', 'News: a new place and new people. Some have a lot, some have little.', 'People here pay up to five dollars, but only a few of them.'],
      ['One more chance', 'Grandma: "I found an old clock in the box. It can turn back a day!"', 'Play the day. Then press Rewind and change one thing.'],
      ['Between low and high', 'News: a music teacher and her students visit the park.', 'Not the lowest price and not the highest price.'],
      ['Two kinds of people', 'News: school children and rich tourists, all in one park.', 'Many people have little money. A few have much more.'],
      ['Very hot day', 'News: the hottest day of the month. Everybody is thirsty.', 'Heat brings more people, and they pay a little more.'],
      ['The first flyers', 'Printer: "Buy my flyers! More people will come to you!"', 'More people is good only if they bring more than the flyers cost.'],
      ['Crazy Day: dog show!', 'News: one hundred dogs in the park. Their owners need a drink.', 'Many people come at the same time. Be ready to tap.'],
      ['Find it alone', 'Grandma: "No hints from me today. You know enough."', ''],
      ['Three problems', 'News: clouds, expensive lemons and new flyer offers.', ''],
      ['Boss day: Rocco is back', 'Rocco: "Now I am a luxury brand! Four dollars! High price, high class!"', '']
    ],
    goal: function (g, d) {
      if (g.type === 'any') return 'Sell your first cups';
      if (g.type === 'nowaste') return 'No waste, sell ' + g.minSold + ' or more';
      if (g.type === 'sweet') return 'Find the sweet spot';
      if (g.type === 'rocco') return 'Earn more than Rocco';
      return 'Earn ' + M(g.profit) + ' profit';
    },
    weather: { sunny: 'Sunny', hot: 'Very hot', cloudy: 'Cloudy', rain: 'Rain' },
    cards: {
      profit: ['Profit', 'coins', 'Profit is what stays in your hand: the money from sales minus everything you paid.'],
      stock: ['Stock', 'cups', 'Stock is what you prepare before you sell. Too much is waste. Too little is lost sales.'],
      cost: ['Cost', 'lemon', 'Cost is what one cup takes from you. Below this price, every sale loses money.'],
      demand: ['Demand', 'crowd', 'Demand means how many people buy at each price. A higher price means fewer buyers.'],
      rewind: ['Test one thing', 'rewind', 'Change only one thing at a time. Then you know what made the difference.'],
      sweet: ['Sweet spot', 'target', 'The sweet spot is the price that brings the most profit. It is rarely the lowest or the highest.'],
      ads: ['Advertising', 'flyer', 'Advertising brings more people. It must earn more than it costs. It does not make people pay more.']
    },
    /* one friendly reason and one thing to try. 25 words maximum, numbers of the same day */
    explain: function (r, day) {
      var E = root.Engine, p = r.price, s = r.sweet, n;
      if (p <= day.cost) return 'One cup costs ' + M(day.cost) + ' and you asked ' + M(p) + '. Every cup lost money. Try ' + M(s) + '.';
      if (r.left.line > Math.max(2, r.sold * 0.15)) return r.left.line + ' people left because the line was too long. Tap faster when people wait.';
      if (p > s && !r.sweetOk) { n = r.crowdBuyers(s) - r.wanted; return r.left.price + ' people left because of the price. At ' + M(s) + ', ' + n + ' of them would have bought.'; }
      if (p < s && !r.sweetOk) { n = r.crowdBuyers(s); return n + ' people were ready to pay ' + M(s) + '. You asked ' + M(p) + ', so you earned less from each one.'; }
      if (r.waste > Math.max(1, Math.floor(r.plan.cups * 0.12))) return 'You threw away ' + r.waste + ' cups. They cost ' + M(r.wasteCost) + '. Next time prepare about ' + r.wanted + ' cups.';
      if (r.left.soldout > Math.max(1, Math.floor(r.wanted * 0.12))) return r.left.soldout + ' people wanted to buy, but you were sold out. ' + r.wanted + ' cups were needed today.';
      if (r.adCost && r.best.ad !== r.plan.ad) return 'The price was good, but the flyers cost ' + M(r.adCost) + '. They did not earn enough back.';
      if (day.ads && !r.adCost && r.best.ad) return 'Great price! Flyers for ' + M(E.adOf(day, r.best.ad).cost) + ' would have brought more than they cost today.';
      return 'Smart plan! ' + r.sold + ' people bought at ' + M(p) + ', and each cup left you ' + M(p - day.cost) + '.';
    },
    greedy: 'Very high price on a very hot day: good money today, but some people trust you less tomorrow.',
    loan: ['Grandma helps: "Here is a small loan. Pay me back in lemonade!"', 'Grandma smiles: "My first day was worse. I sold one cup, to my cat."'],
    cases: {
      hair: { title: 'Real life: Dana\'s hair salon', icon: 'scissors', who: 'Dana cuts hair. One haircut costs her $10 for products and electricity. People in her street pay between $10 and $50.', ask: 'Which price would you set for one haircut?', end: 'Not the cheapest and not the most expensive: the same thinking as with your lemonade.', today: 'Try it today: choose one thing you sell or buy. Write down what it costs to make one.' },
      phone: { title: 'Real life: Omar\'s phone repair', icon: 'phone', who: 'Omar repairs phone screens. One new screen costs him $30. His customers pay between $20 and $100.', ask: 'Which price would you set for one repair?', end: 'Some people say no at the best price, and that is fine. Selling to everyone earns less.', today: 'Try it today: ask three people what they would pay for the same thing. Compare the answers.' }
    },
    model: 'This is a simple model. Real customers are harder to predict, so always test your price in real life.',
    how: [['price', 'Morning', 'Set your price and how many cups to prepare.'], ['hand', 'The day', 'Tap to squeeze lemons faster. Tap the gold coin and chase the dog.'], ['coins', 'Evening', 'See your sales, your costs and your profit.'], ['beam', 'Crowd Line', 'Drag the golden beam. Find the price with the most profit: the sweet spot.'], ['rewind', 'Rewind', 'From day 12: turn back the day, change one thing and compare.'], ['star', 'Stars', 'One for the goal, one for a good price, one for good stock.']],
    reasons: { price: 'too expensive', soldout: 'sold out', line: 'line too long' }
  };
  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
