/* SATs Reasoning Practice: question families added in the coverage pass.
 * These fill the gaps against the Year 6 content domain (codes such as 6N2, 6G4a).
 * Same rules as sr-templates.js: gen(r) is seeded, so a seed rebuilds the same question. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR, U = SR.util;
  function def(o) { o.paper = o.paper || 'reasoning'; SR.templates.push(o); }
  function uniq(a, not) { var s = {}, o = []; a.forEach(function (x) { if (x !== not && !s[x]) { s[x] = 1; o.push(x); } }); return o; }
  var MONTHS = [['January', 31], ['March', 31], ['April', 30], ['May', 31], ['June', 30], ['July', 31], ['September', 30], ['October', 31], ['November', 30], ['December', 31]];

  /* ================= NUMBER AND PLACE VALUE ================= */
  def({
    id: 'num_digit_value', topic: 'Number and place value', tier: 1, title: 'Value of a digit',
    gen: function (r) {
      var ds = [], i, n;
      do { ds = []; for (i = 0; i < 7; i++) ds.push(i === 0 ? r.int(1, 9) : r.int(0, 9)); } while (new Set(ds).size < 6);
      n = parseInt(ds.join(''), 10);
      var pos = r.int(0, 5), d = ds[pos]; if (d === 0) { pos = 0; d = ds[0]; }
      var val = d * Math.pow(10, 6 - pos), names = ['millions', 'hundred thousands', 'ten thousands', 'thousands', 'hundreds', 'tens', 'ones'];
      var wrong = uniq([d * Math.pow(10, 6 - pos + 1), d * Math.pow(10, Math.max(0, 6 - pos - 1)), d], val);
      return {
        text: 'In the number ' + U.num(n) + ', what is the value of the digit ' + d + (ds.filter(function (x) { return x === d; }).length > 1 ? ' that is in the ' + names[pos] + ' column' : '') + '?',
        answer: val,
        plan: 'Find which column the digit is in, then say what that column is worth',
        wrongPlans: ['Just read the digit on its own', 'Add the digit to the digit next to it', 'Count the number of digits in the number'],
        wrong: wrong, steps: [{ q: 'Which column is the ' + d + ' in? (type 1 for ones, 10 for tens, and so on)', a: Math.pow(10, 6 - pos) }],
        working: ['The ' + d + ' is in the ' + names[pos] + ' column', d + ' × ' + U.num(Math.pow(10, 6 - pos)) + ' = ' + U.num(val)]
      };
    }
  });

  def({
    id: 'num_order_large', topic: 'Number and place value', tier: 2, title: 'Order large numbers',
    gen: function (r) {
      var base = r.int(1000000, 8999000), set = [base], dif = [10000, 100000, 1000, 20000, 90000], k;
      while (set.length < 4) { k = base + r.pick([-1, 1]) * r.pick(dif) + r.int(-9, 9) * 10; if (set.indexOf(k) < 0 && k > 999999 && k < 10000000) set.push(k); }
      var mode = r.pick(['largest', 'smallest']), sorted = set.slice().sort(function (a, b) { return a - b; }), ans = mode === 'largest' ? sorted[3] : sorted[0];
      var thing = r.pick(['populations', 'stadium crowds across a season', 'distances in metres', 'prices in pounds']);
      return {
        text: 'Here are four numbers: ' + set.map(U.num).join(', ') + '. Which is the ' + mode + '?',
        answer: ans, plan: 'Compare the digits from the biggest column first',
        wrongPlans: ['Pick the number with the most digits', 'Pick the number with the biggest last digit', 'Add the digits of each number'],
        wrong: uniq(set, ans), steps: [{ q: 'What is the ' + mode + ' millions digit in the list?', a: parseInt(String(ans)[0], 10) }],
        working: ['Order them: ' + sorted.map(U.num).join(' < '), 'The ' + mode + ' is ' + U.num(ans)]
      };
    }
  });

  def({
    id: 'num_round_nearest', topic: 'Number and place value', tier: 2, title: 'Round to a given accuracy',
    gen: function (r) {
      var to = r.pick([1000, 10000, 100000]), n = r.int(1200000, 8900000) + r.int(1, 99999), nm = U.num(to);
      var ans = Math.round(n / to) * to, down = Math.floor(n / to) * to, up = down + to;
      var thing = r.pick(['crowd', 'population', 'number of visitors', 'number of tickets sold']);
      return {
        text: 'The ' + thing + ' was ' + U.num(n) + '. What is that to the nearest ' + nm + '?',
        answer: ans, plan: 'Look at the digit one place to the right of ' + nm + ' to decide whether to round up or down',
        wrongPlans: ['Always round down to the lower ' + nm, 'Always round up to the higher ' + nm, 'Round to the nearest 10 instead'],
        wrong: uniq([down, up, Math.round(n / (to * 10)) * to * 10], ans),
        steps: [{ q: 'Which two multiples of ' + nm + ' is it between? Give the smaller one.', a: down }],
        working: [U.num(n) + ' is between ' + U.num(down) + ' and ' + U.num(up), 'It is ' + (n - down < to / 2 ? 'closer to ' + U.num(down) : (n - down === to / 2 ? 'exactly half way, so round up' : 'closer to ' + U.num(up))), 'Answer ' + U.num(ans)]
      };
    }
  });

  def({
    id: 'num_negative_gap', topic: 'Number and place value', tier: 2, title: 'Across zero',
    gen: function (r) {
      var a = r.int(3, 18), b = r.int(4, 25), ctx = r.int(0, 1);
      if (ctx === 0) {
        return {
          text: 'A lift starts on floor −' + a + ' (a basement) and goes up to floor ' + b + '. How many floors does it travel?',
          answer: a + b, plan: 'Add the distance to zero and the distance from zero',
          wrongPlans: ['Subtract ' + a + ' from ' + b, 'Multiply ' + a + ' by ' + b, 'Add ' + a + ' and ' + b + ' then halve it'],
          wrong: [Math.abs(b - a), a * b, a + b + 1], steps: [{ q: 'How many floors from −' + a + ' up to 0?', a: a }],
          working: ['−' + a + ' to 0 is ' + a, '0 to ' + b + ' is ' + b, a + ' + ' + b + ' = ' + (a + b)]
        };
      }
      var who = r.name();
      return {
        text: 'At midnight it was −' + a + '°C. By midday the temperature had risen by ' + (a + b) + ' degrees. What was the temperature at midday?',
        answer: b, suffix: '°C', plan: 'Start from −' + a + ' and add ' + (a + b) + ' degrees',
        wrongPlans: ['Subtract ' + (a + b) + ' from −' + a, 'Add ' + a + ' and ' + (a + b), 'Subtract ' + a + ' from ' + (a + b) + ' and make it negative'],
        wrong: [-(a + b + a), a + (a + b), a + b], steps: [{ q: 'How many degrees from −' + a + ' to 0?', a: a }],
        working: ['−' + a + ' to 0 is ' + a, (a + b) + ' − ' + a + ' = ' + b, 'It is ' + b + '°C']
      };
    }
  });

  /* ================= FACTORS, MULTIPLES, POWERS ================= */
  def({
    id: 'cal_prime_factor', topic: 'Number and place value', tier: 3, title: 'Prime factors',
    gen: function (r) {
      var primes = [5, 7, 11, 13], p, q, s, N, tries = 0;
      do { p = r.pick(primes); q = r.pick([2, 3]); s = r.pick([2, 3, 5].filter(function (x) { return x !== q; })); N = p * q * s; tries++; } while (N > 70 && tries < 50);
      var ans = Math.max(p, q, s);
      return {
        text: 'What is the largest prime factor of ' + N + '?',
        answer: ans, plan: 'Break ' + N + ' into factors until every factor is prime',
        wrongPlans: ['Pick the largest factor of ' + N + ' (that is ' + N + ' itself)', 'Pick the smallest prime factor', 'Halve ' + N],
        wrong: uniq([N / 2, N, Math.min(p, q, s), p * q], ans), steps: [{ q: 'What is ' + N + ' ÷ ' + q + '?', a: N / q }],
        working: [N + ' = ' + q + ' × ' + s + ' × ' + p, 'All three are prime', 'The largest is ' + ans]
      };
    }
  });

  def({
    id: 'cal_common_factor', topic: 'Number and place value', tier: 3, title: 'Highest common factor',
    gen: function (r) {
      var g = r.pick([3, 4, 5, 6]), m = r.pick([2, 3, 4, 5]), n = r.pick([3, 4, 5, 7].filter(function (x) { return x !== m && U.gcd(m, x) === 1; })), a = g * m, b = g * n;
      var who = r.name(), th = r.thing();
      return {
        text: who + ' has ' + a + ' ' + th.p + ' and ' + b + ' ' + th.p + '. ' + who + ' wants to put them into equal piles with no ' + th.p + ' left over and the same number in each pile. What is the largest number that can go in each pile?',
        answer: g, plan: 'Find the highest common factor of ' + a + ' and ' + b,
        wrongPlans: ['Find the lowest common multiple of ' + a + ' and ' + b, 'Add ' + a + ' and ' + b, 'Divide the bigger number by the smaller number'],
        wrong: uniq([U.lcm(a, b), a - b, 2, g * 2], g), steps: [{ q: 'What is the difference between ' + b + ' and ' + a + '? (The answer must divide it.)', a: Math.abs(b - a) }],
        working: ['Factors of ' + a + ' and ' + b + ' both include ' + g, 'No bigger number divides both', 'Answer ' + g]
      };
    }
  });

  def({
    id: 'cal_squares_cubes', topic: 'Number and place value', tier: 2, title: 'Squares and cubes',
    gen: function (r) {
      var a = r.int(3, 12), b = r.int(2, 5), c = r.int(2, 9), form = r.int(0, 1);
      if (form === 0) {
        return {
          text: 'Work out ' + a + '² + ' + b + '³.', answer: a * a + b * b * b,
          plan: 'Square ' + a + ', cube ' + b + ', then add the two results',
          wrongPlans: ['Work out ' + a + ' × 2 + ' + b + ' × 3', 'Work out ' + a + ' + ' + b + ' then square it', 'Multiply ' + a + ' by ' + b],
          wrong: [2 * a + 3 * b, (a + b) * (a + b), a * b], steps: [{ q: 'What is ' + a + '²?', a: a * a }, { q: 'What is ' + b + '³?', a: b * b * b }],
          working: [a + '² = ' + a + ' × ' + a + ' = ' + a * a, b + '³ = ' + b + ' × ' + b + ' × ' + b + ' = ' + b * b * b, a * a + ' + ' + b * b * b + ' = ' + (a * a + b * b * b)]
        };
      }
      var side = c, who = r.name();
      return {
        text: who + ' makes a cube from small cubes. Each edge of the big cube is ' + side + ' small cubes long. How many small cubes does ' + who + ' use?',
        answer: side * side * side, plan: 'Cube ' + side + ': multiply it by itself three times',
        wrongPlans: ['Square ' + side, 'Multiply ' + side + ' by 3', 'Work out ' + side + ' × 6 for the faces'],
        wrong: [side * side, side * 3, side * 6], steps: [{ q: 'How many cubes in one layer?', a: side * side }],
        working: ['One layer: ' + side + ' × ' + side + ' = ' + side * side, 'There are ' + side + ' layers', side * side + ' × ' + side + ' = ' + side * side * side]
      };
    }
  });

  /* ================= CALCULATION IN CONTEXT ================= */
  def({
    id: 'cal_big_multiply', topic: 'Four operations', tier: 3, title: 'Big multiplication in a story',
    gen: function (r) {
      var a = r.int(120, 480), b = r.int(12, 48), who = r.name(), item = r.pick(['toy cars', 'metres of cable', 'litres of paint', 'bottles']), unit = r.pick(['hour', 'day', 'week']);
      var ans = a * b;
      return {
        text: 'A factory makes ' + a + ' ' + item + ' every ' + unit + '. How many does it make in ' + b + ' ' + unit + 's?',
        answer: ans, plan: 'Multiply ' + a + ' by ' + b,
        wrongPlans: ['Add ' + a + ' and ' + b, 'Divide ' + a + ' by ' + b, 'Multiply ' + a + ' by 10 and add ' + b],
        wrong: [a * (b - 10), a * (b % 10) + a * Math.floor(b / 10), a + b], steps: [{ q: 'What is ' + a + ' × ' + Math.floor(b / 10) * 10 + '?', a: a * Math.floor(b / 10) * 10 }, { q: 'What is ' + a + ' × ' + (b % 10) + '?', a: a * (b % 10) }],
        working: [a + ' × ' + Math.floor(b / 10) * 10 + ' = ' + a * Math.floor(b / 10) * 10, a + ' × ' + (b % 10) + ' = ' + a * (b % 10), 'Total ' + ans]
      };
    }
  });

  def({
    id: 'cal_big_divide', topic: 'Four operations', tier: 3, title: 'Big division in a story',
    gen: function (r) {
      var k = r.int(12, 35), q = r.int(14, 90), N = k * q, who = r.name(), item = r.pick(['pencils', 'stickers', 'books', 'raffle tickets']), grp = r.pick(['classes', 'tables', 'boxes']);
      return {
        text: who + ' shares ' + U.num(N) + ' ' + item + ' equally between ' + k + ' ' + grp + '. How many ' + item + ' go to each?',
        answer: q, plan: 'Divide ' + U.num(N) + ' by ' + k,
        wrongPlans: ['Multiply ' + U.num(N) + ' by ' + k, 'Subtract ' + k + ' from ' + U.num(N), 'Divide ' + k + ' by ' + U.num(N)],
        wrong: [q + 10, q - 1, N - k], steps: [{ q: 'Roughly how many fit? Try ' + k + ' × 10.', a: k * 10 }],
        working: [U.num(N) + ' ÷ ' + k + ' = ' + q, 'Check: ' + q + ' × ' + k + ' = ' + U.num(N)]
      };
    }
  });

  def({
    id: 'cal_brackets_story', topic: 'Four operations', tier: 3, title: 'Order of operations in a story',
    gen: function (r) {
      var a = r.int(3, 9), b = r.int(2, 6), c = r.int(2, 9), d = r.int(2, 6), ans = a + b * c, who = r.name(), names = r.names(2);
      var form = r.int(0, 1);
      if (form === 0) {
        return {
          text: names[0] + ' says that ' + a + ' + ' + b + ' × ' + c + ' = ' + (a + b) * c + '. ' + names[1] + ' says it is ' + ans + '. What is the correct answer?',
          answer: ans, plan: 'Multiply before adding',
          wrongPlans: ['Work from left to right', 'Add everything together', 'Subtract the smallest number'],
          wrong: [(a + b) * c, a + b + c, a * b + c], steps: [{ q: 'What is ' + b + ' × ' + c + '?', a: b * c }],
          working: [b + ' × ' + c + ' = ' + b * c, a + ' + ' + b * c + ' = ' + ans]
        };
      }
      var e = (a + d) * b - c;
      return {
        text: 'Work out (' + a + ' + ' + d + ') × ' + b + ' − ' + c + '.', answer: e, plan: 'Brackets first, then multiply, then subtract',
        wrongPlans: ['Work left to right ignoring the brackets', 'Multiply ' + d + ' × ' + b + ' first', 'Add all four numbers'],
        wrong: [a + d * b - c, a + d + b - c, (a + d) * (b - c)], steps: [{ q: 'What is ' + a + ' + ' + d + '?', a: a + d }, { q: 'What is ' + (a + d) + ' × ' + b + '?', a: (a + d) * b }],
        working: [a + ' + ' + d + ' = ' + (a + d), (a + d) + ' × ' + b + ' = ' + (a + d) * b, (a + d) * b + ' − ' + c + ' = ' + e]
      };
    }
  });

  def({
    id: 'cal_scale_ten', topic: 'Four operations', tier: 2, title: 'Multiply and divide by 10, 100, 1000',
    gen: function (r) {
      var f = r.pick([10, 100, 1000]), dir = r.pick(['mul', 'div']), base = r.pick([0.45, 2.7, 6.35, 12.4, 0.08, 3.9, 8.25]);
      var item = r.pick(['litres of water', 'metres of rope', 'kilograms of flour']), who = r.name();
      if (dir === 'mul') {
        var a = Math.round(base * f * 1e6) / 1e6;
        return {
          text: 'One tub holds ' + base + ' ' + item + '. How much do ' + U.num(f) + ' identical tubs hold altogether?', answer: a, dec: true,
          plan: 'Multiply ' + base + ' by ' + U.num(f) + ' by moving every digit ' + (String(f).length - 1) + ' places to the left',
          wrongPlans: ['Divide ' + base + ' by ' + U.num(f), 'Add ' + U.num(f) + ' to ' + base, 'Add zeros to the end without moving the decimal point'],
          wrong: [Math.round(base / f * 1e6) / 1e6, base * f * 10, base + f], steps: [{ q: 'How many places does each digit move?', a: String(f).length - 1 }],
          working: [base + ' × ' + U.num(f) + ' = ' + a]
        };
      }
      var big = Math.round(base * f * 1e6) / 1e6;
      return {
        text: 'A tank holds ' + U.num(big) + ' ' + item + '. It is shared equally between ' + U.num(f) + ' bottles. How much goes in each bottle?', answer: base, dec: true,
        plan: 'Divide ' + U.num(big) + ' by ' + U.num(f) + ' by moving each digit ' + (String(f).length - 1) + ' places to the right',
        wrongPlans: ['Multiply ' + U.num(big) + ' by ' + U.num(f), 'Subtract ' + U.num(f) + ' from ' + U.num(big), 'Divide by 10 only'],
        wrong: [Math.round(big / (f * 10) * 1e6) / 1e6, Math.round(big / (f / 10) * 1e6) / 1e6, big - f], steps: [{ q: 'How many places does each digit move?', a: String(f).length - 1 }],
        working: [U.num(big) + ' ÷ ' + U.num(f) + ' = ' + base]
      };
    }
  });

  /* ================= FRACTIONS, DECIMALS, PERCENTAGES ================= */
  def({
    id: 'frac_equivalent', topic: 'Fractions', tier: 1, title: 'Equivalent fractions',
    gen: function (r) {
      var d = r.pick([2, 3, 4, 5, 6]), n = r.int(1, d - 1); while (U.gcd(n, d) > 1) n = r.int(1, d - 1);
      var k = r.int(3, 8), D = d * k, who = r.name();
      return {
        text: who + ' says that ' + n + '/' + d + ' = ?/' + D + '. What number goes in place of the question mark?',
        answer: n * k, plan: 'Find what ' + d + ' was multiplied by to make ' + D + ', then multiply the top by the same number',
        wrongPlans: ['Add ' + (D - d) + ' to the top number', 'Use ' + D + ' as the top number', 'Divide the top number by ' + k],
        wrong: [n + (D - d), n * k + 1, n], steps: [{ q: 'What do you multiply ' + d + ' by to get ' + D + '?', a: k }],
        working: [d + ' × ' + k + ' = ' + D, n + ' × ' + k + ' = ' + n * k]
      };
    }
  });

  def({
    id: 'frac_compare_story', topic: 'Fractions', tier: 2, title: 'Which is more? Compare fractions',
    gen: function (r) {
      var D = r.pick([12, 20, 24, 30]), d1 = r.pick([2, 3, 4, 5].filter(function (x) { return D % x === 0; })), d2 = r.pick([3, 4, 5, 6].filter(function (x) { return D % x === 0 && x !== d1; }));
      var n1 = r.int(1, d1 - 1), n2 = r.int(1, d2 - 1), a = n1 * (D / d1), b = n2 * (D / d2);
      if (a === b) { n1 = d1 - 1; a = n1 * (D / d1); if (a === b) return this.gen(r); }
      var nm = r.names(2), item = r.pick(['pizza', 'cake', 'pie']), ans = Math.abs(a - b);
      return {
        text: nm[0] + ' eats ' + n1 + '/' + d1 + ' of a ' + item + '. ' + nm[1] + ' eats ' + n2 + '/' + d2 + ' of a same-sized ' + item + '. How many ' + D + 'ths more does the hungrier child eat?',
        answer: ans, plan: 'Change both fractions to ' + D + 'ths, then subtract the tops',
        wrongPlans: ['Subtract the numerators and subtract the denominators', 'Add the two fractions', 'Compare only the numerators'],
        wrong: [Math.abs(n1 - n2), a + b, ans + 1], steps: [{ q: n1 + '/' + d1 + ' is how many ' + D + 'ths?', a: a }, { q: n2 + '/' + d2 + ' is how many ' + D + 'ths?', a: b }],
        working: [n1 + '/' + d1 + ' = ' + a + '/' + D, n2 + '/' + d2 + ' = ' + b + '/' + D, Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + ans]
      };
    }
  });

  def({
    id: 'frac_multiply', topic: 'Fractions', tier: 4, title: 'Multiply fractions',
    gen: function (r) {
      var n1 = r.int(1, 3), d1 = r.pick([2, 3, 4, 5]), n2 = r.int(1, 3), d2 = r.pick([3, 4, 5, 7]);
      if (n1 >= d1) n1 = d1 - 1; if (n2 >= d2) n2 = d2 - 1;
      var top = n1 * n2, bot = d1 * d2, sh = U.frac(top, bot);
      return {
        text: 'Work out ' + n1 + '/' + d1 + ' × ' + n2 + '/' + d2 + '. Give your answer as a fraction in its simplest form.',
        answer: top / bot, type: 'frac', show: sh, plan: 'Multiply the tops, multiply the bottoms, then simplify',
        wrong: uniq([(n1 + n2) + '/' + (d1 + d2), U.frac(n1 * d2 + n2 * d1, bot), top + '/' + (d1 + d2), U.frac(n1 * d2, d1 * n2 + 1)], sh).slice(0, 3),
        wrongPlans: ['Add the tops and add the bottoms', 'Find a common denominator and add', 'Multiply the tops and add the bottoms'],
        steps: [{ q: 'What is ' + n1 + ' × ' + n2 + '?', a: top }, { q: 'What is ' + d1 + ' × ' + d2 + '?', a: bot }],
        working: [n1 + ' × ' + n2 + ' = ' + top, d1 + ' × ' + d2 + ' = ' + bot, top + '/' + bot + (sh !== top + '/' + bot ? ' = ' + sh : '')]
      };
    }
  });

  def({
    id: 'frac_divide', topic: 'Fractions', tier: 4, title: 'Divide a fraction by a whole number',
    gen: function (r) {
      var d = r.pick([2, 3, 4, 5, 6, 8]), n = r.int(1, d - 1), k = r.pick([2, 3, 4, 5]), top = n, bot = d * k, sh = U.frac(top, bot);
      var who = r.name(), item = r.pick(['chocolate bar', 'bottle of juice', 'bag of sand']);
      return {
        text: who + ' has ' + n + '/' + d + ' of a ' + item + ' and shares it equally between ' + k + ' people. What fraction of the whole ' + item + ' does each person get? Give your answer as a fraction in its simplest form.',
        answer: top / bot, type: 'frac', show: sh, plan: 'Divide the fraction by ' + k + ' by multiplying the denominator by ' + k,
        wrong: uniq([n * k + '/' + d, U.frac(n, d + k), U.frac(n * k, d * k + 1), U.frac(k, d)], sh).slice(0, 3),
        wrongPlans: ['Multiply the fraction by ' + k, 'Add ' + k + ' to the denominator', 'Subtract ' + k + ' from the numerator'],
        steps: [{ q: 'What is ' + d + ' × ' + k + '?', a: bot }],
        working: [n + '/' + d + ' ÷ ' + k + ' = ' + n + '/(' + d + ' × ' + k + ')', n + '/' + bot + (sh !== n + '/' + bot ? ' = ' + sh : '')]
      };
    }
  });

  def({
    id: 'frac_mixed_story', topic: 'Fractions', tier: 4, title: 'Mixed numbers and improper fractions',
    gen: function (r) {
      var w = r.int(2, 6), d = r.pick([3, 4, 5, 8]), n = r.int(1, d - 1), who = r.name(), item = r.pick(['pizzas', 'cakes', 'pies']);
      var top = w * d + n;
      return {
        text: who + ' has ' + w + ' ' + n + '/' + d + ' ' + item + '. ' + 'Each slice is 1/' + d + ' of a whole one. How many slices is that altogether?',
        answer: top, plan: 'Change the whole ' + item + ' into slices, then add the extra slices',
        wrongPlans: ['Add ' + w + ' and ' + n, 'Multiply ' + w + ' by ' + n, 'Multiply ' + w + ' by ' + d + ' and stop'],
        wrong: [w * d, w + n, w * n], steps: [{ q: 'How many slices in ' + w + ' whole ' + item + '?', a: w * d }],
        working: [w + ' × ' + d + ' = ' + w * d, w * d + ' + ' + n + ' = ' + top]
      };
    }
  });

  def({
    id: 'dec_multiply', topic: 'Fractions', tier: 3, title: 'Multiply decimals',
    gen: function (r) {
      var p = r.int(12, 95) / 10, k = r.int(3, 9), who = r.name(), item = r.pick(['ribbon', 'rope', 'cloth', 'wood']);
      var ans = Math.round(p * k * 100) / 100;
      return {
        text: who + ' needs ' + k + ' pieces of ' + item + ', each ' + p + ' m long. How many metres is that altogether?', answer: ans, dec: true, suffix: ' m',
        plan: 'Multiply ' + p + ' by ' + k,
        wrongPlans: ['Add ' + p + ' and ' + k, 'Divide ' + p + ' by ' + k, 'Multiply ' + p + ' by ' + k + ' and then by 10'],
        wrong: [Math.round(p * k * 10) / 10 * 10, Math.round(p / k * 100) / 100, p + k], steps: [{ q: 'What is ' + Math.round(p * 10) + ' × ' + k + '? (ignore the decimal point for now)', a: Math.round(p * 10) * k }],
        working: [Math.round(p * 10) + ' × ' + k + ' = ' + Math.round(p * 10) * k, 'Put the decimal point back: ' + ans]
      };
    }
  });

  def({
    id: 'dec_round', topic: 'Fractions', tier: 2, title: 'Round decimals',
    gen: function (r) {
      var n = r.int(1000, 9999) / 1000, dp = r.pick([1, 2]), ans = Math.round(n * Math.pow(10, dp)) / Math.pow(10, dp);
      var who = r.name();
      return {
        text: who + ' measures a length as ' + n.toFixed(3) + ' m. What is that to ' + (dp === 1 ? 'one decimal place' : 'two decimal places') + '?', answer: ans, dec: true, suffix: ' m',
        plan: 'Look at the digit after the ' + (dp === 1 ? 'first' : 'second') + ' decimal place to decide whether to round up or down',
        wrongPlans: ['Always round down', 'Cut the number off without checking', 'Round to the nearest whole number'],
        wrong: [Math.floor(n * Math.pow(10, dp)) / Math.pow(10, dp), Math.ceil(n * Math.pow(10, dp)) / Math.pow(10, dp), Math.round(n)], steps: [{ q: 'What is the digit that decides it?', a: Math.floor(n * Math.pow(10, dp + 1)) % 10 }],
        working: [n.toFixed(3) + ' to ' + dp + ' d.p. is ' + ans]
      };
    }
  });

  def({
    id: 'pct_equivalence', topic: 'Percentages', tier: 2, title: 'Fractions, decimals and percentages',
    gen: function (r) {
      var d = r.pick([4, 5, 10, 20, 25, 50]), n = r.int(1, d - 1), p = n / d * 100, form = r.int(0, 1);
      if (Math.abs(p - Math.round(p)) > 1e-9) return this.gen(r);
      p = Math.round(p);
      var who = r.name();
      if (form === 0) {
        return {
          text: who + ' scored ' + n + ' out of ' + d + ' in a quiz. What percentage is that?', answer: p, suffix: '%',
          plan: 'Write the score as a fraction, then change it to a fraction out of 100',
          wrongPlans: ['Subtract ' + n + ' from ' + d, 'Multiply ' + n + ' by ' + d, 'Divide ' + d + ' by ' + n],
          wrong: [n * d, d - n, Math.round(d / n * 10)], steps: [{ q: 'What do you multiply ' + d + ' by to get 100?', a: 100 / d }],
          working: [n + '/' + d + ' = ' + p + '/100', p + '%']
        };
      }
      return {
        text: 'In a class, ' + p + '% of the children walk to school. What is that as a decimal?', answer: p / 100, dec: true,
        plan: 'Percent means out of 100, so divide by 100',
        wrongPlans: ['Multiply by 100', 'Divide by 10', 'Subtract it from 100'],
        wrong: [p / 10, p, 1 - p / 100], steps: [{ q: 'What is ' + p + ' ÷ 100?', a: p / 100 }],
        working: [p + '% = ' + p + '/100 = ' + p / 100]
      };
    }
  });

  def({
    id: 'pct_increase', topic: 'Percentages', tier: 4, title: 'Percentage increase',
    gen: function (r) {
      var base = r.pick([40, 60, 80, 120, 200, 250, 300]), pc = r.pick([10, 20, 25, 50, 15]), item = r.pick(['bike', 'tablet', 'coat', 'season ticket']);
      var inc = base * pc / 100;
      if (Math.abs(inc * 100 - Math.round(inc * 100)) > 1e-9) return this.gen(r);
      var ans = base + inc;
      return {
        text: U.A(item) + ' ' + item + ' costs £' + base + '. The price goes up by ' + pc + '%. What is the new price?', answer: ans, money: true, prefix: '£',
        plan: 'Find ' + pc + '% of £' + base + ', then add it on',
        wrongPlans: ['Find ' + pc + '% of £' + base + ' and stop', 'Subtract ' + pc + '% from £' + base, 'Add ' + pc + ' to ' + base],
        wrong: [inc, base - inc, base + pc], steps: [{ q: 'What is ' + pc + '% of £' + base + '?', a: inc, prefix: '£', money: true }],
        working: [pc + '% of ' + base + ' = ' + inc, base + ' + ' + inc + ' = ' + ans]
      };
    }
  });

  /* ================= RATIO AND PROPORTION ================= */
  def({
    id: 'ratio_scale_factor', topic: 'Ratio and proportion', tier: 3, title: 'Scale factor and maps',
    gen: function (r) {
      var form = r.int(0, 1);
      if (form === 0) {
        var w = r.int(2, 7), h = r.int(3, 9), k = r.int(2, 5), who = r.name();
        return {
          text: who + ' draws a rectangle ' + w + ' cm wide and ' + h + ' cm tall. ' + who + ' enlarges it by a scale factor of ' + k + '. How tall is the new rectangle?', answer: h * k, suffix: ' cm',
          plan: 'Multiply the height by the scale factor ' + k,
          wrongPlans: ['Add ' + k + ' to the height', 'Multiply the width by ' + k, 'Divide the height by ' + k],
          wrong: [h + k, w * k, h / k + 1], steps: [{ q: 'What is the scale factor?', a: k }],
          working: [h + ' × ' + k + ' = ' + h * k]
        };
      }
      var km = r.pick([2, 5, 10, 20]), cm = r.int(3, 12), who2 = r.name();
      return {
        text: 'On a map, 1 cm stands for ' + km + ' km. ' + who2 + ' measures ' + cm + ' cm between two towns. How far apart are the towns in real life?', answer: cm * km, suffix: ' km',
        plan: 'Multiply ' + cm + ' by ' + km,
        wrongPlans: ['Divide ' + cm + ' by ' + km, 'Add ' + cm + ' and ' + km, 'Multiply ' + cm + ' by 100'],
        wrong: [Math.round(cm / km * 10) / 10 + 1, cm + km, cm * 100], steps: [{ q: 'How many km for each 1 cm?', a: km }],
        working: [cm + ' × ' + km + ' = ' + cm * km]
      };
    }
  });

  /* ================= ALGEBRA ================= */
  def({
    id: 'alg_formula', topic: 'Algebra', tier: 3, title: 'Use a formula',
    gen: function (r) {
      var a = r.int(2, 9), b = r.int(3, 20), n = r.int(3, 12), form = r.int(0, 1), who = r.name();
      if (form === 0) {
        return {
          text: 'A hire company uses this rule: cost in pounds = ' + a + ' × h + ' + b + ', where h is the number of hours. How much does ' + n + ' hours cost?', answer: a * n + b, money: true, prefix: '£',
          plan: 'Replace h with ' + n + ', multiply, then add ' + b,
          wrongPlans: ['Add ' + a + ' and ' + b + ' and multiply by ' + n, 'Multiply ' + n + ' by ' + b + ' then add ' + a, 'Add ' + a + ', ' + b + ' and ' + n],
          wrong: [(a + b) * n, n * b + a, a + b + n], steps: [{ q: 'What is ' + a + ' × ' + n + '?', a: a * n, prefix: '£', money: true }],
          working: [a + ' × ' + n + ' = ' + a * n, a * n + ' + ' + b + ' = ' + (a * n + b)]
        };
      }
      var m = r.int(3, 8);
      return {
        text: 'The perimeter of a rectangle can be found using P = 2 × (l + w). ' + who + ' has a rectangle with l = ' + (n + 4) + ' and w = ' + m + '. What is P?', answer: 2 * (n + 4 + m),
        plan: 'Add l and w first, then double',
        wrongPlans: ['Multiply l by w', 'Double l only and add w', 'Add l and w and stop'],
        wrong: [(n + 4) * m, 2 * (n + 4) + m, n + 4 + m], steps: [{ q: 'What is l + w?', a: n + 4 + m }],
        working: [(n + 4) + ' + ' + m + ' = ' + (n + 4 + m), '2 × ' + (n + 4 + m) + ' = ' + 2 * (n + 4 + m)]
      };
    }
  });

  def({
    id: 'alg_two_unknowns', topic: 'Algebra', tier: 4, title: 'Two unknowns',
    gen: function (r) {
      var b = r.int(5, 25), d = r.int(2, 9), a = b + d, who = r.names(2), item = r.pick(['stickers', 'marbles', 'cards']);
      return {
        text: who[0] + ' and ' + who[1] + ' have ' + (a + b) + ' ' + item + ' altogether. ' + who[0] + ' has ' + d + ' more than ' + who[1] + '. How many does ' + who[0] + ' have?', answer: a,
        plan: 'Take away the extra ' + d + ', share what is left equally, then add the ' + d + ' back for ' + who[0],
        wrongPlans: ['Halve ' + (a + b), 'Subtract ' + d + ' from ' + (a + b), 'Add ' + d + ' to ' + (a + b)],
        wrong: [(a + b) / 2, a + b - d, b], steps: [{ q: 'How many are left if you remove the extra ' + d + '?', a: a + b - d }, { q: 'How many does ' + who[1] + ' have?', a: b }],
        working: [(a + b) + ' − ' + d + ' = ' + (a + b - d), (a + b - d) + ' ÷ 2 = ' + b + ' for ' + who[1], b + ' + ' + d + ' = ' + a + ' for ' + who[0]]
      };
    }
  });

  def({
    id: 'alg_balance', topic: 'Algebra', tier: 4, title: 'Balance the equation',
    gen: function (r) {
      var x = r.int(2, 12), a = r.int(3, 7), c = r.int(1, a - 1), k = r.int(2, 15), lhs = a * x + k, rhs = c * x + k + (a - c) * x;
      var l2 = a * x - r.int(1, 9), c2 = c;
      var m = (a - c) * x, b0 = r.int(2, 20), L = a * x + b0, R = c * x + b0 + m;
      return {
        text: 'Find the value of n when ' + (a === 1 ? '' : a) + 'n + ' + b0 + ' = ' + (c === 1 ? '' : c) + 'n + ' + (b0 + m) + '.', answer: x,
        plan: 'Take ' + c + 'n from both sides, then take ' + b0 + ' from both sides, then divide',
        wrongPlans: ['Add all the numbers together', 'Divide ' + (b0 + m) + ' by ' + a, 'Subtract ' + b0 + ' from ' + (b0 + m) + ' and stop'],
        wrong: [m, a - c, m + a], steps: [{ q: 'How many n are left after taking ' + c + 'n from both sides?', a: a - c }, { q: 'What is ' + (b0 + m) + ' − ' + b0 + '?', a: m }],
        working: [(a - c) + 'n = ' + m, 'n = ' + m + ' ÷ ' + (a - c) + ' = ' + x]
      };
    }
  });

  def({
    id: 'alg_nth_term', topic: 'Algebra', tier: 3, title: 'Sequences with a rule',
    gen: function (r) {
      var a = r.int(2, 9), b = r.int(1, 12), n = r.int(10, 30), form = r.int(0, 1);
      if (form === 0) {
        return {
          text: 'The rule for a sequence is: term = ' + a + ' × n + ' + b + '. What is the ' + U.ord(n) + ' term?', answer: a * n + b,
          plan: 'Put ' + n + ' in place of n, multiply by ' + a + ', then add ' + b,
          wrongPlans: ['Add ' + a + ' and ' + b + ' then multiply by ' + n, 'Multiply ' + n + ' by ' + b + ' then add ' + a, 'Write out the first ' + n + ' terms and add them up'],
          wrong: [(a + b) * n, n * b + a, a * n], steps: [{ q: 'What is ' + a + ' × ' + n + '?', a: a * n }],
          working: [a + ' × ' + n + ' = ' + a * n, a * n + ' + ' + b + ' = ' + (a * n + b)]
        };
      }
      var first = b + a, t = a * n + b;
      return {
        text: 'A sequence starts ' + [1, 2, 3, 4].map(function (i) { return a * i + b; }).join(', ') + '. Its rule is ' + a + ' × n + ' + b + '. Which position (n) is the number ' + t + ' in?', answer: n,
        plan: 'Take away ' + b + ' from ' + t + ', then divide by ' + a,
        wrongPlans: ['Divide ' + t + ' by ' + a + ' only', 'Subtract ' + a + ' from ' + t, 'Add ' + b + ' to ' + t + ' then divide by ' + a],
        wrong: [Math.round(t / a), t - a, Math.round((t + b) / a)], steps: [{ q: 'What is ' + t + ' − ' + b + '?', a: t - b }],
        working: [t + ' − ' + b + ' = ' + (t - b), (t - b) + ' ÷ ' + a + ' = ' + n]
      };
    }
  });

  def({
    id: 'alg_enumerate', topic: 'Algebra', tier: 4, title: 'Find all the possibilities',
    gen: function (r) {
      var s = r.int(8, 15), who = r.name(), cnt = s - 1;
      return {
        text: who + ' has ' + s + ' sweets and puts them in two bags so that neither bag is empty. How many different ways can ' + who + ' do this if bag A and bag B are different?', answer: cnt,
        plan: 'List the possibilities in order: 1 and ' + (s - 1) + ', 2 and ' + (s - 2) + ', and so on',
        wrongPlans: ['Divide ' + s + ' by 2', 'Subtract 2 from ' + s, 'Multiply ' + s + ' by 2'],
        wrong: [Math.floor(s / 2), s - 2, s * 2], steps: [{ q: 'What is the biggest number that can go in bag A?', a: s - 1 }],
        working: ['Bag A can hold any number from 1 to ' + (s - 1), 'That is ' + cnt + ' ways']
      };
    }
  });

  /* ================= MEASURES ================= */
  def({
    id: 'measure_convert', topic: 'Measures', tier: 2, title: 'Convert metric units',
    gen: function (r) {
      var form = r.int(0, 3), who = r.name();
      if (form === 0) { var km = r.int(11, 89) / 10; return mk(who + ' cycles ' + km + ' km. How many metres is that?', km * 1000, '', 'Multiply by 1,000 because 1 km = 1,000 m', km + ' × 1000 = ' + km * 1000, [km * 100, km * 10, km / 1000]); }
      if (form === 1) { var l = r.int(12, 95) / 10; return mk('A jug holds ' + l + ' litres. How many millilitres is that?', Math.round(l * 1000), '', 'Multiply by 1,000 because 1 litre = 1,000 ml', l + ' × 1000 = ' + Math.round(l * 1000), [l * 100, l * 10, l / 1000]); }
      if (form === 2) { var kg = r.int(11, 79) / 10; return mk('A parcel weighs ' + Math.round(kg * 1000) + ' g. How many kilograms is that?', kg, '', 'Divide by 1,000 because 1 kg = 1,000 g', Math.round(kg * 1000) + ' ÷ 1000 = ' + kg, [kg * 10, kg * 100, Math.round(kg * 1000)], true); }
      var cm = r.int(125, 480); return mk('A plank is ' + cm + ' cm long. How many metres is that?', cm / 100, '', 'Divide by 100 because 1 m = 100 cm', cm + ' ÷ 100 = ' + cm / 100, [cm / 10, cm * 100, cm], true);
      function mk(text, ans, suf, plan, work, wrongs, dec) {
        return {
          text: text, answer: ans, dec: dec || ans % 1 !== 0, plan: plan,
          wrongPlans: ['Multiply when you should divide', 'Divide when you should multiply', 'Add the two unit sizes'],
          wrong: wrongs.map(function (x) { return Math.round(x * 1e6) / 1e6; }), steps: [{ q: 'How many of the small unit are in one of the big unit?', a: form === 3 ? 100 : 1000 }], working: [work]
        };
      }
    }
  });

  def({
    id: 'measure_imperial', topic: 'Measures', tier: 3, title: 'Miles, kilometres and other old units',
    gen: function (r) {
      var form = r.int(0, 1), k = r.int(2, 9);
      if (form === 0) {
        return {
          text: 'Roughly, 5 miles is the same as 8 kilometres. A road sign says a town is ' + (k * 8) + ' km away. About how many miles is that?', answer: k * 5, suffix: ' miles',
          plan: 'Work out how many groups of 8 km there are, then multiply by 5',
          wrongPlans: ['Multiply ' + (k * 8) + ' by 5', 'Subtract 3 from ' + (k * 8), 'Divide ' + (k * 8) + ' by 5'],
          wrong: [k * 8 * 5, k * 8 - 3, Math.round(k * 8 / 5)], steps: [{ q: 'How many groups of 8 km are in ' + (k * 8) + ' km?', a: k }],
          working: [(k * 8) + ' ÷ 8 = ' + k, k + ' × 5 = ' + k * 5]
        };
      }
      return {
        text: 'About 1 inch is 2.5 cm. A phone is ' + (k * 4) + ' inches tall in a magazine ad. About how many centimetres is that?', answer: k * 4 * 2.5, dec: true, suffix: ' cm',
        plan: 'Multiply ' + (k * 4) + ' by 2.5',
        wrongPlans: ['Divide ' + (k * 4) + ' by 2.5', 'Add 2.5 to ' + (k * 4), 'Multiply ' + (k * 4) + ' by 25'],
        wrong: [k * 4 / 2.5, k * 4 + 2.5, k * 4 * 25], steps: [{ q: 'What is ' + (k * 4) + ' × 2?', a: k * 8 }],
        working: [(k * 4) + ' × 2 = ' + k * 8, (k * 4) + ' × 0.5 = ' + k * 2, k * 8 + ' + ' + k * 2 + ' = ' + k * 10]
      };
    }
  });

  def({
    id: 'measure_volume', topic: 'Measures', tier: 3, title: 'Volume of a cuboid',
    gen: function (r) {
      var l = r.int(3, 12), w = r.int(2, 8), h = r.int(2, 7), form = r.int(0, 1);
      if (form === 0) {
        return {
          text: 'A box is a cuboid ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm tall. What is its volume?', answer: l * w * h, suffix: ' cm³',
          plan: 'Multiply length × width × height',
          wrongPlans: ['Add the three lengths together', 'Work out the area of one face only', 'Work out 2 × (length + width + height)'],
          wrong: [l + w + h, l * w, 2 * (l + w + h)], steps: [{ q: 'What is the area of the bottom (' + l + ' × ' + w + ')?', a: l * w }],
          working: [l + ' × ' + w + ' = ' + l * w, l * w + ' × ' + h + ' = ' + l * w * h]
        };
      }
      var V = l * w * h;
      return {
        text: 'A cuboid has a volume of ' + V + ' cm³. It is ' + l + ' cm long and ' + w + ' cm wide. How tall is it?', answer: h, suffix: ' cm',
        plan: 'Divide the volume by the length × width',
        wrongPlans: ['Subtract ' + l + ' and ' + w + ' from ' + V, 'Multiply ' + V + ' by ' + l, 'Divide ' + V + ' by ' + l + ' only'],
        wrong: [V - l - w, V / l, V / (l + w)], steps: [{ q: 'What is ' + l + ' × ' + w + '?', a: l * w }],
        working: [l + ' × ' + w + ' = ' + l * w, V + ' ÷ ' + l * w + ' = ' + h]
      };
    }
  });

  def({
    id: 'measure_area_triangle', topic: 'Measures', tier: 3, title: 'Area of a triangle or parallelogram',
    gen: function (r) {
      var b = r.int(3, 16), hh = r.int(2, 12), form = r.int(0, 1);
      if (form === 0) { if (b * hh % 2) b++; return {
        text: 'A triangle has a base of ' + b + ' cm and a height of ' + hh + ' cm. What is its area?', answer: b * hh / 2, suffix: ' cm²',
        plan: 'Multiply base × height, then halve it',
        wrongPlans: ['Multiply base × height and stop', 'Add base and height', 'Multiply base × height then double it'],
        wrong: [b * hh, b + hh, b * hh * 2], steps: [{ q: 'What is ' + b + ' × ' + hh + '?', a: b * hh }],
        working: [b + ' × ' + hh + ' = ' + b * hh, b * hh + ' ÷ 2 = ' + b * hh / 2] }; }
      return {
        text: 'A parallelogram has a base of ' + b + ' cm and a height of ' + hh + ' cm. Its slanted side is ' + (hh + 3) + ' cm. What is its area?', answer: b * hh, suffix: ' cm²',
        plan: 'Multiply base × perpendicular height (not the slanted side)',
        wrongPlans: ['Multiply base × the slanted side', 'Halve base × height', 'Add all the sides'],
        wrong: [b * (hh + 3), b * hh / 2 + 0.5 | 0, 2 * (b + hh + 3)], steps: [{ q: 'Which length do you use with the base: ' + hh + ' or ' + (hh + 3) + '? Type that number.', a: hh }],
        working: [b + ' × ' + hh + ' = ' + b * hh]
      };
    }
  });

  /* ================= GEOMETRY ================= */
  def({
    id: 'geo_circle', topic: 'Geometry', tier: 2, title: 'Radius and diameter',
    gen: function (r) {
      var rad = r.int(3, 15), form = r.int(0, 1), who = r.name();
      if (form === 0) {
        return {
          text: 'A circular table has a diameter of ' + rad * 2 + ' cm. What is its radius?', answer: rad, suffix: ' cm', plan: 'The radius is half the diameter',
          wrongPlans: ['The radius is double the diameter', 'The radius is the same as the diameter', 'Subtract 2 from the diameter'],
          wrong: [rad * 4, rad * 2, rad * 2 - 2], steps: [{ q: 'What is ' + rad * 2 + ' ÷ 2?', a: rad }], working: [rad * 2 + ' ÷ 2 = ' + rad]
        };
      }
      var n = r.int(3, 5);
      return {
        text: n + ' identical circles, each with a radius of ' + rad + ' cm, are placed in a straight line so that they touch. How long is the line of circles?', answer: n * rad * 2, suffix: ' cm',
        plan: 'Double the radius to get the diameter, then multiply by ' + n,
        wrongPlans: ['Multiply the radius by ' + n, 'Add ' + n + ' to the radius', 'Multiply the radius by ' + n + ' and double only one circle'],
        wrong: [n * rad, rad + n, n * rad + rad], steps: [{ q: 'What is the diameter of one circle?', a: rad * 2 }],
        working: ['Diameter = 2 × ' + rad + ' = ' + rad * 2, n + ' × ' + rad * 2 + ' = ' + n * rad * 2]
      };
    }
  });

  def({
    id: 'geo_angles_more', topic: 'Geometry', tier: 3, title: 'Angles in shapes and at a point',
    gen: function (r) {
      var form = r.int(0, 2);
      if (form === 0) {
        var a = r.int(60, 120), b = r.int(60, 110), c = r.int(50, 100), d = 360 - a - b - c;
        if (d < 20) return this.gen(r);
        return {
          text: 'Three angles in a quadrilateral are ' + a + '°, ' + b + '° and ' + c + '°. What is the fourth angle?', answer: d, suffix: '°',
          plan: 'Angles in a quadrilateral add to 360°, so subtract the three known angles',
          wrongPlans: ['Angles in a quadrilateral add to 180°', 'Add the three angles', 'Subtract the biggest from 360'],
          wrong: [180 - a - b - c > 0 ? 180 - a - b - c : 20, a + b + c, 360 - a], steps: [{ q: 'What do the three known angles add up to?', a: a + b + c }],
          working: [a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c), '360 − ' + (a + b + c) + ' = ' + d]
        };
      }
      if (form === 1) {
        var x = r.int(40, 150);
        return {
          text: 'Two straight lines cross. One angle is ' + x + '°. What is the angle directly opposite it (the vertically opposite angle)?', answer: x, suffix: '°',
          plan: 'Vertically opposite angles are equal',
          wrongPlans: ['Subtract the angle from 180', 'Subtract the angle from 360', 'Halve the angle'],
          wrong: [180 - x, 360 - x, x / 2], steps: [{ q: 'What is the angle next to it on the straight line?', a: 180 - x }],
          working: ['Opposite angles are equal, so it is ' + x + '°']
        };
      }
      var p = r.int(80, 150), q = r.int(60, 130), s = 360 - p - q;
      if (s < 30) return this.gen(r);
      return {
        text: 'Three angles meet at a point. Two of them are ' + p + '° and ' + q + '°. What is the third angle?', answer: s, suffix: '°',
        plan: 'Angles at a point add to 360°, so subtract the two known angles',
        wrongPlans: ['Angles at a point add to 180°', 'Add the two angles', 'Subtract the bigger from 360'],
        wrong: [p + q, 180 - p - q > 0 ? 180 - p - q : 25, 360 - p], steps: [{ q: 'What do ' + p + '° and ' + q + '° add to?', a: p + q }],
        working: [p + ' + ' + q + ' = ' + (p + q), '360 − ' + (p + q) + ' = ' + s]
      };
    }
  });

  def({
    id: 'geo_solid_properties', topic: 'Geometry', tier: 3, title: 'Faces, edges and vertices',
    gen: function (r) {
      var n = r.int(3, 8), kind = r.pick(['prism', 'pyramid']), prop = r.pick(['faces', 'edges', 'vertices']), base = ['', '', '', 'triangular', 'square', 'pentagonal', 'hexagonal', 'heptagonal', 'octagonal'][n] || '';
      if (n === 4 && kind === 'prism') return this.gen(r);
      var v = { prism: { faces: n + 2, edges: 3 * n, vertices: 2 * n }, pyramid: { faces: n + 1, edges: 2 * n, vertices: n + 1 } }[kind][prop];
      var name = base + ' ' + kind;
      return {
        text: U.A(name) + ' ' + name + ' has a base with ' + n + ' sides. How many ' + prop + ' does it have?', answer: v,
        plan: kind === 'prism' ? 'A prism has two matching ends joined by ' + n + ' rectangles. Count them' : 'A pyramid has one base and ' + n + ' triangles meeting at the top. Count them',
        wrongPlans: ['Just use the number of sides on the base', 'Double the number of sides on the base', 'Add 1 to the number of sides on the base'],
        wrong: uniq([n, 2 * n, n + 1, 3 * n, n + 2], v), steps: [{ q: 'How many sides does the base have?', a: n }],
        working: ['Base has ' + n + ' sides', U.A(name) + ' ' + name + ' has ' + v + ' ' + prop]
      };
    }
  });

  def({
    id: 'geo_coordinates', topic: 'Geometry', tier: 3, title: 'Coordinates, translation and reflection',
    gen: function (r) {
      var form = r.int(0, 2), who = r.name();
      if (form === 0) {
        var x = r.int(-6, 4), y = r.int(-6, 5), a = r.int(2, 6), b = r.int(2, 7), ax = r.pick(['x', 'y']);
        var nx = x + a, ny = y - b;
        if (ny >= 0 && nx >= 0) return this.gen(r);
        return {
          text: 'The point P is at (' + (x < 0 ? '−' + (-x) : x) + ', ' + (y < 0 ? '−' + (-y) : y) + '). It is translated ' + a + ' right and ' + b + ' down. What is the ' + ax + '-coordinate of the new point?', answer: ax === 'x' ? nx : ny, neg: true,
          plan: 'Right moves change x by +' + a + '. Down moves change y by −' + b,
          wrongPlans: ['Left moves change x by +' + a, 'Add both moves to the same coordinate', 'Ignore the starting point'],
          wrong: ax === 'x' ? [x - a, y + a, a] : [y + b, x - b, b], steps: [{ q: 'Does this move change the x or the y? Type 1 for x or 2 for y.', a: ax === 'x' ? 1 : 2 }],
          working: ['New point: (' + nx + ', ' + ny + ')']
        };
      }
      if (form === 1) {
        var px = r.int(2, 9), py = r.int(1, 8);
        return {
          text: 'Point A is at (' + px + ', ' + py + '). It is reflected in the y-axis. What is the x-coordinate of its reflection?', answer: -px, neg: true,
          plan: 'Reflecting in the y-axis flips the x-coordinate to the other side of zero',
          wrongPlans: ['Reflecting in the y-axis changes the y-coordinate', 'Add the two coordinates', 'The coordinates swap places'],
          wrong: [px, py, -py], steps: [{ q: 'Is the point left or right of the y-axis now? Type 1 for right, 2 for left.', a: 1 }],
          working: ['The y-coordinate stays ' + py, 'The x-coordinate becomes −' + px]
        };
      }
      var x1 = r.int(1, 4), y1 = r.int(1, 4), w = r.int(3, 6), hgt = r.int(2, 5);
      return {
        text: 'Three corners of a rectangle are (' + x1 + ', ' + y1 + '), (' + (x1 + w) + ', ' + y1 + ') and (' + (x1 + w) + ', ' + (y1 + hgt) + '). What is the y-coordinate of the fourth corner?', answer: y1 + hgt,
        plan: 'The fourth corner is above the first corner, so it shares its x and takes the y of the third corner',
        wrongPlans: ['It shares its y with the first corner', 'Add the two widths', 'Use the first x-coordinate'],
        wrong: [y1, x1, x1 + w], steps: [{ q: 'What is the x-coordinate of the fourth corner?', a: x1 }],
        working: ['Fourth corner is (' + x1 + ', ' + (y1 + hgt) + ')']
      };
    }
  });

  def({
    id: 'dec_divide', topic: 'Fractions', tier: 3, title: 'Divide with a decimal answer',
    gen: function (r) {
      var k = r.pick([4, 5, 8, 2]), cents = r.int(60, 480), tot = cents * k / 100, who = r.name(), item = r.pick(['picnic', 'taxi ride', 'pizza night', 'trip to the zoo']);
      if (Math.abs(tot * 100 - Math.round(tot * 100)) > 1e-9) return this.gen(r);
      var ans = cents / 100;
      return {
        text: U.A(item) + ' ' + item + ' costs £' + tot.toFixed(2) + ' and ' + who + ' shares the cost equally between ' + k + ' friends. How much does each friend pay?', answer: ans, money: true, prefix: '£',
        plan: 'Divide £' + tot.toFixed(2) + ' by ' + k,
        wrongPlans: ['Multiply £' + tot.toFixed(2) + ' by ' + k, 'Subtract ' + k + ' from £' + tot.toFixed(2), 'Divide ' + k + ' by £' + tot.toFixed(2)],
        wrong: [Math.round(ans * 10) / 100, Math.round(ans * 100 * 10) / 100, tot - k], steps: [{ q: 'What is ' + Math.round(tot * 100) + ' pence divided by ' + k + '?', a: cents }],
        working: [Math.round(tot * 100) + 'p ÷ ' + k + ' = ' + cents + 'p', cents + 'p = £' + ans.toFixed(2)]
      };
    }
  });

  def({
    id: 'geo_classify', topic: 'Geometry', tier: 2, title: 'Describe and compare shapes',
    gen: function (r) {
      var form = r.int(0, 1);
      if (form === 0) {
        var sh = r.pick([['parallelogram', 2], ['rectangle', 2], ['rhombus', 2], ['trapezium', 1], ['kite', 0], ['square', 2]]);
        return {
          text: 'How many pairs of parallel sides does ' + U.a(sh[0]) + ' ' + sh[0] + ' have?', answer: sh[1],
          plan: 'Picture the ' + sh[0] + ' and count the pairs of sides that never meet',
          wrongPlans: ['Count the number of sides', 'Count the number of right angles', 'Count the number of corners and halve it'],
          wrong: uniq([4, 1, 3, 0, 2], sh[1]), steps: [{ q: 'How many sides does ' + U.a(sh[0]) + ' ' + sh[0] + ' have?', a: 4 }],
          working: [U.A(sh[0]) + ' ' + sh[0] + ' has ' + sh[1] + ' pair' + (sh[1] === 1 ? '' : 's') + ' of parallel sides']
        };
      }
      var n = r.int(3, 8), names = ['', '', '', 'equilateral triangle', 'square', 'regular pentagon', 'regular hexagon', 'regular heptagon', 'regular octagon'];
      return {
        text: 'How many lines of symmetry does ' + U.a(names[n]) + ' ' + names[n] + ' have?', answer: n,
        plan: 'A regular shape has as many lines of symmetry as it has sides',
        wrongPlans: ['Half the number of sides', 'Always 2', 'The number of sides plus 1'],
        wrong: uniq([n - 1, n + 1, 2 * n, Math.max(1, Math.floor(n / 2))], n), steps: [{ q: 'How many sides does ' + U.a(names[n]) + ' ' + names[n] + ' have?', a: n }],
        working: [U.A(names[n]) + ' ' + names[n] + ' has ' + n + ' sides', 'It has ' + n + ' lines of symmetry']
      };
    }
  });

  /* ================= STATISTICS ================= */
  def({
    id: 'stats_mean_missing', topic: 'Statistics', tier: 4, title: 'Find the missing value from a mean',
    gen: function (r) {
      var n = r.int(4, 6), mean = r.int(12, 40), total = mean * n, vals = [], i, rem = total, last;
      for (i = 0; i < n - 1; i++) { var v = r.int(Math.max(5, mean - 8), mean + 8); vals.push(v); rem -= v; }
      last = rem;
      if (last < 3) return this.gen(r);
      var who = r.name(), ctx = r.pick(['points in games', 'goals in matches', 'minutes spent reading']);
      var known = vals.reduce(function (a, b) { return a + b; }, 0);
      return {
        text: who + ' has ' + n + ' scores for ' + ctx + '. ' + ['', '', '', 'Two', 'Three', 'Four', 'Five'][n] + ' of them are ' + vals.join(', ') + '. The mean of all ' + n + ' scores is ' + mean + '. What is the missing score?', answer: last,
        plan: 'Multiply the mean by ' + n + ' to get the total, then subtract the scores you know',
        wrongPlans: ['Divide the known scores by ' + n, 'Subtract the mean from the biggest known score', 'Add the known scores and the mean'],
        wrong: [mean, known - mean * (n - 1) + 0 > 0 ? Math.abs(known - mean * (n - 1)) : mean + 3, Math.round(known / (n - 1))], steps: [{ q: 'What is the total of all ' + n + ' scores?', a: total }],
        working: [mean + ' × ' + n + ' = ' + total, 'Known scores add to ' + known, total + ' − ' + known + ' = ' + last]
      };
    }
  });

  def({
    id: 'stats_pie', topic: 'Statistics', tier: 3, title: 'Read a pie chart',
    gen: function (r) {
      var total = r.pick([40, 60, 80, 120, 200]), shares = r.pick([[50, 25, 15, 10], [40, 30, 20, 10], [50, 30, 10, 10], [25, 25, 30, 20]]);
      var labels = r.shuffle(['Football', 'Swimming', 'Tennis', 'Running', 'Cricket']).slice(0, 4), k = r.int(0, 3);
      var count = total * shares[k] / 100;
      if (Math.abs(count - Math.round(count)) > 1e-9) return this.gen(r);
      return {
        text: total + ' children chose their favourite sport. The pie chart shows the results. How many children chose ' + labels[k] + '?', answer: count,
        pie: { title: 'Favourite sport', labels: labels, shares: shares },
        plan: 'Read the share for ' + labels[k] + ' as a percentage, then find that percentage of ' + total,
        wrongPlans: ['Add up all the percentages', 'Divide ' + total + ' by the number of sports', 'Multiply ' + total + ' by the percentage'],
        wrong: [total / 4, shares[k], total - count], steps: [{ q: 'What percentage chose ' + labels[k] + '?', a: shares[k], suffix: '%' }],
        working: [labels[k] + ' is ' + shares[k] + '%', shares[k] + '% of ' + total + ' = ' + count]
      };
    }
  });

  def({
    id: 'stats_line_graph', topic: 'Statistics', tier: 2, title: 'Read a line graph',
    gen: function (r) {
      var start = r.int(8, 16), vals = [start], i, hrs = [6, 8, 10, 12, 14, 16];
      for (i = 1; i < 6; i++) vals.push(Math.max(2, vals[i - 1] + r.int(-3, 5)));
      var a = r.int(0, 3), b = a + r.int(2, 2), form = r.int(0, 1), mx = Math.max.apply(null, vals);
      var line = { title: 'Temperature (°C) through the day', xs: hrs.map(function (h) { return h + ':00'; }), ys: vals, max: Math.ceil((mx + 1) / 4) * 4 };
      if (form === 0) {
        var d = vals[b] - vals[a];
        if (d <= 0) return this.gen(r);
        return {
          text: 'The graph shows the temperature during one day. By how many degrees did the temperature rise between ' + line.xs[a] + ' and ' + line.xs[b] + '?', answer: d, line: line, suffix: '°C',
          plan: 'Read both temperatures from the graph, then subtract',
          wrongPlans: ['Add the two temperatures', 'Read only the first temperature', 'Divide the later one by the earlier one'],
          wrong: [vals[a] + vals[b], vals[b], vals[a]], steps: [{ q: 'What was the temperature at ' + line.xs[a] + '?', a: vals[a] }, { q: 'What was the temperature at ' + line.xs[b] + '?', a: vals[b] }],
          working: [line.xs[a] + ': ' + vals[a], line.xs[b] + ': ' + vals[b], vals[b] + ' − ' + vals[a] + ' = ' + d]
        };
      }
      var hi = vals.indexOf(mx);
      return {
        text: 'The graph shows the temperature during one day. What was the highest temperature?', answer: mx, line: line, suffix: '°C',
        plan: 'Find the highest point on the line and read across to the scale',
        wrongPlans: ['Pick the last reading', 'Add all the readings', 'Pick the first reading'],
        wrong: [vals[5], vals[0], vals.reduce(function (p, c) { return p + c; }, 0)], steps: [{ q: 'At what time was the line highest? Type the hour (for example 14).', a: hrs[hi] }],
        working: ['The highest point is at ' + line.xs[hi], 'It is ' + mx + '°C']
      };
    }
  });

  /* ================= TIME ================= */
  def({
    id: 'time_days_between', topic: 'Time', tier: 2, title: 'Days between dates',
    gen: function (r) {
      var m = r.pick(MONTHS), d1 = r.int(m[1] - 14, m[1] - 2), d2 = r.int(3, 18), who = r.name();
      var ans = (m[1] - d1) + d2;
      var nxt = { January: 'February', March: 'April', April: 'May', May: 'June', June: 'July', July: 'August', September: 'October', October: 'November', November: 'December', December: 'January' }[m[0]];
      return {
        text: who + ' goes on holiday on ' + U.ord(d1) + ' ' + m[0] + ' and comes back on ' + U.ord(d2) + ' ' + nxt + '. How many nights is ' + who + ' away?', answer: ans,
        plan: 'Count the days left in ' + m[0] + ', then add the days in ' + nxt,
        wrongPlans: ['Subtract ' + d1 + ' from ' + d2, 'Add ' + d1 + ' and ' + d2, 'Count 30 days for the first month'],
        wrong: [Math.abs(d2 - d1), d1 + d2, 30 - d1 + d2], steps: [{ q: 'How many nights are left in ' + m[0] + ' after the ' + U.ord(d1) + '? (' + m[0] + ' has ' + m[1] + ' days.)', a: m[1] - d1 }],
        working: [m[1] + ' − ' + d1 + ' = ' + (m[1] - d1), (m[1] - d1) + ' + ' + d2 + ' = ' + ans]
      };
    }
  });

  def({
    id: 'time_24h_timetable', topic: 'Time', tier: 3, title: '24-hour clock and timetables',
    gen: function (r) {
      var dep = r.int(13, 20) * 60 + r.pick([5, 10, 20, 35, 40, 50]), dur = r.int(13, 43) * 5, arr = dep + dur, who = r.name();
      return {
        text: who + ' catches a train that leaves at ' + U.hhmm(dep) + '. The journey takes ' + Math.floor(dur / 60) + ' hour' + (Math.floor(dur / 60) > 1 ? 's' : '') + ' and ' + (dur % 60) + ' minutes. At what time does it arrive? Use the 24-hour clock.', answer: arr % 1440, type: 'time',
        plan: 'Add the hours, then the minutes, to the departure time',
        wrongPlans: ['Subtract the journey time from the departure time', 'Add only the hours', 'Convert to 12-hour time and subtract'],
        wrong: [(dep - dur + 1440) % 1440, dep + Math.floor(dur / 60) * 60, dep + dur + 60], steps: [{ q: 'What time is it after adding the hours only? (24-hour)', a: (dep + Math.floor(dur / 60) * 60) % 1440, type: 'time' }],
        working: [U.hhmm(dep) + ' + ' + Math.floor(dur / 60) + ' h = ' + U.hhmm(dep + Math.floor(dur / 60) * 60), '+ ' + (dur % 60) + ' min = ' + U.hhmm(arr)]
      };
    }
  });

  /* ================= PUZZLES ================= */
  def({
    id: 'logic_digit_cards', topic: 'Logic and puzzles', tier: 3, title: 'Make the number from digit cards',
    gen: function (r) {
      var ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), mode = r.pick(['largest', 'smallest']), who = r.name();
      var sorted = ds.slice().sort(function (a, b) { return a - b; }), ans;
      if (mode === 'largest') ans = parseInt(sorted.slice().reverse().join(''), 10);
      else ans = parseInt(sorted.join(''), 10);
      var odd = r.chance(0.5);
      if (odd) {
        var odds = sorted.filter(function (x) { return x % 2; });
        if (!odds.length) odd = false;
        else {
          var best = null; (function perm(a, cur) { if (!a.length) { var v = parseInt(cur.join(''), 10); if (cur[cur.length - 1] % 2 && (best === null || (mode === 'largest' ? v > best : v < best))) best = v; return; } a.forEach(function (x, i) { perm(a.slice(0, i).concat(a.slice(i + 1)), cur.concat(x)); }); })(ds, []);
          ans = best;
        }
      }
      var wrong = uniq([parseInt(sorted.join(''), 10), parseInt(sorted.slice().reverse().join(''), 10), parseInt(ds.join(''), 10), ans + 9, ans - 9], ans).slice(0, 3);
      return {
        text: who + ' has four digit cards: ' + ds.join(', ') + '. ' + who + ' uses all four cards once to make the ' + mode + ' possible ' + (odd ? 'odd ' : '') + '4-digit number. What is it?', answer: ans,
        plan: odd ? 'Pick the smallest-or-largest odd digit for the end, then order the rest' : 'Put the ' + (mode === 'largest' ? 'biggest' : 'smallest') + ' digit in the thousands place, then the next, and so on',
        wrongPlans: ['Use the cards in the order given', 'Put the cards in the opposite order', 'Add the four digits'],
        wrong: wrong, steps: [{ q: 'Which digit goes in the thousands place?', a: parseInt(String(ans)[0], 10) }],
        working: ['The ' + mode + (odd ? ' odd' : '') + ' number is ' + U.num(ans)]
      };
    }
  });
})();
