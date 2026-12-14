/* SATs Reasoning Practice: learner screen. No sounds. Motion is limited to screen changes and text reveals. */
(function () {
  'use strict';
  var SR = window.SR, cfg = window.SR_CFG || {}, U = SR.util;
  var root = document.getElementById('sr-app');
  if (!root) return;
  var h = SR.ui.h, rich = SR.ui.rich;

  var S = { settings: {}, mastery: {}, game: SR.game.fresh(), custom: [], stats: {}, templates: [], money: null, help: [] };
  var sess = null, qs = null, timer = null;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lastPt = null;
  document.addEventListener('pointerdown', function (e) { lastPt = [e.clientX, e.clientY]; }, true);

  /* ---------- screen changes: the new screen opens out from where he tapped ---------- */
  function mount(node) {
    root.innerHTML = '';
    var r = root.getBoundingClientRect();
    var x = lastPt ? lastPt[0] - r.left : r.width / 2, y = lastPt ? lastPt[1] - Math.max(0, r.top) : 60;
    node.style.setProperty('--bx', Math.round(x) + 'px');
    node.style.setProperty('--by', Math.round(y) + 'px');
    node.classList.add('sr-burst');
    lastPt = null;
    root.appendChild(node);
    root.scrollTop = 0; window.scrollTo(0, 0);
    runCounts();
    Array.prototype.forEach.call(node.querySelectorAll('.sr-type'), function (el) { typeOut(el); });
  }
  function cursor() { return h('span', { class: 'sr-cur', 'aria-hidden': 'true' }, '█'); }
  /* text appears letter by letter behind a block cursor */
  function typeOut(el, done) {
    var full = el.textContent, keep = el.classList.contains('sr-keep'), cur = cursor(), i = 0;
    el.setAttribute('aria-label', full);
    if (calm || !full) { if (keep) el.appendChild(cur); if (done) done(); return; }
    el.textContent = '';
    var t = document.createTextNode(''); el.appendChild(t); el.appendChild(cur);
    var step = Math.max(14, Math.min(40, 800 / full.length));
    (function go() {
      i++; t.nodeValue = full.slice(0, i);
      if (i < full.length) setTimeout(go, step);
      else { if (!keep) setTimeout(function () { if (cur.parentNode) cur.parentNode.removeChild(cur); }, 900); if (done) done(); }
    })();
  }
  function runCounts() {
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
  function meter(frac, cls) {
    var i = h('i');
    setTimeout(function () { i.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%'; }, 40);
    return h('div', { class: 'sr-meter ' + (cls || '') }, i);
  }
  function paras(text) { return String(text).split('\n').map(function (l) { return h('p', null, rich(l)); }); }
  function seenKey(n) { return 'sr_seen_' + (cfg.user || 0) + '_' + n; }
  function remember(k, v) { try { localStorage.setItem(seenKey(k), String(v)); } catch (e) { /* ignore */ } }
  function recall(k) { try { var v = localStorage.getItem(seenKey(k)); return v === null ? null : +v; } catch (e) { return null; } }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + U.pad(s % 60); }
  function pence(n) { return n >= 100 ? '£' + (n / 100).toFixed(2) : n + 'p'; }
  function byId(id) { for (var i = 0; i < S.templates.length; i++) if (S.templates[i].id === id) return S.templates[i]; return null; }
  function typeName(tpl) { var ty = SR.familyType[tpl.id]; return ty && SR.typeById[ty] ? SR.typeById[ty].name : tpl.topic; }
  function helpAfter() { return S.settings.help_after || 4; }

  /* ---------- server ---------- */
  function api(path, method, body) {
    return fetch(cfg.rest + path, {
      method: method || 'GET', credentials: 'same-origin',
      headers: { 'X-WP-Nonce': cfg.nonce, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error((j && j.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; } return j; });
    });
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
    S.templates = SR.templates.concat(custom).filter(function (t) { return !(SR.retired && SR.retired[t.id]); });
    SR.typeSize = {};
    S.templates.forEach(function (t) { var ty = SR.familyType[t.id]; if (ty) SR.typeSize[ty] = (SR.typeSize[ty] || 0) + 1; });
  }

  /* ---------- questions saved for a grown-up ---------- */
  function owedAdd(tid) {
    var t = byId(tid);
    S.game.open = S.game.open || {};
    S.game.open[tid] = { clean: 0, wrong: 0, title: t ? t.title : tid };
  }
  function sendHelp(item) {
    return api('help', 'POST', { item: item }).then(function () { item.saved = true; }).catch(function () { /* sent again on the next load */ });
  }
  /* The server holds the list. Anything it no longer has was cleared on the dashboard and is now owed. */
  function refreshHelp(rerender) {
    return api('help').then(function (d) {
      var now = (d && d.items) || [], ids = {}, changed = false;
      now.forEach(function (i) { ids[i.id] = 1; i.saved = true; });
      S.help.forEach(function (i) {
        if (ids[i.id]) return;
        if (i.saved) { owedAdd(i.tid); changed = true; } else { now.push(i); sendHelp(i); }
      });
      if (now.length !== S.help.length) changed = true;
      S.help = now;
      if (changed) saveGame();
      if (changed && rerender && !sess) home();
    }).catch(function () { /* offline: keep what we have */ });
  }

  /* ---------- home ---------- */
  function weekStrip() {
    var hist = (S.stats && S.stats.history) || [], days = hist.slice(-7), goal = S.settings.daily_goal || 10;
    var L = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return h('div', { class: 'sr-week' }, days.map(function (d, i) {
      var dt = new Date(d.d + 'T12:00:00');
      return h('div', { class: 'sr-day' + (d.met ? ' met' : '') + (i === days.length - 1 ? ' today' : '') },
        h('span', { class: 'sr-sq', style: '--f:' + Math.round(Math.min(1, d.ok / goal) * 100) + '%' }), h('small', null, L[dt.getDay()]));
    }));
  }
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function dayChart() {
    var hist = (S.stats && S.stats.history) || [], goal = S.settings.daily_goal || 10, W = 300, H = 90, pad = 6;
    var mx = Math.max(goal, Math.max.apply(null, hist.map(function (d) { return d.ok; }).concat([1]))) * 1.1, bw = W / Math.max(1, hist.length);
    var node = svg('svg', { viewBox: '0 0 ' + W + ' ' + (H + 16), class: 'sr-log', role: 'img', 'aria-label': 'Right answers per day over the last two weeks' });
    var gy = H - (goal / mx) * H;
    hist.forEach(function (d, i) {
      var bh = Math.max(d.ok ? 2 : 1, (d.ok / mx) * H), x = i * bw + pad / 2, r = svg('rect', { x: x, width: bw - pad, class: 'bar' + (d.met ? ' met' : '') });
      r.setAttribute('y', H); r.setAttribute('height', 0);
      setTimeout(function () { r.setAttribute('y', H - bh); r.setAttribute('height', bh); }, 60 + i * 30);
      node.appendChild(r);
      var t = svg('text', { x: x + (bw - pad) / 2, y: H + 13, 'text-anchor': 'middle', class: 'lbl' }); t.textContent = d.d.slice(8);
      node.appendChild(t);
    });
    node.appendChild(svg('line', { x1: 0, x2: W, y1: gy, y2: gy, class: 'goalline' }));
    return node;
  }
  /* Readiness for every kind of question the papers set, grouped as the papers group them. */
  function typeBoard() {
    var avail = {}, counts = {}, fam = {}, groups = {}, order = [];
    SR.available(S.templates, S.mastery, S.settings).forEach(function (t) { avail[t.id] = 1; });
    (SR.paperItems || []).forEach(function (i) { counts[i.type] = (counts[i.type] || 0) + 1; });
    S.templates.forEach(function (t) { var ty = SR.familyType[t.id]; if (ty) (fam[ty] = fam[ty] || []).push(t); });
    SR.types.forEach(function (ty) { if (!groups[ty.group]) { groups[ty.group] = []; order.push(ty.group); } groups[ty.group].push(ty); });
    var box = h('div', { class: 'sr-board' });
    order.forEach(function (gname) {
      box.appendChild(h('p', { class: 'sr-group' }, gname));
      groups[gname].slice().sort(function (a, b) { return (counts[b.id] || 0) - (counts[a.id] || 0); }).forEach(function (ty) {
        var ts = fam[ty.id] || [], seen = 0, sum = 0, open = ts.some(function (t) { return avail[t.id]; });
        ts.forEach(function (t) { var st = S.mastery[t.id]; if (st && st.att > 0) { seen++; sum += SR.score(st); } });
        var score = ts.length ? Math.round(sum / ts.length) : 0;
        box.appendChild(h('div', { class: 'sr-trow' + (open ? '' : ' locked'), title: ty.looks },
          h('span', { class: 'sr-tname' }, ty.name),
          h('span', { class: 'sr-tn' }, (counts[ty.id] || 0) + '×'),
          meter(score / 100, 'thin'),
          h('span', { class: 'sr-tpc' }, open ? (seen ? score + '%' : 'new') : 'later')));
      });
    });
    return box;
  }
  function moneyLine() {
    var m = S.money;
    if (!S.settings.money_on || !m) return null;
    var owed = Math.max(0, m.earned - m.paid), prev = recall('money');
    remember('money', owed);
    return h('p', { class: 'sr-money' }, 'Saved up ', h('b', { class: 'sr-count', 'data-to': owed, 'data-from': prev === null ? owed : prev, 'data-fmt': 'p' }, pence(owed)), m.cap ? '  ·  today ' + m.today + 'p of ' + m.cap + 'p' : '');
  }

  function home() {
    clearInterval(timer); sess = null; qs = null;
    var g = S.game, lv = SR.levelFor(g.xp), goal = S.settings.daily_goal || 10, okToday = (S.stats && S.stats.ok) || 0, streak = (S.stats && S.stats.streak) || 0;
    var met = okToday >= goal, owed = Object.keys(g.open || {}), pending = S.help.length;
    var total = SR.game.total(g), canvas = h('canvas', { width: 240, height: 240, class: 'sr-canvas', 'aria-label': 'Hidden figure' });
    var msg = h('p', { class: 'sr-msg', 'aria-live': 'polite' });
    var guess = h('input', { type: 'text', class: 'sr-input', placeholder: 'Name the shape', autocomplete: 'off', autocapitalize: 'none' });
    function doGuess() {
      if (!guess.value.trim()) return;
      if (SR.game.guess(g, guess.value)) {
        SR.game.draw(canvas, g, true);
        var name = SR.game.current(g).id;
        SR.game.next(g); saveGame();
        msg.textContent = 'Yes. ' + U.A(name) + ' ' + name + '. A new figure is ready.';
        guess.value = '';
        setTimeout(home, 1800);
      } else { msg.textContent = 'Not yet. Keep earning squares and look again.'; }
    }
    var sec = 0, num = function (t) { sec++; return (sec < 10 ? '0' : '') + sec + '  ' + t; };
    var start = h('button', { class: 'sr-btn sr-primary sr-launch', onclick: startSession },
      pending ? 'Go through saved questions with a grown-up' : (met ? 'Start another lesson' : 'Start today’s lesson'));

    var node = h('div', { class: 'sr-wrap' },
      h('header', { class: 'sr-top' },
        h('p', { class: 'sr-kicker' }, 'Key stage 2 · Maths reasoning · Papers 2 and 3'),
        h('h2', { class: 'sr-type sr-keep' }, 'Hello ' + (cfg.name || '') + '.'),
        h('p', { class: 'sr-sub' }, 'Level ' + lv.level + ' · ' + lv.into + ' of ' + lv.need + ' to level ' + (lv.level + 1))),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, num('Today')),
        h('div', { class: 'sr-today' },
          h('span', { class: 'sr-huge sr-count', 'data-to': okToday, 'data-from': 0 }, String(okToday)),
          h('span', { class: 'sr-of' }, '/ ' + goal + ' right')),
        meter(okToday / goal),
        h('p', { class: 'sr-sub' }, (met ? 'Goal met.' : (goal - okToday) + ' to go.') + (streak ? ' ' + streak + ' day' + (streak === 1 ? '' : 's') + ' in a row.' : '')),
        weekStrip(), moneyLine(), start),
      pending ? h('section', { class: 'sr-card sr-alert' },
        h('p', { class: 'sr-label' }, 'Saved for a grown-up'),
        h('p', null, pending + ' question' + (pending === 1 ? '' : 's') + ' you did not know how to start. Go through ' + (pending === 1 ? 'it' : 'them') + ' together before the next lesson.')) : null,
      owed.length ? h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, num('Still to prove')),
        h('p', { class: 'sr-sub' }, 'Three clean right answers each. These come up first.'),
        owed.map(function (id) { var o = g.open[id]; return h('div', { class: 'sr-owe' }, h('span', null, o.title || id), h('span', { class: 'sr-pips' }, [0, 1, 2].map(function (k) { return h('i', { class: k < (o.clean || 0) ? 'on' : '' }); }))); })) : null,
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, num('Paper readiness')),
        h('p', { class: 'sr-sub' }, 'Every kind of question set in the reasoning papers from 2016 to 2019 and 2024 to 2026 (there were no tests in 2020 or 2021). The number is how many times it was set. The bar is how sure the app is that you can do it.'),
        typeBoard()),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, num('Last 14 days')),
        dayChart()),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, num('Hidden figure')),
        h('p', { class: 'sr-sub' }, g.n + ' of ' + total + ' squares. Each right answer adds one.'),
        h('div', { class: 'sr-plate' }, canvas),
        g.n >= total ? h('p', { class: 'sr-ok' }, 'The figure is complete. Name it to unlock the next one.') : null,
        h('div', { class: 'sr-row' }, guess, h('button', { class: 'sr-btn', onclick: doGuess }, 'Guess')),
        msg));
    mount(node);
    var lastImg = recall('img'), lastN = recall('n');
    SR.game.draw(canvas, g, false, lastImg === g.img && lastN !== null ? lastN : g.n);
    remember('img', g.img); remember('n', g.n);
    guess.addEventListener('keydown', function (e) { if (e.key === 'Enter') doGuess(); });
  }

  /* ---------- lesson ---------- */
  function startSession() {
    if (S.help.length) return grownUp(false);
    var target = S.settings.session_len || 10;
    S.game.open = S.game.open || {};
    sess = { i: 0, ok: 0, wrong: 0, n: target, open: S.game.open, openAt: {}, results: [], used: {}, changes: [], pix: 0,
      lastTid: null, lastTopic: null, parked: {}, helped: 0, dk: 0, force: null };
    var every = Math.max(1, S.settings.spot_every || 1), count = S.game.sessions || 0;
    S.game.sessions = count + 1;
    var warm = S.settings.spot_warmup !== false && count % every === 0 && SR.chooseSpot(S.templates, S.mastery, null, Math.random, Date.now());
    if (warm) spotRound(); else nextQ();
  }
  function newSeed() { return Math.floor(Math.random() * 2147483000) + 1; }
  function stateFor(tpl) { return S.mastery[tpl.id] || SR.newState(tpl, S.mastery, S.templates); }
  function owedIds() { return Object.keys(sess.open || {}).filter(function (id) { return !sess.parked[id]; }); }

  /* A lesson ends only when he has banked enough clean right answers AND every kind of question he slipped on
     has three clean right answers. Questions he saved for a grown-up are gone through at the end, then owed too. */
  function nextQ() {
    var owed = owedIds();
    if (sess.ok >= sess.n && !owed.length) return S.help.length ? grownUp(true) : summary();
    var tpl = null;
    if (sess.force) { tpl = byId(sess.force); sess.force = null; }
    if (!tpl) {
      var due = owed.filter(function (id) { return sess.i - (sess.openAt[id] === undefined ? -9 : sess.openAt[id]) >= 2 || sess.ok >= sess.n; });
      if (due.length && (sess.ok >= sess.n || Math.random() < 0.7 || sess.i - (sess.lastOwedAt === undefined ? -9 : sess.lastOwedAt) >= 3)) {
        var pickId = due[Math.floor(Math.random() * due.length)];
        tpl = byId(pickId);
        if (tpl) { sess.lastOwedAt = sess.i; } else delete sess.open[pickId];
      }
    }
    if (!tpl) {
      var pool = S.templates.filter(function (t) { return !sess.parked[t.id]; });
      if (!SR.available(pool, S.mastery, S.settings).length) return S.help.length ? grownUp(true) : summary();
      tpl = SR.choose({ templates: pool, mastery: S.mastery, settings: S.settings, used: sess.used, lastTid: sess.lastTid, lastTopic: sess.lastTopic, now: Date.now(), rand: Math.random });
    }
    if (sess.open[tpl.id]) sess.openAt[tpl.id] = sess.i;
    sess.used[tpl.id] = (sess.used[tpl.id] || 0) + 1; sess.lastTid = tpl.id; sess.lastTopic = tpl.topic;
    var st = stateFor(tpl), stage = Math.max(st.stage, SR.minStage(tpl));
    var q = SR.makeQuestion(tpl, newSeed());
    qs = { tpl: tpl, st: st, stage: stage, q: q, limit: SR.timeLimit(tpl, stage, q, S.settings, st), t0: performance.now(), hinted: false, planMiss: false, done: false,
      strict: stage >= (S.settings.strict_stage || 4), steps: q.steps || [], rushed: false };
    renderQ();
  }

  function ticks(i, n) {
    var t = h('div', { class: 'sr-ticks' });
    for (var k = 0; k < n; k++) t.appendChild(h('i', { class: k < i ? 'done' : (k === i ? 'now' : '') }));
    return t;
  }
  function header(label) {
    return h('div', { class: 'sr-bar' },
      h('span', null, label),
      h('button', { class: 'sr-link', onclick: function () { if (confirm('Stop this lesson? Your answers are saved, and anything you still need to prove stays on your list for next time.')) { clearInterval(timer); home(); } } }, 'Stop'));
  }

  var PIE = ['#f2f2f2', '#e10600', '#8c8c8c', '#4d4d4d', '#b3b3b3'];
  function dataBlock(q) {
    var out = [];
    if (q.pic) out.push(h('div', { class: 'sr-picwrap' }, SR.pic(q.pic)));
    if (q.table) {
      out.push(h('div', { class: 'sr-tablewrap' }, h('table', { class: 'sr-table' }, h('thead', null, h('tr', null, q.table.head.map(function (x) { return h('th', null, rich(String(x))); }))),
        h('tbody', null, q.table.rows.map(function (r) { return h('tr', null, r.map(function (c) { return h('td', null, rich(String(c))); })); })))));
    }
    if (q.bars) {
      var bars = h('div', { class: 'sr-bars' }, h('p', { class: 'sr-sub' }, q.bars.title));
      q.bars.labels.forEach(function (l, i) {
        bars.appendChild(h('div', { class: 'sr-barrow' }, h('span', { class: 'sr-barlab' }, l),
          h('span', { class: 'sr-bar-fill', style: 'width:' + (q.bars.values[i] / q.bars.max * 100) + '%' }), h('span', { class: 'sr-barval' }, String(q.bars.values[i]))));
      });
      out.push(bars);
    }
    if (q.pie) {
      var acc = 0, pie = svg('svg', { viewBox: '-1.1 -1.1 2.2 2.2', class: 'sr-pie', role: 'img', 'aria-label': q.pie.title });
      q.pie.shares.forEach(function (sh, i) {
        var a0 = acc / 100 * 2 * Math.PI - Math.PI / 2; acc += sh; var a1 = acc / 100 * 2 * Math.PI - Math.PI / 2;
        pie.appendChild(svg('path', { d: 'M0 0 L' + Math.cos(a0) + ' ' + Math.sin(a0) + ' A1 1 0 ' + (sh > 50 ? 1 : 0) + ' 1 ' + Math.cos(a1) + ' ' + Math.sin(a1) + ' Z', fill: PIE[i % PIE.length], class: 'slice' }));
      });
      var key = h('div', { class: 'sr-key' }, q.pie.labels.map(function (l, i) { return h('span', null, h('i', { style: 'background:' + PIE[i % PIE.length] }), l + ' ' + q.pie.shares[i] + '%'); }));
      out.push(h('div', { class: 'sr-piewrap' }, h('p', { class: 'sr-sub' }, q.pie.title), pie, key));
    }
    if (q.line) {
      var L = q.line, W = 300, H = 130, ml = 28, mb = 20, pw = W - ml - 24, ph = H - mb - 8, step = pw / (L.ys.length - 1);
      var ln = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'sr-linegraph', role: 'img', 'aria-label': L.title });
      for (var gy = 0; gy <= L.max; gy += L.max / 4) {
        var y = 8 + ph - gy / L.max * ph;
        ln.appendChild(svg('line', { x1: ml, x2: ml + pw, y1: y, y2: y, class: 'grid' }));
        var lt = svg('text', { x: ml - 4, y: y + 3, 'text-anchor': 'end', class: 'lbl' }); lt.textContent = Math.round(gy * 10) / 10; ln.appendChild(lt);
      }
      var pts = L.ys.map(function (v, i) { return [ml + i * step, 8 + ph - v / L.max * ph]; });
      ln.appendChild(svg('polyline', { points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), class: 'ln' }));
      pts.forEach(function (p, i) {
        ln.appendChild(svg('circle', { cx: p[0], cy: p[1], r: 2.5, class: 'pt' }));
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
    3: 'Work it out and give the answer.',
    4: 'Fill in each step, then the final answer.',
    5: 'Give the answer and show your working.'
  };
  var FMT_HELP = {
    1: 'Answer it as you would on the paper.', 2: 'First choose the best plan. Then answer it.', 3: 'Answer it as you would on the paper.',
    4: 'Answer it, and jot your working if it helps.', 5: 'Answer it and show your working.'
  };

  function renderQ() {
    var q = qs.q, stage = qs.stage, act = h('div', { class: 'sr-act' }), fb = h('div', { class: 'sr-fb', 'aria-live': 'polite' });
    qs.act = act; qs.fb = fb;
    var bar = h('div', { class: 'sr-timebar' + (qs.strict ? ' strict' : '') }, h('div', { class: 'sr-timefill' }));
    var tl = h('span', { class: 'sr-timelabel' });
    qs.bar = bar.firstChild; qs.tl = tl;
    var owed = owedIds().length;
    var node = h('div', { class: 'sr-wrap sr-q' },
      header('Banked ' + Math.min(sess.ok, sess.n) + ' / ' + sess.n + (owed ? '  ·  to prove ' + owed : '')),
      ticks(sess.ok, sess.n),
      h('div', { class: 'sr-timerow' }, bar, tl),
      h('div', { class: 'sr-chips' }, h('span', { class: 'sr-chip' }, typeName(qs.tpl)), h('span', { class: 'sr-chip alt' }, sess.open[qs.tpl.id] ? 'To prove' : SR.STAGES[stage])),
      h('section', { class: 'sr-card sr-qtext' }, paras(q.text), dataBlock(q)),
      h('p', { class: 'sr-sub' }, q.estimate ? 'This is an estimate. Round the numbers as the question says, then calculate with the rounded numbers.' : (q.fmt ? FMT_HELP : STAGE_HELP)[stage]),
      confRow(), act, fb, dkRow());
    mount(node);
    buildAct();
    qs.t0 = performance.now();
    clearInterval(timer); timer = setInterval(tick, 250); tick();
  }

  /* "How sure are you?" comes before every answer. It catches lucky guesses. */
  function confRow() {
    var btns = h('div', { class: 'sr-confbtns' });
    [[1, 'Guessing'], [2, 'Think so'], [3, 'Certain']].forEach(function (c) {
      var b = h('button', { class: 'sr-btn sr-conf-b', type: 'button' }, c[1]);
      b.addEventListener('click', function () {
        qs.conf = c[0];
        Array.prototype.forEach.call(btns.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        if (qs.fb && qs.fb.textContent === 'First say how sure you are.') qs.fb.textContent = '';
      });
      btns.appendChild(b);
    });
    return h('div', { class: 'sr-conf' }, h('span', { class: 'sr-label' }, 'How sure are you?'), btns);
  }
  function needConf() {
    if (qs.conf) return true;
    qs.fb.textContent = 'First say how sure you are.';
    return false;
  }

  /* The only way out of a question without answering it. It needs a second tap so it is never hit by accident. */
  function dkRow() {
    var label = 'I genuinely don’t know how to do this', armed = false;
    var b = h('button', { class: 'sr-dk', type: 'button' }, label);
    b.addEventListener('click', function () {
      if (!qs || qs.done) return;
      if (!armed) {
        armed = true; b.textContent = 'Tap again to save it for a grown-up'; b.classList.add('armed');
        setTimeout(function () { if (armed && qs && !qs.done) { armed = false; b.textContent = label; b.classList.remove('armed'); } }, 4000);
        return;
      }
      finish({ correct: false, given: '(don’t know)', dk: true });
    });
    qs.dkBtn = b;
    return h('div', { class: 'sr-dkrow' }, b);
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

  function planPick(then) {
    var q = qs.q, act = qs.act, pl = SR.planOptions(q, SR.rng(q.seed + 5)), plans = h('div', { class: 'sr-choices' });
    var wrap = h('div', { class: 'sr-planbox' }, h('p', { class: 'sr-label' }, 'Which plan works?'), plans);
    pl.opts.forEach(function (o, i) {
      var b = h('button', { class: 'sr-choice', type: 'button' }, rich(o));
      b.addEventListener('click', function () {
        if (qs.done || qs.planChosen || !needConf()) return;
        if (i === pl.correct) {
          qs.planChosen = true; b.className += ' good';
          Array.prototype.forEach.call(plans.children, function (x) { x.disabled = true; });
          qs.fb.textContent = '';
          then();
        } else { qs.planMiss = true; b.className += ' bad'; b.disabled = true; qs.fb.textContent = 'Not that one. Have another think.'; }
      });
      plans.appendChild(b);
    });
    act.appendChild(wrap);
  }

  function buildAct() {
    var q = qs.q, stage = qs.stage, act = qs.act;
    if (q.fmt) {
      if (stage === 2 && q.wrongPlans && q.wrongPlans.length) return planPick(fmtAnswer);
      return fmtAnswer();
    }
    if (stage === 1) {
      var mc = SR.options(q, SR.rng(q.seed + 5)), choices = h('div', { class: 'sr-choices' });
      var show = h('button', { class: 'sr-btn sr-primary', onclick: function () { act.innerHTML = ''; act.appendChild(choices); } }, 'Show the choices');
      mc.opts.forEach(function (o, i) {
        choices.appendChild(h('button', { class: 'sr-choice', onclick: function () { if (qs.done || !needConf()) return; mcPick(i, mc, choices); } }, rich(o)));
      });
      act.appendChild(h('p', { class: 'sr-sub' }, 'Work it out first. The choices stay hidden until you are ready.'));
      act.appendChild(show);
      return;
    }
    if (stage === 2) return planPick(function () { typedAnswer(); });
    typedAnswer();
  }

  function hintButton() {
    var q = qs.q, hint = h('button', { class: 'sr-btn', type: 'button' }, 'Hint');
    hint.addEventListener('click', function () { qs.hinted = true; hint.disabled = true; qs.fb.innerHTML = ''; qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Hint: ' + q.plan)); });
    return hint;
  }

  /* tick, match, order, fill, sort, draw and explain questions */
  function describe(q, r) {
    try {
      var lab = function (o) { return typeof o === 'string' ? o : (o.t || '[picture]'); };
      if (q.fmt === 'tick') return r.map(function (i) { return lab(q.opts[i]); }).join('; ') || '(none)';
      if (q.fmt === 'match') return q.left.map(function (l, i) { return lab(l) + ' → ' + (r[i] >= 0 ? lab(q.rightOpts[r[i]]) : '?'); }).join('; ');
      if (q.fmt === 'order') return r.map(function (i) { return lab(q.opts[i]); }).join(', ');
      if (q.fmt === 'fill') return r.join(' | ');
      if (q.fmt === 'sort') return q.opts.map(function (o, i) { return lab(o) + ': ' + q.cats.filter(function (c, j) { return r[i] && r[i][j]; }).join('+'); }).join('; ');
      if (q.fmt === 'explain') return (r.reason >= 0 ? q.reasons[r.reason] : '?') + ' / ' + r.text;
      return JSON.stringify(r);
    } catch (e) { return '(answer)'; }
  }
  function fmtAnswer() {
    var q = qs.q, act = qs.act, stage = qs.stage, work = null;
    var ui = SR.answerUI(q, function () { if (qs.fb.textContent === 'Finish your answer first.') qs.fb.textContent = ''; });
    qs.ui = ui;
    act.appendChild(ui.el);
    if (stage >= 4 && q.fmt !== 'explain') {
      work = h('textarea', { class: 'sr-work', rows: 3, placeholder: 'Your working, line by line' });
      act.appendChild(h('label', { class: 'sr-label' }, stage === 5 ? 'Your working' : 'Your working (if it helps)'));
      act.appendChild(work);
    }
    var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check');
    act.appendChild(h('div', { class: 'sr-row' }, go, stage === 1 || stage === 3 ? hintButton() : null));
    qs.submit = function (forced) {
      if (qs.done) return;
      if (!forced && ui.empty()) { qs.fb.textContent = q.fmt === 'explain' ? 'Write at least five words, then pick the reason that matches.' : 'Finish your answer first.'; return; }
      if (!forced && stage === 5 && work && !work.value.trim()) { qs.fb.textContent = 'Show some working first.'; return; }
      if (!forced && !needConf()) return;
      var resp = ui.get(), correct = !qs.timedOut && SR.checkFmt(q, resp), partial = false;
      if (correct && q.fmt === 'explain' && q.keys && !SR.explainHas(q, resp.text)) partial = true;
      qs.workText = (q.fmt === 'explain' ? resp.text : '') + (work ? work.value.trim() : '');
      if (!correct && !forced && !qs.timedOut && !qs.tries) {
        qs.tries = 1; qs.firstGiven = describe(q, resp);
        qs.fb.innerHTML = '';
        qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Not quite. Have one more go. ' + (q.fmt === 'explain' ? 'Read your explanation again. Does the reason you picked prove it?' : 'Check every part against the question.')));
        return;
      }
      if (ui.lock) ui.lock();
      if (ui.reveal) ui.reveal();
      finish({ correct: correct, given: describe(q, resp), partial: partial, secondTry: !!qs.tries && correct, needsRating: stage === 5 && !!work && correct });
    };
    go.addEventListener('click', function () { qs.submit(false); });
    if (ui.focus) ui.focus();
  }

  /* typed number answers */
  function typedAnswer() {
    var q = qs.q, act = qs.act, stage = qs.stage, stepInputs = [], work = null;
    var useSteps = stage === 4 && qs.steps.length > 0;
    if (useSteps) {
      qs.steps.forEach(function (s, i) {
        var inp = mkInput(s, '?'); stepInputs.push(inp);
        act.appendChild(h('div', { class: 'sr-step' }, h('label', null, (i + 1) + '. ' + s.q), affix(s, inp)));
      });
    }
    if (stage === 5 || (stage === 4 && !useSteps)) {
      work = h('textarea', { class: 'sr-work', rows: 4, placeholder: 'Your working, line by line' });
      act.appendChild(h('label', { class: 'sr-label' }, 'Your working'));
      act.appendChild(work);
    }
    var fin = mkInput(q, 'Answer');
    act.appendChild(h('label', { class: 'sr-label' }, useSteps ? 'Final answer' : 'Your answer'));
    act.appendChild(affix(q, fin));
    var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check');
    act.appendChild(h('div', { class: 'sr-row' }, go, stage === 3 ? hintButton() : null));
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
      if (!correct && !forced && !qs.timedOut && !qs.tries) {
        qs.tries = 1; qs.firstGiven = val;
        var start = qs.steps.length ? 'Start with this: ' + qs.steps[0].q : 'A good first move: ' + q.plan + '.';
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
    var secs = (performance.now() - qs.t0) / 1000;
    qs.rushed = secs < SR.MIN_MC_SECS;
    Array.prototype.forEach.call(choices.children, function (b, k) { b.disabled = true; if (k === mc.correct) b.className += ' good'; else if (k === i) b.className += ' bad'; });
    finish({ correct: i === mc.correct, given: mc.opts[i] });
  }

  function workingBlock(q, label) {
    return h('div', { class: 'sr-working' }, h('p', { class: 'sr-label' }, label || 'Working'), q.working.map(function (l) { return h('p', null, rich(l)); }));
  }
  function trickBlock(tid) {
    var tr = SR.tricks && SR.tricks[tid];
    return tr ? h('div', { class: 'sr-trick' }, h('strong', null, 'The trick: ' + tr.tag + '. '), tr.tip) : null;
  }

  /* ---------- result ---------- */
  function finish(res) {
    if (qs.done) return;
    qs.done = true; clearInterval(timer);
    var secs = Math.round((performance.now() - qs.t0) / 100) / 10, q = qs.q, st = qs.st, tpl = qs.tpl;
    res.secs = secs;
    res.inTime = secs <= qs.limit && !qs.timedOut;
    res.hinted = qs.stage === 2 ? qs.planMiss : qs.hinted;
    if (qs.stage === 4 && res.stepsOK === false && res.correct) res.hinted = true;
    if (qs.stage === 1 && qs.rushed) res.hinted = true;
    if (res.secondTry || res.partial) res.hinted = true;
    res.conf = qs.conf || 0;
    var fb = qs.fb; fb.innerHTML = '';
    qs.act.querySelectorAll('input,textarea,button').forEach(function (e) { e.disabled = true; });
    if (qs.dkBtn && qs.dkBtn.parentNode) qs.dkBtn.parentNode.removeChild(qs.dkBtn);

    if (res.dk) {
      fb.appendChild(h('h3', { class: 'sr-type sr-badt' }, 'Saved for a grown-up'));
      fb.appendChild(h('p', null, 'Good call. At the end of the lesson a grown-up goes through it with you. Questions like this one are off for the rest of today’s lesson.'));
    } else {
      fb.appendChild(h('h3', { class: 'sr-type ' + (res.correct ? 'sr-good' : 'sr-badt') }, res.correct ? 'Correct' : (qs.timedOut ? 'Time is up' : 'Not quite')));
      if (!res.correct) fb.appendChild(h('p', null, 'The answer is ', h('strong', null, rich(SR.show(q))), '.'));
      if (res.partial) fb.appendChild(h('p', { class: 'sr-hint' }, 'Right reason. A full-mark answer also says it with the numbers, like the model below. This one counts as helped.'));
      if (q.fmt === 'explain') fb.appendChild(h('p', null, h('span', { class: 'sr-label' }, 'Model answer '), rich(q.model)));
      if (qs.stage === 1 && qs.rushed) fb.appendChild(h('p', { class: 'sr-hint' }, 'That was very quick. Take a moment to work each one out. This answer counts for less.'));
      if (res.secondTry) fb.appendChild(h('p', { class: 'sr-hint' }, 'You got there on the second go. It counts, but less than first time.'));
      if (res.correct && !res.inTime && !qs.timedOut) fb.appendChild(h('p', { class: 'sr-hint' }, 'Right answer, but over the time. Speed comes with practice.'));
      if (res.conf === 3 && !res.correct) fb.appendChild(h('p', { class: 'sr-hint' }, 'You were certain, so compare the working below with how you did it.'));
      if (res.conf === 1 && res.correct && !res.secondTry) fb.appendChild(h('p', { class: 'sr-hint' }, 'Right, though you were guessing. Read the working so you know why it works.'));
      if (qs.stepBad && qs.stepBad.length && !res.correct) fb.appendChild(h('p', null, 'Step ' + (qs.stepBad[0] + 1) + ' went wrong: ' + qs.steps[qs.stepBad[0]].q));
      if (q.estimate) fb.appendChild(h('p', null, 'Exact answer: ', h('strong', null, rich(U.num(Math.round(q.estimate.exact * 100) / 100))), '. ', SR.estimateNote(res.given, q)));
      fb.appendChild(workingBlock(q));
      var tr = trickBlock(tpl.id); if (tr) fb.appendChild(tr);
    }
    Array.prototype.forEach.call(fb.querySelectorAll('.sr-type'), function (el) { typeOut(el); });

    function commit(extra) {
      if (extra && extra.working === false) res.hinted = true;
      if (!S.mastery[tpl.id]) S.mastery[tpl.id] = st;
      var change = SR.update(st, tpl, res, Date.now());
      var rewarded = false, clean = res.correct && !res.hinted && res.conf !== 1, tid = tpl.id, o = sess.open[tid], needHelp = false;
      if (res.correct && !(qs.stage === 1 && qs.rushed)) { rewarded = true; SR.game.reward(S.game); sess.pix++; S.stats.ok = (S.stats.ok || 0) + 1; S.game.okTotal = (S.game.okTotal || 0) + 1; }
      if (res.dk) {
        sess.dk++; sess.parked[tid] = 1; delete sess.open[tid];
        var item = { id: tid + '-' + Date.now(), tid: tid, title: tpl.title, seed: q.seed, text: String(q.text).slice(0, 1500), show: SR.show(q), working: q.working.slice(0, 12), at: Date.now() };
        S.help.push(item); sendHelp(item);
      } else if (clean) {
        sess.ok++;
        if (o) { o.clean++; if (o.clean >= 3) delete sess.open[tid]; }
      } else {
        /* wrong, helped, guessed or rushed: this kind of question is now owed three clean answers */
        if (!res.correct) sess.wrong++;
        o = sess.open[tid] = o || { clean: 0, wrong: 0, title: tpl.title };
        o.clean = 0;
        if (!res.correct) { o.wrong++; if (o.wrong >= helpAfter()) needHelp = true; }
      }
      if (change) sess.changes.push({ title: tpl.title, change: change, stage: st.stage });
      S.stats.today = (S.stats.today || 0) + 1;
      var hs = S.stats.history, t = hs && hs[hs.length - 1];
      if (t) { t.n++; if (rewarded) t.ok++; t.met = t.ok >= (S.settings.daily_goal || 10); }
      sess.results.push({ title: tpl.title, correct: res.correct, dk: !!res.dk, inTime: res.inTime, secs: secs });
      saveAttempt({
        tid: tid, mastery: st, game: S.game, level: SR.levelFor(S.game.xp).level,
        attempt: { tid: tid, topic: tpl.topic, stage: qs.stage, seed: q.seed, correct: res.correct ? 1 : 0, in_time: res.inTime ? 1 : 0,
          hinted: res.hinted ? 1 : 0, secs: secs, limit_secs: qs.limit, given: String(res.given).slice(0, 200), expected: SR.show(q), conf: res.conf || 0,
          working: ((qs.firstGiven ? '[first try: ' + qs.firstGiven + '] ' : '') + (qs.workText || '')).slice(0, 1500) }
      });
      var label = needHelp ? 'Go through one together' : (sess.ok >= sess.n && !owedIds().length ? (S.help.length ? 'Finish with a grown-up' : 'Finish the lesson') : 'Next question');
      var next = h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { sess.i++; if (needHelp) helpLesson(tpl); else nextQ(); } }, label);
      fb.appendChild(next); next.focus({ preventScroll: true });
    }
    if (res.needsRating) {
      fb.appendChild(h('p', { class: 'sr-label' }, 'Compare your working with the working above.'));
      var row = h('div', { class: 'sr-row' },
        h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { row.parentNode.removeChild(row); commit({ working: true }); } }, 'Mine showed these steps'),
        h('button', { class: 'sr-btn', type: 'button', onclick: function () { row.parentNode.removeChild(row); commit({ working: false }); } }, 'Mine missed some'));
      fb.appendChild(row);
    } else { commit(); }
  }

  /* ---------- after four wrong: a worked example, then he proves it himself ---------- */
  function helpLesson(tpl) {
    clearInterval(timer);
    var q = SR.makeQuestion(tpl, newSeed()), o = sess.open[tpl.id];
    if (o) { o.wrong = 0; o.clean = 0; }
    sess.helped++;
    S.game.helpLog = (S.game.helpLog || []).concat([{ tid: tpl.id, title: tpl.title, at: Date.now() }]).slice(-40);
    saveGame();
    var lines = q.working, shown = 0, list = h('div', { class: 'sr-working sr-steps' }), cur = cursor(), tail = h('div', { class: 'sr-tail' });
    var more = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Next step');
    function step() {
      if (shown < lines.length) {
        var p = h('p', { class: 'sr-line-in' }, h('span', { class: 'sr-n' }, (shown < 9 ? '0' : '') + (shown + 1)), rich(lines[shown]));
        p.appendChild(cur); list.appendChild(p); shown++;
      }
      if (shown >= lines.length && more.parentNode) {
        more.parentNode.removeChild(more);
        tail.appendChild(h('p', null, 'Answer: ', h('strong', null, rich(SR.show(q)))));
        if (q.fmt === 'explain') tail.appendChild(h('p', null, h('span', { class: 'sr-label' }, 'Model answer '), rich(q.model)));
        var tr = trickBlock(tpl.id); if (tr) tail.appendChild(tr);
        tail.appendChild(h('p', { class: 'sr-sub' }, 'Now three clean right answers on your own. A guess, a hint or a second go does not count, and the count starts again.'));
        tail.appendChild(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { sess.force = tpl.id; nextQ(); } }, 'Now you try one'));
      }
    }
    more.addEventListener('click', step);
    mount(h('div', { class: 'sr-wrap sr-q' },
      header('Worked example'),
      h('h2', { class: 'sr-type sr-keep' }, 'Let’s go through one together.'),
      h('p', { class: 'sr-sub' }, helpAfter() + ' wrong on ' + typeName(tpl) + '. Read each step before you tap on.'),
      h('section', { class: 'sr-card sr-qtext' }, paras(q.text), dataBlock(q)),
      h('p', { class: 'sr-label' }, 'The plan'), h('p', { class: 'sr-plan' }, rich(q.plan)),
      list, more, tail));
    step();
  }

  /* ---------- questions he did not know how to start: a grown-up goes through them ---------- */
  function grownUp(fromLesson) {
    clearInterval(timer);
    var pin = h('input', { type: 'password', inputmode: 'numeric', class: 'sr-input', placeholder: 'Grown-up code', autocomplete: 'off' });
    var msg = h('p', { class: 'sr-msg', 'aria-live': 'polite' }), items = S.help.slice();
    function done(tids) {
      tids.forEach(owedAdd);
      if (sess) sess.parked = {};
      S.help = [];
      saveGame();
      if (sess) nextQ(); else startSession();
    }
    function clear() {
      api('help/clear', 'POST', { pin: pin.value }).then(function (r) {
        done((r && r.tids) || items.map(function (i) { return i.tid; }));
      }).catch(function (e) {
        msg.textContent = e.status === 400 ? 'No grown-up code is set. Clear these from the WordPress dashboard, then tap Check again.' : 'That code is not right.';
      });
    }
    function check() {
      var before = S.help.length;
      refreshHelp(false).then(function () {
        if (!S.help.length) { if (sess) { sess.parked = {}; nextQ(); } else startSession(); }
        else msg.textContent = S.help.length === before ? 'Still waiting. Clear them on the dashboard or use the code.' : '';
      });
    }
    var cards = items.map(function (it, n) {
      var tpl = byId(it.tid), q = null;
      try { if (tpl) q = SR.makeQuestion(tpl, it.seed); } catch (e) { q = null; }
      return h('section', { class: 'sr-card sr-qtext' },
        h('p', { class: 'sr-label' }, (n < 9 ? '0' : '') + (n + 1) + '  ' + (tpl ? typeName(tpl) : it.title)),
        paras(q ? q.text : it.text), q ? dataBlock(q) : null,
        h('p', null, 'Answer: ', h('strong', null, rich(q ? SR.show(q) : it.show))),
        h('div', { class: 'sr-working' }, h('p', { class: 'sr-label' }, 'Working'), (q ? q.working : it.working || []).map(function (l) { return h('p', null, rich(l)); })),
        tpl ? trickBlock(tpl.id) : null);
    });
    mount(h('div', { class: 'sr-wrap' },
      h('p', { class: 'sr-kicker' }, 'For a grown-up'),
      h('h2', { class: 'sr-type sr-keep' }, 'Time to go through these together.'),
      h('p', { class: 'sr-sub' }, 'He tapped “I don’t know how to do this” on ' + (items.length === 1 ? 'this question' : 'these questions') + '. Work through each one with him using the working below. When you have, enter your code. Each kind then needs three clean right answers from him before the lesson ends.'),
      cards,
      h('section', { class: 'sr-card' },
        h('div', { class: 'sr-row' }, pin, h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: clear }, 'We’ve been through them')),
        h('div', { class: 'sr-row' }, h('button', { class: 'sr-btn', type: 'button', onclick: check }, 'Check again'),
          h('button', { class: 'sr-btn', type: 'button', onclick: function () { if (fromLesson) summary(); else home(); } }, 'Later')),
        msg)));
  }

  /* ---------- spot the facts warm-up ---------- */
  function spotRound() {
    var tpl = SR.chooseSpot(S.templates, S.mastery, sess.lastSpot, Math.random, Date.now());
    if (!tpl) return nextQ();
    sess.lastSpot = tpl.id;
    var q = SR.makeQuestion(tpl, newSeed()), need = q.pieces.filter(function (p) { return p.rel; }).length, got = 0, over = false, t0 = performance.now();
    var fb = h('div', { class: 'sr-fb', 'aria-live': 'polite' }), pieces = h('div', { class: 'sr-pieces' });
    function reveal() {
      Array.prototype.forEach.call(pieces.children, function (b, i) { b.disabled = true; if (!b.classList.contains('good') && !b.classList.contains('bad')) b.className += q.pieces[i].rel ? ' missed' : ' dim'; });
    }
    function record(correct) {
      var st = S.mastery[tpl.id] || (S.mastery[tpl.id] = SR.newState(tpl, S.mastery, S.templates)), secs = Math.round((performance.now() - t0) / 100) / 10;
      SR.update(st, tpl, { correct: correct, inTime: true, hinted: false, secs: secs }, Date.now());
      saveAttempt({ tid: tpl.id, mastery: st, game: S.game, attempt: { tid: tpl.id, topic: tpl.topic, stage: 3, seed: q.seed, correct: correct ? 1 : 0, in_time: 1, hinted: 0, secs: secs, limit_secs: 0, given: 'spot', expected: need + ' facts', working: '' } });
    }
    q.pieces.forEach(function (p) {
      var b = h('button', { class: 'sr-piece', type: 'button' }, rich(p.t));
      b.addEventListener('click', function () {
        if (over || b.disabled) return;
        if (!p.rel) {
          over = true; b.className += ' bad'; record(false); reveal();
          fb.innerHTML = '';
          fb.appendChild(h('h3', { class: 'sr-badt' }, 'Not quite'));
          fb.appendChild(h('p', null, 'That fact is not needed. The outlined facts are the ones to use.'));
          fb.appendChild(h('p', null, q.working[0]));
          fb.appendChild(h('div', { class: 'sr-trick' }, h('strong', null, 'The trick: extra numbers are there to distract. '), 'Ask what each fact helps you work out.'));
          fb.appendChild(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: spotRound }, 'Try another'));
          return;
        }
        b.className += ' good'; b.disabled = true; got++;
        if (got === need) {
          over = true; record(true); reveal(); fb.innerHTML = '';
          fb.appendChild(h('h3', { class: 'sr-good' }, 'Clean round'));
          fb.appendChild(h('p', null, q.working[0]));
          fb.appendChild(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: nextQ }, 'Start the questions'));
        }
      });
      pieces.appendChild(b);
    });
    mount(h('div', { class: 'sr-wrap sr-q' },
      header('Warm-up'),
      h('h2', { class: 'sr-type' }, 'Spot the facts.'),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-sub' }, 'Tap only the facts you need. One wrong tap and you get a new one. You need one clean round to begin.'),
        pieces, h('p', { class: 'sr-askline' }, rich(q.ask))),
      fb));
  }

  /* ---------- summary ---------- */
  function summary() {
    clearInterval(timer);
    var r = sess.results, goal = S.settings.daily_goal || 10;
    var fast = r.filter(function (x) { return x.correct && x.inTime; }).length;
    var avg = r.length ? Math.round(r.reduce(function (a, x) { return a + x.secs; }, 0) / r.length) : 0;
    S.game.lessons = (S.game.lessons || 0) + 1;
    var ups = sess.changes.filter(function (c) { return c.change === 'up' || c.change === 'master'; }), downs = sess.changes.filter(function (c) { return c.change === 'down'; });
    var okToday = (S.stats && S.stats.ok) || 0, complete = SR.game.total(S.game) <= S.game.n;
    mount(h('div', { class: 'sr-wrap' },
      h('p', { class: 'sr-kicker' }, 'Lesson ' + S.game.lessons),
      h('h2', { class: 'sr-type sr-keep' }, S.help.length ? 'Lesson paused.' : 'Lesson complete.'),
      h('section', { class: 'sr-card' },
        h('div', { class: 'sr-today' }, h('span', { class: 'sr-huge sr-count', 'data-to': sess.ok, 'data-from': 0 }, String(sess.ok)), h('span', { class: 'sr-of' }, 'clean right')),
        h('p', null, r.length + ' question' + (r.length === 1 ? '' : 's') + (sess.wrong ? ', ' + sess.wrong + ' wrong' : ', none wrong') + '. ' + fast + ' right and on time. Average ' + avg + ' seconds.'),
        sess.helped ? h('p', null, sess.helped + ' worked example' + (sess.helped === 1 ? '' : 's') + ' after four wrong.') : null,
        S.help.length ? h('p', { class: 'sr-hint' }, S.help.length + ' saved for a grown-up. Go through ' + (S.help.length === 1 ? 'it' : 'them') + ' before the next lesson.') : null,
        okToday >= goal ? h('p', { class: 'sr-ok' }, 'Daily goal met.') : h('p', { class: 'sr-sub' }, (goal - okToday) + ' more right answers for today’s goal.'),
        h('p', null, sess.pix + ' square' + (sess.pix === 1 ? '' : 's') + ' added to the hidden figure.' + (complete ? ' It is complete. Name it on the home screen.' : '')),
        moneyLine()),
      ups.length ? h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Moving up'), ups.map(function (c) { return h('p', null, c.title + (c.change === 'master' ? ': secure at the top stage' : ': now at ' + SR.STAGES[c.stage])); })) : null,
      downs.length ? h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Needs another go'), downs.map(function (c) { return h('p', null, c.title + ': back to ' + SR.STAGES[c.stage]); })) : null,
      h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Questions'),
        r.map(function (x) { return h('p', { class: 'sr-res' }, h('span', { class: x.correct ? 'sr-good' : 'sr-badt' }, x.dk ? 'Saved' : (x.correct ? 'Right' : 'Wrong')), ' ' + x.title); })),
      h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: home }, 'Home')));
    saveGame();
  }

  if (cfg.debug) window.SR_DEBUG = function () { return { S: S, qs: qs, sess: sess }; };

  /* ---------- boot ---------- */
  root.innerHTML = '';
  root.appendChild(h('p', { class: 'sr-boot' }, 'Loading', cursor()));
  api('state').then(function (d) {
    S.settings = d.settings || {}; S.mastery = d.mastery || {}; S.custom = d.custom || []; S.stats = d.stats || {}; S.money = d.money || null;
    S.game = Object.assign(SR.game.fresh(), d.game || {});
    if (!S.game.open || Array.isArray(S.game.open)) S.game.open = {};
    S.help = (d.help || []).map(function (i) { i.saved = true; return i; });
    delete S.game.stuck;
    buildTemplates(); flush(); home();
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !sess) refreshHelp(true); });
  }).catch(function (e) {
    mount(h('div', { class: 'sr-card' }, h('p', null, 'Could not load. Check your connection and refresh. (' + e.message + ')')));
  });
})();
