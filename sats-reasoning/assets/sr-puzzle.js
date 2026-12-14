/* SATs Reasoning Practice: the two puzzles inside a graduation mission.
 * Fuse board: put number chips into a 3 by 3 board so every row and column adds up to its target. Any board that
 *   adds up is accepted, so there is more than one right way to fill it.
 * Reactor code: find the rule in a number sequence and key in the next three terms.
 * Both get harder with the tier: whole numbers, then multiples, then decimals, then two-step rules. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var P = SR.puzzle = {};

  function r2(x) { return Math.round(x * 100) / 100; }
  function show(x) { var s = String(r2(x)); return s; }

  /* ---------- fuse board ---------- */
  P.grid = function (r, tier) {
    var t = Math.max(1, Math.min(5, tier)), n = 3, vals = [], i;
    var pickV = {
      1: function () { return r.int(1, 9); },
      2: function () { return r.step(10, 45, 5); },
      3: function () { return r.step(5, 95, 5) / 10; },
      4: function () { return r.int(12, 98) / 10; },
      5: function () { return r.int(105, 985) / 100; }
    }[t];
    for (i = 0; i < n * n; i++) vals.push(r2(pickV()));
    var rows = [0, 1, 2].map(function (a) { return r2(vals[a * 3] + vals[a * 3 + 1] + vals[a * 3 + 2]); });
    var cols = [0, 1, 2].map(function (b) { return r2(vals[b] + vals[3 + b] + vals[6 + b]); });
    var miss = [0, 4, 4, 5, 6, 6][t];
    /* hide cells so that no row or column is left with more than two blanks, which keeps it solvable by reasoning */
    var hidden, tries = 0;
    do {
      var order = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]), rc = [0, 0, 0], cc = [0, 0, 0]; hidden = [];
      order.forEach(function (c) { if (hidden.length >= miss) return; var a = Math.floor(c / 3), b = c % 3; if (rc[a] >= 2 || cc[b] >= 2) return; hidden.push(c); rc[a]++; cc[b]++; });
    } while (hidden.length < miss && ++tries < 200);
    return { n: n, vals: vals, hidden: hidden.sort(function (a, b) { return a - b; }), rows: rows, cols: cols, chips: r.shuffle(hidden.map(function (c) { return vals[c]; })) };
  };
  P.gridOK = function (g, placed) {         /* placed: cell index -> value, for the hidden cells */
    var v = g.vals.map(function (x, i) { return g.hidden.indexOf(i) >= 0 ? placed[i] : x; });
    if (v.some(function (x) { return typeof x !== 'number'; })) return { ok: false, rows: [0, 0, 0], cols: [0, 0, 0] };
    var rows = [0, 1, 2].map(function (a) { return Math.abs(r2(v[a * 3] + v[a * 3 + 1] + v[a * 3 + 2]) - g.rows[a]) < 1e-6; });
    var cols = [0, 1, 2].map(function (b) { return Math.abs(r2(v[b] + v[3 + b] + v[6 + b]) - g.cols[b]) < 1e-6; });
    return { ok: rows.every(Boolean) && cols.every(Boolean), rows: rows, cols: cols };
  };

  /* ---------- reactor code ---------- */
  P.code = function (r, tier) {
    var t = Math.max(1, Math.min(5, tier)), a, d, f, seq = [], rule, i, k;
    var kind = r.pick({ 1: ['add', 'add', 'sub'], 2: ['add', 'sub', 'double', 'add'], 3: ['dec', 'sq', 'sub', 'tri', 'double'], 4: ['dec', 'two', 'half', 'sq', 'tri'], 5: ['two', 'dec2', 'sqm', 'alt', 'two'] }[t]);
    var len = 8;
    if (kind === 'add') { d = t === 1 ? r.int(3, 9) : r.int(12, 45); a = r.int(2, 30); for (i = 0; i < len; i++) seq.push(a + d * i); rule = 'adds ' + d + ' each time'; }
    else if (kind === 'sub') { d = t === 1 ? r.int(2, 8) : r.int(11, 38); a = d * 9 + r.int(5, 40); for (i = 0; i < len; i++) seq.push(a - d * i); rule = 'takes away ' + d + ' each time'; }
    else if (kind === 'double') { a = r.int(2, 9) * (t >= 3 ? 5 : 1); for (i = 0; i < len; i++) seq.push(a * Math.pow(2, i)); rule = 'doubles each time'; len = 7; seq = seq.slice(0, 7); }
    else if (kind === 'half') { a = r.pick([640, 1280, 960, 2560]); for (i = 0; i < len; i++) seq.push(a / Math.pow(2, i)); rule = 'halves each time'; }
    else if (kind === 'dec') { d = r.pick([.25, .5, .75, 1.5, 0.2, 0.3]); a = r.int(1, 9); for (i = 0; i < len; i++) seq.push(r2(a + d * i)); rule = 'adds ' + show(d) + ' each time'; }
    else if (kind === 'dec2') { d = r.pick([.35, .45, .15, .65, .85]); a = r.int(12, 25) / 10 + 4; for (i = 0; i < len; i++) seq.push(r2(a + d * i)); rule = 'adds ' + show(d) + ' each time'; }
    else if (kind === 'sq') { k = r.int(1, 4); for (i = 0; i < len; i++) seq.push((i + k) * (i + k)); rule = 'the square numbers, ' + k + ' × ' + k + ', ' + (k + 1) + ' × ' + (k + 1) + ' and so on'; }
    else if (kind === 'sqm') { k = r.int(1, 3); for (i = 0; i < len; i++) seq.push((i + k) * (i + k) - 1); rule = 'square numbers, each one less'; }
    else if (kind === 'tri') { k = r.int(0, 2); for (i = 0; i < len; i++) { var m = i + 1 + k; seq.push(m * (m + 1) / 2); } rule = 'the gaps grow by 1 each time (triangle numbers)'; }
    else if (kind === 'two') { f = r.pick([[2, 1, 'doubles, then adds 1'], [2, -1, 'doubles, then takes away 1'], [3, -2, 'times 3, then takes away 2'], [3, 1, 'times 3, then adds 1']]); a = r.int(2, 4); seq.push(a); for (i = 1; i < 7; i++) seq.push(seq[i - 1] * f[0] + f[1]); len = 7; rule = f[2]; }
    else if (kind === 'alt') { var d1 = r.int(3, 9), d2 = r.int(2, 6); a = r.int(10, 40); seq.push(a); for (i = 1; i < 8; i++) seq.push(seq[i - 1] + (i % 2 ? d1 : -d2)); rule = 'adds ' + d1 + ', then takes away ' + d2 + ', over and over'; }
    var shown = seq.slice(0, len - 3);
    return { shown: shown, next: seq.slice(len - 3), kind: kind, rule: rule, gaps: shown.slice(1).map(function (x, j) { return r2(x - shown[j]); }) };
  };

  /* ---------- the screens ---------- */
  P.run = function (host, cfg, done) {
    var h = cfg.h, r = SR.rng(cfg.seed || Math.floor(Math.random() * 1e9)), snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    var wrap = h('div', { class: 'sr-puz' });
    host.appendChild(wrap);
    if (cfg.kind === 'code') return codeLock(); return fuse();

    function fuse() {
      var g = P.grid(r, cfg.tier), placed = {}, held = null, chipEls = [];
      var board = h('div', { class: 'sr-fuse' }), tray = h('div', { class: 'sr-chips-tray' }), note = h('p', { class: 'sr-plan-note' });
      wrap.appendChild(h('p', { class: 'sr-kicker' }, 'Fuse board'));
      wrap.appendChild(h('p', null, 'Each row and column must add up to the number beside it. Tap a chip, then tap a gap. Tap a chip on the board to take it back. Any board that adds up works.'));
      wrap.appendChild(board); wrap.appendChild(h('p', { class: 'sr-label' }, 'Spare chips')); wrap.appendChild(tray); wrap.appendChild(note);
      function draw() {
        board.innerHTML = '';
        var res = P.gridOK(g, placed);
        for (var a = 0; a < 3; a++) {
          for (var b = 0; b < 3; b++) {
            var c = a * 3 + b, isHid = g.hidden.indexOf(c) >= 0, el;
            if (!isHid) el = h('div', { class: 'sr-fcell given' }, show(g.vals[c]));
            else {
              el = h('button', { class: 'sr-fcell gap' + (placed[c] !== undefined ? ' full' : ''), type: 'button', 'aria-label': 'Gap ' + (c + 1) }, placed[c] !== undefined ? show(placed[c]) : '');
              (function (cell) { el.addEventListener('click', function () { tapCell(cell); }); })(c);
            }
            board.appendChild(el);
          }
          var rowNow = 0; for (var q = 0; q < 3; q++) { var cc = a * 3 + q; rowNow += g.hidden.indexOf(cc) >= 0 ? (placed[cc] || 0) : g.vals[cc]; }
          board.appendChild(h('div', { class: 'sr-ftarget' + (res.rows[a] === true ? ' ok' : '') }, h('span', null, '= ' + show(g.rows[a])), h('small', null, 'now ' + show(rowNow))));
        }
        for (var b2 = 0; b2 < 3; b2++) {
          var colNow = 0; for (var q2 = 0; q2 < 3; q2++) { var c2 = q2 * 3 + b2; colNow += g.hidden.indexOf(c2) >= 0 ? (placed[c2] || 0) : g.vals[c2]; }
          board.appendChild(h('div', { class: 'sr-ftarget' + (res.cols[b2] === true ? ' ok' : '') }, h('span', null, '= ' + show(g.cols[b2])), h('small', null, 'now ' + show(colNow))));
        }
        board.appendChild(h('div', { class: 'sr-fcorner' }));
        tray.innerHTML = ''; chipEls = [];
        var used = {}; Object.keys(placed).forEach(function (k) { used[k] = placed[k]; });
        var left = g.chips.slice();
        Object.keys(used).forEach(function (k) { var ix = left.indexOf(used[k]); if (ix >= 0) left.splice(ix, 1); });
        left.forEach(function (v, i) { var chip = h('button', { class: 'sr-chip-n' + (held === i ? ' held' : ''), type: 'button' }, show(v)); chip.addEventListener('click', function () { held = held === i ? null : i; heldVal = held === null ? null : v; draw(); }); tray.appendChild(chip); });
        if (!left.length && !res.ok) note.textContent = 'Every chip is down, but a row or column is off. Swap some around.'; else if (left.length) note.textContent = '';
        if (res.ok && !won) win();
      }
      var heldVal = null, won = false;
      function tapCell(c) {
        if (won) return;
        if (placed[c] !== undefined) { delete placed[c]; held = null; heldVal = null; snd('tap'); return draw(); }
        if (held === null) { note.textContent = 'Tap a chip first.'; return; }
        placed[c] = heldVal; held = null; heldVal = null; snd('pickup'); draw();
      }
      function win() {
        won = true; snd('unlock'); note.textContent = '';
        wrap.appendChild(h('p', { class: 'sr-planok' }, 'Power restored. Every line adds up.'));
        var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Carry on'); go.addEventListener('click', function () { done({ win: true }); }); wrap.appendChild(go);
      }
      draw();
      return { grid: g, place: function (p) { placed = p; draw(); }, state: function () { return { placed: placed, won: won }; } };
    }

    function codeLock() {
      var c = P.code(r, cfg.tier), tries = 0, won = false;
      wrap.appendChild(h('p', { class: 'sr-kicker' }, 'Reactor code'));
      wrap.appendChild(h('p', null, 'The lock shows a run of numbers. Find the rule, then key in the next three.'));
      wrap.appendChild(h('div', { class: 'sr-seq' }, c.shown.map(function (x) { return h('span', { class: 'sr-seqn' }, show(x)); }), h('span', { class: 'sr-seqn q' }, '?'), h('span', { class: 'sr-seqn q' }, '?'), h('span', { class: 'sr-seqn q' }, '?')));
      var inputs = [0, 1, 2].map(function (i) { return h('input', { class: 'sr-input sr-seqin', type: 'text', inputmode: 'decimal', 'aria-label': 'Next number ' + (i + 1), autocomplete: 'off' }); });
      wrap.appendChild(h('div', { class: 'sr-seqrow' }, inputs));
      var note = h('p', { class: 'sr-plan-note' }), hintEl = h('p', { class: 'sr-sub' });
      var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Try the code');
      var hint = h('button', { class: 'sr-btn', type: 'button' }, 'Show the gaps');
      wrap.appendChild(h('div', { class: 'sr-row' }, go, hint)); wrap.appendChild(note); wrap.appendChild(hintEl);
      hint.addEventListener('click', function () { hintEl.textContent = 'The gaps between the numbers: ' + c.gaps.map(show).join(', ') + '.'; snd('tap'); });
      go.addEventListener('click', function () {
        if (won) return done({ win: true });
        var ok = inputs.every(function (inp, i) { return SR.check(inp.value, { answer: c.next[i] }); });
        if (ok) { won = true; snd('unlock'); note.textContent = 'Code accepted. The rule was: it ' + c.rule + '.'; go.textContent = 'Carry on'; hint.remove(); }
        else { tries++; snd('bad'); note.textContent = tries > 1 ? 'Not yet. Look at how far each number is from the one before.' : 'The lock stays shut. Check the rule against every number.'; }
      });
      return { code: c };
    }
  };
})();
