/* SATs Reasoning Practice: the flying sections of the missions and the simulator.
 * A small top-down shooter in the asteroids family: drag to steer, the ship fires by itself, big rocks break into
 * smaller ones, drones shoot back. A flight is a run of waves (rock field, drone squadron, mixed, meteor storm) and
 * can end with a boss core that changes its attack at half health. Power-ups come from the lesson, not from luck:
 * spread shot, rapid fire, extra shields and nova bombs are earned with clean, certain answers.
 * It is a game for a ten year old: no deaths without a retry, and "assist" slows everything down after a few failures. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var F = SR.flight = {};
  var W = 360, H = 480;

  var WAVE_NAMES = { field: 'Rock field', drones: 'Drone squadron', mixed: 'Crossfire', storm: 'Meteor storm', boss: 'Core' };
  F.WAVE_NAMES = WAVE_NAMES;

  /* split a flight's seconds into waves */
  function plan(kinds, seconds) { var s = Math.round(seconds / kinds.length); return kinds.map(function (k) { return { kind: k, secs: s }; }); }

  /* how each mission tier flies: the ramp from "easy to see" to "keep your head" */
  F.config = function (tier, which) {
    var t = Math.max(1, Math.min(5, tier)), second = which === 2;
    var seconds = [0, 40, 50, 60, 70, 80][t] + (second ? 10 : 0);
    var kinds = [['field', 'drones'], ['field', 'drones'], ['field', 'drones', 'mixed'], ['field', 'drones', 'mixed'], ['field', 'drones', 'storm', 'mixed']][t - 1].slice();
    if (second && kinds.length < 4) kinds.push(t >= 3 ? 'storm' : 'mixed');
    return {
      seconds: seconds, waves: plan(kinds, seconds),
      shield: 3 + (t >= 4 ? 1 : 0),
      rate: [0, .9, .95, 1.05, 1.15, 1.3][t] + (second ? .2 : 0),
      speed: [0, 68, 74, 82, 92, 102][t] + (second ? 8 : 0),
      drones: [0, .08, .1, .15, .2, .25][t] + (second ? .06 : 0),
      boss: second && t >= 3 ? [0, 0, 0, 110, 150, 200][t] : 0,
      tier: t, second: second
    };
  };

  /* the simulator: its own ladder of levels, cleared one at a time. tier sets the pace, level adds waves and the boss */
  F.simConfig = function (level, tier) {
    var lv = Math.max(1, Math.min(8, level || 1)), t = Math.max(1, Math.min(5, tier || 1));
    var kinds = [['field', 'drones'], ['field', 'drones', 'mixed'], ['field', 'drones', 'mixed'], ['field', 'drones', 'mixed'], ['field', 'storm', 'drones', 'mixed'], ['field', 'drones', 'storm', 'mixed'], ['drones', 'storm', 'mixed', 'mixed'], ['storm', 'drones', 'mixed', 'storm']][lv - 1];
    var seconds = 36 + kinds.length * 4;
    return {
      seconds: seconds, waves: plan(kinds, seconds), level: lv,
      shield: 3,
      rate: .65 + t * .08 + lv * .05,
      speed: 58 + t * 6 + lv * 3,
      drones: lv >= 2 ? .06 + lv * .02 : 0,
      boss: lv >= 3 ? 50 + lv * 18 + t * 10 : 0,
      tier: Math.min(5, Math.max(t, Math.ceil(lv / 2)))
    };
  };

  /* what a lesson earned for the next flight. results: [{correct, hinted, dk, inTime, conf}] */
  F.loadout = function (results) {
    var clean = 0, fast = 0, sure = 0;
    (results || []).forEach(function (r) {
      if (!r.correct || r.hinted || r.dk) return;
      clean++; if (r.inTime) fast++; if (r.conf === 3) sure++;
    });
    return { spread: clean >= 3 ? 1 : 0, rapid: fast >= 5 ? 1 : 0, shield: clean >= 8 ? 2 : (clean >= 4 ? 1 : 0), nova: Math.min(3, sure), reroll: Math.min(2, Math.floor(clean / 4)), clean: clean, fast: fast, sure: sure };
  };
  /* the nemesis: the kind of question that beat him most in the lesson becomes the boss.
     fixed is true when he got that kind right, unaided, after the last miss */
  F.nemesis = function (results) {
    var miss = {}, last = {}, top = null;
    (results || []).forEach(function (r, i) {
      if (!r.title) return;
      if (!r.correct || r.dk) { miss[r.title] = (miss[r.title] || 0) + 1; last[r.title] = i; }
    });
    Object.keys(miss).forEach(function (t) { if (!top || miss[t] > miss[top]) top = t; });
    if (!top) return null;
    var fixed = (results || []).some(function (r, i) { return i > last[top] && r.title === top && r.correct && !r.hinted; });
    return { name: top, missed: miss[top], fixed: fixed };
  };
  /* space credits for a flight: a tenth of the score, the gold chips picked up, and a bonus for the core */
  F.credits = function (r) { return Math.round((r.score || 0) / 10) + (r.chips || 0) * 5 + (r.boss ? 40 : 0) + (r.win ? 10 : 0); };
  F.POWERS = [
    { k: 'spread', name: 'Spread shot', how: '3 clean right answers' },
    { k: 'rapid', name: 'Rapid fire', how: '5 clean answers on time' },
    { k: 'shield', name: 'Extra shield', how: '4 clean answers (+2 at 8)' },
    { k: 'nova', name: 'Nova bomb', how: 'one per answer you were certain of and got right' },
    { k: 'reroll', name: 'Card reroll', how: 'one for every 4 clean answers, up to 2' }
  ];
  /* upgrade cards offered after each wave: pick one of three */
  F.CARDS = [
    { k: 'twin', name: 'Twin barrels', text: 'Another straight stream of fire.', max: 2 },
    { k: 'spread', name: 'Wide spread', text: 'Angled shots either side. Level 2 fires four at full strength.', max: 2 },
    { k: 'rapid', name: 'Rapid cycle', text: 'Fire a quarter faster.', max: 3 },
    { k: 'heavy', name: 'Heavy rounds', text: 'Each shot hits harder.', max: 2 },
    { k: 'pierce', name: 'Piercing rounds', text: 'Shots go through the first thing they hit.', max: 1 },
    { k: 'homing', name: 'Seeker missiles', text: 'A missile hunts the nearest enemy.', max: 3 },
    { k: 'wing', name: 'Wingman', text: 'A drone flies with you and fires.', max: 2 },
    { k: 'cell', name: 'Shield cell', text: '+1 shield, and one repaired.', max: 3 },
    { k: 'repair', name: 'Field repair', text: 'Shields back to full.', max: 99, need: 'hurt' },
    { k: 'nova', name: 'Nova charge', text: '+1 nova bomb.', max: 9 },
    { k: 'magnet', name: 'Magnet', text: 'Credits and shields fly to you.', max: 1 }
  ];
  /* a few symbols from the topic, carried on the nemesis's armour plates */
  function glyphs(name) {
    var n = String(name || '').toLowerCase();
    if (/fraction|half|quarter/.test(n)) return ['½', '¾', '⅜', '⅔', '⅕', '⅞'];
    if (/percent/.test(n)) return ['%', '25%', '10%', '50%'];
    if (/time|clock|minute|hour|timetable/.test(n)) return [':', '12', '60', '24'];
    if (/money|change|£|price|cost/.test(n)) return ['£', 'p', '£5', '£1'];
    if (/angle|triangle|shape/.test(n)) return ['°', '90°', '180°', '360°'];
    if (/area|perimeter|volume/.test(n)) return ['m²', 'cm', '×', 'm'];
    if (/ratio|proportion|scale/.test(n)) return [':', '1:3', '2:5', '×'];
    if (/mean|average|chart|graph|table/.test(n)) return ['x̄', 'Σ', '÷', '%'];
    if (/decimal|place value|digit|round/.test(n)) return ['.', '0.1', '10', '1000'];
    return ['×', '÷', '+', '−', '='];
  }
  F.glyphs = glyphs;

  /* ---------- the flight ----------
   * Built on how vertical shooters are usually made fair and skilful, rather than on vibes:
   *  - relative drag with a top speed: the ship follows the finger's movement, not its position, so the finger
   *    never covers the ship and sweeping wildly cannot keep up with the bullets
   *  - a small hitbox (a dot at the centre of the ship) against bullets, and a graze bonus for bullets that pass close
   *  - enemies that take several hits and flash when hit, so he has to commit to a target
   *  - every attack is telegraphed (a glow, a warning line) and bullets are slower than the ship
   *  - a short freeze and shake on big kills, layered explosions
   *  - between waves, a choice of three upgrade cards; the lesson sets the starting kit and the rerolls */
  F.run = function (host, cfg, done) {
    var h = cfg.h, kit = cfg.loadout || {}, nem = cfg.nemesis || null;
    var assist = !!cfg.assist, base = assist ? .72 : 1, slow = base, T = cfg.tier || 1;
    /* rank, as shoot-'em-ups call it: every stretch flown without a hit, the enemies fire faster and their shots fly quicker. A hit eases it back. */
    var RANK_STEP = 7, RANK_MAX = 6;
    var waves = cfg.waves && cfg.waves.length ? cfg.waves : [{ kind: 'field', secs: cfg.seconds || 40 }];
    var bossHP = cfg.boss || (nem ? 40 + T * 14 : 0);
    var total = waves.reduce(function (a, w) { return a + w.secs; }, 0);
    var auto = !!cfg.god || (cfg.fast || 1) > 1;           /* tests and the god flag pick cards by themselves */
    var wrap = h('div', { class: 'sr-flight' });
    var cv = h('canvas', { class: 'sr-flight-cv', width: 10, height: 10, 'aria-label': 'Flying game. Drag anywhere to steer your ship.', role: 'img' });
    var msg = h('div', { class: 'sr-flight-msg' });
    var nova = h('button', { class: 'sr-nova', type: 'button', 'aria-label': 'Nova bomb' });
    wrap.appendChild(cv); wrap.appendChild(nova); wrap.appendChild(msg); host.appendChild(wrap);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      var w = Math.min(wrap.clientWidth || 360, 520); cv.style.width = w + 'px'; cv.style.height = Math.round(w * H / W) + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    }
    size(); window.addEventListener('resize', size);
    /* one soft glow, drawn once and stamped many times: far cheaper on an iPad than shadowBlur */
    var glow = document.createElement('canvas'); glow.width = glow.height = 64;
    (function () { var g = glow.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.25, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); })();
    var tints = {};
    function tinted(col) {
      if (tints[col]) return tints[col];
      var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
      g.drawImage(glow, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 64, 64);
      return (tints[col] = c);
    }
    function stamp(col, x, y, r, a) { ctx.globalAlpha = a === undefined ? 1 : a; ctx.drawImage(tinted(col), x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; }

    var st, raf = 0, last = 0, running = false, over = false, keys = {}, drag = null, snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function lvl(k) { return st.up[k] || 0; }
    function reset() {
      var sh = cfg.shield + (cfg.bonusShield || 0) + (kit.shield || 0);
      st = { t: 0, shield: sh, maxShield: sh, x: W / 2, y: H - 70, tx: W / 2, ty: H - 70, inv: 0, fire: 0, miss: 0, score: 0, chips: 0,
        rocks: [], shots: [], bad: [], foes: [], ups: [], fx: [], txt: [], stars: [], beams: [], shake: 0, stop: 0, spawn: 1, sq: 1.5, boss: null, cd: 3.2,
        wave: 0, wt: 0, banner: 0, combo: 0, comboT: 0, best: 0, nova: kit.nova || 0, flash: 0, kills: 0, grazes: 0, paused: false, picks: [],
        rerolls: kit.reroll || 0, up: { spread: kit.spread ? 1 : 0, rapid: kit.rapid ? 1 : 0 }, calm: 0, rank: 0 };
      for (var i = 0; i < 46; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(.3, 1) });
      showNova();
    }
    function wave() { return waves[Math.min(st.wave, waves.length - 1)]; }
    function bossTime() { return st.wave >= waves.length && bossHP; }

    /* ---------- explosions: flash, fireball, sparks, smoke, debris and a shockwave ---------- */
    function explode(x, y, sz, col) {
      sz = sz || 1; col = col || '#ff7a3a';
      if (st.fx.length > 900) st.fx.splice(0, 200);
      st.fx.push({ k: 'flash', x: x, y: y, r: 14 + sz * 16, t: 0, life: .12 + sz * .03 });
      st.fx.push({ k: 'ring', x: x, y: y, r: 16 + sz * 22, t: 0, life: .32 + sz * .06 });
      var i, a, sp;
      for (i = 0; i < 4 + sz * 5; i++) { a = rnd(0, 6.283); sp = rnd(20, 60 + sz * 30); st.fx.push({ k: 'fire', x: x + rnd(-4, 4) * sz, y: y + rnd(-4, 4) * sz, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rnd(5, 8 + sz * 4), t: 0, life: rnd(.25, .45 + sz * .1), c: col }); }
      for (i = 0; i < 6 + sz * 8; i++) { a = rnd(0, 6.283); sp = rnd(120, 220 + sz * 60); st.fx.push({ k: 'spark', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: rnd(.2, .45) }); }
      for (i = 0; i < 2 + sz * 2; i++) { a = rnd(0, 6.283); sp = rnd(10, 30); st.fx.push({ k: 'smoke', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 8, r: rnd(6, 10 + sz * 3), t: 0, life: rnd(.7, 1.2 + sz * .2) }); }
      if (sz >= 2) for (i = 0; i < sz * 3; i++) { a = rnd(0, 6.283); sp = rnd(60, 150); st.fx.push({ k: 'debris', x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a: rnd(0, 6), va: rnd(-8, 8), s: rnd(2, 3 + sz), t: 0, life: rnd(.6, 1.1) }); }
      if (sz >= 2) { st.shake = Math.max(st.shake, .12 + sz * .06); st.stop = Math.max(st.stop, sz >= 3 ? .07 : .035); }
    }
    function chip(x, y) { st.fx.push({ k: 'spark', x: x, y: y, vx: rnd(-80, 80), vy: rnd(-120, -40), t: 0, life: .18 }); st.fx.push({ k: 'flash', x: x, y: y, r: 7, t: 0, life: .06 }); }

    /* ---------- score: a combo for quick kills in a row, broken by a hit ---------- */
    function award(pts, x, y) {
      st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.8; st.best = Math.max(st.best, st.combo); st.kills++;
      var mult = Math.min(4, 1 + Math.floor(st.combo / 6)), p = pts * mult;
      st.score += p; st.txt.push({ x: x, y: y, s: '+' + p, t: 0, life: .8, c: mult > 1 ? '#f1c14b' : '#e8eef5' });
    }
    function hurt() {
      if (st.inv > 0 || cfg.god || over) return;
      st.calm = Math.max(0, st.calm - RANK_STEP * 2.5); st.shield--; st.inv = 1.6; st.shake = .4; st.stop = .09; st.combo = 0; st.comboT = 0; snd('hit'); explode(st.x, st.y, 2, '#ff4a3a');
      st.bad.forEach(function (b) { if (Math.hypot(b.x - st.x, b.y - st.y) < 70) b.dead = true; });   /* a little room to breathe */
      if (st.shield <= 0) end(false);
    }
    function drop(x, y, rate) {
      if (st.shield < st.maxShield && Math.random() < rate * .5) st.ups.push({ x: x, y: y, vy: 50, k: 'shield' });
      else if (Math.random() < rate) st.ups.push({ x: x, y: y, vy: 55, k: 'chip' });
    }

    /* ---------- the enemies ---------- */
    function rock(x, y, size, vx, vy) { var r = size === 3 ? 28 : (size === 2 ? 17 : 9); return { x: x, y: y, size: size, r: r, vx: vx, vy: vy, a: rnd(0, 6), va: rnd(-1.4, 1.4), rk: SR.ship.makeRock(r, rnd), hp: [0, 1, 3, 6][size], hit: 0 }; }
    function foe(k, x, y, o) {
      var base = { drone: 3, gun: 14 + T * 3, lancer: 9 + T * 2, mine: 3 }[k];
      return Object.assign({ k: k, x: x, y: y, t: rnd(0, 6), hp: base, max: base, hit: 0, fire: 1.4, charge: 0, r: { drone: 13, gun: 20, lancer: 16, mine: 11 }[k] }, o || {});
    }
    function aimed(x, y, sp, spread, n, col) {
      var a0 = Math.atan2(st.y - y, st.x - x);
      sp *= 1.3; for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * spread; st.bad.push({ x: x, y: y, vx: Math.cos(a) * sp * slow, vy: Math.sin(a) * sp * slow, r: 4.5, c: col || '#ff6a4a' }); }
    }
    function ring(x, y, n, sp, off, col) { sp *= 1.2; for (var i = 0; i < n; i++) { var a = off + i * 6.283 / n; st.bad.push({ x: x, y: y, vx: Math.cos(a) * sp * slow, vy: Math.sin(a) * sp * slow, r: 4, c: col || '#ffb03a' }); } }
    function killRock(r) {
      explode(r.x, r.y, r.size, '#d9a066'); snd('boom'); award(r.size * 10, r.x, r.y);
      if (r.size > 1) for (var i = 0; i < 2; i++) st.rocks.push(rock(r.x, r.y, r.size - 1, r.vx + (i ? 45 : -45) + rnd(-15, 15), Math.max(30, r.vy * .9) + rnd(0, 20)));
      else drop(r.x, r.y, .06);
    }
    function killFoe(f) {
      if (f.dead) return; f.dead = true; snd('boom');
      var pts = { drone: 25, gun: 120, lancer: 80, mine: 15 }[f.k];
      award(pts, f.x, f.y); explode(f.x, f.y, f.k === 'gun' ? 3 : (f.k === 'lancer' ? 2 : 1), f.k === 'mine' ? '#ffd24a' : '#ff6a3a');
      if (f.k === 'mine') {   /* a mine bursts into a ring, and the blast takes out anything close */
        ring(f.x, f.y, 8 + T, 70, rnd(0, 1));
        st.foes.forEach(function (o) { if (!o.dead && o !== f && Math.hypot(o.x - f.x, o.y - f.y) < 60) { o.hp -= 4; o.hit = .08; if (o.hp <= 0) killFoe(o); } });
        st.rocks.forEach(function (r) { if (!r.dead && Math.hypot(r.x - f.x, r.y - f.y) < 60) { r.dead = true; killRock(r); } });
      }
      drop(f.x, f.y, f.k === 'gun' ? .9 : (f.k === 'lancer' ? .5 : .18));
    }
    function damage(o, d, x, y) {
      o.hp -= d; o.hit = .07; chip(x, y);
      if (o.hp <= 0) { if (o.rk) { o.dead = true; killRock(o); } else killFoe(o); return true; }
      return false;
    }

    /* the waves: each kind has its own mix, and the tier sets how hard they press */
    function spawnWave(dt) {
      var k = wave().kind, rate = cfg.rate * (assist ? .8 : 1) * (1 + .06 * st.rank);
      st.spawn -= dt; st.sq -= dt;
      if (k === 'drones' && st.sq <= 0) {
        /* a squadron flies in along a curve, each drone glowing before it fires one aimed shot */
        st.sq = (T >= 4 ? 3.4 : 4.2) / rate;
        var n = T >= 3 ? 5 : 4, side = Math.random() < .5 ? -1 : 1, x0 = side < 0 ? -20 : W + 20;
        for (var i = 0; i < n; i++) st.foes.push(foe('drone', x0, 40 + i * 6, { path: 'swoop', side: side, delay: i * .32, t: -i * .32, fire: 1.2 + i * .25 }));
        if (T >= 2 && Math.random() < (T >= 3 ? .5 : .3)) st.foes.push(foe('gun', rnd(80, W - 80), -30, { hold: rnd(70, 130) }));
      }
      if (st.spawn > 0) return;
      if (k === 'storm') {
        st.spawn = .34 / rate * rnd(.6, 1.4);
        st.rocks.push(rock(rnd(10, W - 10), -20, Math.random() < .3 ? 2 : 1, rnd(20, 60), cfg.speed * slow * rnd(1.3, 1.8)));
        if (T >= 2 && Math.random() < .06) st.foes.push(foe('mine', rnd(40, W - 40), -16, { vy: 40 }));
        return;
      }
      if (k === 'mixed') {
        st.spawn = 1.5 / rate * rnd(.7, 1.3);
        var roll = Math.random(), guns = st.foes.filter(function (f) { return f.k === 'gun' || f.k === 'lancer'; }).length;
        if (roll < .3 && guns < 2) st.foes.push(foe('gun', rnd(70, W - 70), -30, { hold: rnd(60, 140) }));
        else if (roll < .5 && guns < 2 && T >= 2) st.foes.push(foe('lancer', rnd(40, W - 40), -24, { hold: rnd(50, 100) }));
        else if (roll < .65) st.foes.push(foe('mine', rnd(40, W - 40), -16, { vy: 45 }));
        else st.rocks.push(slant(Math.random() < .45 ? 3 : 2));
        return;
      }
      /* the rock field: some rocks on a line for where the ship is, slanting in from the side */
      st.spawn = 1 / rate * rnd(.6, 1.4);
      if (k === 'field' && Math.random() < .05 + .05 * T) st.foes.push(foe('mine', rnd(40, W - 40), -16, { vy: 42 }));
      else st.rocks.push(slant(Math.random() < .45 ? 3 : 2));
    }
    function slant(size) {
      var vy = cfg.speed * slow * rnd(.75, 1.3), x0 = rnd(20, W - 20), vx = rnd(-22, 22);
      if (Math.random() < [0, .42, .42, .44, .46, .5][T]) {
        x0 = st.x + (Math.random() < .5 ? -1 : 1) * rnd(110, 170); if (x0 < 20 || x0 > W - 20) x0 = 2 * st.x - x0;
        x0 = Math.max(20, Math.min(W - 20, x0)); vx = Math.max(-110, Math.min(110, (st.x - x0) * vy / (st.y + 34)));
      }
      return rock(x0, -34, size, vx, vy);
    }
    function moveFoes(dt) {
      st.foes.forEach(function (f) {
        f.t += dt; f.hit = Math.max(0, f.hit - dt);
        if (f.k === 'drone' && f.path === 'drop') {
          f.y += (f.vy || 40) * slow * dt; f.x += Math.sin(f.t * 1.5) * 40 * f.side * dt; f.fire -= dt;
          if (f.fire < .45 && f.fire > 0) f.charge = 1 - f.fire / .45;
          if (f.fire <= 0) { f.fire = 1.9 / slow; f.charge = 0; if (f.y < H - 160) aimed(f.x, f.y, 110, 0, 1); }
        } else if (f.k === 'drone') {
          if (f.t < 0) return;
          var u = f.t * .55 * slow; f.x = f.side < 0 ? -20 + u * (W + 40) : W + 20 - u * (W + 40); f.y = 50 + Math.sin(u * 3.1) * 90 + u * 60;
          if (u > 1.05) f.dead = true;
          f.fire -= dt;
          if (f.fire < .45 && f.fire > 0) f.charge = 1 - f.fire / .45;
          if (f.fire <= 0) { f.fire = (T >= 4 ? 1.6 : 2.1) / slow; f.charge = 0; if (f.y > 10 && f.y < H - 160) aimed(f.x, f.y, 105 + T * 8, 0, 1); }
        } else if (f.k === 'gun') {
          /* a gunship drops in, holds, charges, then fires a fan at the ship, and leaves after a while */
          if (f.y < f.hold && f.t < 9) f.y += 60 * slow * dt; else if (f.t >= 9) f.y -= 50 * dt;
          f.x += Math.sin(f.t * .8) * 22 * dt;
          if (f.y < -40 && f.t > 9) f.dead = true;
          f.fire -= dt;
          if (f.fire < .55 && f.fire > 0) f.charge = 1 - f.fire / .55;
          if (f.fire <= 0 && f.t < 9) { f.fire = (T >= 4 ? 1.5 : 1.9) / slow; f.charge = 0; aimed(f.x, f.y + 14, 95 + T * 8, .24, T >= 3 ? 5 : 3); snd('laser'); }
        } else if (f.k === 'lancer') {
          /* a lancer lines up over the ship, draws a warning line, then fires a beam straight down */
          if (f.y < f.hold) f.y += 70 * slow * dt;
          if (!f.beam) f.x += Math.max(-70, Math.min(70, (st.x - f.x) * 1.4)) * slow * dt;
          f.fire -= dt;
          if (f.fire <= 0 && !f.beam) { f.beam = { t: 0, warn: 1.0 / slow, on: .5 }; }
          if (f.beam) { f.beam.t += dt; if (f.beam.t > f.beam.warn + f.beam.on) { f.beam = null; f.fire = 3.2 / slow; } }
          if (f.t > 14) f.y -= 80 * dt; if (f.y < -40 && f.t > 14) f.dead = true;
        } else if (f.k === 'mine') {
          f.y += (f.vy || 40) * slow * dt; f.x += Math.sin(f.t * 1.3) * 14 * dt;
          if (f.y > H * .72 && !f.armed) { f.armed = .9; }
          if (f.armed) { f.armed -= dt; f.charge = 1 - Math.max(0, f.armed) / .9; if (f.armed <= 0) { f.hp = 0; killFoe(f); } }
        }
      });
    }

    /* ---------- the nemesis: armour plates around a core; shots chip the plates off one by one ---------- */
    function makeBoss() {
      var g = glyphs(nem && nem.name), plates = [], n = 8, per = Math.max(2, Math.round(bossHP * .07));
      for (var i = 0; i < n; i++) plates.push({ a: i * 6.283 / n, hp: per, max: per, g: g[i % g.length], hit: 0 });
      var core = Math.max(6, bossHP - per * n);
      return { x: W / 2, y: -90, hp: core, max: core, plates: plates, plateMax: per * n, t: 0, fire: 2.5, ang: 0, rot: 0, phase: 1, minion: 5, name: nem ? nem.name : 'The core', laser: null, dying: 0 };
    }
    function bossLeft(B) { return B.hp + B.plates.reduce(function (a, p) { return a + Math.max(0, p.hp); }, 0); }
    function bossFrac(B) { return bossLeft(B) / (B.max + B.plateMax); }
    function hitBoss(B, d, x, y) {
      if (B.dying) return;
      var ang = Math.atan2(y - B.y, x - B.x) - B.rot, best = null, bd = 9;
      B.plates.forEach(function (p) { if (p.hp <= 0) return; var dd = Math.abs(Math.atan2(Math.sin(ang - p.a), Math.cos(ang - p.a))); if (dd < .45 && dd < bd) { bd = dd; best = p; } });
      if (best) {
        best.hp -= d; best.hit = .07; chip(x, y);
        if (best.hp <= 0) { var px = B.x + Math.cos(best.a + B.rot) * 46, py = B.y + Math.sin(best.a + B.rot) * 46; explode(px, py, 3, '#ff8a3a'); snd('boom'); award(60, px, py); st.txt.push({ x: px, y: py - 14, s: best.g, t: 0, life: 1.2, c: '#ffd9a0', big: 1 }); }
      } else { B.hp -= d; B.hit = .07; chip(x, y); }
      if (bossLeft(B) <= 0 || B.hp <= 0) { B.hp = 0; B.dying = 2.4; st.bad = []; snd('boom'); st.shake = .6; }
    }
    function bossUpdate(B, dt) {
      B.t += dt; B.hit = Math.max(0, (B.hit || 0) - dt); B.plates.forEach(function (p) { p.hit = Math.max(0, p.hit - dt); });
      if (B.dying) {
        /* the long death: chained blasts across the body, then one huge one */
        B.dying -= dt; B.rot += dt * 2; B.y += 8 * dt;
        if (Math.random() < dt * 14) explode(B.x + rnd(-50, 50), B.y + rnd(-50, 50), Math.random() < .3 ? 3 : 2, Math.random() < .5 ? '#ff7a3a' : '#ffd24a');
        if (B.dying <= 0) {
          explode(B.x, B.y, 6, '#ffe0a0'); explode(B.x - 30, B.y + 10, 4); explode(B.x + 30, B.y - 10, 4);
          st.flash = .8; st.shake = .9; st.stop = .16; award(300, B.x, B.y); st.bossDown = true; st.boss = null;
          st.banner = 2.2; st.bannerText = (B.name + ': broken').slice(0, 34);
          st.endIn = 2.2;
        }
        return;
      }
      B.y = Math.min(128, B.y + 55 * dt); B.x = W / 2 + Math.sin(B.t * .6) * 90; B.rot += dt * (.35 + B.phase * .25); B.ang += dt * (B.phase >= 2 ? .9 : .4);
      var fr = bossFrac(B), ph = fr > .66 ? 1 : (fr > .33 ? 2 : 3);
      if (ph !== B.phase) { B.phase = ph; B.fire = 1.4; st.banner = 1.4; st.bannerText = ph === 2 ? 'It is cracking' : 'One last push'; explode(B.x, B.y, 4); snd('boom'); }
      B.fire -= dt;
      if (B.fire < .5 && B.fire > 0) B.charge = 1 - B.fire / .5; else B.charge = 0;
      if (B.fire <= 0 && B.y > 60) {
        var f5 = T >= 5 ? .78 : 1;
        if (B.phase === 1) { B.fire = 1.9 * f5 / slow; aimed(B.x, B.y + 30, 100 + T * 6, .3, 3); }
        else if (B.phase === 2) { B.fire = 1.15 * f5 / slow; for (var j = 0; j < 6; j++) { var a3 = B.ang + j * 1.047; st.bad.push({ x: B.x, y: B.y, vx: Math.cos(a3) * 85 * slow, vy: Math.sin(a3) * 85 * slow + 24, r: 4.5, c: '#ff8a5a' }); } if (Math.random() < .4) aimed(B.x, B.y, 110, 0, 1); }
        else { B.fire = 1.5 * f5 / slow; ring(B.x, B.y, 12 + T, 80, B.ang, '#ff5a3a'); aimed(B.x, B.y, 120, .2, 3); }
      }
      if (B.phase === 3) {
        B.minion -= dt;
        if (B.minion <= 0) { B.minion = 7 / slow; [-1, 1].forEach(function (s) { st.foes.push(foe('drone', B.x + s * 40, B.y, { path: 'drop', vy: 40, side: s, fire: 1.6 })); }); }
        if (!B.laser && T >= 3 && Math.random() < dt * .25) B.laser = { x: st.x, t: 0, warn: 1.1 / slow, on: .55 };
      }
      if (B.laser) { B.laser.t += dt; if (B.laser.t > B.laser.warn + B.laser.on) B.laser = null; }
    }

    /* ---------- the cards: after each wave, pick one of three ---------- */
    function eligible() {
      return F.CARDS.filter(function (c) {
        if (lvl(c.k) >= c.max) return false;
        if (c.need === 'hurt' && st.shield >= st.maxShield) return false;
        return true;
      });
    }
    function deal() { var pool = eligible().slice(), out = []; while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out; }
    function take(c) {
      st.up[c.k] = lvl(c.k) + 1; st.picks.push(c.k); snd('unlock');
      if (c.k === 'cell') { st.maxShield++; st.shield = Math.min(st.maxShield, st.shield + 1); }
      if (c.k === 'repair') st.shield = st.maxShield;
      if (c.k === 'nova') { st.nova++; showNova(); }
    }
    function offer(after) {
      st.paused = true; snd('select');
      var hand = deal();
      if (!hand.length) { st.paused = false; after(); return; }
      if (auto) { setTimeout(function () { take(hand[0]); st.paused = false; after(); }, 30); return; }
      function render() {
        msg.innerHTML = ''; msg.classList.add('on', 'sr-cardmsg');
        msg.appendChild(h('p', { class: 'sr-kicker' }, 'Wave ' + st.wave + ' clear'));
        msg.appendChild(h('p', null, 'Choose an upgrade.'));
        var row = h('div', { class: 'sr-upcards' });
        hand.forEach(function (c) {
          var lv = lvl(c.k), b = h('button', { class: 'sr-upcard', type: 'button' },
            h('span', { class: 'sr-upn' }, c.name), h('span', { class: 'sr-upt' }, c.text),
            c.max > 1 && c.max < 9 ? h('span', { class: 'sr-uplv' }, Array.apply(null, Array(c.max)).map(function (_, i) { return h('i', { class: i < lv ? 'on' : (i === lv ? 'nx' : '') }); })) : null);
          b.addEventListener('click', function () { take(c); msg.classList.remove('on', 'sr-cardmsg'); msg.innerHTML = ''; st.paused = false; last = performance.now(); after(); });
          row.appendChild(b);
        });
        msg.appendChild(row);
        if (st.rerolls > 0) {
          var rr = h('button', { class: 'sr-btn sr-reroll', type: 'button' }, 'Reroll · ' + st.rerolls + ' left from your lesson');
          rr.addEventListener('click', function () { st.rerolls--; hand = deal(); snd('select'); render(); });
          msg.appendChild(rr);
        }
        if (bossTime() && nem) msg.appendChild(h('p', { class: 'sr-fnem' }, nemLine()));
      }
      render();
    }
    function nemLine() {
      if (!nem) return '';
      return 'Next: ' + nem.name + '. ' + (nem.missed > 1 ? 'It caught you ' + nem.missed + ' times today. ' : 'It caught you out today. ') + (nem.fixed ? 'Then you came back and got it right. Now break it.' : 'You have not cracked it yet. Every hit counts.');
    }
    function nextWave() {
      st.wave++; st.wt = 0;
      var go = function () {
        if (st.wave < waves.length) { st.banner = 1.8; st.bannerText = 'Wave ' + (st.wave + 1) + ' · ' + WAVE_NAMES[wave().kind]; snd('select'); }
        else if (bossHP) { st.banner = 2.6; st.bannerText = nem ? 'Nemesis · ' + nem.name : 'Warning · core inbound'; st.boss = makeBoss(); snd('fail'); }
        else end(true);
      };
      if (st.wave < waves.length || bossHP) offer(go); else go();
    }

    /* ---------- one step of the game ---------- */
    function update(dt) {
      if (st.paused) return;
      if (st.stop > 0) { st.stop -= dt; return; }     /* hit-stop: a frozen beat on a big hit */
      st.t += dt;
      if (!st.paused) {
        st.calm += dt;
        var rk = Math.min(RANK_MAX, Math.floor(st.calm / RANK_STEP));
        if (rk > st.rank) { st.txt.push({ x: W / 2, y: 92, s: 'THREAT UP', t: 0, life: 1.1, c: '#ff8a5a', big: 1 }); }
        st.rank = rk; slow = base * (1 + .08 * st.rank);
      }
      st.inv = Math.max(0, st.inv - dt); st.shake = Math.max(0, st.shake - dt); st.flash = Math.max(0, st.flash - dt);
      st.comboT = Math.max(0, st.comboT - dt); if (!st.comboT) st.combo = 0;
      if (st.endIn !== undefined) { st.endIn -= dt; if (st.endIn <= 0) { end(true); return; } }
      /* steering: the ship chases its target at a top speed, so it cannot teleport */
      var vmax = 330 * (assist ? .92 : 1), kx = 0, ky = 0;
      if (keys.ArrowLeft || keys.a) kx -= 1; if (keys.ArrowRight || keys.d) kx += 1; if (keys.ArrowUp || keys.w) ky -= 1; if (keys.ArrowDown || keys.s) ky += 1;
      if (kx || ky) { st.tx = st.x + kx * 40; st.ty = st.y + ky * 40; }
      st.tx = Math.max(14, Math.min(W - 14, st.tx)); st.ty = Math.max(60, Math.min(H - 18, st.ty));
      var ex = st.tx - st.x, ey = st.ty - st.y, dist = Math.hypot(ex, ey), stepd = Math.min(dist, vmax * dt);
      if (dist > .01) { st.x += ex / dist * stepd; st.y += ey / dist * stepd; }
      st.speed = stepd / Math.max(dt, 1e-4);
      /* guns: straight streams, angled spread, missiles and the wingmen */
      st.fire -= dt;
      if (st.fire <= 0) {
        st.fire = .21 / (1 + .25 * lvl('rapid'));
        var dmg = 1 + lvl('heavy'), streams = 1 + lvl('twin'), pierce = lvl('pierce');
        for (var i = 0; i < streams; i++) { var off = (i - (streams - 1) / 2) * 8; st.shots.push({ x: st.x + off, y: st.y - 12, vx: 0, vy: -560, d: dmg, p: pierce }); }
        /* spread from the lesson starts as two thin side shots at half strength; the card makes it full and wider */
        if (lvl('spread')) { var full = lvl('spread') >= 2, fan = full ? [-1, -.5, .5, 1] : [-1, 1]; fan.forEach(function (s) { st.shots.push({ x: st.x + s * 6, y: st.y - 8, vx: s * (full ? 160 : 110), vy: -520, d: full ? dmg : dmg * .5, p: pierce, thin: !full }); }); }
        if (st.wing) st.wing.forEach(function (w) { st.shots.push({ x: w.x, y: w.y - 8, vx: 0, vy: -540, d: 1, p: 0 }); });
        if (((st.t * 5) | 0) % 3 === 0) snd('laser');
      }
      if (lvl('homing')) { st.miss -= dt; if (st.miss <= 0) { st.miss = 1.5 / lvl('homing'); st.shots.push({ x: st.x, y: st.y, vx: rnd(-60, 60), vy: -200, d: 3, p: 0, homing: 1 }); } }
      if (lvl('wing')) {
        var n = lvl('wing'); st.wing = [];
        for (var wi = 0; wi < n; wi++) { var side = n === 1 ? -1 : (wi ? 1 : -1); st.wing.push({ x: st.x + side * 30 + Math.sin(st.t * 3 + wi) * 3, y: st.y + 10 }); }
      }
      var B = st.boss;
      st.shots.forEach(function (s) {
        if (s.homing) {
          var tgt = null, bd = 1e9;
          st.foes.concat(st.rocks).forEach(function (o) { if (o.dead || o.t < 0) return; var d = Math.hypot(o.x - s.x, o.y - s.y); if (d < bd) { bd = d; tgt = o; } });
          if (!tgt && B && !B.dying) tgt = B;
          if (tgt) { var a = Math.atan2(tgt.y - s.y, tgt.x - s.x), sp = 320; s.vx += (Math.cos(a) * sp - s.vx) * Math.min(1, dt * 4); s.vy += (Math.sin(a) * sp - s.vy) * Math.min(1, dt * 4); }
          if (Math.random() < .5) st.fx.push({ k: 'smoke', x: s.x, y: s.y, vx: 0, vy: 0, r: 3, t: 0, life: .35 });
        }
        s.x += s.vx * dt; s.y += s.vy * dt;
      });
      st.shots = st.shots.filter(function (s) { return s.y > -14 && s.y < H + 14 && s.x > -14 && s.x < W + 14; });
      /* the wave clock: a wave lasts its time, then waits until its gunships and lancers are dealt with */
      st.cd -= dt; st.banner = Math.max(0, st.banner - dt);
      if (st.cd <= 0 && !st.banner && !bossTime()) {
        st.wt += dt;
        if (st.wt < wave().secs) spawnWave(dt);
        else {
          var big = st.foes.filter(function (f) { return !f.dead && (f.k === 'gun' || f.k === 'lancer'); }).length;
          if (!big || st.wt > wave().secs + 7) { st.wt = wave().secs; nextWave(); if (st.paused) return; }
        }
      }
      if (B) bossUpdate(B, dt); B = st.boss;
      st.rocks.forEach(function (r) { r.hit = Math.max(0, r.hit - dt); r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; if (r.x < r.r) r.vx = Math.abs(r.vx); if (r.x > W - r.r) r.vx = -Math.abs(r.vx); });
      moveFoes(dt);
      st.bad.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; });
      st.ups.forEach(function (u) {
        if (lvl('magnet')) { var a = Math.atan2(st.y - u.y, st.x - u.x); u.x += Math.cos(a) * 220 * dt; u.y += Math.sin(a) * 220 * dt; } else u.y += u.vy * dt;
      });
      /* shots land */
      st.shots.forEach(function (s) {
        if (s.dead) return;
        function land(o, r) { if (s.dead || o.dead || (o.t !== undefined && o.t < 0)) return; if (Math.abs(s.x - o.x) < r + 3 && Math.abs(s.y - o.y) < r + 4) { if (s.hitOne === o) return; damage(o, s.d, s.x, s.y); if (s.p > 0 && !s.hitOne) s.hitOne = o; else s.dead = true; } }
        st.rocks.forEach(function (r) { land(r, r.r); });
        st.foes.forEach(function (f) { land(f, f.r); });
        if (B && !s.dead && Math.hypot(s.x - B.x, s.y - B.y) < 56) { s.dead = true; hitBoss(B, s.d, s.x, s.y); }
      });
      st.shots = st.shots.filter(function (s) { return !s.dead; });
      st.rocks = st.rocks.filter(function (r) { return !r.dead && r.y < H + 50; });
      st.foes = st.foes.filter(function (f) { return !f.dead && f.y < H + 40; });
      if (over) return;
      /* the ship: bullets use the small hitbox, bodies and beams a slightly bigger one; a near miss is a graze */
      var HB = 3.6;
      st.bad.forEach(function (b) {
        var d = Math.hypot(b.x - st.x, b.y - st.y);
        if (d < HB + b.r) { b.dead = true; hurt(); }
        else if (d < 18 && !b.grazed && st.inv <= 0) { b.grazed = true; st.grazes++; st.score += 5; st.fx.push({ k: 'spark', x: (b.x + st.x) / 2, y: (b.y + st.y) / 2, vx: rnd(-60, 60), vy: rnd(-60, 60), t: 0, life: .2 }); if (st.grazes % 5 === 0) st.txt.push({ x: st.x, y: st.y - 30, s: 'graze', t: 0, life: .6, c: '#7fd6ff' }); }
      });
      st.rocks.forEach(function (r) { if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r * .85 + 6) { r.dead = true; explode(r.x, r.y, r.size, '#d9a066'); hurt(); } });
      st.foes.forEach(function (f) { if (!f.dead && f.t >= 0 && Math.hypot(f.x - st.x, f.y - st.y) < f.r + 6) { if (f.k === 'gun') hurt(); else { f.hp = 0; killFoe(f); hurt(); } } });
      st.foes.forEach(function (f) { if (f.beam && f.beam.t > f.beam.warn && Math.abs(st.x - f.x) < 9 && st.y > f.y) hurt(); });
      if (B && B.laser && B.laser.t > B.laser.warn && Math.abs(st.x - B.laser.x) < 11) hurt();
      if (B && !B.dying && Math.hypot(B.x - st.x, B.y - st.y) < 40) hurt();
      st.bad = st.bad.filter(function (b) { return !b.dead && b.y < H + 20 && b.y > -30 && b.x > -30 && b.x < W + 30; });
      st.ups.forEach(function (u) {
        if (Math.hypot(u.x - st.x, u.y - st.y) < 22) {
          u.dead = true; snd('pickup');
          if (u.k === 'chip') { st.chips++; st.txt.push({ x: u.x, y: u.y, s: '+5 credits', t: 0, life: 1, c: '#f1c14b' }); }
          else st.shield = Math.min(st.maxShield, st.shield + 1);
        }
      });
      st.ups = st.ups.filter(function (u) { return !u.dead && u.y < H + 20; });
      st.fx.forEach(function (f) { f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'spark' || f.k === 'fire') { f.vx *= .94; f.vy *= .94; } if (f.k === 'debris') f.a += f.va * dt; } });
      st.fx = st.fx.filter(function (f) { return f.t < f.life; });
      st.txt.forEach(function (x) { x.t += dt; x.y -= 30 * dt; }); st.txt = st.txt.filter(function (x) { return x.t < x.life; });
      st.stars.forEach(function (s) { s.y += 30 * s.z * dt * (wave().kind === 'storm' && !bossTime() ? 2.2 : 1); if (s.y > H) { s.y = 0; s.x = rnd(0, W); } });
    }

    /* ---------- the nova bomb clears the screen and dents the boss ---------- */
    function fireNova() {
      if (!running || st.nova <= 0 || st.paused) return;
      st.nova--; st.flash = .5; st.shake = .5; st.stop = .08; snd('unlock'); showNova();
      st.fx.push({ k: 'ring', x: st.x, y: st.y, r: 520, t: 0, life: .6 });
      st.rocks.forEach(function (r) { r.dead = true; explode(r.x, r.y, 1, '#d9a066'); award(r.size * 10, r.x, r.y); });
      st.foes.forEach(function (f) { if (!f.dead) { f.hp = 0; killFoe(f); } });
      st.bad = [];
      var B = st.boss;
      if (B && !B.dying) { var bite = Math.ceil((B.max + B.plateMax) * .18); B.plates.forEach(function (p) { if (bite > 0 && p.hp > 0) { var d = Math.min(p.hp, Math.ceil(bite / 3)); p.hp -= d; bite -= d; if (p.hp <= 0) explode(B.x + Math.cos(p.a + B.rot) * 46, B.y + Math.sin(p.a + B.rot) * 46, 3); } }); B.hp = Math.max(1, B.hp - Math.max(0, bite)); explode(B.x, B.y, 3); }
    }
    function showNova() { nova.textContent = st && st.nova ? 'Nova ×' + st.nova : ''; nova.classList.toggle('on', !!(st && st.nova)); }
    /* pointerdown, not click: with one finger already steering, iOS often drops the click from a second finger */
    nova.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fireNova(); });
    nova.addEventListener('click', function (e) { e.stopPropagation(); if (e.detail === 0) fireNova(); });

    /* ---------- drawing ---------- */
    function draw() {
      var k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0);
      var sx = st.shake > 0 ? rnd(-5, 5) * Math.min(1, st.shake * 3) : 0, sy = st.shake > 0 ? rnd(-5, 5) * Math.min(1, st.shake * 3) : 0, SH = SR.ship;
      var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05070d'); bg.addColorStop(1, '#0b101b'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(sx, sy);
      st.stars.forEach(function (s) { ctx.fillStyle = 'rgba(232,238,245,' + (.2 + s.z * .55) + ')'; ctx.fillRect(s.x, s.y, s.z * 2, s.z * 2 + s.z * 4); });
      /* smoke sits behind everything */
      st.fx.forEach(function (f) { if (f.k !== 'smoke') return; var q = f.t / f.life; ctx.globalAlpha = (1 - q) * .35; ctx.fillStyle = '#5a5e66'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + q * 1.6), 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1;
      st.rocks.forEach(function (r) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); SH.drawRock(ctx, r.rk, r.r, r.size === 3 && r.hp <= 3); if (r.hit > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r.r * .9, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } ctx.restore(); });
      var B = st.boss;
      if (B) drawBoss(B);
      st.foes.forEach(drawFoe);
      /* warning lines first, then live beams */
      st.foes.forEach(function (f) { if (f.beam) beam(f.x, f.y + 12, f.beam); });
      if (B && B.laser) beam(B.laser.x, B.y + 40, B.laser);
      /* player shots */
      ctx.globalCompositeOperation = 'lighter';
      st.shots.forEach(function (s) {
        if (s.homing) { stamp('#ffd24a', s.x, s.y, 9, .9); ctx.fillStyle = '#fff4c0'; ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3); return; }
        stamp(s.d > 1 ? '#ffb03a' : '#ff5a46', s.x, s.y - 2, 7 + s.d * 2, .55); ctx.fillStyle = s.d > 1 ? '#ffe0a0' : '#ffd0c8'; ctx.fillRect(s.x - 1.2 - (s.d - 1), s.y - 7, 2.4 + (s.d - 1) * 2, 12);
      });
      /* enemy bullets: a bright ring with a dark centre, the kind of shot that is easy to read on any background */
      st.bad.forEach(function (b) { stamp(b.c, b.x, b.y, b.r * 3, .55); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over';
      st.bad.forEach(function (b) { ctx.fillStyle = '#2a0a06'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * .45, 0, 6.283); ctx.fill(); });
      st.ups.forEach(function (u) {
        if (u.k === 'chip') { ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(st.t * 2); stamp('#f1c14b', 0, 0, 14, .5); ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, 0); ctx.lineTo(0, 9); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fillStyle = '#f1c14b'; ctx.fill(); ctx.restore(); return; }
        ctx.beginPath(); ctx.arc(u.x, u.y, 11, 0, 6.283); ctx.fillStyle = 'rgba(232,238,245,.12)'; ctx.fill(); ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#e10600'; ctx.fillRect(u.x - 6, u.y - 1.5, 12, 3); ctx.fillRect(u.x - 1.5, u.y - 6, 3, 12);
      });
      /* explosions: fire and flashes glow, sparks streak, debris tumbles */
      ctx.globalCompositeOperation = 'lighter';
      st.fx.forEach(function (f) {
        var q = f.t / f.life, a = 1 - q;
        if (f.k === 'fire') { stamp(q < .3 ? '#ffe6b0' : f.c, f.x, f.y, f.r * (1 + q * .8), a); }
        else if (f.k === 'flash') { stamp('#ffffff', f.x, f.y, f.r * (1 + q), a); }
        else if (f.k === 'spark') { ctx.strokeStyle = 'rgba(255,220,160,' + a + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * .03, f.y - f.vy * .03); ctx.stroke(); }
        else if (f.k === 'ring') { ctx.strokeStyle = 'rgba(255,190,140,' + a * .8 + ')'; ctx.lineWidth = 2 + a * 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * Math.sqrt(q), 0, 6.283); ctx.stroke(); }
      });
      ctx.globalCompositeOperation = 'source-over';
      st.fx.forEach(function (f) { if (f.k !== 'debris') return; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = 1 - f.t / f.life; ctx.fillStyle = '#7a6a5a'; ctx.fillRect(-f.s, -f.s / 2, f.s * 2, f.s); ctx.restore(); }); ctx.globalAlpha = 1;
      /* wingmen, the ship, and its hitbox: the white dot is the only part that bullets can hit */
      if (st.wing) st.wing.forEach(function (w) { SH.drone(ctx, w.x, w.y, 20, st.t); stamp('#7fd6ff', w.x, w.y, 12, .35); });
      if (!(st.inv > 0 && Math.floor(st.t * 14) % 2)) {
        SH.draw(ctx, st.x, st.y, 38, 0, { flame: .55 + (running ? .3 : 0) + Math.min(.4, (st.speed || 0) / 800), t: st.t });
        if (running) { ctx.beginPath(); ctx.arc(st.x, st.y + 2, 3.6, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#e10600'; ctx.lineWidth = 1.2; ctx.stroke(); }
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      st.txt.forEach(function (x) { ctx.globalAlpha = 1 - x.t / x.life; ctx.fillStyle = x.c; ctx.font = x.big ? '700 20px ui-monospace, Menlo, monospace' : '600 11px ui-monospace, Menlo, monospace'; ctx.fillText(x.s, x.x, x.y); }); ctx.globalAlpha = 1;
      ctx.restore();
      if (st.flash > 0) { ctx.fillStyle = 'rgba(255,240,220,' + Math.min(.85, st.flash) + ')'; ctx.fillRect(0, 0, W, H); }
      hud(B);
    }
    function beam(x, y0, b) {
      if (b.t < b.warn) {   /* the warning: a thin flickering line where the beam will go */
        ctx.strokeStyle = 'rgba(255,60,40,' + (.25 + .5 * (Math.floor(st.t * 16) % 2)) + ')'; ctx.lineWidth = 1; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, H); ctx.stroke(); ctx.setLineDash([]);
      } else {
        ctx.globalCompositeOperation = 'lighter';
        var g = ctx.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(.5, 'rgba(255,200,170,.95)'); g.addColorStop(1, 'rgba(255,60,40,0)');
        ctx.fillStyle = g; ctx.fillRect(x - 12, y0, 24, H - y0); ctx.globalCompositeOperation = 'source-over';
      }
    }
    function drawFoe(f) {
      if (f.t < 0 && f.k === 'drone') return;
      var SH = SR.ship;
      ctx.save(); ctx.translate(f.x, f.y);
      if (f.k === 'drone') { ctx.translate(-f.x, -f.y); SH.drone(ctx, f.x, f.y, 34, f.t); ctx.translate(f.x, f.y); }
      else if (f.k === 'gun') {
        ctx.beginPath(); ctx.moveTo(-24, -10); ctx.lineTo(24, -10); ctx.lineTo(16, 10); ctx.lineTo(6, 18); ctx.lineTo(-6, 18); ctx.lineTo(-16, 10); ctx.closePath();
        var gg = ctx.createLinearGradient(0, -12, 0, 18); gg.addColorStop(0, '#3a414e'); gg.addColorStop(1, '#151920'); ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = '#e10600'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#e10600'; ctx.fillRect(-22, -8, 6, 4); ctx.fillRect(16, -8, 6, 4);
      } else if (f.k === 'lancer') {
        ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(13, -8); ctx.lineTo(5, -16); ctx.lineTo(-5, -16); ctx.lineTo(-13, -8); ctx.closePath();
        ctx.fillStyle = '#20252e'; ctx.fill(); ctx.strokeStyle = '#ff5a3a'; ctx.lineWidth = 1.5; ctx.stroke();
      } else if (f.k === 'mine') {
        ctx.rotate(f.t * 2); for (var i = 0; i < 6; i++) { ctx.rotate(1.047); ctx.fillStyle = '#5a4a20'; ctx.fillRect(-1.5, 8, 3, 6); }
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, 6.283); ctx.fillStyle = '#2a2516'; ctx.fill(); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      /* the charge glow before a shot is the telegraph */
      if (f.charge > 0) { ctx.globalCompositeOperation = 'lighter'; stamp(f.k === 'mine' ? '#ffd24a' : '#ff5a3a', 0, f.k === 'gun' ? 12 : 4, 6 + f.charge * 16, .4 + f.charge * .5); ctx.globalCompositeOperation = 'source-over'; }
      if (f.hit > 0) { ctx.globalCompositeOperation = 'lighter'; stamp('#ffffff', 0, 0, f.r * 1.6, .8); ctx.globalCompositeOperation = 'source-over'; }
      ctx.restore();
      if ((f.k === 'gun' || f.k === 'lancer') && f.hp < f.max) { ctx.fillStyle = 'rgba(232,238,245,.2)'; ctx.fillRect(f.x - 16, f.y - f.r - 8, 32, 2); ctx.fillStyle = '#e10600'; ctx.fillRect(f.x - 16, f.y - f.r - 8, 32 * Math.max(0, f.hp / f.max), 2); }
    }
    function drawBoss(B) {
      ctx.save(); ctx.translate(B.x, B.y);
      /* the core */
      var pulse = 1 + Math.sin(st.t * 6) * .05 + (B.charge || 0) * .25;
      ctx.globalCompositeOperation = 'lighter'; stamp('#ff3b2a', 0, 0, 44 * pulse, .55 + (B.charge || 0) * .3); ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, 6.283); var cg = ctx.createRadialGradient(-6, -6, 2, 0, 0, 26); cg.addColorStop(0, B.hit > 0 ? '#ffffff' : '#ff8a6a'); cg.addColorStop(1, '#5a0a06'); ctx.fillStyle = cg; ctx.fill();
      ctx.strokeStyle = '#ff6a4a'; ctx.lineWidth = 2; ctx.stroke();
      /* the armour plates, each carrying a symbol from the topic */
      ctx.rotate(B.rot);
      B.plates.forEach(function (p) {
        if (p.hp <= 0) return;
        ctx.save(); ctx.rotate(p.a);
        ctx.beginPath(); ctx.arc(0, 0, 58, -.36, .36); ctx.arc(0, 0, 34, .36, -.36, true); ctx.closePath();
        var dmg = 1 - p.hp / p.max;
        ctx.fillStyle = p.hit > 0 ? '#ffffff' : 'rgb(' + (52 + dmg * 90 | 0) + ',' + (40 - dmg * 20 | 0) + ',' + (44 - dmg * 20 | 0) + ')'; ctx.fill();
        ctx.strokeStyle = dmg > .5 ? '#ff6a3a' : '#a0303a'; ctx.lineWidth = 1.5; ctx.stroke();
        if (dmg > .5) { ctx.strokeStyle = 'rgba(255,160,90,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, -6); ctx.lineTo(48, 2); ctx.lineTo(44, 8); ctx.stroke(); }
        ctx.translate(46, 0); ctx.rotate(-p.a - B.rot); ctx.fillStyle = '#ffd9c0'; ctx.font = '700 11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.g, 0, 0);
        ctx.restore();
      });
      ctx.restore();
    }
    function hud(B) {
      ctx.font = '500 10px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#8a97a8'; ctx.fillText('SHIELD', 12, 16);
      for (var i = 0; i < st.maxShield; i++) { ctx.beginPath(); ctx.moveTo(62 + i * 14, 16); ctx.lineTo(67 + i * 14, 10); ctx.lineTo(72 + i * 14, 16); ctx.lineTo(67 + i * 14, 22); ctx.closePath(); ctx.fillStyle = i < st.shield ? '#e10600' : 'transparent'; ctx.fill(); ctx.strokeStyle = i < st.shield ? '#ff6a5a' : '#5a6678'; ctx.lineWidth = 1; ctx.stroke(); }
      var prog = waves.slice(0, Math.min(st.wave, waves.length)).reduce(function (a, w) { return a + w.secs; }, 0) + (bossTime() ? 0 : Math.min(st.wt, wave().secs));
      var frac = B ? bossFrac(B) : Math.min(1, prog / total);
      ctx.fillStyle = '#8a97a8'; ctx.textAlign = 'right';
      ctx.fillText(B ? 'CORE ' + Math.ceil(bossFrac(B) * 100) + '%' : (bossTime() ? 'CORE' : 'WAVE ' + (st.wave + 1) + '/' + waves.length + (bossHP ? ' + CORE' : '') + ' · ' + Math.max(0, Math.ceil(wave().secs - st.wt)) + 's'), W - 12, 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(232,238,245,.18)'; ctx.fillRect(12, 29, W - 24, 1.5); ctx.fillStyle = '#e10600'; ctx.fillRect(12, 28, (W - 24) * frac, 3);
      if (B) { ctx.fillStyle = '#ffd9c0'; ctx.textAlign = 'center'; ctx.font = '600 10px ui-monospace, Menlo, monospace'; ctx.fillText((nem ? 'NEMESIS · ' : '') + String(B.name).toUpperCase().slice(0, 40), W / 2, 40); ctx.textAlign = 'left'; ctx.font = '500 10px ui-monospace, Menlo, monospace'; }
      else { var acc = 0; waves.forEach(function (w, wi) { acc += w.secs; if (wi < waves.length - 1 || bossHP) { ctx.fillStyle = '#8a97a8'; ctx.fillRect(12 + (W - 24) * acc / total - .5, 25, 1, 9); } }); }
      ctx.fillStyle = '#e8eef5'; ctx.fillText(String(st.score), 12, B ? 54 : 44);
      if (st.combo >= 6) { ctx.fillStyle = '#f1c14b'; ctx.fillText('×' + Math.min(4, 1 + Math.floor(st.combo / 6)) + ' combo', 12, B ? 68 : 58); }
      var tags = []; ['twin', 'spread', 'rapid', 'heavy', 'pierce', 'homing', 'wing', 'magnet'].forEach(function (k) { if (lvl(k)) tags.push(k.toUpperCase() + (lvl(k) > 1 ? ' ' + lvl(k) : '')); });
      if (tags.length) { ctx.textAlign = 'right'; ctx.fillStyle = '#7fd6ff'; ctx.font = '500 9px ui-monospace, Menlo, monospace'; tags.forEach(function (t, i) { ctx.fillText(t, W - 12, (B ? 54 : 44) + i * 12); }); ctx.textAlign = 'left'; }
      if (st.banner > 0 && st.bannerText) {
        var a = Math.min(1, st.banner * 2), warn = /Warning|Nemesis|cracking|last push/.test(st.bannerText);
        ctx.globalAlpha = warn ? a * (Math.floor(st.t * 6) % 2 ? 1 : .6) : a;
        ctx.fillStyle = 'rgba(5,7,13,.78)'; ctx.fillRect(0, H / 2 - 26, W, 52);
        ctx.fillStyle = warn ? '#e10600' : '#e8eef5'; ctx.fillRect(0, H / 2 - 26, W, 1); ctx.fillRect(0, H / 2 + 25, W, 1);
        ctx.font = '600 14px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.fillText(st.bannerText.toUpperCase().slice(0, 40), W / 2, H / 2 + 1); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
      }
    }

    /* ---------- the loop, start and end ---------- */
    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var steps = Math.max(1, Math.round(cfg.fast || 1));
      for (var i = 0; i < steps && running; i++) update(dt * (cfg.fast || 1) / steps);
      draw();
    }
    function start() {
      if (running || over) return;
      msg.innerHTML = ''; msg.classList.remove('on'); running = true; last = performance.now(); raf = requestAnimationFrame(frame);
      st.banner = 1.6; st.bannerText = 'Wave 1 · ' + WAVE_NAMES[waves[0].kind]; st.cd = Math.max(st.cd, 1.6);
    }
    function result(win) { return { win: win, score: st.score, chips: st.chips, wave: Math.min(st.wave + 1, waves.length), waves: waves.length, boss: !!st.bossDown, combo: st.best, kills: st.kills, grazes: st.grazes, picks: st.picks.slice(), nemesis: nem ? nem.name : null }; }
    function end(win) {
      if (over) return; over = true; running = false; cancelAnimationFrame(raf); draw();
      snd(win ? 'unlock' : 'fail'); nova.classList.remove('on');
      msg.classList.remove('sr-cardmsg'); msg.classList.add('on'); msg.innerHTML = '';
      var r = result(win);
      if (cfg.sim) {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Simulation complete' : 'Simulated ship lost'));
        msg.appendChild(h('p', null, 'Score ' + st.score + (st.score > (cfg.best || 0) ? '. A new best.' : '.') + (win ? '' : ' Reached wave ' + r.wave + ' of ' + r.waves + '. No harm done. It was only the simulator.')));
      } else {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Clear' : 'Ship lost'));
        msg.appendChild(h('p', null, win ? 'You made it through.' : 'The shield ran out on wave ' + r.wave + '. Nobody was hurt. Go again.'));
      }
      if (win && st.bossDown && nem) msg.appendChild(h('p', { class: 'sr-fnem' }, nem.name + ': broken. ' + (nem.fixed ? 'It beat you earlier today, and then it did not. Remember that next time it turns up.' : 'Next time it turns up in a lesson, you have seen it fall. Take it slowly and it will fall again.')));
      else if (win && st.bossDown) msg.appendChild(h('p', null, 'The core is down.'));
      if (cfg.sim && cfg.creditsFor) msg.appendChild(h('p', { class: 'sr-fcred' }, '+' + cfg.creditsFor(r) + ' space credits'));
      var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, cfg.sim ? 'Back to the ship' : (win ? 'Carry on' : 'Retry from the checkpoint'));
      go.addEventListener('click', function () { stop(); done(r); });
      msg.appendChild(go);
    }
    function stop() { running = false; over = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
    function kd(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/Arrow|^[wasd]$/.test(k)) { keys[k] = true; e.preventDefault(); } if ((k === ' ' || k === 'b') && running) { e.preventDefault(); fireNova(); } }
    function ku(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; }
    function vis() { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!over && st.t > 0) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    /* relative drag: the ship moves by however far the finger moves, from wherever the finger lands */
    function rel(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    cv.addEventListener('pointerdown', function (e) { if (drag && drag.id !== e.pointerId) return; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); var p = rel(e); drag = { id: e.pointerId, fx: p.x, fy: p.y, sx: st.tx, sy: st.ty }; });
    cv.addEventListener('pointermove', function (e) { if (!drag || drag.id !== e.pointerId) return; var p = rel(e), g = 1.2; st.tx = drag.sx + (p.x - drag.fx) * g; st.ty = drag.sy + (p.y - drag.fy) * g; });
    function lift(e) { if (drag && drag.id === e.pointerId) drag = null; }
    cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('lostpointercapture', lift);

    reset(); draw();
    msg.classList.add('on');
    msg.appendChild(h('p', { class: 'sr-kicker' }, cfg.title || 'Fly'));
    msg.appendChild(h('p', null, 'Drag anywhere to steer: the ship moves as your finger moves. Only the white dot in the middle of the ship can be hit, so slip between the shots. ' + waves.length + ' wave' + (waves.length === 1 ? '' : 's') + (bossHP ? (nem ? ', then your nemesis.' : ', then break the core.') : '.') + ' After each wave, choose an upgrade.'));
    var got = [kit.spread ? 'spread shot' : '', kit.rapid ? 'rapid fire' : '', kit.shield ? '+' + kit.shield + ' shield' : '', kit.nova ? kit.nova + ' nova bomb' + (kit.nova > 1 ? 's' : '') + ' (tap Nova)' : '', kit.reroll ? kit.reroll + ' card reroll' + (kit.reroll > 1 ? 's' : '') : ''].filter(Boolean);
    if (got.length) msg.appendChild(h('p', { class: 'sr-fkit' }, 'Earned in the lesson: ' + got.join(', ') + '.'));
    if (nem) msg.appendChild(h('p', { class: 'sr-fnem' }, 'Waiting at the end: ' + nem.name + '.'));
    if (assist) msg.appendChild(h('p', { class: 'sr-sub' }, 'Assist is on: slower shots and rocks.'));
    var go = h('button', { class: 'sr-btn sr-primary sr-fgo', type: 'button' }, 'Go');
    go.addEventListener('click', start); msg.appendChild(go);
    return { stop: stop, state: function () { return st; }, skip: function () { end(true); }, nova: fireNova, pick: function (i) { var b = msg.querySelectorAll('.sr-upcard')[i || 0]; if (b) b.click(); } };
  };
})();
