/* SATs Reasoning Practice: question templates.
 * Each template is a family of questions. gen(r) uses the seeded random
 * helper r so the same seed always rebuilds the same question, and every
 * name, object, number and context can change from one seed to the next.
 *
 * Returned fields:
 *   text, answer (number), plan (the right method in words), wrongPlans[],
 *   steps [{q, a, ...format}], working [lines], wrong [optional distractors],
 *   prefix/suffix/money/type/show (answer format), table / bars / pict (data) */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR, U = SR.util, B = SR.bank;
  var gbp = U.gbp, num = U.num, hhmm = U.hhmm, ord = U.ord, round2 = U.round2;

  function def(o) { o.paper = o.paper || 'reasoning'; SR.templates.push(o); }
  function pl(n, th) { return n === 1 ? th.s : th.p; }
  function mny(p) { return round2(p / 100); }
  function h12(m) {
    m = ((m % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mi = m % 60, suf = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + ':' + U.pad(mi) + ' ' + suf;
  }

  /* ================= FOUR OPERATIONS ================= */
  def({
    id: 'ops_groups_left', topic: 'Four operations', tier: 1, title: 'Groups, then take away',
    gen: function (r) {
      var who = r.name(), th = r.thing(), co = r.container();
      var a = r.int(4, 9), b = r.int(5, 12), total = a * b, c = r.int(6, total - 5);
      return {
        text: who + ' puts ' + a + ' ' + th.p + ' in each of ' + b + ' ' + co.p + '. Then ' + who + ' gives away ' + c + ' ' + th.p + '. How many ' + th.p + ' does ' + who + ' have left?',
        answer: total - c,
        plan: 'Work out ' + a + ' × ' + b + ', then subtract ' + c,
        wrongPlans: ['Work out ' + a + ' + ' + b + ', then subtract ' + c, 'Work out ' + a + ' × ' + b + ' × ' + c, 'Work out ' + b + ' × ' + c + ', then subtract ' + a],
        wrong: [total, total + c, a + b - c],
        steps: [{ q: 'How many ' + th.p + ' at the start?', a: total }],
        working: [a + ' × ' + b + ' = ' + total, total + ' − ' + c + ' = ' + (total - c)]
      };
    }
  });

  def({
    id: 'ops_minibus', topic: 'Four operations', tier: 3, title: 'Remainders in context',
    gen: function (r) {
      var k = r.pick([8, 12, 15, 16, 18, 20, 24, 25, 30]), q = r.int(3, 9), rem = r.int(1, k - 1), N = k * q + rem;
      var v = r.pick([['children', 'minibus', 'minibuses'], ['people', 'coach', 'coaches'], ['players', 'car', 'cars']]);
      return {
        text: num(N) + ' ' + v[0] + ' are going on a trip. Each ' + v[1] + ' holds ' + k + '. How many ' + v[2] + ' are needed?',
        answer: q + 1,
        plan: 'Work out ' + N + ' ÷ ' + k + ', then round up because of the remainder',
        wrongPlans: ['Work out ' + N + ' ÷ ' + k + ', then round down', 'Work out ' + N + ' × ' + k, 'Work out ' + N + ' − ' + k],
        wrong: [q, rem, q + 2],
        steps: [{ q: 'How many full ' + v[2] + ' can be filled?', a: q }, { q: 'How many ' + v[0] + ' are left over?', a: rem }],
        working: [N + ' ÷ ' + k + ' = ' + q + ' remainder ' + rem, 'The ' + rem + ' left over need another ' + v[1], q + ' + 1 = ' + (q + 1)]
      };
    }
  });

  def({
    id: 'ops_double_less', topic: 'Four operations', tier: 2, title: 'Compare two groups',
    gen: function (r) {
      var a = r.int(18, 45), c = r.int(3, 15), th = r.pick([['children', 'class'], ['books', 'shelf'], ['cars', 'car park']]);
      var A = r.pick(['Year 6A', 'Team Red', 'the Blue group']), Bn = r.pick(['Year 6B', 'Team Green', 'the Yellow group']);
      var other = 2 * a - c;
      var t = th[0] === 'children' ? 'There are ' + a + ' children in ' + A + '. ' + Bn + ' has ' + c + ' fewer than double that number. How many children are in the two groups altogether?'
        : 'There are ' + a + ' ' + th[0] + ' in ' + A + '. ' + Bn + ' has ' + c + ' fewer than double that number. How many ' + th[0] + ' are there in the two groups altogether?';
      return {
        text: t, answer: a + other,
        plan: 'Double ' + a + ', subtract ' + c + ' to find the second group, then add both groups',
        wrongPlans: ['Double ' + a + ', subtract ' + c + ' and stop', 'Add ' + a + ' and ' + c + ', then double', 'Work out ' + a + ' × ' + c],
        wrong: [other, a + 2 * a + c, 2 * a],
        steps: [{ q: 'How many are in ' + Bn + '?', a: other }],
        working: ['2 × ' + a + ' = ' + 2 * a, 2 * a + ' − ' + c + ' = ' + other, a + ' + ' + other + ' = ' + (a + other)]
      };
    }
  });

  def({
    id: 'ops_boxes_cost', topic: 'Four operations', tier: 4, title: 'Round up, then cost',
    gen: function (r) {
      var who = r.name(), k = r.pick([4, 6, 8, 12]), boxes = r.int(3, 7), rem = r.int(1, k - 1), N = k * (boxes - 1) + rem;
      var price = r.pick([150, 225, 240, 275, 320, 350, 480]), th = r.pick([['cupcakes', 'cupcake'], ['doughnuts', 'doughnut'], ['eggs', 'egg']]);
      var cost = boxes * price;
      return {
        text: th[0].charAt(0).toUpperCase() + th[0].slice(1) + ' are sold in boxes of ' + k + ' for ' + gbp(price) + ' a box. ' + who + ' needs ' + N + ' ' + th[0] + '. How much does ' + who + ' spend?',
        answer: mny(cost), money: true, prefix: '£',
        plan: 'Work out ' + N + ' ÷ ' + k + ' and round up to whole boxes, then multiply by ' + gbp(price),
        wrongPlans: ['Work out ' + N + ' ÷ ' + k + ' and round down, then multiply by ' + gbp(price), 'Work out ' + N + ' × ' + gbp(price), 'Work out ' + N + ' ÷ ' + gbp(price)],
        wrong: [mny((boxes - 1) * price), mny(N * price), mny((boxes + 1) * price)],
        steps: [{ q: 'How many boxes does ' + who + ' need to buy?', a: boxes }],
        working: [N + ' ÷ ' + k + ' = ' + (boxes - 1) + ' remainder ' + rem + ', so ' + boxes + ' boxes', boxes + ' × ' + gbp(price) + ' = ' + gbp(cost)]
      };
    }
  });

  /* ================= MONEY ================= */
  def({
    id: 'money_change', topic: 'Money', tier: 2, title: 'Change from a shop',
    gen: function (r) {
      var who = r.name(), items = r.shuffle(B.SHOP), i1 = items[0], i2 = items[1];
      var a = r.int(2, 4), b = r.int(2, 5), p1 = r.pick(i1.c), p2 = r.pick(i2.c);
      var cost = a * p1 + b * p2, note = [1000, 2000, 5000].filter(function (n) { return n > cost; })[0];
      var c1 = a * p1, c2 = b * p2;
      return {
        text: who + ' buys ' + a + ' ' + i1.p + ' at ' + gbp(p1) + ' each and ' + b + ' ' + i2.p + ' at ' + gbp(p2) + ' each. ' + who + ' ' + r.pick(['hands over', 'uses']) + ' a £' + note / 100 + ' note. ' + r.pick(['How much change is given back?', 'How much money should ' + who + ' get back?', 'What change is due?']),
        answer: mny(note - cost), money: true, prefix: '£',
        plan: 'Work out both costs, add them, then take the total away from £' + note / 100,
        wrongPlans: ['Add the two prices, then take the total away from £' + note / 100, 'Work out both costs and subtract one from the other', 'Work out both costs and add £' + note / 100],
        wrong: [mny(cost), mny(note - c1), mny(note - c2)],
        steps: [{ q: 'How much do the ' + i1.p + ' cost?', a: mny(c1), prefix: '£', money: true }, { q: 'How much do the ' + i2.p + ' cost?', a: mny(c2), prefix: '£', money: true }, { q: 'What is the total cost?', a: mny(cost), prefix: '£', money: true }],
        working: [a + ' × ' + gbp(p1) + ' = ' + gbp(c1), b + ' × ' + gbp(p2) + ' = ' + gbp(c2), gbp(c1) + ' + ' + gbp(c2) + ' = ' + gbp(cost), '£' + note / 100 + '.00 − ' + gbp(cost) + ' = ' + gbp(note - cost)]
      };
    }
  });

  def({
    id: 'money_multibuy', topic: 'Money', tier: 3, title: 'Is the multipack cheaper?',
    gen: function (r) {
      var who = r.name(), item = r.pick(B.SHOP), n = r.pick([3, 4, 5, 6]), p = r.pick(item.c);
      var saving = r.step(10, 90, 5) + 5, pack = n * p - saving;
      return {
        text: 'One ' + item.s + ' costs ' + gbp(p) + '. A multipack of ' + n + ' costs ' + gbp(pack) + '. How much does ' + who + ' save by buying the multipack instead of ' + n + ' single ones?',
        answer: mny(saving), money: true, prefix: '£',
        plan: 'Work out ' + n + ' × ' + gbp(p) + ', then subtract the price of the multipack',
        wrongPlans: ['Work out ' + gbp(pack) + ' ÷ ' + n, 'Work out ' + gbp(p) + ' + ' + gbp(pack), 'Work out ' + n + ' × ' + gbp(pack)],
        wrong: [mny(n * p), mny(pack), mny(saving + 100)],
        steps: [{ q: 'What do ' + n + ' single ones cost?', a: mny(n * p), prefix: '£', money: true }],
        working: [n + ' × ' + gbp(p) + ' = ' + gbp(n * p), gbp(n * p) + ' − ' + gbp(pack) + ' = ' + gbp(saving)]
      };
    }
  });

  def({
    id: 'money_share_bill', topic: 'Money', tier: 3, title: 'Sharing a bill',
    gen: function (r) {
      var k = r.int(3, 6), per = r.step(250, 890, 5), total = per * k, d = r.pick([200, 250, 300, 350, 400]), bill = total - d;
      return {
        text: k + ' friends order a meal costing ' + gbp(bill) + ' and pay ' + gbp(d) + ' for delivery. They share the total cost equally. How much does each friend pay?',
        answer: mny(per), money: true, prefix: '£',
        plan: 'Add the delivery to the meal, then divide by ' + k,
        wrongPlans: ['Divide the meal by ' + k + ' and ignore delivery', 'Multiply the total by ' + k, 'Subtract the delivery from the meal, then divide by ' + k],
        wrong: [mny(bill / k), mny(total), mny((bill - d) / k)],
        steps: [{ q: 'What is the total they pay?', a: mny(total), prefix: '£', money: true }],
        working: [gbp(bill) + ' + ' + gbp(d) + ' = ' + gbp(total), gbp(total) + ' ÷ ' + k + ' = ' + gbp(per)]
      };
    }
  });

  /* ================= TIME ================= */
  def({
    id: 'time_duration', topic: 'Time', tier: 2, title: 'How long does it last?',
    gen: function (r) {
      var sh = r.int(7, 15), sm = r.step(5, 55, 5), dur = r.int(61, 200), s = sh * 60 + sm, e = s + dur;
      var thing = r.pick(['film', 'concert', 'football match', 'swimming lesson', 'school play']);
      var toHour = 60 - sm;
      return {
        text: U.A(thing) + ' ' + thing + ' starts at ' + h12(s) + ' and finishes at ' + h12(e) + '. How many minutes does it last?',
        answer: dur, suffix: ' minutes',
        plan: 'Count on to the next hour, then add the whole hours and the remaining minutes',
        wrongPlans: ['Subtract the hours and the minutes separately and do not carry', 'Work out the hours difference and write that number as minutes', 'Add the start time to the finish time'],
        wrong: [dur - 40, dur + 40, Math.floor(dur / 60) * 100 + dur % 60],
        steps: [{ q: 'How many minutes from ' + h12(s) + ' to ' + h12(s + toHour) + '?', a: toHour }],
        working: [h12(s) + ' to ' + h12(s + toHour) + ' is ' + toHour + ' minutes', h12(s + toHour) + ' to ' + h12(e) + ' is ' + (dur - toHour) + ' minutes', toHour + ' + ' + (dur - toHour) + ' = ' + dur + ' minutes']
      };
    }
  });

  def({
    id: 'time_arrival', topic: 'Time', tier: 3, title: 'Arrival time (24-hour clock)',
    gen: function (r) {
      var h = r.int(8, 17), m = r.step(5, 55, 5), jh = r.int(1, 3), jm = r.step(10, 55, 5), dep = h * 60 + m, arr = dep + jh * 60 + jm;
      var v = r.pick(['train', 'coach', 'ferry']);
      return {
        text: U.A(v) + ' ' + v + ' leaves at ' + hhmm(dep) + '. The journey takes ' + jh + ' hour' + (jh > 1 ? 's' : '') + ' and ' + jm + ' minutes. At what time does it arrive? Write the answer in 24-hour time, like 16:25.',
        answer: arr, type: 'time',
        plan: 'Add the hours first, then add the minutes and carry over if the minutes pass 60',
        wrongPlans: ['Add ' + (jh * 100 + jm) + ' to ' + hhmm(dep).replace(':', ''), 'Subtract the journey time from the departure time', 'Add the minutes only'],
        steps: [{ q: 'What time is it after adding the ' + jh + ' hour' + (jh > 1 ? 's' : '') + '?', a: dep + jh * 60, type: 'time' }],
        working: [hhmm(dep) + ' + ' + jh + ' h = ' + hhmm(dep + jh * 60), hhmm(dep + jh * 60) + ' + ' + jm + ' min = ' + hhmm(arr)]
      };
    }
  });

  def({
    id: 'time_weeks', topic: 'Time', tier: 1, title: 'Days in weeks',
    gen: function (r) {
      var who = r.name(), p = r.int(3, 9), w = r.int(2, 6), unit = r.pick([['pages', 'reads', 'of a book'], ['laps', 'swims', 'at the pool'], ['words', 'practises', 'of spelling']]);
      var days = w * 7;
      return {
        text: who + ' ' + unit[1] + ' ' + p + ' ' + unit[0] + ' ' + unit[2] + ' every day. How many ' + unit[0] + ' is that in ' + w + ' weeks?',
        answer: p * days,
        plan: 'Work out ' + w + ' × 7 to find the days, then multiply by ' + p,
        wrongPlans: ['Work out ' + w + ' × ' + p, 'Work out ' + w + ' + 7, then multiply by ' + p, 'Work out ' + p + ' × 7'],
        wrong: [p * w, p * 7, p * days + p],
        steps: [{ q: 'How many days in ' + w + ' weeks?', a: days }],
        working: [w + ' × 7 = ' + days, days + ' × ' + p + ' = ' + p * days]
      };
    }
  });

  /* ================= MEASURES ================= */
  def({
    id: 'measure_glasses', topic: 'Measures', tier: 2, title: 'Litres and millilitres',
    gen: function (r) {
      var L = r.pick([1.2, 1.5, 1.8, 2.4, 3.0, 3.6]), gl = [100, 150, 200, 250, 300].filter(function (g) { return Math.round(L * 1000) % g === 0; });
      var g = r.pick(gl), ml = Math.round(L * 1000), n = ml / g, who = r.name();
      var drink = r.pick(['juice', 'squash', 'milk', 'lemonade']);
      return {
        text: 'A jug holds ' + L.toFixed(1) + ' litres of ' + drink + '. ' + who + ' pours it into glasses that each hold ' + g + ' ml. How many glasses can ' + who + ' fill?',
        answer: n,
        plan: 'Change litres to millilitres, then divide by ' + g,
        wrongPlans: ['Divide ' + L.toFixed(1) + ' by ' + g, 'Multiply ' + L.toFixed(1) + ' by ' + g, 'Subtract ' + g + ' from ' + L.toFixed(1)],
        wrong: [ml / g * 10, L * g, n + 5],
        steps: [{ q: 'How many millilitres is ' + L.toFixed(1) + ' litres?', a: ml }],
        working: [L.toFixed(1) + ' litres = ' + num(ml) + ' ml', num(ml) + ' ÷ ' + g + ' = ' + n]
      };
    }
  });

  def({
    id: 'measure_flour', topic: 'Measures', tier: 3, title: 'Kilograms and grams',
    gen: function (r) {
      var kg = r.pick([1, 1.5, 2, 2.5, 3]), g = r.pick([150, 200, 250, 300, 120]), n = r.int(3, 7), who = r.name();
      var used = g * n, total = kg * 1000;
      if (used >= total - 100) { n = 3; used = g * n; }
      var food = r.pick(['flour', 'sugar', 'rice']), ob = r.pick([['cake', 'cakes'], ['loaf', 'loaves'], ['batch of biscuits', 'batches of biscuits']]);
      return {
        text: who + ' has a bag holding ' + kg + ' kg of ' + food + '. Each ' + ob[0] + ' needs ' + g + ' g. ' + who + ' makes ' + n + ' ' + ob[1] + '. How many grams of ' + food + ' are left?',
        answer: total - used, suffix: ' g',
        plan: 'Change kg to g, work out ' + n + ' × ' + g + ', then subtract',
        wrongPlans: ['Work out ' + n + ' × ' + g + ' and subtract it from ' + kg + ' without changing units', 'Work out ' + kg + ' × ' + n + ', then subtract ' + g, 'Add ' + kg + ' kg and ' + g + ' g'],
        wrong: [used, total - g, total + used],
        steps: [{ q: 'How many grams are used altogether?', a: used, suffix: ' g' }],
        working: [kg + ' kg = ' + num(total) + ' g', n + ' × ' + g + ' = ' + used + ' g', num(total) + ' − ' + used + ' = ' + (total - used) + ' g']
      };
    }
  });

  def({
    id: 'measure_ribbon', topic: 'Measures', tier: 2, title: 'Metres and centimetres',
    gen: function (r) {
      var m = r.int(3, 9), c = r.pick([15, 20, 25, 30, 40, 45]), n = r.int(4, 12), who = r.name();
      if (n * c >= m * 100) n = Math.floor((m * 100) / c) - 2;
      var left = m * 100 - n * c, what = r.pick(['ribbon', 'rope', 'string']);
      return {
        text: who + ' has ' + U.a(m) + ' ' + m + ' m length of ' + what + '. ' + who + ' cuts off ' + n + ' pieces that are ' + c + ' cm long. How many centimetres of ' + what + ' are left?',
        answer: left, suffix: ' cm',
        plan: 'Change ' + m + ' m to cm, work out ' + n + ' × ' + c + ', then subtract',
        wrongPlans: ['Work out ' + n + ' × ' + c + ' and subtract it from ' + m, 'Work out ' + m + ' × ' + n + ', then subtract ' + c, 'Add ' + n + ' and ' + c + ', then subtract from ' + m + ' m'],
        wrong: [n * c, m * 10 - n * c, left + 100],
        steps: [{ q: 'How many centimetres are cut off?', a: n * c, suffix: ' cm' }],
        working: [m + ' m = ' + m * 100 + ' cm', n + ' × ' + c + ' = ' + n * c + ' cm', m * 100 + ' − ' + n * c + ' = ' + left + ' cm']
      };
    }
  });

  /* ================= GEOMETRY ================= */
  def({
    id: 'geo_perimeter_missing', topic: 'Geometry', tier: 3, title: 'Missing side from perimeter',
    gen: function (r) {
      var L = r.int(8, 25), W = r.int(3, L - 1), P = 2 * (L + W), what = r.pick(['rectangle', 'rectangular garden', 'rectangular playground']);
      var unit = what === 'rectangle' ? 'cm' : 'm';
      return {
        text: U.A(what) + ' ' + what + ' has a perimeter of ' + P + ' ' + unit + '. Its length is ' + L + ' ' + unit + '. What is its width?',
        answer: W, suffix: ' ' + unit,
        plan: 'Halve the perimeter, then subtract the length',
        wrongPlans: ['Subtract the length from the perimeter', 'Divide the perimeter by ' + L, 'Subtract ' + L + ' twice from the perimeter and stop'],
        wrong: [P - L, P - 2 * L, P / 2],
        steps: [{ q: 'What is length + width together?', a: P / 2, suffix: ' ' + unit }],
        working: [P + ' ÷ 2 = ' + P / 2, P / 2 + ' − ' + L + ' = ' + W]
      };
    }
  });

  def({
    id: 'geo_area_compound', topic: 'Geometry', tier: 4, title: 'Area of a compound shape',
    gen: function (r) {
      var a = r.int(6, 14), b = r.int(5, 12), c = r.int(2, 4), d = r.int(2, 4), cut = r.chance(0.5);
      if (cut) {
        return {
          text: 'A wall is ' + a + ' m wide and ' + b + ' m high. It has a window that is ' + c + ' m wide and ' + d + ' m high. What is the area of the wall that needs painting, not including the window?',
          answer: a * b - c * d, suffix: ' m²',
          plan: 'Find the area of the wall, find the area of the window, then subtract',
          wrongPlans: ['Add the two areas together', 'Find the perimeter of the wall and subtract the window\'s perimeter', 'Multiply all four numbers together'],
          wrong: [a * b + c * d, a * b, 2 * (a + b) - 2 * (c + d)],
          steps: [{ q: 'What is the area of the whole wall?', a: a * b, suffix: ' m²' }, { q: 'What is the area of the window?', a: c * d, suffix: ' m²' }],
          working: [a + ' × ' + b + ' = ' + a * b, c + ' × ' + d + ' = ' + c * d, a * b + ' − ' + c * d + ' = ' + (a * b - c * d)]
        };
      }
      return {
        text: 'A garden is made from two rectangles joined together. One rectangle is ' + a + ' m by ' + b + ' m. The other is ' + (c + 2) + ' m by ' + (d + 3) + ' m. What is the total area of the garden?',
        answer: a * b + (c + 2) * (d + 3), suffix: ' m²',
        plan: 'Find the area of each rectangle, then add them',
        wrongPlans: ['Find the perimeter of each rectangle, then add them', 'Add all four side lengths together', 'Multiply the area of one rectangle by the other'],
        wrong: [a * b, 2 * (a + b) + 2 * (c + d + 5), a * b * (c + 2) * (d + 3)],
        steps: [{ q: 'What is the area of the first rectangle?', a: a * b, suffix: ' m²' }, { q: 'What is the area of the second rectangle?', a: (c + 2) * (d + 3), suffix: ' m²' }],
        working: [a + ' × ' + b + ' = ' + a * b, (c + 2) + ' × ' + (d + 3) + ' = ' + (c + 2) * (d + 3), a * b + ' + ' + (c + 2) * (d + 3) + ' = ' + (a * b + (c + 2) * (d + 3))]
      };
    }
  });

  def({
    id: 'geo_angles', topic: 'Geometry', tier: 3, title: 'Missing angles',
    gen: function (r) {
      var kind = r.pick(['line', 'tri', 'point', 'iso']);
      var x, text, plan, wrongPlans, working;
      if (kind === 'line') {
        var a = r.step(25, 85, 5), b = r.step(30, 70, 5); x = 180 - a - b;
        text = 'Three angles sit together on a straight line. Two of them are ' + a + '° and ' + b + '°. What size is the third angle?';
        plan = 'Angles on a straight line add up to 180°, so subtract both from 180'; working = ['180 − ' + a + ' − ' + b + ' = ' + x];
        wrongPlans = ['Angles on a straight line add up to 360°, so subtract both from 360', 'Add ' + a + ' and ' + b, 'Subtract ' + b + ' from ' + a];
      } else if (kind === 'tri') {
        var a2 = r.step(30, 80, 5), b2 = r.step(35, 85, 5); x = 180 - a2 - b2;
        text = 'Two angles in a triangle are ' + a2 + '° and ' + b2 + '°. What size is the third angle?';
        plan = 'Angles in a triangle add up to 180°, so subtract both from 180'; working = ['180 − ' + a2 + ' − ' + b2 + ' = ' + x];
        wrongPlans = ['Angles in a triangle add up to 360°, so subtract both from 360', 'Add ' + a2 + ' and ' + b2, 'Angles in a triangle add up to 100°'];
      } else if (kind === 'point') {
        var p = r.step(60, 120, 10), q = r.step(70, 110, 10), s = r.step(50, 90, 10); x = 360 - p - q - s;
        text = 'Four angles meet at a point. Three of them are ' + p + '°, ' + q + '° and ' + s + '°. What size is the fourth angle?';
        plan = 'Angles around a point add up to 360°, so subtract all three from 360'; working = ['360 − ' + p + ' − ' + q + ' − ' + s + ' = ' + x];
        wrongPlans = ['Angles around a point add up to 180°, so subtract all three from 180', 'Add the three angles', 'Subtract the smallest from the largest'];
      } else {
        var e = r.step(35, 75, 5); x = 180 - 2 * e;
        text = 'An isosceles triangle has two equal angles of ' + e + '° each. What size is the third angle?';
        plan = 'Double ' + e + ', then subtract from 180'; working = ['2 × ' + e + ' = ' + 2 * e, '180 − ' + 2 * e + ' = ' + x];
        wrongPlans = ['Subtract ' + e + ' from 180 and stop', 'Subtract ' + e + ' from 360', 'Add ' + e + ' and ' + e];
      }
      return { text: text, answer: x, suffix: '°', plan: plan, wrongPlans: wrongPlans, wrong: [x + 10, x - 10, 360 - x], steps: [], working: working };
    }
  });

  /* ================= FRACTIONS ================= */
  def({
    id: 'frac_of_amount', topic: 'Fractions', tier: 2, title: 'A fraction of an amount',
    gen: function (r) {
      var who = r.name(), th = r.thing(), d = r.pick([3, 4, 5, 6, 8, 10]), n = r.int(2, d - 1), k = r.int(3, 12), N = d * k, gone = n * k;
      return {
        text: who + ' has ' + N + ' ' + th.p + '. ' + who + ' gives away ' + n + '/' + d + ' of them. How many ' + th.p + ' does ' + who + ' have left?',
        answer: N - gone,
        plan: 'Divide ' + N + ' by ' + d + ', multiply by ' + n + ' to find how many are given away, then subtract from ' + N,
        wrongPlans: ['Divide ' + N + ' by ' + d + ' and stop', 'Multiply ' + N + ' by ' + n + ', then divide by ' + d + ' and stop', 'Subtract ' + n + ' from ' + N],
        wrong: [gone, k, N - k],
        steps: [{ q: 'What is 1/' + d + ' of ' + N + '?', a: k }, { q: 'How many are given away?', a: gone }],
        working: [N + ' ÷ ' + d + ' = ' + k, k + ' × ' + n + ' = ' + gone, N + ' − ' + gone + ' = ' + (N - gone)]
      };
    }
  });

  def({
    id: 'frac_two_step', topic: 'Fractions', tier: 4, title: 'A fraction of what is left',
    gen: function (r) {
      var who = r.name(), b1 = r.pick([2, 3, 4, 5]), b2 = r.pick([2, 3, 4, 5]), M = b1 * b2 * r.pick([2, 3, 4, 5, 10]);
      var sp1 = M / b1, rest = M - sp1, sp2 = rest / b2, left = rest - sp2;
      var item = r.pick(['a book', 'a game', 'a kite']), item2 = r.pick(['lunch', 'a snack', 'a drink']);
      return {
        text: who + ' has £' + M + '. ' + who + ' spends 1/' + b1 + ' of it on ' + item + '. Then ' + who + ' spends 1/' + b2 + ' of the money that is left on ' + item2 + '. How much money does ' + who + ' have left now?',
        answer: left, money: true, prefix: '£',
        plan: 'Find 1/' + b1 + ' and take it away, then find 1/' + b2 + ' of what remains and take that away too',
        wrongPlans: ['Find 1/' + b1 + ' and 1/' + b2 + ' of £' + M + ', then subtract both', 'Add 1/' + b1 + ' and 1/' + b2 + ' of £' + M, 'Find 1/' + b1 + ' of £' + M + ' and stop'],
        wrong: [rest, M - M / b1 - M / b2, sp2],
        steps: [{ q: 'How much is left after buying ' + item + '?', a: rest, prefix: '£', money: true }, { q: 'How much does ' + who + ' spend on ' + item2 + '?', a: sp2, prefix: '£', money: true }],
        working: ['1/' + b1 + ' of ' + M + ' = ' + sp1, M + ' − ' + sp1 + ' = ' + rest, '1/' + b2 + ' of ' + rest + ' = ' + sp2, rest + ' − ' + sp2 + ' = ' + left]
      };
    }
  });

  def({
    id: 'frac_left_over', topic: 'Fractions', tier: 3, title: 'What fraction is left?',
    gen: function (r) {
      var d = r.pick([8, 10, 12]), a = r.int(2, Math.floor(d / 2) - 1), c = r.int(1, d - a - 2), left = d - a - c, nm = r.names(2);
      var food = r.pick(['pizza', 'cake', 'pie', 'tray of brownies']), sh = U.frac(left, d);
      var wrongs = [U.frac(a + c, d), U.frac(d - a, d), U.frac(left, d * 2)].filter(function (w) { return w !== sh; });
      return {
        text: nm[0] + ' eats ' + a + '/' + d + ' of a ' + food + '. ' + nm[1] + ' eats ' + c + '/' + d + ' of the same ' + food + '. What fraction of the ' + food + ' is left? Write your answer as a fraction, like 3/8.',
        answer: left / d, type: 'frac', show: sh,
        plan: 'Add the fractions that were eaten, then subtract the total from 1 whole',
        wrongPlans: ['Add the two fractions and stop', 'Subtract ' + c + ' from ' + a, 'Multiply the two fractions together'],
        wrong: wrongs.concat(['1/' + d, U.frac(left + 1, d)]),
        steps: [{ q: 'How many ' + d + 'ths were eaten altogether?', a: a + c }],
        working: [a + '/' + d + ' + ' + c + '/' + d + ' = ' + (a + c) + '/' + d, d + '/' + d + ' − ' + (a + c) + '/' + d + ' = ' + left + '/' + d, 'Simplified: ' + sh]
      };
    }
  });

  /* ================= PERCENTAGES ================= */
  def({
    id: 'pct_discount', topic: 'Percentages', tier: 3, title: 'Sale price',
    gen: function (r) {
      var P = r.step(20, 200, 20), p = r.pick([10, 20, 25, 50]), off = P * p / 100, item = r.pick(['a bike helmet', 'a pair of trainers', 'a football', 'a school bag', 'a coat']);
      return {
        text: item.charAt(0).toUpperCase() + item.slice(1) + ' costs £' + P + '. In a sale there is ' + p + '% off. What is the sale price?',
        answer: P - off, money: true, prefix: '£',
        plan: 'Find ' + p + '% of £' + P + ', then subtract it from £' + P,
        wrongPlans: ['Find ' + p + '% of £' + P + ' and stop', 'Subtract ' + p + ' from ' + P, 'Add ' + p + '% of £' + P + ' to £' + P],
        wrong: [off, P - p, P + off],
        steps: [{ q: 'How much is taken off?', a: off, prefix: '£', money: true }],
        working: [p + '% of ' + P + ' = ' + off, P + ' − ' + off + ' = ' + (P - off)]
      };
    }
  });

  def({
    id: 'pct_of_group', topic: 'Percentages', tier: 3, title: 'Percentages of a group',
    gen: function (r) {
      var kind = r.pick(['score', 'walk']);
      if (kind === 'score') {
        var b = r.pick([4, 5, 10, 20, 25, 50]), a = r.int(1, b - 1), who = r.name();
        return {
          text: who + ' answers ' + a + ' out of ' + b + ' questions correctly in a quiz. What percentage of the questions did ' + who + ' get right?',
          answer: a * 100 / b, suffix: '%',
          plan: 'Work out what fraction ' + a + '/' + b + ' is out of 100',
          wrongPlans: ['Work out ' + a + ' × ' + b, 'Work out ' + b + ' − ' + a, 'Work out ' + a + ' + ' + b],
          wrong: [(b - a) * 100 / b, a, a * b],
          steps: [{ q: 'How many percent is each question worth? (100 ÷ ' + b + ')', a: 100 / b }],
          working: ['100 ÷ ' + b + ' = ' + 100 / b, a + ' × ' + 100 / b + ' = ' + a * 100 / b + '%']
        };
      }
      var n = r.step(20, 100, 20), p = r.pick([10, 20, 25, 50]), walk = n * p / 100, w = r.pick(['walk to school', 'have a packed lunch', 'wear glasses']);
      return {
        text: 'In a class of ' + n + ' children, ' + p + '% ' + w + '. How many children do not ' + w.replace('have', 'have').replace('wear', 'wear') + '?',
        answer: n - walk,
        plan: 'Find ' + p + '% of ' + n + ', then subtract it from ' + n,
        wrongPlans: ['Find ' + p + '% of ' + n + ' and stop', 'Subtract ' + p + ' from ' + n, 'Multiply ' + n + ' by ' + p],
        wrong: [walk, n - p, n * p],
        steps: [{ q: 'How many children is ' + p + '% of ' + n + '?', a: walk }],
        working: [p + '% of ' + n + ' = ' + walk, n + ' − ' + walk + ' = ' + (n - walk)]
      };
    }
  });

  /* ================= RATIO AND PROPORTION ================= */
  def({
    id: 'ratio_recipe', topic: 'Ratio and proportion', tier: 2, title: 'Scaling a recipe',
    gen: function (r) {
      var f = r.food(), n = r.pick([4, 6, 8, 12]), per = r.pick([25, 30, 40, 50, 60]), m = r.pick([2, 3, 5, 9, 10, 14, 15, 18, 20].filter(function (x) { return x !== n; })), who = r.name();
      return {
        text: 'A recipe for ' + n + ' ' + f.p + ' uses ' + per * n + ' g of flour. ' + who + ' wants to make ' + m + ' ' + f.p + '. How much flour does ' + who + ' need?',
        answer: per * m, suffix: ' g',
        plan: 'Find the flour for one ' + f.s + ', then multiply by ' + m,
        wrongPlans: ['Multiply ' + per * n + ' by ' + m, 'Add ' + (m - n) + ' to ' + per * n, 'Divide ' + per * n + ' by ' + m],
        wrong: [per * n, per * n + (m - n), per],
        steps: [{ q: 'How much flour is needed for one ' + f.s + '?', a: per, suffix: ' g' }],
        working: [per * n + ' ÷ ' + n + ' = ' + per + ' g', per + ' × ' + m + ' = ' + per * m + ' g']
      };
    }
  });

  def({
    id: 'ratio_share', topic: 'Ratio and proportion', tier: 4, title: 'Sharing in a ratio',
    gen: function (r) {
      var nm = r.names(2), th = r.thing(), pairs = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 5], [2, 5], [3, 4]], pr = r.pick(pairs), x = pr[0], y = pr[1], k = r.int(3, 12), N = (x + y) * k;
      var second = r.chance(0.5), who = second ? nm[1] : nm[0], ans = (second ? y : x) * k;
      return {
        text: nm[0] + ' and ' + nm[1] + ' share ' + N + ' ' + th.p + ' in the ratio ' + x + ':' + y + '. How many ' + th.p + ' does ' + who + ' get?',
        answer: ans,
        plan: 'Add the parts, divide ' + N + ' by the total parts, then multiply by ' + (second ? y : x),
        wrongPlans: ['Divide ' + N + ' by ' + (second ? y : x), 'Multiply ' + N + ' by ' + (second ? y : x), 'Divide ' + N + ' by ' + (x + y) + ' and stop'],
        wrong: [k, N / (second ? y : x), (second ? x : y) * k],
        steps: [{ q: 'How many parts are there altogether?', a: x + y }, { q: 'How many ' + th.p + ' is one part worth?', a: k }],
        working: [x + ' + ' + y + ' = ' + (x + y) + ' parts', N + ' ÷ ' + (x + y) + ' = ' + k, k + ' × ' + (second ? y : x) + ' = ' + ans]
      };
    }
  });

  def({
    id: 'ratio_for_every', topic: 'Ratio and proportion', tier: 3, title: 'For every...',
    gen: function (r) {
      var col = r.pick(B.COLOURS), x = r.int(2, 5), y = r.int(2, 5), k = r.int(3, 9);
      if (x === y) y = x + 1;
      var known = y * k;
      return {
        text: 'In a bag, for every ' + x + ' ' + col[0] + ' counters there are ' + y + ' ' + col[1] + ' counters. There are ' + known + ' ' + col[1] + ' counters. How many counters are in the bag altogether?',
        answer: (x + y) * k,
        plan: 'Divide ' + known + ' by ' + y + ' to find the number of groups, then multiply by ' + (x + y),
        wrongPlans: ['Divide ' + known + ' by ' + y + ' and stop', 'Add ' + known + ' and ' + x, 'Multiply ' + known + ' by ' + x],
        wrong: [x * k, known + x, known * x],
        steps: [{ q: 'How many groups of ' + y + ' ' + col[1] + ' counters are there?', a: k }, { q: 'How many ' + col[0] + ' counters are there?', a: x * k }],
        working: [known + ' ÷ ' + y + ' = ' + k + ' groups', k + ' × ' + x + ' = ' + x * k + ' ' + col[0], x * k + ' + ' + known + ' = ' + (x + y) * k]
      };
    }
  });

  /* ================= ALGEBRA ================= */
  def({
    id: 'alg_think_number', topic: 'Algebra', tier: 3, title: 'I am thinking of a number',
    gen: function (r) {
      var who = r.name(), n = r.int(3, 15), a = r.int(2, 9), b = r.int(2, 20), minus = r.chance(0.5), c = minus ? a * n - b : a * n + b;
      if (c <= 0) { minus = false; c = a * n + b; }
      var mid = minus ? c + b : c - b;
      return {
        text: who + ' thinks of a number. ' + who + ' multiplies it by ' + a + ' and then ' + (minus ? 'subtracts ' : 'adds ') + b + '. The answer is ' + c + '. What number did ' + who + ' think of?',
        answer: n,
        plan: 'Work backwards: ' + (minus ? 'add ' : 'subtract ') + b + ', then divide by ' + a,
        wrongPlans: ['Work forwards: multiply ' + c + ' by ' + a + ', then ' + (minus ? 'subtract ' : 'add ') + b, 'Divide ' + c + ' by ' + a + ' and stop', (minus ? 'Subtract ' : 'Add ') + b + ' to ' + c + ' and stop'],
        wrong: [mid, c / a, c - b - a],
        steps: [{ q: 'What was the number before ' + (minus ? 'subtracting ' : 'adding ') + b + '?', a: mid }],
        working: [(minus ? c + ' + ' + b : c + ' − ' + b) + ' = ' + mid, mid + ' ÷ ' + a + ' = ' + n]
      };
    }
  });

  def({
    id: 'alg_taxi', topic: 'Algebra', tier: 4, title: 'Fixed charge plus a rate',
    gen: function (r) {
      var f = r.pick([300, 400, 500, 250]), rate = r.pick([100, 150, 200, 250]), m = r.int(3, 12), cost = f + rate * m, rev = r.chance(0.5), who = r.name();
      var svc = r.pick([['taxi', 'mile', 'miles', 'journey'], ['hire company', 'day', 'days', 'hire'], ['plumber', 'hour', 'hours', 'job']]);
      if (!rev) {
        return {
          text: U.A(svc[0]) + ' ' + svc[0] + ' charges ' + gbp(f) + ' plus ' + gbp(rate) + ' for every ' + svc[1] + '. How much does ' + U.a(m) + ' ' + m + ' ' + svc[1] + ' ' + svc[3] + ' cost?',
          answer: mny(cost), money: true, prefix: '£',
          plan: 'Multiply ' + gbp(rate) + ' by ' + m + ', then add the fixed charge',
          wrongPlans: ['Multiply ' + gbp(f) + ' by ' + m + ', then add ' + gbp(rate), 'Add ' + gbp(f) + ' and ' + gbp(rate) + ', then multiply by ' + m, 'Multiply ' + gbp(rate) + ' by ' + m + ' and stop'],
          wrong: [mny(rate * m), mny((f + rate) * m), mny(f * m + rate)],
          steps: [{ q: 'What is the charge for the ' + svc[2] + ' only?', a: mny(rate * m), prefix: '£', money: true }],
          working: [m + ' × ' + gbp(rate) + ' = ' + gbp(rate * m), gbp(rate * m) + ' + ' + gbp(f) + ' = ' + gbp(cost)]
        };
      }
      return {
        text: U.A(svc[0]) + ' ' + svc[0] + ' charges ' + gbp(f) + ' plus ' + gbp(rate) + ' for every ' + svc[1] + '. ' + who + ' pays ' + gbp(cost) + '. How many ' + svc[2] + ' was the ' + svc[3] + '?',
        answer: m,
        plan: 'Subtract the fixed charge from ' + gbp(cost) + ', then divide by ' + gbp(rate),
        wrongPlans: ['Divide ' + gbp(cost) + ' by ' + gbp(rate) + ' and stop', 'Subtract ' + gbp(rate) + ' from ' + gbp(cost), 'Add ' + gbp(f) + ' to ' + gbp(cost) + ', then divide by ' + gbp(rate)],
        wrong: [Math.round(cost / rate * 100) / 100, m + 1, m - 1],
        steps: [{ q: 'How much of the bill is for the ' + svc[2] + '?', a: mny(rate * m), prefix: '£', money: true }],
        working: [gbp(cost) + ' − ' + gbp(f) + ' = ' + gbp(rate * m), gbp(rate * m) + ' ÷ ' + gbp(rate) + ' = ' + m]
      };
    }
  });

  def({
    id: 'alg_sequence', topic: 'Algebra', tier: 3, title: 'Sequences and rules',
    gen: function (r) {
      var kind = r.pick(['term', 'nth', 'find']), a = r.int(2, 9), b = r.int(1, 12), n = r.int(8, 20);
      if (kind === 'term') {
        var s = r.int(2, 20), d = r.int(3, 9);
        return {
          text: 'The first term of a sequence is ' + s + '. The rule is add ' + d + ' each time. What is the ' + ord(n) + ' term?',
          answer: s + (n - 1) * d,
          plan: 'Multiply ' + d + ' by ' + (n - 1) + ' (the number of jumps), then add the first term',
          wrongPlans: ['Multiply ' + d + ' by ' + n + ', then add the first term', 'Add ' + d + ' to ' + s, 'Multiply ' + s + ' by ' + n],
          wrong: [s + n * d, s + d, s * n],
          steps: [{ q: 'How many jumps of ' + d + ' are there from the 1st to the ' + ord(n) + ' term?', a: n - 1 }],
          working: [(n - 1) + ' jumps of ' + d + ' = ' + (n - 1) * d, s + ' + ' + (n - 1) * d + ' = ' + (s + (n - 1) * d)]
        };
      }
      if (kind === 'nth') {
        return {
          text: 'The rule for a sequence is ' + a + 'n + ' + b + ', where n is the position of the term. What is the ' + ord(n) + ' term?',
          answer: a * n + b,
          plan: 'Multiply ' + a + ' by ' + n + ', then add ' + b,
          wrongPlans: ['Add ' + a + ' and ' + b + ', then multiply by ' + n, 'Write ' + a + n + ' and add ' + b, 'Multiply ' + a + ' by ' + b + ', then add ' + n],
          wrong: [(a + b) * n, a * n, a * b + n],
          steps: [{ q: 'What is ' + a + ' × ' + n + '?', a: a * n }],
          working: [a + ' × ' + n + ' = ' + a * n, a * n + ' + ' + b + ' = ' + (a * n + b)]
        };
      }
      var T = a * n + b;
      return {
        text: 'The rule for a sequence is ' + a + 'n + ' + b + '. Which position (n) has the term ' + T + '?',
        answer: n,
        plan: 'Subtract ' + b + ' from ' + T + ', then divide by ' + a,
        wrongPlans: ['Divide ' + T + ' by ' + a + ' and stop', 'Subtract ' + a + ' from ' + T, 'Add ' + b + ' to ' + T + ', then divide by ' + a],
        wrong: [T / a, T - b, T - a],
        steps: [{ q: 'What is ' + T + ' − ' + b + '?', a: T - b }],
        working: [T + ' − ' + b + ' = ' + (T - b), (T - b) + ' ÷ ' + a + ' = ' + n]
      };
    }
  });

  /* ================= STATISTICS ================= */
  def({
    id: 'stats_mean', topic: 'Statistics', tier: 4, title: 'Mean average',
    gen: function (r) {
      var cnt = r.int(4, 6), m = r.int(30, 60), who = r.name(), vals = [], i, sum = 0;
      for (i = 0; i < cnt - 1; i++) { var v = m + r.int(-8, 8); vals.push(v); sum += v; }
      var last = m * cnt - sum; vals.push(last);
      var ctx = r.pick([['tests', 'marks'], ['games', 'points'], ['races', 'seconds']]), missing = r.chance(0.5);
      if (!missing) {
        return {
          text: who + ' scores ' + vals.join(', ') + ' in ' + cnt + ' ' + ctx[0] + '. What is the mean number of ' + ctx[1] + '?',
          answer: m,
          plan: 'Add all ' + cnt + ' scores, then divide by ' + cnt,
          wrongPlans: ['Add all the scores and stop', 'Divide the biggest score by ' + cnt, 'Find the middle score only'],
          wrong: [m * cnt, Math.max.apply(null, vals), m + 1],
          steps: [{ q: 'What is the total of all the scores?', a: m * cnt }],
          working: [vals.join(' + ') + ' = ' + m * cnt, m * cnt + ' ÷ ' + cnt + ' = ' + m]
        };
      }
      var known = vals.slice(0, cnt - 1);
      return {
        text: 'The mean of ' + cnt + ' ' + ctx[0] + ' is ' + m + ' ' + ctx[1] + '. ' + who + ' knows ' + (cnt - 1) + ' of the scores: ' + known.join(', ') + '. What was the last score?',
        answer: last,
        plan: 'Multiply the mean by ' + cnt + ' to get the total, then subtract the known scores',
        wrongPlans: ['Divide ' + m + ' by ' + cnt, 'Add the known scores and divide by ' + (cnt - 1), 'Subtract the known scores from ' + m],
        wrong: [m, Math.round(sum / (cnt - 1)), m * cnt],
        steps: [{ q: 'What should the total of all ' + cnt + ' scores be?', a: m * cnt }, { q: 'What is the total of the known scores?', a: sum }],
        working: [m + ' × ' + cnt + ' = ' + m * cnt, known.join(' + ') + ' = ' + sum, m * cnt + ' − ' + sum + ' = ' + last]
      };
    }
  });

  def({
    id: 'stats_table', topic: 'Statistics', tier: 1, title: 'Reading a table',
    gen: function (r) {
      var th = r.thing(), vals = DAYS5(r), what = r.pick(['sold', 'collected', 'made']), kind = r.int(0, 2);
      var rows = B.DAYS.map(function (d, i) { return [d, String(vals[i])]; });
      var base = { table: { head: ['Day', 'Number of ' + th.p + ' ' + what], rows: rows } };
      var q;
      if (kind === 0) {
        q = { text: 'The table shows how many ' + th.p + ' were ' + what + ' each day. How many were ' + what + ' on Monday, Tuesday and Wednesday altogether?', answer: vals[0] + vals[1] + vals[2],
          plan: 'Add the numbers for Monday, Tuesday and Wednesday', wrongPlans: ['Add all five days', 'Subtract Monday from Wednesday', 'Add Monday and Wednesday only'],
          wrong: [vals[0] + vals[1] + vals[2] + vals[3], vals[0] + vals[2], vals[2] - vals[0]], steps: [],
          working: [vals[0] + ' + ' + vals[1] + ' + ' + vals[2] + ' = ' + (vals[0] + vals[1] + vals[2])] };
      } else if (kind === 1) {
        var hi = Math.max.apply(null, vals), lo = Math.min.apply(null, vals);
        q = { text: 'The table shows how many ' + th.p + ' were ' + what + ' each day. What is the difference between the busiest day and the quietest day?', answer: hi - lo,
          plan: 'Find the biggest and smallest numbers, then subtract', wrongPlans: ['Add the biggest and smallest numbers', 'Find the difference between Monday and Friday', 'Add all five days'],
          wrong: [hi + lo, Math.abs(vals[0] - vals[4]), hi], steps: [], working: ['Biggest is ' + hi + ', smallest is ' + lo, hi + ' − ' + lo + ' = ' + (hi - lo)] };
      } else {
        var tot = vals.reduce(function (a, b) { return a + b; }, 0), pr = r.pick([2, 3, 5]);
        q = { text: 'The table shows how many ' + th.p + ' were ' + what + ' each day. Each one is worth £' + pr + '. How much money is that for the whole week (Monday to Friday)?', answer: tot * pr, money: false, prefix: '£',
          plan: 'Add all five days, then multiply by ' + pr, wrongPlans: ['Add all five days and stop', 'Multiply Monday by ' + pr, 'Add ' + pr + ' to each day'],
          wrong: [tot, vals[0] * pr, tot * pr + pr], steps: [{ q: 'How many were ' + what + ' altogether?', a: tot }], working: [vals.join(' + ') + ' = ' + tot, tot + ' × ' + pr + ' = ' + tot * pr] };
      }
      q.table = base.table; return q;
    }
  });
  function DAYS5(r) { var o = [], i; for (i = 0; i < 5; i++) o.push(r.int(12, 60)); return o; }

  def({
    id: 'stats_bars', topic: 'Statistics', tier: 1, title: 'Reading a bar chart',
    gen: function (r) {
      var sets = [['Football', 'Swimming', 'Tennis', 'Dance'], ['Pizza', 'Pasta', 'Curry', 'Burgers'], ['Dogs', 'Cats', 'Fish', 'Rabbits'], ['Red', 'Blue', 'Green', 'Yellow']];
      var labs = r.pick(sets), vals = labs.map(function () { return r.step(5, 40, 5); }), title = ['Favourite sport', 'Favourite meal', 'Favourite pet', 'Favourite colour'][sets.indexOf(labs)];
      var i = r.int(0, 3), j = (i + r.int(1, 3)) % 4, k = (j + 1) % 4 === i ? (j + 2) % 4 : (j + 1) % 4, q;
      if (vals[i] === vals[j]) vals[i] = vals[i] === 40 ? 35 : vals[i] + 5;
      if (vals[i] < vals[j]) { var sw = i; i = j; j = sw; } /* "how many more chose X than Y" needs X to be the bigger bar */
      if (r.chance(0.5)) {
        q = { text: 'The bar chart shows how many children chose each answer. How many more children chose ' + labs[i] + ' than ' + labs[j] + '?', answer: Math.abs(vals[i] - vals[j]),
          plan: 'Read both bars, then find the difference', wrongPlans: ['Read both bars, then add them', 'Add all four bars', 'Read the ' + labs[i] + ' bar only'],
          wrong: [vals[i] + vals[j], vals.reduce(function (a, b) { return a + b; }, 0), vals[i]], steps: [], working: [labs[i] + ' = ' + vals[i] + ', ' + labs[j] + ' = ' + vals[j], Math.max(vals[i], vals[j]) + ' − ' + Math.min(vals[i], vals[j]) + ' = ' + Math.abs(vals[i] - vals[j])] };
      } else {
        var tot = vals.reduce(function (a, b) { return a + b; }, 0);
        q = { text: 'The bar chart shows how many children chose each answer. How many children took part in the survey altogether?', answer: tot,
          plan: 'Read all four bars, then add them', wrongPlans: ['Read the tallest bar only', 'Find the difference between the tallest and shortest', 'Multiply the tallest bar by 4'],
          wrong: [Math.max.apply(null, vals), Math.max.apply(null, vals) - Math.min.apply(null, vals), tot - vals[k]], steps: [], working: [vals.join(' + ') + ' = ' + tot] };
      }
      q.bars = { title: title, labels: labs, values: vals, max: 40 };
      return q;
    }
  });

  def({
    id: 'stats_pictogram', topic: 'Statistics', tier: 1, title: 'Reading a pictogram',
    gen: function (r) {
      var key = r.pick([2, 4, 5, 10]), th = r.pick([['books', 'Books read'], ['cars', 'Cars counted'], ['cakes', 'Cakes sold']]);
      var half = key % 2 === 0 && r.chance(0.6), rows = B.DAYS.slice(0, 4).map(function (d) { return { label: d, n: r.int(2, 7), half: half && r.chance(0.4) }; });
      var val = function (x) { return x.n * key + (x.half ? key / 2 : 0); };
      var a = rows[0], b = rows[r.int(1, 3)];
      var text = 'In the pictogram each symbol stands for ' + key + ' ' + th[0] + (half ? ' (a half symbol means ' + key / 2 + ')' : '') + '. How many more ' + th[0] + ' were there on ' + a.label + ' than on ' + b.label + '?';
      var diff = Math.abs(val(a) - val(b));
      if (diff === 0) { a.n += 1; diff = Math.abs(val(a) - val(b)); }
      var big = val(a) >= val(b) ? a : b, small = big === a ? b : a;
      if (val(a) < val(b)) text = text.replace('more ' + th[0] + ' were there on ' + a.label + ' than on ' + b.label, 'more ' + th[0] + ' were there on ' + b.label + ' than on ' + a.label);
      return {
        text: text, answer: diff,
        plan: 'Work out the value of each row by multiplying the symbols by ' + key + ', then subtract',
        wrongPlans: ['Count the symbols in each row and subtract, without using the key', 'Add the two rows together', 'Count the symbols in one row only'],
        wrong: [Math.abs(a.n - b.n), val(a) + val(b), val(big)],
        steps: [{ q: 'How many ' + th[0] + ' are in the ' + big.label + ' row?', a: val(big) }, { q: 'How many ' + th[0] + ' are in the ' + small.label + ' row?', a: val(small) }],
        working: [big.label + ': ' + val(big), small.label + ': ' + val(small), val(big) + ' − ' + val(small) + ' = ' + diff],
        pict: { title: th[1], key: key, unit: th[0], rows: rows.map(function (x) { return { label: x.label, n: x.n, half: x.half }; }) }
      };
    }
  });

  /* ================= NUMBER AND PLACE VALUE ================= */
  def({
    id: 'num_rounding_limits', topic: 'Number and place value', tier: 4, title: 'Rounding: smallest and largest',
    gen: function (r) {
      var unit = r.pick([10, 100, 1000]), v = r.int(3, 90) * unit, largest = r.chance(0.5), what = r.pick(['crowd at a match', 'number of visitors to a museum', 'population of a village']);
      var half = unit / 2, ans = largest ? v + half - 1 : v - half, uname = unit === 10 ? 'ten' : unit === 100 ? 'hundred' : 'thousand';
      return {
        text: 'The ' + what + ' was ' + num(v) + ' when rounded to the nearest ' + uname + '. What is the ' + (largest ? 'largest' : 'smallest') + ' it could really have been?',
        answer: ans,
        plan: 'Find half of ' + unit + ', then ' + (largest ? 'add it to ' + num(v) + ' and take 1 away because the halfway number rounds up' : 'subtract it from ' + num(v) + ' because the halfway number rounds up'),
        wrongPlans: [(largest ? 'Add ' : 'Subtract ') + unit + (largest ? ' to ' : ' from ') + num(v), (largest ? 'Add ' : 'Subtract ') + half + (largest ? ' to ' : ' from ') + num(v) + ' without checking the boundary', 'Round ' + num(v) + ' to the nearest ' + unit * 10],
        wrong: [largest ? v + half : v - half - 1, largest ? v + unit : v - unit, v],
        steps: [{ q: 'What is half of ' + unit + '?', a: half }],
        working: ['Half of ' + unit + ' is ' + half, largest ? num(v) + ' + ' + half + ' = ' + num(v + half) + ', but that would round up, so the largest is ' + num(ans) : num(v) + ' − ' + half + ' = ' + num(ans) + ', which rounds up to ' + num(v)]
      };
    }
  });

  def({
    id: 'num_temperature', topic: 'Number and place value', tier: 2, title: 'Negative numbers and temperature',
    gen: function (r) {
      var a = r.int(2, 12), b = r.int(3, 15), city = r.pick(['Oslo', 'Reykjavik', 'Edinburgh', 'Moscow', 'Toronto']), rise = r.chance(0.5);
      return {
        text: rise ? 'At 6 am in ' + city + ' the temperature was −' + a + '°C. By noon it was ' + b + '°C. By how many degrees did the temperature rise?'
          : 'At noon in ' + city + ' the temperature was ' + b + '°C. By midnight it was −' + a + '°C. By how many degrees did the temperature fall?',
        answer: a + b, suffix: '°C',
        plan: 'Count up to zero, then on to the other temperature, by adding ' + a + ' and ' + b,
        wrongPlans: ['Subtract ' + a + ' from ' + b, 'Subtract ' + b + ' from ' + a, 'Multiply ' + a + ' by ' + b],
        wrong: [Math.abs(b - a), a * b, a + b + 1],
        steps: [{ q: 'How many degrees from −' + a + '°C up to 0°C?', a: a, suffix: '°C' }],
        working: [a + ' degrees to reach 0', b + ' more degrees from 0', a + ' + ' + b + ' = ' + (a + b)]
      };
    }
  });

  def({
    id: 'num_common_multiple', topic: 'Number and place value', tier: 3, title: 'Common multiples in context',
    gen: function (r) {
      var pool = [3, 4, 5, 6, 8, 9, 10, 12], a, b, L, guard = 0;
      do { a = r.pick(pool); b = r.pick(pool); L = U.lcm(a, b); guard++; } while ((a === b || a % b === 0 || b % a === 0 || L > 60) && guard < 100);
      if (a === b || a % b === 0 || b % a === 0) { a = 6; b = 8; L = 24; }
      var v = r.pick([['Bus A', 'Bus B', 'leaves the station'], ['Light A', 'Light B', 'flashes'], ['Alarm A', 'Alarm B', 'rings']]);
      return {
        text: v[0] + ' ' + v[2] + ' every ' + a + ' minutes. ' + v[1] + ' ' + v[2] + ' every ' + b + ' minutes. They both start at the same time. After how many minutes will they next do it together?',
        answer: L, suffix: ' minutes',
        plan: 'List the multiples of ' + a + ' and ' + b + ' and find the first one they share',
        wrongPlans: ['Add ' + a + ' and ' + b, 'Work out the biggest number that divides into both ' + a + ' and ' + b, 'Subtract ' + Math.min(a, b) + ' from ' + Math.max(a, b)],
        wrong: [a * b === L ? a * b + L : a * b, a + b, U.gcd(a, b)],
        steps: [],
        working: ['Multiples of ' + a + ': ' + [1, 2, 3, 4, 5].map(function (i) { return a * i; }).join(', ') + '...', 'Multiples of ' + b + ': ' + [1, 2, 3, 4, 5].map(function (i) { return b * i; }).join(', ') + '...', 'First shared multiple: ' + L]
      };
    }
  });

  /* ================= LOGIC ================= */
  def({
    id: 'logic_outfits', topic: 'Logic and puzzles', tier: 3, title: 'Combinations',
    gen: function (r) {
      var who = r.name(), a = r.int(2, 5), b = r.int(2, 5), c = r.int(2, 4), ctx = r.pick([['T-shirts', 'pairs of shorts', 'hats', 'outfits'], ['starters', 'main courses', 'desserts', 'meals'], ['flavours of ice cream', 'types of cone', 'toppings', 'ice creams']]);
      return {
        text: who + ' has ' + a + ' ' + ctx[0] + ', ' + b + ' ' + ctx[1] + ' and ' + c + ' ' + ctx[2] + '. ' + who + ' picks one of each. How many different ' + ctx[3] + ' can ' + who + ' make?',
        answer: a * b * c,
        plan: 'Multiply the number of choices: ' + a + ' × ' + b + ' × ' + c,
        wrongPlans: ['Add the number of choices: ' + a + ' + ' + b + ' + ' + c, 'Multiply only the first two: ' + a + ' × ' + b, 'Multiply ' + a + ' × ' + b + ' and add ' + c],
        wrong: [a + b + c, a * b, a * b + c],
        steps: [{ q: 'How many ways to combine the first two choices?', a: a * b }],
        working: [a + ' × ' + b + ' = ' + a * b, a * b + ' × ' + c + ' = ' + a * b * c]
      };
    }
  });

  /* ================= ARITHMETIC PAPER (opens up later) ================= */
  function arith(o) { o.paper = 'arith'; o.topic = 'Arithmetic paper'; o.minStage = 3; o.wrongPlans = []; def(o); }

  arith({
    id: 'ar_long_mult', tier: 3, title: 'Long multiplication',
    gen: function (r) {
      var a = r.int(120, 989), b = r.int(12, 89), ones = b % 10, tens = b - ones;
      if (ones === 0) { b += 3; ones = 3; tens = b - 3; }
      return {
        text: 'Work out ' + a + ' × ' + b, answer: a * b, plan: 'Long multiplication',
        steps: [{ q: a + ' × ' + ones + ' = ?', a: a * ones }, { q: a + ' × ' + tens + ' = ?', a: a * tens }],
        working: [a + ' × ' + ones + ' = ' + a * ones, a + ' × ' + tens + ' = ' + a * tens, a * ones + ' + ' + a * tens + ' = ' + a * b]
      };
    }
  });
  arith({
    id: 'ar_short_div', tier: 2, title: 'Short division',
    gen: function (r) {
      var d = r.int(3, 9), q = r.int(120, 999), N = d * q;
      return { text: 'Work out ' + num(N) + ' ÷ ' + d, answer: q, plan: 'Short division', steps: [], working: [num(N) + ' ÷ ' + d + ' = ' + q] };
    }
  });
  arith({
    id: 'ar_long_div', tier: 4, title: 'Long division',
    gen: function (r) {
      var d = r.int(12, 25), q = r.int(14, 65), N = d * q;
      return { text: 'Work out ' + num(N) + ' ÷ ' + d, answer: q, plan: 'Long division',
        steps: [{ q: d + ' × 10 = ?', a: d * 10 }], working: [d + ' × 10 = ' + d * 10, 'Keep taking multiples of ' + d + ' off ' + num(N), num(N) + ' ÷ ' + d + ' = ' + q] };
    }
  });
  arith({
    id: 'ar_add_fractions', tier: 4, title: 'Adding fractions',
    gen: function (r) {
      var pairs = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 6], [4, 8]], p = r.pick(pairs), d1 = p[0], d2 = p[1], L = U.lcm(d1, d2), n1, n2, tries = 0;
      do { n1 = r.int(1, d1 - 1); n2 = r.int(1, d2 - 1); tries++; } while ((n1 / d1 + n2 / d2 >= 1 || n1 / d1 + n2 / d2 <= 0) && tries < 50);
      if (n1 / d1 + n2 / d2 >= 1) { n1 = 1; n2 = 1; }
      var top = n1 * (L / d1) + n2 * (L / d2), sh = U.frac(top, L);
      return {
        text: 'Work out ' + n1 + '/' + d1 + ' + ' + n2 + '/' + d2 + '. Give your answer as a fraction in its simplest form.', answer: top / L, type: 'frac', show: sh, plan: 'Find a common denominator',
        wrong: [(n1 + n2) + '/' + (d1 + d2)],
        steps: [{ q: 'What is the common denominator?', a: L }, { q: 'What is the numerator once both fractions are over ' + L + '?', a: top }],
        working: ['Common denominator: ' + L, n1 + '/' + d1 + ' = ' + n1 * (L / d1) + '/' + L + ' and ' + n2 + '/' + d2 + ' = ' + n2 * (L / d2) + '/' + L, 'Total: ' + top + '/' + L + ' = ' + sh]
      };
    }
  });
  arith({
    id: 'ar_decimals', tier: 3, title: 'Adding and subtracting decimals',
    gen: function (r) {
      var a = r.int(1000, 9999), b = r.int(100, 999), sub = r.chance(0.5);
      if (sub && b > a) { var t = a; a = b; b = t; }
      var A = a / 100, Bv = b / 100, ans = sub ? (a - b) / 100 : (a + b) / 100;
      return { text: 'Work out ' + A.toFixed(2) + (sub ? ' − ' : ' + ') + Bv.toFixed(2), answer: round2(ans), plan: 'Line up the decimal points', steps: [],
        working: [A.toFixed(2) + (sub ? ' − ' : ' + ') + Bv.toFixed(2) + ' = ' + ans.toFixed(2)] };
    }
  });
  arith({
    id: 'ar_order_ops', tier: 3, title: 'Order of operations',
    gen: function (r) {
      var a = r.int(2, 20), b = r.int(2, 12), c = r.int(2, 9), d = r.int(1, 15), br = r.chance(0.5);
      if (br) {
        var s = a + b, ans = s * c - d;
        return { text: 'Work out (' + a + ' + ' + b + ') × ' + c + ' − ' + d, answer: ans, plan: 'Brackets first',
          steps: [{ q: 'What is ' + a + ' + ' + b + '?', a: s }], working: [a + ' + ' + b + ' = ' + s, s + ' × ' + c + ' = ' + s * c, s * c + ' − ' + d + ' = ' + ans] };
      }
      var m = b * c, ans2 = a + m - d;
      return { text: 'Work out ' + a + ' + ' + b + ' × ' + c + ' − ' + d, answer: ans2, plan: 'Multiply before adding or subtracting',
        steps: [{ q: 'What is ' + b + ' × ' + c + '?', a: m }], working: [b + ' × ' + c + ' = ' + m, a + ' + ' + m + ' = ' + (a + m), (a + m) + ' − ' + d + ' = ' + ans2] };
    }
  });
  arith({
    id: 'ar_percent', tier: 3, title: 'Percentage of an amount',
    gen: function (r) {
      var p = r.pick([5, 15, 35, 45, 12, 60, 75]), N = r.step(40, 400, 20);
      var ans = N * p / 100;
      if (Math.abs(ans - Math.round(ans * 100) / 100) > 1e-9) { N = 200; ans = N * p / 100; }
      var ten = N / 10;
      return { text: 'Work out ' + p + '% of ' + N, answer: round2(ans), plan: 'Build the percentage from 10% and 1%',
        steps: [{ q: 'What is 10% of ' + N + '?', a: ten }], working: ['10% of ' + N + ' = ' + ten, '1% of ' + N + ' = ' + N / 100, p + '% of ' + N + ' = ' + round2(ans)] };
    }
  });

  /* ================= ESTIMATION (starts at "Work it out") ================= */
  function rnd(n, to) { return Math.round(n / to) * to; }
  /* a number whose rounding to `to` is never a tie */
  function clean(r, lo, hi, to) { var n; do { n = r.int(lo, hi); } while (Math.abs((n % to) - to / 2) < 1e-9 || (n % to === 0)); return n; }
  function est(o) { o.topic = 'Estimation'; o.minStage = 3; def(o); }
  function estNote(exact, expected, fmtFn) {
    var diff = exact - expected, side = diff > 0 ? 'low' : 'high';
    return 'The exact answer is ' + fmtFn(exact) + ', so the estimate is a little ' + side + '. Estimates only need to be close.';
  }

  est({
    id: 'est_mult_context', tier: 2, title: 'Estimate a multiplication in a story',
    gen: function (r) {
      var a = clean(r, 21, 98, 10), b = clean(r, 12, 89, 10), th = r.thing(), co = r.container(), ra = rnd(a, 10), rb = rnd(b, 10), exact = a * b, ex = ra * rb;
      var who = r.pick(['A school', 'A shop', 'A club', 'A library']);
      return {
        text: who + ' buys ' + a + ' ' + co.p + ' of ' + th.p + '. Each ' + co.s + ' holds ' + b + '. Estimate how many ' + th.p + ' there are altogether by rounding each number to the nearest 10 first.',
        answer: ex, plan: 'Round ' + a + ' and ' + b + ' to the nearest 10, then multiply the rounded numbers',
        estimate: { exact: exact },
        steps: [{ q: 'What is ' + a + ' to the nearest 10?', a: ra }, { q: 'What is ' + b + ' to the nearest 10?', a: rb }],
        working: [a + ' rounds to ' + ra, b + ' rounds to ' + rb, ra + ' × ' + rb + ' = ' + num(ex), estNote(exact, ex, num)]
      };
    }
  });

  est({
    id: 'est_add_sub', tier: 2, title: 'Estimate a sum or difference',
    gen: function (r) {
      var big = r.chance(0.6), to = big ? 1000 : 100, A = big ? clean(r, 2100, 9900, 1000) : clean(r, 210, 990, 100), Bv = big ? clean(r, 1100, 8900, 1000) : clean(r, 120, 890, 100);
      var sub = r.chance(0.5);
      if (sub && Bv > A) { var t = A; A = Bv; Bv = t; }
      var rA = rnd(A, to), rB = rnd(Bv, to), ex = sub ? rA - rB : rA + rB, exact = sub ? A - Bv : A + Bv;
      var ctx = r.pick([['A stadium has ', ' fans on Saturday and ', ' fans on Sunday', 'fans']]);
      var text = sub ? 'A website had ' + num(A) + ' visitors in May and ' + num(Bv) + ' in June. Estimate how many more visitors it had in May than June by rounding each number to the nearest ' + num(to) + '.'
        : ctx[0] + num(A) + ctx[1] + num(Bv) + ctx[2] + '. Estimate the total number of fans over the two days by rounding each number to the nearest ' + num(to) + '.';
      return {
        text: text, answer: ex, plan: 'Round both numbers to the nearest ' + num(to) + ', then ' + (sub ? 'subtract' : 'add'),
        estimate: { exact: exact },
        steps: [{ q: 'What is ' + num(A) + ' to the nearest ' + num(to) + '?', a: rA }, { q: 'What is ' + num(Bv) + ' to the nearest ' + num(to) + '?', a: rB }],
        working: [num(A) + ' rounds to ' + num(rA), num(Bv) + ' rounds to ' + num(rB), num(rA) + (sub ? ' − ' : ' + ') + num(rB) + ' = ' + num(ex), estNote(exact, ex, num)]
      };
    }
  });

  est({
    id: 'est_division', tier: 3, title: 'Estimate a division',
    gen: function (r) {
      var d1 = r.pick([20, 30, 40, 50]), opts = [], n1;
      for (n1 = 400; n1 <= 2000; n1 += 100) if (n1 % d1 === 0 && n1 / d1 >= 10) opts.push(n1);
      var N1 = r.pick(opts), N = N1 + r.int(-39, 39), D = d1 + r.int(-4, 4);
      if (N % 100 === 50 || D % 10 === 5) { N += 1; }
      var exact = N / D, ex = rnd(N, 100) / rnd(D, 10), who = r.name();
      var th = r.thing();
      return {
        text: who + ' shares ' + num(N) + ' ' + th.p + ' equally between ' + D + ' children. Estimate how many each child gets by rounding ' + num(N) + ' to the nearest 100 and ' + D + ' to the nearest 10.',
        answer: ex, plan: 'Round ' + num(N) + ' to the nearest 100 and ' + D + ' to the nearest 10, then divide',
        estimate: { exact: Math.round(exact * 10) / 10 },
        steps: [{ q: 'What is ' + num(N) + ' to the nearest 100?', a: rnd(N, 100) }, { q: 'What is ' + D + ' to the nearest 10?', a: rnd(D, 10) }],
        working: [num(N) + ' rounds to ' + num(rnd(N, 100)), D + ' rounds to ' + rnd(D, 10), num(rnd(N, 100)) + ' ÷ ' + rnd(D, 10) + ' = ' + ex, 'The exact answer is about ' + (Math.round(exact * 10) / 10) + ', so the estimate is close.']
      };
    }
  });

  est({
    id: 'est_decimals', tier: 3, title: 'Estimate with decimals',
    gen: function (r) {
      var a, b;
      do { a = r.int(21, 98) / 10; } while (Math.round(a * 10) % 10 === 5);
      do { b = r.int(21, 98) / 10; } while (Math.round(b * 10) % 10 === 5);
      var ra = Math.round(a), rb = Math.round(b), exact = Math.round(a * b * 100) / 100, ex = ra * rb;
      var who = r.name(), it = r.pick(['ribbon', 'fabric', 'carpet', 'wire']);
      return {
        text: who + ' buys ' + a.toFixed(1) + ' m of ' + it + ' at £' + b.toFixed(1) + '0 per metre. Estimate the cost by rounding each number to the nearest whole number.',
        answer: ex, prefix: '£', plan: 'Round ' + a.toFixed(1) + ' and ' + b.toFixed(1) + ' to whole numbers, then multiply',
        estimate: { exact: exact },
        steps: [{ q: 'What is ' + a.toFixed(1) + ' to the nearest whole number?', a: ra }, { q: 'What is ' + b.toFixed(1) + ' to the nearest whole number?', a: rb }],
        working: [a.toFixed(1) + ' rounds to ' + ra, b.toFixed(1) + ' rounds to ' + rb, ra + ' × ' + rb + ' = ' + ex, 'The exact cost is £' + exact.toFixed(2) + '. Estimates only need to be close.']
      };
    }
  });

  /* ================= SPOT THE FACTS (warm-up) =================
   * The child taps only the facts needed to answer. One tap on a fact that is
   * not needed ends the question and a fresh one follows. */
  function spot(o) { o.paper = 'spot'; o.topic = 'Reading the question'; o.tier = 1; o.fixedStage = 3; def(o); }
  /* each round is one short scene: a line that sets it up, then facts from that scene in a natural order.
   * Every line is true. The decoys belong to the same scene and most carry a number, as in the papers.
   * After a clean round he answers the question with the facts he picked. */
  function spotQ(r, scene, lines, ask, val, working, unit) {
    return { kind: 'spot', scene: scene, text: ask, ask: ask, pieces: lines.map(function (l) { return { t: l[0], rel: !!l[1] }; }),
      answer: val, unit: unit || '', plan: 'Tap only the facts you need to answer the question', working: working };
  }
  function mix(r, rel, dec) { /* keep the needed facts in order and drop the decoys in between at random places */
    var out = rel.map(function (t) { return [t, 1]; });
    dec.forEach(function (t) { out.splice(r.int(0, out.length), 0, [t, 0]); });
    return out;
  }
  spot({
    id: 'spot_change', title: 'Spot the facts: change',
    gen: function (r) {
      var who = r.name(), it = r.pick(B.SHOP), a = r.int(2, 4), p = r.pick(it.c), cost = a * p, note = cost < 1000 ? r.pick([1000, 2000]) : 2000;
      var lines = mix(r, [who + ' buys ' + a + ' ' + it.p + ' at ' + gbp(p) + ' each.', who + ' pays with a £' + note / 100 + ' note.'],
        [who + ' has £' + r.int(12, 40) + ' saved at home.', 'The shop has been open for ' + r.int(6, 30) + ' years.']);
      var q = spotQ(r, who + ' goes to the shop.', lines, 'How much change does ' + who + ' get?', (note - cost) / 100,
        ['You need the number bought, the price each and the note used.', a + ' × ' + gbp(p) + ' = ' + gbp(cost), '£' + note / 100 + ' − ' + gbp(cost) + ' = ' + gbp(note - cost)], '£');
      q.money = true; return q; /* pounds and pence: 15.6 is read as £15.60 */
    }
  });
  spot({
    id: 'spot_area', title: 'Spot the facts: area',
    gen: function (r) {
      var L = r.int(8, 30), W = r.int(4, 20);
      var lines = mix(r, ['The playground is ' + L + ' m long.', 'The playground is ' + W + ' m wide.'],
        ['The fence around it was put up ' + r.int(3, 20) + ' years ago.', r.int(3, 8) + ' classes play on it at lunchtime.']);
      return spotQ(r, 'The school is putting a new surface on the playground.', lines, 'What is the area of the playground, in m²?', L * W,
        ['Area needs the length and the width.', L + ' × ' + W + ' = ' + num(L * W) + ' m²'], 'm²');
    }
  });
  spot({
    id: 'spot_duration', title: 'Spot the facts: time',
    gen: function (r) {
      var who = r.name(), s0 = r.int(13, 18) * 60 + r.step(0, 55, 5), d = r.int(70, 170);
      var lines = mix(r, ['The film starts at ' + h12(s0) + '.', 'The film finishes at ' + h12(s0 + d) + '.'],
        [who + ' goes with ' + r.int(2, 5) + ' friends.', 'Tickets cost £' + r.int(5, 9) + ' each.']);
      return spotQ(r, who + ' goes to the cinema.', lines, 'How many minutes long is the film?', d,
        ['You only need the start time and the finish time.', 'From ' + h12(s0) + ' to ' + h12(s0 + d) + ' is ' + Math.floor(d / 60) + ' hour' + (d >= 120 ? 's' : '') + ' ' + (d % 60) + ' minutes', Math.floor(d / 60) + ' × 60 + ' + (d % 60) + ' = ' + d + ' minutes'], 'minutes');
    }
  });
  spot({
    id: 'spot_share', title: 'Spot the facts: sharing',
    gen: function (r) {
      var th = r.thing(), k = r.int(3, 9), n = k * r.int(4, 12);
      var lines = mix(r, ['There are ' + n + ' ' + th.p + ' in a bag.', 'The ' + th.p + ' are shared equally between ' + k + ' children.'],
        ['The party starts at ' + r.int(2, 4) + ' o\'clock.', 'There are ' + r.int(10, 30) + ' balloons on the ceiling.']);
      return spotQ(r, 'A class is having an end of term party.', lines, 'How many ' + th.p + ' does each child get?', n / k,
        ['You need how many there are and how many children share them.', n + ' ÷ ' + k + ' = ' + n / k], th.p);
    }
  });
  spot({
    id: 'spot_buses', title: 'Spot the facts: buses',
    gen: function (r) {
      var k = r.pick([20, 25, 30, 40, 50]), n = r.int(60, 190); if (n % k === 0) n++;
      var c = Math.ceil(n / k);
      var lines = mix(r, [n + ' people are going on the trip.', 'Each coach holds ' + k + ' people.'],
        ['The museum is ' + r.int(12, 60) + ' miles away.', 'The trip costs £' + r.int(8, 20) + ' each.']);
      return spotQ(r, 'Year 6 are going on a trip to the museum.', lines, 'How many coaches are needed?', c,
        ['You need the number of people and how many fit on a coach.', n + ' ÷ ' + k + ' = ' + Math.floor(n / k) + ' r ' + (n % k), 'The ' + (n % k) + ' left over still need a seat, so round up to ' + c + ' coaches'], 'coaches');
    }
  });
  spot({
    id: 'spot_mean', title: 'Spot the facts: average',
    gen: function (r) {
      var who = r.name(), n = r.int(4, 5), vals = [], i, tot = 0;
      for (i = 0; i < n - 1; i++) { vals.push(r.int(8, 30)); tot += vals[i]; }
      var m = Math.ceil((tot + 8) / n) + r.int(0, 4), last = m * n - tot; vals.push(last); tot += last;
      var lines = mix(r, [who + ' scored ' + vals.join(', ') + ' points in ' + n + ' games.'],
        ['The team has ' + r.int(8, 12) + ' players.', 'Each game lasts ' + r.pick([32, 40, 48]) + ' minutes.']);
      return spotQ(r, who + ' plays in a basketball team.', lines, 'What is ' + who + '\'s mean score?', m,
        ['The scores and how many games are all you need.', vals.join(' + ') + ' = ' + tot, tot + ' ÷ ' + n + ' = ' + m], 'points');
    }
  });
})();
