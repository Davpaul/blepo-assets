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
    var kinds = [['field', 'field'], ['field', 'drones'], ['field', 'drones', 'mixed'], ['field', 'drones', 'mixed'], ['field', 'drones', 'storm', 'mixed']][t - 1].slice();
    if (second && kinds.length < 4) kinds.push(t >= 3 ? 'storm' : 'mixed');
    return {
      seconds: seconds, waves: plan(kinds, seconds),
      shield: (second ? 3 : 4) + (t >= 4 ? 1 : 0),
      rate: [0, .7, .85, 1, 1.15, 1.3][t] + (second ? .2 : 0),
      speed: [0, 62, 72, 82, 92, 102][t] + (second ? 8 : 0),
      drones: t >= 2 ? [0, 0, .1, .15, .2, .25][t] + (second ? .06 : 0) : 0,
      boss: second && t >= 3 ? [0, 0, 0, 110, 150, 200][t] : 0,
      tier: t, second: second
    };
  };

  /* the simulator: its own ladder of levels, cleared one at a time. tier sets the pace, level adds waves and the boss */
  F.simConfig = function (level, tier) {
    var lv = Math.max(1, Math.min(8, level || 1)), t = Math.max(1, Math.min(5, tier || 1));
    var kinds = [['field', 'field'], ['field', 'drones'], ['field', 'drones', 'mixed'], ['field', 'drones', 'mixed'], ['field', 'storm', 'drones', 'mixed'], ['field', 'drones', 'storm', 'mixed'], ['drones', 'storm', 'mixed', 'mixed'], ['storm', 'drones', 'mixed', 'storm']][lv - 1];
    var seconds = 36 + kinds.length * 4;
    return {
      seconds: seconds, waves: plan(kinds, seconds), level: lv,
      shield: 4,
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
    return { spread: clean >= 3 ? 1 : 0, rapid: fast >= 5 ? 1 : 0, shield: clean >= 8 ? 2 : (clean >= 4 ? 1 : 0), nova: Math.min(3, sure), clean: clean, fast: fast, sure: sure };
  };
  /* space credits for a flight: a tenth of the score, the gold chips picked up, and a bonus for the core */
  F.credits = function (r) { return Math.round((r.score || 0) / 10) + (r.chips || 0) * 5 + (r.boss ? 40 : 0) + (r.win ? 10 : 0); };
  F.POWERS = [
    { k: 'spread', name: 'Spread shot', how: '3 clean right answers' },
    { k: 'rapid', name: 'Rapid fire', how: '5 clean answers on time' },
    { k: 'shield', name: 'Extra shield', how: '4 clean answers (+2 at 8)' },
    { k: 'nova', name: 'Nova bomb', how: 'one per answer you were certain of and got right' }
  ];

  F.run = function (host, cfg, done) {
    var h = cfg.h, kit = cfg.loadout || {};
    var assist = !!cfg.assist, slow = assist ? .7 : 1;
    var waves = cfg.waves && cfg.waves.length ? cfg.waves : [{ kind: 'field', secs: cfg.seconds || 40 }];
    var total = waves.reduce(function (a, w) { return a + w.secs; }, 0);
    var wrap = h('div', { class: 'sr-flight' });
    var cv = h('canvas', { class: 'sr-flight-cv', width: 10, height: 10, 'aria-label': 'Flying game. Drag to steer your ship.', role: 'img' });
    var msg = h('div', { class: 'sr-flight-msg' });
    var nova = h('button', { class: 'sr-nova', type: 'button', 'aria-label': 'Nova bomb' });
    wrap.appendChild(cv); wrap.appendChild(nova); wrap.appendChild(msg); host.appendChild(wrap);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      var w = Math.min(wrap.clientWidth || 360, 520); cv.style.width = w + 'px'; cv.style.height = Math.round(w * H / W) + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    }
    size(); window.addEventListener('resize', size);

    var st, raf = 0, last = 0, running = false, over = false, keys = {}, target = null, snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function reset() {
      var sh = cfg.shield + (cfg.bonusShield || 0) + (kit.shield || 0);
      st = { t: 0, shield: sh, maxShield: sh, x: W / 2, y: H - 70, inv: 0, fire: 0, score: 0, chips: 0, rocks: [], shots: [], bad: [], drones: [], ups: [], fx: [], txt: [], stars: [], shake: 0, spawn: 1, sq: 1.5, boss: null, cd: 3.2,
        wave: 0, wt: 0, banner: 0, combo: 0, comboT: 0, best: 0, nova: kit.nova || 0, flash: 0, kills: 0 };
      for (var i = 0; i < 40; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(.3, 1) });
      showNova();
    }
    function shape(n, r) { var p = []; for (var i = 0; i < n; i++) p.push([Math.cos(i / n * 6.283) * r * rnd(.72, 1.08), Math.sin(i / n * 6.283) * r * rnd(.72, 1.08)]); return p; }
    function rock(x, y, size, vx, vy) { var r = size === 3 ? 28 : (size === 2 ? 17 : 9); return { x: x, y: y, size: size, r: r, vx: vx, vy: vy, a: rnd(0, 6), va: rnd(-1.4, 1.4), rk: SR.ship.makeRock(r, rnd), hp: size === 3 ? 2 : 1 }; }
    function boom(x, y, n, big) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), s = rnd(30, big ? 190 : 120); st.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.3, .7), t: 0 }); } st.fx.push({ x: x, y: y, ring: 1, life: .4, t: 0, r: big ? 50 : 24 }); }
    function wave() { return waves[Math.min(st.wave, waves.length - 1)]; }
    function bossTime() { return st.wave >= waves.length && cfg.boss; }

    /* points, with a combo multiplier for quick kills in a row; a hit resets it */
    function award(pts, x, y) {
      st.combo = st.comboT > 0 ? st.combo + 1 : 1; st.comboT = 1.6; st.best = Math.max(st.best, st.combo); st.kills++;
      var mult = Math.min(4, 1 + Math.floor(st.combo / 5)), p = pts * mult;
      st.score += p; st.txt.push({ x: x, y: y, s: '+' + p, t: 0, life: .8, c: mult > 1 ? '#f1c14b' : '#e8eef5' });
    }
    function hurt() {
      if (st.inv > 0 || cfg.god) return;
      st.shield--; st.inv = 1.4; st.shake = .35; st.combo = 0; st.comboT = 0; snd('hit'); boom(st.x, st.y, 14, false);
      if (st.shield <= 0) end(false);
    }
    function drop(x, y) {
      if (st.shield < st.maxShield && Math.random() < (cfg.tier >= 2 ? .12 : .08)) st.ups.push({ x: x, y: y, vy: 50, k: 'shield' });
      else if (Math.random() < .07) st.ups.push({ x: x, y: y, vy: 55, k: 'chip' });
    }
    function split(r) {
      boom(r.x, r.y, r.size * 4, r.size === 3); snd('boom'); award(r.size * 10, r.x, r.y);
      if (r.size > 1) for (var i = 0; i < 2; i++) st.rocks.push(rock(r.x, r.y, r.size - 1, r.vx + (i ? 40 : -40) + rnd(-15, 15), Math.max(30, r.vy * .9) + rnd(0, 20)));
      else drop(r.x, r.y);
    }
    function killDrone(d) { d.dead = true; award(25, d.x, d.y); boom(d.x, d.y, 10, false); snd('boom'); if (st.shield < st.maxShield && Math.random() < .4) st.ups.push({ x: d.x, y: d.y, vy: 50, k: 'shield' }); else if (Math.random() < .25) st.ups.push({ x: d.x, y: d.y, vy: 55, k: 'chip' }); }
    function droneShot(d, sp) { var a = Math.atan2(st.y - d.y, st.x - d.x); st.bad.push({ x: d.x, y: d.y, vx: Math.cos(a) * sp * slow, vy: Math.sin(a) * sp * slow }); }

    /* the nova bomb clears the screen and dents the boss */
    function fireNova() {
      if (!running || st.nova <= 0) return;
      st.nova--; st.flash = .5; st.shake = .4; snd('unlock'); showNova();
      st.rocks.forEach(function (r) { r.dead = true; boom(r.x, r.y, 6, false); award(r.size * 10, r.x, r.y); });
      st.drones.forEach(function (d) { if (!d.dead) killDrone(d); });
      st.bad = [];
      if (st.boss) { st.boss.hp = Math.max(1, st.boss.hp - Math.ceil(st.boss.max * .18)); }
    }
    function showNova() { nova.textContent = st && st.nova ? 'Nova ×' + st.nova : ''; nova.classList.toggle('on', !!(st && st.nova)); }
    /* pointerdown, not click: with one finger already steering, iOS often drops the click from a second finger */
    nova.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fireNova(); });
    nova.addEventListener('click', function (e) { e.stopPropagation(); if (e.detail === 0) fireNova(); }); /* keyboard Enter or Space */

    function spawnWave(dt) {
      var wv = wave(), k = wv.kind, rate = cfg.rate * (assist ? .8 : 1);
      if (k === 'drones') {
        /* squadrons in a V that sweep down and shoot; a few rocks drift through */
        st.sq -= dt;
        if (st.sq <= 0) {
          st.sq = (cfg.tier >= 4 ? 3.2 : 4) / rate;
          var n = cfg.tier >= 3 ? 5 : 3, cx = rnd(90, W - 90), side = Math.random() < .5 ? -1 : 1;
          for (var i = 0; i < n; i++) { var o = i - (n - 1) / 2; st.drones.push({ x: cx + o * 30, y: -20 - Math.abs(o) * 22, t: rnd(0, 6), fire: 1.2 + i * .35, hp: 2, sweep: side * 55, form: 1 }); }
        }
        st.spawn -= dt; if (st.spawn <= 0) { st.spawn = 2.6 / rate * rnd(.7, 1.3); st.rocks.push(rock(rnd(20, W - 20), -34, 2, rnd(-20, 20), cfg.speed * slow * rnd(.7, 1.1))); }
        return;
      }
      st.spawn -= dt;
      if (st.spawn > 0) return;
      if (k === 'storm') {
        /* a meteor shower: small, fast, many, slanted */
        st.spawn = .32 / rate * rnd(.6, 1.4);
        st.rocks.push(rock(rnd(10, W - 10), -20, Math.random() < .3 ? 2 : 1, rnd(20, 60), cfg.speed * slow * rnd(1.3, 1.8)));
        return;
      }
      st.spawn = 1 / (rate * (st.boss ? .6 : 1)) * rnd(.6, 1.4);
      var dr = k === 'mixed' ? Math.max(.3, cfg.drones * 2) : (k === 'field' ? cfg.drones * .5 : cfg.drones);
      if (Math.random() < dr) st.drones.push({ x: rnd(40, W - 40), y: -20, t: rnd(0, 6), fire: rnd(.8, 1.6), hp: 2 });
      else {
        var vy = cfg.speed * slow * rnd(.75, 1.3), x0 = rnd(20, W - 20), vx = rnd(-22, 22);
        /* some rocks are on a line for where the ship is now, more at higher tiers, so sitting still is not safe */
        if (Math.random() < [0, .12, .22, .34, .44, .5][cfg.tier || 1]) {
          /* they come in slanted from one side, out of the line of the guns */
          x0 = st.x + (Math.random() < .5 ? -1 : 1) * rnd(110, 170); if (x0 < 20 || x0 > W - 20) x0 = 2 * st.x - x0;
          x0 = Math.max(20, Math.min(W - 20, x0)); vx = Math.max(-110, Math.min(110, (st.x - x0) * vy / (st.y + 34)));
        }
        st.rocks.push(rock(x0, -34, Math.random() < .45 ? 3 : 2, vx, vy));
      }
    }
    function nextWave() {
      st.wave++; st.wt = 0;
      if (st.wave < waves.length) { st.banner = 1.8; st.bannerText = 'Wave ' + (st.wave + 1) + ' · ' + WAVE_NAMES[wave().kind]; snd('select'); }
      else if (cfg.boss) { st.banner = 2.4; st.bannerText = 'Warning · core inbound'; st.boss = { x: W / 2, y: -80, hp: cfg.boss, max: cfg.boss, t: 0, fire: 2.5, ang: 0, shape: shape(8, 44), minion: 5, phase: 1 }; snd('fail'); }
      else end(true);
    }

    function update(dt) {
      st.t += dt; st.inv = Math.max(0, st.inv - dt); st.shake = Math.max(0, st.shake - dt); st.flash = Math.max(0, st.flash - dt);
      st.comboT = Math.max(0, st.comboT - dt); if (!st.comboT) st.combo = 0;
      /* steering */
      var sp = 260, dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
      if (dx || dy) { st.x += dx * sp * dt; st.y += dy * sp * dt; target = null; }
      else if (target) { var ex = target.x - st.x, ey = target.y - st.y; st.x += ex * Math.min(1, dt * 12); st.y += ey * Math.min(1, dt * 12); }
      st.x = Math.max(14, Math.min(W - 14, st.x)); st.y = Math.max(40, Math.min(H - 20, st.y));
      /* firing: twin cannons, faster with rapid fire, fanned with spread shot */
      st.fire -= dt;
      if (st.fire <= 0) {
        st.fire = kit.rapid ? .13 : .2;
        st.shots.push({ x: st.x - 5, y: st.y - 12, vx: 0, vy: -540 }, { x: st.x + 5, y: st.y - 12, vx: 0, vy: -540 });
        if (kit.spread) st.shots.push({ x: st.x - 8, y: st.y - 8, vx: -150, vy: -510 }, { x: st.x + 8, y: st.y - 8, vx: 150, vy: -510 });
        if (((st.t * 5) | 0) % 3 === 0) snd('laser');
      }
      st.shots.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; }); st.shots = st.shots.filter(function (s) { return s.y > -10 && s.x > -10 && s.x < W + 10; });
      /* the wave clock: spawning stops for the banner between waves */
      st.cd -= dt; st.banner = Math.max(0, st.banner - dt);
      if (st.cd <= 0 && !st.banner) {
        if (!bossTime()) { st.wt += dt; spawnWave(dt); if (st.wt >= wave().secs) nextWave(); }
        else if (st.boss && st.boss.phase === 2) {
          st.boss.minion -= dt;
          if (st.boss.minion <= 0) { st.boss.minion = 6 / slow; [-1, 1].forEach(function (s) { st.drones.push({ x: st.boss.x + s * 50, y: st.boss.y, t: rnd(0, 6), fire: 1.4, hp: 1 }); }); }
        } else { st.spawn -= dt; if (st.spawn <= 0) { st.spawn = 2.2 / cfg.rate; st.rocks.push(rock(rnd(20, W - 20), -34, 2, rnd(-22, 22), cfg.speed * slow * rnd(.75, 1.1))); } }
      }
      st.rocks.forEach(function (r) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; if (r.x < r.r) r.vx = Math.abs(r.vx); if (r.x > W - r.r) r.vx = -Math.abs(r.vx); });
      st.drones.forEach(function (d) {
        d.t += dt; d.y += (d.form ? 46 : 38) * slow * dt; d.x += (d.form ? d.sweep * Math.cos(d.t * .9) : Math.sin(d.t * 1.6) * 70) * dt; d.x = Math.max(16, Math.min(W - 16, d.x));
        d.fire -= dt; if (d.fire <= 0 && d.y > 10 && d.y < H - 140) { d.fire = (d.form ? 2.6 : 1.9) / slow; droneShot(d, 110); }
      });
      st.bad.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; });
      st.ups.forEach(function (u) { u.y += u.vy * dt; });
      /* boss: a slow triple shot, then at half health a turning spiral and drones of its own */
      var B = st.boss;
      if (B) {
        B.t += dt; B.y = Math.min(90, B.y + 60 * dt); B.x = W / 2 + Math.sin(B.t * .7) * 100; B.ang += dt * (B.phase === 2 ? .9 : .4); B.fire -= dt;
        if (B.phase === 1 && B.hp <= B.max / 2) { B.phase = 2; B.fire = 1.2; st.banner = 1.4; st.bannerText = 'Core overloading'; st.shake = .5; boom(B.x, B.y, 30, true); snd('boom'); }
        if (B.fire <= 0 && B.y > 60) {
          if (B.phase === 1) { B.fire = (cfg.tier >= 5 ? 1.4 : 1.9) / slow; for (var k = -1; k <= 1; k++) { var a2 = Math.PI / 2 + k * .38; st.bad.push({ x: B.x, y: B.y + 30, vx: Math.cos(a2) * 100 * slow, vy: Math.sin(a2) * 100 * slow }); } }
          else { B.fire = (cfg.tier >= 5 ? .9 : 1.25) / slow; for (var j = 0; j < 6; j++) { var a3 = B.ang + j * 1.047; st.bad.push({ x: B.x, y: B.y, vx: Math.cos(a3) * 85 * slow, vy: Math.abs(Math.sin(a3)) * 85 * slow + 20 }); } }
        }
      }
      /* shots hit things */
      st.shots.forEach(function (s) {
        if (s.dead) return;
        st.rocks.forEach(function (r) { if (!s.dead && !r.dead && Math.abs(s.x - r.x) < r.r + 3 && Math.abs(s.y - r.y) < r.r + 3) { s.dead = true; r.hp--; if (r.hp <= 0) { r.dead = true; split(r); } else boom(s.x, s.y, 3, false); } });
        st.drones.forEach(function (d) { if (!s.dead && !d.dead && Math.abs(s.x - d.x) < 14 && Math.abs(s.y - d.y) < 14) { s.dead = true; d.hp--; if (d.hp <= 0) killDrone(d); } });
        if (B && !s.dead && Math.abs(s.x - B.x) < 40 && Math.abs(s.y - B.y) < 40) {
          s.dead = true; B.hp--; boom(s.x, s.y, 2, false);
          if (B.hp <= 0) { boom(B.x, B.y, 60, true); snd('boom'); award(200, B.x, B.y); st.boss = null; B = null; st.bossDown = true; st.flash = .6; end(true); }
        }
      });
      st.shots = st.shots.filter(function (s) { return !s.dead; }); st.rocks = st.rocks.filter(function (r) { return !r.dead && r.y < H + 50; }); st.drones = st.drones.filter(function (d) { return !d.dead && d.y < H + 30; });
      if (over) return;
      /* the ship gets hit */
      st.rocks.forEach(function (r) { if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r + 8) { r.dead = true; boom(r.x, r.y, r.size * 4, false); snd('boom'); hurt(); } });
      st.drones.forEach(function (d) { if (Math.hypot(d.x - st.x, d.y - st.y) < 18) { d.dead = true; boom(d.x, d.y, 8, false); hurt(); } });
      st.bad.forEach(function (b) { if (Math.hypot(b.x - st.x, b.y - st.y) < 9) { b.dead = true; hurt(); } });
      if (B && Math.hypot(B.x - st.x, B.y - st.y) < 42) hurt();
      st.bad = st.bad.filter(function (b) { return !b.dead && b.y < H + 20 && b.y > -20 && b.x > -20 && b.x < W + 20; });
      st.rocks = st.rocks.filter(function (r) { return !r.dead; });
      st.ups.forEach(function (u) {
        if (Math.hypot(u.x - st.x, u.y - st.y) < 20) {
          u.dead = true; snd('pickup');
          if (u.k === 'chip') { st.chips++; st.txt.push({ x: u.x, y: u.y, s: '+5 credits', t: 0, life: 1, c: '#f1c14b' }); }
          else st.shield = Math.min(st.maxShield, st.shield + 1);
        }
      });
      st.ups = st.ups.filter(function (u) { return !u.dead && u.y < H + 20; });
      st.fx.forEach(function (f) { f.t += dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } }); st.fx = st.fx.filter(function (f) { return f.t < f.life; });
      st.txt.forEach(function (x) { x.t += dt; x.y -= 30 * dt; }); st.txt = st.txt.filter(function (x) { return x.t < x.life; });
      st.stars.forEach(function (s) { s.y += 30 * s.z * dt * (wave().kind === 'storm' && !bossTime() ? 2.2 : 1); if (s.y > H) { s.y = 0; s.x = rnd(0, W); } });
    }

    function draw() {
      var k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0);
      var sx = st.shake > 0 ? rnd(-4, 4) : 0, sy = st.shake > 0 ? rnd(-4, 4) : 0, SH = SR.ship;
      var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05070d'); bg.addColorStop(1, '#0b101b'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(sx, sy);
      st.stars.forEach(function (s) { ctx.fillStyle = 'rgba(232,238,245,' + (.25 + s.z * .6) + ')'; ctx.fillRect(s.x, s.y, s.z * 2.2, s.z * 2.2 + s.z * 4 * (st.t > 0 ? 1 : 0)); });
      st.rocks.forEach(function (r) { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); SH.drawRock(ctx, r.rk, r.r, r.size === 3 && r.hp === 1); ctx.restore(); });
      var B = st.boss;
      if (B) {
        ctx.save(); ctx.translate(B.x, B.y); ctx.rotate(B.ang); ctx.beginPath(); B.shape.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
        var bgr = ctx.createRadialGradient(-12, -12, 4, 0, 0, 52); bgr.addColorStop(0, B.phase === 2 ? '#7a2418' : '#5a2420'); bgr.addColorStop(1, '#14080a'); ctx.fillStyle = bgr; ctx.fill(); ctx.strokeStyle = '#e10600'; ctx.lineWidth = 2.5; ctx.stroke();
        if (B.phase === 2) { ctx.beginPath(); ctx.arc(0, 0, 54 + Math.sin(st.t * 8) * 3, 0, 6.283); ctx.strokeStyle = 'rgba(255,90,60,.45)'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, 0, (B.phase === 2 ? 14 : 11) + Math.sin(st.t * 6) * 1.5, 0, 6.283); ctx.fillStyle = '#ff3b2a'; ctx.shadowColor = '#ff3b2a'; ctx.shadowBlur = 16; ctx.fill(); ctx.restore();
      }
      st.drones.forEach(function (d) { SH.drone(ctx, d.x, d.y, 34, d.t); });
      st.shots.forEach(function (s) { var g = ctx.createLinearGradient(0, s.y - 8, 0, s.y + 6); g.addColorStop(0, 'rgba(255,90,70,0)'); g.addColorStop(1, '#ff5a46'); ctx.fillStyle = g; ctx.fillRect(s.x - 1.6, s.y - 8, 3.2, 14); });
      st.bad.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 6.283); ctx.fillStyle = '#ff7a5a'; ctx.shadowColor = '#ff3b2a'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0; });
      st.ups.forEach(function (u) {
        if (u.k === 'chip') { ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(st.t * 2); ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, 0); ctx.lineTo(0, 9); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fillStyle = '#f1c14b'; ctx.shadowColor = '#f1c14b'; ctx.shadowBlur = 12; ctx.fill(); ctx.restore(); return; }
        ctx.beginPath(); ctx.arc(u.x, u.y, 11, 0, 6.283); ctx.fillStyle = 'rgba(232,238,245,.12)'; ctx.fill(); ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#e10600'; ctx.fillRect(u.x - 6, u.y - 1.5, 12, 3); ctx.fillRect(u.x - 1.5, u.y - 6, 3, 12);
      });
      st.fx.forEach(function (f) { var a = 1 - f.t / f.life; if (f.ring) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (f.t / f.life), 0, 6.283); ctx.strokeStyle = 'rgba(255,170,120,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,' + (120 + (a * 100 | 0)) + ',70,' + a + ')'; ctx.fillRect(f.x, f.y, 3, 3); } });
      /* the ship blinks while it cannot be hurt */
      if (!(st.inv > 0 && Math.floor(st.t * 14) % 2)) SH.draw(ctx, st.x, st.y, 38, 0, { flame: .55 + (running ? .3 : 0), t: st.t });
      ctx.font = '600 11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      st.txt.forEach(function (x) { ctx.globalAlpha = 1 - x.t / x.life; ctx.fillStyle = x.c; ctx.fillText(x.s, x.x, x.y); }); ctx.globalAlpha = 1;
      ctx.restore();
      if (st.flash > 0) { ctx.fillStyle = 'rgba(255,240,220,' + (st.flash * .8) + ')'; ctx.fillRect(0, 0, W, H); }
      /* readout */
      ctx.font = '500 10px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#8a97a8'; ctx.fillText('SHIELD', 12, 16);
      for (var i = 0; i < st.maxShield; i++) { ctx.beginPath(); ctx.moveTo(62 + i * 14, 16); ctx.lineTo(67 + i * 14, 10); ctx.lineTo(72 + i * 14, 16); ctx.lineTo(67 + i * 14, 22); ctx.closePath(); ctx.fillStyle = i < st.shield ? '#e10600' : 'transparent'; ctx.fill(); ctx.strokeStyle = i < st.shield ? '#ff6a5a' : '#5a6678'; ctx.lineWidth = 1; ctx.stroke(); }
      var prog = waves.slice(0, Math.min(st.wave, waves.length)).reduce(function (a, w) { return a + w.secs; }, 0) + (bossTime() ? 0 : Math.min(st.wt, wave().secs));
      var frac = B ? B.hp / B.max : Math.min(1, prog / total);
      ctx.fillStyle = '#8a97a8'; ctx.textAlign = 'right';
      ctx.fillText(B ? 'CORE ' + Math.ceil(B.hp / B.max * 100) + '%' : (bossTime() ? 'CORE' : 'WAVE ' + (st.wave + 1) + '/' + waves.length + (cfg.boss ? ' + CORE' : '') + ' · ' + Math.max(0, Math.ceil(wave().secs - st.wt)) + 's'), W - 12, 16);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(232,238,245,.18)'; ctx.fillRect(12, 29, W - 24, 1.5); ctx.fillStyle = '#e10600'; ctx.fillRect(12, 28, (W - 24) * frac, 3);
      if (!B) { var acc = 0; waves.forEach(function (w, wi) { acc += w.secs; if (wi < waves.length - 1 || cfg.boss) { ctx.fillStyle = '#8a97a8'; ctx.fillRect(12 + (W - 24) * acc / total - .5, 25, 1, 9); } }); }
      ctx.fillStyle = '#e8eef5'; ctx.fillText(String(st.score), 12, 44);
      if (st.combo >= 5) { ctx.fillStyle = '#f1c14b'; ctx.fillText('×' + Math.min(4, 1 + Math.floor(st.combo / 5)) + ' combo', 12, 58); }
      if (kit.spread || kit.rapid) { ctx.textAlign = 'right'; ctx.fillStyle = '#7fd6ff'; ctx.fillText([kit.spread ? 'SPREAD' : '', kit.rapid ? 'RAPID' : ''].filter(Boolean).join(' · '), W - 12, 44); ctx.textAlign = 'left'; }
      if (st.banner > 0 && st.bannerText) {
        var a = Math.min(1, st.banner * 2), warn = /Warning|overloading/.test(st.bannerText);
        ctx.globalAlpha = warn ? a * (Math.floor(st.t * 6) % 2 ? 1 : .55) : a;
        ctx.fillStyle = 'rgba(5,7,13,.72)'; ctx.fillRect(0, H / 2 - 26, W, 52);
        ctx.fillStyle = warn ? '#e10600' : '#e8eef5'; ctx.fillRect(0, H / 2 - 26, W, 1); ctx.fillRect(0, H / 2 + 25, W, 1);
        ctx.font = '600 15px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.fillText(st.bannerText.toUpperCase(), W / 2, H / 2 + 1); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
      }
    }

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
    function result(win) { return { win: win, score: st.score, chips: st.chips, wave: Math.min(st.wave + 1, waves.length), waves: waves.length, boss: !!st.bossDown, combo: st.best, kills: st.kills }; }
    function end(win) {
      if (over) return; over = true; running = false; cancelAnimationFrame(raf); draw();
      snd(win ? 'unlock' : 'fail'); nova.classList.remove('on');
      msg.classList.add('on'); msg.innerHTML = '';
      var r = result(win);
      if (cfg.sim) {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Simulation complete' : 'Simulated ship lost'));
        msg.appendChild(h('p', null, 'Score ' + st.score + (st.score > (cfg.best || 0) ? '. A new best.' : '.') + (win ? (st.bossDown ? ' Core destroyed.' : ' Clean flying.') : ' Reached wave ' + r.wave + ' of ' + r.waves + '. No harm done. It was only the simulator.')));
        if (cfg.creditsFor) msg.appendChild(h('p', { class: 'sr-fcred' }, '+' + cfg.creditsFor(r) + ' space credits'));
      } else {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Clear' : 'Ship lost'));
        msg.appendChild(h('p', null, win ? 'You made it through.' + (st.bossDown ? ' The core is down.' : '') : 'The shield ran out on wave ' + r.wave + '. Nobody was hurt. Go again.'));
      }
      var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, cfg.sim ? 'Back to the ship' : (win ? 'Carry on' : 'Retry from the checkpoint'));
      go.addEventListener('click', function () { stop(); done(r); });
      msg.appendChild(go);
    }
    function stop() { running = false; over = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
    function kd(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/Arrow|^[wasd]$/.test(k)) { keys[k] = true; e.preventDefault(); } if ((k === ' ' || k === 'b') && running) { e.preventDefault(); fireNova(); } }
    function ku(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; }
    function vis() { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!over && st.t > 0) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    function pt(e) { var r = cv.getBoundingClientRect(); target = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H - 54 }; }
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pt(e); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch' || e.pointerType === 'pen') pt(e); });

    reset(); draw();
    msg.classList.add('on');
    msg.appendChild(h('p', { class: 'sr-kicker' }, cfg.title || 'Fly'));
    msg.appendChild(h('p', null, 'Drag to steer. Your ship fires by itself. ' + waves.length + ' wave' + (waves.length === 1 ? '' : 's') + (cfg.boss ? ', then break the core.' : '. Hold out until the bar is full.')));
    var got = [kit.spread ? 'spread shot' : '', kit.rapid ? 'rapid fire' : '', kit.shield ? '+' + kit.shield + ' shield' : '', kit.nova ? kit.nova + ' nova bomb' + (kit.nova > 1 ? 's' : '') + ' (tap Nova)' : ''].filter(Boolean);
    if (got.length) msg.appendChild(h('p', { class: 'sr-fkit' }, 'Armed: ' + got.join(', ') + '.'));
    if (assist) msg.appendChild(h('p', { class: 'sr-sub' }, 'Assist is on: slower rocks.'));
    var go = h('button', { class: 'sr-btn sr-primary sr-fgo', type: 'button' }, 'Go');
    go.addEventListener('click', start); msg.appendChild(go);
    return { stop: stop, state: function () { return st; }, skip: function () { end(true); }, nova: fireNova };
  };
})();
