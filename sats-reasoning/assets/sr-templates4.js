/* SATs Reasoning Practice: question families that need tick, match, order, sort and fill answers.
 * Each one follows a kind of question set in a real paper (see sr-papers.js for the items, by type).
 * Wording, numbers and contexts are new every time. Numbers stay inside what Year 6 is taught:
 * whole numbers to 10 million, up to 3 decimal places, 4-digit by 2-digit multiplication and division. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR, U = SR.util;
  function def(o) {
    o.paper = o.paper || 'reasoning';
    var ty = SR.familyType && SR.familyType[o.id];
    o.topic = o.topic || (ty && SR.typeById[ty] ? SR.typeById[ty].group : 'Number');
    if (o.guess === undefined) o.guess = 0.06;
    SR.templates.push(o);
  }
  var num = U.num;
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function isSquare(n) { var r = Math.round(Math.sqrt(n)); return r * r === n; }
  function factors(n) { var f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; }
  function gbp(p) { return '£' + (p / 100).toFixed(2); }
  function ordIdx(vals, desc) { return vals.map(function (v, i) { return i; }).sort(function (a, b) { return desc ? vals[b] - vals[a] : vals[a] - vals[b]; }); }
  function uniqNums(list) { var s = {}; return list.filter(function (x) { var k = String(x); if (s[k]) return false; s[k] = 1; return true; }); }
  function dstr(v, dp) { return v.toFixed(dp).replace(/\.?0+$/, function (m) { return m.indexOf('.') >= 0 ? '' : m; }); }
  var fr = function (n, d) { return n + '/' + d; };

  /* ===================== Number ===================== */
  def({
    id: 'order_numbers', tier: 2, title: 'Put large numbers in order', guess: 0.03,
    gen: function (r) {
      var base = r.int(1, 8) * 1000000 + r.int(0, 9) * 100000, vals = [], tries = 0;
      while (vals.length < 4 && tries++ < 50) {
        var swap = r.pick([1000, 10000, 100, 100000, 10]);
        var v = base + r.int(0, 9) * swap + r.int(0, 9) * (swap === 10 ? 1 : swap / 10) + r.int(0, 3) * 1000;
        if (vals.indexOf(v) < 0) vals.push(v);
      }
      var desc = r.chance(0.5), key = ordIdx(vals, desc), ctx = r.pick(['visitors to a museum each year', 'people living in four cities', 'kilometres flown by four planes', 'downloads of four songs']);
      return {
        fmt: 'order', text: 'These numbers show ' + ctx + '. Put them in order, starting with the ' + (desc ? 'largest' : 'smallest') + '.', opts: vals.map(num), key: key, dir: desc ? 'largest' : 'smallest',
        show: key.map(function (i) { return num(vals[i]); }).join(', '), plan: 'Compare the digits from the left: millions, then hundred thousands, and so on',
        wrongPlans: ['Look only at the last digits', 'Count how many digits each number has and stop there', 'Order by the first digit only'],
        working: ['All have the same number of digits, so compare place by place from the left.', 'Order: ' + key.map(function (i) { return num(vals[i]); }).join(', ')]
      };
    }
  });
  def({
    id: 'tick_place_value', tier: 2, title: 'True statements about digit values',
    gen: function (r) {
      var digits = [r.int(1, 9)]; for (var i = 0; i < 6; i++) digits.push(r.int(0, 9));
      var n = +digits.join(''), names = ['millions', 'hundred thousands', 'ten thousands', 'thousands', 'hundreds', 'tens', 'ones'], vals = [1000000, 100000, 10000, 1000, 100, 10, 1];
      var opts = [], right = [], used = {};
      for (var guard = 0; opts.length < 4 && guard < 200; guard++) {
        var p = r.int(0, 6); if (used[p]) continue; used[p] = 1;
        var truth = r.chance(0.5), d = digits[p], v = d * vals[p], claimed = truth ? v : d * vals[p === 6 ? 5 : p + 1] || d * 10;
        if (d === 0) { if (truth) { opts.push('The ' + names[p] + ' digit is 0'); right.push(opts.length - 1); } else { opts.push('The ' + names[p] + ' digit is ' + (r.int(1, 9))); } continue; }
        if (!truth && claimed === v) continue;
        opts.push('The digit ' + d + ' in the ' + names[p] + ' place is worth ' + num(claimed));
        if (truth) right.push(opts.length - 1);
      }
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'Look at this number: ' + num(n) + '. Tick all the statements that are true.', opts: opts, right: right,
        show: right.map(function (i) { return opts[i]; }).join('; '), plan: 'Write the number in a place value grid and check each statement',
        working: names.map(function (nm, i) { return nm + ': ' + digits[i] + (digits[i] ? ' (worth ' + num(digits[i] * vals[i]) + ')' : ''); })
      };
    }
  });
  def({
    id: 'pv_more_less_table', tier: 2, title: 'More and less by a place value', guess: 0.01,
    gen: function (r) {
      var step = r.pick([1000, 10000, 100000, 100]), more = r.chance(0.6), rows = [];
      for (var i = 0; i < 3; i++) {
        var n = r.int(1, step >= 100000 ? 8 : 9) * step * 10 + (r.chance(0.6) ? (10 - (i ? 1 : 0)) * step - step : r.int(0, 9) * step) + r.int(0, step - 1);
        if (!more) n += step;
        rows.push(n);
      }
      rows = uniqNums(rows); if (rows.length < 3) return this.gen(r);
      var word = more ? 'more' : 'less';
      return {
        fmt: 'fill', text: 'Complete the table. Write the number that is ' + num(step) + ' ' + word + ' than each number.', table: { head: ['Number', num(step) + ' ' + word], rows: rows.map(function (n) { return [num(n), '?']; }) },
        blanks: rows.map(function (n) { return { label: num(n) + ' → ', answer: more ? n + step : n - step }; }),
        show: rows.map(function (n) { return num(more ? n + step : n - step); }).join(', '), plan: 'Change the ' + num(step) + 's digit by one, and watch for crossing into the next column',
        working: rows.map(function (n) { return num(n) + (more ? ' + ' : ' − ') + num(step) + ' = ' + num(more ? n + step : n - step); })
      };
    }
  });
  def({
    id: 'round_table', tier: 2, title: 'Round one number in different ways', guess: 0.01,
    gen: function (r) {
      var big = r.chance(0.5), n = big ? r.int(100000, 999999) : r.int(10000, 99999);
      var places = big ? r.pick([[10, 100, 1000], [1000, 10000, 100000], [100, 10000, 100000]]) : r.pick([[10, 100, 1000], [100, 1000, 10000]]);
      var ans = places.map(function (p) { return Math.round(n / p) * p; });
      return {
        fmt: 'fill', text: 'Round ' + num(n) + ' to each of these.', blanks: places.map(function (p, i) { return { label: 'to the nearest ' + num(p), answer: ans[i] }; }),
        show: ans.map(num).join(', '), plan: 'Look at the digit to the right of the place you are rounding to. 5 or more rounds up.',
        working: places.map(function (p, i) { return 'Nearest ' + num(p) + ': ' + num(ans[i]); })
      };
    }
  });
  def({
    id: 'tick_count_in', tier: 1, title: 'Which numbers are in the count?',
    gen: function (r) {
      var step = r.pick([6, 7, 8, 9, 12, 25, 50]), opts = [], right = [];
      var cands = uniqNums([step * r.int(3, 12), step * r.int(13, 20), step * r.int(3, 20) + r.int(1, step - 1), step * r.int(3, 20) - r.int(1, step - 1), step * r.int(21, 30), step * r.int(3, 9) + 10]);
      cands = r.shuffle(cands).slice(0, 5);
      cands.forEach(function (c, i) { opts.push(num(c)); if (c % step === 0) right.push(i); });
      if (!right.length || right.length === opts.length) return this.gen(r);
      var who = r.name();
      return {
        fmt: 'tick', text: who + ' counts in ' + step + 's, starting at zero. Tick all the numbers ' + who + ' will say.', opts: opts, right: right,
        show: right.map(function (i) { return opts[i]; }).join(', '), plan: 'A number is said if it divides exactly by ' + step,
        working: cands.map(function (c) { return num(c) + (c % step === 0 ? ' = ' + step + ' × ' + c / step + ' (yes)' : ' does not divide by ' + step + ' exactly'); })
      };
    }
  });
  def({
    id: 'seq_missing_terms', tier: 2, title: 'Missing terms in a sequence', guess: 0.01,
    gen: function (r) {
      var kind = r.pick(['int', 'int', 'down', 'neg', 'dec', 'big']), step, start;
      if (kind === 'int') { step = r.pick([7, 14, 25, 45, 75, 12, 19]); start = r.int(10, 200); }
      if (kind === 'down') { step = -r.pick([6, 9, 15, 25, 120]); start = r.int(300, 900); }
      if (kind === 'neg') { step = -r.pick([3, 4, 5, 6]); start = r.int(4, 12); }
      if (kind === 'dec') { step = r.pick([0.2, 0.25, 0.3, 0.05, 1.5]); start = r.int(1, 20) / 10; }
      if (kind === 'big') { step = r.pick([-1000, 1000, -10000, 100000]); start = r.int(100, 999) * 1000 + r.int(1, 999); }
      var terms = []; for (var i = 0; i < 6; i++) terms.push(Math.round((start + i * step) * 100) / 100);
      var gaps = r.shuffle([1, 2, 3, 4]).slice(0, 2).sort();
      var shown = terms.map(function (t, i) { return gaps.indexOf(i) >= 0 ? '?' : (kind === 'big' ? num(t) : String(t).replace('-', '−')); });
      return {
        fmt: 'fill', text: 'Each number in this sequence is the same amount ' + (step > 0 ? 'more' : 'less') + ' than the one before. Fill in the gaps.\n' + shown.join(',  '),
        blanks: gaps.map(function (g, k) { return { label: (k ? 'second' : 'first') + ' missing number', answer: terms[g], neg: true }; }),
        show: gaps.map(function (g) { return String(terms[g]).replace('-', '−'); }).join(' and '), plan: 'Find the step from two numbers next to each other, then fill the gaps',
        working: ['The step is ' + String(step).replace('-', '−') + '.', 'Missing: ' + gaps.map(function (g) { return String(terms[g]).replace('-', '−'); }).join(', ')]
      };
    }
  });

  /* ===================== Calculation ===================== */
  function digitsOf(n, w) { var s = String(n); while (s.length < w) s = ' ' + s; return s.split('').map(function (c) { return c === ' ' ? '' : c; }); }
  function hideDigits(r, rows, k) {
    var spots = [];
    rows.forEach(function (row, i) { row.forEach(function (c, j) { if (/\d/.test(c)) spots.push([i, j]); }); });
    var pick = [], tries = 0, usedCols = {};
    while (pick.length < k && tries++ < 100) { var sp = r.pick(spots); if (usedCols[sp[1]]) continue; usedCols[sp[1]] = 1; pick.push(sp); }
    var letters = ['A', 'B', 'C', 'D'], blanks = [];
    pick.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).forEach(function (sp, i) { blanks.push({ label: 'Digit ' + letters[i], answer: +rows[sp[0]][sp[1]] }); rows[sp[0]][sp[1]] = { b: letters[i] }; });
    return blanks;
  }
  def({
    id: 'mdig_add', tier: 2, title: 'Missing digits in a column addition', guess: 0.01,
    gen: function (r) {
      var w = r.pick([3, 4, 4]), a = r.int(Math.pow(10, w - 1), Math.pow(10, w) - 1), b = r.int(Math.pow(10, w - 2), Math.pow(10, w) - 1 - a), c = a + b;
      if (b < 10) return this.gen(r);
      var W = String(c).length + 1, rows = [[''].concat(digitsOf(a, W - 1)), ['+'].concat(digitsOf(b, W - 1)), [''].concat(digitsOf(c, W - 1))];
      var blanks = hideDigits(r, rows, 3);
      return {
        fmt: 'fill', text: 'Each letter hides one digit. Find the digits that make this addition work.', pic: { kind: 'column', lines: rows, rule: [2] }, blanks: blanks,
        show: blanks.map(function (b) { return b.label.slice(-1) + ' = ' + b.answer; }).join(', '), plan: 'Work column by column from the ones, remembering any carried 1',
        working: [num(a) + ' + ' + num(b) + ' = ' + num(c), 'Check each column, including carries.']
      };
    }
  });
  def({
    id: 'mdig_sub', tier: 3, title: 'Missing digits in a column subtraction', guess: 0.01,
    gen: function (r) {
      var w = r.pick([3, 4]), a = r.int(Math.pow(10, w - 1) * 2, Math.pow(10, w) - 1), b = r.int(Math.pow(10, w - 2), a - Math.pow(10, w - 2)), c = a - b;
      var W = w + 1, rows = [[''].concat(digitsOf(a, w)), ['−'].concat(digitsOf(b, w)), [''].concat(digitsOf(c, w))];
      var blanks = hideDigits(r, rows, 3); void W;
      return {
        fmt: 'fill', text: 'Each letter hides one digit. Find the digits that make this subtraction work.', pic: { kind: 'column', lines: rows, rule: [2] }, blanks: blanks,
        show: blanks.map(function (b) { return b.label.slice(-1) + ' = ' + b.answer; }).join(', '), plan: 'Use the inverse: the answer plus the number taken away gives the top number',
        working: [num(a) + ' − ' + num(b) + ' = ' + num(c), 'Check: ' + num(c) + ' + ' + num(b) + ' = ' + num(a)]
      };
    }
  });
  def({
    id: 'mdig_mult', tier: 3, title: 'Missing digits in a multiplication', guess: 0.02,
    gen: function (r) {
      var a = r.int(12, 99), b = r.int(3, 9), c = a * b;
      var rows = [[''].concat(digitsOf(a, 3)), ['×'].concat(digitsOf(b, 3)), [''].concat(digitsOf(c, 3))];
      var blanks = hideDigits(r, rows, 2);
      return {
        fmt: 'fill', text: 'Each letter hides one digit. Find the digits that make this multiplication work.', pic: { kind: 'column', lines: rows, rule: [2] }, blanks: blanks,
        show: blanks.map(function (b) { return b.label.slice(-1) + ' = ' + b.answer; }).join(', '), plan: 'Use the ones digits first: what times ' + b + ' ends in the right digit?',
        working: [a + ' × ' + b + ' = ' + c]
      };
    }
  });
  def({
    id: 'mdig_div', tier: 4, title: 'Complete a long division', guess: 0.01,
    gen: function (r) {
      var d = r.pick([12, 13, 14, 15, 16, 21, 23, 25, 32]), q = r.int(21, 99), rem = r.int(0, d - 1), n = d * q + rem;
      if (n > 9999) return this.gen(r);
      return {
        fmt: 'fill', text: 'Complete this division. ' + num(n) + ' ÷ ' + d + ' = ? remainder ?', blanks: [{ label: 'quotient', answer: q }, { label: 'remainder', answer: rem }],
        show: q + ' r ' + rem, plan: 'Find how many ' + d + 's fit, using multiples of ' + d,
        working: [d + ' × ' + q + ' = ' + num(d * q), num(n) + ' − ' + num(d * q) + ' = ' + rem]
      };
    }
  });
  def({
    id: 'grid_mult', tier: 2, title: 'Missing numbers in a multiplication grid', guess: 0.01,
    gen: function (r) {
      var rs = r.shuffle([3, 4, 6, 7, 8, 9, 12]).slice(0, 2), cs = r.shuffle([4, 5, 6, 7, 8, 9]).slice(0, 2);
      var head = ['×', String(cs[0]), '?'], rows = [[String(rs[0]), String(rs[0] * cs[0]), String(rs[0] * cs[1])], ['?', String(rs[1] * cs[0]), '?']];
      return {
        fmt: 'fill', text: 'Some numbers in this multiplication grid are missing. Find them.', table: { head: head, rows: rows },
        blanks: [{ label: 'top row, missing number', answer: cs[1] }, { label: 'first column, missing number', answer: rs[1] }, { label: 'bottom right', answer: rs[1] * cs[1] }],
        show: cs[1] + ', ' + rs[1] + ', ' + rs[1] * cs[1], plan: 'Use a known product to find a missing factor by dividing',
        working: [rs[0] * cs[1] + ' ÷ ' + rs[0] + ' = ' + cs[1], rs[1] * cs[0] + ' ÷ ' + cs[0] + ' = ' + rs[1], rs[1] + ' × ' + cs[1] + ' = ' + rs[1] * cs[1]]
      };
    }
  });
  def({
    id: 'compare_symbols', tier: 3, title: 'Write <, > or = between two values', guess: 0.04,
    gen: function (r) {
      var pairs = [], sets = r.shuffle([
        function () { var a = r.int(11, 15), b = r.int(9, 13), c = r.int(10, 20), d = r.int(6, 12); return [a + ' × ' + b, c + ' × ' + d, a * b, c * d]; },
        function () { var b = r.pick([3, 4, 6, 8]), a = b * r.int(12, 40), c = a * 2, d = r.chance(0.5) ? b * 2 : b * 3; return [a + ' ÷ ' + b, c + ' ÷ ' + d, a / b, c / d]; },
        function () { var n = r.int(1, 9), d = r.pick([10, 100, 1000]); return [fr(n, d), String(Math.round(n / d * r.pick([1, 10]) * 1000) / 1000), n / d, null]; },
        function () { var a = r.int(2, 9) / 10, b = r.int(11, 99) / 100; if (b === a) b = a + 0.01; return [String(a), String(Math.round(b * 100) / 100), a, b]; },
        function () { var n = r.int(1, 3), d = 4; return [fr(n, d), String(Math.round((n / d + r.pick([0, 0.05, -0.05])) * 100) / 100), n / d, null]; }
      ]).slice(0, 3);
      sets.forEach(function (f) { var p = f(); if (p[3] === null) p[3] = SR.parseNumber(p[1]); pairs.push(p); });
      var sym = pairs.map(function (p) { return Math.abs(p[2] - p[3]) < 1e-9 ? '=' : (p[2] < p[3] ? '<' : '>'); });
      return {
        fmt: 'fill', text: 'Write <, > or = in each gap to make the statements correct.', blanks: pairs.map(function (p, i) { return { label: p[0] + '  ?  ' + p[1], answer: sym[i], type: 'sym' }; }),
        show: pairs.map(function (p, i) { return p[0] + ' ' + sym[i] + ' ' + p[1]; }).join(';  '), plan: 'Work out or estimate each side, then compare',
        working: pairs.map(function (p, i) { return p[0] + ' = ' + (Math.round(p[2] * 1000) / 1000) + ', ' + p[1] + ' = ' + (Math.round(p[3] * 1000) / 1000) + ', so ' + sym[i]; })
      };
    }
  });
  def({
    id: 'ratio_table_fill', tier: 3, title: 'Complete a table that grows in steps', guess: 0.01,
    gen: function (r) {
      var per = r.pick([5, 6, 8, 9, 10, 12]), adults = [r.int(1, 3), r.int(4, 7), r.int(8, 12)], who = r.pick([['adults', 'children', 'Each adult can look after ' + per + ' children on a trip.'], ['weeks', 'days', 'There are 7 days in a week.'], ['tables', 'chairs', 'Each table has ' + per + ' chairs.']]);
      if (who[1] === 'days') per = 7;
      var missChildren = r.chance(0.5);
      return {
        fmt: 'fill', text: who[2] + ' Complete the table.', table: { head: ['Number of ' + who[0], 'Number of ' + who[1]], rows: [[String(adults[0]), String(adults[0] * per)], [String(adults[1]), missChildren ? '?' : String(adults[1] * per)], [missChildren ? String(adults[2]) : '?', String(adults[2] * per)]] },
        blanks: [missChildren ? { label: who[1] + ' for ' + adults[1] + ' ' + who[0], answer: adults[1] * per } : { label: who[0] + ' for ' + adults[2] * per + ' ' + who[1], answer: adults[2] }],
        show: missChildren ? String(adults[1] * per) : String(adults[2]), plan: 'Multiply or divide by ' + per,
        working: [missChildren ? adults[1] + ' × ' + per + ' = ' + adults[1] * per : adults[2] * per + ' ÷ ' + per + ' = ' + adults[2]]
      };
    }
  });
  def({
    id: 'fact_related', tier: 3, title: 'Use one calculation to complete others', guess: 0.01,
    gen: function (r) {
      var a = r.int(120, 480), b = r.int(21, 99), c = a * b;
      var list = [
        { label: num(a * 10) + ' × ' + b, ans: c * 10, why: 'one number is 10 times bigger, so the answer is 10 times bigger' },
        { label: num(c) + ' ÷ ' + a, ans: b, why: 'division is the inverse of multiplication' },
        { label: num(c) + ' ÷ ' + b, ans: a, why: 'division is the inverse of multiplication' },
        { label: (a + 1) + ' × ' + b, ans: c + b, why: 'it is one more lot of ' + b }
      ];
      if (b % 10) list.push({ label: a + ' × ' + (b / 10), ans: c / 10, why: 'one number is 10 times smaller, so the answer is 10 times smaller' });
      if (c % 10 === 0) list.push({ label: num(c / 10) + ' ÷ ' + b, ans: a / 10, why: 'the number being divided is 10 times smaller' });
      var parts = r.shuffle(list).slice(0, 3);
      return {
        fmt: 'fill', text: 'Use this fact: ' + a + ' × ' + b + ' = ' + num(c) + '. Complete these without starting again.', blanks: parts.map(function (p) { return { label: p.label + ' =', answer: p.ans }; }),
        show: parts.map(function (p) { return p.label + ' = ' + num(p.ans); }).join('; '), plan: 'Compare each calculation with the fact. What has changed?',
        working: parts.map(function (p) { return p.label + ' = ' + num(p.ans) + ' because ' + p.why; })
      };
    }
  });
  def({
    id: 'tick_equal_calcs', tier: 3, title: 'Which calculations give the same answer?',
    gen: function (r) {
      var a = r.int(3, 6), b = r.pick([18, 24, 28, 32, 36, 45]), t = a * b, opts = [], right = [];
      var good = [(a * 2) + ' × ' + (b / 2), a + ' × ' + (b - 10) + ' + ' + a + ' × 10', (a * b * 2) + ' ÷ 2', b + ' × ' + a].filter(function (s) { return s.indexOf('.') < 0; });
      var bad = [(a + 2) + ' × ' + (b - 2), a + ' × ' + (b - 10) + ' + 10', (a * 2) + ' × ' + (b * 2), a + ' + ' + b + ' × ' + a];
      var mix = r.shuffle(r.shuffle(good).slice(0, 2).map(function (s) { return [s, 1]; }).concat(r.shuffle(bad).slice(0, 3).map(function (s) { return [s, 0]; })));
      mix.forEach(function (m, i) { opts.push(m[0]); if (m[1]) right.push(i); });
      return {
        fmt: 'tick', text: 'Tick each calculation that has the same answer as ' + a + ' × ' + b + '.', opts: opts, right: right,
        show: right.map(function (i) { return opts[i]; }).join('; '), plan: 'Work out ' + a + ' × ' + b + ' = ' + t + ', then check each one',
        working: [a + ' × ' + b + ' = ' + t].concat(mix.map(function (m) { return m[0] + (m[1] ? ' = ' + t : ' does not equal ' + t); }))
      };
    }
  });
  def({
    id: 'tick_best_estimate', tier: 3, title: 'Pick the best estimate', guess: 0.1,
    gen: function (r) {
      var a = r.int(31, 89) * 10 + r.int(1, 9), b = r.int(21, 69) * 10 - r.int(1, 9), ra = Math.round(a / 100) * 100, rb = Math.round(b / 100) * 100;
      var opts = [ra + ' + ' + rb, (Math.floor(a / 100) * 100) + ' + ' + (Math.floor(b / 100) * 100), (ra + 100) + ' + ' + rb, ra + ' + ' + (rb + 100)];
      if (Math.floor(a / 100) * 100 === ra && Math.floor(b / 100) * 100 === rb) opts[1] = (ra - 100) + ' + ' + (rb - 100);
      opts = uniqNums(opts); if (opts.length < 4) return this.gen(r);
      var o = r.shuffle(opts), right = [o.indexOf(opts[0])];
      return {
        fmt: 'tick', pickOne: true, guess: 0.25, text: 'Which is the best estimate for ' + num(a) + ' + ' + num(b) + '? Tick one.', opts: o, right: right,
        show: opts[0], plan: 'Round each number to the nearest hundred', working: [num(a) + ' rounds to ' + ra + ', ' + num(b) + ' rounds to ' + rb, 'Best estimate: ' + opts[0]]
      };
    }
  });

  /* ===================== Factors, multiples, primes ===================== */
  def({
    id: 'tick_common_factors', tier: 3, title: 'Tick the common factors',
    gen: function (r) {
      var pairs = [[12, 18], [24, 36], [30, 45], [16, 24], [20, 30], [36, 48], [42, 56], [54, 72], [28, 42]], p = r.pick(pairs);
      var fa = factors(p[0]), fb = factors(p[1]), common = fa.filter(function (x) { return fb.indexOf(x) >= 0; });
      var pool = uniqNums(r.shuffle(common.filter(function (x) { return x > 1; })).slice(0, 3).concat(r.shuffle(fa.concat(fb).filter(function (x) { return common.indexOf(x) < 0; })).slice(0, 3)));
      pool = r.shuffle(pool).slice(0, 6).sort(function (a, b) { return a - b; });
      var right = []; pool.forEach(function (x, i) { if (common.indexOf(x) >= 0) right.push(i); });
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'Which of these numbers divide exactly into both ' + p[0] + ' and ' + p[1] + '? Tick them all.', opts: pool.map(String), right: right,
        show: right.map(function (i) { return pool[i]; }).join(', '), plan: 'List the factors of each number, then keep only the ones in both lists',
        working: ['Factors of ' + p[0] + ': ' + fa.join(', '), 'Factors of ' + p[1] + ': ' + fb.join(', '), 'In both: ' + common.join(', ')]
      };
    }
  });
  def({
    id: 'sort_number_props', tier: 3, title: 'Sort numbers by their properties', guess: 0.02,
    gen: function (r) {
      var sets = [
        [['prime', isPrime], ['square', isSquare], ['even', function (n) { return n % 2 === 0; }]],
        [['prime', isPrime], ['factor of 12', function (n) { return 12 % n === 0; }], ['factor of 15', function (n) { return 15 % n === 0; }]],
        [['multiple of 3', function (n) { return n % 3 === 0; }], ['square', isSquare], ['odd', function (n) { return n % 2 === 1; }]],
        [['prime', isPrime], ['multiple of 4', function (n) { return n % 4 === 0; }], ['cube', function (n) { var c = Math.round(Math.cbrt(n)); return c * c * c === n; }]]
      ];
      var set = r.pick(sets), lo = set[1][0].indexOf('factor') === 0 ? 2 : 2, hi = set[1][0].indexOf('factor') === 0 ? 15 : 40;
      var nums = []; while (nums.length < 5) { var n = r.int(lo, hi); if (nums.indexOf(n) < 0) nums.push(n); }
      nums.sort(function (a, b) { return a - b; });
      var key = nums.map(function (n) { return set.map(function (c) { return !!c[1](n); }); });
      return {
        fmt: 'sort', text: 'Put each number in every group it belongs to.', opts: nums.map(String), cats: set.map(function (c) { return c[0] + ' numbers'; }), key: key,
        show: nums.map(function (n, i) { var k = set.filter(function (c, j) { return key[i][j]; }).map(function (c) { return c[0]; }); return n + ': ' + (k.length ? k.join(', ') : 'none'); }).join('; '),
        plan: 'Check each number against each property in turn', working: nums.map(function (n, i) { var k = set.filter(function (c, j) { return key[i][j]; }).map(function (c) { return c[0]; }); return n + ' is ' + (k.length ? k.join(' and ') : 'none of these'); })
      };
    }
  });
  def({
    id: 'fmp_square_prime', tier: 4, title: 'A square and a prime with a total', guess: 0.02,
    gen: function (r) {
      var sols = function (t) { var s = []; for (var a = 1; a * a < t; a++) if (isPrime(t - a * a)) s.push([a * a, t - a * a]); return s; };
      var t, ss; do { t = r.int(15, 45); ss = sols(t); } while (!ss.length);
      return {
        fmt: 'fill', text: 'A square number and a prime number add up to ' + t + '. What could the two numbers be?',
        blanks: [{ label: 'square number' }, { label: 'prime number' }], accept: function (v) { return isSquare(v[0]) && v[0] > 0 && isPrime(v[1]) && v[0] + v[1] === t; }, example: ss[0],
        show: ss.map(function (x) { return x[0] + ' + ' + x[1]; }).join(' or '), plan: 'Try each square number below ' + t + ' and check if what is left is prime',
        working: ['Squares below ' + t + ': ' + [1, 4, 9, 16, 25, 36].filter(function (x) { return x < t; }).join(', '), 'Answers that work: ' + ss.map(function (x) { return x[0] + ' + ' + x[1]; }).join(', ')]
      };
    }
  });

  /* ===================== Fractions, decimals, percentages ===================== */
  def({
    id: 'order_decimals', tier: 2, title: 'Order decimals with different numbers of places', guess: 0.03,
    gen: function (r) {
      var unit = r.pick(['', ' kg', ' m', ' litres']), w = r.int(0, 2), vals = uniqNums([w + r.int(1, 9) / 10, w + r.int(1, 99) / 100, w + r.int(1, 999) / 1000, w + r.int(0, 9) / 100 + 0, w + 1 + r.int(0, 99) / 1000, r.int(1, 9) / 1000]);
      vals = r.shuffle(vals.filter(function (v) { return v > 0; })).slice(0, 5);
      if (vals.length < 4) return this.gen(r);
      var desc = r.chance(0.3), key = ordIdx(vals, desc), s = function (v) { return String(Math.round(v * 1000) / 1000) + unit; };
      return {
        fmt: 'order', text: 'Write these in order, starting with the ' + (desc ? 'largest' : 'smallest') + '.', opts: vals.map(s), key: key, dir: desc ? 'largest' : 'smallest',
        show: key.map(function (i) { return s(vals[i]); }).join(', '), plan: 'Line up the decimal points. Fill gaps with zeros so they all have three decimal places.',
        working: vals.map(function (v) { return s(v) + ' = ' + v.toFixed(3); }).concat(['Order: ' + key.map(function (i) { return s(vals[i]); }).join(', ')])
      };
    }
  });
  def({
    id: 'order_fractions', tier: 4, title: 'Order fractions and mixed numbers', guess: 0.03,
    gen: function (r) {
      var pool = [[1, 2], [3, 4], [2, 3], [5, 6], [3, 5], [7, 10], [5, 8], [3, 8], [2, 5], [4, 5], [6, 5], [7, 4], [5, 3]];
      var mixed = r.chance(0.35);
      if (mixed) pool = pool.filter(function (p) { return p[0] < p[1]; });
      var pick = r.shuffle(pool).slice(0, 4), whole = mixed ? r.int(1, 2) : 0;
      var vals = pick.map(function (p) { return whole + p[0] / p[1]; });
      if (uniqNums(vals).length < 4) return this.gen(r);
      var lab = pick.map(function (p) { return (whole ? whole + ' ' : '') + fr(p[0], p[1]); });
      var key = ordIdx(vals, false);
      return {
        fmt: 'order', text: 'Write these in order, starting with the smallest.', opts: lab, key: key, dir: 'smallest',
        show: key.map(function (i) { return lab[i]; }).join(', '), plan: 'Change them to the same denominator, or compare each with a half and with one',
        working: pick.map(function (p, i) { return lab[i] + ' is about ' + (Math.round(vals[i] * 100) / 100); }).concat(['Order: ' + key.map(function (i) { return lab[i]; }).join(', ')])
      };
    }
  });
  def({
    id: 'tick_frac_benchmark', tier: 3, title: 'Which fractions are greater than...?',
    gen: function (r) {
      var b = r.pick([[1, 2], [2, 3], [3, 4], [1, 4]]), bv = b[0] / b[1], gt = r.chance(0.6);
      var cands = r.shuffle([[3, 8], [5, 8], [7, 12], [5, 12], [3, 5], [4, 5], [7, 10], [3, 10], [5, 6], [1, 3], [2, 9], [7, 9], [9, 16], [11, 20]]).filter(function (c) { return Math.abs(c[0] / c[1] - bv) > 1e-9; }).slice(0, 5);
      var right = []; cands.forEach(function (c, i) { if (gt ? c[0] / c[1] > bv : c[0] / c[1] < bv) right.push(i); });
      if (!right.length || right.length === 5) return this.gen(r);
      return {
        fmt: 'tick', text: 'Tick all the fractions that are ' + (gt ? 'greater' : 'less') + ' than ' + fr(b[0], b[1]) + '.', opts: cands.map(function (c) { return fr(c[0], c[1]); }), right: right,
        show: right.map(function (i) { return fr(cands[i][0], cands[i][1]); }).join(', '), plan: 'Compare each with ' + fr(b[0], b[1]) + ' using a common denominator or a decimal',
        working: cands.map(function (c) { return fr(c[0], c[1]) + ' = ' + (Math.round(c[0] / c[1] * 1000) / 1000) + ' (' + (c[0] / c[1] > bv ? 'greater' : 'less') + ' than ' + (Math.round(bv * 1000) / 1000) + ')'; })
      };
    }
  });
  def({
    id: 'tick_fdp', tier: 3, title: 'Which are equal to this percentage?',
    gen: function (r) {
      var p = r.pick([10, 20, 25, 40, 50, 75, 60]), v = p / 100, opts = [], right = [];
      var eq = r.shuffle([fr(p / U.gcd(p, 100), 100 / U.gcd(p, 100)), fr(p, 100), String(v), fr(p / 10, 10)].filter(function (s) { return s.indexOf('.') < 0 || s === String(v); })).slice(0, 2);
      var ne = r.shuffle([fr(1, p / 10 | 0 || 3), String(p / 10), fr(p, 1000), String(v / 10), fr(100 - p, 100)]).filter(function (s) { return Math.abs(SR.parseNumber(s) - v) > 1e-9; }).slice(0, 3);
      r.shuffle(eq.map(function (s) { return [s, 1]; }).concat(ne.map(function (s) { return [s, 0]; }))).forEach(function (m, i) { if (opts.indexOf(m[0]) >= 0) return; opts.push(m[0]); if (m[1]) right.push(opts.length - 1); });
      return {
        fmt: 'tick', text: 'Tick all the values that are equal to ' + p + '%.', opts: opts, right: right,
        show: right.map(function (i) { return opts[i]; }).join(', '), plan: p + '% means ' + p + ' out of 100. Turn each one into hundredths.',
        working: [p + '% = ' + fr(p, 100) + ' = ' + v].concat(opts.map(function (o) { return o + ' = ' + (Math.round(SR.parseNumber(o) * 1000) / 1000); }))
      };
    }
  });
  def({
    id: 'match_mixed', tier: 3, title: 'Match improper fractions to mixed numbers', guess: 0.03,
    gen: function (r) {
      var d = r.pick([3, 4, 5, 6, 8]), nums = [], w;
      while (nums.length < 3) { var n = r.int(d + 1, d * 4 - 1); if (n % d && nums.indexOf(n) < 0) nums.push(n); }
      var mixed = nums.map(function (n) { return Math.floor(n / d) + ' ' + fr(n % d, d); }), decoy = (Math.floor(nums[0] / d) + 1) + ' ' + fr(nums[0] % d, d);
      var rightOpts = r.shuffle(mixed.concat([decoy])); w = mixed;
      return {
        fmt: 'match', text: 'Match each improper fraction to the mixed number with the same value.', left: nums.map(function (n) { return fr(n, d); }), rightOpts: rightOpts,
        key: nums.map(function (n, i) { return rightOpts.indexOf(w[i]); }), show: nums.map(function (n, i) { return fr(n, d) + ' = ' + w[i]; }).join(', '),
        plan: 'Divide the numerator by ' + d + '. The answer is the whole number and the remainder goes over ' + d, working: nums.map(function (n, i) { return n + ' ÷ ' + d + ' = ' + Math.floor(n / d) + ' remainder ' + (n % d) + ', so ' + fr(n, d) + ' = ' + w[i]; })
      };
    }
  });
  def({
    id: 'fill_equiv_chain', tier: 2, title: 'Missing numbers in equivalent fractions', guess: 0.01,
    gen: function (r) {
      var n = r.int(1, 4), d = r.int(n + 1, 7), k1 = r.int(2, 4), k2 = r.int(5, 8);
      return {
        fmt: 'fill', text: 'Write the missing numbers to make these fractions equivalent.  ' + fr(n, d) + ' = ' + n * k1 + '/?  = ?/' + d * k2,
        blanks: [{ label: 'denominator of the second fraction', answer: d * k1 }, { label: 'numerator of the third fraction', answer: n * k2 }],
        show: fr(n * k1, d * k1) + ' and ' + fr(n * k2, d * k2), plan: 'Whatever you multiply the top by, multiply the bottom by the same',
        working: [n + ' × ' + k1 + ' = ' + n * k1 + ', so ' + d + ' × ' + k1 + ' = ' + d * k1, d + ' × ' + k2 + ' = ' + d * k2 + ', so ' + n + ' × ' + k2 + ' = ' + n * k2]
      };
    }
  });
  def({
    id: 'tick_shaded_fraction', tier: 2, title: 'Which shapes have this fraction shaded?',
    gen: function (r) {
      var f = r.pick([[1, 4], [3, 4], [2, 3], [3, 8], [2, 5], [1, 3]]), opts = [], right = [];
      var shapes = r.shuffle([
        { shape: 'rect', rows: 2, cols: f[1] * 2 / 2 }, { shape: 'circle', n: f[1] * 2 }, { shape: 'rect', rows: 1, cols: f[1] }, { shape: 'circle', n: f[1] }
      ]).slice(0, 2);
      shapes.forEach(function (sh) { var tot = sh.n || sh.rows * sh.cols; sh.k = f[0] * tot / f[1]; sh.ok = 1; });
      var wrong = [{ shape: 'rect', rows: 1, cols: f[1] + 1, k: f[0] }, { shape: 'circle', n: f[1] + 2, k: f[0] }, { shape: 'rect', rows: 2, cols: f[1], k: f[0] }];
      r.shuffle(shapes.concat(r.shuffle(wrong).slice(0, 2))).forEach(function (sh, i) {
        if (!Number.isInteger(sh.k)) return;
        var tot = sh.n || sh.rows * sh.cols, ok = Math.abs(sh.k / tot - f[0] / f[1]) < 1e-9;
        opts.push({ pic: { kind: 'frac', shape: sh.shape, n: sh.n, rows: sh.rows, cols: sh.cols, k: sh.k } }); if (ok) right.push(opts.length - 1);
      });
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'Each shape is split into equal parts. Tick every shape that has ' + fr(f[0], f[1]) + ' shaded.', opts: opts, right: right,
        show: 'The shapes with ' + fr(f[0], f[1]) + ' of their equal parts shaded', plan: 'Count the shaded parts and the total parts. Simplify the fraction.',
        working: ['A shape shows ' + fr(f[0], f[1]) + ' if shaded parts ÷ total parts equals ' + fr(f[0], f[1]) + '.', 'For example ' + fr(f[0] * 2, f[1] * 2) + ' simplifies to ' + fr(f[0], f[1]) + '.']
      };
    }
  });
  def({
    id: 'match_shaded_fraction', tier: 2, title: 'Match the shaded fractions', guess: 0.03,
    gen: function (r) {
      var fs = r.shuffle([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3], [1, 6], [5, 6]]).slice(0, 3);
      var left = fs.map(function (f) { return { pic: { kind: 'frac', shape: 'circle', n: f[1], k: f[0] } }; });
      var rights = fs.map(function (f) { var m = r.pick([2, 3]); return { pic: { kind: 'frac', shape: 'rect', rows: 1, cols: f[1] * m, k: f[0] * m } }; });
      var order = r.shuffle([0, 1, 2]), rightOpts = order.map(function (i) { return rights[i]; });
      return {
        fmt: 'match', text: 'Match each circle to the rectangle that has the same fraction shaded.', left: left, rightOpts: rightOpts, key: fs.map(function (f, i) { return order.indexOf(i); }),
        show: fs.map(function (f) { return fr(f[0], f[1]); }).join(', '), plan: 'Write each as a fraction and simplify', working: fs.map(function (f) { return 'Circle with ' + fr(f[0], f[1]) + ' shaded matches the rectangle showing ' + fr(f[0], f[1]); })
      };
    }
  });
  def({
    id: 'pct_from_table', tier: 3, title: 'What percentage chose this?', guess: 0.01,
    gen: function (r) {
      var total = r.pick([20, 25, 40, 50, 60, 80]), pc = r.pick([10, 15, 20, 25, 30, 35, 40, 45]), k = total * pc / 100;
      if (!Number.isInteger(k)) return this.gen(r);
      var labels = r.shuffle(['Football', 'Swimming', 'Netball', 'Cricket', 'Tennis']).slice(0, 4), vals = [k], left = total - k;
      for (var i = 0; i < 2; i++) { var v = r.int(1, left - (2 - i)); vals.push(v); left -= v; }
      vals.push(left);
      if (vals.some(function (v) { return v <= 0; })) return this.gen(r);
      var idx = r.int(0, 3), sh = r.shuffle(vals.map(function (v, i) { return i; })); var rows = sh.map(function (i, j) { return [labels[j], String(vals[i])]; });
      var target = sh.indexOf(0);
      return {
        fmt: 'fill', text: total + ' children chose their favourite sport. What percentage chose ' + labels[target] + '?', table: { head: ['Sport', 'Children'], rows: rows.concat([['Total', String(total)]]) },
        blanks: [{ label: labels[target], answer: pc, suffix: '%' }], show: pc + '%', plan: 'Write it as a fraction of ' + total + ', then change it to hundredths',
        working: [k + ' out of ' + total + ' = ' + fr(k, total), 'Multiply by ' + (100 / total) + ' to get ' + fr(pc, 100) + ' = ' + pc + '%']
      };
    }
  });

  /* ===================== Money, roman, algebra, statistics ===================== */
  def({
    id: 'tick_two_prices', tier: 3, title: 'Which two items were bought?',
    gen: function (r) {
      var items = r.shuffle(['banana', 'apple', 'pear', 'orange', 'yoghurt', 'muffin']).slice(0, 4), prices = [];
      while (prices.length < 4) { var p = r.int(9, 65); if (prices.indexOf(p) < 0) prices.push(p); }
      var a = r.int(0, 3), b = (a + r.int(1, 3)) % 4, paid = r.pick([100, 200]), change = paid - prices[a] - prices[b];
      var sums = {}; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) sums[prices[i] + prices[j]] = (sums[prices[i] + prices[j]] || 0) + 1;
      if (sums[prices[a] + prices[b]] > 1) return this.gen(r);
      var who = r.name();
      return {
        fmt: 'tick', text: who + ' buys two different pieces of food and pays with a ' + (paid === 100 ? '£1' : '£2') + ' coin. The change is ' + (change >= 100 ? gbp(change) : change + 'p') + '. Tick the two items ' + who + ' buys.',
        table: { head: ['Item', 'Price'], rows: items.map(function (it, i) { return [it, prices[i] + 'p']; }) }, opts: items, right: [a, b],
        show: items[a] + ' and ' + items[b], plan: 'Work out how much was spent, then find two prices that add to it',
        working: [paid + 'p − ' + change + 'p = ' + (paid - change) + 'p spent', prices[a] + 'p + ' + prices[b] + 'p = ' + (paid - change) + 'p']
      };
    }
  });
  function roman(n) { var v = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1], s = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'], o = ''; v.forEach(function (x, i) { while (n >= x) { o += s[i]; n -= x; } }); return o; }
  def({
    id: 'match_roman', tier: 2, title: 'Match Roman numerals to numbers', guess: 0.03,
    gen: function (r) {
      var ns = []; while (ns.length < 3) { var n = r.pick([r.int(10, 99), r.int(100, 999), r.int(1900, 2030)]); if (ns.indexOf(n) < 0) ns.push(n); }
      var decoy = ns[0] + r.pick([10, -10, 1, 40]); var rightOpts = r.shuffle(ns.concat([decoy]).map(String));
      return {
        fmt: 'match', text: 'Match each Roman numeral to its number.', left: ns.map(roman), rightOpts: rightOpts, key: ns.map(function (n) { return rightOpts.indexOf(String(n)); }),
        show: ns.map(function (n) { return roman(n) + ' = ' + n; }).join(', '), plan: 'Split each numeral into thousands, hundreds, tens and ones. A smaller letter before a bigger one is taken away.',
        working: ns.map(function (n) { return roman(n) + ' = ' + n; })
      };
    }
  });
  def({
    id: 'tick_expression', tier: 3, title: 'Pick the expression that fits', guess: 0.25,
    gen: function (r) {
      var k = r.pick(['ticket', 'left']), price = r.int(8, 30), fee = r.int(2, 5), total = r.pick([10, 20, 50]);
      var opts, right;
      if (k === 'ticket') { opts = ['n × ' + price + ' + ' + fee, 'n × ' + fee + ' + ' + price, 'n + ' + fee + ' × ' + price, '(n + ' + price + ') × ' + fee]; right = 0; }
      else { opts = [total + ' − a', 'a − ' + total, total + ' + a', total + ' ÷ a']; right = 0; }
      var o = r.shuffle(opts), ri = o.indexOf(opts[right]);
      return {
        fmt: 'tick', pickOne: true, text: k === 'ticket' ? 'Tickets for a zoo cost £' + price + ' each, and there is one booking charge of £' + fee + '. Which expression gives the total cost, in pounds, for n tickets? Tick one.' : r.name() + ' had £' + total + ' and spent a pounds. Which expression shows the money left? Tick one.',
        opts: o, right: [ri], show: opts[right], plan: k === 'ticket' ? 'The price is for each ticket, the charge is once' : 'Money left is what you had take away what you spent',
        working: [k === 'ticket' ? 'Each ticket is £' + price + ', so n tickets cost n × ' + price + ', then add the £' + fee + ' charge once.' : 'Start with ' + total + ', take away a: ' + total + ' − a']
      };
    }
  });
  def({
    id: 'unk_symbols', tier: 4, title: 'Two shapes, two totals', guess: 0.01,
    gen: function (r) {
      var a = r.int(6, 40), b = r.int(6, 40); if (a === b) return this.gen(r);
      var p = r.int(1, 3), q2 = r.int(1, 3); var t1 = 2 * a + b, t2 = p * a + (p + q2) * b;
      if (p === 2 && p + q2 === 1) return this.gen(r);
      return {
        fmt: 'fill', text: 'A circle and a triangle each stand for a number. Circle + circle + triangle = ' + t1 + '. ' + (p > 1 ? p + ' circles' : 'One circle') + ' + ' + (p + q2) + ' triangles = ' + t2 + '. Work out the value of each shape.',
        blanks: [{ label: 'circle =', answer: a }, { label: 'triangle =', answer: b }], show: 'circle = ' + a + ', triangle = ' + b, plan: 'Compare the two totals to find one shape, then use it to find the other',
        working: ['2 circles + 1 triangle = ' + t1, p + ' circle' + (p > 1 ? 's' : '') + ' + ' + (p + q2) + ' triangles = ' + t2, 'Try values: circle = ' + a + ' gives triangle = ' + t1 + ' − ' + 2 * a + ' = ' + b, 'Check: ' + p + ' × ' + a + ' + ' + (p + q2) + ' × ' + b + ' = ' + t2]
      };
    }
  });
  def({
    id: 'tick_missing_combos', tier: 3, title: 'Find the combinations not yet listed',
    gen: function (r) {
      var cols = r.shuffle(['red', 'blue', 'green', 'yellow', 'white']).slice(0, 4), all = [];
      for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) all.push(cols[i] + ' and ' + cols[j]);
      var missing = r.shuffle(all).slice(0, 2), listed = all.filter(function (x) { return missing.indexOf(x) < 0; });
      var decoys = [cols[0] + ' and ' + cols[0], listed[0].split(' and ').reverse().join(' and ')];
      var opts = r.shuffle(missing.concat(decoys)), right = missing.map(function (m) { return opts.indexOf(m); });
      return {
        fmt: 'tick', text: 'A flag has two different colours, chosen from ' + cols.join(', ') + '. These have been listed: ' + listed.join('; ') + '. Tick the two combinations that are missing.', opts: opts, right: right,
        show: missing.join('; '), plan: 'List them in order: the first colour with each other one, then the second colour with the ones after it',
        working: ['All ' + all.length + ' pairs: ' + all.join('; '), 'Missing: ' + missing.join('; ')]
      };
    }
  });
  def({
    id: 'draw_bar', tier: 2, title: 'Finish a bar chart', guess: 0.01,
    gen: function (r) {
      var labels = r.shuffle(['Walk', 'Car', 'Bus', 'Bike', 'Scooter']).slice(0, 4), step = r.pick([2, 5]), vals = labels.map(function () { return step * r.int(1, 8); });
      var total = vals.reduce(function (a, b) { return a + b; }, 0), miss = r.int(0, 3), given = vals.map(function (v, i) { return i === miss ? null : v; });
      return {
        fmt: 'draw', text: total + ' children said how they travel to school. The chart shows all but one group. Draw the missing bar.', table: { head: labels, rows: [labels.map(function (l, i) { return i === miss ? '?' : String(vals[i]); })] },
        draw: { mode: 'bars', labels: labels, given: given, max: step * 10, step: step, key: vals }, show: labels[miss] + ': ' + vals[miss],
        plan: 'Add up the bars you know and take the total away from ' + total, working: [total + ' − (' + given.filter(function (g) { return g !== null; }).join(' + ') + ') = ' + vals[miss]]
      };
    }
  });
  def({
    id: 'tick_table_true', tier: 3, title: 'True statements from a table',
    gen: function (r) {
      var animals = r.shuffle(['lion', 'zebra', 'giraffe', 'camel', 'rhino']).slice(0, 4), mass = animals.map(function () { return r.int(15, 95) * 10; });
      var opts = [], right = [];
      var hi = ordIdx(mass, true)[0], lo = ordIdx(mass, false)[0];
      var st = [
        ['The ' + animals[hi] + ' is the heaviest.', true], ['The ' + animals[lo] + ' is the heaviest.', false],
        ['The ' + animals[0] + ' and the ' + animals[1] + ' together weigh ' + num(mass[0] + mass[1]) + ' kg.', true],
        ['The ' + animals[2] + ' is ' + Math.abs(mass[2] - mass[3]) + ' kg ' + (mass[2] > mass[3] ? 'heavier' : 'lighter') + ' than the ' + animals[3] + '.', true],
        ['The ' + animals[2] + ' is ' + (Math.abs(mass[2] - mass[3]) + 100) + ' kg ' + (mass[2] > mass[3] ? 'heavier' : 'lighter') + ' than the ' + animals[3] + '.', false],
        ['Two animals weigh more than ' + num(Math.max.apply(null, mass) + 10) + ' kg.', false]
      ];
      r.shuffle(st).slice(0, 4).forEach(function (x) { opts.push(x[0]); if (x[1]) right.push(opts.length - 1); });
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'The table shows the masses of four animals. Tick all the statements that are true.', table: { head: ['Animal', 'Mass (kg)'], rows: animals.map(function (a, i) { return [a, num(mass[i])]; }) },
        opts: opts, right: right, show: right.map(function (i) { return opts[i]; }).join(' '), plan: 'Check each statement against the table, one at a time',
        working: opts.map(function (o, i) { return (right.indexOf(i) >= 0 ? 'True: ' : 'False: ') + o; })
      };
    }
  });
  def({
    id: 'draw_pie', tier: 3, title: 'Finish a pie chart', guess: 0.02,
    gen: function (r) {
      var n = 20, pc = r.pick([15, 20, 25, 30, 35, 40]), k = pc / 5, given = []; for (var i = 0; i < r.int(4, 8); i++) given.push(i);
      var left = n - given.length; if (k > left) return this.gen(r);
      var thing = r.pick(['chose swimming', 'walk to school', 'have a pet cat']);
      return {
        fmt: 'draw', text: 'This pie chart is split into 20 equal parts. Some parts are already used for other answers. ' + pc + '% of the children ' + thing + '. Shade the right number of parts for them.',
        draw: { mode: 'sectors', n: n, given: given, count: k, hint: 'Each part is 5%. Tap the parts to shade them.' }, show: k + ' parts (' + pc + '% ÷ 5% = ' + k + ')',
        plan: 'Each of the 20 parts is 100% ÷ 20 = 5%', working: ['100% ÷ 20 = 5% per part', pc + '% ÷ 5% = ' + k + ' parts']
      };
    }
  });
})();
