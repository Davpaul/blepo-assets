/* SATs Reasoning Practice: learner screen. No sounds. Motion is limited to screen changes and text reveals. */
(function () {
  'use strict';
  var SR = window.SR, cfg = window.SR_CFG || {}, U = SR.util;
  /* no pinch zoom (double-tap zoom is off through touch-action in the page style): a stray two-finger touch while steering or writing would zoom the page.
     iOS Safari ignores user-scalable=no in the viewport, so its gesture events are stopped here as well. */
  (function () {
    function no(e) { e.preventDefault(); }
    document.addEventListener('gesturestart', no, { passive: false });
    document.addEventListener('gesturechange', no, { passive: false });
    document.addEventListener('gestureend', no, { passive: false });
    document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  })();
  var root = document.getElementById('sr-app');
  if (!root) return;
  var h = SR.ui.h, rich = SR.ui.rich;

  var S = { settings: {}, mastery: {}, game: SR.game.fresh(), custom: [], stats: {}, templates: [], money: null, help: [], lock: null };
  var sess = null, qs = null, timer = null;
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lastPt = null;
  document.addEventListener('pointerdown', function (e) { lastPt = [e.clientX, e.clientY]; }, true);

  /* ---------- screen changes: the new screen opens out from where he tapped ---------- */
  /* The old screen is pushed away from the tap and erased. With a label, the red frame then shrinks to a block
     cursor, blinks, types the label and opens out again before the new screen arrives. */
  var mountTok = 0;
  function mount(node, label) {
    var tok = ++mountTok, pt = lastPt;
    lastPt = null;
    if (SR.audio && root.firstChild && !root.querySelector('.sr-boot')) SR.audio.sfx('whoosh');
    function place() {
      if (tok !== mountTok) return;
      root.classList.remove('sr-leaving');
      root.innerHTML = '';
      var r = root.getBoundingClientRect();
      var x = pt ? pt[0] - r.left : r.width / 2, y = pt ? pt[1] - Math.max(0, r.top) : 60;
      node.style.setProperty('--bx', Math.round(x) + 'px');
      node.style.setProperty('--by', Math.round(y) + 'px');
      node.classList.add('sr-burst');
      root.appendChild(node);
      root.scrollTop = 0; window.scrollTo(0, 0);
      runCounts();
      Array.prototype.forEach.call(node.querySelectorAll('.sr-type'), function (el) { typeOut(el); });
      if (fx()) SR.fx.enter(node, pt ? pt[0] : undefined, pt ? pt[1] : undefined);
    }
    if (!fx() || !root.firstChild || root.querySelector('.sr-boot')) { place(); return Promise.resolve(); }
    root.classList.add('sr-leaving');
    var p = SR.fx.leave(pt ? pt[0] : undefined, pt ? pt[1] : undefined);
    /* a backstop: if an animation never reports back (a browser quirk, a tab put away mid-change), place the page anyway */
    var placed = false, once = function () { if (placed) return; placed = true; place(); };
    setTimeout(once, label ? 6000 : 2500);
    return (label ? p.then(function () { return SR.fx.frame(label); }) : p).then(once, once);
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
  function runCounts() { runCountsIn(root); }
  function runCountsIn(where) {
    Array.prototype.forEach.call(where.querySelectorAll('.sr-count'), function (el) {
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
  function api(path, method, body, again) {
    return fetch(cfg.rest + path, {
      method: method || 'GET', credentials: 'same-origin',
      headers: { 'X-WP-Nonce': cfg.nonce, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        /* WordPress nonces run out within a day, so a tab left open overnight would stop saving. Get a fresh one and try once more. */
        if (r.status === 403 && j && j.code === 'rest_cookie_invalid_nonce' && !again && cfg.ajax) {
          return fetch(cfg.ajax + '?action=rest-nonce', { credentials: 'same-origin' }).then(function (n) { return n.ok ? n.text() : ''; }).then(function (n) {
            n = String(n || '').trim(); if (!/^[a-f0-9]{6,}$/i.test(n)) throw new Error('Signed out');
            cfg.nonce = n; return api(path, method, body, true);
          });
        }
        if (!r.ok) { var e = new Error((j && j.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; } return j;
      });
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
  /* The game is saved whole. A copy stays on the device until the server has it, so credits and hangar buys survive a dropped connection. */
  var GKEY = 'sr_game_' + (cfg.user || 0);
  function keepGame(on) { try { if (on) localStorage.setItem(GKEY, JSON.stringify(S.game)); else localStorage.removeItem(GKEY); } catch (e) { /* storage unavailable */ } }
  function saveGame() {
    S.game.at = Date.now(); keepGame(true);
    var at = S.game.at;
    return api('game', 'POST', { game: S.game }).then(function () { if (S.game.at === at) keepGame(false); }).catch(function () { /* the copy on the device is sent next time */ });
  }
  function catchUp() { flush(); try { if (localStorage.getItem(GKEY)) saveGame(); } catch (e) { /* ignore */ } }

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

  /* ---------- the lock: four wrong on one kind and a grown-up has to teach it ---------- */
  function dayKey(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); }
  var LKEY = 'sr_lock_' + (cfg.user || 0);
  function keepLock() { try { if (S.lock) localStorage.setItem(LKEY, JSON.stringify(S.lock)); else localStorage.removeItem(LKEY); } catch (e) { /* storage unavailable */ } }
  function sendLock() {
    return api('lock', 'POST', { lock: S.lock }).then(function () { if (S.lock) { S.lock.sent = true; keepLock(); } }).catch(function () { /* sent again on the next load */ });
  }
  function unlocked(tid) {
    var t = byId(tid), g = S.game;
    S.lock = null; keepLock();
    g.open = g.open || {}; g.weak = g.weak || {}; g.teach = g.teach || [];
    g.open[tid] = { clean: 0, wrong: 0, title: t ? t.title : tid };
    if (!g.weak[tid]) g.weak[tid] = { since: Date.now(), days: [], title: t ? t.title : tid }; else g.weak[tid].days = [];
    if (g.teach.indexOf(tid) < 0) g.teach.push(tid);
    saveGame();
  }
  /* the server is the judge: if the lock has gone, it was cleared on the dashboard */
  function refreshLock(rerender) {
    return api('lock').then(function (d) {
      var now = d && d.lock;
      if (!now && S.lock && !S.lock.sent) { sendLock(); return false; }
      if (!now && S.lock) { var tid = S.lock.tid; unlocked(tid); if (rerender && !sess) home(); return true; }
      if (now && !S.lock) { S.lock = now; S.lock.sent = true; keepLock(); if (rerender && !sess) home(); }
      return false;
    }).catch(function () { return false; });
  }
  function lockNow(tpl) {
    var q = qs.q, tries = (sess.tries[tpl.id] || []).slice(-8);
    S.lock = { tid: tpl.id, title: tpl.title, seed: q.seed, text: String(q.text).slice(0, 1500), show: SR.show(q), working: q.working.slice(0, 12), tries: tries, at: Date.now() };
    S.lock.sent = false; keepLock(); sendLock();
    lockScreen();
  }
  function lockScreen() {
    clearInterval(timer);
    var L = S.lock, tpl = byId(L.tid), q = null;
    try { if (tpl) q = SR.makeQuestion(tpl, newSeed()); } catch (e) { q = null; }
    var pin = h('input', { type: 'password', inputmode: 'numeric', class: 'sr-input', placeholder: 'Grown-up code', autocomplete: 'off' });
    var msg = h('p', { class: 'sr-msg', 'aria-live': 'polite' });
    function go(tid) { unlocked(tid); if (!sess) startSession(); else helpLesson(byId(tid)); }
    function clear() {
      api('lock/clear', 'POST', { pin: pin.value }).then(function (r) { go((r && r.tid) || L.tid); }).catch(function (e) {
        msg.textContent = e.status === 400 ? 'No grown-up code is set. Unlock on the WordPress dashboard, then tap Check again.' : 'That code is not right.';
      });
    }
    function check() {
      refreshLock(false).then(function (gone) {
        if (gone) { if (!sess) startSession(); else helpLesson(byId(L.tid)); }
        else msg.textContent = 'Still locked. Unlock on the dashboard or use the code.';
      });
    }
    var tries = (L.tries || []).map(function (t, n) {
      return h('details', { class: 'sr-try' },
        h('summary', null, h('span', { class: 'sr-n' }, (n < 9 ? '0' : '') + (n + 1)), ' He answered ', h('b', null, t.given || '(nothing)'), ' · answer ', h('b', null, rich(t.show || ''))),
        paras(t.text || ''), t.work ? h('p', { class: 'sr-sub' }, 'His working: ' + t.work) : null);
    });
    mount(h('div', { class: 'sr-wrap sr-locked' },
      h('p', { class: 'sr-kicker' }, 'Locked'),
      h('h2', { class: 'sr-type sr-keep' }, 'Time to get a grown-up.'),
      h('p', { class: 'sr-sub' }, 'You have had ' + (L.tries || []).length + ' goes at ' + (tpl ? typeName(tpl) : L.title) + ' and it has not clicked yet. That is fine. A grown-up will go through it with you, then you will see it again step by step.'),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-label' }, 'For the grown-up: what he answered'),
        tries.length ? tries : h('p', { class: 'sr-sub' }, 'No answers saved.')),
      q ? h('section', { class: 'sr-card sr-qtext' },
        h('p', { class: 'sr-label' }, 'One to teach from'),
        paras(q.text), dataBlock(q),
        h('p', null, 'Answer: ', h('strong', null, rich(SR.show(q)))),
        q.fmt === 'explain' ? h('p', null, h('span', { class: 'sr-label' }, 'Model answer '), rich(q.model)) : null,
        h('p', { class: 'sr-label' }, 'The plan'), h('p', { class: 'sr-plan' }, rich(q.plan)),
        workingBlock(q), trickBlock(L.tid)) : null,
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-sub' }, 'When you have taught it, unlock with your code or on the dashboard. He then gets the worked example line by line, a fresh one to try, and this kind keeps coming back in later lessons until he gets it right, on time and certain, on three different days.'),
        h('div', { class: 'sr-row' }, pin, h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: clear }, 'Taught. Unlock')),
        h('div', { class: 'sr-row' }, h('button', { class: 'sr-btn', type: 'button', onclick: check }, 'Check again'),
          h('button', { class: 'sr-btn', type: 'button', onclick: home }, 'Home')),
        msg)), 'Locked');
  }

  /* ---------- weak areas: kinds he was locked on, brought back until he passes them with ease ---------- */
  function weakIds() { return Object.keys(S.game.weak || {}).filter(function (id) { return byId(id); }); }
  function weakNote(tid, res) {
    var w = S.game.weak && S.game.weak[tid];
    if (!w) return null;
    var easy = res.correct && !res.hinted && res.inTime && res.conf === 3;
    if (easy) {
      var k = dayKey();
      if (w.days.indexOf(k) < 0) w.days.push(k);
      if (w.days.length >= 3) {
        delete S.game.weak[tid];
        S.game.weakDone = (S.game.weakDone || []).concat([{ tid: tid, title: w.title, at: Date.now() }]).slice(-40);
        S.game.weakCleared = Math.max(S.game.weakCleared || 0, S.game.weakDone.length - 1) + 1;
        return 'cleared';
      }
      return 'day';
    }
    if (!res.correct) { w.days = []; return 'reset'; }
    return null;
  }

  /* ---------- home ---------- */
  function weekStrip() {
    var hist = (S.stats && S.stats.history) || [], days = hist.slice(-7), goal = S.settings.daily_goal || 20;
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
    var hist = (S.stats && S.stats.history) || [], goal = S.settings.daily_goal || 20, W = 300, H = 90, pad = 6;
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

  /* ---------- sheets: more detail opens out of whatever he tapped ---------- */
  var sheetOpen = null;
  function closeSheet() {
    var sh = sheetOpen; if (!sh) return;
    sheetOpen = null;
    var r = sh.from;
    var a = sh.el.animate([{ clipPath: 'circle(150% at ' + r.x + 'px ' + r.y + 'px)', opacity: 1 }, { clipPath: 'circle(0px at ' + r.x + 'px ' + r.y + 'px)', opacity: .4 }],
      { duration: fx() ? SR.fx.d(420) : 0, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' });
    a.onfinish = function () { if (sh.el.parentNode) sh.el.parentNode.removeChild(sh.el); };
    document.body.classList.remove('sr-sheeted');
  }
  function sheet(from, kicker, title, body) {
    if (sheetOpen) closeSheet();
    var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    var at = { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    var inner = h('div', { class: 'sr-sheet-in' },
      h('div', { class: 'sr-sheet-head' }, h('p', { class: 'sr-kicker' }, kicker), h('button', { class: 'sr-link sr-x', type: 'button', onclick: closeSheet }, 'Close')),
      h('h2', { class: 'sr-type' }, title), body);
    var el = h('div', { class: 'sr-sheet sr-app', role: 'dialog', 'aria-label': title }, inner);
    el.addEventListener('click', function (e) { if (e.target === el) closeSheet(); });
    document.body.appendChild(el);
    document.body.classList.add('sr-sheeted');
    sheetOpen = { el: el, from: at };
    if (fx()) {
      el.animate([{ clipPath: 'circle(0px at ' + at.x + 'px ' + at.y + 'px)' }, { clipPath: 'circle(150% at ' + at.x + 'px ' + at.y + 'px)' }],
        { duration: SR.fx.d(640), easing: 'cubic-bezier(.2,.8,.2,1)' });
      SR.fx.enter(inner, at.x, at.y);
    }
    Array.prototype.forEach.call(el.querySelectorAll('.sr-type'), function (x) { typeOut(x); });
    runCountsIn(el);
    return el;
  }
  function fx() { return !!(SR.fx && !SR.fx.calm); }
  function rope(el, opts) { if (SR.fx) SR.fx.rope(el, opts); return el; }

  /* ---------- the solar system: one planet for each group of questions, one moon for each kind ---------- */
  var PLANETS = {
    Ratio: { name: 'Mercury', R: 44, r: 3.2 },
    Algebra: { name: 'Venus', R: 70, r: 5 },
    Measures: { name: 'Mars', R: 97, r: 4.4 },
    Number: { name: 'Jupiter', R: 130, r: 10.5 },
    Fractions: { name: 'Saturn', R: 163, r: 8, ring: true },
    Geometry: { name: 'Uranus', R: 191, r: 6.2, tilt: true },
    Statistics: { name: 'Neptune', R: 216, r: 6 }
  };
  function groupInfo() {
    var fam = {}, out = {}, weak = S.game.weak || {};
    S.templates.forEach(function (t) { var ty = SR.familyType[t.id]; if (ty) (fam[ty] = fam[ty] || []).push(t); });
    SR.types.forEach(function (ty) {
      var g = out[ty.group] = out[ty.group] || { group: ty.group, types: [], sum: 0, n: 0, weak: 0 };
      var ts = fam[ty.id] || [], seen = 0, sum = 0, isWeak = ts.some(function (t) { return weak[t.id]; }), mast = 0;
      ts.forEach(function (t) { var st = S.mastery[t.id]; if (st && st.att > 0) { seen++; sum += SR.score(st); } if (SR.isMastered(st)) mast++; });
      var score = seen ? Math.round(sum / ts.length) : 0;
      g.types.push({ ty: ty, score: score, seen: seen, total: ts.length, weak: isWeak, mastered: mast });
      g.sum += score; g.n++; if (isWeak) g.weak++;
    });
    Object.keys(out).forEach(function (k) { out[k].score = out[k].n ? Math.round(out[k].sum / out[k].n) : 0; });
    return out;
  }
  function solar(onPick) {
    var info = groupInfo(), V = 460, c = V / 2, NS = 'http://www.w3.org/2000/svg';
    var box = svg('svg', { viewBox: '0 0 ' + V + ' ' + V, class: 'sr-solar', role: 'img', 'aria-label': 'Solar system. Each planet is a group of questions. Each moon is one kind of question.' });
    box.appendChild(svg('circle', { cx: c, cy: c, r: 15, class: 'sun' }));
    box.appendChild(svg('circle', { cx: c, cy: c, r: 4, class: 'sun-core' }));
    var bodies = [], seed = (cfg.user || 1) * 977;
    Object.keys(PLANETS).forEach(function (gname, idx) {
      var P = PLANETS[gname], g = info[gname]; if (!g) return;
      box.appendChild(svg('circle', { cx: c, cy: c, r: P.R, class: 'orbit' }));
      var grp = svg('g', { class: 'planet' + (g.weak ? ' weak' : ''), tabindex: '0', role: 'button', 'aria-label': P.name + ': ' + gname });
      grp.appendChild(svg('circle', { r: 24, class: 'hit' }));
      grp.appendChild(svg('circle', { r: P.r, class: 'body' }));
      if (P.ring) grp.appendChild(svg('ellipse', { rx: P.r * 2, ry: P.r * 0.55, class: 'ring', transform: 'rotate(-18)' }));
      if (P.tilt) grp.appendChild(svg('line', { x1: 0, y1: -P.r - 3, x2: 0, y2: P.r + 3, class: 'axis', transform: 'rotate(82)' }));
      var mr = P.r + 7, moons = [];
      g.types.forEach(function (t, k) {
        var m = svg('circle', { r: 1.7, class: 'moon' + (t.weak ? ' weak' : (t.score >= 75 ? ' ready' : (t.seen ? ' seen' : ''))) });
        grp.appendChild(m); moons.push({ el: m, a: k / g.types.length * Math.PI * 2 });
      });
      var a0 = ((seed * (idx + 3)) % 628) / 100;
      box.appendChild(grp);
      bodies.push({ g: grp, R: P.R, a: a0, w: 0.9 / Math.pow(P.R / 44, 1.5), moons: moons, mr: mr, mw: 2.4 / Math.sqrt(g.types.length) });
      function pick(e) { if (e) e.stopPropagation(); onPick(gname, P, g, grp); }
      grp.addEventListener('click', pick);
      grp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    function place(t) {
      bodies.forEach(function (b) {
        var a = b.a + t * b.w * 0.00005 / (SR.fx ? SR.fx.speed : 1);
        b.g.setAttribute('transform', 'translate(' + (c + Math.cos(a) * b.R).toFixed(2) + ' ' + (c + Math.sin(a) * b.R).toFixed(2) + ')');
        b.moons.forEach(function (m) {
          var ma = m.a + t * b.mw * 0.00025 / (SR.fx ? SR.fx.speed : 1);
          m.el.setAttribute('cx', (Math.cos(ma) * b.mr).toFixed(2)); m.el.setAttribute('cy', (Math.sin(ma) * b.mr * 0.9).toFixed(2));
        });
      });
    }
    place(0);
    if (fx()) {
      var last = 0, t0 = performance.now();
      (function loop(now) {
        if (!box.isConnected && now - t0 > 2000) return;
        requestAnimationFrame(loop);
        if (now - last < 40) return;
        last = now; place(now - t0);
      })(t0);
    }
    void NS;
    return box;
  }
  function groupSheet(gname, P, g, from) {
    var weak = S.game.weak || {};
    var rows = g.types.slice().sort(function (a, b) { return a.score - b.score; }).map(function (t) {
      return h('div', { class: 'sr-trow g' + (t.weak ? ' weak' : '') },
        h('span', { class: 'sr-tname' }, t.ty.name, t.weak ? h('em', null, 'Weak area') : null),
        h('span', { class: 'sr-tscore' }, t.seen ? t.score + '%' : '–'),
        meter(t.score / 100, 'thin'));
    });
    void weak;
    sheet(from, P.name + ' · ' + g.types.length + ' moon' + (g.types.length === 1 ? '' : 's'), gname + '.',
      h('div', null,
        h('div', { class: 'sr-today' }, h('span', { class: 'sr-huge sr-count', 'data-to': g.score, 'data-from': 0 }, String(g.score)), h('span', { class: 'sr-of' }, '% ready')),
        h('p', { class: 'sr-sub' }, 'Each moon is one kind of question from the papers. A white moon is ready, a red one is a weak area, an outline has not been proved yet.'),
        rows));
  }

  /* ---------- the money: a ticker floating in space ---------- */
  function ticker() {
    var m = S.money;
    if (!S.settings.money_on || !m) return null;
    var owed = Math.max(0, m.earned - m.paid), prev = recall('money');
    remember('money', owed);
    var whole = h('span', { class: 'sr-tk-main' }, '£' + (owed / 100).toFixed(2)), tail = h('span', { class: 'sr-tk-tail' }, '000');
    var hist = (S.stats.history || []).slice(-14), per = m.per || 1, acc = 0;
    var pts = hist.map(function (d) { acc += Math.min(d.ok * per, m.cap || 1e9); return acc; });
    var W = 120, Hh = 30, mx = Math.max(1, acc), spark = svg('svg', { viewBox: '0 0 ' + W + ' ' + Hh, class: 'sr-spark', 'aria-hidden': 'true' });
    if (pts.length > 1) spark.appendChild(svg('polyline', { points: pts.map(function (v, i) { return (i / (pts.length - 1) * W).toFixed(1) + ',' + (Hh - 2 - v / mx * (Hh - 4)).toFixed(1); }).join(' ') }));
    var el = h('button', { class: 'sr-ticker sr-float', type: 'button', 'aria-label': 'Saved up ' + pence(owed) + '. Tap for details.' },
      h('span', { class: 'sr-tk-label' }, 'Pocket money', h('i', null, m.today ? '▲ +' + m.today + 'p today' : '● today 0p')),
      h('span', { class: 'sr-tk-num' }, whole, tail), spark);
    /* the extra decimals drift: the value is still the pennies above */
    if (fx()) {
      var t = setInterval(function () { if (!el.isConnected) return clearInterval(t); tail.textContent = String(Math.floor(Math.random() * 1000)).padStart(3, '0'); }, 140);
    }
    if (prev !== null && prev !== owed && fx()) {
      var t0 = null; (function step(now) { if (t0 === null) t0 = now; var k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3); whole.textContent = '£' + ((prev + (owed - prev) * e) / 100).toFixed(2); if (k < 1) requestAnimationFrame(step); })(performance.now());
    }
    el.addEventListener('click', function () {
      sheet(el, 'Pocket money', pence(owed) + ' saved up.', h('div', null,
        h('div', { class: 'sr-ledger' },
          h('div', null, h('small', null, 'Earned'), h('b', null, pence(m.earned))),
          h('div', null, h('small', null, 'Paid out'), h('b', null, pence(m.paid))),
          h('div', null, h('small', null, 'To come'), h('b', { class: 'red' }, pence(owed)))),
        h('p', null, m.per + 'p for each clean right answer' + (m.cap ? ', up to ' + m.cap + 'p a day.' : '.') + (m.bonus ? ' ' + m.bonus + 'p each time you go up a level.' : '')),
        m.cap ? h('div', null, h('p', { class: 'sr-label' }, 'Today'), meter(m.today / m.cap), h('p', { class: 'sr-sub' }, m.today + 'p of ' + m.cap + 'p')) : null,
        h('p', { class: 'sr-sub' }, 'The extra digits after the pennies drift like a stock price. The pennies are what counts.')));
    });
    return rope(el);
  }

  /* ---------- the space fact being revealed ---------- */
  function factCanvas(big) { return h('canvas', { width: big ? 480 : 240, height: big ? 640 : 320, class: 'sr-fact' + (big ? ' big' : '') }); }
  function factSheet(from) {
    var g = S.game, f = SR.game.current(g), cv = factCanvas(true), got = g.facts || [];
    var gal = h('div', { class: 'sr-gallery' }, got.map(function (id) {
      var ff = SR.game.byId(id); if (!ff) return null;
      var c = factCanvas(false), b = h('button', { class: 'sr-thumb', type: 'button', 'aria-label': ff.big }, c);
      SR.game.draw(c, ff, SR.game.PER);
      b.addEventListener('click', function () { sheet(b, 'Collected', ff.big, h('div', { class: 'sr-plate' }, (function () { var cc = factCanvas(true); SR.game.draw(cc, ff, SR.game.PER, 0, SR.fx ? SR.fx.speed * 0.3 : 1); return cc; })())); });
      return b;
    }));
    sheet(from, 'Space fact ' + ((g.img || 0) + 1), Math.round((g.n || 0) / SR.game.PER * 100) + '% revealed.', h('div', null,
      h('div', { class: 'sr-plate' }, cv),
      h('p', { class: 'sr-sub' }, (g.n || 0) + ' of ' + SR.game.PER + ' right answers. Every right answer reveals a few more pixels. A finished fact goes into your collection.'),
      got.length ? h('p', { class: 'sr-label' }, 'Collected · ' + got.length) : null, gal));
    var lastN = recall('factN'), lastImg = recall('factImg');
    SR.game.draw(cv, f, g.n || 0, lastImg === g.img && lastN !== null ? lastN : 0, SR.fx ? SR.fx.speed : 1);
    remember('factN', g.n || 0); remember('factImg', g.img || 0);
  }

  /* ---------- home ---------- */
  function tile(label, value, unit, onOpen, cls) {
    var el = h('button', { class: 'sr-tile sr-float ' + (cls || ''), type: 'button' },
      h('span', { class: 'sr-tile-l' }, label), h('span', { class: 'sr-tile-v' }, value, unit ? h('small', null, unit) : null));
    el.addEventListener('click', function () { onOpen(el); });
    return rope(el, { red: (cls || '').indexOf('hot') >= 0 });
  }
  function readiness() {
    var gi = groupInfo(), ks = Object.keys(gi);
    return ks.length ? Math.round(ks.reduce(function (a, k) { return a + gi[k].score; }, 0) / ks.length) : 0;
  }
  /* ---------- graduation missions ---------- */
  function missionEnv(tier) {
    return { h: h, S: S, root: root, tier: tier, mount: mount, rope: rope, calm: calm, save: saveGame, debug: !!cfg.debug, god: !!cfg.god, fastFlight: cfg.fastFlight || 1, fast: !!cfg.fastStory,
      exit: function () { S.settings.grads = S.game.grad; home(); } };
  }
  function pendingMission() {
    if (!SR.mission || S.lock) return 0;
    return SR.mission.pendingTier(S.templates, S.mastery, S.settings, S.game.grad);
  }
  function surprise(tier) {
    if (!SR.mission || mission) return;
    S.game.msnSeen = S.game.msnSeen || {}; S.game.msnSeen[tier] = true; saveGame();
    mission = SR.mission.alert(missionEnv(tier), function () { mission = null; clearInterval(timer); sess = null; qs = null; SR.mission.start(missionEnv(tier)); });
  }
  function maybeSurprise(delay) {
    var t = pendingMission();
    if (t && !(S.game.msnSeen || {})[t]) setTimeout(function () { if (pendingMission() === t && !mission && !root.classList.contains('sr-msn') && (!sess || root.querySelector('.sr-wrap'))) surprise(t); }, delay);
  }
  var mission = null;
  /* his very first visit: a five minute taster mission, then "off to the Academy". Anyone who has already practised skips it quietly. */
  function maybeTaster() {
    if (S.game.intro || !SR.mission || S.lock || cfg.intro === false) return false;
    if (Object.keys(S.mastery || {}).length || (S.stats && S.stats.ok)) { S.game.intro = Date.now(); saveGame(); return false; }
    setTimeout(function () {
      if (mission || sess || S.game.intro) return;
      mission = SR.mission.alert(missionEnv(0), function () { mission = null; clearInterval(timer); sess = null; qs = null; SR.mission.start(missionEnv(0)); });
    }, SR.fx ? SR.fx.d(1600) : 400);
    return true;
  }

  function home() {
    clearInterval(timer); sess = null; qs = null;
    if (!resume) dropSess();
    if (SR.ink) { SR.ink.detach(); SR.ink.closeBook(); }
    if (sheetOpen) closeSheet();
    var g = S.game, lv = SR.levelFor(g.xp), goal = S.settings.daily_goal || 20, okToday = (S.stats && S.stats.ok) || 0, streak = (S.stats && S.stats.streak) || 0;
    var met = okToday >= goal, owed = Object.keys(g.open || {}), pending = S.help.length, weak = weakIds(), tp = SR.tierProgress(S.templates, S.mastery, S.settings);
    if (SR.fx) SR.fx.setLevel(lv.level + 2 * (tp.tier - 1));
    var back = resume && !S.lock && !pending ? resume : null;
    var start = h('button', { class: 'sr-btn sr-primary sr-launch', type: 'button', onclick: function () { if (back) resumeSession(); else startSession(); } },
      h('span', null, S.lock ? 'Practice is locked' : (pending ? 'Go through saved questions' : (back ? 'Carry on your lesson' : (met ? 'Start another lesson' : 'Start today’s lesson')))),
      h('small', null, S.lock ? 'Get a grown-up' : (back ? Math.min(back.ok, back.n) + ' / ' + back.n + ' banked' : okToday + ' / ' + goal)));
    var alert = S.lock ? rope(h('button', { class: 'sr-banner sr-float', type: 'button', onclick: lockScreen }, h('b', null, 'Locked'), ' ' + S.lock.title + '. A grown-up needs to teach it.'), { red: true })
      : (pending ? rope(h('button', { class: 'sr-banner sr-float', type: 'button', onclick: function () { grownUp(false); } }, h('b', null, 'Saved'), ' ' + pending + ' question' + (pending === 1 ? '' : 's') + ' to go through with a grown-up.'), { red: true }) : null);

    var pm = pendingMission();
    var msnBanner = pm ? rope(h('button', { class: 'sr-banner sr-float sr-msnban', type: 'button', onclick: function () { if (S.game.msn && S.game.msn.tier === pm) SR.mission.start(missionEnv(pm)); else surprise(pm); } }, h('b', null, 'Incoming'), ' Mission ' + pm + ': ' + SR.missionData.missions[pm].name + '. ' + (S.game.msn && S.game.msn.tier === pm ? 'Pick up where you left off.' : 'Answer it to open the next tier.')), { red: true }) : null;
    var tiles = h('div', { class: 'sr-tiles' },
      tile('Today', String(okToday), '/ ' + goal, function (el) {
        sheet(el, 'Today', met ? 'Goal met.' : (goal - okToday) + ' to go.', h('div', null,
          h('div', { class: 'sr-today' }, h('span', { class: 'sr-huge sr-count', 'data-to': okToday, 'data-from': 0 }, String(okToday)), h('span', { class: 'sr-of' }, '/ ' + goal + ' right')),
          meter(okToday / goal), streak ? h('p', { class: 'sr-sub' }, streak + ' day' + (streak === 1 ? '' : 's') + ' in a row.') : null,
          weekStrip(), h('p', { class: 'sr-label' }, 'Last 14 days'), dayChart()));
      }),
      tile('To prove', String(owed.length), owed.length === 1 ? 'kind' : 'kinds', function (el) {
        sheet(el, 'To prove', owed.length ? 'Two clean answers each.' : 'Nothing owed.', h('div', null,
          h('p', { class: 'sr-sub' }, 'Any kind you slip on needs two clean right answers: no guess, no hint, no second go. Only a wrong answer starts the count again. These come up first.'),
          owed.map(function (id) { var o = g.open[id]; return h('div', { class: 'sr-owe' }, h('span', null, o.title || id), h('span', { class: 'sr-pips' }, [0, 1].map(function (k) { return h('i', { class: k < (o.clean || 0) ? 'on' : '' }); }))); })));
      }, owed.length ? 'hot' : ''),
      tile('Weak areas', String(weak.length), '', function (el) {
        var done = (g.weakDone || []).slice(-6).reverse();
        sheet(el, 'Weak areas', weak.length ? 'Coming back until they are easy.' : 'None right now.', h('div', null,
          h('p', { class: 'sr-sub' }, 'A kind becomes a weak area after a lock. It comes back in every lesson until you get it right, on time and certain, on three different days.'),
          weak.map(function (id) { var w = g.weak[id]; return h('div', { class: 'sr-owe' }, h('span', null, w.title || id), h('span', { class: 'sr-pips' }, [0, 1, 2].map(function (k) { return h('i', { class: k < w.days.length ? 'on' : '' }); }))); }),
          done.length ? h('p', { class: 'sr-label' }, 'Cleared') : null,
          done.map(function (d) { return h('p', { class: 'sr-sub' }, '✓ ' + d.title); })));
      }, weak.length ? 'hot' : ''),
      SR.hangar ? hangarTile() : null,
      tile('Space fact', String(Math.round((g.n || 0) / SR.game.PER * 100)), '%', factSheet),
      tile('Difficulty', 'Tier ' + tp.tier, '', function (el) {
        var tiers = [1, 2, 3, 4, 5].map(function (t) {
          var at = S.templates.filter(function (x) { return x.paper !== 'arith' && x.paper !== 'spot' && x.tier === t; });
          if (!at.length) return null;
          var m = at.filter(function (x) { return SR.isMastered(S.mastery[x.id]); }).length, need = Math.ceil(at.length * SR.MASTER_SHARE);
          return h('div', { class: 'sr-trow g sr-tier' + (t === tp.tier ? ' now' : '') + (t > tp.tier ? ' shut' : '') },
            h('span', { class: 'sr-tname' }, 'Tier ' + t + (t > tp.tier ? ' · locked' : (g.grad && g.grad[t] ? ' · mission cleared' : ''))), h('span', { class: 'sr-tscore' }, m + ' / ' + need), meter(m / need, 'thin'));
        });
        sheet(el, 'Difficulty', 'Tier ' + tp.tier + ' of 5.', h('div', null,
          h('p', { class: 'sr-sub' }, 'The next tier opens only when this one is mastered: ' + Math.round(SR.MASTER_SHARE * 100) + '% of its kinds passed unaided, in time, at the “work it out” stage. ' + Math.max(0, tp.need - tp.done) + ' more to go.'),
          tiers));
      }),
      tile('Readiness', String(readiness()), '%', function (el) {
        sheet(el, 'Paper readiness', 'Every kind of question.', h('div', null,
          h('p', { class: 'sr-sub' }, 'Every kind set in the reasoning papers from 2016 to 2019 and 2024 to 2026. The number is how many times it was set. The bar is how sure the app is that you can do it.'),
          typeBoard()));
      }));

    var node = h('div', { class: 'sr-wrap sr-home' },
      h('header', { class: 'sr-top' },
        h('p', { class: 'sr-kicker' }, 'KS2 maths · Reasoning'),
        h('h2', { class: 'sr-type sr-keep' }, 'Hello ' + (cfg.name || '') + '.'),
        h('p', { class: 'sr-sub' }, 'Level ' + lv.level + ' · Tier ' + tp.tier + (streak ? ' · ' + streak + ' day' + (streak === 1 ? '' : 's') + ' running' : ''))),
      h('div', { class: 'sr-orrery sr-float' }, solar(function (gname, P, gi, el) { groupSheet(gname, P, gi, el); }),
        h('p', { class: 'sr-hint-s' }, 'Tap a planet')),
      ticker(),
      msnBanner,
      alert,
      start,
      tiles);
    mount(node);
    if (SR.audio) SR.audio.mood('calm');
    maybeSurprise(SR.fx ? SR.fx.d(1800) : 400);
    if (g.fresh) {
      var fresh = SR.game.byId(g.fresh); delete g.fresh; saveGame();
      if (fresh) setTimeout(function () {
        var cv = factCanvas(true);
        sheet(null, 'Fact collected', fresh.big, h('div', null, h('div', { class: 'sr-plate' }, cv), h('p', { class: 'sr-sub' }, 'Saved in your collection. A new one has started.')));
        SR.game.draw(cv, fresh, SR.game.PER, SR.game.PER - 12, SR.fx ? SR.fx.speed : 1);
      }, SR.fx ? SR.fx.d(900) : 0);
    }
  }

  /* ---------- lesson ---------- */
  /* iPad Safari drops tabs left in the background. The lesson so far is kept on the device after each question,
     so a reload picks it up again (same day, within three hours) instead of starting from nothing. */
  var SKEY = 'sr_sess_' + (cfg.user || 0), resume = null;
  function keepSess() { try { var c = Object.assign({}, sess); delete c.open; c.at = Date.now(); localStorage.setItem(SKEY, JSON.stringify(c)); } catch (e) { /* storage unavailable */ } }
  function dropSess() { try { localStorage.removeItem(SKEY); } catch (e) { /* ignore */ } }
  function findSess() {
    try { var k = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (k && k.at && Date.now() - k.at < 3 * 3600000 && dayKey(k.at) === dayKey()) return k; } catch (e) { /* ignore */ }
    dropSess(); return null;
  }
  function resumeSession() {
    if (S.lock) return lockScreen();
    sess = resume; resume = null; delete sess.at;
    S.game.open = S.game.open || {}; sess.open = S.game.open;
    nextQ();
  }
  function startSession() {
    resume = null; dropSess();
    if (S.lock) return lockScreen();
    if (S.help.length) return grownUp(false);
    var target = S.settings.session_len || 10;
    S.game.open = S.game.open || {};
    sess = { i: 0, ok: 0, wrong: 0, n: target, open: S.game.open, openAt: {}, results: [], used: {}, changes: [], pix: 0,
      lastTid: null, lastTopic: null, parked: {}, helped: 0, dk: 0, force: null, tries: {}, weakQ: [], weakSeen: [], weakNotes: [] };
    /* up to three weak areas come back in every lesson, the ones furthest from cleared first */
    sess.weakQ = weakIds().sort(function (a, b) { return (S.game.weak[a].days.length - S.game.weak[b].days.length) || (S.game.weak[a].since - S.game.weak[b].since); }).slice(0, 3);
    var teach = (S.game.teach || []).filter(function (id) { return byId(id); });
    if (teach.length) return helpLesson(byId(teach[0]));
    var every = Math.max(1, S.settings.spot_every || 1), count = S.game.sessions || 0;
    S.game.sessions = count + 1;
    var warm = S.settings.spot_warmup !== false && count % every === 0 && SR.chooseSpot(S.templates, S.mastery, null, Math.random, Date.now());
    if (warm) spotRound(); else nextQ();
  }
  function newSeed() { return Math.floor(Math.random() * 2147483000) + 1; }
  function stateFor(tpl) { return S.mastery[tpl.id] || SR.newState(tpl, S.mastery, S.templates); }
  function owedIds() { return Object.keys(sess.open || {}).filter(function (id) { return !sess.parked[id]; }); }
  /* each kind he slips on is owed two clean right answers. Eight questions after his target is banked the lesson
     may end anyway: whatever is still owed is saved and comes up first next time, so a bad patch cannot trap him. */
  var OWED = 2, OVERTIME = 8;
  function overtime() {
    if (sess.ok < sess.n) return false;
    if (sess.metAt === undefined) sess.metAt = sess.i;
    return sess.i - sess.metAt >= OVERTIME;
  }
  function canFinish() { return sess.ok >= sess.n && ((!owedIds().length && !sess.weakQ.length) || overtime()); }

  /* A lesson ends only when he has banked enough clean right answers AND every kind of question he slipped on
     has two clean right answers (or he is eight questions past his target, when the rest carries over). Questions he saved for a grown-up are gone through at the end, then owed too. */
  function nextQ() {
    var owed = owedIds();
    if (canFinish()) { sess.carried = owedIds().length; dropSess(); return S.help.length ? grownUp(true) : summary(); }
    keepSess();
    var tpl = null;
    if (sess.force) { tpl = byId(sess.force); sess.force = null; }
    if (!tpl && sess.weakQ.length && sess.i >= 1 && sess.lastTid !== sess.weakQ[0] && (Math.random() < 0.35 || sess.ok >= sess.n - sess.weakQ.length || (sess.ok >= sess.n && !owed.length))) {
      tpl = byId(sess.weakQ.shift());
    }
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
    var wi = sess.weakQ.indexOf(tpl.id); if (wi >= 0) sess.weakQ.splice(wi, 1);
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
    var row = h('div', { class: 'sr-ans' }, item.prefix ? h('span', { class: 'sr-aff' }, item.prefix) : null, input, input._minus || null, item.suffix ? h('span', { class: 'sr-aff' }, item.suffix) : null);
    return input._pad ? h('div', { class: 'sr-ansbox' }, row, input._pad) : row;
  }
  /* the phone number pad has no minus key, so families that can have a negative answer get a button for it */
  var negMemo = {};
  function negOK(tpl) {
    if (!tpl) return false;
    if (negMemo[tpl.id] === undefined) {
      var yes = false, s0;
      for (s0 = 1; s0 <= 40 && !yes; s0++) {
        try { var q = SR.makeQuestion(tpl, s0 * 7919); yes = (typeof q.answer === 'number' && q.answer < 0) || (q.wrong || []).some(function (w) { return typeof w === 'number' && w < 0; }) || (q.steps || []).some(function (st) { return st.a < 0; }); } catch (e) { /* skip */ }
      }
      negMemo[tpl.id] = yes;
    }
    return negMemo[tpl.id];
  }
  function mkInput(item, ph, neg) {
    var mode = item.type === 'time' || item.type === 'frac' ? 'text' : 'decimal';
    var inp = h('input', { type: 'text', inputmode: mode, class: 'sr-input', autocomplete: 'off', autocapitalize: 'none', placeholder: ph || '' });
    /* fractions (3/8) and times (14:35) need keys the phone number pad does not have, so they get their own */
    if (item.type === 'frac' || item.type === 'time') {
      var pad = h('div', { class: 'sr-fpad' }), ks = ['1', '2', '3', '4', '5', '6', '7', '8', '9', item.type === 'frac' ? '/' : ':', '0', '⌫'];
      inp.setAttribute('inputmode', 'none');
      ks.forEach(function (k) {
        var b = h('button', { class: 'sr-pk', type: 'button', 'aria-label': k === '⌫' ? 'Delete' : (k === '/' ? 'Fraction line' : (k === ':' ? 'Colon' : k)) }, k);
        b.addEventListener('click', function () { inp.value = k === '⌫' ? inp.value.slice(0, -1) : inp.value + k; inp.dispatchEvent(new Event('input')); });
        pad.appendChild(b);
      });
      inp._pad = pad;
    }
    if (neg && mode === 'decimal') {
      var m = h('button', { class: 'sr-btn sr-minus', type: 'button', 'aria-label': 'Minus sign: below zero' }, '−');
      m.addEventListener('click', function () { var v = inp.value.replace(/^[−-]/, ''), had = v !== inp.value; inp.value = had ? v : '−' + v; inp.focus(); inp.dispatchEvent(new Event('input')); });
      inp._minus = m;
    }
    return inp;
  }

  var PLAN_HELP = {
    1: 'Build the calculation that answers the question. You do not need to work it out.',
    2: 'Build the calculation first, then work out the answer.'
  };
  var STAGE_HELP = {
    1: 'Work it out and give the answer. Hint is there if you are stuck, but it counts for less.',
    2: 'Work it out and give the answer. Hint is there if you are stuck, but it counts for less.',
    3: 'Work it out and give the answer.',
    4: 'Fill in each step, then the final answer.',
    5: 'Give the answer and show your working.'
  };
  var FMT_HELP = {
    1: 'Answer it as you would on the paper.', 2: 'Answer it as you would on the paper.', 3: 'Answer it as you would on the paper.',
    4: 'Answer it, and jot your working if it helps.', 5: 'Answer it and show your working.'
  };

  function renderQ() {
    qs.planning = !qs.q.fmt && qs.stage <= 2 && !!SR.plan && SR.plan.planable(qs.q, qs.tpl.id);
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
      h('div', { class: 'sr-chips' }, h('span', { class: 'sr-chip' }, qs.tpl.topic), h('span', { class: 'sr-chip alt' }, sess.open[qs.tpl.id] ? 'To prove' : SR.STAGES[stage]), S.game.weak && S.game.weak[qs.tpl.id] ? h('span', { class: 'sr-chip weak' }, 'Weak area') : null),
      h('section', { class: 'sr-card sr-qtext' + (qs.planning ? ' planning' : '') }, qs.planning ? SR.plan.questionText(q, h, rich, function (n, btn) {
        if (qs.done || !qs.builder || qs.builder.el.classList.contains('locked')) return;
        qs.builder.addNum(n); btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
      }) : paras(q.text), dataBlock(q)),
      SR.ink ? h('div', { class: 'sr-qtools' }, h('span', { class: 'sr-sub' }, 'Pencil writes anywhere on the page.'), SR.ink.notebookButton()) : null,
      h('p', { class: 'sr-sub' }, q.estimate ? 'This is an estimate. Round the numbers as the question says, then calculate with the rounded numbers.' : (q.fmt ? FMT_HELP : (qs.planning ? PLAN_HELP : STAGE_HELP))[stage]),
      confRow(), act, fb, dkRow());
    var mine = qs;
    if (SR.ink) { SR.ink.closeBook(); SR.ink.attach(node); }
    buildAct();
    /* the clock starts when the question is on screen, not during the transition */
    mount(node, 'Q' + (sess.i + 1) + ' · ' + qs.tpl.topic).then(function () {
      if (qs !== mine || qs.done) return;
      qs.t0 = performance.now();
      clearInterval(timer); timer = setInterval(tick, 250); tick();
      if (qs.ui && qs.ui.focus) qs.ui.focus();
    });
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
      btns.appendChild(rope(b));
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

  /* Stages 1 and 2: he builds the calculation with the toolkit. No choices to pick from. */
  function planStage() {
    var q = qs.q, act = qs.act, stage = qs.stage, P = SR.plan;
    var b = P.ui(q, h, rich, function () { if (qs.fb.firstChild && qs.fb.firstChild.className === 'sr-hint') qs.fb.innerHTML = ''; });
    qs.builder = b;
    act.appendChild(h('p', { class: 'sr-label' }, stage === 1 ? 'Set up the calculation' : 'Step 1 · Plan the calculation'));
    act.appendChild(b.el);
    var go = rope(h('button', { class: 'sr-btn sr-primary', type: 'button' }, stage === 1 ? 'Check my calculation' : 'Check my plan'), { red: true });
    var row = h('div', { class: 'sr-row' }, go);
    act.appendChild(row);
    function hint(t) { qs.fb.innerHTML = ''; qs.fb.appendChild(h('p', { class: 'sr-hint' }, t)); }
    function thenAnswer(msg) {
      b.lock(); row.parentNode.removeChild(row);
      act.appendChild(h('p', { class: qs.planMiss ? 'sr-hint' : 'sr-planok' }, msg));
      act.appendChild(h('p', { class: 'sr-label' }, 'Step 2 · Work it out'));
      qs.fb.innerHTML = '';
      typedAnswer();
    }
    qs.submit = function (forced) {
      if (qs.done) return;
      var lines = b.lines(), j = P.judge(q, lines);
      qs.planText = P.text(lines);
      if (forced) { b.lock(); return finish({ correct: false, given: qs.planText || '(no plan)' }); }
      if (!needConf()) return;
      if (j.problem) { b.flash(P.say[j.problem]); return; }
      if (j.ok) {
        if (qs.planTries) qs.planMiss = true;
        if (stage === 1) { b.lock(); return finish({ correct: true, given: qs.planText, secondTry: !!qs.planTries }); }
        return thenAnswer('That plan works. Now do the calculating.');
      }
      if (!qs.planTries) { qs.planTries = 1; qs.firstGiven = qs.planText; hint('That calculation does not get to what the question asks for. Read the question again: what are you finding, and what do you need first?'); return; }
      if (stage === 1) { b.lock(); return finish({ correct: false, given: qs.planText }); }
      qs.planMiss = true;
      thenAnswer('Here is a plan that works: ' + q.plan + '. Use it to work out the answer.');
    };
    go.addEventListener('click', function () { qs.submit(false); });
  }

  function buildAct() {
    var q = qs.q, stage = qs.stage;
    if (q.fmt) return fmtAnswer();
    if (qs.planning) return planStage();
    typedAnswer();
  }

  function inked() { return !!(SR.ink && SR.ink.used()); }
  function hintButton() {
    var q = qs.q, hint = rope(h('button', { class: 'sr-btn', type: 'button' }, 'Hint'));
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
      if (q.fmt === 'explain') return r.text;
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
    var go = rope(h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check'), { red: true });
    act.appendChild(h('div', { class: 'sr-row' }, go, stage === 1 || stage === 3 ? hintButton() : null));
    qs.submit = function (forced) {
      if (qs.done) return;
      if (!forced && ui.empty()) { qs.fb.textContent = q.fmt === 'explain' ? 'Write your explanation first. Use the numbers.' : 'Finish your answer first.'; return; }
      if (!forced && stage === 5 && work && !work.value.trim() && !inked()) { qs.fb.textContent = 'Show some working first, typed or in the notebook.'; return; }
      if (!forced && !needConf()) return;
      var resp = ui.get(), correct = !qs.timedOut && SR.checkFmt(q, resp), partial = false;
      qs.workText = (q.fmt === 'explain' ? resp.text : '') + (work ? work.value.trim() : '') + (inked() ? ' [handwritten working]' : '');
      if (!correct && !forced && !qs.timedOut && !qs.tries) {
        qs.tries = 1; qs.firstGiven = describe(q, resp);
        qs.fb.innerHTML = '';
        qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Not quite. Have one more go. ' + (q.fmt === 'explain' ? 'A full-mark explanation uses the numbers to prove it. Which numbers show it?' : 'Check every part against the question.')));
        return;
      }
      if (ui.lock) ui.lock();
      if (ui.reveal) ui.reveal();
      finish({ correct: correct, given: describe(q, resp), partial: partial, secondTry: !!qs.tries && correct, needsRating: (stage === 5 && !!work && correct) || (q.fmt === 'explain' && correct) });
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
        var inp = mkInput(s, '?', negOK(qs.tpl)); stepInputs.push(inp);
        act.appendChild(h('div', { class: 'sr-step' }, h('label', null, (i + 1) + '. ' + s.q), affix(s, inp)));
      });
    }
    if (stage === 5 || (stage === 4 && !useSteps)) {
      work = h('textarea', { class: 'sr-work', rows: 4, placeholder: 'Your working, line by line' });
      act.appendChild(h('label', { class: 'sr-label' }, 'Your working'));
      act.appendChild(work);
    }
    var fin = mkInput(q, 'Answer', negOK(qs.tpl));
    act.appendChild(h('label', { class: 'sr-label' }, useSteps ? 'Final answer' : 'Your answer'));
    act.appendChild(affix(q, fin));
    var go = rope(h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check'), { red: true });
    act.appendChild(h('div', { class: 'sr-row' }, go, stage <= 3 && !qs.builder ? hintButton() : null));
    qs.submit = function (forced) {
      if (qs.done) return;
      var val = fin.value.trim();
      if (!val && !forced) { qs.fb.textContent = 'Type an answer first.'; return; }
      if (work && !work.value.trim() && !forced && !inked()) { qs.fb.textContent = 'Show some working first, typed or in the notebook.'; return; }
      if (!forced && !needConf()) return;
      var stepsOK = true;
      qs.stepBad = [];
      stepInputs.forEach(function (inp, i) { if (!SR.check(inp.value, { answer: qs.steps[i].a, type: qs.steps[i].type })) { stepsOK = false; qs.stepBad.push(i); } });
      var correct = !qs.timedOut && SR.check(val, q);
      qs.workText = (work ? work.value.trim() : '') + (inked() ? ' [handwritten working]' : '');
      if (!correct && !forced && !qs.timedOut && !qs.tries) {
        qs.tries = 1; qs.firstGiven = val;
        var start = qs.steps.length ? 'Start with this: ' + qs.steps[0].q : 'A good first move: ' + q.plan + '.';
        qs.fb.innerHTML = '';
        qs.fb.appendChild(h('p', { class: 'sr-hint' }, 'Not quite. Have one more go. ' + start));
        fin.select(); fin.focus();
        return;
      }
      finish({ correct: correct, given: (qs.planText ? '[plan: ' + qs.planText + '] ' : '') + (val || '(no answer)'), stepsOK: stepsOK, secondTry: !!qs.tries && correct, needsRating: !!work && correct });
    };
    go.addEventListener('click', function () { qs.submit(false); });
    [fin].concat(stepInputs).forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); qs.submit(false); } }); });
    (stepInputs[0] || fin).focus({ preventScroll: !!qs.builder });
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
    res.hinted = !!(qs.hinted || qs.planMiss);
    if (qs.stage === 4 && res.stepsOK === false && res.correct) res.hinted = true;
    if (qs.stage === 1 && qs.rushed) res.hinted = true;
    if (res.secondTry || res.partial) res.hinted = true;
    res.conf = qs.conf || 0;
    if (SR.audio) SR.audio.sfx(res.dk ? 'tap' : (res.correct ? 'good' : 'bad'));
    var fb = qs.fb; fb.innerHTML = '';
    qs.act.querySelectorAll('input,textarea,button').forEach(function (e) { e.disabled = true; });
    if (qs.dkBtn && qs.dkBtn.parentNode) qs.dkBtn.parentNode.removeChild(qs.dkBtn);

    if (res.dk) {
      fb.appendChild(h('h3', { class: 'sr-type sr-badt' }, 'Saved for a grown-up'));
      fb.appendChild(h('p', null, 'Good call. At the end of the lesson a grown-up goes through it with you. Questions like this one are off for the rest of today’s lesson.'));
    } else {
      fb.appendChild(h('h3', { class: 'sr-type ' + (res.correct ? 'sr-good' : 'sr-badt') }, res.correct ? 'Correct' : (qs.timedOut ? 'Time is up' : 'Not quite')));
      if (!res.correct || qs.stage === 1) fb.appendChild(h('p', null, (res.correct ? 'It works out at ' : 'The answer is '), h('strong', null, rich(SR.show(q))), '.'));
      if (qs.planText) fb.appendChild(h('p', { class: 'sr-sub' }, 'Your plan: ' + qs.planText));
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
      var rewarded = false, clean = res.correct && !res.hinted && res.conf !== 1, tid = tpl.id, o = sess.open[tid], needLock = false;
      if (!res.dk) { var wn = weakNote(tid, res); if (wn) sess.weakNotes.push({ title: tpl.title, note: wn }); }
      if (res.correct && !(qs.stage === 1 && qs.rushed)) { rewarded = true; SR.game.reward(S.game); sess.pix++; S.stats.ok = (S.stats.ok || 0) + 1; S.game.okTotal = (S.game.okTotal || 0) + 1; }
      if (res.dk) {
        sess.dk++; sess.parked[tid] = 1; delete sess.open[tid];
        var item = { id: tid + '-' + Date.now(), tid: tid, title: tpl.title, seed: q.seed, text: String(q.text).slice(0, 1500), show: SR.show(q), working: q.working.slice(0, 12), at: Date.now() };
        S.help.push(item); sendHelp(item);
      } else if (clean) {
        sess.ok++;
        if (o) { o.clean++; if (o.clean >= OWED) delete sess.open[tid]; }
      } else {
        /* wrong, helped, guessed or rushed: this kind of question is now owed two clean answers.
           Only a wrong answer wipes the count; a hint or a guess just does not add to it. */
        if (!res.correct) sess.wrong++;
        o = sess.open[tid] = o || { clean: 0, wrong: 0, title: tpl.title };
        if (!res.correct) o.clean = 0;
        if (!res.correct) {
          o.wrong++;
          (sess.tries[tid] = sess.tries[tid] || []).push({ seed: q.seed, text: String(q.text).slice(0, 1200), given: String(res.given).slice(0, 300), show: SR.show(q), work: (qs.workText || '').slice(0, 800) });
          if (o.wrong >= helpAfter()) needLock = true;
        }
      }
      if (change) sess.changes.push({ title: tpl.title, change: change, stage: st.stage });
      S.stats.today = (S.stats.today || 0) + 1;
      var hs = S.stats.history, t = hs && hs[hs.length - 1];
      if (t) { t.n++; if (rewarded) t.ok++; t.met = t.ok >= (S.settings.daily_goal || 20); }
      sess.results.push({ title: tpl.title, correct: res.correct, dk: !!res.dk, inTime: res.inTime, secs: secs, hinted: !!res.hinted, conf: res.conf || 0 });
      saveAttempt({
        tid: tid, mastery: st, game: S.game, level: SR.levelFor(S.game.xp).level,
        attempt: { tid: tid, topic: tpl.topic, stage: qs.stage, seed: q.seed, correct: res.correct ? 1 : 0, in_time: res.inTime ? 1 : 0,
          hinted: res.hinted ? 1 : 0, secs: secs, limit_secs: qs.limit, given: String(res.given).slice(0, 200), expected: SR.show(q), conf: res.conf || 0,
          working: ((qs.firstGiven ? '[first try: ' + qs.firstGiven + '] ' : '') + (qs.workText || '')).slice(0, 1500) }
      });
      var label = needLock ? 'Next' : (sess.ok >= sess.n && (!owedIds().length || sess.i + 1 - (sess.metAt === undefined ? sess.i : sess.metAt) >= OVERTIME) ? (S.help.length ? 'Finish with a grown-up' : 'Finish the lesson') : 'Next question');
      var next = rope(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { sess.i++; if (needLock) lockNow(tpl); else nextQ(); } }, label), { red: true });
      fb.appendChild(next); next.focus({ preventScroll: true });
    }
    if (res.needsRating) {
      var ex = q.fmt === 'explain';
      fb.appendChild(h('p', { class: 'sr-label' }, ex ? 'Read the model answer. Be honest: does yours prove it as clearly?' : 'Compare your working with the working above.'));
      var row = h('div', { class: 'sr-row' },
        h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { row.parentNode.removeChild(row); commit({ working: true }); } }, ex ? 'Mine says the same' : 'Mine showed these steps'),
        h('button', { class: 'sr-btn', type: 'button', onclick: function () { row.parentNode.removeChild(row); commit({ working: false }); } }, ex ? 'Mine missed something' : 'Mine missed some'));
      fb.appendChild(row);
    } else { commit(); }
  }

  /* ---------- after a grown-up unlocks: the worked example line by line, then he tries a fresh one ---------- */
  function helpLesson(tpl) {
    clearInterval(timer);
    S.game.teach = (S.game.teach || []).filter(function (id) { return id !== tpl.id; });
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
        tail.appendChild(h('p', { class: 'sr-sub' }, 'Now a fresh one on your own, then two clean right answers. This is now a weak area, so it will keep coming back in later lessons until you get it right, on time and certain, on three different days.'));
        tail.appendChild(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { sess.force = tpl.id; nextQ(); } }, 'Now you try one'));
      }
    }
    more.addEventListener('click', step);
    mount(h('div', { class: 'sr-wrap sr-q' },
      header('Worked example'),
      h('h2', { class: 'sr-type sr-keep' }, 'Let’s go through one together.'),
      h('p', { class: 'sr-sub' }, typeName(tpl) + '. You have been through it with a grown-up. Here it is again, one line at a time. Read each step before you tap on.'),
      h('section', { class: 'sr-card sr-qtext' }, paras(q.text), dataBlock(q)),
      h('p', { class: 'sr-label' }, 'The plan'), h('p', { class: 'sr-plan' }, rich(q.plan)),
      list, more, tail), 'Worked example');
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
      h('p', { class: 'sr-sub' }, 'He tapped “I don’t know how to do this” on ' + (items.length === 1 ? 'this question' : 'these questions') + '. Work through each one with him using the working below. When you have, enter your code. Each kind then needs two clean right answers from him before the lesson ends.'),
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
    var q = SR.makeQuestion(tpl, newSeed()); if (cfg.debug) window.SR_SPOT = q;
    var need = q.pieces.filter(function (p) { return p.rel; }).length, got = 0, over = false, t0 = performance.now();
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
          var left = need - got;
          fb.appendChild(h('p', null, 'That one is true, but it does not help answer the question. ' + (got
            ? (got === 1 ? 'The one in white was right' : 'The ones in white were right') + ', and ' + (left === 1 ? 'the outlined one is the fact you still needed.' : 'the outlined ones are the facts you still needed.')
            : (left === 1 ? 'The outlined fact is the one to use.' : 'The outlined facts are the ones to use.'))));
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
          if (typeof q.answer !== 'number' || q.working.length < 2) { fb.appendChild(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: nextQ }, 'Start the questions')); return; }
          /* now use the facts he picked: work out the answer. It is a warm-up, so a slip shows the working and moves on */
          var inp = mkInput({ type: 'num' }, 'Answer'), note = h('p', { class: 'sr-sub' }), done = false;
          var chk = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check');
          function mark() {
            if (done) return;
            if (!String(inp.value).trim()) { note.textContent = 'Type an answer first.'; return; }
            done = true; inp.disabled = true; chk.remove();
            var right = SR.check(inp.value, { answer: q.answer });
            var res = h('div', null, h('h3', { class: right ? 'sr-good' : 'sr-badt' }, right ? 'Spot on' : 'Not quite'),
              q.working.slice(1).map(function (l) { return h('p', null, rich(l)); }),
              rope(h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: nextQ }, 'Start the questions'), { red: true }));
            note.replaceWith(res);
            if (SR.audio && SR.audio.sfx) try { SR.audio.sfx(right ? 'good' : 'bad'); } catch (e) { /* no sound */ }
          }
          chk.addEventListener('click', mark);
          inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') mark(); });
          fb.appendChild(h('p', { class: 'sr-label' }, 'Now work it out'));
          fb.appendChild(h('div', { class: 'sr-spotans' }, inp, q.unit && q.unit !== '£' ? h('span', { class: 'sr-unit' }, q.unit) : null));
          if (q.unit === '£') inp.setAttribute('placeholder', '£');
          fb.appendChild(chk); fb.appendChild(note);
        }
      });
      pieces.appendChild(b);
    });
    mount(h('div', { class: 'sr-wrap sr-q' },
      header('Warm-up'),
      h('h2', { class: 'sr-type' }, 'Which facts do you need?'),
      h('section', { class: 'sr-card' },
        h('p', { class: 'sr-sub' }, 'Every line is true, but only some of them help answer the question. Tap just those, then work it out. Tap one you do not need and you get a new set.'),
        q.scene ? h('p', { class: 'sr-scene' }, rich(q.scene)) : null, pieces, h('p', { class: 'sr-askline' }, rich(q.ask))),
      fb), 'Warm-up');
  }

  /* ---------- time in the simulator: a short flight offered once after each lesson ---------- */
  function simTier() {
    var g = S.game.grad || {}, top = 0, k;
    for (k in g) if (g[k] && +k > top) top = +k;
    return Math.max(1, Math.min(5, top + 1));
  }
  function nemCard() {
    var n = SR.flight.nemesis && sess ? SR.flight.nemesis(sess.results) : null;
    if (!n) return null;
    return h('p', { class: 'sr-fnem' }, 'Waiting at the end: ' + n.name + (n.fixed ? '. It caught you out today, then you beat it. Now finish it off.' : '. It caught you out today. Time to chip away at it.'));
  }
  function simCard() {
    if (!SR.mission || !SR.mission.sim || !SR.flight || S.lock || !sess || !sess.results.length) return null;
    var results = sess.results.slice(), kit = SR.flight.loadout(results), lvl = (S.game.sim && S.game.sim.level) || 1;
    var btn = rope(h('button', { class: 'sr-btn sr-primary sr-simgo', type: 'button' }, 'Start the simulator'), { red: true });
    var rows = SR.flight.POWERS.map(function (p) {
      var v = kit[p.k], got = !!v;
      return h('p', { class: got ? 'got' : 'no' }, h('span', null, (got ? '✓ ' : '· ') + p.name + (p.k === 'nova' && v ? ' ×' + v : (p.k === 'shield' && v ? ' +' + v : ''))), h('small', null, got ? 'earned' : p.how));
    });
    var card = h('section', { class: 'sr-card sr-simcard' }, h('p', { class: 'sr-label' }, 'Time in the simulator · level ' + lvl),
      h('p', null, 'One flight, just for fun. Your score earns space credits for the hangar. What this lesson armed you with:'),
      nemCard(),
      h('div', { class: 'sr-kit' }, rows), btn);
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      btn.disabled = true; btn.textContent = 'Starting…'; clearInterval(timer);
      var e = missionEnv(simTier()); e.exit = home; e.loadout = kit; e.nemesis = SR.flight.nemesis ? SR.flight.nemesis(results) : null;
      try { SR.mission.sim(e); } catch (err) { btn.disabled = false; btn.textContent = 'Start the simulator'; root.classList.remove('sr-msn'); document.documentElement.classList.remove('sr-msn-on'); throw err; }
    });
    return card;
  }
  /* the hangar tile tells him what is new and what is next, so there is always a reason to look */
  function hangarTile() {
    var el = tile('Hangar', String(S.game.credits || 0), 'credits', openHangar, 'sr-hangtile'), HG = SR.hangar;
    var fresh = HG.fresh ? HG.fresh(S).length : 0, nx = HG.next ? HG.next(S) : null;
    if (fresh) el.appendChild(h('span', { class: 'sr-hnext sr-hfresh' }, h('b', null, fresh + ' new'), ' to see'));
    else if (nx) el.appendChild(h('span', { class: 'sr-hnext' }, 'Next: ' + nx.name + ' · ' + nx.lock.have + '/' + nx.lock.need));
    return el;
  }
  /* parts that have unlocked since the last lesson, said once on the summary */
  function hangarNews() {
    var HG = SR.hangar; if (!HG || !HG.fresh) return null;
    var told = S.game.htold || [], now = HG.fresh(S).filter(function (k) { return told.indexOf(k) < 0; });
    if (!now.length) { var nx = HG.next ? HG.next(S) : null; return nx ? h('p', { class: 'sr-sub' }, 'Next in the hangar: ' + nx.name + '. ' + nx.lock.text + ' (' + nx.lock.have + ' of ' + nx.lock.need + ').') : null; }
    S.game.htold = told.concat(now).slice(-80);
    var names = now.map(HG.nameOf);
    return h('p', { class: 'sr-ok' }, 'Unlocked in the hangar: ' + (names.length > 3 ? names.slice(0, 3).join(', ') + ' and ' + (names.length - 3) + ' more' : names.join(', ')) + '.');
  }
  function openHangar() {
    if (!SR.hangar) return;
    clearInterval(timer);
    SR.hangar.open({ h: h, S: S, root: root, mount: mount, save: saveGame, calm: calm, exit: home });
  }

  /* ---------- summary ---------- */
  function summary() {
    clearInterval(timer);
    var r = sess.results, goal = S.settings.daily_goal || 20;
    var fast = r.filter(function (x) { return x.correct && x.inTime; }).length;
    var avg = r.length ? Math.round(r.reduce(function (a, x) { return a + x.secs; }, 0) / r.length) : 0;
    S.game.lessons = (S.game.lessons || 0) + 1;
    var ups = sess.changes.filter(function (c) { return c.change === 'up' || c.change === 'master'; }), downs = sess.changes.filter(function (c) { return c.change === 'down'; });
    var okToday = (S.stats && S.stats.ok) || 0, complete = !!S.game.fresh;
    mount(h('div', { class: 'sr-wrap' },
      h('p', { class: 'sr-kicker' }, 'Lesson ' + S.game.lessons),
      h('h2', { class: 'sr-type sr-keep' }, S.help.length ? 'Lesson paused.' : 'Lesson complete.'),
      h('section', { class: 'sr-card' },
        h('div', { class: 'sr-today' }, h('span', { class: 'sr-huge sr-count', 'data-to': sess.ok, 'data-from': 0 }, String(sess.ok)), h('span', { class: 'sr-of' }, 'clean right')),
        h('p', null, r.length + ' question' + (r.length === 1 ? '' : 's') + (sess.wrong ? ', ' + sess.wrong + ' wrong' : ', none wrong') + '. ' + fast + ' right and on time. Average ' + avg + ' seconds.'),
        sess.helped ? h('p', null, sess.helped + ' worked example' + (sess.helped === 1 ? '' : 's') + ' after a grown-up unlocked.') : null,
        sess.carried ? h('p', { class: 'sr-sub sr-carry' }, (sess.carried === 1 ? 'One kind is' : sess.carried + ' kinds are') + ' still to prove. ' + (sess.carried === 1 ? 'It comes' : 'They come') + ' up first next lesson.') : null,
        sess.weakNotes.length ? h('div', null, sess.weakNotes.map(function (w) { return h('p', { class: w.note === 'reset' ? 'sr-hint' : 'sr-sub' }, w.title + ': ' + (w.note === 'cleared' ? 'weak area cleared. Three easy days.' : (w.note === 'day' ? 'an easy day banked for this weak area.' : 'still a weak area. The count of easy days starts again.'))); })) : null,
        S.help.length ? h('p', { class: 'sr-hint' }, S.help.length + ' saved for a grown-up. Go through ' + (S.help.length === 1 ? 'it' : 'them') + ' before the next lesson.') : null,
        okToday >= goal ? h('p', { class: 'sr-ok' }, 'Daily goal met.') : h('p', { class: 'sr-sub' }, (goal - okToday) + ' more right answers for today’s goal.'),
        h('p', null, sess.pix + ' right answer' + (sess.pix === 1 ? '' : 's') + ' added to the space fact.' + (complete ? ' A fact is complete. See it on the home screen.' : '')),
        moneyLine(), hangarNews()),
      ups.length ? h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Moving up'), ups.map(function (c) { return h('p', null, c.title + (c.change === 'master' ? ': secure at the top stage' : ': now at ' + SR.STAGES[c.stage])); })) : null,
      downs.length ? h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Needs another go'), downs.map(function (c) { return h('p', null, c.title + ': back to ' + SR.STAGES[c.stage]); })) : null,
      h('section', { class: 'sr-card' }, h('p', { class: 'sr-label' }, 'Questions'),
        r.map(function (x) { return h('p', { class: 'sr-res' }, h('span', { class: x.correct ? 'sr-good' : 'sr-badt' }, x.dk ? 'Saved' : (x.correct ? 'Right' : 'Wrong')), ' ' + x.title); })),
      simCard(),
      h('button', { class: 'sr-btn sr-homebtn', type: 'button', onclick: home }, 'Home')), S.help.length ? 'Lesson paused' : 'Lesson complete');
    saveGame();
    maybeSurprise(2600);
  }

  if (cfg.debug) window.SR_DEBUG = function () { return { S: S, qs: qs, sess: sess, save: saveGame, next: nextQ, home: home, sim: function (kit) { var e = missionEnv(simTier()); e.exit = home; e.loadout = kit || {}; SR.mission.sim(e); } }; };

  /* Keep the screen on while he is working: thinking time in the notebook should not dim the iPad. Let go after five quiet minutes. */
  var lockWake = null, wakeIdle = 0;
  function awake() {
    clearTimeout(wakeIdle); wakeIdle = setTimeout(function () { if (lockWake) { lockWake.release().catch(function () {}); lockWake = null; } }, 5 * 60000);
    if (lockWake || document.hidden || !navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) { lockWake = l; l.addEventListener('release', function () { if (lockWake === l) lockWake = null; }); }).catch(function () { /* not allowed now */ });
  }

  /* PHP turns an empty object into an empty list, so the maps are put back the right shape after every load */
  function tidyGame() {
    var g = S.game;
    ['open', 'weak', 'grad', 'msnSeen'].forEach(function (k) { if (!g[k] || Array.isArray(g[k])) g[k] = {}; });
    g.teach = Array.isArray(g.teach) ? g.teach : [];
    delete g.stuck;
    /* lifetime counts for the hangar's milestones */
    g.bestStreak = Math.max(g.bestStreak || 0, (S.stats && S.stats.streak) || 0);
    g.weakCleared = Math.max(g.weakCleared || 0, (g.weakDone || []).length);
    S.settings.grads = g.grad;
    if (SR.ship && SR.ship.setLook) SR.ship.setLook(g.ship);
  }

  /* ---------- boot ---------- */
  root.innerHTML = '';
  if (SR.fx) SR.fx.init(root);
  if (SR.ink) SR.ink.init(root);
  if (SR.audio) { SR.audio.bind(root); root.parentNode.insertBefore(SR.audio.button(h), root.nextSibling); }
  root.appendChild(h('p', { class: 'sr-boot' }, 'Loading', cursor()));
  api('state').then(function (d) {
    S.settings = d.settings || {}; S.mastery = d.mastery || {}; S.custom = d.custom || []; S.stats = d.stats || {}; S.money = d.money || null;
    S.game = Object.assign(SR.game.fresh(), d.game || {});
    try { var mine = JSON.parse(localStorage.getItem(GKEY) || 'null'); if (mine && (mine.at || 0) > (S.game.at || 0)) S.game = Object.assign(SR.game.fresh(), mine); else if (mine) keepGame(false); } catch (e) { /* ignore */ }
    tidyGame();
    S.help = (d.help || []).map(function (i) { i.saved = true; return i; });
    S.lock = d.lock ? Object.assign(d.lock, { sent: true }) : null;
    if (!S.lock) { try { var kept = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (kept && !kept.sent) { S.lock = kept; sendLock(); } } catch (e) { /* ignore */ } }
    keepLock();
    buildTemplates(); catchUp(); resume = findSess(); home(); maybeTaster();
    var hiddenAt = 0, hidPerf = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hiddenAt = Date.now(); hidPerf = performance.now(); return; }
      /* the question clock stops while the app is out of sight: a call or a notification should not cost him the time */
      if (qs && !qs.done && hidPerf && qs.t0) qs.t0 += performance.now() - hidPerf;
      hidPerf = 0;
      catchUp(); awake();
      if (sess) return;
      refreshHelp(true); refreshLock(true);
      /* back after a while on the home screen: pick up anything done on the other device */
      if (hiddenAt && Date.now() - hiddenAt > 10 * 60000 && root.querySelector('.sr-tiles')) {
        api('state').then(function (n) {
          if (!n || !n.game || (n.game.at || 0) <= (S.game.at || 0) || sess || !root.querySelector('.sr-tiles')) return;
          S.mastery = n.mastery || S.mastery; S.money = n.money || S.money; S.stats = n.stats || S.stats;
          S.game = Object.assign(SR.game.fresh(), n.game); tidyGame();
          home();
        }).catch(function () { /* offline */ });
      }
    });
    window.addEventListener('online', catchUp);
    root.addEventListener('pointerdown', awake, true); awake();
  }).catch(function (e) {
    mount(h('div', { class: 'sr-card' }, h('p', null, 'Could not load. Check your connection and refresh. (' + e.message + ')')));
  });
})();
