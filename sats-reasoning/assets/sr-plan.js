/* SATs Reasoning Practice: the plan builder.
 * Instead of picking from choices, he builds the calculation himself. Numbers come from tapping them in the
 * question or from the keys. The toolkit never changes, so it gives nothing away. "Then" starts the next step
 * and "line ↑" uses the result of the line before. The app works out whether his plan reaches the answer,
 * but never shows him a result: the calculating is still his. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var P = SR.plan = {};

  /* ---------- numbers in the question ---------- */
  /* times (14:45), money (£3.50), fractions (3/4), percentages (25%) and plain numbers (1,250 or 7.5) */
  var NUM_RE = /(\d{1,2}:\d{2})(?:\s?([ap])\.?m\b\.?)?|£?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?:\/(\d+))?(%)?/g;
  P.tokenise = function (text) {
    var out = [], m, last = 0;
    text = String(text);
    NUM_RE.lastIndex = 0;
    while ((m = NUM_RE.exec(text))) {
      if (m.index > last) out.push({ text: text.slice(last, m.index) });
      var raw = m[0], v;
      if (m[1]) {
        var hm = m[1].split(':'), hr = +hm[0];
        if (m[2] === 'p' && hr < 12) hr += 12; else if (m[2] === 'a' && hr === 12) hr = 0;
        v = hr * 60 + +hm[1]; raw = m[0]; out.push({ num: { v: v, s: m[0], time: true } });
      }
      else {
        var whole = +m[3].replace(/,/g, '');
        v = m[4] ? +(m[3].replace(/,/g, '') + '.' + m[4]) : whole;
        if (m[5] && !m[4]) v = whole / +m[5];
        if (m[6]) v = v / 100;
        out.push({ num: { v: v, s: raw.replace(/^£/, raw.charAt(0) === '£' ? '£' : ''), pct: !!m[6], frac: !!m[5] } });
      }
      last = m.index + raw.length;
    }
    if (last < text.length) out.push({ text: text.slice(last) });
    return out;
  };
  /* Every number he can read in the question counts as his to type, not only the value a tap gives.
     A tap on 1/4 gives 0.25, on 20% gives 0.2, on 07:45 gives minutes since midnight, but he may fairly
     work with the 1 and the 4, the 20, or the 7 and the 45. Words count too: "two", "double", "a quarter".
     Typing the bare answer is still caught by judge, which refuses a plan whose numbers are only the answer, 0 and 1. */
  var WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100, thousand: 1000, million: 1000000,
    half: 2, halves: 2, halve: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fifth: 5, fifths: 5, sixth: 6, sixths: 6,
    eighth: 8, eighths: 8, tenth: 10, tenths: 10, hundredth: 100, hundredths: 100,
    twice: 2, double: 2, doubled: 2, triple: 3, treble: 3, dozen: 12 };
  function readable(t, vs) {
    var n = t.num, raw = String(n.s).replace(/^£/, '').replace(/,/g, '');
    vs.push(n.v);
    if (n.frac) raw.split('/').forEach(function (p) { var v = parseFloat(p); if (isFinite(v)) vs.push(v); });
    if (n.pct) { var pv = parseFloat(raw); if (isFinite(pv)) vs.push(pv); }
    if (n.time) { var hm = /(\d{1,2}):(\d{2})/.exec(raw); if (hm) { vs.push(+hm[1], +hm[2]); if (/p/i.test(raw) && +hm[1] < 12) vs.push(+hm[1] + 12); } }
    if (/^£/.test(String(n.s)) && /\./.test(raw)) vs.push(Math.round(n.v * 100));
  }
  function words(text, vs) { (String(text).toLowerCase().match(/[a-z]+/g) || []).forEach(function (w) { if (WORDS[w]) vs.push(WORDS[w]); }); }
  P.questionNumbers = function (q) {
    var vs = [];
    String(q.text).split('\n').forEach(function (l) { P.tokenise(l).forEach(function (t) { if (t.num) readable(t, vs); }); });
    words(q.text, vs);
    return vs.concat(P.dataNumbers(q));
  };
  /* numbers he reads off a table or chart: he types these on the keys, and they count as from the question */
  P.dataNumbers = function (q) {
    var vs = [];
    function walk(x) {
      if (x == null) return;
      if (typeof x === 'number') { if (isFinite(x)) vs.push(x); return; }
      if (typeof x === 'string') { P.tokenise(x).forEach(function (t) { if (t.num) readable(t, vs); }); return; }
      if (Array.isArray(x)) return x.forEach(walk);
      if (typeof x === 'object') Object.keys(x).forEach(function (k) { if (k !== 'max' && k !== 'step' && k !== 'scale') walk(x[k]); });
    }
    ['table', 'bars', 'line', 'pie'].forEach(function (k) { walk(q[k]); });
    /* a pictogram row is read as its value: symbols times the key, plus half a key for a half symbol */
    if (q.pict && q.pict.rows) { vs.push(q.pict.key); q.pict.rows.forEach(function (r) { vs.push(r.n * q.pict.key + (r.half ? q.pict.key / 2 : 0)); }); }
    return vs;
  };

  /* ---------- can this question be planned as a calculation? ---------- */
  var OP_LINE = /\d[^=]*[×÷+−\-*][^=]*=/;
  /* families whose answer is reasoned out or read off, not calculated */
  P.NO = { stats_pictogram: 1, num_digit_value: 1, alg_balance: 1, frac_divide: 1, num_rounding_limits: 1, logic_digit_clue: 1, read_scale: 1, frac_last_container: 1 };
  P.planable = function (q, tid) {
    if (!q || q.fmt || q.estimate || (tid && P.NO[tid])) return false;
    if (typeof q.answer !== 'number' || !isFinite(q.answer)) return false;
    var w = q.working || [];
    return w.some(function (l) { return OP_LINE.test(String(l).replace(/(\d)\/(\d)/g, '$1 $2')); });
  };

  /* ---------- evaluating his plan ---------- */
  /* a line is a list of tokens: {k:'n', v, s, src}, {k:'op', v:'+'|'−'|'×'|'÷'|'of'}, {k:'(' }, {k:')'}, {k:'ref'}, {k:'%'}, {k:'round', v:'up'|'down'} */
  function evalLine(toks, prev, values) {
    var i = 0, round = null;
    if (toks.length && toks[toks.length - 1].k === 'round') { round = toks[toks.length - 1].v; toks = toks.slice(0, -1); }
    function peek() { return toks[i]; }
    function atom() {
      var t = toks[i++];
      if (!t) throw new Error('end');
      var v;
      if (t.k === 'n') v = t.v;
      else if (t.k === 'ref') { var rv = t.n !== undefined && values ? values[t.n] : prev; if (rv === null || rv === undefined) throw new Error('ref'); v = rv; }
      else if (t.k === '(') { v = expr(); if (!toks[i] || toks[i].k !== ')') throw new Error('paren'); i++; }
      else if (t.k === 'op' && t.v === '−') v = -atom();
      else throw new Error('atom');
      while (peek() && peek().k === '%') { i++; v = v / 100; }
      return v;
    }
    function term() {
      var v = atom();
      while (peek() && peek().k === 'op' && (peek().v === '×' || peek().v === '÷' || peek().v === 'of')) {
        var o = toks[i++].v, r = atom();
        if (o === '÷') { if (r === 0) throw new Error('div0'); v = v / r; } else v = v * r;
      }
      return v;
    }
    function expr() {
      var v = term();
      while (peek() && peek().k === 'op' && (peek().v === '+' || peek().v === '−')) { var o = toks[i++].v, r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    }
    var v = expr();
    if (i !== toks.length) throw new Error('trailing');
    if (round === 'up') v = Math.ceil(v - 1e-9); else if (round === 'down') v = Math.floor(v + 1e-9);
    return v;
  }
  /* returns { ok, value, problem } without ever exposing the value to the screen */
  P.evaluate = function (lines) {
    var prev = null, values = [];
    lines = lines.filter(function (l) { return l.length; });
    if (!lines.length) return { problem: 'empty' };
    for (var j = 0; j < lines.length; j++) {
      try { prev = evalLine(lines[j], prev, values); values.push(prev); } catch (e) { return { problem: e.message === 'ref' ? 'ref' : 'unfinished', line: j }; }
    }
    return { value: prev, values: values };
  };
  function close(a, b) { return Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-9); }
  P.reaches = function (q, value) {
    if (typeof value !== 'number' || !isFinite(value)) return false;
    var a = q.answer;
    if (close(value, a)) return true;
    if (q.money && close(value, a * 100)) return true;          /* worked in pence */
    if (q.type === 'time' && close(((value % 1440) + 1440) % 1440, a % 1440)) return true;
    return false;
  };
  /* A plan must be a calculation: at least one sign and one number from the question,
     and it must not just type in the answer it was meant to find. */
  P.judge = function (q, lines) {
    var all = [].concat.apply([], lines), qn = P.questionNumbers(q);
    if (!all.length) return { problem: 'empty' };
    if (!all.some(function (t) { return t.k === 'op' || t.k === 'round'; })) return { problem: 'nosign' };
    if (qn.length && !all.some(function (t) { return t.k === 'n' && (t.src === 'q' || qn.some(function (x) { return close(x, t.v); })); })) return { problem: 'noquestion' };
    var typedAnswer = all.some(function (t) { return t.k === 'n' && t.src === 'k' && P.reaches(q, t.v) && !qn.some(function (x) { return close(x, t.v); }); });
    if (typedAnswer) return { problem: 'answer' };
    /* the answer can also turn up among the question's own numbers by chance: "40 × 1" is still not a plan */
    var ns = all.filter(function (t) { return t.k === 'n'; });
    if (ns.some(function (t) { return P.reaches(q, t.v); }) && ns.every(function (t) { return P.reaches(q, t.v) || t.v === 0 || t.v === 1; })) return { problem: 'answer' };
    var r = P.evaluate(lines);
    if (r.problem) return r;
    /* any line may land on the answer: a plan can be built in a different order, or end with a check line */
    return { ok: r.values.some(function (v) { return P.reaches(q, v); }) };
  };
  P.say = {
    empty: 'Build your calculation first.',
    nosign: 'A plan needs a sign: what do you do with the numbers?',
    noquestion: 'Use at least one number from the question. Tap it in the question, or type it if it is in a table or chart.',
    answer: 'That is typing in the answer. Show the calculation that gets there.',
    ref: '“line ↑” uses the line before, so it cannot go in the first line.',
    unfinished: 'One of your lines is not finished. Check the signs and brackets.'
  };
  P.text = function (lines) {
    return lines.filter(function (l) { return l.length; }).map(function (l) {
      return l.map(function (t) {
        if (t.k === 'n') return t.s; if (t.k === 'ref') return t.n !== undefined ? '[line ' + (t.n + 1) + ']' : '[line above]'; if (t.k === 'round') return '→ round ' + t.v;
        if (t.k === '%') return '%'; return t.k === 'op' ? t.v : t.k;
      }).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ %/g, '%');
    }).join('  then  ');
  };

  /* ---------- the builder on screen ---------- */
  P.ui = function (q, h, rich, onChange) {
    var lines = [[]], typing = null, tape = h('div', { class: 'sr-tape', 'aria-live': 'polite' });
    function cur() { return lines[lines.length - 1]; }
    function changed() { draw(); if (onChange) onChange(); }
    function pushTok(t) { typing = null; cur().push(t); changed(); }
    function digit(d) {
      var line = cur(), last = line[line.length - 1];
      if (typing && last === typing) {
        if ((d === '.' && /[.:]/.test(typing.s)) || (d === ':' && /[.:]/.test(typing.s))) return;
        typing.s += d;
      } else {
        if (last && (last.k === 'n' || last.k === ')' || last.k === 'ref' || last.k === '%')) return flash('Add a sign before the next number.');
        typing = { k: 'n', s: d === '.' ? '0.' : d, src: 'k' }; line.push(typing);
      }
      typing.v = /:/.test(typing.s) ? (function (p) { return +p[0] * 60 + (+p[1] || 0); })(typing.s.split(':')) : parseFloat(typing.s) || 0;
      changed();
    }
    function addNum(n) {
      var line = cur(), last = line[line.length - 1];
      if (last && (last.k === 'n' || last.k === ')' || last.k === 'ref' || last.k === '%')) return flash('Add a sign before the next number.');
      pushTok({ k: 'n', v: n.v, s: n.s, src: 'q' });
    }
    var note = h('p', { class: 'sr-plan-note' });
    function flash(t) { note.textContent = t; note.classList.remove('on'); void note.offsetWidth; note.classList.add('on'); }
    function key(label, fn, cls) { var b = h('button', { class: 'sr-pk ' + (cls || ''), type: 'button' }, label); b.addEventListener('click', function () { note.textContent = ''; fn(); }); return b; }
    function op(v) { return function () { var l = cur(); var last = l[l.length - 1]; if (!last && v !== '−') return flash('Start with a number.'); if (last && last.k === 'op' && v !== '−') { l.pop(); } pushTok({ k: 'op', v: v }); }; }
    /* the answer of any earlier line can be used again: tap its number, or use line ↑ for the one just above */
    function useLine(ix) {
      var l = cur(), last = l[l.length - 1];
      if (last && (last.k === 'n' || last.k === ')' || last.k === 'ref' || last.k === '%')) return flash('Add a sign first.');
      pushTok({ k: 'ref', n: ix === lines.length - 2 ? undefined : ix });
    }
    function draw() {
      tape.innerHTML = '';
      lines.forEach(function (l, i) {
        var done = i < lines.length - 1 && l.length > 0, lab = (i < 9 ? '0' : '') + (i + 1);
        var nEl = done ? h('button', { class: 'sr-n sr-nref', type: 'button', 'aria-label': 'Use the answer of line ' + (i + 1) }, lab) : h('span', { class: 'sr-n' }, lab);
        if (done) nEl.addEventListener('click', (function (ix) { return function () { useLine(ix); }; })(i));
        var row = h('div', { class: 'sr-tline' + (i === lines.length - 1 ? ' now' : '') }, nEl);
        var body = h('span', { class: 'sr-tbody' });
        l.forEach(function (t) {
          if (t.k === 'n') body.appendChild(h('span', { class: 'sr-tk-n' + (t.src === 'q' ? ' q' : '') }, rich(t.s)));
          else if (t.k === 'ref') body.appendChild(h('span', { class: 'sr-tk-ref' }, 'line ' + (t.n !== undefined ? t.n + 1 : i)));
          else if (t.k === 'round') body.appendChild(h('span', { class: 'sr-tk-ref' }, 'round ' + t.v));
          else body.appendChild(h('span', { class: 'sr-tk-op' }, t.k === 'op' ? t.v : t.k));
        });
        if (i === lines.length - 1) body.appendChild(h('span', { class: 'sr-cur', 'aria-hidden': 'true' }, '█'));
        if (!l.length && i === lines.length - 1) body.insertBefore(h('span', { class: 'sr-tk-ph' }, i ? 'next step…' : 'tap a number in the question'), body.firstChild);
        row.appendChild(body); tape.appendChild(row);
      });
    }
    var pad = h('div', { class: 'sr-keys' },
      key('7', function () { digit('7'); }), key('8', function () { digit('8'); }), key('9', function () { digit('9'); }), key('÷', op('÷'), 'op'),
      key('4', function () { digit('4'); }), key('5', function () { digit('5'); }), key('6', function () { digit('6'); }), key('×', op('×'), 'op'),
      key('1', function () { digit('1'); }), key('2', function () { digit('2'); }), key('3', function () { digit('3'); }), key('−', op('−'), 'op'),
      key('0', function () { digit('0'); }), key('.', function () { digit('.'); }), key(':', function () { digit(':'); }), key('+', op('+'), 'op'),
      key('(', function () { var l = cur(), last = l[l.length - 1]; if (last && (last.k === 'n' || last.k === ')' || last.k === 'ref')) return flash('Add a sign before a bracket.'); pushTok({ k: '(' }); }, 'op'),
      key(')', function () { pushTok({ k: ')' }); }, 'op'),
      key('of', op('of'), 'op'),
      key('%', function () { var l = cur(), last = l[l.length - 1]; if (!last || last.k !== 'n') return flash('% goes straight after a number.'); pushTok({ k: '%' }); }, 'op'),
      key('line ↑', function () { if (lines.length < 2) return flash('Use this on a later line: it means the result of the line above.'); var l = cur(), last = l[l.length - 1]; if (last && (last.k === 'n' || last.k === ')' || last.k === 'ref')) return flash('Add a sign first.'); pushTok({ k: 'ref' }); }, 'wide'),
      key('round up', function () { if (!cur().length) return flash('Round a line once it has a calculation in it.'); pushTok({ k: 'round', v: 'up' }); }, 'wide'),
      key('⌫', function () { var l = cur(); if (typing && l[l.length - 1] === typing && typing.s.length > 1) { typing.s = typing.s.slice(0, -1); typing.v = parseFloat(typing.s) || 0; return changed(); } if (l.length) { l.pop(); typing = null; return changed(); } if (lines.length > 1) { lines.pop(); typing = null; changed(); } }, 'op'),
      key('round down', function () { if (!cur().length) return flash('Round a line once it has a calculation in it.'); pushTok({ k: 'round', v: 'down' }); }, 'wide'),
      key('Then ↵', function () { if (!cur().length) return flash('Finish this line first.'); typing = null; lines.push([]); changed(); }, 'then'),
      key('Clear', function () { lines = [[]]; typing = null; changed(); }, 'clear'));
    draw();
    var el = h('div', { class: 'sr-planner' },
      h('ol', { class: 'sr-plan-how' },
        h('li', null, 'Tap the numbers you need in the question.'),
        h('li', null, 'Use the keys for signs and any other numbers, like 60 or 100.'),
        h('li', null, 'Tap Then ↵ to start the next step. “line ↑” means the result of the line above. Tap an earlier line’s number to use its answer.')),
      tape, note, pad);
    return {
      el: el,
      lines: function () { return lines.map(function (l) { return l.slice(); }); },
      set: function (ls) { lines = ls.map(function (l) { return l.slice(); }); if (!lines.length) lines = [[]]; typing = null; draw(); },
      addNum: addNum,
      flash: flash,
      lock: function () { Array.prototype.forEach.call(pad.querySelectorAll('button'), function (b) { b.disabled = true; }); el.classList.add('locked'); var c = tape.querySelector('.sr-cur'); if (c) c.remove(); var ph = tape.querySelector('.sr-tk-ph'); if (ph) ph.remove(); }
    };
  };
  /* the question text with every number turned into a button that drops it into the plan */
  P.questionText = function (q, h, rich, onNum) {
    return String(q.text).split('\n').map(function (line) {
      var p = h('p', null);
      P.tokenise(line).forEach(function (t) {
        if (t.text) p.appendChild(rich(t.text));
        else {
          var b = h('button', { class: 'sr-qnum', type: 'button', 'aria-label': 'Use ' + t.num.s }, rich(t.num.s));
          b.addEventListener('click', function () { onNum(t.num, b); });
          p.appendChild(b);
        }
      });
      return p;
    });
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
