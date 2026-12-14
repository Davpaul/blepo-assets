/* SATs Reasoning Practice: question families modelled on items in the real 2024, 2025 and 2026
 * Key stage 2 reasoning papers (Papers 2 and 3). Each family notes the paper items it follows in
 * assets/sr-papers.js. Wording, numbers and contexts here are new; only the type of thinking is copied. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR, U = SR.util;
  function def(o) { o.paper = o.paper || 'reasoning'; SR.templates.push(o); }
  function uniq(a, not) { var s = {}, o = []; a.forEach(function (x) { if (x !== not && !s[x]) { s[x] = 1; o.push(x); } }); return o; }
  var R2 = function (x) { return Math.round(x * 100) / 100; };
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function pl(w) { return /(x|s|ch|sh)$/.test(w) ? w + 'es' : w + 's'; }
  function gbp(x) { return '£' + x.toFixed(2); }

  def({
    id: 'cal_prime_pairs', topic: 'Number and place value', tier: 4, title: 'Pairs of primes with a given total',
    gen: function (r) {
      var N = r.pick([16, 20, 24, 26, 28, 30, 34, 36, 40]), pairs = [], p;
      for (p = 2; p <= N / 2; p++) if (isPrime(p) && isPrime(N - p)) pairs.push(p + ' + ' + (N - p));
      var who = r.name();
      return {
        text: who + ' thinks of two prime numbers and adds them. The answer is ' + N + '. How many different pairs of prime numbers could ' + who + ' have chosen? (Order does not matter, so 3 and 5 is the same pair as 5 and 3.)', answer: pairs.length,
        plan: 'List the primes up to ' + N + ', then check which pairs add to ' + N,
        wrongPlans: ['Halve ' + N + ' and stop', 'Count the prime numbers below ' + N, 'Find the factors of ' + N],
        wrong: uniq([pairs.length + 1, pairs.length - 1, pairs.length + 2, 1, 2], pairs.length), steps: [{ q: 'What is the smallest prime number?', a: 2 }],
        working: ['Primes up to ' + N + ': ' + [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37].filter(function (x) { return x < N; }).join(', '), 'Pairs: ' + pairs.join(', '), 'There are ' + pairs.length]
      };
    }
  });

  def({
    id: 'money_coin_combos', topic: 'Algebra', tier: 4, title: 'Two coin types, one total',
    gen: function (r) {
      var a = r.int(2, 6), b = r.int(4, 14), total = 5 * a + 2 * b, who = r.name();
      return {
        text: who + ' has only 5p coins and 2p coins. ' + who + ' has ' + total + 'p altogether. If there are ' + a + ' 5p coins, how many 2p coins are there?', answer: b,
        plan: 'Take the value of the 5p coins away from the total, then divide what is left by 2',
        wrongPlans: ['Divide ' + total + ' by 2', 'Subtract ' + a + ' from ' + total, 'Divide ' + total + ' by 5 and then by 2'],
        wrong: uniq([Math.round(total / 2), total - a, b + 1, b - 1], b), steps: [{ q: 'How many pence are the 5p coins worth?', a: 5 * a }],
        working: [a + ' × 5 = ' + 5 * a, total + ' − ' + 5 * a + ' = ' + 2 * b, 2 * b + ' ÷ 2 = ' + b]
      };
    }
  });

  def({
    id: 'money_unit_cost', topic: 'Money', tier: 3, title: 'Cost of a smaller amount',
    gen: function (r) {
      var kg = r.pick([2, 4, 5, 8]), perKg = r.int(60, 400), total = kg * perKg, g = r.pick([250, 500, 100]), who = r.name();
      if ((perKg * g) % 1000) return this.gen(r);
      var ans = R2(perKg * g / 1000 / 100);
      return {
        text: U.A(kg) + ' ' + kg + ' kilogram bag of rice costs ' + gbp(total / 100) + '. How much would ' + g + ' g of the rice cost?', answer: ans, money: true, prefix: '£',
        plan: 'Find the cost of 1 kilogram, then find the cost of ' + g + ' grams as a fraction of a kilogram',
        wrongPlans: ['Multiply ' + gbp(total / 100) + ' by ' + g, 'Divide ' + gbp(total / 100) + ' by ' + g, 'Subtract ' + g + ' from ' + total],
        wrong: [R2(perKg / 100), R2(total / 100 / 10), R2(total / 100 * g / 1000), R2(ans * 2)], steps: [{ q: 'How many pence does 1 kilogram cost?', a: perKg }],
        working: [gbp(total / 100) + ' ÷ ' + kg + ' = ' + gbp(perKg / 100) + ' per kg', g + ' g is ' + g / 1000 + ' of a kg', gbp(perKg / 100) + ' × ' + g / 1000 + ' = ' + gbp(ans)]
      };
    }
  });

  def({
    id: 'frac_distance_of', topic: 'Fractions', tier: 3, title: 'The rest of a distance',
    gen: function (r) {
      var d = r.pick([4, 5, 6, 8]), n = r.int(1, d - 1), unit = r.int(3, 12), whole = d * unit, ab = n * unit, bc = whole - ab, km = r.pick(['km', 'miles']);
      return {
        text: 'Points A, B and C are on a straight road in that order. The distance from A to C is ' + whole + ' ' + km + '. The distance from A to B is ' + n + '/' + d + ' of the distance from A to C. How far is it from B to C?', answer: bc, suffix: ' ' + km,
        plan: 'Find ' + n + '/' + d + ' of ' + whole + ' for A to B, then subtract it from ' + whole,
        wrongPlans: ['Find ' + n + '/' + d + ' of ' + whole + ' and stop', 'Add ' + whole + ' and ' + n + '/' + d, 'Divide ' + whole + ' by ' + n],
        wrong: [ab, whole + ab, Math.round(whole / n)], steps: [{ q: 'How far is it from A to B?', a: ab }],
        working: [whole + ' ÷ ' + d + ' = ' + unit, unit + ' × ' + n + ' = ' + ab + ' for A to B', whole + ' − ' + ab + ' = ' + bc]
      };
    }
  });

  def({
    id: 'stats_pie_total', topic: 'Statistics', tier: 3, title: 'Find the total from one slice',
    gen: function (r) {
      var share = r.pick([10, 20, 25, 30, 40]), k = r.int(2, 9), total = 100 / share * k;
      if (total !== Math.round(total)) return this.gen(r);
      var rest = [100 - share];
      var club = r.pick(['swimming', 'football', 'drama', 'art']);
      return {
        text: 'A pie chart shows how children chose their favourite club. ' + club[0].toUpperCase() + club.slice(1) + ' is ' + share + '% of the pie, and ' + k + ' children chose ' + club + '. How many children were asked altogether?', answer: total,
        plan: 'Work out how many children make up 1%, or use the fraction, then scale up to 100%',
        wrongPlans: ['Multiply ' + k + ' by ' + share, 'Add ' + k + ' and ' + share, 'Divide ' + k + ' by ' + share],
        wrong: uniq([k * share, k + share, 100 - share, total / 2], total), steps: [{ q: 'What is ' + share + '% as a fraction in its simplest form? Type the bottom number.', a: 100 / share }],
        working: [share + '% = 1/' + 100 / share, k + ' × ' + 100 / share + ' = ' + total]
      };
    }
  });

  def({
    id: 'stats_mean_decimal', topic: 'Statistics', tier: 4, title: 'Mean of decimal measurements',
    gen: function (r) {
      var n = 5, vals = [], tot = 0, i, who = r.name();
      for (i = 0; i < n; i++) { var v = r.int(10, 50) / 10; vals.push(v); tot += v; }
      tot = Math.round(tot * 10) / 10;
      if (Math.abs(tot * 10 % 5) > 1e-6) { vals[0] = Math.round((vals[0] + (5 - tot * 10 % 5) / 10) * 10) / 10; tot = Math.round(vals.reduce(function (a, b) { return a + b; }, 0) * 10) / 10; }
      var ans = Math.round(tot / n * 100) / 100;
      return {
        text: 'Five friends travel to school. Their distances in kilometres are ' + vals.join(', ') + '. What is the mean distance?', answer: ans, dec: true, suffix: ' km',
        plan: 'Add the five distances, then divide the total by 5',
        wrongPlans: ['Add the five distances and stop', 'Find the middle distance', 'Subtract the smallest from the largest'],
        wrong: [tot, Math.round(Math.max.apply(null, vals) * 100) / 100, Math.round((Math.max.apply(null, vals) - Math.min.apply(null, vals)) * 10) / 10], steps: [{ q: 'What is the total distance?', a: tot, dec: true }],
        working: [vals.join(' + ') + ' = ' + tot, tot + ' ÷ 5 = ' + ans]
      };
    }
  });

  def({
    id: 'frac_last_container', topic: 'Fractions', tier: 4, title: 'The last container, part full',
    gen: function (r) {
      var per = r.pick([12, 8, 10, 16, 20]), full = r.int(20, 80), rem = r.int(1, per - 1), N = per * full + rem, sh = U.frac(rem, per), who = r.name();
      var thing = r.pick(['seeds', 'bulbs', 'eggs', 'cards']), box = r.pick(['tray', 'box', 'packet']);
      return {
        text: who + ' has ' + N + ' ' + thing + ' to put into ' + pl(box) + '. Each ' + box + ' holds ' + per + '. Every ' + box + ' is filled in turn until there is nothing left. The final ' + box + ' is only partly used. What fraction of that ' + box + ' has ' + thing + ' in it? Give the fraction in its simplest form.', answer: rem / per, type: 'frac', show: sh,
        plan: 'Divide ' + N + ' by ' + per + ' to find the remainder, then write the remainder as a fraction of ' + per,
        wrong: uniq([U.frac(per - rem, per), U.frac(rem, N), rem + '/' + (per + 1), U.frac(rem, per * 2)], sh).slice(0, 3),
        wrongPlans: ['Divide ' + per + ' by ' + N, 'Write the answer to ' + N + ' ÷ ' + per + ' as a decimal', 'Subtract ' + per + ' from ' + N],
        steps: [{ q: 'How many ' + thing + ' are in the last ' + box + '? (the remainder)', a: rem }],
        working: [N + ' ÷ ' + per + ' = ' + full + ' remainder ' + rem, rem + '/' + per + (sh !== rem + '/' + per ? ' = ' + sh : '')]
      };
    }
  });

  def({
    id: 'ops_output_per_day', topic: 'Four operations', tier: 4, title: 'Make, pack, then divide',
    gen: function (r) {
      var a = r.pick([1250, 840, 960, 1500, 640]), hrs = r.int(6, 9), box = r.pick([40, 50, 25, 20]), total = a * hrs;
      if (total % box) return this.gen(r);
      var item = r.pick(['loaves', 'pencils', 'toys', 'biscuits']);
      return {
        text: 'A machine makes ' + U.num(a) + ' ' + item + ' every hour and runs for ' + hrs + ' hours in a day. The ' + item + ' are packed in boxes of ' + box + '. How many full boxes come off the line each day?', answer: total / box,
        plan: 'Multiply to find the total made in a day, then divide by ' + box,
        wrongPlans: ['Divide ' + U.num(a) + ' by ' + box + ' and stop', 'Multiply ' + U.num(a) + ' by ' + box, 'Add ' + hrs + ' to ' + U.num(a)],
        wrong: [a / box, total * box, total / box + hrs, total / box / 10], steps: [{ q: 'How many ' + item + ' are made in one day?', a: total }],
        working: [U.num(a) + ' × ' + hrs + ' = ' + U.num(total), U.num(total) + ' ÷ ' + box + ' = ' + total / box]
      };
    }
  });

  def({
    id: 'ops_stock_days', topic: 'Four operations', tier: 4, title: 'How many days will it last?',
    gen: function (r) {
      var boxes = r.pick([20, 25, 30, 35, 40]), per = r.pick([24, 36, 48, 60]), day = r.pick([40, 45, 50, 56, 60, 72, 80]);
      var total = boxes * per; if (total % day) return this.gen(r);
      var item = r.pick(['packets of crisps', 'bottles of water', 'bags of flour']), cont = r.pick(['crates', 'cartons', 'trays']);
      return {
        text: 'A shop buys ' + boxes + ' ' + cont + ' of ' + item + '. Each one holds ' + per + '. On average the shop sells ' + day + ' a day. How many days will it take to sell them all?', answer: total / day,
        plan: 'Multiply to find the total, then divide by how many are sold each day',
        wrongPlans: ['Divide ' + per + ' by ' + day, 'Multiply ' + boxes + ' by ' + day, 'Add ' + boxes + ', ' + per + ' and ' + day],
        wrong: [per / day, boxes * day, total / day + 1, boxes + per + day], steps: [{ q: 'How many are there altogether?', a: total }],
        working: [boxes + ' × ' + per + ' = ' + total, total + ' ÷ ' + day + ' = ' + total / day]
      };
    }
  });

  def({
    id: 'pct_remainder_group', topic: 'Percentages', tier: 4, title: 'A percentage, then the rest of it',
    gen: function (r) {
      var T = r.pick([200, 400, 500, 680, 800, 600]), pc = r.pick([10, 20, 25, 35, 40, 15]);
      var has = T * pc / 100; if (has !== Math.round(has)) return this.gen(r);
      var boys = r.int(Math.floor(has / 4), Math.floor(has / 2)), c = r.pick([['members of a sports club', 'swim', 'swimmers', 'adults', 'children'], ['people at a fair', 'bought a raffle ticket', 'ticket buyers', 'adults', 'children'], ['children at a holiday camp', 'chose archery', 'archers', 'girls', 'boys'], ['runners in a race', 'wore a costume', 'runners in costume', 'adults', 'children']]);
      return {
        text: 'There are ' + T + ' ' + c[0] + '. ' + pc + '% of them ' + c[1] + '. Of the ' + c[2] + ', ' + boys + ' are ' + c[3] + '. How many of the ' + c[2] + ' are ' + c[4] + '?', answer: has - boys,
        plan: 'Find ' + pc + '% of ' + T + ', then take away the ' + c[3],
        wrongPlans: ['Subtract ' + boys + ' from ' + T, 'Find ' + pc + '% of ' + boys, 'Find ' + pc + '% of ' + T + ' and stop'],
        wrong: [has, T - boys, T - has - boys, boys], steps: [{ q: 'How many ' + c[2] + ' are there?', a: has }],
        working: [pc + '% of ' + T + ' = ' + has, has + ' − ' + boys + ' = ' + (has - boys)]
      };
    }
  });

  def({
    id: 'money_charity_share', topic: 'Money', tier: 5, title: 'Takings, costs, then a share',
    gen: function (r) {
      var price = r.pick([12, 15, 18, 24, 27]), n = r.int(200, 700), cost = r.int(8, 40) * 100, share = r.pick([2, 3, 4, 5]);
      var rem = price * n - cost; if (rem <= 0 || rem % share) return this.gen(r);
      return {
        text: 'A band plays a charity concert and sells ' + n + ' tickets at £' + price + ' each. Hiring the venue costs £' + U.num(cost) + '. One-' + ['', '', 'half', 'third', 'quarter', 'fifth'][share] + ' of the money that is left to charity. How much do they give to charity?', answer: rem / share, money: true, prefix: '£',
        plan: 'Work out the takings, take away the hall cost, then find the fraction of what remains',
        wrongPlans: ['Find the fraction of the takings, then take away the hall cost', 'Add the hall cost to the takings', 'Divide the takings by ' + share + ' only'],
        wrong: [rem, price * n / share, price * n / share - cost, rem / share + cost], steps: [{ q: 'How much money do ticket sales make?', a: price * n, money: true, prefix: '£' }, { q: 'How much is left after paying for the hall?', a: rem, money: true, prefix: '£' }],
        working: [price + ' × ' + n + ' = ' + U.num(price * n), U.num(price * n) + ' − ' + U.num(cost) + ' = ' + U.num(rem), U.num(rem) + ' ÷ ' + share + ' = ' + U.num(rem / share)]
      };
    }
  });

  def({
    id: 'alg_number_machine', topic: 'Algebra', tier: 3, title: 'Work backwards through a number machine',
    gen: function (r) {
      var start = r.int(3, 20), m = r.int(2, 5), a = r.int(3, 15), d = r.pick([2, 3, 4, 5]);
      var mid = start * m + a; if (mid % d) return this.gen(r);
      var out = mid / d, who = r.name();
      return {
        text: who + ' thinks of a number and multiplies it by ' + m + ', adds ' + a + ', then divides by ' + d + '. The answer is ' + out + '. What number did ' + who + ' think of?', answer: start,
        plan: 'Undo each step in reverse order: multiply by ' + d + ', take away ' + a + ', then divide by ' + m,
        wrongPlans: ['Undo the steps in the same order they were done', 'Multiply ' + out + ' by ' + m, 'Divide ' + out + ' by ' + d],
        wrong: [out * d, out * d + a, Math.round(out / m), (out * d - a)], steps: [{ q: out + ' × ' + d + ' = ?', a: out * d }, { q: 'Then take away ' + a + '.', a: out * d - a }],
        working: [out + ' × ' + d + ' = ' + out * d, out * d + ' − ' + a + ' = ' + (out * d - a), (out * d - a) + ' ÷ ' + m + ' = ' + start]
      };
    }
  });

  def({
    id: 'num_halfway', topic: 'Number and place value', tier: 3, title: 'Halfway between, across zero',
    gen: function (r) {
      var a = r.int(2, 8) * 10, b = -r.int(2, 14) * 10, who = r.name(); if ((a + b) % 2) return this.gen(r);
      return {
        text: 'On a number line, which number lies exactly in the middle of ' + a + ' and −' + (-b) + '?', answer: (a + b) / 2, neg: true,
        plan: 'Find the distance between the two numbers, halve it, and count that far from the lower number',
        wrongPlans: ['Halve ' + a + ' and ' + (-b) + ' separately and add', 'Subtract ' + (-b) + ' from ' + a + ' and stop', 'Halve the larger number'],
        wrong: uniq([(a - b) / 2, a - (a - b) / 2 + 10, Math.abs(a + b) / 2 + 10, a / 2], (a + b) / 2), steps: [{ q: 'How far apart are the two numbers?', a: a - b }],
        working: [a + ' − (−' + (-b) + ') = ' + (a - b), (a - b) + ' ÷ 2 = ' + (a - b) / 2, a + ' − ' + (a - b) / 2 + ' = ' + (a + b) / 2]
      };
    }
  });

  def({
    id: 'alg_times_as_heavy', topic: 'Algebra', tier: 4, title: 'Total and "times as much"',
    gen: function (r) {
      var k = r.pick([2, 3, 4, 5]), a = r.int(2, 20) * 10, T = a * (k + 1), who = r.name(), unit = r.pick(['grams', 'kilograms']), pair = r.pick([['parcel', 'a big parcel', 'a small parcel'], ['bag', 'a bag of potatoes', 'a bag of carrots'], ['suitcase', 'the red suitcase', 'the blue suitcase']]);
      return {
        text: pair[1][0].toUpperCase() + pair[1].slice(1) + ' weighs ' + k + ' times as much as ' + pair[2] + '. Together they weigh ' + U.num(T) + ' ' + unit + '. How heavy is ' + pair[2] + '?', answer: a, suffix: ' ' + unit,
        plan: 'Box A is 1 share and Box B is ' + k + ' shares, so divide the total by ' + (k + 1),
        wrongPlans: ['Divide the total by ' + k, 'Divide the total by 2', 'Subtract ' + k + ' from the total'],
        wrong: [T / k, T / 2, a * k, T - k], steps: [{ q: 'How many equal shares are there in total?', a: k + 1 }],
        working: ['1 + ' + k + ' = ' + (k + 1) + ' shares', U.num(T) + ' ÷ ' + (k + 1) + ' = ' + a]
      };
    }
  });

  def({
    id: 'num_roman', topic: 'Number and place value', tier: 2, title: 'Roman numerals',
    gen: function (r) {
      var n = r.int(100, 1999), v = n, out = '', map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      map.forEach(function (m) { while (v >= m[0]) { out += m[1]; v -= m[0]; } });
      return {
        text: 'What number is the Roman numeral ' + out + '?', answer: n,
        plan: 'Read it left to right: add each symbol, but subtract when a smaller symbol comes before a larger one',
        wrongPlans: ['Add every symbol, ignoring the order', 'Read it right to left', 'Count the letters'],
        wrong: [n + 10, n - 10, n + 100, n - 100, n + 1], steps: [{ q: 'What is the value of the first letter?', a: 0, skip: true }].slice(1).concat([{ q: 'How many letters are there?', a: out.length }]),
        working: [out + ' = ' + n]
      };
    }
  });

  def({
    id: 'geo_isosceles_para', topic: 'Geometry', tier: 3, title: 'Angles in isosceles triangles and parallelograms',
    gen: function (r) {
      if (r.chance(0.5)) {
        var apex = r.pick([20, 30, 40, 50, 80, 100, 120]), base = (180 - apex) / 2;
        return {
          text: 'An isosceles triangle has an angle of ' + apex + '° between its two equal sides. What size is each of the other two angles?', answer: base, suffix: '°',
          plan: 'Take the angle from 180, then share what is left between the two equal angles',
          wrongPlans: ['Take the angle from 360', 'Halve the angle', 'Subtract it from 90'],
          wrong: [180 - apex, apex / 2, 90 - apex, 360 - apex], steps: [{ q: 'What do the two equal angles add up to?', a: 180 - apex }],
          working: ['180 − ' + apex + ' = ' + (180 - apex), (180 - apex) + ' ÷ 2 = ' + base]
        };
      }
      var a = r.int(50, 130);
      return {
        text: 'One angle in a parallelogram is ' + a + '°. What size is the angle next to it, along the same side?', answer: 180 - a, suffix: '°',
        plan: 'Angles along one side of a parallelogram add up to 180°',
        wrongPlans: ['Angles along one side add up to 360°', 'The next angle is equal to ' + a + '°', 'Halve the angle'],
        wrong: [a, 360 - a, a / 2, 90 - a > 0 ? 90 - a : 20], steps: [{ q: 'What do two neighbouring angles add up to?', a: 180 }],
        working: ['180 − ' + a + ' = ' + (180 - a)]
      };
    }
  });

  def({
    id: 'measure_shaded_area', topic: 'Measures', tier: 4, title: 'Shaded area of a rectangle with a triangle',
    gen: function (r) {
      var w = r.int(12, 40), h = r.int(6, 20), b = r.int(4, w - 2); if (b * h % 2) return this.gen(r);
      var rect = w * h, tri = b * h / 2;
      return {
        text: 'A triangle sits inside a rectangle that is ' + w + ' cm long and ' + h + ' cm high. The triangle has a base of ' + b + ' cm along the bottom of the rectangle and is as tall as the rectangle. What is the area of the part of the rectangle that is not inside the triangle?', answer: rect - tri, suffix: ' cm²',
        plan: 'Find the area of the rectangle, find the area of the triangle, then subtract',
        wrongPlans: ['Add the two areas', 'Subtract the base from the length', 'Use base × height for the triangle'],
        wrong: [rect, tri, rect - b * h, rect + tri], steps: [{ q: 'What is the area of the rectangle?', a: rect }, { q: 'What is the area of the triangle?', a: tri }],
        working: [w + ' × ' + h + ' = ' + rect, b + ' × ' + h + ' ÷ 2 = ' + tri, rect + ' − ' + tri + ' = ' + (rect - tri)]
      };
    }
  });

  def({
    id: 'dec_missing_divisor', topic: 'Fractions', tier: 3, title: 'Missing number in a decimal division',
    gen: function (r) {
      var a = r.pick([24, 36, 48, 15, 60]), k = r.pick([10, 100, 5, 20]), q = Math.round(a / k * 1000) / 1000;
      if (q * k !== a) return this.gen(r);
      return {
        text: 'Write the missing number: ' + a + ' ÷ ? = ' + q, answer: k,
        plan: 'Ask what ' + a + ' has to be divided by to give ' + q + ', then check with multiplication',
        wrongPlans: ['Subtract ' + q + ' from ' + a, 'Multiply ' + a + ' by ' + q, 'Divide ' + q + ' by ' + a],
        wrong: uniq([k * 10, k / 10, a - q, 2, 4], k), steps: [{ q: q + ' × ? = ' + a + '. How many times bigger is ' + a + ' than ' + q + '?', a: k }],
        working: [q + ' × ' + k + ' = ' + a, 'So ' + a + ' ÷ ' + k + ' = ' + q]
      };
    }
  });

  def({
    id: 'num_place_add', topic: 'Number and place value', tier: 2, title: 'More or less by a place value',
    gen: function (r) {
      var n = r.int(1200000, 8800000), unit = r.pick([[1000, 'thousand'], [10000, 'ten thousand'], [100000, 'hundred thousand'], [100, 'hundred']]), k = r.int(1, 9), more = r.chance(0.5);
      var ans = n + (more ? 1 : -1) * k * unit[0], word = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][k];
      return {
        text: 'What is ' + U.num(k * unit[0]) + ' ' + (more ? 'more' : 'less') + ' than ' + U.num(n) + '?', answer: ans,
        plan: (more ? 'Add ' : 'Take away ') + U.num(k * unit[0]) + ', changing only the digit in the ' + unit[1] + ' column and any digits it carries into',
        wrongPlans: ['Change the last digit only', 'Change the digit in the next column along', 'Multiply by ' + k],
        wrong: [n + (more ? 1 : -1) * k * unit[0] * 10, n + (more ? 1 : -1) * k * unit[0] / 10, n + (more ? 1 : -1) * k, n - (more ? 1 : -1) * k * unit[0]], steps: [{ q: 'How much is ' + word + ' ' + unit[1] + ' in figures?', a: k * unit[0] }],
        working: [U.num(n) + (more ? ' + ' : ' − ') + U.num(k * unit[0]) + ' = ' + U.num(ans)]
      };
    }
  });

  def({
    id: 'phys_coin_mass', topic: 'Measures', tier: 5, title: 'Difference in mass of the same value in coins',
    gen: function (r) {
      var m1 = r.int(280, 410) / 100, m2 = r.int(55, 80) / 10, v = r.pick([1, 10]);
      var a = Math.round(100 * m1 * 100) / 100, b = Math.round(10 * m2 * 100) / 100, ans = Math.round(Math.abs(a - b) * 100) / 100;
      return {
        text: 'One 1p coin weighs ' + m1 + ' g and one 10p coin weighs ' + m2 + ' g. ' + r.name() + ' has £1 made only of 1p coins. ' + r.name() + ' has £1 made only of 10p coins. How much heavier is the pile of 1p coins?', answer: ans, dec: true, suffix: ' g',
        plan: 'Work out how many of each coin make £1, find each mass, then subtract',
        wrongPlans: ['Subtract the two coin masses', 'Multiply both coin masses by 100', 'Add the two masses'],
        wrong: [Math.round(Math.abs(m1 - m2) * 100) / 100, Math.round(a + b), Math.round(Math.abs(100 * m1 - 100 * m2) * 100) / 100, a], steps: [{ q: 'How many 1p coins make £1?', a: 100 }, { q: 'How many 10p coins make £1?', a: 10 }],
        working: ['100 × ' + m1 + ' = ' + a + ' g', '10 × ' + m2 + ' = ' + b + ' g', Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + ans]
      };
    }
  });

  def({
    id: 'ops_three_people', topic: 'Four operations', tier: 2, title: 'Compare three amounts',
    gen: function (r) {
      var a = r.int(8, 30), k = r.int(2, 4), n = r.names(3), item = r.pick(['comics', 'stickers', 'marbles']), m = a + r.int(1, 3);
      return {
        text: n[0] + ' has ' + a + ' ' + item + '. ' + n[1] + ' has ' + (m - a) + ' more than ' + n[0] + '. ' + n[2] + ' has ' + k + ' times as many as ' + n[1] + '. How many ' + item + ' do they have altogether?', answer: a + m + k * m,
        plan: 'Work out ' + n[1] + ', then ' + n[2] + ', then add all three',
        wrongPlans: ['Add ' + a + ', ' + (m - a) + ' and ' + k, 'Multiply ' + a + ' by ' + k, 'Work out ' + n[2] + ' only'],
        wrong: [a + m, k * m, a + (m - a) + k, a + m + k + m], steps: [{ q: 'How many does ' + n[1] + ' have?', a: m }, { q: 'How many does ' + n[2] + ' have?', a: k * m }],
        working: [a + ' + ' + (m - a) + ' = ' + m, m + ' × ' + k + ' = ' + k * m, a + ' + ' + m + ' + ' + k * m + ' = ' + (a + m + k * m)]
      };
    }
  });

  def({
    id: 'money_two_items_unknown', topic: 'Money', tier: 4, title: 'Find the price of one item',
    gen: function (r) {
      var a = r.int(3, 6), b = r.int(2, 4), pa = r.int(20, 60), pb = r.int(45, 150), total = a * pa + b * pb, it = r.pick([['oranges', 'pineapples'], ['pens', 'rulers'], ['buns', 'pies']]);
      return {
        text: a + ' ' + it[0] + ' and ' + b + ' ' + it[1] + ' cost ' + gbp(total / 100) + ' altogether. ' + it[0][0].toUpperCase() + it[0].slice(1) + ' are ' + pa + 'p each. How much is one of the ' + it[1] + '?', answer: pb / 100, money: true, prefix: '£',
        plan: 'Work out what the ' + it[0] + ' cost, take that from the total, then divide by ' + b,
        wrongPlans: ['Divide the total by ' + (a + b), 'Subtract ' + pa + ' from the total', 'Multiply the total by ' + b],
        wrong: [R2((total - pa) / 100 / b), R2(total / 100 / (a + b)), R2((total - a * pa) / 100), R2(total / 100 / b)], steps: [{ q: 'How many pence do the ' + it[0] + ' cost altogether?', a: a * pa }, { q: 'How many pence are left for the ' + it[1] + '?', a: total - a * pa }],
        working: [a + ' × ' + pa + 'p = ' + a * pa + 'p', total + 'p − ' + a * pa + 'p = ' + (total - a * pa) + 'p', (total - a * pa) + 'p ÷ ' + b + ' = ' + pb + 'p']
      };
    }
  });

  def({
    id: 'money_per_pupil', topic: 'Money', tier: 3, title: 'Cost per person, one part missing',
    gen: function (r) {
      var n = r.pick([10, 12, 15, 20, 24]), t = r.int(20, 55), f = r.int(8, 22), hot = r.int(30, 90), total = n * (t + f + hot);
      return {
        text: 'A school trip for ' + n + ' pupils costs £' + U.num(total) + '. The total includes travel, food and a hotel. Per pupil, travel is £' + t + ' and food is £' + f + '. What does the hotel come to per pupil?', answer: hot, money: true, prefix: '£',
        plan: 'Divide the total by ' + n + ' to get the cost for one pupil, then subtract the travel and food',
        wrongPlans: ['Subtract £' + t + ' and £' + f + ' from £' + U.num(total) + ' and stop', 'Multiply the travel and food by ' + n, 'Add £' + t + ' and £' + f],
        wrong: [total - t - f, t + f, total / n, (total - t - f) / 2], steps: [{ q: 'How much does the whole trip cost for one pupil?', a: total / n, money: true, prefix: '£' }],
        working: [U.num(total) + ' ÷ ' + n + ' = ' + total / n, t + ' + ' + f + ' = ' + (t + f), total / n + ' − ' + (t + f) + ' = ' + hot]
      };
    }
  });

  def({
    id: 'ops_remaining_distance', topic: 'Four operations', tier: 2, title: 'Total take away the parts shown',
    gen: function (r) {
      var T = r.int(400, 1200), a = r.int(100, 300), b = r.int(100, 300); if (a + b >= T) return this.gen(r);
      var c1 = r.pick(['Paris', 'Leeds', 'Cardiff']), km = r.pick(['km', 'miles']);
      return {
        text: 'A journey from ' + c1 + ' to a coast town is ' + T + ' ' + km + ' in total. It has three sections. The first section is ' + a + ' ' + km + ' and the second is ' + b + ' ' + km + '. How long is the last section?', answer: T - a - b, suffix: ' ' + km,
        plan: 'Add the two sections you know, then subtract from the total',
        wrongPlans: ['Add all three numbers', 'Subtract only the first section', 'Subtract the second from the first'],
        wrong: [T - a, T + a + b, a + b, T - b], steps: [{ q: 'How far are the first two sections together?', a: a + b }],
        working: [a + ' + ' + b + ' = ' + (a + b), T + ' − ' + (a + b) + ' = ' + (T - a - b)]
      };
    }
  });

  def({
    id: 'dec_trips_table', topic: 'Four operations', tier: 3, title: 'Total distance from a table of trips',
    gen: function (r) {
      var legs = [r.int(15, 60) / 10, r.int(15, 60) / 10, r.int(15, 60) / 10], counts = [r.int(3, 5), r.int(3, 5), r.int(1, 3)], tot = 0, i;
      for (i = 0; i < 3; i++) tot += legs[i] * counts[i];
      tot = Math.round(tot * 10) / 10;
      var who = r.name();
      return {
        text: who + ' cycles to school (' + legs[0] + ' miles) ' + counts[0] + ' times a week, to the club (' + legs[1] + ' miles) ' + counts[1] + ' times and to a friend\'s house (' + legs[2] + ' miles) ' + counts[2] + ' times. How many miles does ' + who + ' cycle altogether?', answer: tot, dec: true, suffix: ' miles',
        plan: 'Multiply each distance by how many times it is cycled, then add the three results',
        wrongPlans: ['Add the three distances once', 'Add the three counts and multiply by one distance', 'Multiply all six numbers'],
        wrong: [Math.round((legs[0] + legs[1] + legs[2]) * 10) / 10, Math.round(tot * 2 * 10) / 10, Math.round((tot + 1) * 10) / 10], steps: [{ q: 'How far is ' + counts[0] + ' trips of ' + legs[0] + ' miles?', a: Math.round(legs[0] * counts[0] * 10) / 10, dec: true }],
        working: [legs[0] + ' × ' + counts[0] + ' = ' + Math.round(legs[0] * counts[0] * 10) / 10, legs[1] + ' × ' + counts[1] + ' = ' + Math.round(legs[1] * counts[1] * 10) / 10, legs[2] + ' × ' + counts[2] + ' = ' + Math.round(legs[2] * counts[2] * 10) / 10, 'Total ' + tot]
      };
    }
  });

  def({
    id: 'time_week_breaks', topic: 'Time', tier: 3, title: 'Total time in a week',
    gen: function (r) {
      var b1 = r.pick([10, 15, 20]), l = r.pick([40, 45, 50, 60]), days = r.pick([4, 5]), tot = (b1 + l) * days;
      return {
        text: 'Each day a school has a morning break of ' + b1 + ' minutes and a lunchtime of ' + l + ' minutes. How many minutes of breaks and lunchtime are there in a ' + days + '-day week?', answer: tot, suffix: ' minutes',
        plan: 'Add the break and lunchtime for one day, then multiply by ' + days,
        wrongPlans: ['Add ' + b1 + ' and ' + l + ' only', 'Multiply ' + b1 + ' by ' + days + ' only', 'Multiply ' + b1 + ' by ' + l],
        wrong: [b1 + l, b1 * days, l * days, tot + 60], steps: [{ q: 'How many minutes of breaks are there in one day?', a: b1 + l }],
        working: [b1 + ' + ' + l + ' = ' + (b1 + l), (b1 + l) + ' × ' + days + ' = ' + tot]
      };
    }
  });

  def({
    id: 'ops_between_readings', topic: 'Four operations', tier: 3, title: 'Change between two readings',
    gen: function (r) {
      var ctx = r.pick([['A car park has ', 'spaces'], ['A cinema has ', 'seats'], ['A stadium stand has ', 'seats'], ['A campsite has ', 'pitches']]), t1 = r.pick(['9 am', '10 am', '6 pm']), t2 = t1 === '9 am' ? '11 am' : (t1 === '10 am' ? 'noon' : '7:30 pm'), cap = r.pick([1000, 1250, 1500, 2000]), at1 = r.int(5, 9) * 100 + r.int(0, 8) * 10, empty = r.int(2, 8) * 10, at2 = cap - empty; if (at2 <= at1) return this.gen(r);
      return {
        text: ctx[0] + U.num(cap) + ' ' + ctx[1] + '. At ' + t1 + ', ' + at1 + ' are taken. By ' + t2 + ' only ' + empty + ' are free. How many more ' + ctx[1] + ' were taken between ' + t1 + ' and ' + t2 + '?', answer: at2 - at1,
        plan: 'Turn the empty seats at 8 pm into filled seats, then subtract the 7 pm number',
        wrongPlans: ['Subtract ' + empty + ' from ' + at1, 'Subtract ' + at1 + ' from ' + U.num(cap), 'Add ' + at1 + ' and ' + empty],
        wrong: [cap - at1, at1 + empty, at2, at1 - empty], steps: [{ q: 'How many seats are filled at 8 pm?', a: at2 }],
        working: [U.num(cap) + ' − ' + empty + ' = ' + at2, at2 + ' − ' + at1 + ' = ' + (at2 - at1)]
      };
    }
  });

  def({
    id: 'logic_digit_clue', topic: 'Logic and puzzles', tier: 3, title: 'Find the number from clues',
    gen: function (r) {
      var m = r.pick([6, 7, 8, 9]), n = r.int(3, 9), prod = m * n, tens = Math.floor(prod / 10), cands = [], i;
      for (i = 1; i <= 9; i++) if (Math.floor(m * i / 10) === tens) cands.push(i);
      if (cands.length !== 1) return this.gen(r);
      var who = r.name();
      return {
        text: who + ' chooses a one-digit number and multiplies it by ' + m + '. The tens digit of the answer is ' + tens + '. What number did ' + who + ' choose?', answer: n,
        plan: 'Try each one-digit number and check the tens digit of the answer',
        wrongPlans: ['Divide ' + tens + ' by ' + m, 'Multiply ' + tens + ' by ' + m, 'Subtract ' + m + ' from ' + tens],
        wrong: uniq([n - 1, n + 1, tens, m], n), steps: [{ q: 'What is ' + m + ' × ' + (n - 1 > 0 ? n - 1 : n + 1) + '?', a: m * (n - 1 > 0 ? n - 1 : n + 1) }],
        working: [m + ' × ' + n + ' = ' + prod + ', and the tens digit of ' + prod + ' is ' + tens]
      };
    }
  });

  def({
    id: 'frac_whole_from_part', topic: 'Fractions', tier: 4, title: 'Find the whole from what is left',
    gen: function (r) {
      var d = r.pick([4, 5, 6, 8]), n = r.int(1, d - 2), rest = d - n, per = r.int(2, 9), left = rest * per, whole = d * per, who = r.names(2);
      return {
        text: r.pick(['In a school council election', 'In a vote for a team captain', 'In a vote for a class name']) + ', ' + n + '/' + d + ' of the children choose ' + who[0] + '. Everybody else, ' + left + ' children, choose ' + who[1] + '. How many children voted?', answer: whole,
        plan: 'Work out what fraction is left, find the value of one part, then multiply by ' + d,
        wrongPlans: ['Add ' + left + ' and ' + n, 'Multiply ' + left + ' by ' + n + '/' + d, 'Divide ' + left + ' by ' + d],
        wrong: [left + n, left * d, left / d, whole - per], steps: [{ q: 'How many ' + d + 'ths are left for ' + who[1] + '?', a: rest }, { q: 'How many pupils is one ' + d + 'th?', a: per }],
        working: [(d - n) + '/' + d + ' are ' + left + ' pupils', left + ' ÷ ' + rest + ' = ' + per + ' pupils in 1/' + d, per + ' × ' + d + ' = ' + whole]
      };
    }
  });

  def({
    id: 'stats_group_masses', topic: 'Statistics', tier: 3, title: 'Total from groups of different sizes',
    gen: function (r) {
      var c = [r.int(2, 8), r.int(2, 6), r.int(1, 5)], ms = [r.pick([1.5, 2.5, 4, 0.5]), r.pick([3, 3.5, 5, 6.5]), r.pick([7, 8.5, 10, 13])], tot = 0, i;
      for (i = 0; i < 3; i++) tot += c[i] * ms[i];
      tot = Math.round(tot * 100) / 100;
      return {
        text: 'A truck carries boxes of three sizes: ' + c[0] + ' box' + (c[0] === 1 ? '' : 'es') + ' of ' + ms[0] + ' kg, ' + c[1] + ' box' + (c[1] === 1 ? '' : 'es') + ' of ' + ms[1] + ' kg and ' + c[2] + ' box' + (c[2] === 1 ? '' : 'es') + ' of ' + ms[2] + ' kg. What is the total mass of all the boxes?', answer: tot, dec: true, suffix: ' kg',
        plan: 'Multiply the number of boxes by the mass for each size, then add the three results',
        wrongPlans: ['Add the three masses', 'Add the three counts and multiply by one mass', 'Multiply all six numbers'],
        wrong: [Math.round((ms[0] + ms[1] + ms[2]) * 100) / 100, (c[0] + c[1] + c[2]), Math.round(tot * 2 * 100) / 100, Math.round((tot + 1) * 100) / 100], steps: [{ q: 'What is the mass of the ' + c[0] + ' boxes of ' + ms[0] + ' kg?', a: Math.round(c[0] * ms[0] * 100) / 100, dec: true }],
        working: [c[0] + ' × ' + ms[0] + ' = ' + c[0] * ms[0], c[1] + ' × ' + ms[1] + ' = ' + c[1] * ms[1], c[2] + ' × ' + ms[2] + ' = ' + c[2] * ms[2], 'Total ' + tot]
      };
    }
  });
})();
