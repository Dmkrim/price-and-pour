/* All texts of the game. Simple English. Every number in an explanation comes from the engine (r = result of the day). */
(function (root) {
  var M = root.Engine ? root.Engine.money : function (x) { return '$' + x; };
  var T = root.TEXTS = {
    app: 'Price & Pour', version: 'V06',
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
      ['Boss day: Rocco is back', 'Rocco: "Now I am a luxury brand! Four dollars! High price, high class!"', ''],
      ['Ice, ice, lemonade', 'News: the first day at the beach, and it is very hot.', 'On hot days people pay more for a lot of ice.'],
      ['Clouds over the sea', 'Lifeguard: "No sun today. People want a drink, but not a cold one."', 'In cool weather ice costs money and helps little.'],
      ['Maybe rain?', 'News: 70% sun, 30% rain. Nobody knows for sure.', 'Plan for the most likely weather, but not for a dream day.'],
      ['Heat or clouds', 'News: 60% heat, 40% clouds. The sea looks calm.', 'If you prepare for heat and clouds come, many cups stay.'],
      ['Clean beach day', 'Lifeguard: "Clean beach today! Please throw nothing away."', 'Prepare a few cups fewer than you could sell.'],
      ['Dark clouds', 'News: clouds, and 40% rain. The umbrellas stay closed.', ''],
      ['Crazy Day: surf show!', 'News: the best surfers in the world are here, and very thirsty!', 'These people pay much more. Do not be shy.'],
      ['Hot and expensive', 'News: heat again, and lemons cost twice as much.', ''],
      ['A lucky sky?', 'News: 60% sun, 40% heat. Good news or very good news?', ''],
      ['Boss day: Rocco on ice', 'Rocco: "Two dollars, no ice! Ice is only frozen water! Ha!"', ''],
      ['The big match', 'News: 50,000 fans! They all come before the match and at half-time.', 'When the line is too long, people leave. A helper makes you faster.'],
      ['Half-time', 'Coach: "In the break everybody runs to your stand at once!"', 'Compare: the price of a helper and the sales you lose without him.'],
      ['Serve them all', 'Fan club: "We are many! Please have a cup for all of us!"', 'Today it is important that few people leave without a drink.'],
      ['Training day', 'News: no match today, only training. It is quiet.', 'On a quiet day a helper has nothing to do.'],
      ['Lemon crisis', 'News: a cup costs two dollars today. Every wasted cup hurts.', 'Expensive cups: better a few too few than many too many.'],
      ['Gray match day', 'News: clouds, but two big rushes. Look at the clock!', ''],
      ['Crazy Day: the final!', 'News: the final of the year! The whole city is here!', 'Many people, high prices, long lines. Now you need fast hands.'],
      ['Not one cup', 'Stadium boss: "Our bins are full. No waste today, please."', ''],
      ['Hot half-time', 'News: heat and a full stadium.', ''],
      ['Boss day: VIP Rocco', 'Rocco: "Only VIP guests! My juice costs more than your shoes!"', ''],
      ['The farmers are angry', 'Farmer Lee: "The frost took half of my lemons. Prices are up!"', 'Few lemons make them expensive. Look at your cost first.'],
      ['Lemons everywhere', 'Farmer Lee: "What a harvest! Take them, they are almost free!"', 'When your cost falls, a lower price can bring more profit.'],
      ['The farm box', 'Farmer Lee: "Buy a big box and every cup gets cheaper!"', 'A big box is good only if you can sell most of it.'],
      ['Big box, small market', 'Farmer Lee: "Take the truck! So cheap!" But the market is small today.', 'You pay for the whole box, also for the cups you do not sell.'],
      ['Full market', 'News: the market is full of families with small budgets.', 'A big box makes your cup cheap. Then you can sell to more people.'],
      ['Find it at the market', 'Grandma: "Expensive lemons, many people. Trust your head."', ''],
      ['Crazy Day: lemon rain!', 'News: a plane lost its lemons! They fall from the sky!', 'Free lemons on your head, but the cup still has a cost.'],
      ['Rain at the market', 'Farmer Lee: "Rain! Buy my big box, you will need it... or not?"', ''],
      ['Three offers', 'Farmer Lee: "Shop, box or truck? Think fast!"', ''],
      ['Boss day: Rocco buys big', 'Rocco: "I bought ALL the lemons! I sell for two fifty! Bye bye!"', ''],
      ['Posters, music, phones', 'Agency: "We make you famous! Three offers, only today!"', 'An ad must bring more profit than it costs.'],
      ['Little left per cup', 'Agency: "More people! More people!" But your cup costs two dollars.', 'With little profit per cup, an ad needs many buyers to pay back.'],
      ['Rich street', 'News: big sale in all shops. People have full wallets.', 'With good profit per cup, a big ad can be worth it.'],
      ['Ads in the rain', 'Agency: "Rain? Then you need us even more!"', 'In rain fewer of the new people buy, too.'],
      ['Bags and backpacks', 'News: shoppers with gold cards and students with no cash.', 'Many people pay little. Some pay a lot. Choose one group.'],
      ['Expensive ads', 'Agency: "Our prices went up. Our service, too!"', ''],
      ['Crazy Day: fashion show!', 'News: models, cameras and a red carpet in front of your stand!', 'The street is already full. Do you really need an ad?'],
      ['Quiet thinking', 'Grandma: "Three ads, one price. What does your head say?"', ''],
      ['Gray shopping day', 'Agency: "Clouds make people look at their phones!"', ''],
      ['Boss day: Rocco the star', 'Rocco: "My face is on every wall! And my price is on top, too!"', ''],
      ['Rocco next door', 'Rocco: "Same place, same people! Now we will see who is better!"', 'People compare. They buy where they get more for their money.'],
      ['Price war?', 'Rocco: "I go down to two fifty! Follow me, if you dare!"', 'You do not have to follow him. Some people like you more.'],
      ['Better, not cheaper', 'Grandma: "My mint recipe! Rocco does not have that."', 'A better recipe costs more, but some people pay more for it.'],
      ['Students in the food court', 'News: a school trip. Lunch money is small.', 'People with small budgets do not pay much for a fine recipe.'],
      ['Hot kitchen', 'News: heat in the city, and hungry office people.', ''],
      ['Everybody drinks', 'Food court boss: "Serve many people today, and you can stay!"', ''],
      ['Crazy Day: cooking show!', 'TV chef: "I taste everything! And so do my fans!"', 'Fans of good food love a good recipe.'],
      ['Cloudy lunch', 'Rocco: "I was here first!" That is not true.', ''],
      ['The cheap corner', 'Rocco: "Two fifty again! I sleep on my money!"', ''],
      ['Boss day: Rocco goes low', 'Rocco: "Two twenty-five! Look at my line! Look at it!"', ''],
      ['The first rent', 'Landlord: "Nice place. The rent is forty dollars a day. Every day."', 'First your cups must pay the rent. Only then profit begins.'],
      ['Suits and students', 'News: managers and interns share one coffee break.', 'Two groups: half of them hardly look at the price.'],
      ['Break-even', 'Landlord: "Rent is rent, also on bad days."', 'Look at the break-even number: so many cups only pay the rent.'],
      ['An office calls', 'Office: "Twenty cups for our meeting, please. But our price!"', 'Count: their price minus your cost, times cups, minus delivery.'],
      ['Big order, small money', 'Office: "Forty cups! You will be rich!" Is that true?', 'A big order below your cost is a big loss.'],
      ['Rainy meeting', 'Office: "Nobody wants to go out. Can you come to us?"', ''],
      ['Crazy Day: robot office!', 'Robot: "Beep. We buy fifty cups. We offer two dollars. Beep."', 'Robots do not drink. But do they pay enough?'],
      ['Silent street', 'Grandma: "The rent does not change the best price. Think why."', ''],
      ['Two phone calls', 'Two offices call at the same time. Who pays better?', ''],
      ['Boss day: Rocco in a suit', 'Rocco: "I am a businessman now! Eight dollars, please! Tie included!"', ''],
      ['Small, medium, large', 'Festival boss: "Some people are very thirsty. Do you have big cups?"', 'Big cups cost a little more and bring much more.'],
      ['Who needs large?', 'News: a poetry evening. People sip slowly.', 'New cups and signs cost money. Are there enough very thirsty people?'],
      ['The slow hour', 'Festival boss: "Between the concerts nobody buys anything."', 'Happy hour: a lower price only in the slow time.'],
      ['Sizes or happy hour?', 'Festival boss: "You have one sign. What do you write on it?"', 'Compare: many thirsty people, or a long slow hour?'],
      ['Hot drums', 'News: heat and loud drums. Lemons are expensive.', ''],
      ['Will it rain on us?', 'News: clouds, 25% rain. The band plays anyway.', ''],
      ['Crazy Day: the superstar!', 'News: the biggest star of the world sings tonight!', 'Dancing makes very thirsty. Think big.'],
      ['The last test at night', 'Grandma: "Signs are expensive. Sometimes simple is best."', ''],
      ['Flyers and big cups', 'Festival boss: "Flyers, sizes, happy hour? It is your money."', ''],
      ['Boss day: DJ Rocco', 'Rocco: "Boom boom! Cheap juice, loud music! Everybody to me!"', ''],
      ['Your second stand', 'Grandma: "One stand was the dream. Now you can open more!"', 'Every new stand brings people, but it also costs every day.'],
      ['Too big, too fast?', 'Bank: "Open three stands! Take a big step!" Lemons are expensive.', 'Little profit per cup? Then a new stand pays back slowly.'],
      ['The fine lemonade', 'News: food critics are in the tower today.', 'More stands and a better recipe can help each other.'],
      ['Boxes for many stands', 'Farmer Lee: "More stands need more lemons. Take a box!"', ''],
      ['A plan for rain', 'News: 70% sun, 30% rain. You have several stands now.', 'A good plan is right most days, not every day.'],
      ['Phones and stands', 'Office: "We need cups, too!" The landlord wants the rent.', ''],
      ['Crazy Day: gold rain!', 'News: a rich man throws golden confetti from his helicopter!', 'Rich people everywhere. Everything can be a little bigger today.'],
      ['The careful day', 'Grandma: "Clouds. Look at every dollar twice."', ''],
      ['Rocco is nervous', 'Rocco: "This tower is mine! I will be cheaper, I mean better!"', ''],
      ['Boss day: the last fight', 'Rocco: "One of us gets the Lemon Tower! And it will be ME!"', '']
    ],
    goal: function (g, d, alt) {
      if (g.type === 'any') return 'Sell your first cups';
      if (g.type === 'nowaste') return 'No waste, sell ' + g.minSold + ' or more';
      if (g.type === 'sweet') return 'Find the sweet spot';
      if (g.type === 'rocco') return 'Earn more than Rocco';
      if (g.type === 'people') return 'Serve ' + g.minSold + ' people, with profit';
      if (g.profit < 1) return 'Do not lose more than ' + M(-g.profit);
      return 'Earn ' + M(g.profit) + (alt ? ' (' + alt[0] + ': ' + M(alt[1].profit) + ')' : ' profit');
    },
    weather: { sunny: 'Sunny', hot: 'Very hot', cloudy: 'Cloudy', rain: 'Rain', snow: 'Snow' },
    cards: {
      profit: ['Profit', 'coins', 'Profit is what stays in your hand: the money from sales minus everything you paid.'],
      stock: ['Stock', 'cups', 'Stock is what you prepare before you sell. Too much is waste. Too little is lost sales.'],
      cost: ['Cost', 'lemon', 'Cost is what one cup takes from you. Below this price, every sale loses money.'],
      demand: ['Demand', 'crowd', 'Demand means how many people buy at each price. A higher price means fewer buyers.'],
      rewind: ['Test one thing', 'rewind', 'Change only one thing at a time. Then you know what made the difference.'],
      sweet: ['Sweet spot', 'target', 'The sweet spot is the price that brings the most profit. It is rarely the lowest or the highest.'],
      ice: ['Quality', 'ice', 'People pay more when the product fits the moment. Ice is worth money on a hot day only.'],
      forecast: ['Risk', 'cloudy', 'A forecast is a chance, not a promise. A good plan works for the most likely day.'],
      rush: ['Capacity', 'clock', 'Capacity is how many people you can serve in time. Demand without capacity is lost.'],
      lost: ['Lost sales', 'soldout', 'A person who leaves without a drink costs you profit. You just do not see it in the box.'],
      supply: ['Supply', 'market', 'Supply is how much sellers offer. When there are few lemons, their price goes up.'],
      bulk: ['Buying in bulk', 'order', 'A big box makes each cup cheaper, but only if you really need so many.'],
      adprofit: ['Return on ads', 'flyer', 'Count the extra buyers times the profit per cup. That must be more than the ad costs.'],
      compete: ['Competition', 'rocco', 'People compare offers. You do not need the lowest price, only the better deal for enough people.'],
      quality: ['Difference', 'leaf', 'Something special lets you leave the price war. It must be worth more to people than it costs.'],
      rent: ['Break-even', 'rent', 'Break-even is the number of sales that pays all fixed costs. Profit starts after it.'],
      order: ['Extra orders', 'order', 'An extra order is good when its price covers its own costs. Size alone means nothing.'],
      sizes: ['Sizes', 'cups', 'Different sizes let very thirsty people spend more, and others still find their cup.'],
      happy: ['Happy hour', 'clock', 'A lower price only in the slow time brings new buyers and keeps the good price for the rest.'],
      grow: ['Growth', 'stand', 'Growing is good when each new stand earns more than it costs. Bigger is not always better.'],
      plan: ['A good plan', 'target', 'Judge a decision by what you knew before, not only by how it ended.'],
      waste: ['Waste', 'trash', 'A cup in the bin took your money and gave nothing back. Plan for real buyers, not for hope.'],
      segment: ['Customer groups', 'crowd', 'Different groups pay different prices. Often it is better to choose one group than to please everybody.'],
      peak: ['Peak demand', 'hot', 'Sometimes many people want the same thing at once. Then a fair, higher price works.'],
      idle: ['Idle time', 'clock', 'People and machines cost money also when nothing happens. Pay for help only when you need it.'],
      margin: ['Margin', 'coins', 'Margin is what one sale leaves you: price minus cost. A small margin needs many sales.'],
      pricewar: ['Price war', 'rocco', 'Two sellers go lower and lower until nobody earns. Look for another way to be better.'],
      fixed: ['Fixed cost', 'rent', 'Rent is the same with one cup or a hundred. It changes your profit, but not your best price.'],
      simple: ['Keep it simple', 'check', 'Every extra thing must earn more than it costs. Sometimes the simple plan wins.'],
      ads: ['Advertising', 'flyer', 'Advertising brings more people. It must earn more than it costs. It does not make people pay more.']
    },
    /* names of the choices. t = title, n = names, s = small line */
    opt: {
      ad: { icon: 'flyer', t: 'Advertising', n: ['No ads', 'Posters', 'Music', 'Social media'], one: ['No flyers', 'Flyers', 'Big flyers'] },
      stands: { icon: 'stand', t: 'Stands', n: ['1 stand', '2 stands', '3 stands'] },
      ice: { icon: 'ice', t: 'Ice', n: ['No ice', 'Some ice', 'A lot of ice'] }, rec: { icon: 'leaf', t: 'Recipe', n: ['Classic', 'Mint', 'Strawberry'] },
      help: { icon: 'person', t: 'Helper', n: ['Alone', 'Student', 'Pro team'] }, bulk: { icon: 'market', t: 'Lemons', n: ['Shop', 'Farm box', 'Truck'] },
      menu: { icon: 'cups', t: 'Menu', n: ['One size', 'Three sizes', 'Happy hour'] }, order: { icon: 'order', t: 'Office order', n: ['No order', 'Office A', 'Office B'] }
    },
    optName: function (k, i, d) { var o = T.opt[k === 'ad' && d.loc === 10 ? 'stands' : k]; return (k === 'ad' && (d.loc === 2 || d.loc === 9) ? o.one : o.n)[i]; },
    /* one friendly reason and one thing to try. 25 words maximum, numbers of the same day */
    explain: function (r, day) {
      var E = root.Engine, p = r.price, s = r.sweet, n, k;
      if (p <= r.unit) return 'One cup costs ' + M(r.unit) + ' and you asked ' + M(p) + '. Every cup lost money. Try ' + M(s) + '.';
      if (r.left.line > Math.max(2, r.sold * 0.15)) return r.left.line + ' people left because the line was too long. Tap faster' + (day.helpers && !r.plan.help ? ', or pay a helper.' : ' when people wait.');
      if (p > s && !r.sweetOk) { n = r.crowdBuyers(s) - r.wanted; if (r.left.rocco > r.left.price) return r.left.rocco + ' people found a better deal at Rocco. At ' + M(s) + ', ' + n + ' of them would have stayed.'; return r.left.price + ' people left because of the price. At ' + M(s) + ', ' + n + ' of them would have bought.'; }
      if (p < s && !r.sweetOk) { n = r.crowdBuyers(s); return n + ' people were ready to pay ' + M(s) + '. You asked ' + M(p) + ', so you earned less from each one.'; }
      if (day.chance && r.weather !== day.weather && !r.goalOk) return 'The weather was not on your side: ' + T.weather[r.weather].toLowerCase() + ', and only ' + r.people + ' people came. Your price was good.';
      if (r.waste > Math.max(1, Math.floor(r.plan.cups * 0.12))) return 'You threw away ' + r.waste + ' cups. They cost ' + M(r.wasteCost) + '. Next time prepare about ' + r.wanted + ' cups.';
      if (r.left.soldout > Math.max(1, Math.floor(r.wanted * 0.12))) return r.left.soldout + ' people wanted to buy, but you were sold out. ' + r.wanted + ' cups were needed today.';
      for (var i = 0; i < E.OPTS.length; i++) { k = E.OPTS[i]; if (k === 'help' || !E.options(day, k) || r.best[k] === r.plan[k]) continue; var q = Object.assign({}, r.plan); q[k] = r.best[k]; n = E.bestFor(day, q, r.rep).profit - E.bestFor(day, r.plan, r.rep).profit; if (n > 1) return 'Good price! With "' + T.optName(k, r.best[k], day) + '" you could earn about ' + M(Math.round(n)) + ' more on a day like this.'; }
      if (r.goal.type === 'nowaste' && r.waste) return 'Almost! ' + r.waste + ' cups stayed. For an empty table prepare about ' + Math.max(1, r.sold - 1) + ' cups.';
      return 'Smart plan! ' + r.sold + ' people bought at ' + M(p) + ', and each cup left you ' + M(p - r.unit) + '.';
    },
    greedy: 'Very high price on a very hot day: good money today, but some people trust you less tomorrow.',
    loan: ['Grandma helps: "Here is a small loan. Pay me back in lemonade!"', 'Grandma smiles: "My first day was worse. I sold one cup, to my cat."'],
    cases: {
      hair: { title: 'Real life: Dana\'s hair salon', icon: 'scissors', who: 'Dana cuts hair. One haircut costs her $10 for products and electricity. People in her street pay between $10 and $50.', ask: 'Which price would you set for one haircut?', end: 'Not the cheapest and not the most expensive: the same thinking as with your lemonade.', today: 'Try it today: choose one thing you sell or buy. Write down what it costs to make one.' },
      taxi: { title: 'Real life: Sami\'s taxi', icon: 'taxi', who: 'Sami drives people to the airport. One trip costs him $8 for fuel. People pay between $8 and $40.', ask: 'Which price would you set for one trip?', end: 'In rain more people want a taxi. The best price moves with the day, like at the beach.', today: 'Try it today: find one price that changes with the weather or the season. Who decides it?' },
      bakery: { title: 'Real life: Mia\'s bakery', icon: 'bread', who: 'Mia bakes special bread. One loaf costs her $3. Her neighbors pay between $2 and $14.', ask: 'Which price would you set for one loaf?', end: 'Bread that stays in the evening is lost money. Mia bakes for the people who really come.', today: 'Try it today: ask in a bakery what happens with the bread that stays in the evening.' },
      flowers: { title: 'Real life: Leo\'s flowers', icon: 'flower', who: 'Leo sells bouquets. The flowers for one cost him $25 this week. People pay between $15 and $65.', ask: 'Which price would you set for one bouquet?', end: 'Before holidays flowers cost more for Leo, too. His best price moves only half as much.', today: 'Try it today: compare the price of one fruit in two shops. Why is it different?' },
      gym: { title: 'Real life: Nina\'s sport class', icon: 'gym', who: 'Nina gives sport classes. One place costs her $12. People pay between $20 and $90 a month.', ask: 'Which price would you set for one month?', end: 'An ad is good for Nina only if new members bring more than the ad costs.', today: 'Try it today: look at one ad. How many buyers does it need to pay for itself?' },
      pizza: { title: 'Real life: Tony\'s pizza', icon: 'pizza', who: 'Tony makes pizza. One pizza costs him $6. People in his street pay between $6 and $24.', ask: 'Which price would you set for one pizza?', end: 'The pizza chain next door is cheaper. Tony wins with better dough, not with a lower price.', today: 'Try it today: name one thing you buy although it is not the cheapest. Why?' },
      photo: { title: 'Real life: Ella\'s photo studio', icon: 'camera', who: 'Ella takes family photos. One session costs her $40. Families pay between $60 and $240.', ask: 'Which price would you set for one session?', end: 'Her studio has a rent. First the sessions pay the rent, then the profit begins.', today: 'Try it today: write down one fixed cost you pay every month, even if you do nothing.' },
      craft: { title: 'Real life: Rosa\'s online shop', icon: 'gift', who: 'Rosa sells handmade shelves online. One shelf costs her $16. Buyers pay between $10 and $60.', ask: 'Which price would you set for one shelf?', end: 'Rosa offers small, medium and large. Everybody finds a shelf, and many choose the middle one.', today: 'Try it today: find a product in three sizes. Which one do they want you to buy?' },
      you: { title: 'Real life: your idea', icon: 'stand', who: 'Now it is your turn. Your product costs $25. People pay between $20 and $120.', ask: 'Which price would you set?', end: 'You thought about cost, people, stock, ads and rivals. That is how real sellers think.', today: 'Try it today: write down one thing you could sell, its cost and your first price.' },
      phone: { title: 'Real life: Omar\'s phone repair', icon: 'phone', who: 'Omar repairs phone screens. One new screen costs him $30. His customers pay between $20 and $100.', ask: 'Which price would you set for one repair?', end: 'Some people say no at the best price, and that is fine. Selling to everyone earns less.', today: 'Try it today: ask three people what they would pay for the same thing. Compare the answers.' }
    },
    model: 'This is a simple model. Real customers are harder to predict, so always test your price in real life.',
    how: [['price', 'Morning', 'Set your price and how many cups to prepare.'], ['hand', 'The day', 'Tap "Serve faster!" to fill up to 3 glasses. The next people get them at once, and some give a tip.'], ['coins', 'Evening', 'See your sales, your costs and your profit.'], ['beam', 'Crowd Line', 'Drag the golden beam. Find the price with the most profit: the sweet spot.'], ['rewind', 'Rewind', 'From day 12: turn back the day, change one thing and compare.'], ['shop', 'Upgrades', 'Buy better things for your stand. Look at the number first: some are a bad deal.'], ['daily', 'Every day', 'Water your tree, open a gift, check the lemon price and play the Day of the Day.'], ['star', 'Stars', 'One for the goal, one for a good price, one for good stock.']],
    reasons: { price: 'too expensive', soldout: 'sold out', line: 'line too long', rocco: 'went to Rocco' },
    up: { stand: ['Better stand', 'stand', 'People pay {n}% more'], sign: ['Big sign', 'price', '{n}% more people'], umbrella: ['Umbrellas', 'umbrella', 'In rain {n}% of the people still come'], juicer: ['Fast juicer', 'lemon', 'You serve {n}% faster'], cooler: ['Ice cooler', 'ice', 'Ice costs {n}% less'], music: ['Speakers', 'sound', '{n} more people wait in line'], helper: ['Own helper', 'person', 'You serve {n}% faster'], decor: ['Flowers', 'flower', 'People pay {n}% more'], duck: ['Golden duck', 'trophy', '0 more people. It only looks funny'], straw: ['Giant straw', 'cup', '0% more profit. But what a straw!'] }
  };
  if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
