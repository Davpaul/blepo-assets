/* SATs Reasoning Practice: learner screen. No sounds, no animation on answers. */
(function () {
  'use strict';
  var SR = window.SR, cfg = window.SR_CFG || {}, U = SR.util;
  var root = document.getElementById('sr-app');
  if (!root) return;

  var S = { settings: {}, mastery: {}, game: SR.game.fresh(), custom: [], stats: {}, templates: [], money: null };
  var sess = null, qs = null, timer = null, spotState = null;

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag), i, c;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    });
    for (i = 2; i < arguments.length; i++) {
      c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) { c.forEach(function (x) { if (x) e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); }); continue; }
      e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    }
    return e;
  }
  /* text with a/b drawn as a stacked fraction */
  function rich(str) {
    var frag = document.createDocumentFragment(), re = /(\d+)\/(\d+)/g, last = 0, m;
    str = String(str);
    while ((m = re.exec(str))) {
      frag.appendChild(document.createTextNode(str.slice(last, m.index)));
      frag.appendChild(h('span', { class: 'sr-fr' }, h('span', null, m[1]), h('span', null, m[2])));
      last = m.index + m[0].length;
    }
    frag.appendChild(document.createTextNode(str.slice(last)));
    return frag;
  }
  function mount(node) {
    root.innerHTML = '';
    node.classList.add('sr-enter');
    root.appendChild(node);
    root.scrollTop = 0; window.scrollTo(0, 0);
    runCounts();
  }
  /* numbers settle on their value instead of jumping */
  function runCounts() {
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    Array.prototype.forEach.call(root.querySelectorAll('.sr-count'), function (el) {
      var to = +el.getAttribute('data-to') || 0, from = +el.getAttribute('data-from') || 0, fmt = el.getAttribute('data-fmt') === 'p' ? pence : String;
      if (calm || from === to) { el.textContent = fmt(to); return; }
      var t0 = null;
      (function step(now) {
        if (t0 === null) t0 = now;
        var k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(Math.round(from + (to - from) * e));
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }
  function ring(frac, label, title) {
    var NS = 'http://www.w3.org/2000/svg', r = 27, c = 2 * Math.PI * r;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 62 62');
    var t = document.createElementNS(NS, 'circle'), v = document.createElementNS(NS, 'circle');
    [t, v].forEach(function (e) { e.setAttribute('cx', 31); e.setAttribute('cy', 31); e.setAttribute('r', r); });
    t.setAttribute('class', 'trk'); v.setAttribute('class', 'val');
    v.style.strokeDasharray = c; v.style.strokeDashoffset = c;
    svg.appendChild(t); svg.appendChild(v);
    setTimeout(function () { v.style.strokeDashoffset = c * (1 - Math.max(0.03, Math.min(1, frac))); }, 30);
    return h('div', { class: 'sr-ring', title: title || 'Progress' }, svg, h('b', null, label));
  }
  function seenKey(n) { return 'sr_seen_' + (cfg.user || 0) + '_' + n; }
  function remember(k, v) { try { localStorage.setItem(seenKey(k), String(v)); } catch (e) { /* ignore */ } }
  function recall(k) { try { var v = localStorage.getItem(seenKey(k)); return v === null ? null : +v; } catch (e) { return null; } }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + U.pad(s % 60); }

  /* ---------- server ---------- */
  function api(path, method, body) {
    return fetch(cfg.rest + path, {
      method: method || 'GET', credentials: 'same-origin',
      headers: { 'X-WP-Nonce': cfg.nonce, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  var QKEY = 'sr_queue_' + (cfg.user || 0);
  function queue(item) { try { var q = JSON.parse(localStorage.getItem(QKEY) || '[]'); q.push(item); localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) { /* storage unavailable */ } }
  function flush() {
    var q; try { q = JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (e) { q = []; }
    if (!q.length) return;
    localStorage.removeItem(QKEY);
    q.reduce(function (p, item) { return p.then(function () { return api('attempt', 'POST', item); }); }, Promise.resolve())
      .catch(function () { q.forEach(queue); });
  }
  function saveAttempt(payload) {
    return api('attempt', 'POST', payload).then(function (r) { if (r && r.money) S.money = r.money; return r; }).catch(function () { queue(payload); });
  }
  function saveGame() { return api('game', 'POST', { game: S.game }).catch(function () { /* saved with the next attempt */ }); }

  function buildTemplates() {
    var custom = [];
    (S.custom || []).forEach(function (d) { try { if (!SR.testCustom(d)) custom.push(SR.customTemplate(d)); } catch (e) { /* skip broken custom item */ } });
    S.templates = SR.templates.concat(custom);
  }

  /* ---------- space visuals ---------- */
  var NS = 'http://www.w3.org/2000/svg', gid = 0;
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]);
    return e;
  }
  var PLANET = {
    N: ['#7fd4ff', '#2a6fb0'], C: ['#ffb36b', '#c4521f'], F: ['#ff8fd0', '#9b2f86'], R: ['#8df2c1', '#1f8a62'], A: ['#c3a6ff', '#5a38b8'],
    M: ['#ffe27a', '#c58a14'], G: ['#9fb6ff', '#3550b5'], P: ['#ff9d9d', '#b02f3b'], S: ['#7ff0f0', '#14808c'], X: ['#d0d5e8', '#6a7396']
  };
  function planetSvg(key, frac, stageAvg, state) {
    var id = 'srg' + (++gid), col = PLANET[key] || PLANET.X, R = 33, c = 2 * Math.PI * R;
    var arc = svg('circle', { cx: 40, cy: 40, r: R, class: 'arc' });
    arc.style.strokeDasharray = c; arc.style.strokeDashoffset = c;
    setTimeout(function () { arc.style.strokeDashoffset = c * (1 - Math.max(0, Math.min(1, frac))); }, 60);
    var moons = [];
    for (var i = 0; i < 5; i++) {
      var a = (-90 + i * 20 - 40) * Math.PI / 180;
      moons.push(svg('circle', { cx: 40 + 38 * Math.cos(a + Math.PI), cy: 40 + 38 * Math.sin(a + Math.PI), r: 2.2, class: i < Math.round(stageAvg) ? 'moon on' : 'moon' }));
    }
    return svg.apply(null, ['svg', { viewBox: '0 0 80 80', class: 'sr-planet-svg' },
      svg('defs', {}, svg('radialGradient', { id: id, cx: '35%', cy: '30%', r: '75%' },
        svg('stop', { offset: '0%', 'stop-color': col[0] }), svg('stop', { offset: '100%', 'stop-color': col[1] }))),
      svg('circle', { cx: 40, cy: 40, r: R, class: 'orbit' }), arc,
      svg('circle', { cx: 40, cy: 40, r: 21, fill: 'url(#' + id + ')', class: 'body' }),
      state === 'new' ? svg('circle', { cx: 40, cy: 40, r: 21, class: 'mist' }) : null].concat(moons));
  }
  function strandStats() {
    var by = {};
    var avail = {}; SR.available(S.templates, S.mastery, S.settings).forEach(function (t) { avail[t.id] = 1; });
    S.templates.forEach(function (t) {
      var m = SR.meta && SR.meta[t.id], k = m ? m.strandKey : 'X';
      var o = by[k] = by[k] || { key: k, name: k === 'X' ? 'Your own questions' : SR.strands[k], total: 0, seen: 0, score: 0, stage: 0, open: false };
      o.total++;
      var st = S.mastery[t.id];
      if (st && st.att > 0) { o.seen++; o.score += SR.score(st); o.stage += st.stage; }
      if (avail[t.id] || t.paper === 'spot') o.open = true;
    });
    return Object.keys(by).map(function (k) { var o = by[k]; o.avgScore = o.seen ? o.score / o.seen : 0; o.avgStage = o.seen ? o.stage / o.seen : 0; return o; });
  }
  function weekStrip() {
    var hist = (S.stats && S.stats.history) || [], days = hist.slice(-7), goal = S.settings.daily_goal || 10;
    var L = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    var strip = h('div', { class: 'sr-week' });
    days.forEach(function (d, i) {
      var dt = new Date(d.d + 'T12:00:00'), today = i === days.length - 1, frac = Math.min(1, d.ok / goal);
      strip.appendChild(h('div', { class: 'sr-day' + (d.met ? ' met' : '') + (today ? ' today' : '') },
        h('span', { class: 'sr-dot', style: '--f:' + Math.round(frac * 100) + '%' }, d.met ? '✦' : ''),
        h('small', null, L[dt.getDay()])));
    });
    return strip;
  }
  function flightLog() {
    var hist = (S.stats && S.stats.history) || [], goal = S.settings.daily_goal || 10, W = 300, H = 90, pad = 4;
    var mx = Math.max(goal, Math.max.apply(null, hist.map(function (d) { return d.ok; }).concat([1]))) * 1.1, bw = W / Math.max(1, hist.length);
    var node = svg('svg', { viewBox: '0 0 ' + W + ' ' + (H + 16), class: 'sr-log', role: 'img', 'aria-label': 'Right answers per day over the last two weeks' });
    var gy = H - (goal / mx) * H;
    node.appendChild(svg('line', { x1: 0, x2: W, y1: gy, y2: gy, class: 'goalline' }));
    hist.forEach(function (d, i) {
      var bh = Math.max(d.ok ? 3 : 1, (d.ok / mx) * H), x = i * bw + pad / 2, r = svg('rect', { x: x, width: bw - pad, rx: 3, class: 'bar' + (d.met ? ' met' : '') });
      r.setAttribute('y', H); r.setAttribute('height', 0);
      setTimeout(function () { r.setAttribute('y', H - bh); r.setAttribute('height', bh); }, 40 + i * 35);
      node.appendChild(r);
      var t = svg('text', { x: x + (bw - pad) / 2, y: H + 12, 'text-anchor': 'middle', class: 'lbl' }); t.textContent = d.d.slice(8);
      node.appendChild(t);
    });
    return node;
  }

  /* ---------- badges ---------- */
  var BADGES = [
    { id: 'launch', name: 'First launch', desc: 'Finish a lesson', test: function (c) { return c.lessons >= 1; } },
    { id: 'clean', name: 'Clean flight', desc: 'A lesson with no wrong answers', test: function (c) { return c.perfect; } },
    { id: 'streak3', name: 'Three in orbit', desc: 'Three days in a row', test: function (c) { return c.streak >= 3; } },
    { id: 'streak7', name: 'Week in orbit', desc: 'Seven days in a row', test: function (c) { return c.streak >= 7; } },
    { id: 'streak14', name: 'Deep space', desc: 'Fourteen days in a row', test: function (c) { return c.streak >= 14; } },
    { id: 'ok100', name: '100 right', desc: '100 correct answers', test: function (c) { return c.okTotal >= 100; } },
    { id: 'ok500', name: '500 right', desc: '500 correct answers', test: function (c) { return c.okTotal >= 500; } },
    { id: 'seen25', name: 'Explorer', desc: 'Try 25 question types', test: function (c) { return c.seen >= 25; } },
    { id: 'seen60', name: 'Cartographer', desc: 'Try 60 question types', test: function (c) { return c.seen >= 60; } },
    { id: 'master', name: 'Locked in', desc: 'Secure any question type at the top stage', test: function (c) { return c.mastered >= 1; } }
  ];
  function badgeCtx(extra) {
    var seen = 0, mastered = 0;
    Object.keys(S.mastery).forEach(function (k) { var m = S.mastery[k]; if (m && m.att > 0 && k.indexOf('__') !== 0) { seen++; if (m.stage >= 5 && (m.mastered || 0) >= 1) mastered++; } });
    return Object.assign({ lessons: S.game.lessons || 0, okTotal: S.game.okTotal || 0, streak: (S.stats && S.stats.streak) || 0, seen: seen, mastered: mastered, perfect: false }, extra || {});
  }
  function awardBadges(extra) {
    var have = S.game.badges = S.game.badges || [], ctx = badgeCtx(extra), fresh = [];
    BADGES.forEach(function (b) { if (have.indexOf(b.id) < 0 && b.test(ctx)) { have.push(b.id); fresh.push(b); } });
    return fresh;
  }

  /* ---------- home ---------- */
  function home() {
    clearInterval(timer); sess = null; qs = null;
    var lv = SR.levelFor(S.game.xp), g = S.game, goal = S.settings.daily_goal || 10, okToday = (S.stats && S.stats.ok) || 0, streak = (S.stats && S.stats.streak) || 0;
    var total = SR.game.total(g), canvas = h('canvas', { width: 240, height: 240, class: 'sr-canvas', 'aria-label': 'Hidden picture' });
    var complete = g.n >= total;
    var msg = h('p', { class: 'sr-msg', 'aria-live': 'polite' });
    var guess = h('input', { type: 'text', class: 'sr-input', placeholder: 'What is it?', autocomplete: 'off', autocapitalize: 'none' });
    function doGuess() {
      if (!guess.value.trim()) return;
      if (SR.game.guess(g, guess.value)) {
        SR.game.draw(canvas, g, true);
        var name = SR.game.current(g).id;
        SR.game.next(g); saveGame();
        msg.textContent = 'Yes, it was a ' + name + '. A new picture is ready.';
        guess.value = '';
        setTimeout(function () { home(); }, 1800);
      } else { msg.textContent = 'Not yet. Keep earning pixels and look again.'; }
    }
    var met = okToday >= goal;
    var startBtn = h('button', { class: 'sr-btn sr-primary sr-launch', onclick: startSession }, met ? 'Fly an extra mission' : 'Start today\'s mission');

    var topics = {};
    S.templates.forEach(function (t) { (topics[t.topic] = topics[t.topic] || []).push(t); });
    var avail = {}; SR.available(S.templates, S.mastery, S.settings).forEach(function (t) { avail[t.id] = 1; });
    var list = h('div', { class: 'sr-topics' });
    Object.keys(topics).forEach(function (name) {
      var ts = topics[name], seen = ts.filter(function (t) { return S.mastery[t.id] && S.mastery[t.id].att > 0; });
      var open = ts.some(function (t) { return avail[t.id] || t.paper === 'spot'; });
      var avg = seen.length ? seen.reduce(function (a, t) { return a + S.mastery[t.id].stage; }, 0) / seen.length : 0;
      var score = seen.length ? Math.round(seen.reduce(function (a, t) { return a + SR.score(S.mastery[t.id]); }, 0) / seen.length) : 0;
      var dots = h('span', { class: 'sr-dots' });
      for (var i = 1; i <= 5; i++) dots.appendChild(h('i', { class: i <= Math.round(avg) ? 'on' : '' }));
      list.appendChild(h('div', { class: 'sr-topic' + (open ? '' : ' locked') },
        h('span', { class: 'sr-tname' }, name), dots,
        h('span', { class: 'sr-tscore' }, open ? (seen.length ? score + '%' : 'new') : 'soon')));
    });

    var map = h('div', { class: 'sr-map' });
    var strands = strandStats(), explored = 0, totalFam = 0;
    strands.forEach(function (o) {
      explored += o.seen; totalFam += o.total;
      var state = !o.open ? 'locked' : (o.seen ? 'seen' : 'new');
      map.appendChild(h('div', { class: 'sr-planet ' + state },
        planetSvg(o.key, o.avgScore / 100, o.avgStage, state),
        h('b', null, o.name), h('small', null, o.open ? (o.seen ? Math.round(o.avgScore) + '% sure · ' + o.seen + '/' + o.total : 'unexplored · ' + o.total + ' types') : 'locked')));
    });
    var badges = g.badges || [];
    var badgeRow = h('div', { class: 'sr-badges' }, BADGES.map(function (b) { return h('div', { class: 'sr-badge' + (badges.indexOf(b.id) >= 0 ? ' got' : ''), title: b.desc }, h('i', null, badges.indexOf(b.id) >= 0 ? '✦' : '·'), h('span', null, b.name), h('small', null, b.desc)); }));

    var node = h('div', { class: 'sr-wrap' },
      h('header', { class: 'sr-top' },
        h('div', null, h('h2', null, 'Hello ' + (cfg.name || '')), h('p', { class: 'sr-sub' }, 'Rank ' + lv.level + ' · ' + lv.title + ' · ' + g.xp + ' XP')),
        ring(lv.into / lv.need, String(lv.level))),
      h('section', { class: 'sr-card sr-mission' },
        h('h3', null, 'Today\'s mission'),
        h('div', { class: 'sr-goalrow' },
          ring(okToday / goal, okToday + '/' + goal),
          h('div', null,
            h('p', { class: 'sr-bigline' }, met ? 'Mission complete' : (goal - okToday) + ' right answer' + (goal - okToday === 1 ? '' : 's') + ' to go'),
            h('p', { class: 'sr-sub' }, streak ? '✦ ' + streak + ' day' + (streak === 1 ? '' : 's') + ' in orbit' : 'Meet the goal to start a streak'))),
        weekStrip(), moneyLine(), startBtn),
      h('section', { class: 'sr-card' },
        h('h3', null, 'Star map'),
        h('p', { class: 'sr-sub' }, explored + ' of ' + totalFam + ' question types explored. Each planet shows how sure the app is that you can do that kind of question. The small moons show the stage reached.'),
        map),
      h('section', { class: 'sr-card' },
        h('h3', null, 'Flight log'),
        h('p', { class: 'sr-sub' }, 'Right answers per day, last 14 days. The dashed line is the daily goal.'),
        flightLog()),
      h('section', { class: 'sr-card' },
        h('h3', null, 'Mystery object'),
        h('p', { class: 'sr-sub' }, g.n + ' of ' + total + ' pixels. Each right answer reveals one.'),
        h('div', { class: 'sr-plate' }, canvas),
        complete ? h('p', { class: 'sr-ok' }, 'The picture is complete. Name it to unlock the next one.') : null,
        h('div', { class: 'sr-row' }, guess, h('button', { class: 'sr-btn', onclick: doGuess }, 'Guess')),
        msg),
      h('section', { class: 'sr-card' }, h('h3', null, 'Badges'), badgeRow),
      h('details', { class: 'sr-card' }, h('summary', null, 'All skills'), list));
    mount(node);
    var lastImg = recall('img'), lastN = recall('n');
    SR.game.draw(canvas, g, false, lastImg === g.img && lastN !== null ? lastN : g.n);
    remember('img', g.img); remember('n', g.n);
    guess.addEventListener('keydown', function (e) { if (e.key === 'Enter') doGuess(); });
  }

  function pence(n) { return n >= 100 ? '\u00a3' + (n / 100).toFixed(2) : n + 'p'; }
  function moneyLine() {
    var m = S.money;
    if (!S.settings.money_on || !m) return null;
    var owed = Math.max(0, m.earned - m.paid), prev = recall('money');
    remember('money', owed);
    return h('p', { class: 'sr-money' }, 'Saved up ', h('b', { class: 'sr-count', 'data-to': owed, 'data-from': prev === null ? owed : prev, 'data-fmt': 'p' }, pence(owed)), m.cap ? '  \u00b7  today ' + m.today + 'p of ' + m.cap + 'p' : '');
  }

  /* ---------- session ---------- */
  function startSession() {
    var target = S.settings.session_len || 10;
    sess = { i: 0, ok: 0, wrong: 0, n: target, cap: Math.max(target + 4, Math.ceil(target * 1.7)), results: [], used: {}, retry: [], changes: [], pix: 0, lastTid: null, lastTopic: null, spotFails: 0, startXp: S.game.xp, startOk: (S.stats && S.stats.ok) || 0 };
    var every = Math.max(1, S.settings.spot_every || 1), count = S.game.sessions || 0;
    S.game.sessions = count + 1;
    var warm = S.settings.spot_warmup !== false && count % every === 0 && SR.chooseSpot(S.templates, S.mastery, null, Math.random, Date.now());
    if (warm) spotRound(); else nextQ();
  }

  function newSeed() { return Math.floor(Math.random() * 2147483000) + 1; }
  function stateFor(tpl) { return S.mastery[tpl.id] || SR.newState(tpl, S.mastery, S.templates); }

  function nextQ() {
    if (sess.ok >= sess.n || sess.i >= sess.cap) return summary();
    var tpl = null, k;
    for (k = 0; k < sess.retry.length; k++) if (sess.retry[k].due <= sess.i) { tpl = sess.retry.splice(k, 1)[0].tpl; break; }
    if (!tpl) tpl = SR.choose({ templates: S.templates, mastery: S.mastery, settings: S.settings, used: sess.used, lastTid: sess.lastTid, lastTopic: sess.lastTopic, now: Date.now(), rand: Math.random });
    sess.used[tpl.id] = (sess.used[tpl.id] || 0) + 1; sess.lastTid = tpl.id; sess.lastTopic = tpl.topic;
    var st = stateFor(tpl), stage = Math.max(st.stage, SR.minStage(tpl));
    var q = SR.makeQuestion(tpl, newSeed());
    var steps = q.steps || [];
    var limit = SR.timeLimit(tpl, stage, q, S.settings, st);
    qs = { tpl: tpl, st: st, stage: stage, q: q, limit: limit, t0: performance.now(), hinted: false, planMiss: false, done: false,
      strict: stage >= (S.settings.strict_stage || 4), steps: steps, rushed: false, retry: sess.retryOf === tpl.id };
    renderQ();
  }

  function ticks(i, n) {
    var t = h('div', { class: 'sr-ticks' }), k;
    for (k = 0; k < n; k++) t.appendChild(h('i', { class: k < i ? 'done' : (k === i ? 'now' : '') }));
    return t;
  }
  function header(label) {
    return h('div', { class: 'sr-bar' },
      h('span', null, label),
      h('button', { class: 'sr-link', onclick: function () { if (confirm('Stop this practice? Your answers so far are saved.')) { clearInterval(timer); home(); } } }, 'Stop'));
  }

  function dataBlock(q) {
    var out = [];
    if (q.table) {
      var t = h('table', { class: 'sr-table' }, h('thead', null, h('tr', null, q.table.head.map(function (x) { return h('th', null, x); }))),
        h('tbody', null, q.table.rows.map(function (r) { return h('tr', null, r.map(function (c) { return h('td', null, c); })); })));
      out.push(t);
    }
    if (q.bars) {
      var bars = h('div', { class: 'sr-bars' }, h('p', { class: 'sr-sub' }, q.bars.title));
      q.bars.labels.forEach(function (l, i) {
        bars.appendChild(h('div', { class: 'sr-barrow' }, h('span', { class: 'sr-barlab' }, l),
          h('span', { class: 'sr-bar-fill', style: 'width:' + (q.bars.values[i] / q.bars.max * 100) + '%' }), h('span', { class: 'sr-barval' }, q.bars.values[i])));
      });
      out.push(bars);
    }
    if (q.pie) {
      var cols = ['#5ad1ff', '#ffd166', '#ff8fd0', '#8df2c1'], acc = 0, pie = svg('svg', { viewBox: '-1.1 -1.1 2.2 2.2', class: 'sr-pie', role: 'img', 'aria-label': q.pie.title });
      q.pie.shares.forEach(function (sh, i) {
        var a0 = acc / 100 * 2 * Math.PI - Math.PI / 2; acc += sh; var a1 = acc / 100 * 2 * Math.PI - Math.PI / 2;
        var big = sh > 50 ? 1 : 0;
        pie.appendChild(svg('path', { d: 'M0 0 L' + Math.cos(a0) + ' ' + Math.sin(a0) + ' A1 1 0 ' + big + ' 1 ' + Math.cos(a1) + ' ' + Math.sin(a1) + ' Z', fill: cols[i], class: 'slice' }));
      });
      var key = h('div', { class: 'sr-key' }, q.pie.labels.map(function (l, i) { return h('span', null, h('i', { style: 'background:' + cols[i] }), l + ' ' + q.pie.shares[i] + '%'); }));
      out.push(h('div', { class: 'sr-piewrap' }, h('p', { class: 'sr-sub' }, q.pie.title), pie, key));
    }
    if (q.line) {
      var L = q.line, W = 300, H = 130, ml = 26, mb = 20, pw = W - ml - 24, ph = H - mb - 8, step = pw / (L.ys.length - 1);
      var ln = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'sr-linegraph', role: 'img', 'aria-label': L.title });
      for (var gy = 0; gy <= L.max; gy += L.max / 4) {
        var y = 8 + ph - gy / L.max * ph;
        ln.appendChild(svg('line', { x1: ml, x2: ml + pw, y1: y, y2: y, class: 'grid' }));
        var lt = svg('text', { x: ml - 4, y: y + 3, 'text-anchor': 'end', class: 'lbl' }); lt.textContent = Math.round(gy * 10) / 10; ln.appendChild(lt);
      }
      var pts = L.ys.map(function (v, i) { return [ml + i * step, 8 + ph - v / L.max * ph]; });
      ln.appendChild(svg('polyline', { points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), class: 'ln' }));
      pts.forEach(function (p, i) {
        ln.appendChild(svg('circle', { cx: p[0], cy: p[1], r: 3, class: 'pt' }));
        var xt = svg('text', { x: p[0], y: H - 5, 'text-anchor': 'middle', class: 'lbl' }); xt.textContent = L.xs[i]; ln.appendChild(xt);
      });
      out.push(h('div', { class: 'sr-linewrap' }, h('p', { class: 'sr-sub' }, L.title), ln));
    }
    if (q.pict) {
      var p = h('div', { class: 'sr-pict' }, h('p', { class: 'sr-sub' }, q.pict.title + ' (each ● = ' + q.pict.key + ')'));
      q.pict.rows.forEach(function (r) {
        p.appendChild(h('div', { class: 'sr-barrow' }, h('span', { class: 'sr-barlab' }, r.label), h('span', { class: 'sr-sym' }, new Array(r.n + 1).join('●') + (r.half ? '◐' : ''))));
      });
      out.push(p);
    }
    return out;
  }

  function affix(item, input) {
    return h('div', { class: 'sr-ans' }, item.prefix ? h('span', { class: 'sr-aff' }, item.prefix) : null, input, item.suffix ? h('span', { class: 'sr-aff' }, item.suffix) : null);
  }
  function mkInput(item, ph) {
    var mode = item.type === 'time' || item.type === 'frac' ? 'text' : 'decimal';
    return h('input', { type: 'text', inputmode: mode, class: 'sr-input', autocomplete: 'off', autocapitalize: 'none', placeholder: ph || '' });
  }

  var STAGE_HELP = {
    1: 'Work it out in your head or on paper. Then choose.',
    2: 'First choose the best plan. Then work out the answer.',
    3: 'Work it out and type the answer.',
    4: 'Fill in each step, then the final answer.',
    5: 'Type the answer and show your working.'
  };

  function renderQ() {
    var q = qs.q, stage = qs.stage, act = h('div', { class: 'sr-act' }), fb = h('div', { class: 'sr-fb', 'aria-live': 'polite' });
    qs.act = act; qs.fb = fb;
    var bar = h('div', { class: 'sr-timebar' + (qs.strict ? ' strict' : '') }, h('div', { class: 'sr-timefill' }));
    var tl = h('span', { class: 'sr-timelabel' });
    qs.bar = bar.firstChild; qs.tl = tl;
    var node = h('div', { class: 'sr-wrap sr-q' },
      header('Lesson: ' + sess.ok + ' of ' + sess.n + ' right answers banked'),
      ticks(sess.ok, sess.n),
      h('div', { class: 'sr-timerow' }, bar, tl),
      h('div', { class: 'sr-chips' }, h('span', { class: 'sr-chip' }, qs.tpl.topic), h('span', { class: 'sr-chip alt' }, SR.STAGES[stage])),
      h('section', { class: 'sr-card sr-qtext' }, h('p', null, rich(q.text)), dataBlock(q)),
      h('p', { class: 'sr-sub' }, q.estimate ? 'This is an estimate. Round the numbers as the question says, then calculate with the rounded numbers. You will see how close you were.' : STAGE_HELP[stage]),
      confRow(), act, fb);
    mount(node);
    buildAct();
    qs.t0 = performance.now();
    clearInterval(timer); timer = setInterval(tick, 250); tick();
  }

  /* "How sure are you?" has to be answered before every answer. It catches lucky guesses
   * and teaches honest self-checking. */
  function confRow() {
    var row = h('div', { class: 'sr-conf' }, h('span', { class: 'sr-label' }, 'How sure are you?'));
    var btns = h('div', { class: 'sr-confbtns' });
    [[1, 'Guessing'], [2, 'Think so'], [3, 'Certain']].forEach(function (c) {
      var b = h('button', { class: 'sr-btn sr-conf-b', type: 'button' }, c[1]);
      b.addEventListener('click', function () {
        qs.conf = c[0];
        btns.setAttribute('style', '--i:' + (c[0] - 1));
        Array.prototype.forEach.call(btns.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        if (qs.fb && qs.fb.textContent === 'First say how sure you are.') qs.fb.textContent = '';
      });
      btns.appendChild(b);
    });
    row.appendChild(btns);
    return row;
  }
  function needConf() {
    if (qs.conf) return true;
    qs.fb.textContent = 'First say how sure you are.';
    return false;
  }

  function tick() {
    if (!qs || qs.done) return;
    var el = (performance.now() - qs.t0) / 1000, rem = qs.limit - el;
    qs.bar.style.width = Math.max(0, rem / qs.limit * 100) + '%';
    qs.bar.parentNode.className = 'sr-timebar' + (qs.strict ? ' strict' : '') + (rem < qs.limit * 0.25 ? ' low' : '');
    qs.tl.textContent = rem > 0 ? clock(rem) : (qs.strict ? 'Time is up' : 'over by ' + clock(-rem));
    if (rem <= 0 && qs.strict) autoSubmit();
  }
  function autoSubmit() {
    if (qs.done) return;
    qs.timedOut = true;
    if (qs.submit) qs.submit(true); else finish({ correct: false, given: '(no answer)' });
  }

  function buildAct() {
    var q = qs.q, stage = qs.stage, act = qs.act, rngO = SR.rng(q.seed + 5);
    if (stage === 1) {
      var mc = SR.options(q, rngO), choices = h('div', { class: 'sr-choices' });
      var show = h('button', { class: 'sr-btn sr-primary', onclick: function () { act.innerHTML = ''; act.appendChild(choices); } }, 'Show the choices');
      mc.opts.forEach(function (o, i) {
        choices.appendChild(h('button', { class: 'sr-choice', onclick: function () { if (qs.done || !needConf()) return; mcPick(i, mc, choices); } }, rich(o)));
      });
      act.appendChild(h('p', { class: 'sr-sub' }, 'Work it out first. The choices stay hidden until you are ready.'));
      act.appendChild(show);
      return;
    }
    if (stage === 2) {
      var pl = SR.planOptions(q, rngO), plans = h('div', { class: 'sr-choices' });
      act.appendChild(h('p', { class: 'sr-label' }, 'Which plan works?'));
      pl.opts.forEach(function (o, i) {
        var b = h('button', { class: 'sr-choice' }, o);
        b.addEventListener('click', function () {
          if (qs.done || qs.planChosen || !needConf()) return;
          if (i === pl.correct) {
            qs.planChosen = true; b.className += ' good';
            Array.prototype.forEach.call(plans.children, function (x) { x.disabled = true; });
            typedAnswer(false);
          } else { qs.planMiss = true; b.className += ' bad'; b.disabled = true; qs.fb.textContent = 'Not that one. Have another think.'; }
        });
        plans.appendChild(b);
      });
      act.appendChild(plans);
      return;
    }
    typedAnswer(stage >= 4);
  }

  /* typed answer area for stages 2 to 5 */
  function typedAnswer(withSteps) {
    var q = qs.q, act = qs.act, stage = qs.stage, stepInputs = [], work = null;
    var useSteps = stage === 4 && qs.steps.length > 0;
    if (useSteps) {
      qs.steps.forEach(function (s, i) {
        var inp = mkInput(s, '?'); stepInputs.push(inp);
        act.appendChild(h('div', { class: 'sr-step' }, h('label', null, (i + 1) + '. ' + s.q), affix(s, inp)));
      });
    }
    if (stage === 5 || (stage === 4 && !useSteps)) {
      work = h('textarea', { class: 'sr-work', rows: 4, placeholder: 'Write your working here, line by line' });
      act.appendChild(h('label', { class: 'sr-label' }, 'Your working'));
      act.appendChild(work);
    }
    var fin = mkInput(q, 'Answer');
    act.appendChild(h('label', { class: 'sr-label' }, useSteps ? 'Final answer' : 'Your answer'));
    act.appendChild(affix(q, fin));
    var btns = h('div', { class: 'sr-row' });
    var go = h('button', { class: 'sr-btn sr-primary' }, 'Check');
    btns.appendChild(go);
    if (stage === 3) {
      var hint = h('button', { class: 'sr-btn', onclick: function () { qs.hinted = true; hint.disabled = true; qs.fb.innerHTML = ''; qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Hint: ' + q.plan)); } }, 'Hint');
      btns.appendChild(hint);
    }
    act.appendChild(btns);
    qs.submit = function (forced) {
      if (qs.done) return;
      var val = fin.value.trim();
      if (!val && !forced) { qs.fb.textContent = 'Type an answer first.'; return; }
      if (work && !work.value.trim() && !forced) { qs.fb.textContent = 'Show some working first.'; return; }
      if (!forced && !needConf()) return;
      var stepsOK = true;
      qs.stepBad = [];
      stepInputs.forEach(function (inp, i) { if (!SR.check(inp.value, qs.steps[i])) { stepsOK = false; qs.stepBad.push(i); } });
      var correct = !qs.timedOut && SR.check(val, q);
      qs.workText = work ? work.value.trim() : '';
      /* One more go before the answer is shown. Nothing is revealed, only where to start. */
      if (!correct && !forced && !qs.timedOut && !qs.tries) {
        qs.tries = 1; qs.firstGiven = val;
        var start = qs.steps.length ? 'Start with this: ' + qs.steps[0].q : 'Ask yourself what the question is really asking for. A good first move: ' + q.plan + '.';
        qs.fb.innerHTML = '';
        qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Not quite. Have one more go. ' + start));
        fin.select(); fin.focus();
        return;
      }
      finish({ correct: correct, given: val || '(no answer)', stepsOK: stepsOK, secondTry: !!qs.tries && correct, needsRating: !!work && correct });
    };
    go.addEventListener('click', function () { qs.submit(false); });
    [fin].concat(stepInputs).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); qs.submit(false); } }); });
    (stepInputs[0] || fin).focus();
  }

  function mcPick(i, mc, choices) {
    var secs = (performance.now() - qs.t0) / 1000, correct = i === mc.correct;
    qs.rushed = secs < SR.MIN_MC_SECS;
    Array.prototype.forEach.call(choices.children, function (b, k) { b.disabled = true; if (k === mc.correct) b.className += ' good'; else if (k === i) b.className += ' bad'; });
    finish({ correct: correct, given: mc.opts[i] });
  }

  /* ---------- result ---------- */
  function finish(res) {
    if (qs.done) return;
    qs.done = true; clearInterval(timer);
    var secs = Math.round((performance.now() - qs.t0) / 100) / 10, q = qs.q, st = qs.st;
    res.secs = secs;
    res.inTime = secs <= qs.limit && !qs.timedOut;
    if (qs.stage === 2) res.hinted = qs.planMiss; else res.hinted = qs.hinted;
    if (qs.stage === 4 && res.stepsOK === false && res.correct) res.hinted = true;
    if (qs.stage === 1 && qs.rushed) res.hinted = true;
    if (res.secondTry) res.hinted = true;
    res.conf = qs.conf || 0;
    var fb = qs.fb; fb.innerHTML = '';
    var head = res.correct ? 'Correct' : (qs.timedOut ? 'Time is up' : 'Not quite');
    fb.appendChild(h('h3', { class: res.correct ? 'sr-good' : 'sr-badt' }, head));
    if (!res.correct) fb.appendChild(h('p', null, 'The answer is ', h('strong', null, rich(SR.show(q))), '.'));
    if (qs.stage === 1 && qs.rushed) fb.appendChild(h('p', { class: 'sr-hint' }, 'That was very quick. Take a moment to work each one out. This answer counts for less.'));
    if (res.secondTry) fb.appendChild(h('p', { class: 'sr-hint' }, 'You got there on the second go. It counts, but less than first time.'));
    if (res.correct && !res.inTime && !qs.timedOut) fb.appendChild(h('p', { class: 'sr-hint' }, 'Right answer, but over the time. Speed will come with practice.'));
    if (res.conf === 3 && !res.correct) fb.appendChild(h('p', { class: 'sr-hint' }, 'You were certain, so this one is worth a careful look. Compare the working below with how you did it.'));
    if (res.conf === 1 && res.correct && !res.secondTry) fb.appendChild(h('p', { class: 'sr-hint' }, 'Right, though you were guessing. Read the working so you know why it works.'));
    if (qs.stepBad && qs.stepBad.length && !res.correct) fb.appendChild(h('p', null, 'Step ' + (qs.stepBad[0] + 1) + ' went wrong: ' + qs.steps[qs.stepBad[0]].q));
    if (q.estimate) {
      fb.appendChild(h('p', null, 'Exact answer: ', h('strong', null, rich(U.num(Math.round(q.estimate.exact * 100) / 100))), '. ', SR.estimateNote(res.given, q)));
    }
    var w = h('div', { class: 'sr-working' }, h('p', { class: 'sr-label' }, 'Working'), q.working.map(function (l) { return h('p', null, rich(l)); }));
    fb.appendChild(w);
    var tr = SR.tricks && SR.tricks[qs.tpl.id];
    if (tr) fb.appendChild(h('div', { class: 'sr-trick' }, h('strong', null, 'The trick: ' + tr.tag + '. '), tr.tip));
    qs.act.querySelectorAll('input,textarea,button').forEach(function (e) { e.disabled = true; });

    function commit(extra) {
      if (extra && extra.working === false) { res.hinted = true; }
      var before = st.stage, had = !!S.mastery[qs.tpl.id];
      if (!had) S.mastery[qs.tpl.id] = st;
      var change = SR.update(st, qs.tpl, res, Date.now());
      var rewarded = false;
      if (res.correct && !(qs.stage === 1 && qs.rushed)) { rewarded = true; SR.game.reward(S.game); sess.pix++; sess.ok++; S.stats.ok = (S.stats.ok || 0) + 1; S.game.okTotal = (S.game.okTotal || 0) + 1; }
      else sess.wrong++;
      if (change) sess.changes.push({ title: qs.tpl.title, change: change, stage: st.stage });
      S.stats.today = (S.stats.today || 0) + 1;
      (function () {
        var hs = S.stats.history, t = hs && hs[hs.length - 1], goal = S.settings.daily_goal || 10;
        if (t) { t.n++; if (rewarded) t.ok++; t.met = t.ok >= goal; }
      })();
      sess.results.push({ title: qs.tpl.title, correct: res.correct, inTime: res.inTime, secs: secs });
      if (!res.correct && !qs.retried && sess.retry.length < 3) { qs.retried = true; sess.retry.push({ tpl: qs.tpl, due: sess.i + 3 }); }
      saveAttempt({
        tid: qs.tpl.id, mastery: st, game: S.game, level: SR.levelFor(S.game.xp).level,
        attempt: { tid: qs.tpl.id, topic: qs.tpl.topic, stage: qs.stage, seed: q.seed, correct: res.correct ? 1 : 0, in_time: res.inTime ? 1 : 0,
          hinted: res.hinted ? 1 : 0, secs: secs, limit_secs: qs.limit, given: String(res.given).slice(0, 200), expected: SR.show(q), conf: res.conf || 0, working: ((qs.firstGiven ? '[first try: ' + qs.firstGiven + '] ' : '') + (qs.workText || '')).slice(0, 1500) }
      });
      void before; void rewarded;
      var next = h('button', { class: 'sr-btn sr-primary', onclick: function () { sess.i++; nextQ(); } }, (sess.ok >= sess.n || sess.i + 1 >= sess.cap) ? 'Finish the lesson' : 'Next question');
      fb.appendChild(next); next.focus();
    }
    if (res.needsRating) {
      fb.appendChild(h('p', { class: 'sr-label' }, 'Compare your working with the model working above.'));
      var row = h('div', { class: 'sr-row' },
        h('button', { class: 'sr-btn sr-primary', onclick: function () { row.remove(); commit({ working: true }); } }, 'Mine showed these steps'),
        h('button', { class: 'sr-btn', onclick: function () { row.remove(); commit({ working: false }); } }, 'Mine missed some steps'));
      fb.appendChild(row);
    } else { commit(); }
  }

  /* ---------- spot the facts warm-up ---------- */
  function spotRound() {
    var tpl = SR.chooseSpot(S.templates, S.mastery, sess.lastSpot, Math.random, Date.now());
    if (!tpl) return nextQ();
    sess.lastSpot = tpl.id;
    var q = SR.makeQuestion(tpl, newSeed()), need = q.pieces.filter(function (p) { return p.rel; }).length, got = 0, over = false, t0 = performance.now();
    var wrap = h('div', { class: 'sr-wrap sr-q' });
    var fb = h('div', { class: 'sr-fb', 'aria-live': 'polite' });
    var pieces = h('div', { class: 'sr-pieces' });
    function reveal() {
      Array.prototype.forEach.call(pieces.children, function (b, i) { b.disabled = true; if (!b.classList.contains('good') && !b.classList.contains('bad')) b.className += q.pieces[i].rel ? ' missed' : ' dim'; });
    }
    function record(correct) {
      var st = S.mastery[tpl.id] || (S.mastery[tpl.id] = SR.newState(tpl, S.mastery, S.templates));
      SR.update(st, tpl, { correct: correct, inTime: true, hinted: false, secs: Math.round((performance.now() - t0) / 100) / 10 }, Date.now());
      saveAttempt({ tid: tpl.id, mastery: st, game: S.game, attempt: { tid: tpl.id, topic: tpl.topic, stage: 3, seed: q.seed, correct: correct ? 1 : 0, in_time: 1, hinted: 0, secs: Math.round((performance.now() - t0) / 100) / 10, limit_secs: 0, given: 'spot', expected: need + ' facts', working: '' } });
    }
    q.pieces.forEach(function (p, i) {
      var b = h('button', { class: 'sr-piece' }, rich(p.t));
      b.addEventListener('click', function () {
        if (over || b.disabled) return;
        if (!p.rel) {
          over = true; b.className += ' bad'; record(false); reveal();
          fb.innerHTML = '';
          fb.appendChild(h('h3', { class: 'sr-badt' }, 'Not quite'));
          fb.appendChild(h('p', null, 'That fact is not needed for this question. The facts outlined in green are the ones to use. Here is a fresh question.'));
          fb.appendChild(h('p', null, q.working[0]));
          fb.appendChild(h('div', { class: 'sr-trick' }, h('strong', null, 'The trick: extra numbers are there to distract. '), 'Ask what each fact helps you work out.'));
          fb.appendChild(h('button', { class: 'sr-btn sr-primary', onclick: spotRound }, 'Try another'));
          return;
        }
        b.className += ' good'; b.disabled = true; got++;
        if (got === need) {
          over = true; record(true); reveal(); fb.innerHTML = '';
          fb.appendChild(h('h3', { class: 'sr-good' }, 'Clean round'));
          fb.appendChild(h('p', null, q.working[0]));
          fb.appendChild(h('button', { class: 'sr-btn sr-primary', onclick: nextQ }, 'Start the questions'));
        }
      });
      pieces.appendChild(b);
    });
    wrap.appendChild(header('Warm-up: spot the facts'));
    wrap.appendChild(h('section', { class: 'sr-card' },
      h('p', { class: 'sr-sub' }, 'Tap only the facts you need to answer. One wrong tap and you get a new question. You need one clean round to begin.'),
      pieces, h('p', { class: 'sr-askline' }, rich(q.ask))));
    wrap.appendChild(fb);
    mount(wrap);
  }

  /* ---------- summary ---------- */
  function summary() {
    clearInterval(timer);
    var r = sess.results, ok = sess.ok, goal = S.settings.daily_goal || 10, complete = ok >= sess.n;
    var fast = r.filter(function (x) { return x.correct && x.inTime; }).length;
    var avg = r.length ? Math.round(r.reduce(function (a, x) { return a + x.secs; }, 0) / r.length) : 0;
    var perfect = complete && sess.wrong === 0 && sess.n >= 8;
    if (complete) S.game.lessons = (S.game.lessons || 0) + 1;
    if (perfect) S.game.xp += 2;
    var crossed = (sess.startOk || 0) < goal && ((S.stats && S.stats.ok) || 0) >= goal;
    if (crossed) S.stats.streak = ((S.stats.streak) || 0) + 1;
    var fresh = awardBadges({ perfect: perfect });
    var xpGain = S.game.xp - sess.startXp;
    var ups = sess.changes.filter(function (c) { return c.change === 'up' || c.change === 'master'; }), downs = sess.changes.filter(function (c) { return c.change === 'down'; });
    var done = SR.game.total(S.game) <= S.game.n;
    var node = h('div', { class: 'sr-wrap' },
      h('h2', null, complete ? 'Mission complete' : 'Mission ended'),
      h('section', { class: 'sr-card sr-mission' },
        h('p', { class: 'sr-big' }, h('span', { class: 'sr-count', 'data-to': ok, 'data-from': 0, 'data-fmt': 'n' }, String(ok)), ' right answers banked'),
        h('p', null, r.length + ' question' + (r.length === 1 ? '' : 's') + ' asked' + (sess.wrong ? ', ' + sess.wrong + ' wrong' : ', none wrong') + '. ' + fast + ' right and on time. Average ' + avg + ' seconds.'),
        !complete ? h('p', { class: 'sr-sub' }, 'The lesson stopped at ' + sess.cap + ' questions, so it never goes on forever. Tomorrow starts fresh.') : null,
        h('p', { class: 'sr-xp' }, '+' + xpGain + ' XP' + (perfect ? ' (includes the clean-flight bonus)' : '')),
        crossed ? h('p', { class: 'sr-ok' }, 'Daily goal met. ' + (S.stats.streak > 1 ? S.stats.streak + ' days in orbit.' : 'Streak started.')) : (((S.stats && S.stats.ok) || 0) >= goal ? null : h('p', { class: 'sr-sub' }, (goal - ((S.stats && S.stats.ok) || 0)) + ' more right answers to meet today\'s goal.')),
        h('p', null, sess.pix + ' pixel' + (sess.pix === 1 ? '' : 's') + ' added to the picture.' + (done ? ' The picture is complete. Name it on the home screen.' : '')),
        moneyLine()),
      fresh.length ? h('section', { class: 'sr-card' }, h('h3', null, 'New badge' + (fresh.length > 1 ? 's' : '')), fresh.map(function (b) { return h('p', { class: 'sr-newbadge' }, h('b', null, '\u2726 ' + b.name), ' ' + b.desc); })) : null,
      ups.length ? h('section', { class: 'sr-card' }, h('h3', null, 'Moving up'), ups.map(function (c) { return h('p', null, c.title + (c.change === 'master' ? ': secure at the top stage' : ': now at ' + SR.STAGES[c.stage])); })) : null,
      downs.length ? h('section', { class: 'sr-card' }, h('h3', null, 'Needs another go'), downs.map(function (c) { return h('p', null, c.title + ': back to ' + SR.STAGES[c.stage]); })) : null,
      h('section', { class: 'sr-card' }, h('h3', null, 'Questions'),
        r.map(function (x) { return h('p', { class: 'sr-res' }, h('span', { class: x.correct ? 'sr-good' : 'sr-badt' }, x.correct ? 'Right' : 'Wrong'), ' ' + x.title); })),
      h('button', { class: 'sr-btn sr-primary', onclick: home }, 'Back to mission control'));
    mount(node);
    saveGame();
  }

  if (cfg.debug) window.SR_DEBUG = function () { return { S: S, qs: qs, sess: sess }; };

  /* ---------- boot ---------- */
  mount(h('p', { class: 'sr-sub' }, 'Loading...'));
  api('state').then(function (d) {
    S.settings = d.settings || {}; S.mastery = d.mastery || {}; S.custom = d.custom || []; S.stats = d.stats || {}; S.money = d.money || null;
    S.game = Object.assign(SR.game.fresh(), d.game || {});
    buildTemplates(); flush(); home();
  }).catch(function (e) {
    mount(h('div', { class: 'sr-card' }, h('p', null, 'Could not load. Check your connection and refresh. (' + e.message + ')')));
  });
})();
