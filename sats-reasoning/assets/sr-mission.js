/* SATs Reasoning Practice: the graduation mission runner.
 * When a tier is mastered, a full-screen alert breaks in and a mission begins aboard the Meridian. About fifteen
 * minutes of story, maths consoles, two flying sections and two puzzles. Failing never loses progress: every scene is
 * a checkpoint, a lost flight is retried, and a console that overheats restarts with fresh numbers.
 * Passing it is what opens the next tier (a grown-up can switch that off in settings). */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var M = SR.mission = {};
  var D = function () { return SR.missionData; };

  /* the first tier that is mastered but whose mission has not been cleared; 0 if none */
  M.pendingTier = function (templates, mastery, settings, grads) {
    if (!settings || settings.grad_gate === false || settings.grad_gate === 0 || settings.unlock_all) return 0;
    grads = grads || {};
    var tp = SR.tierProgress(templates, mastery, Object.assign({}, settings, { grads: grads }));
    return tp.total && tp.done >= tp.need && !grads[tp.tier] ? tp.tier : 0;
  };

  function sceneList(tier) {
    var m = D().missions[tier], rm = m.roam || [];
    if (tier === 0) return [
      { t: 'story', id: 'a', lines: m.a, choice: m.choiceA, mood: 'calm' },
      { t: 'story', id: 'b', lines: m.b, mood: 'tense' },
      { t: 'roam', id: 'r1', dest: rm[0], mood: 'explore', name: 'Open space', short: true },
      { t: 'math', id: 'c1', intro: m.c1, kinds: m.kinds.c1, mood: 'tense', name: 'The cargo arm' },
      { t: 'puzzle', id: 'p1', kind: 'grid', intro: m.p1, mood: 'tense' },
      { t: 'story', id: 'g', lines: m.g, mood: 'win' },
      { t: 'debrief', id: 'z', mood: 'win' }
    ];
    return [
      { t: 'story', id: 'a', lines: m.a, choice: m.choiceA, mood: 'calm' },
      { t: 'story', id: 'b', lines: m.b, choice: m.choiceB, mood: 'tense' },
      { t: 'roam', id: 'r1', dest: rm[0] || 'the first marker', mood: 'explore', name: 'Open space' },
      { t: 'math', id: 'c1', intro: m.c1, kinds: m.kinds.c1, mood: 'tense', name: 'Console one' },
      { t: 'story', id: 'c', lines: m.c, mood: 'alert' },
      { t: 'flight', id: 'f1', which: 1, mood: 'flight', name: 'Scout run' },
      { t: 'story', id: 'd', lines: m.d, choice: m.choiceD, mood: 'tense' },
      { t: 'puzzle', id: 'p1', kind: 'grid', intro: m.p1, mood: 'tense' },
      { t: 'roam', id: 'r2', dest: rm[1] || 'the second marker', mood: 'explore', name: 'Open space' },
      { t: 'math', id: 'c2', intro: m.c2, kinds: m.kinds.c2, mood: 'tense', name: 'Console two' },
      { t: 'story', id: 'e', lines: m.e, mood: 'alert' },
      { t: 'flight', id: 'f2', which: 2, mood: 'flight', name: m.name === 'Last Light' || SR.flight.config(tier, 2).boss ? 'Break the core' : 'Final approach' },
      { t: 'puzzle', id: 'p2', kind: 'code', intro: m.p2, mood: 'alert' },
      { t: 'roam', id: 'r3', dest: rm[2] || 'the last marker', mood: 'explore', name: 'Open space' },
      { t: 'story', id: 'f', lines: m.f, choice: m.choiceF, mood: 'tense' },
      { t: 'math', id: 'x', exam: true, intro: ['wren|Full systems check before the last stretch. One question from each corner of the ship.'], mood: 'tense', name: 'Systems check' },
      { t: 'math', id: 'c3', intro: m.c3, kinds: m.kinds.c3, mood: 'alert', final: true, name: 'Final calculations' },
      { t: 'story', id: 'g', lines: m.g, mood: 'win' },
      { t: 'debrief', id: 'z', mood: 'win' }
    ];
  }
  M.sceneList = sceneList;

  /* ---------- the surprise ---------- */
  M.alert = function (env, onAnswer) {
    var h = env.h, m = D().missions[env.tier], snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    var ov = h('div', { class: 'sr-alert', role: 'alertdialog', 'aria-label': 'Incoming transmission' },
      h('p', { class: 'sr-alert-k' }, m.alert[0]),
      h('h2', { class: 'sr-alert-h' }, 'INCOMING'),
      h('p', { class: 'sr-alert-s' }, m.alert[1]),
      h('p', { class: 'sr-alert-m' }, env.tier ? 'Mission ' + env.tier + ' of 5 · ' + D().RANKS[env.tier - 1] + ' · ' + m.name : 'Taster mission · ' + m.name));
    var go = h('button', { class: 'sr-alert-b', type: 'button' }, env.tier ? 'Answer the call' : 'Report aboard');
    ov.appendChild(go);
    document.body.appendChild(ov);
    if (SR.audio) { SR.audio.mood('alert'); snd('alert'); }
    var rep = setInterval(function () { snd('alert'); }, 2400);
    go.addEventListener('click', function () { clearInterval(rep); ov.remove(); onAnswer(); });
    return { el: ov, stop: function () { clearInterval(rep); ov.remove(); } };
  };


  /* ---------- the fake instruments around the screen ---------- */
  function buildHud(h, calm) {
    function rr(a, b) { return a + Math.random() * (b - a); }
    function anim(d, o) { return 'style="--d:' + rr(d[0], d[1]).toFixed(2) + 's;--o:-' + rr(0, 4).toFixed(2) + 's' + (o || '') + '"'; }
    var radar = '<svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-opacity=".35"/><circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" stroke-opacity=".25"/><circle cx="60" cy="60" r="19" fill="none" stroke="currentColor" stroke-opacity=".2"/><path d="M60 4V116M4 60H116" stroke="currentColor" stroke-opacity=".2"/><g class="sr-sweep"><path d="M60 60 L60 4 A56 56 0 0 1 100 20 Z" fill="currentColor" fill-opacity=".14"/><path d="M60 60 L60 4" stroke="currentColor" stroke-opacity=".8"/></g><circle cx="82" cy="38" r="2" fill="currentColor"/><circle cx="38" cy="78" r="1.6" fill="currentColor"/><circle cx="70" cy="86" r="1.6" fill="currentColor"/></svg>';
    function bars(n, lab) { var i = '', k; for (k = 0; k < n; k++) i += '<i ' + anim([1.1, 3.4], ';--h:' + Math.round(rr(30, 90)) + '%') + '></i>'; return '<div class="sr-hbox"><span>' + lab + '</span><div class="sr-bars">' + i + '</div></div>'; }
    function gauge(lab) {
      var ticks = '', k; for (k = 0; k <= 8; k++) { var a = (-70 + k * 17.5) * Math.PI / 180; ticks += '<line x1="' + (40 + Math.sin(a) * 30).toFixed(1) + '" y1="' + (42 - Math.cos(a) * 30).toFixed(1) + '" x2="' + (40 + Math.sin(a) * 35).toFixed(1) + '" y2="' + (42 - Math.cos(a) * 35).toFixed(1) + '"/>'; }
      return '<div class="sr-hbox"><span>' + lab + '</span><svg viewBox="0 0 80 48" width="80" height="48" class="sr-gauge" aria-hidden="true"><path d="M8 42 A32 32 0 0 1 72 42" fill="none" stroke="currentColor" stroke-opacity=".4"/><g stroke="currentColor" stroke-opacity=".5">' + ticks + '</g><line class="sr-needle" ' + anim([2.2, 5.5]) + ' x1="40" y1="42" x2="40" y2="14" stroke="currentColor" stroke-width="1.4"/><circle cx="40" cy="42" r="2.4" fill="currentColor"/></svg></div>';
    }
    function scope(lab) {
      var d = 'M0 15', k; for (k = 0; k < 8; k++) d += ' q6.25 ' + (k % 2 ? 12 : -12) + ' 12.5 0 t12.5 0'.replace('t12.5 0', 'q6.25 ' + (k % 3 ? -9 : 9) + ' 12.5 0');
      return '<div class="sr-hbox"><span>' + lab + '</span><svg viewBox="0 0 100 30" width="100" height="30" class="sr-scope" aria-hidden="true"><g class="sr-scroll" ' + anim([3, 6]) + '><path d="' + d + ' ' + d.replace('M0 15', '') + '" fill="none" stroke="currentColor" stroke-opacity=".8" transform="scale(.5 1)"/></g></svg></div>';
    }
    function levels(lab) { var i = '', k; for (k = 0; k < 4; k++) i += '<b><i ' + anim([2, 6], ';--w:' + Math.round(rr(25, 95)) + '%') + '></i></b>'; return '<div class="sr-hbox"><span>' + lab + '</span><div class="sr-levels">' + i + '</div></div>'; }
    function ring(lab) { return '<div class="sr-hbox"><span>' + lab + '</span><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><circle class="sr-ring a" cx="30" cy="30" r="26" fill="none" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="3 5"/><circle class="sr-ring b" cx="30" cy="30" r="18" fill="none" stroke="currentColor" stroke-opacity=".6" stroke-dasharray="28 12"/><circle cx="30" cy="30" r="3" fill="currentColor"/></svg></div>'; }
    var tele = h('div', { class: 'sr-tele' }), rows = [['BRG', 3], ['VEL', 4], ['PWR', 3], ['TMP', 3], ['O2', 3]].map(function (r) { var v = h('b', null, '000'); tele.appendChild(h('p', null, h('span', null, r[0]), v)); return { el: v, n: r[1] }; });
    function tick() { rows.forEach(function (r) { r.el.textContent = String(Math.floor(Math.random() * Math.pow(10, r.n))).padStart(r.n, '0'); }); }
    tick();
    var left = withHtml(h('div', { class: 'sr-hside l' }), '<div class="sr-hradar">' + radar + '</div>' + bars(14, 'FLUX') + gauge('LOAD') + levels('CELLS') + ring('GYRO'));
    var right = h('div', { class: 'sr-hside r' }); right.appendChild(tele); right.insertAdjacentHTML('beforeend', scope('SENSOR 04') + gauge('THERM') + bars(10, 'SPECTRA') + levels('BUFFER') + scope('SENSOR 07'));
    var el = h('div', { class: 'sr-hud', 'aria-hidden': 'true' },
      h('i', { class: 'sr-hc tl' }), h('i', { class: 'sr-hc tr' }), h('i', { class: 'sr-hc bl' }), h('i', { class: 'sr-hc br' }),
      h('div', { class: 'sr-hruler' }), h('p', { class: 'sr-hlab' }, 'ISV MERIDIAN  /  COMMS  /  SECTOR 7'), left, right);
    var iv = calm ? 0 : setInterval(tick, 1100);
    document.body.appendChild(el);
    return { el: el, stop: function () { clearInterval(iv); el.remove(); } };
  }

  function withHtml(el, markup) { el.innerHTML = markup; return el; }
  var INIT = { sys: '◆', rook: 'CR', tobbo: 'TB', sef: 'SF', wren: 'WR', dag: 'FD', mira: 'MR', you: 'YOU' };

  /* the dark mission dress (starfield, HUD brackets, instrument columns) for screens outside a mission, like the hangar */
  M.chrome = function (h, root, calm) {
    var hud = buildHud(h, calm);
    document.documentElement.classList.add('sr-msn-on'); root.classList.add('sr-msn');
    return { stop: function () { document.documentElement.classList.remove('sr-msn-on'); root.classList.remove('sr-msn'); hud.stop(); } };
  };

  /* ---------- time in the simulator: one short flight after a lesson, for fun, nothing riding on it ---------- */
  M.sim = function (env) {
    var h = env.h, S = env.S, root = env.root, hud = buildHud(h, env.calm), stopFn = null, over = false;
    var tier = Math.max(1, Math.min(5, env.tier || 1));
    document.documentElement.classList.add('sr-msn-on'); root.classList.add('sr-msn');
    if (SR.audio) SR.audio.mood('flight');
    function end() { if (over) return; over = true; if (stopFn) { try { stopFn(); } catch (e) { /* gone */ } } document.documentElement.classList.remove('sr-msn-on'); root.classList.remove('sr-msn'); hud.stop(); if (SR.audio) SR.audio.mood('calm'); env.exit(); }
    var sim = S.game.sim = Object.assign({ runs: 0, best: 0, level: 1 }, S.game.sim || {});
    var kit = env.loadout || {}, F = SR.flight, cfg = Object.assign(F.simConfig(sim.level, tier), { h: h, title: 'Simulator · level ' + sim.level, sim: true, best: sim.best, loadout: kit, nemesis: env.nemesis || null, creditsFor: F.credits, god: !!env.god, fast: env.fastFlight || 1 });
    var host = h('div', { class: 'sr-fhost' });
    var note = h('p', { class: 'sr-sub sr-fnote' }, 'Level ' + sim.level + ' of 8: ' + cfg.waves.map(function (w) { return F.WAVE_NAMES[w.kind].toLowerCase(); }).join(', ') + (env.nemesis ? ', then your nemesis: ' + env.nemesis.name : (cfg.boss ? ', then the core' : '')) + '.' + (sim.best ? ' Best score ' + sim.best + '.' : ''));
    var leave = h('button', { class: 'sr-mleave', type: 'button' }, 'Leave');
    leave.addEventListener('click', end);
    var node = h('div', { class: 'sr-wrap sr-msc sr-simwrap' },
      h('div', { class: 'sr-mhead' }, h('div', { class: 'sr-mrow' }, withHtml(h('span', { class: 'sr-mship' }), SR.ship ? SR.ship.svg(24) : ''), h('span', { class: 'sr-mrank' }, 'Simulator · ' + (S.game.credits || 0) + ' credits'), leave),
        h('h2', { class: 'sr-mname' }, 'Time in the simulator')),
      host, note);
    env.mount(node, 'Simulator');
    var inst = F.run(host, cfg, function (res) {
      inst.stop(); stopFn = null;
      var got = F.credits(res);
      sim.runs++; if (res.score > sim.best) sim.best = res.score;
      if (res.win && sim.level < 8) sim.level++;
      sim.top = Math.max(sim.top || 0, sim.level);
      if (res.boss && res.nemesis) S.game.nemDown = (S.game.nemDown || 0) + 1;
      S.game.sim = sim; S.game.credits = (S.game.credits || 0) + got; S.game.creditsEarned = (S.game.creditsEarned || 0) + got;
      env.save();
      if (env.debug) SR.mission._sim = { res: res, credits: got };
      end();
    });
    stopFn = inst.stop;
    if (env.debug) SR.mission._simInst = inst;
  };

  /* ---------- the mission ---------- */
  M.start = function (env) {
    var h = env.h, S = env.S, tier = env.tier, m = D().missions[tier], list = sceneList(tier), snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    var saved = S.game.msn && S.game.msn.tier === tier && S.game.msn.v === 2 ? S.game.msn : null;
    var ms = { tier: tier, i: saved ? Math.min(saved.i, list.length - 1) : 0, hull: 100, perks: Object.assign({ shield: 0, armor: 0, token: 0 }, saved && saved.perks), fails: {}, bonus: {}, wrongs: 0, hints: 0, resumed: !!saved && saved.i > 0 };
    var cur = { stop: null }, hullEl = null, hullSegs = [];
    var root = env.root, hud = buildHud(h, env.calm);
    document.documentElement.classList.add('sr-msn-on'); root.classList.add('sr-msn');
    if (env.debug) SR.mission._cur = { ms: ms, list: list, cur: cur };

    function persist() { S.game.msn = { v: 2, tier: tier, i: ms.i, perks: ms.perks, at: Date.now() }; env.save(); }
    function stopCur() { if (cur.stop) { try { cur.stop(); } catch (e) { /* already gone */ } cur.stop = null; } }
    function skip() { stopCur(); S.game.msn = null; S.game.intro = Date.now(); env.save(); end(); env.exit(); }
    function leave() { stopCur(); persist(); end(); env.exit(); }
    function end() { document.documentElement.classList.remove('sr-msn-on'); root.classList.remove('sr-msn'); hud.stop(); if (SR.audio) SR.audio.mood('calm'); }

    function setHull(v) {
      ms.hull = Math.max(0, Math.min(100, v));
      hullSegs.forEach(function (s, k) { s.classList.toggle('on', k < Math.ceil(ms.hull / 10)); });
      if (hullEl) { hullEl.setAttribute('aria-label', 'Hull ' + ms.hull + ' percent'); hullEl.classList.toggle('low', ms.hull <= 40); }
    }
    function head() {
      hullSegs = []; for (var k = 0; k < 10; k++) hullSegs.push(h('i', { class: k < Math.ceil(ms.hull / 10) ? 'on' : '' }));
      hullEl = h('span', { class: 'sr-hull' + (ms.hull <= 40 ? ' low' : ''), role: 'img', 'aria-label': 'Hull ' + ms.hull + ' percent' }, hullSegs);
      var pips = [1, 2, 3, 4, 5].map(function (k) { return h('i', { class: k <= tier ? 'on' : '' }); });
      var shown = list.filter(function (x) { return x.t !== 'debrief'; });
      var ticks = shown.map(function (x, k) { return h('i', { class: k < ms.i ? 'on' : (k === ms.i ? 'now' : '') }); });
      return h('div', { class: 'sr-mhead' },
        h('div', { class: 'sr-mrow' }, withHtml(h('span', { class: 'sr-mship' }), SR.ship ? SR.ship.svg(24) : ''), h('span', { class: 'sr-mrank' }, tier ? D().RANKS[tier - 1] + ' · Mission ' + tier : 'Taster · Cadet intake'), h('button', { class: 'sr-mleave', type: 'button', onclick: tier ? leave : skip }, tier ? 'Save and leave' : 'Skip')),
        h('h2', { class: 'sr-mname' }, m.name),
        h('div', { class: 'sr-mmeters' }, h('span', { class: 'sr-mlab' }, 'Hull'), hullEl, h('span', { class: 'sr-mlab' }, 'Threat'), h('span', { class: 'sr-threat', 'aria-label': 'Threat level ' + tier + ' of 5' }, pips)),
        h('div', { class: 'sr-mprog', role: 'img', 'aria-label': 'Mission progress' }, ticks));
    }
    function show(sc, node, label) {
      stopCur();
      if (sc.mood && SR.audio) SR.audio.mood(sc.mood);
      return env.mount(node, label || null);
    }
    function next() { ms.i++; persist(); run(); }

    /* a line of comms: a speaker badge, a name, and the words. the line before it fades above */
    function lineEl(line, cls) {
      var p = line.split('|'), who = p[0], text = p.slice(1).join('|');
      return h('div', { class: 'sr-cl ' + (cls || '') + ' ' + who },
        h('span', { class: 'sr-badge' }, INIT[who] || String(who).slice(0, 2).toUpperCase()),
        h('div', { class: 'sr-ct' }, h('b', null, D().WHO[who] || who), h('span', null, text)));
    }
    function commsBox(first) { var box = h('div', { class: 'sr-comm', 'aria-live': 'polite' }); if (first) box.appendChild(lineEl(first, 'cur')); return box; }
    function say(box, line) {
      var old = box.querySelector('.cur'); box.querySelectorAll('.prev').forEach(function (n) { n.remove(); });
      if (old) { old.className = old.className.replace('cur', 'prev'); }
      box.appendChild(lineEl(line, 'cur'));
      if (/^sys\|/.test(line) && SR.audio && /gave|added|gained|shield|hint/i.test(line)) snd('pickup');
    }

    /* ---------- story ---------- */
    function story(sc) {
      var box = commsBox(), ctl = h('div', { class: 'sr-mctl' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(), h('div', { class: 'sr-stage' }, box), ctl);
      var lines = sc.lines.slice(), idx = 0, chosen = false;
      box.addEventListener('click', function () { var b = ctl.querySelector('.sr-next'); if (b && !b.disabled) b.click(); });
      function step() {
        ctl.innerHTML = '';
        if (idx < lines.length) {
          var b = h('button', { class: 'sr-btn sr-primary sr-next', type: 'button' }, 'Next ▸');
          b.addEventListener('click', function (e) { e.stopPropagation(); say(box, lines[idx++]); step(); });
          ctl.appendChild(b);
        } else if (sc.choice && !chosen) {
          chosen = true;
          ctl.appendChild(h('p', { class: 'sr-choice-q' }, sc.choice.prompt));
          sc.choice.opts.forEach(function (o, k) {
            var b = h('button', { class: 'sr-btn sr-copt', type: 'button' }, h('span', { class: 'sr-cn' }, '0' + (k + 1)), h('span', null, o.t));
            b.addEventListener('click', function () {
              if (o.perk) ms.perks[o.perk] = (ms.perks[o.perk] || 0) + 1;
              lines = o.say.slice(); idx = 0; say(box, lines[idx++]); step();
            });
            ctl.appendChild(b);
          });
        } else {
          var c = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Continue');
          c.addEventListener('click', next); ctl.appendChild(c);
        }
      }
      show(sc, node, ms.i === 0 ? m.name : null).then(function () { say(box, lines[idx++]); step(); });
    }

    /* ---------- maths console ---------- */
    function mathScene(sc) {
      var items = sc.exam ? D().exam(tier, SR.rng((Math.random() * 4294967295) >>> 0), 5) : null;
      var need = items ? items.length : sc.kinds.length, done = 0, hintsLeft = 1 + ms.perks.token, q = null, answered = false, armorUsed = false;
      var card = h('div', { class: 'sr-mcard' }), tminus = sc.final ? h('p', { class: 'sr-tminus' }) : null;
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(), h('div', { class: 'sr-stage sr-small' }, commsBox(sc.intro && sc.intro[0] ? sc.intro[0] : 'wren|Work these out by hand.')), tminus, card);
      function clock() { if (tminus) { var left = (need - done) * 60; tminus.textContent = 'IMPACT IN T-' + String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); tminus.classList.toggle('last', need - done <= 1); } }
      function working() { return q.working && q.working.length ? q.working : ['The answer is ' + SR.show(q) + '.']; }
      function ask() {
        answered = false; card.innerHTML = ''; clock();
        var label, okMsg;
        if (items) { q = items[done].q; label = items[done].label; okMsg = 'Check passed.'; }
        else { var kind = sc.kinds[done]; q = D().make(kind, D().level(tier), SR.rng((Math.random() * 4294967295) >>> 0)); label = D().KINDS[kind].label; okMsg = D().KINDS[kind].ok; }
        if (env.debug) SR.mission._cur.q = q;
        var inp = h('input', { class: 'sr-input sr-minput', type: 'text', inputmode: (q.type === 'time' || q.type === 'frac') ? 'none' : 'decimal', autocomplete: 'off', 'aria-label': 'Your answer', placeholder: q.type === 'time' ? '14:35' : '' });
        var fb = h('div', { class: 'sr-mfb', 'aria-live': 'polite' });
        var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check');
        var hint = h('button', { class: 'sr-btn sr-ask', type: 'button' }, hintsLeft > 0 ? 'Ask Wren · ' + hintsLeft + ' free' : 'Ask Wren · −15 hull');
        card.appendChild(h('p', { class: 'sr-kicker' }, label + '  ·  ' + (done + 1) + ' of ' + need));
        card.appendChild(h('p', { class: 'sr-mq' }, q.text));
        card.appendChild(h('div', { class: 'sr-mans' }, q.prefix ? h('span', { class: 'sr-msuf' }, q.prefix) : null, inp, h('span', { class: 'sr-msuf' }, q.suffix ? q.suffix.trim() : '')));
        if (q.type === 'time' || q.type === 'frac') {
          /* the phone number pad has no colon or fraction line, so these answers get their own keys */
          var mpad = h('div', { class: 'sr-fpad sr-mfpad' });
          ['1', '2', '3', '4', '5', '6', '7', '8', '9', q.type === 'frac' ? '/' : ':', '0', '⌫'].forEach(function (k) {
            var kb = h('button', { class: 'sr-pk', type: 'button', 'aria-label': k === '⌫' ? 'Delete' : k }, k);
            kb.addEventListener('click', function () { inp.value = k === '⌫' ? inp.value.slice(0, -1) : inp.value + k; });
            mpad.appendChild(kb);
          });
          card.appendChild(mpad);
        }
        card.appendChild(h('div', { class: 'sr-mbtns' }, go, hint)); card.appendChild(fb);
        hint.addEventListener('click', function () {
          if (answered) return; ms.hints++;
          if (hintsLeft > 0) hintsLeft--; else setHull(ms.hull - 15);
          fb.innerHTML = ''; fb.appendChild(lineEl('wren|Start here: ' + (q.working && q.working[0] ? q.working[0] : (q.hint || 'Read it again, slowly. What is it asking for?')), 'cur'));
          hint.textContent = hintsLeft > 0 ? 'Ask Wren · ' + hintsLeft + ' free' : 'Ask Wren · −15 hull'; if (ms.hull <= 0) overheat();
        });
        function submit() {
          if (answered || !inp.value.trim()) return;
          answered = true; inp.disabled = true; go.disabled = hint.disabled = true; fb.innerHTML = '';
          if (SR.check(inp.value, q)) {
            done++; snd('good'); fb.appendChild(h('p', { class: 'sr-mok' }, '✓ ' + okMsg)); clock();
            var nb = h('button', { class: 'sr-btn sr-primary', type: 'button' }, done >= need ? 'Carry on' : 'Next');
            nb.addEventListener('click', function () { if (done >= need) next(); else ask(); }); fb.appendChild(nb);
          } else {
            ms.wrongs++; snd('bad'); ms.missed = ms.missed || {}; ms.missed[label] = (ms.missed[label] || 0) + 1;
            var free = ms.perks.armor > 0 && !armorUsed; if (free) { ms.perks.armor--; armorUsed = true; } else setHull(ms.hull - 34);
            fb.appendChild(h('p', { class: 'sr-mbad' }, free ? 'Not quite. The armour took that one.' : 'Not quite. The hull took a hit.'));
            fb.appendChild(h('p', { class: 'sr-label' }, 'How it works'));
            working().forEach(function (w) { fb.appendChild(h('p', { class: 'sr-mwork' }, w)); });
            if (items) items[done] = D().examItem(items[done].tpl, 1 + Math.floor(Math.random() * 2147483000));
            if (ms.hull <= 0) return overheat();
            var again = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Try a fresh one');
            again.addEventListener('click', ask); fb.appendChild(again);
          }
        }
        go.addEventListener('click', submit);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
        setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 50);
      }
      function overheat() {
        snd('fail'); card.innerHTML = '';
        card.appendChild(h('p', { class: 'sr-kicker' }, 'Hull breach'));
        card.appendChild(h('p', { class: 'sr-mq' }, 'The console overheated. Nobody was hurt. Wren has rolled the ship back to the checkpoint.'));
        var rb = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Retry from the checkpoint');
        rb.addEventListener('click', function () { setHull(100); done = 0; hintsLeft = 1 + ms.perks.token; armorUsed = false; if (items) items = D().exam(tier, SR.rng((Math.random() * 4294967295) >>> 0), 5); ask(); });
        card.appendChild(rb);
      }
      ms.hull = 100;
      show(sc, node).then(function () { setHull(100); ask(); });
    }

    /* ---------- flying ---------- */
    /* the second flight's boss is whatever beat him most in this mission, or his oldest weak area */
    function nemesisFor() {
      var mm = ms.missed || {}, top = null;
      Object.keys(mm).forEach(function (k) { if (!top || mm[k] > mm[top]) top = k; });
      if (top) return { name: top, missed: mm[top], fixed: true };
      var wk = S.game.weak || {}, ids = Object.keys(wk);
      if (ids.length && wk[ids[0]].title) return { name: wk[ids[0]].title, missed: 1, fixed: false };
      return null;
    }
    function flightScene(sc) {
      var host = h('div', { class: 'sr-fhost' }), note = h('p', { class: 'sr-sub sr-fnote' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(), h('p', { class: 'sr-kicker' }, sc.name + '  ·  ' + (sc.which === 1 ? 'first' : 'second') + ' flight'), host, note);
      if (ms.bonus[sc.id] === undefined) { ms.bonus[sc.id] = ms.perks.shield; ms.perks.shield = 0; }
      function launch() {
        host.innerHTML = '';
        var fails = ms.fails[sc.id] || 0, kit = { spread: ms.wrongs === 0 ? 1 : 0, nova: ms.wrongs === 0 ? 2 : (ms.wrongs <= 2 ? 1 : 0) }, cfg = Object.assign(SR.flight.config(tier, sc.which), { h: h, title: sc.name, loadout: kit, nemesis: sc.which === 2 ? nemesisFor() : null, assist: fails >= 3, bonusShield: ms.bonus[sc.id] + Math.min(2, fails), god: !!env.god, fast: env.fastFlight || 1 });
        if (fails) note.textContent = 'Attempt ' + (fails + 1) + '. +' + Math.min(2, fails) + ' shield from Wren' + (fails >= 3 ? '. Assist is on: slower rocks.' : '.');
        var inst = SR.flight.run(host, cfg, function (res) {
          inst.stop();
          if (res.boss && res.nemesis) env.S.game.nemDown = (env.S.game.nemDown || 0) + 1;
          if (res.win) next(); else { ms.fails[sc.id] = fails + 1; launch(); }
        });
        cur.stop = inst.stop; if (env.debug) SR.mission._cur.flight = inst;
      }
      show(sc, node).then(launch);
    }

    /* ---------- free roam between scenes ---------- */
    function roamScene(sc) {
      var host = h('div', { class: 'sr-fhost' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(), h('p', { class: 'sr-kicker' }, 'Open space  ·  heading for ' + sc.dest), host);
      show(sc, node).then(function () {
        var inst = SR.roam.run(host, { h: h, title: 'Open space', dest: sc.dest, short: !!sc.short, god: !!env.god, fast: env.fastFlight || 1 }, function (res) {
          inst.stop();
          ['token', 'shield'].forEach(function (k) { ms.perks[k] = (ms.perks[k] || 0) + ((res.perks && res.perks[k]) || 0); });
          next();
        });
        cur.stop = inst.stop; if (env.debug) SR.mission._cur.roam = inst;
      });
    }

    /* ---------- puzzles ---------- */
    function puzzleScene(sc) {
      var host = h('div', { class: 'sr-fhost' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(), h('div', { class: 'sr-stage sr-small' }, commsBox(sc.intro[0])), host);
      show(sc, node).then(function () {
        var inst = SR.puzzle.run(host, { h: h, kind: sc.kind, tier: Math.max(1, tier), seed: (Math.random() * 4294967295) >>> 0 }, function () { next(); });
        if (env.debug) SR.mission._cur.puzzle = inst;
      });
    }

    /* ---------- the end ---------- */
    function debrief(sc) {
      if (tier === 0) {
        S.game.intro = Date.now(); S.game.msn = null; env.save();
        var tn = h('div', { class: 'sr-wrap sr-msc' }, head(),
          h('p', { class: 'sr-kicker' }, 'Taster complete'),
          h('h2', { class: 'sr-type sr-keep' }, 'Now off to the Academy with you.'),
          h('section', { class: 'sr-card' }, h('p', null, 'That was a small taste of the missions. Practise in the Academy, and when a whole tier is mastered a real mission will break in and open the next one.')),
          h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { end(); env.exit(); } }, 'To the Academy'));
        return show(sc, tn).then(function () { snd('unlock'); });
      }
      var up = tier < 5, newRank = up ? D().RANKS[tier] : 'Captain';
      var paid = !(S.game.grad && S.game.grad[tier]), bonus = paid ? 100 + tier * 50 : 0;
      S.game.grad = S.game.grad || {}; S.game.grad[tier] = Date.now(); S.game.msn = null; S.game.msnSeen = S.game.msnSeen || {};
      if (bonus) { S.game.credits = (S.game.credits || 0) + bonus; S.game.creditsEarned = (S.game.creditsEarned || 0) + bonus; }
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(),
        h('p', { class: 'sr-kicker' }, 'Mission complete'),
        h('h2', { class: 'sr-type sr-keep' }, up ? 'Promoted to ' + newRank + '.' : 'Academy complete.'),
        h('section', { class: 'sr-card' },
          h('p', null, m.name + ' is done. ' + (up ? 'Tier ' + (tier + 1) + ' is open, and the next mission will find you when you are ready.' : 'You have mastered every tier.')),
          h('p', { class: 'sr-sub' }, ms.wrongs + ' calculation' + (ms.wrongs === 1 ? '' : 's') + ' went wrong on the way, and each one showed how it works. ' + ms.hints + ' hint' + (ms.hints === 1 ? '' : 's') + ' used.'),
          bonus ? h('p', { class: 'sr-fcred' }, '+' + bonus + ' space credits for the hangar') : null),
        h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { end(); env.exit(); } }, 'Back to the ship'));
      env.save();
      show(sc, node).then(function () { snd('unlock'); });
    }

    function run() {
      var sc = list[ms.i];
      if (!sc) return debrief(list[list.length - 1]);
      if (sc.t === 'story') story(sc); else if (sc.t === 'math') mathScene(sc); else if (sc.t === 'flight') flightScene(sc);
      else if (sc.t === 'roam') roamScene(sc); else if (sc.t === 'puzzle') puzzleScene(sc); else debrief(sc);
    }
    run();
    return { ms: ms, leave: leave, next: next };
  };
})();
