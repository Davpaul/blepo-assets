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
    var m = D().missions[tier];
    return [
      { t: 'story', id: 'a', lines: m.a, choice: m.choiceA, mood: 'calm' },
      { t: 'story', id: 'b', lines: m.b, choice: m.choiceB, mood: 'tense' },
      { t: 'math', id: 'c1', intro: m.c1, kinds: m.kinds.c1, mood: 'tense', name: 'Console one' },
      { t: 'story', id: 'c', lines: m.c, mood: 'alert' },
      { t: 'flight', id: 'f1', which: 1, mood: 'flight', name: 'Scout run' },
      { t: 'story', id: 'd', lines: m.d, choice: m.choiceD, mood: 'tense' },
      { t: 'puzzle', id: 'p1', kind: 'grid', intro: m.p1, mood: 'tense' },
      { t: 'math', id: 'c2', intro: m.c2, kinds: m.kinds.c2, mood: 'tense', name: 'Console two' },
      { t: 'story', id: 'e', lines: m.e, mood: 'alert' },
      { t: 'flight', id: 'f2', which: 2, mood: 'flight', name: m.name === 'Last Light' || SR.flight.config(tier, 2).boss ? 'Break the core' : 'Final approach' },
      { t: 'puzzle', id: 'p2', kind: 'code', intro: m.p2, mood: 'alert' },
      { t: 'story', id: 'f', lines: m.f, choice: m.choiceF, mood: 'tense' },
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
      h('p', { class: 'sr-alert-m' }, 'Mission ' + env.tier + ' of 5 · ' + D().RANKS[env.tier - 1] + ' · ' + m.name));
    var go = h('button', { class: 'sr-alert-b', type: 'button' }, 'Answer the call');
    ov.appendChild(go);
    document.body.appendChild(ov);
    if (SR.audio) { SR.audio.mood('alert'); snd('alert'); }
    var rep = setInterval(function () { snd('alert'); }, 2400);
    go.addEventListener('click', function () { clearInterval(rep); ov.remove(); onAnswer(); });
    return { el: ov, stop: function () { clearInterval(rep); ov.remove(); } };
  };

  /* ---------- the mission ---------- */
  M.start = function (env) {
    var h = env.h, S = env.S, tier = env.tier, m = D().missions[tier], list = sceneList(tier), snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    var saved = S.game.msn && S.game.msn.tier === tier ? S.game.msn : null;
    var ms = { tier: tier, i: saved ? Math.min(saved.i, list.length - 1) : 0, hull: 100, perks: Object.assign({ shield: 0, armor: 0, token: 0 }, saved && saved.perks), fails: {}, bonus: {}, wrongs: 0, hints: 0, resumed: !!saved && saved.i > 0 };
    var cur = { stop: null }, hullEl = null, hullFill = null;
    var root = env.root;
    document.documentElement.classList.add('sr-msn-on'); root.classList.add('sr-msn');
    if (env.debug) SR.mission._cur = { ms: ms, list: list, cur: cur };

    function persist() { S.game.msn = { tier: tier, i: ms.i, perks: ms.perks, at: Date.now() }; env.save(); }
    function stopCur() { if (cur.stop) { try { cur.stop(); } catch (e) { /* already gone */ } cur.stop = null; } }
    function leave() { stopCur(); persist(); end(); env.exit(); }
    function end() { document.documentElement.classList.remove('sr-msn-on'); root.classList.remove('sr-msn'); if (SR.audio) SR.audio.mood('calm'); }

    function setHull(v) { ms.hull = Math.max(0, Math.min(100, v)); if (hullFill) { hullFill.style.width = ms.hull + '%'; hullEl.setAttribute('aria-label', 'Hull ' + ms.hull + ' percent'); hullEl.classList.toggle('low', ms.hull <= 40); } }
    function head(sc) {
      hullFill = h('i', { style: 'width:' + ms.hull + '%' });
      hullEl = h('span', { class: 'sr-hull' + (ms.hull <= 40 ? ' low' : ''), role: 'img', 'aria-label': 'Hull ' + ms.hull + ' percent' }, hullFill);
      var pips = [1, 2, 3, 4, 5].map(function (k) { return h('i', { class: k <= tier ? 'on' : '' }); });
      var shown = list.filter(function (x) { return x.t !== 'debrief'; }).length;
      return h('div', { class: 'sr-mhead' },
        h('div', { class: 'sr-mrow' }, h('span', { class: 'sr-mrank' }, D().RANKS[tier - 1] + ' · Mission ' + tier), h('button', { class: 'sr-mleave', type: 'button', onclick: leave }, 'Save and leave')),
        h('h2', { class: 'sr-mname' }, m.name),
        h('div', { class: 'sr-mmeters' }, h('span', { class: 'sr-mlab' }, 'Threat'), h('span', { class: 'sr-threat', 'aria-label': 'Threat level ' + tier + ' of 5' }, pips), h('span', { class: 'sr-mlab' }, 'Hull'), hullEl),
        h('div', { class: 'sr-mprog', role: 'img', 'aria-label': 'Mission progress' }, h('i', { style: 'width:' + Math.round(Math.min(ms.i, shown) / shown * 100) + '%' })));
    }
    function show(sc, node, label) {
      stopCur();
      if (sc.mood && SR.audio) SR.audio.mood(sc.mood);
      return env.mount(node, label || null);
    }
    function next() { ms.i++; persist(); run(); }

    /* a line of dialogue */
    function bubble(line) {
      var p = line.split('|'), who = p[0], text = p.slice(1).join('|');
      return h('div', { class: 'sr-bub ' + who }, h('b', null, D().WHO[who] || who), h('span', null, text));
    }
    var fast = env.calm || env.fast;
    function reveal(log, line, cb) {
      if (fast) { var b0 = bubble(line); log.appendChild(b0); b0.scrollIntoView({ block: 'nearest' }); return cb(); }
      var dots = h('div', { class: 'sr-bub typing' }, h('span', null, '●●●')); log.appendChild(dots); dots.scrollIntoView({ block: 'nearest' });
      setTimeout(function () { dots.remove(); var b = bubble(line); log.appendChild(b); b.scrollIntoView({ block: 'nearest' }); if (/^sys\|/.test(line) && SR.audio) snd('pickup'); cb(); }, 420 + Math.min(700, line.length * 6));
    }

    /* ---------- story ---------- */
    function story(sc) {
      var log = h('div', { class: 'sr-log', 'aria-live': 'polite' }), ctl = h('div', { class: 'sr-mctl' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(sc), log, ctl);
      var lines = sc.lines.slice(), idx = 0, chosen = false;
      function step() {
        ctl.innerHTML = '';
        if (idx < lines.length) {
          var b = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Next ▸'); env.rope(b, { red: true });
          b.addEventListener('click', function () { b.disabled = true; reveal(log, lines[idx++], step); });
          ctl.appendChild(b);
        } else if (sc.choice && !chosen) {
          chosen = true;
          ctl.appendChild(h('p', { class: 'sr-choice-q' }, sc.choice.prompt));
          sc.choice.opts.forEach(function (o) {
            var b = h('button', { class: 'sr-btn sr-copt', type: 'button' }, o.t); env.rope(b);
            b.addEventListener('click', function () {
              if (o.perk) ms.perks[o.perk] = (ms.perks[o.perk] || 0) + 1;
              ctl.innerHTML = ''; log.appendChild(bubble('you|' + o.t));
              lines = o.say.slice(); idx = 0; step();
            });
            ctl.appendChild(b);
          });
        } else {
          var c = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Continue'); env.rope(c, { red: true });
          c.addEventListener('click', next); ctl.appendChild(c);
        }
      }
      show(sc, node, ms.i === 0 ? m.name : null).then(function () { lines = sc.lines.slice(); step(); ctl.querySelector('button') && ctl.querySelector('button').click(); });
    }

    /* ---------- maths console ---------- */
    function mathScene(sc) {
      var need = sc.kinds.length, done = 0, hintsLeft = 1 + ms.perks.token, r = null, q = null, answered = false, armorUsed = false;
      var card = h('div', { class: 'sr-mcard' }), intro = h('div', { class: 'sr-log' }), tminus = sc.final ? h('p', { class: 'sr-tminus' }) : null;
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(sc), intro, tminus, card);
      intro.appendChild(bubble(sc.intro && sc.intro[0] ? sc.intro[0] : 'wren|Work these out by hand.'));
      function clock() { if (tminus) { var left = (need - done) * 60; tminus.textContent = 'IMPACT IN T-' + String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0'); tminus.classList.toggle('last', need - done <= 1); } }
      function ask() {
        answered = false; card.innerHTML = ''; clock();
        var kind = sc.kinds[done];
        q = D().make(kind, tier, SR.rng((Math.random() * 4294967295) >>> 0));
        if (env.debug) SR.mission._cur.q = q;
        var inp = h('input', { class: 'sr-input sr-minput', type: 'text', inputmode: q.type === 'time' ? 'text' : 'decimal', autocomplete: 'off', 'aria-label': 'Your answer', placeholder: q.type === 'time' ? 'like 14:35' : 'Answer' });
        var fb = h('div', { class: 'sr-mfb', 'aria-live': 'polite' });
        var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Check'); env.rope(go, { red: true });
        var hint = h('button', { class: 'sr-btn', type: 'button' }, hintsLeft > 0 ? 'Ask Wren (' + hintsLeft + ' free)' : 'Ask Wren (−15 hull)'); env.rope(hint);
        card.appendChild(h('p', { class: 'sr-kicker' }, D().KINDS[kind].label + ' · ' + (done + 1) + ' of ' + need));
        card.appendChild(h('p', { class: 'sr-mq' }, q.text));
        card.appendChild(h('div', { class: 'sr-mans' }, inp, h('span', { class: 'sr-msuf' }, q.suffix ? q.suffix.trim() : '')));
        card.appendChild(h('div', { class: 'sr-row' }, go, hint)); card.appendChild(fb);
        hint.addEventListener('click', function () {
          if (answered) return; ms.hints++;
          if (hintsLeft > 0) hintsLeft--; else setHull(ms.hull - 15);
          fb.innerHTML = ''; fb.appendChild(bubble('wren|Start here: ' + q.working[0]));
          hint.textContent = hintsLeft > 0 ? 'Ask Wren (' + hintsLeft + ' free)' : 'Ask Wren (−15 hull)'; if (ms.hull <= 0) overheat();
        });
        function submit() {
          if (answered || !inp.value.trim()) return;
          if (SR.check(inp.value, q)) {
            answered = true; done++; snd('good'); inp.disabled = true; go.disabled = hint.disabled = true;
            fb.innerHTML = ''; fb.appendChild(h('p', { class: 'sr-mok' }, '✓ ' + D().KINDS[kind].ok)); clock();
            var nb = h('button', { class: 'sr-btn sr-primary', type: 'button' }, done >= need ? 'Carry on' : 'Next ▸'); env.rope(nb, { red: true });
            nb.addEventListener('click', function () { if (done >= need) next(); else ask(); }); fb.appendChild(nb);
          } else {
            answered = true; ms.wrongs++; snd('bad'); inp.disabled = true; go.disabled = hint.disabled = true;
            var free = ms.perks.armor > 0 && !armorUsed; if (free) { ms.perks.armor--; armorUsed = true; } else setHull(ms.hull - 34);
            fb.innerHTML = '';
            fb.appendChild(h('p', { class: 'sr-mbad' }, free ? 'Not quite. The armour took that one.' : 'Not quite. The hull took a hit.'));
            fb.appendChild(h('p', { class: 'sr-label' }, 'How it works'));
            q.working.forEach(function (w) { fb.appendChild(h('p', { class: 'sr-mwork' }, w)); });
            if (ms.hull <= 0) return overheat();
            var again = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Try a fresh one'); env.rope(again, { red: true });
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
        card.appendChild(h('p', null, 'The console overheated. Nobody was hurt. Wren has rolled the ship back to the checkpoint.'));
        var rb = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Retry from the checkpoint'); env.rope(rb, { red: true });
        rb.addEventListener('click', function () { setHull(100); done = 0; hintsLeft = 1 + ms.perks.token; armorUsed = false; ask(); });
        card.appendChild(rb);
      }
      ms.hull = 100;
      show(sc, node).then(function () { setHull(100); ask(); });
    }

    /* ---------- flying ---------- */
    function flightScene(sc) {
      var host = h('div', { class: 'sr-fhost' }), note = h('p', { class: 'sr-sub' });
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(sc), h('p', { class: 'sr-kicker' }, sc.name + ' · ' + (sc.which === 1 ? 'first' : 'second') + ' flight'), host, note);
      if (ms.bonus[sc.id] === undefined) { ms.bonus[sc.id] = ms.perks.shield; ms.perks.shield = 0; }
      function launch() {
        host.innerHTML = '';
        var fails = ms.fails[sc.id] || 0, cfg = Object.assign(SR.flight.config(tier, sc.which), { h: h, title: sc.name, assist: fails >= 3, bonusShield: ms.bonus[sc.id] + Math.min(2, fails), god: !!env.god, fast: env.fastFlight || 1 });
        if (fails) note.textContent = 'Attempt ' + (fails + 1) + '. +' + Math.min(2, fails) + ' shield from Wren' + (fails >= 3 ? '. Assist is on: slower rocks.' : '.');
        var inst = SR.flight.run(host, cfg, function (res) {
          inst.stop();
          if (res.win) next(); else { ms.fails[sc.id] = fails + 1; launch(); }
        });
        cur.stop = inst.stop; if (env.debug) SR.mission._cur.flight = inst;
      }
      show(sc, node).then(launch);
    }

    /* ---------- puzzles ---------- */
    function puzzleScene(sc) {
      var host = h('div', { class: 'sr-fhost' }), intro = h('div', { class: 'sr-log' });
      intro.appendChild(bubble(sc.intro[0]));
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(sc), intro, host);
      show(sc, node).then(function () {
        var inst = SR.puzzle.run(host, { h: h, kind: sc.kind, tier: tier, seed: (Math.random() * 4294967295) >>> 0 }, function () { next(); });
        if (env.debug) SR.mission._cur.puzzle = inst;
      });
    }

    /* ---------- the end ---------- */
    function debrief(sc) {
      var up = tier < 5, rank = D().RANKS[tier - 1], newRank = up ? D().RANKS[tier] : 'Captain';
      S.game.grad = S.game.grad || {}; S.game.grad[tier] = Date.now(); S.game.msn = null; S.game.msnSeen = S.game.msnSeen || {};
      var node = h('div', { class: 'sr-wrap sr-msc' }, head(sc),
        h('p', { class: 'sr-kicker' }, 'Mission complete'),
        h('h2', { class: 'sr-type sr-keep' }, up ? 'Promoted to ' + newRank + '.' : 'Academy complete.'),
        h('section', { class: 'sr-card' },
          h('p', null, m.name + ' is done. ' + (up ? 'Tier ' + (tier + 1) + ' is open, and the next mission will find you when you are ready.' : 'You have mastered every tier.')),
          h('p', { class: 'sr-sub' }, ms.wrongs + ' calculation' + (ms.wrongs === 1 ? '' : 's') + ' went wrong on the way, and each one showed how it works. ' + ms.hints + ' hint' + (ms.hints === 1 ? '' : 's') + ' used.')),
        h('button', { class: 'sr-btn sr-primary', type: 'button', onclick: function () { end(); env.exit(); } }, 'Back to the ship'));
      env.save();
      show(sc, node).then(function () { snd('unlock'); });
    }

    function run() {
      var sc = list[ms.i];
      if (!sc) return debrief(list[list.length - 1]);
      if (sc.t === 'story') story(sc); else if (sc.t === 'math') mathScene(sc); else if (sc.t === 'flight') flightScene(sc);
      else if (sc.t === 'puzzle') puzzleScene(sc); else debrief(sc);
    }
    run();
    return { ms: ms, leave: leave, next: next };
  };
})();
