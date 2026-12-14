/* SATs Reasoning Practice: core engine.
 * Seeded random generation, answer checking, distractors, mastery and
 * question selection. No DOM access here, so it can be tested in Node. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  SR.templates = SR.templates || [];

  /* ---------- banks used to vary the stories ---------- */
  var NAMES = ['Amir', 'Priya', 'Tom', 'Chloe', 'Kofi', 'Mia', 'Ravi', 'Ella', 'Jack', 'Zara', 'Oliver', 'Aisha',
    'Leo', 'Maya', 'Ben', 'Imani', 'Sam', 'Lily', 'Hassan', 'Freya', 'Dev', 'Ruby', 'Caleb', 'Nia', 'Mateo', 'Isla',
    'Tariq', 'Nell', 'Yusuf', 'Hana', 'Archie', 'Sofia'];
  var THINGS = [
    ['sticker', 'stickers'], ['marble', 'marbles'], ['stamp', 'stamps'], ['pencil', 'pencils'], ['cookie', 'cookies'],
    ['apple', 'apples'], ['book', 'books'], ['football card', 'football cards'], ['badge', 'badges'], ['shell', 'shells'],
    ['conker', 'conkers'], ['balloon', 'balloons'], ['toy car', 'toy cars'], ['bead', 'beads'], ['coin', 'coins'],
    ['plant pot', 'plant pots'], ['postcard', 'postcards'], ['cupcake', 'cupcakes'], ['sunflower seed', 'sunflower seeds']
  ].map(function (a) { return { s: a[0], p: a[1] }; });
  var CONTAINERS = [['bag', 'bags'], ['box', 'boxes'], ['packet', 'packets'], ['tray', 'trays'], ['jar', 'jars'], ['basket', 'baskets']]
    .map(function (a) { return { s: a[0], p: a[1] }; });
  var SHOP = [
    { s: 'notebook', p: 'notebooks', c: [85, 120, 150, 175] },
    { s: 'ruler', p: 'rulers', c: [60, 90, 110, 130] },
    { s: 'pencil case', p: 'pencil cases', c: [150, 225, 275, 320] },
    { s: 'comic', p: 'comics', c: [199, 250, 275, 325] },
    { s: 'sandwich', p: 'sandwiches', c: [175, 210, 245, 295] },
    { s: 'bottle of juice', p: 'bottles of juice', c: [80, 95, 120, 140] },
    { s: 'toy dinosaur', p: 'toy dinosaurs', c: [145, 190, 235, 280] },
    { s: 'bag of crisps', p: 'bags of crisps', c: [55, 65, 85, 95] }
  ];
  var FOODS = [['pancake', 'pancakes'], ['muffin', 'muffins'], ['scone', 'scones'], ['flapjack', 'flapjacks'], ['biscuit', 'biscuits']]
    .map(function (a) { return { s: a[0], p: a[1] }; });
  var COLOURS = [['red', 'blue'], ['green', 'yellow'], ['black', 'white'], ['orange', 'purple']];
  var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  SR.bank = { NAMES: NAMES, THINGS: THINGS, CONTAINERS: CONTAINERS, SHOP: SHOP, FOODS: FOODS, COLOURS: COLOURS, DAYS: DAYS };

  /* ---------- maths helpers ---------- */
  var gcd = function (a, b) { return b ? gcd(b, a % b) : Math.abs(a); };
  var lcm = function (a, b) { return a / gcd(a, b) * b; };
  SR.util = {
    gcd: gcd, lcm: lcm,
    gbp: function (p) { return '£' + (p / 100).toFixed(2); },
    num: function (n) { return Number(n).toLocaleString('en-GB'); },
    pad: function (n) { return (n < 10 ? '0' : '') + n; },
    hhmm: function (m) { m = ((m % 1440) + 1440) % 1440; return SR.util.pad(Math.floor(m / 60)) + ':' + SR.util.pad(m % 60); },
    ord: function (n) {
      var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    },
    frac: function (n, d) { var g = gcd(n, d); return (n / g) + '/' + (d / g); },
    round2: function (x) { return Math.round(x * 100) / 100; },
    /* 'a' or 'an' for the word or number that follows */
    a: function (w) { w = String(w).trim(); return (/^(8|11|18|8\d)(\D|$)|^[aeiou]/i.test(w) && !/^(one|uni|use|eu)/i.test(w)) ? 'an' : 'a'; },
    A: function (w) { var x = SR.util.a(w); return x[0].toUpperCase() + x.slice(1); }
  };

  /* ---------- seeded random ---------- */
  SR.rng = function (seed) {
    var a = seed >>> 0;
    function next() {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    var r = { next: next };
    r.int = function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); };
    r.step = function (lo, hi, st) { return lo + st * Math.floor(next() * (Math.floor((hi - lo) / st) + 1)); };
    r.pick = function (arr) { return arr[Math.floor(next() * arr.length)]; };
    r.chance = function (p) { return next() < p; };
    r.shuffle = function (arr) {
      var b = arr.slice();
      for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(next() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
      return b;
    };
    r.name = function () { return r.pick(NAMES); };
    r.names = function (n) { return r.shuffle(NAMES).slice(0, n); };
    r.thing = function () { return r.pick(THINGS); };
    r.container = function () { return r.pick(CONTAINERS); };
    r.food = function () { return r.pick(FOODS); };
    return r;
  };

  /* ---------- answer parsing and checking ---------- */
  function parseTime(s) {
    s = String(s).toLowerCase().replace(/\s+/g, '');
    var pm = /pm$/.test(s), am = /am$/.test(s);
    s = s.replace(/(am|pm)$/, '');
    var m = s.match(/^(\d{1,2})[:.h]?(\d{2})$/) || s.match(/^(\d{1,2})$/);
    if (!m) return null;
    var h = parseInt(m[1], 10), mi = m[2] ? parseInt(m[2], 10) : 0;
    if (h > 24 || mi > 59) return null;
    if (pm && h < 12) h += 12;
    if (am && h === 12) h = 0;
    return { mins: (h * 60 + mi) % 1440, loose: !pm && !am && h <= 12 };
  }
  SR.parseNumber = function (s) {
    if (s === null || s === undefined) return null;
    s = String(s).replace(/−/g, '-').replace(/[,\s£$%°]/g, '');
    s = s.replace(/[a-zA-Z²³]+$/, '');
    if (/^-?\d+\/\d+$/.test(s)) {
      var p = s.split('/'); var d = parseFloat(p[1]);
      return d ? parseFloat(p[0]) / d : null;
    }
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    return null;
  };
  /* item: {answer, type?:'num'|'time'|'frac'} */
  SR.check = function (input, item) {
    var type = item.type || 'num';
    if (type === 'time') {
      var t = parseTime(input);
      if (!t) return false;
      if (t.mins === item.answer) return true;
      return t.loose && (t.mins % 720) === (item.answer % 720);
    }
    var v = SR.parseNumber(input);
    if (v === null) return false;
    return Math.abs(v - item.answer) < 1e-6;
  };
  SR.show = function (item) {
    if (item.show) return item.show;
    if (item.type === 'time') return SR.util.hhmm(item.answer);
    var v = item.answer, s;
    if (item.money) s = v.toFixed(2);
    else s = String(Math.round(v * 1e6) / 1e6);
    s = s.replace(/^-/, '−');
    if (!item.money && Math.abs(v) >= 1000 && !item.plain) s = SR.util.num(v).replace(/^-/, '−');
    return (item.prefix || '') + s + (item.suffix || '');
  };

  /* ---------- multiple choice options ---------- */
  SR.options = function (q, r) {
    var right = SR.show(q), seen = {}, out = [];
    seen[right] = 1;
    function add(s) { if (s && !seen[s] && out.length < 3) { seen[s] = 1; out.push(s); } }
    (q.wrong || []).forEach(function (w) { add(typeof w === 'string' ? w : SR.show(Object.assign({}, q, { answer: w, show: null }))); });
    var a = q.answer;
    if (q.type === 'time') {
      r.shuffle([10, -10, 60, -60, 5, -5, 30, -30, 15, 20]).forEach(function (d) { add(SR.util.hhmm(a + d)); });
    } else if (q.type === 'frac') {
      /* templates must supply wrong fractions */
    } else {
      var isMoney = q.money, isInt = Math.abs(a - Math.round(a)) < 1e-9;
      var cands = [a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a * 2, a / 2, a + 5, a - 5, a + 100, a - 100, a * 10, a / 10];
      if (isInt && a >= 10) {
        var ds = String(Math.abs(a)).split('');
        if (ds.length > 1) { var sw = ds.slice(); var t = sw[0]; sw[0] = sw[1]; sw[1] = t; cands.push(parseInt(sw.join(''), 10)); }
      }
      cands = r.shuffle(cands).filter(function (x) {
        if (!isFinite(x) || x === a) return false;
        if (a >= 0 && x < 0) return false;
        if (isInt && !isMoney && Math.abs(x - Math.round(x)) > 1e-9) return false;
        return true;
      });
      cands.forEach(function (x) { add(SR.show(Object.assign({}, q, { answer: SR.util.round2(x), show: null }))); });
    }
    var fill = 1;
    while (out.length < 3 && fill < 50) { add(SR.show(Object.assign({}, q, { answer: q.answer + fill * 3 + 1, show: null }))); fill++; }
    var opts = r.shuffle([right].concat(out));
    return { opts: opts, correct: opts.indexOf(right) };
  };
  var GENERIC_PLANS = ['Add all the numbers together', 'Multiply all the numbers together', 'Subtract the smaller number from the larger one', 'Divide the biggest number by the smallest'];
  SR.planOptions = function (q, r) {
    var plans = [q.plan], seen = {}; seen[q.plan] = 1;
    (q.wrongPlans || []).concat(GENERIC_PLANS).forEach(function (p) { if (plans.length < 4 && !seen[p]) { seen[p] = 1; plans.push(p); } });
    var opts = r.shuffle(plans);
    return { opts: opts, correct: opts.indexOf(q.plan) };
  };

  /* ---------- question generation ---------- */
  /* ---------- answer formats beyond a single number ----------
   * q.fmt: tick | match | order | fill | sort | draw | explain. Each format carries its own key.
   * resp is what the screen collected; see SR.checkFmt. */
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var s = {}; a.forEach(function (x) { s[String(x)] = 1; });
    return b.every(function (x) { return s[String(x)]; });
  }
  SR.sameSet = sameSet;
  SR.checkFmt = function (q, resp) {
    if (resp === null || resp === undefined) return false;
    var f = q.fmt;
    if (f === 'tick') return sameSet(resp, q.right);
    if (f === 'match') return q.key.every(function (k, i) { return resp[i] === k; });
    if (f === 'order') return q.key.length === resp.length && q.key.every(function (k, i) { return resp[i] === k; });
    if (f === 'sort') return q.key.every(function (row, i) { return row.every(function (v, j) { return !!(resp[i] && resp[i][j]) === !!v; }); });
    if (f === 'fill') {
      if (resp.some(function (v) { return String(v).trim() === ''; })) return false;
      if (q.accept) { var nums = resp.map(function (v, i) { return q.blanks[i].type === 'sym' ? String(v).trim() : SR.parseNumber(v); }); return nums.indexOf(null) < 0 && !!q.accept(nums); }
      return q.blanks.every(function (b, i) { return b.type === 'sym' ? normSym(resp[i]) === normSym(b.answer) : SR.check(resp[i], b); });
    }
    if (f === 'draw') {
      var d = q.draw;
      if (d.mode === 'cells' || d.mode === 'points') {
        if (d.accept) return !!d.accept(resp);
        if (d.count !== undefined) return resp.length === d.count;
        return sameSet(resp, d.key.map(function (c) { return c[0] + ',' + c[1]; }));
      }
      if (d.mode === 'bars') return d.key.every(function (v, i) { return Math.abs((resp[i] || 0) - v) < 1e-9; });
      if (d.mode === 'mark' || d.mode === 'ray') return typeof resp === 'number' && Math.abs(resp - d.key) <= (d.tol || 0) + 1e-9;
      if (d.mode === 'sectors') return resp.length === d.count;
      return false;
    }
    if (f === 'explain') return !!resp && typeof resp.text === 'string' && resp.text.split(/\s+/).length >= 4 && SR.explainHas(q, resp.text);
    return false;
  };
  function normSym(s) { return String(s).replace(/\s+/g, '').replace('≤', '<=').replace('≥', '>='); }
  /* Does a written explanation mention what a good answer must mention? keys: [[alternatives], ...] */
  SR.explainHas = function (q, text) {
    var t = ' ' + String(text || '').toLowerCase().replace(/,/g, '') + ' ';
    return (q.keys || []).every(function (alts) { return alts.some(function (a) { return t.indexOf(String(a).toLowerCase().replace(/,/g, '')) >= 0; }); });
  };
  function validFmt(q) {
    var f = q.fmt;
    if (typeof q.show !== 'string' || !q.show) return false;
    if (f === 'tick') return Array.isArray(q.opts) && q.opts.length >= 2 && Array.isArray(q.right) && q.right.length >= 1 && q.right.every(function (i) { return i >= 0 && i < q.opts.length; });
    if (f === 'match') return Array.isArray(q.left) && Array.isArray(q.rightOpts) && q.key.length === q.left.length && q.key.every(function (k) { return k >= 0 && k < q.rightOpts.length; });
    if (f === 'order') return Array.isArray(q.opts) && q.key.length === q.opts.length && sameSet(q.key, q.opts.map(function (x, i) { return i; }));
    if (f === 'sort') return Array.isArray(q.opts) && Array.isArray(q.cats) && q.key.length === q.opts.length;
    if (f === 'fill') return Array.isArray(q.blanks) && q.blanks.length >= 1 && (q.accept ? typeof q.example === 'object' && q.accept(q.example) : q.blanks.every(function (b) { return b.type === 'sym' ? !!b.answer : typeof b.answer === 'number' && isFinite(b.answer); }));
    if (f === 'draw') return !!q.draw && !!q.draw.mode;
    if (f === 'explain') return Array.isArray(q.keys) && q.keys.length >= 1 && typeof q.model === 'string' && SR.explainHas(q, q.model);
    return false;
  }
  SR.valid = function (q) {
    if (!q || typeof q.text !== 'string' || typeof q.plan !== 'string') return false;
    if (q.fmt) return validFmt(q) && Array.isArray(q.working);
    if (q.type === 'frac') return typeof q.show === 'string' && typeof q.answer === 'number' && isFinite(q.answer);
    if (typeof q.answer !== 'number' || !isFinite(q.answer)) return false;
    return (q.steps || []).every(function (s) { return typeof s.a === 'number' && isFinite(s.a); });
  };
  SR.makeQuestion = function (tpl, seed) {
    for (var i = 0; i < 12; i++) {
      var q = tpl.gen(SR.rng(seed + i * 7919));
      if (SR.valid(q)) { q.tid = tpl.id; q.seed = seed + i * 7919; q.topic = tpl.topic; q.tier = tpl.tier; return q; }
    }
    throw new Error('Template failed to generate: ' + tpl.id);
  };


  /* Feedback on an estimate: how near was the child's number to the exact answer? */
  SR.estimateNote = function (input, q) {
    var v = SR.parseNumber(input);
    if (v === null || !q.estimate || !q.estimate.exact) return '';
    var off = Math.abs(v - q.estimate.exact) / Math.abs(q.estimate.exact);
    if (off <= 0.05) return 'Your estimate is very close to the exact answer.';
    if (off <= 0.15) return 'Your estimate is close to the exact answer.';
    if (off <= 0.4) return 'Your estimate is in the right area, but a bit far out. Check how you rounded.';
    return 'Your estimate is a long way from the exact answer. Check the rounding and the calculation.';
  };
  /* Answers given faster than this on a multiple choice screen are treated as guesses. */
  SR.MIN_MC_SECS = 4;

  /* ---------- stages ---------- */
  SR.STAGES = {
    1: 'Set it up', 2: 'Plan, then answer', 3: 'Work it out', 4: 'Step by step', 5: 'Show your working'
  };

  /* ---------- timing ---------- */
  SR.timeLimit = function (tpl, stage, q, settings, st) {
    var base = 45 + 20 * tpl.tier;
    var f = [1.5, 1.35, 1.2, 1.1, 1.0][stage - 1];
    var secs = base * f;
    if (stage === 4) secs += 12 * ((q.steps || []).length);
    if (stage === 5) secs += 40;
    if (stage >= 5 && st && st.mastered) secs *= Math.max(0.75, 1 - 0.05 * st.mastered);
    secs *= (settings.time_factor || 1);
    return Math.max(20, Math.ceil(secs / 5) * 5);
  };

  /* ---------- mastery: a confidence estimate, not a streak ----------
   * p is the estimated chance that the skill is really known. Each answer is
   * weighed by how easy it was to get right by luck at that stage (a four way
   * multiple choice is guessable, a typed answer is not). Hinted or late
   * answers count for less. Confidence also fades with time, so skills that
   * were once strong get re-checked. */
  var GUESS = { 1: 0.03, 2: 0.03, 3: 0.02, 4: 0.01, 5: 0.005 };
  var SLIP = 0.1, LEARN = 0.06;
  SR.minAttempts = function (tpl) { return 1 + Math.ceil(tpl.tier / 2); };
  SR.threshold = function (tpl) { return 0.85 + 0.02 * tpl.tier; };
  SR.minStage = function (tpl) { return tpl.minStage || 1; };
  SR.effectiveP = function (st, now) {
    if (!st) return 0;
    var days = Math.max(0, ((now || Date.now()) - (st.last || 0)) / 86400000);
    return st.p * (0.7 + 0.3 * Math.exp(-days / 21));
  };
  SR.score = function (st, now) { return Math.round(100 * SR.effectiveP(st, now)); };
  SR.newState = function (tpl, mastery, templates) {
    var min = SR.minStage(tpl), peers = [];
    (templates || []).forEach(function (t) {
      if (t.topic === tpl.topic && t.id !== tpl.id && mastery[t.id]) peers.push(mastery[t.id].stage);
    });
    var start = min;
    if (peers.length) start = Math.max(min, Math.min(3, Math.floor(peers.reduce(function (a, b) { return a + b; }, 0) / peers.length)));
    if (tpl.fixedStage) start = tpl.fixedStage;
    return { stage: start, p: 0.2, stAtt: 0, att: 0, ok: 0, recent: [], avg: 0, last: 0, mastered: 0, v: 2 };
  };
  /* res: {correct, inTime, hinted, secs} ; returns 'up' | 'down' | 'master' | null */
  SR.update = function (st, tpl, res, now) {
    now = now || Date.now();
    var prior = SR.effectiveP(st, now), g = tpl.guess !== undefined ? tpl.guess : (GUESS[st.stage] || 0.02), post, changed = null;
    if (tpl.guess !== undefined && st.stage === 1) g = Math.max(g, 0.02);
    post = res.correct
      ? prior * (1 - SLIP) / (prior * (1 - SLIP) + (1 - prior) * g)
      : prior * SLIP / (prior * SLIP + (1 - prior) * (1 - g));
    var w = 1;
    if (res.correct && res.hinted) w *= 0.4;
    if (res.correct && !res.inTime) w *= 0.6;
    if (res.correct && res.conf === 1) w *= 0.5;      /* said guessing, so it proves little */
    if (!res.correct && res.conf === 3) w *= 1.3;     /* certain and wrong: a confident misunderstanding */
    var p = prior + (post - prior) * w;
    p = p + (1 - p) * LEARN * (res.correct ? 1 : 0.4);
    st.p = Math.min(0.99, Math.max(0.02, p));
    st.stAtt = (st.stAtt || 0) + 1;
    st.att++; if (res.correct) st.ok++;
    st.recent = (st.recent || []).concat(res.correct ? 1 : 0).slice(-8);
    st.avg = st.att === 1 ? res.secs : Math.round((st.avg * 0.7 + res.secs * 0.3) * 10) / 10;
    st.last = now;
    if (tpl.fixedStage) return null;
    if (res.correct && !res.hinted && res.inTime && st.p >= SR.threshold(tpl) && st.stAtt >= SR.minAttempts(tpl)) {
      if (st.stage < 5) { st.stage++; changed = 'up'; } else { st.mastered = (st.mastered || 0) + 1; changed = 'master'; }
      st.p = 0.5; st.stAtt = 0;
    } else if (!res.correct && st.p < 0.2 && st.stAtt >= 2 && st.stage > SR.minStage(tpl)) {
      st.stage--; st.p = 0.5; st.stAtt = 0; changed = 'down';
    }
    return changed;
  };
  SR.accuracy = function (st) {
    if (!st || !st.recent || !st.recent.length) return null;
    return st.recent.reduce(function (a, b) { return a + b; }, 0) / st.recent.length;
  };
  /* Rebuild every state from a list of past attempts (oldest first). Used when the
   * scoring rules change, so history is never thrown away. */
  SR.replay = function (templates, attempts) {
    var byId = {}, out = {};
    templates.forEach(function (t) { byId[t.id] = t; });
    attempts.forEach(function (a) {
      var t = byId[a.tid]; if (!t) return;
      var st = out[a.tid] || (out[a.tid] = SR.newState(t, out, templates));
      st.stage = a.stage || st.stage;
      SR.update(st, t, { correct: !!+a.correct, inTime: !!+a.in_time, hinted: !!+a.hinted, conf: +a.conf || 0, secs: +a.secs || 0 }, new Date(String(a.created).replace(' ', 'T')).getTime() || Date.now());
    });
    return out;
  };

  /* ---------- which templates are available ---------- */
  /* The next tier opens only when the tier below is mastered: 85% of its kinds of question have been passed
   * at the "work it out and give the answer" stage, unaided and in time, so they now sit at stage 4 or 5. */
  SR.MASTER_SHARE = 0.85;
  function reasoningAt(templates, tier) { return templates.filter(function (t) { return t.paper !== 'arith' && t.paper !== 'spot' && t.tier === tier; }); }
  SR.isMastered = function (st) { return !!st && st.stage >= 4; };
  SR.tierProgress = function (templates, mastery, settings) {
    var top = SR.unlockedTier(templates, mastery, settings), at = reasoningAt(templates, top);
    var done = at.filter(function (t) { return SR.isMastered(mastery[t.id]); }).length;
    return { tier: top, done: done, total: at.length, need: Math.ceil(at.length * SR.MASTER_SHARE) };
  };
  SR.unlockedTier = function (templates, mastery, settings) {
    if (settings.unlock_all) return 5;
    for (var tier = 1; tier <= 5; tier++) {
      var at = reasoningAt(templates, tier);
      if (!at.length) continue;
      var done = at.filter(function (t) { return SR.isMastered(mastery[t.id]); }).length;
      if (done < Math.ceil(at.length * SR.MASTER_SHARE)) return tier;
      /* mastering a tier is not enough: its graduation mission opens the next one (a grown-up can switch this off) */
      if (settings.grads && settings.grad_gate !== false && settings.grad_gate !== 0 && !settings.grads[tier]) return tier;
    }
    return 5;
  };
  SR.arithOpen = function (templates, mastery, settings) {
    if (settings.arith === 'on') return true;
    if (settings.arith === 'off') return false;
    var seen = templates.filter(function (t) { return t.paper !== 'arith' && mastery[t.id] && mastery[t.id].att > 0; });
    if (seen.length < 12) return false;
    var avg = seen.reduce(function (a, t) { return a + mastery[t.id].stage; }, 0) / seen.length;
    return avg >= 3.5;
  };
  SR.available = function (templates, mastery, settings) {
    var maxTier = SR.unlockedTier(templates, mastery, settings), arith = SR.arithOpen(templates, mastery, settings);
    var disabled = settings.disabled || [];
    return templates.filter(function (t) {
      if (disabled.indexOf(t.id) >= 0) return false;
      if (SR.retired && SR.retired[t.id]) return false;
      if (t.paper === 'spot') return false;
      if (t.paper === 'arith') return arith;
      return t.tier <= maxTier;
    });
  };
  /* weighted pick. ctx: {templates, mastery, settings, used:{id:count}, lastTid, lastTopic, now, rand} */
  SR.choose = function (ctx) {
    var now = ctx.now || Date.now();
    var avail = SR.available(ctx.templates, ctx.mastery, ctx.settings).filter(function (t) { return (ctx.used[t.id] || 0) < 2; });
    if (!avail.length) avail = SR.available(ctx.templates, ctx.mastery, ctx.settings);
    if (!avail.length) avail = ctx.templates.filter(function (t) { return t.paper !== 'spot'; });
    /* a spot check on something he is confident about, now and again */
    var rate = ctx.settings.review_rate === undefined ? 0.15 : ctx.settings.review_rate;
    var due = avail.filter(function (t) {
      var st = ctx.mastery[t.id];
      return st && st.stage >= 4 && st.p >= 0.75 && (now - st.last) > 2 * 86400000 && t.id !== ctx.lastTid;
    });
    if (due.length && ctx.rand() < rate) {
      due.sort(function (a, b) { return ctx.mastery[a.id].last - ctx.mastery[b.id].last; });
      return due[0];
    }
    var weights = avail.map(function (t) {
      var st = ctx.mastery[t.id], w = 1;
      if (!st) { w = 2.5; } else {
        var pe = SR.effectiveP(st, now);
        w = 1 + 4 * (1 - pe) + (6 - st.stage) * 0.2;
        if (st.recent && st.recent[st.recent.length - 1] === 0) w *= 1.8;
        if (st.mastered) w *= 0.4;
      }
      w *= 1 + 0.15 * t.tier;
      /* weight by how often this type of question has been set in real papers, shared between the
         families that practise it so a type with many families is not over-served */
      if (SR.familyType && SR.typeWeight && t.paper !== 'arith') {
        var ty = SR.familyType[t.id];
        if (ty) w *= SR.typeWeight(ty) * 3 / Math.max(3, (SR.typeSize && SR.typeSize[ty]) || 3);
      }
      if (t.id === ctx.lastTid) w *= avail.length > 1 ? 0 : 1;
      else if (t.topic === ctx.lastTopic) w *= 0.4;
      return w;
    });
    var total = weights.reduce(function (a, b) { return a + b; }, 0), x = ctx.rand() * total;
    for (var i = 0; i < avail.length; i++) { x -= weights[i]; if (x <= 0) return avail[i]; }
    return avail[avail.length - 1];
  };
  /* The warm-up "spot the facts" template: weakest or least recently seen. */
  SR.chooseSpot = function (templates, mastery, lastTid, rand, now) {
    var spots = templates.filter(function (t) { return t.paper === 'spot'; });
    if (!spots.length) return null;
    var w = spots.map(function (t) {
      var st = mastery[t.id], x = st ? 1 + 3 * (1 - SR.effectiveP(st, now)) : 3;
      return t.id === lastTid ? x * 0.1 : x;
    });
    var tot = w.reduce(function (a, b) { return a + b; }, 0), k = rand() * tot;
    for (var i = 0; i < spots.length; i++) { k -= w[i]; if (k <= 0) return spots[i]; }
    return spots[spots.length - 1];
  };

  /* ---------- levels ---------- */
  SR.LEVELS = [];
  SR.levelFor = function (xp) {
    var lvl = 1, need = 15, floor = 0;
    while (xp >= floor + need && lvl < 30) { floor += need; lvl++; need = 15 + 5 * (lvl - 1); }
    return { level: lvl, title: 'Level ' + lvl, into: xp - floor, need: need };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
