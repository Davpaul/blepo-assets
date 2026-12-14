/* SATs Reasoning Practice: the stories and the maths for the five graduation missions.
 * Each tier ends with a mission aboard the survey ship Meridian. The maths climbs with the tier: whole numbers and
 * one step at tier 1, then two-digit multiplying, decimals and units, fractions and percentages, and finally ratio,
 * means and two-phase problems. Every number is generated fresh, so a retry is never the same sum twice. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var D = SR.missionData = {};

  function nf(n) { return SR.util && SR.util.num ? SR.util.num(n) : String(n); }
  function r2(x) { return Math.round(x * 1e6) / 1e6; }
  function hhmm(m) { return SR.util.hhmm(m); }

  /* ---------- the maths a ship needs ---------- */
  D.KINDS = {
    scan: { label: 'Scanner', ok: 'Range locked.' },
    impact: { label: 'Navigation', ok: 'Time to impact confirmed.' },
    lift: { label: 'Cargo arm', ok: 'Load secured.' },
    repair: { label: 'Repair bay', ok: 'Repair under way.' },
    power: { label: 'Power core', ok: 'Power steady.' },
    course: { label: 'Helm', ok: 'Course set.' },
    pods: { label: 'Escape pods', ok: 'Pods assigned.' }
  };
  var G_ = {};
  G_.scan = function (r, t) {
    var s, m, d;
    if (t === 1) { s = r.pick([20, 30, 40, 50]); m = r.int(3, 9); d = s * m; return { text: 'A rock moves ' + s + ' km every minute and will reach the ship in ' + m + ' minutes. How far away is it, in km?', answer: d, suffix: ' km', working: [s + ' × ' + m + ' = ' + d + ' km'] }; }
    if (t === 2) { s = r.int(12, 48); m = r.int(12, 25); d = s * m; return { text: 'A drone drifts ' + s + ' km each minute. It reaches the ship in ' + m + ' minutes. How far away is it, in km?', answer: d, suffix: ' km', working: [s + ' × ' + m + ' = ' + nf(d) + ' km'] }; }
    if (t === 3) { s = r.pick([1.5, 2.5, 3.5, 4.5, 0.5]); m = r.int(6, 30); d = r2(s * m); return { text: 'A signal travels ' + s + ' km every second. How far does it go in ' + m + ' seconds, in km?', answer: d, suffix: ' km', working: [s + ' × ' + m + ' = ' + d + ' km'] }; }
    if (t === 4) { s = r.pick([80, 120, 160, 200, 240]); var h = r.int(2, 5), mm = r.pick([15, 30, 45]); d = r2(s * (h + mm / 60)); return { text: 'A probe flies at ' + s + ' km per hour for ' + h + ' hours ' + mm + ' minutes. How far does it fly, in km?', answer: d, suffix: ' km', working: [s + ' × ' + h + ' = ' + s * h + ' km in the full hours', mm + ' minutes is ' + (mm / 60) + ' of an hour: ' + r2(s * mm / 60) + ' km', s * h + ' + ' + r2(s * mm / 60) + ' = ' + d + ' km'] }; }
    var a = r.int(12, 90), b = r.int(2, 9) * 500 + r.pick([0, 50, 150, 250]); d = r2(a + b / 1000);
    return { text: 'A shuttle flies ' + a + ' km, then a further ' + nf(b) + ' m. How far has it flown in total, in km?', answer: d, suffix: ' km', working: [nf(b) + ' m = ' + r2(b / 1000) + ' km', a + ' + ' + r2(b / 1000) + ' = ' + d + ' km'] };
  };
  G_.impact = function (r, t) {
    var s, m, d;
    if (t === 1) { s = r.pick([20, 30, 40, 50]); m = r.int(3, 9); d = s * m; return { text: 'A rock is ' + d + ' km away and moves ' + s + ' km every minute. How many minutes until it arrives?', answer: m, suffix: ' minutes', working: [d + ' ÷ ' + s + ' = ' + m + ' minutes'] }; }
    if (t === 2) { s = r.int(12, 35); m = r.int(12, 28); d = s * m; return { text: 'A rock is ' + nf(d) + ' km away and moves ' + s + ' km every minute. How many minutes until it arrives?', answer: m, suffix: ' minutes', working: [nf(d) + ' ÷ ' + s + ' = ' + m + ' minutes'] }; }
    if (t === 3) {
      s = r.pick([20, 25, 30, 40]); m = r.int(18, 95); d = s * m; var now = r.int(8, 20) * 60 + r.pick([5, 10, 15, 20, 30, 40, 45, 50]);
      return { text: 'The clock reads ' + hhmm(now) + '. A rock is ' + nf(d) + ' km away and moves ' + s + ' km every minute. At what time does it arrive? Write it in 24-hour time, like 14:35.', answer: (now + m) % 1440, type: 'time', working: [nf(d) + ' ÷ ' + s + ' = ' + m + ' minutes', hhmm(now) + ' + ' + m + ' minutes = ' + hhmm((now + m) % 1440)] };
    }
    if (t === 4) { s = r.pick([60, 90, 120, 150, 180]); m = r.int(1, 15) * 10; d = s * m / 60; return { text: 'A rock is ' + d + ' km away and moves at ' + s + ' km per hour. How many minutes until it arrives?', answer: m, suffix: ' minutes', working: [d + ' ÷ ' + s + ' = ' + r2(d / s) + ' hours', r2(d / s) + ' × 60 = ' + m + ' minutes'] }; }
    var s1 = r.pick([60, 90, 120]), s2 = r.pick([150, 180, 240]), m1 = r.int(2, 8) * 10, m2 = r.int(1, 6) * 10, d1 = s1 * m1 / 60, d2 = s2 * m2 / 60;
    return { text: 'A tug flies ' + d1 + ' km at ' + s1 + ' km per hour, then ' + d2 + ' km at ' + s2 + ' km per hour. How many minutes does the whole trip take?', answer: m1 + m2, suffix: ' minutes', working: [d1 + ' ÷ ' + s1 + ' × 60 = ' + m1 + ' minutes', d2 + ' ÷ ' + s2 + ' × 60 = ' + m2 + ' minutes', m1 + ' + ' + m2 + ' = ' + (m1 + m2) + ' minutes'] };
  };
  G_.lift = function (r, t) {
    var b, k, n, w, T, a, bb;
    if (t === 1) { b = r.pick([2, 4, 5, 10]); k = r.int(3, 9); return { text: 'Tobbo can lift ' + b * k + ' kg at once. Each crate is ' + b + ' kg. How many crates can he lift at once?', answer: k, suffix: ' crates', working: [b * k + ' ÷ ' + b + ' = ' + k] }; }
    if (t === 2) { n = r.int(12, 35); w = r.int(14, 48); return { text: 'The cargo arm lifts ' + n + ' crates. Each crate weighs ' + w + ' kg. How many kilograms is that altogether?', answer: n * w, suffix: ' kg', working: [n + ' × ' + w + ' = ' + nf(n * w) + ' kg'] }; }
    if (t === 3) { w = r.pick([1.5, 2.5, 0.75, 3.2, 1.25]); n = r.int(4, 12); return { text: 'Each fuel canister weighs ' + w + ' kg. The arm lifts ' + n + ' canisters. What is the total, in grams?', answer: r2(w * n * 1000), suffix: ' g', working: [w + ' × ' + n + ' = ' + r2(w * n) + ' kg', r2(w * n) + ' × 1,000 = ' + nf(r2(w * n * 1000)) + ' g'] }; }
    if (t === 4) { bb = r.pick([4, 5, 6, 8]); a = r.pick(bb === 4 ? [3] : bb === 5 ? [2, 3, 4] : bb === 6 ? [5] : [3, 5, 7]); T = bb * r.int(20, 90); return { text: 'The cargo bay holds ' + nf(T) + ' kg. The arm lifts ' + a + '/' + bb + ' of it first. How many kilograms is that?', answer: T / bb * a, suffix: ' kg', working: [nf(T) + ' ÷ ' + bb + ' = ' + T / bb, T / bb + ' × ' + a + ' = ' + nf(T / bb * a) + ' kg'] }; }
    T = r.pick([200, 400, 600, 800, 1000, 1200, 1600, 2000]);
    return { text: 'A crane lifts 35% of a ' + nf(T) + ' kg load. It then lifts half of what is left. How many kilograms are still waiting?', answer: r2(T * .325), suffix: ' kg', working: ['35% of ' + T + ' = ' + T * .35 + ' kg', T + ' − ' + T * .35 + ' = ' + T * .65 + ' kg left', T * .65 + ' ÷ 2 = ' + T * .325 + ' kg left again'] };
  };
  G_.repair = function (r, t) {
    var tot, br, m, n, a, b, T, p, parts;
    if (t === 1) { tot = r.int(30, 60); br = r.int(10, tot - 8); return { text: 'The hull has ' + tot + ' panels. ' + br + ' are broken. How many panels still work?', answer: tot - br, suffix: ' panels', working: [tot + ' − ' + br + ' = ' + (tot - br)] }; }
    if (t === 2) { m = r.int(12, 35); n = r.int(6, 14); return { text: 'Each panel takes ' + m + ' minutes to fix. Tobbo has ' + n + ' panels to fix. How many minutes will it take?', answer: m * n, suffix: ' minutes', working: [m + ' × ' + n + ' = ' + m * n + ' minutes'] }; }
    if (t === 3) { b = r.pick([3, 4, 5, 6, 8]); a = r.int(1, b - 1); T = b * r.int(4, 12); return { text: a + '/' + b + ' of the ' + T + ' hull panels are damaged. How many panels are damaged?', answer: T / b * a, suffix: ' panels', working: [T + ' ÷ ' + b + ' = ' + T / b, T / b + ' × ' + a + ' = ' + T / b * a] }; }
    if (t === 4) { p = r.pick([10, 20, 25, 30, 40, 60, 75]); T = r.pick([80, 120, 160, 200, 240, 320]); return { text: p + '% of the ' + T + ' sensors are broken. How many sensors are broken?', answer: T * p / 100, suffix: ' sensors', working: ['10% of ' + T + ' = ' + T / 10, p + '% of ' + T + ' = ' + T * p / 100] }; }
    a = r.int(1, 4); b = r.int(2, 6); if (a === b) b++; parts = a + b; T = parts * r.int(3, 9);
    return { text: 'Sealant is mixed in the ratio ' + a + ' : ' + b + ' (part A to part B). The crew needs ' + T + ' litres altogether. How many litres is part B?', answer: T / parts * b, suffix: ' litres', working: [a + ' + ' + b + ' = ' + parts + ' parts', T + ' ÷ ' + parts + ' = ' + T / parts + ' litres a part', T / parts + ' × ' + b + ' = ' + T / parts * b + ' litres'] };
  };
  G_.power = function (r, t) {
    var a, b, c, R, u, vals, m, i, sum;
    if (t === 1) { a = r.int(34, 88); b = r.int(25, 68); return { text: 'The engines used ' + a + ' units of power and the shields used ' + b + '. How many units is that in total?', answer: a + b, suffix: ' units', working: [a + ' + ' + b + ' = ' + (a + b)] }; }
    if (t === 2) { R = r.int(2500, 9400); u = r.int(1100, R - 600); return { text: 'The reserve tank holds ' + nf(R) + ' units. ' + nf(u) + ' units are used. How many units are left?', answer: R - u, suffix: ' units', working: [nf(R) + ' − ' + nf(u) + ' = ' + nf(R - u)] }; }
    if (t === 3) { a = r.int(120, 480) / 100; b = r.int(120, 480) / 100; c = r.int(120, 480) / 100; return { text: 'Three power cells read ' + a.toFixed(2) + ' V, ' + b.toFixed(2) + ' V and ' + c.toFixed(2) + ' V. What is the total, in volts?', answer: r2(a + b + c), suffix: ' V', working: [a.toFixed(2) + ' + ' + b.toFixed(2) + ' + ' + c.toFixed(2) + ' = ' + r2(a + b + c).toFixed(2) + ' V'] }; }
    var spread = t === 4 ? 9 : 12, tries = 0, fifth;
    do {
      m = t === 4 ? r.int(20, 60) : r.int(25, 70); vals = []; sum = 0;
      for (i = 0; i < 4; i++) { var v = m + r.int(-spread, spread); vals.push(v); sum += v; }
      fifth = m * 5 - sum;
    } while ((fifth < 5 || fifth > 120) && ++tries < 100);
    if (t === 4) { vals.push(fifth); return { text: 'Five sensors read ' + r.shuffle(vals).join(', ') + '. What is the mean reading?', answer: m, suffix: '', working: [vals.join(' + ') + ' = ' + m * 5, m * 5 + ' ÷ 5 = ' + m] }; }
    return { text: 'The mean of 5 power readings is ' + m + '. Four of the readings are ' + vals.join(', ') + '. What is the fifth reading?', answer: fifth, suffix: '', working: ['5 × ' + m + ' = ' + m * 5 + ' is the total of all five', vals.join(' + ') + ' = ' + sum, m * 5 + ' − ' + sum + ' = ' + fifth] };
  };
  G_.course = function (r, t) {
    var k, a, b, c, x;
    if (t === 1) { k = r.int(2, 8); return { text: 'The ship makes ' + k + ' right-angle turns in a row. How many degrees is that altogether?', answer: 90 * k, suffix: '°', working: [k + ' × 90 = ' + 90 * k + '°'] }; }
    if (t === 2) { a = r.int(25, 155); return { text: 'Angles on a straight line add up to 180°. One angle on the line is ' + a + '°. What is the other angle?', answer: 180 - a, suffix: '°', working: ['180 − ' + a + ' = ' + (180 - a) + '°'] }; }
    if (t === 3) { a = r.int(30, 85); b = r.int(30, 85); return { text: 'A triangle on the star chart has two angles of ' + a + '° and ' + b + '°. What is the third angle?', answer: 180 - a - b, suffix: '°', working: [a + ' + ' + b + ' = ' + (a + b), '180 − ' + (a + b) + ' = ' + (180 - a - b) + '°'] }; }
    if (t === 4) { a = r.int(40, 120); b = r.int(40, 120); c = r.int(30, 360 - a - b - 40); return { text: 'Three angles meet at a point and measure ' + a + '°, ' + b + '° and ' + c + '°. The angles around a point add up to 360°, and a fourth angle fills the gap. How big is it?', answer: 360 - a - b - c, suffix: '°', working: [a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c), '360 − ' + (a + b + c) + ' = ' + (360 - a - b - c) + '°'] }; }
    x = r.int(5, 16) * 10;
    return { text: 'A thruster bracket is an isosceles triangle. The angle at the top is ' + x + '°. The two base angles are equal. How big is each base angle?', answer: (180 - x) / 2, suffix: '°', working: ['180 − ' + x + ' = ' + (180 - x), (180 - x) + ' ÷ 2 = ' + (180 - x) / 2 + '°'] };
  };
  G_.pods = function (r, t) {
    var k, q, N, cost;
    if (t === 1) { k = r.pick([4, 5, 6]); q = r.int(3, 7); N = k * q + r.int(1, k - 1); return { text: N + ' crew need escape pods. Each pod holds ' + k + '. How many pods are needed?', answer: q + 1, suffix: ' pods', working: [N + ' ÷ ' + k + ' = ' + q + ' remainder ' + (N - k * q), 'the last crew need a pod too, so ' + (q + 1) + ' pods'] }; }
    if (t === 2) { k = r.pick([8, 12, 15]); q = r.int(5, 12); N = k * q + r.int(1, k - 1); return { text: N + ' crew need escape pods. Each pod holds ' + k + '. How many pods are needed?', answer: q + 1, suffix: ' pods', working: [N + ' ÷ ' + k + ' = ' + q + ' remainder ' + (N - k * q), 'round up to ' + (q + 1) + ' pods'] }; }
    if (t === 3) { k = r.pick([24, 36, 40]); q = r.int(6, 15); N = k * q + r.int(1, k - 1); return { text: nf(N) + ' crates must be loaded into cargo pods. Each pod takes ' + k + ' crates. How many pods are needed?', answer: q + 1, suffix: ' pods', working: [nf(N) + ' ÷ ' + k + ' = ' + q + ' remainder ' + (N - k * q), 'round up to ' + (q + 1) + ' pods'] }; }
    k = r.pick([12, 16, 18, 24]); q = r.int(10, 22); N = k * q + r.int(1, k - 1); cost = t === 4 ? r.pick([120, 150, 250]) : r.pick([120, 250, 350]);
    return { text: nf(N) + ' people must leave the station. Each pod holds ' + k + ' and costs ' + cost + ' credits to launch. How many credits to launch all the pods needed?', answer: (q + 1) * cost, suffix: ' credits', working: [nf(N) + ' ÷ ' + k + ' = ' + q + ' remainder ' + (N - k * q), 'round up to ' + (q + 1) + ' pods', (q + 1) + ' × ' + cost + ' = ' + nf((q + 1) * cost) + ' credits'] };
  };
  D.make = function (kind, tier, r) {
    var q = G_[kind](r, Math.max(1, Math.min(5, tier)));
    q.kind = kind; q.tier = tier; return q;
  };

  /* the consoles run one level above the tier, so a Cadet already meets two-digit multiplying */
  D.level = function (tier) { return Math.min(5, tier + 1); };

  /* ---------- the systems check: one question from each of five topics, drawn from the whole practice bank ---------- */
  var STD = { text: 1, answer: 1, plan: 1, wrongPlans: 1, wrong: 1, steps: 1, working: 1, type: 1, money: 1, prefix: 1, suffix: 1, seed: 1, plain: 1, show: 1, tid: 1, topic: 1, tier: 1, hint: 1, limit: 1, secs: 1 };
  var plainCache = {};
  function isPlain(t) {
    if (plainCache[t.id] !== undefined) return plainCache[t.id];
    var ok = t.paper !== 'arith' && t.paper !== 'spot' && !(SR.retired && SR.retired[t.id]);
    try {
      for (var s = 1; ok && s <= 12; s++) {
        var q = SR.makeQuestion(t, s * 131);
        if (q.fmt || q.estimate || q.kind === 'spot' || typeof q.answer !== 'number' || Object.keys(q).some(function (k) { return !STD[k]; })) ok = false;
      }
    } catch (e) { ok = false; }
    return (plainCache[t.id] = ok);
  }
  D.LABELS = [[/operations/i, 'Cargo log'], [/money/i, 'Supply ledger'], [/time/i, 'Ship clock'], [/measure/i, 'Fuel gauge'], [/geometry/i, 'Hull survey'], [/fraction/i, 'Power split'],
    [/percent/i, 'Shield levels'], [/ratio/i, 'Mixing bay'], [/algebra/i, 'Code lock'], [/statistic/i, 'Sensor log'], [/number/i, 'Navigation'], [/logic/i, 'Systems logic']];
  D.labelFor = function (topic) { for (var i = 0; i < D.LABELS.length; i++) if (D.LABELS[i][0].test(topic)) return D.LABELS[i][1]; return 'Systems'; };
  /* the families the check may draw on: typed answers only, every tier up to one above the mission */
  D.examPool = function (tier) {
    var max = D.level(tier);
    return (SR.templates || []).filter(function (t) { return t.tier <= max && isPlain(t); });
  };
  D.examItem = function (tpl, seed) { var q = SR.makeQuestion(tpl, seed); return { tpl: tpl, q: q, label: D.labelFor(tpl.topic) }; };
  /* n distinct topics, and within each topic the top two tiers are three times as likely as the rest */
  D.exam = function (tier, r, n) {
    var pool = D.examPool(tier), max = D.level(tier), by = {};
    pool.forEach(function (t) { var k = D.labelFor(t.topic); (by[k] = by[k] || []).push(t); });
    var topics = r.shuffle(Object.keys(by)), out = [];
    topics.slice(0, n || 5).forEach(function (tp) {
      var bag = []; by[tp].forEach(function (t) { var w = t.tier >= max - 1 ? 3 : 1; for (var i = 0; i < w; i++) bag.push(t); });
      out.push(D.examItem(r.pick(bag), r.int(1, 2147483000)));
    });
    return out;
  };

  /* ---------- the five missions ---------- */
  D.RANKS = ['Cadet', 'Ensign', 'Lieutenant', 'Commander', 'Captain'];
  D.WHO = { sys: 'SHIP', rook: 'Captain Rook', tobbo: 'Tobbo', sef: 'Sef', wren: 'Wren', dag: 'Foreman Dag', you: 'You', mira: 'Mira' };

  /* a line is 'who|text'. a choice has options with a reply and an optional perk: shield, armor, token */
  var T = D.missions = {};

  /* mission zero: the taster shown on his very first visit. about five minutes, nothing can be failed for long */
  T[0] = {
    name: 'Cadet Intake', place: 'The Meridian', intro: 'A small job on your first day.',
    alert: ['WELCOME ABOARD', 'The Captain has a quick job for the new cadet.'],
    a: ['sys|ISV MERIDIAN. DOCKING BAY. CADET ARRIVAL.', 'wren|Welcome aboard. I am Wren, the ship\'s computer. I am very good at maths and slightly worse at jokes.', 'rook|Cadet. Captain Rook. We are short a crew member and a crate has gone adrift. Care to help?', 'tobbo|Beep! He will help. Everybody help. I made you a tool.'],
    choiceA: { prompt: 'Tobbo is holding out a small tool.', opts: [
      { t: 'Take it and say thanks', say: ['tobbo|Beep beep! It turns screws. And sometimes feelings.', 'sys|Tobbo gave you a spare hint.'], perk: 'token' },
      { t: 'Ask what it does first', say: ['tobbo|It is a spanner. A very emotional spanner.', 'sys|Armour plating added. Your next mistake costs nothing.'], perk: 'armor' }] },
    b: ['wren|The crate is out past the docking ring. Take the scout ship and bring it home.', 'rook|Fly her gently. She is the only one we have.'],
    c1: ['wren|Got it. Before you lift it, check the arm. Work these out by hand and I will check them.'],
    p1: ['wren|The crate has a power lock. Balance every row and column to open it.'],
    g: ['sys|CRATE SECURED. WELL DONE, CADET.', 'rook|That is the job. Not bad for a first day.', 'wren|That was a small taste. The real missions are longer, louder and a bit more dangerous. You will be ready for them.', 'tobbo|Beep beep beep. (He is crying happy oil again.)', 'sys|Now off to the Academy with you.'],
    roam: ['the drifting crate'],
    kinds: { c1: ['lift', 'impact'] }
  };

  T[1] = {
    name: 'Cold Comet', place: 'Comet Brindle', intro: 'Your first night watch. An easy one.',
    alert: ['PRIORITY SIGNAL', 'Meridian to Cadet. Report to the bridge.'],
    a: ['sys|ISV MERIDIAN. NIGHT WATCH. CADET DECK.', 'tobbo|Beep. You are awake. Good. Nobody is awake at this hour. Except me. I am always awake.', 'wren|Good evening, Cadet. The survey of comet Brindle is eighteen minutes from done. Captain Rook has asked you to watch the scanner.', 'rook|It is a quiet run, Cadet. The easiest watch on the ship. Try not to break anything.'],
    choiceA: { prompt: 'Tobbo is holding out a small tool.', opts: [
      { t: 'Take it and say thanks', say: ['tobbo|Beep beep! I made it myself. It is for emergencies.', 'sys|Tobbo gave you a spare hint.'], perk: 'token' },
      { t: 'Ask what it does first', say: ['tobbo|It turns screws. And sometimes feelings.', 'sys|Armour plating added. Your next mistake costs nothing.'], perk: 'armor' }] },
    b: ['wren|Cadet, the comet tail is brighter than the survey predicted.', 'sef|Navigation here. Nothing to worry about. Probably. The dust is thicker than the charts say.', 'sys|SCANNER NOISE RISING'],
    choiceB: { prompt: 'Sef asks if he should wake the Captain.', opts: [
      { t: 'Yes, wake her', say: ['rook|I am already awake. I was making tea. Good call, Cadet.', 'sys|The Captain primed the shields. +1 shield for your next flight.'], perk: 'shield' },
      { t: 'Not yet, watch a little longer', say: ['sef|Okay. Watching. Very carefully. Watching.', 'sys|Sef sent a free hint your way.'], perk: 'token' }] },
    c1: ['wren|The scanner is blind in this dust. Work the numbers by hand, Cadet. I will check them.'],
    c: ['sys|ALARM. DUST JET. HULL SENSORS DARK.', 'rook|All hands. A jet of dust has hit us. We are being pushed toward the comet.', 'wren|The ship cannot steer through the dust. Cadet, take the scout ship and clear a path.'],
    d: ['wren|The path is clear for now. But the main engines are overheating.', 'tobbo|Beep! That is bad. That is exactly the kind of bad I was built for.'],
    choiceD: { prompt: 'Tobbo wants to go into the engine room.', opts: [
      { t: 'Let him go ahead', say: ['tobbo|Brave robot! Very brave robot!', 'sys|Tobbo is rerouting power. +1 shield next flight.'], perk: 'shield' },
      { t: 'Go with him', say: ['tobbo|Beep. Two is better than one.', 'sys|Armour plating added.'], perk: 'armor' }] },
    p1: ['wren|The engine fuses are scrambled. Reroute the power. Every row and column must balance.'],
    c2: ['tobbo|Tools out. Crates to move, panels to fix, power to check. Show me what you can do.'],
    e: ['rook|The comet is still pulling us in. Cadet, how long have we got?', 'sef|Eleven minutes, maybe. Maybe less. I hate maybe.', 'sys|DISTANCE TO NUCLEUS CLOSING'],
    p2: ['wren|The thruster controls are locked behind a code. Find the pattern.'],
    f: ['rook|Here is the plan. Burn the main engines when the numbers are right. Get it wrong and we kiss a comet. Cadet, the numbers are yours.'],
    choiceF: { prompt: 'Which burn do you trust?', opts: [
      { t: 'A long, gentle burn', say: ['wren|Sensible. A long burn is kind to the engines.'] },
      { t: 'A short, hard burn', say: ['sef|Bold. I like bold. I also dislike bold.'] }] },
    c3: ['wren|Final numbers, Cadet. Two calculations. Then we burn.'],
    g: ['sys|BURN COMPLETE', 'wren|The Meridian is clear. Comet Brindle is falling behind us.', 'rook|Cadet, that was not a quiet run. It was a very good one.', 'tobbo|Beep beep beep. (He is crying happy oil.)', 'rook|Welcome to the crew. Properly this time.'],
    roam: ['Brindle Tail Beacon', 'The Cold Shelf', 'Safe Lane Gate'],
    kinds: { c1: ['scan', 'impact'], c2: ['lift', 'repair'], c3: ['impact', 'pods'] }
  };

  T[2] = {
    name: 'Pell Station', place: 'The mining barge Pell', intro: 'A distress call. Forty-two miners.',
    alert: ['DISTRESS CALL', 'Mining barge Pell. Reactor overload. Please respond.'],
    a: ['sys|ISV MERIDIAN. SECOND WATCH. ENSIGN DECK.', 'wren|Ensign, a distress call just came in. The mining barge Pell. Forty-two crew.', 'dag|This is Foreman Dag on the Pell. Our reactor is running hot and the lifts are jammed. We cannot get out.', 'rook|Ensign, set a course. We are the only ship in range.'],
    choiceA: { prompt: 'Sef is frozen at the console.', opts: [
      { t: 'Take the helm yourself', say: ['sef|Thank you. I will do the radio. I am good at radio.', 'sys|Armour plating added.'], perk: 'armor' },
      { t: 'Talk him through it', say: ['sef|Okay. Breathing. Steering. Both at once.', 'sys|A free hint, from a calmer Sef.'], perk: 'token' }] },
    b: ['wren|The Pell is tumbling slowly. Its reactor is heating. Estimated overload in under an hour.', 'tobbo|Beep. I have never rescued miners before. I have rescued a toaster.', 'rook|Ensign, we need to know where the Pell is before we dock. Scanner first.'],
    choiceB: { prompt: 'Captain Rook asks for your call: dock fast, or scan first?', opts: [
      { t: 'Scan first', say: ['rook|Good. Careful over quick.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Dock fast', say: ['rook|Bold. Keep your eyes open.', 'sys|A free hint, in case it goes wrong.'], perk: 'token' }] },
    c1: ['wren|The Pell is tumbling through a debris belt. I need ranges and times, Ensign.'],
    c: ['sys|COLLISION WARNING. DEBRIS BELT.', 'rook|Rocks, everywhere. Ensign, take the scout ship and clear the dock approach.', 'dag|Please hurry. It is getting very warm in here.'],
    d: ['wren|The approach is clear. Docking in progress.', 'dag|We can hear you! The lifts are still stuck. Twelve of us are in the lower deck.', 'tobbo|Beep! Lifts! I love lifts!'],
    choiceD: { prompt: 'The lower deck is hot and the lift is jammed.', opts: [
      { t: 'Send Tobbo down the shaft', say: ['tobbo|Beep! On my way! Please do not drop me!', 'sys|Tobbo is on his way. +1 shield next flight.'], perk: 'shield' },
      { t: 'Cut the lift power first', say: ['wren|Sensible. A jammed lift can swing.', 'sys|Armour plating added.'], perk: 'armor' }] },
    p1: ['wren|The lift fuse board is scrambled. Get the power balanced again.'],
    c2: ['dag|Crates are blocking the exit. And the hull panels are damaged. And we are running low on power. Anything you can do, Ensign.'],
    e: ['sys|REACTOR TEMPERATURE RISING', 'rook|Everyone is aboard the Meridian except Dag and three miners. Ensign, the reactor will not wait.', 'dag|I am staying until the last miner is out. That is the job.'],
    p2: ['wren|The last bulkhead is code locked. Find the pattern before the reactor blows.'],
    f: ['rook|We pull away now and the Pell will go. The question is how far we need to be, and how fast. Ensign, work it out.'],
    choiceF: { prompt: 'How do you want to leave?', opts: [
      { t: 'Full burn, straight away', say: ['sef|Gripping the console now. Gripping.'] },
      { t: 'Steady burn, shields up', say: ['wren|Steady is safest. Shields at maximum.'] }] },
    c3: ['wren|Two calculations. Then we go.'],
    g: ['sys|PELL REACTOR OVERLOAD. ALL CREW CLEAR.', 'dag|Forty-two out of forty-two. I counted twice.', 'rook|Ensign, that was good flying and good thinking. I mean it.', 'tobbo|Beep. I rescued a whole barge. I am going to tell the toaster.'],
    roam: ['Pell Approach', 'The Slag Belt', 'Docking Ring'],
    kinds: { c1: ['scan', 'impact'], c2: ['lift', 'power'], c3: ['pods', 'impact'] }
  };

  T[3] = {
    name: 'The Long Drift', place: 'The gravity shear', intro: 'Space is pulling the ferry apart.',
    alert: ['GRAVITY SHEAR', 'Unknown force. Ferry Little Orla is adrift.'],
    a: ['sys|ISV MERIDIAN. DEEP SPACE. LIEUTENANT DECK.', 'wren|Lieutenant, there is something strange ahead. A shear in gravity. It bends the stars.', 'sef|The ferry Little Orla is inside it. A hundred and twenty passengers. Their engines have stopped.', 'rook|Lieutenant, you have the watch. Plot an approach.'],
    choiceA: { prompt: 'Sef wants to go in at full speed.', opts: [
      { t: 'Hold at the edge first', say: ['rook|Textbook. Well done.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Edge in slowly', say: ['sef|Slowly. Yes. Slowly is my second favourite speed.', 'sys|Armour plating added.'], perk: 'armor' }] },
    b: ['wren|The shear is getting stronger. Objects inside it are being stretched toward the centre.', 'mira|Little Orla calling. This is Captain Mira. We are being pulled sideways. The children are scared.', 'tobbo|Beep. Please do not be scared. I am small, but I am very good at hugs.'],
    choiceB: { prompt: 'Captain Mira asks what she should tell the passengers.', opts: [
      { t: 'Stay in their seats, help is coming', say: ['mira|Understood. Seats and seat belts.', 'sys|Free hint from Wren.'], perk: 'token' },
      { t: 'Move to the middle of the ship', say: ['mira|Good thinking. The middle is steadier.', 'sys|Armour plating added.'], perk: 'armor' }] },
    c1: ['wren|The shear distorts my sensors. I need fractions of fuel, distances and times worked by hand, Lieutenant.'],
    c: ['sys|ALARM. SHEAR SURGE.', 'rook|Rocks are being dragged in with us. Lieutenant, take the scout ship and shield the ferry.', 'mira|They are right behind us!'],
    d: ['wren|The ferry is shielded. But we are both still drifting.', 'sef|The ferry has no working power. We could tow it, but our tow cable is old.', 'tobbo|Beep. I love old cables. They have stories.'],
    choiceD: { prompt: 'Do you tow the ferry now, or fix its power first?', opts: [
      { t: 'Fix its power first', say: ['wren|The power core is the faster fix.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Tow it now', say: ['rook|Brave. The cable is rated for a lot less than we think.', 'sys|A free hint, just in case.'], perk: 'token' }] },
    p1: ['wren|The ferry power board is scrambled. Balance every line.'],
    c2: ['mira|Our cargo shifted. There are damaged panels and we are low on power. Lieutenant, can you help?'],
    e: ['sys|SHEAR AT MAXIMUM', 'rook|The shear is about to close. We have one clear moment to get out. Lieutenant, find us a route.', 'sef|A route through the middle. Nobody likes the middle.'],
    p2: ['wren|The drive lock needs a code. The pattern is in the shear itself.'],
    f: ['rook|Time and distance, Lieutenant. If you are right, we get out. If you are wrong, we drift forever.'],
    choiceF: { prompt: 'Which way out?', opts: [
      { t: 'Through the thin side', say: ['wren|The thin side has less pull. A sensible choice.'] },
      { t: 'Straight up and over', say: ['sef|Up and over. I will stop looking at the stars.'] }] },
    c3: ['wren|Two calculations. Then we pull out together.'],
    g: ['sys|SHEAR CLOSING BEHIND US', 'mira|All one hundred and twenty are safe. I cannot thank you enough.', 'rook|Lieutenant, you read that shear better than I did. Remember it.', 'tobbo|Beep. The children waved at me. I waved back with both arms.'],
    roam: ['Shear Edge', 'Ferry Wake', 'The Calm Pocket'],
    kinds: { c1: ['scan', 'repair'], c2: ['lift', 'power'], c3: ['scan', 'pods'] }
  };

  T[4] = {
    name: 'Stone Rain', place: 'Halcyon Station', intro: 'A swarm of rock, and four thousand people.',
    alert: ['RED ALERT', 'Asteroid swarm. Halcyon Station in its path.'],
    a: ['sys|ISV MERIDIAN. HALCYON SECTOR. COMMANDER DECK.', 'wren|Commander, a swarm of rock is heading for Halcyon Station. Four thousand people live there.', 'rook|Fleet command says we are the only ship in reach. Commander, you will lead this one.', 'sef|No pressure. Just four thousand people.'],
    choiceA: { prompt: 'Rook asks how you want the team to work.', opts: [
      { t: 'Split the work, everyone has a job', say: ['rook|Good. Clear jobs make a calm bridge.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Keep it tight, everyone checks everything', say: ['wren|Double checking. I approve.', 'sys|Free hint from Wren.'], perk: 'token' }] },
    b: ['wren|The swarm will arrive in under an hour. The biggest rock is the size of a small moon.', 'sef|If we nudge it just right, the whole swarm shifts. If we nudge it wrong, it speeds up.', 'tobbo|Beep. Nudging. I am a world champion at nudging.'],
    choiceB: { prompt: 'Which rock do you aim at first?', opts: [
      { t: 'The biggest', say: ['rook|The big one sets the pace. Understood.', 'sys|Armour plating added.'], perk: 'armor' },
      { t: 'The fastest', say: ['sef|The fastest. Because of course.', 'sys|A free hint, from Sef.'], perk: 'token' }] },
    c1: ['wren|Commander, I need exact ranges and times. Percentages and fractions of the swarm too.'],
    c: ['sys|ALARM. SWARM CONTACT.', 'rook|The first rocks are on us. Commander, take the scout ship and clear the outer ring.', 'sef|Eyes front. Rocks in all directions.'],
    d: ['wren|Outer ring clear. But the swarm has a core. A big dark rock with a solid heart.', 'rook|If we can crack that core, the rest will scatter.', 'tobbo|Beep. I can make a loud noise if that helps.'],
    choiceD: { prompt: 'The Meridian has two ways to help the station.', opts: [
      { t: 'Warn the station and start evacuation', say: ['wren|Sending warnings now. Pods are loading.', 'sys|Armour plating added.'], perk: 'armor' },
      { t: 'Put every bit of power into the shields', say: ['rook|Shields at maximum. Do not waste it.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' }] },
    p1: ['wren|The station defence grid is scrambled. Reroute it, Commander.'],
    c2: ['rook|We need to fix the Meridian before the next wave. Panels, cargo and power, Commander.'],
    e: ['sys|CORE ROCK AT 600 KM', 'sef|It is spinning. It is huge. It is looking at us.', 'rook|Commander, one more run with the scout. Break the core.'],
    p2: ['wren|The station tug lock is code protected. Find the pattern and take control.'],
    f: ['rook|Time to impact, pods, and the tug burn. All of them, Commander. Four thousand people are counting on you.'],
    choiceF: { prompt: 'Final decision: evacuate first or tug first?', opts: [
      { t: 'Evacuate first', say: ['rook|People first. I would do the same.'] },
      { t: 'Tug first', say: ['wren|Tugging first. The numbers support it.'] }] },
    c3: ['wren|Two calculations. Then we go.'],
    g: ['sys|CORE BROKEN. SWARM SCATTERED.', 'rook|Commander, four thousand people just slept through the best rescue I have ever seen.', 'sef|I only screamed a little. You may disagree.', 'tobbo|Beep. I knew you could do it. I did not know I knew.'],
    roam: ['Halcyon Outer Marker', 'The Rubble Field', 'Station Gate Seven'],
    kinds: { c1: ['impact', 'repair'], c2: ['lift', 'course'], c3: ['impact', 'pods'] }
  };

  T[5] = {
    name: 'Last Light', place: 'The star Ember', intro: 'Wren is failing. A solar flare is coming.',
    alert: ['SOLAR FLARE', 'The star Ember. Impact in under an hour.'],
    a: ['sys|ISV MERIDIAN. THE EMBER SYSTEM. CAPTAIN DECK.', 'rook|Captain. A solar flare is coming and Halcyon Station is in its path. I am trapped in the medbay behind a bulkhead.', 'rook|I am passing command to you. The Meridian is yours.', 'wren|Captain, my core is overheating. I may not last the flare.'],
    choiceA: { prompt: 'Your first order as Captain.', opts: [
      { t: 'Wren, keep thinking, I will manage the rest', say: ['wren|Thank you, Captain. I will keep everything I can.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Everyone, stay calm. Report to me.', say: ['sef|Reporting. Calmly. Reporting calmly.', 'sys|Armour plating added.'], perk: 'armor' }] },
    b: ['wren|The flare will hit in forty minutes. It will fry the station and its pods.', 'sef|If we tow the station behind the moon, it will hide from the flare.', 'tobbo|Beep. Captain, I will fix Wren. I do not know how. But I will.'],
    choiceB: { prompt: 'Wren asks to give you her processing power for the flight.', opts: [
      { t: 'Yes, but only what you can spare', say: ['wren|Understood. I will keep a little back.', 'sys|Free hint from Wren.'], perk: 'token' },
      { t: 'No, rest, I will do the sums', say: ['wren|Thank you. I will rest. Do not let me down.', 'sys|Armour plating added.'], perk: 'armor' }] },
    c1: ['wren|Captain, I cannot check these as quickly as before. Please be careful.'],
    c: ['sys|ALARM. FLARE DEBRIS.', 'sef|Rocks from the star are coming through. Hot ones.', 'wren|Captain, take the scout ship. Clear the way to the station.'],
    d: ['wren|The way is clear for now. Station tow cables are ready.', 'sef|The cables are old and the station is heavy.', 'tobbo|Beep. I will hold the end. I have very strong arms, for a small robot.'],
    choiceD: { prompt: 'The station is heavy. How do you use the tugs?', opts: [
      { t: 'All tugs together, one big pull', say: ['sef|One big pull. Big.', 'sys|Shields primed. +1 shield next flight.'], perk: 'shield' },
      { t: 'Tugs in turns, smaller pulls', say: ['wren|Safer for the cables. Slower.', 'sys|A free hint.'], perk: 'token' }] },
    p1: ['wren|My own core is scrambled. Captain, balance the fuse board. Every line.'],
    c2: ['tobbo|I need cargo moved and panels fixed. Two jobs, Captain.'],
    e: ['sys|FLARE ARRIVES IN 12 MINUTES', 'sef|The moon is close. If we tuck behind it we live.', 'wren|The route is code locked. My memory is faded. Captain, you will need to find the pattern yourself.'],
    p2: ['wren|The route lock. Find the pattern.'],
    f: ['rook|(From behind the bulkhead.) Captain, I knew you could do it. Now do the last of it. Distance, time and pods.'],
    choiceF: { prompt: 'Wren offers to hold the shields on her own, risking her memory.', opts: [
      { t: 'No. We do this together', say: ['wren|Then together it is. Thank you, Captain.'] },
      { t: 'Yes, hold the shields', say: ['wren|Holding. It is warm in here. It is a good kind of warm.'] }] },
    c3: ['wren|Two last calculations. Then we tuck behind the moon.'],
    g: ['sys|FLARE PASSED. ALL SHIPS SAFE.', 'wren|Captain, I am still here. A little dim, but still here.', 'rook|Captain, the bulkhead opened. I could not be prouder. The Meridian is in good hands.', 'tobbo|Beep beep beep beep. I fixed Wren. With a hug.', 'sys|ACADEMY COMPLETE. WELCOME HOME, CAPTAIN.'],
    roam: ['Ember Outpost', 'The Moon Shadow', 'Shelter Gate'],
    kinds: { c1: ['scan', 'power'], c2: ['lift', 'repair'], c3: ['scan', 'pods'] }
  };
})();
