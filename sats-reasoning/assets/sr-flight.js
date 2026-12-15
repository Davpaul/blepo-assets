/* SATs Reasoning Practice: the flying sections of the graduation missions.
 * A small top-down shooter in the asteroids family: drag to steer, the ship fires by itself, big rocks break into
 * smaller ones, drones shoot back, and some missions end with a boss rock. Ice white and steel on black, red for danger.
 * It is a game for a ten year old: no deaths without a retry, and "assist" slows everything down after a few failures. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var F = SR.flight = {};
  var W = 360, H = 480;

  /* how each tier flies: the ramp from "easy to see" to "keep your head" */
  F.config = function (tier, which) {
    var t = Math.max(1, Math.min(5, tier)), second = which === 2;
    return {
      seconds: [0, 40, 50, 60, 70, 80][t] + (second ? 10 : 0),
      shield: (second ? 3 : 4) + (t >= 4 ? 1 : 0),
      rate: [0, .7, .85, 1, 1.15, 1.3][t] + (second ? .2 : 0),
      speed: [0, 62, 72, 82, 92, 102][t] + (second ? 8 : 0),
      drones: t >= 2 ? [0, 0, .1, .15, .2, .25][t] + (second ? .06 : 0) : 0,
      boss: second && t >= 3 ? [0, 0, 0, 110, 150, 200][t] : 0,
      tier: t, second: second
    };
  };

  F.run = function (host, cfg, done) {
    var h = cfg.h;
    var assist = !!cfg.assist, slow = assist ? .7 : 1;
    var wrap = h('div', { class: 'sr-flight' });
    var cv = h('canvas', { class: 'sr-flight-cv', width: 10, height: 10, 'aria-label': 'Flying game. Drag to steer your ship.', role: 'img' });
    var msg = h('div', { class: 'sr-flight-msg' });
    wrap.appendChild(cv); wrap.appendChild(msg); host.appendChild(wrap);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      var w = Math.min(wrap.clientWidth || 360, 520); cv.style.width = w + 'px'; cv.style.height = Math.round(w * H / W) + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    }
    size(); window.addEventListener('resize', size);

    var st, raf = 0, last = 0, running = false, over = false, keys = {}, target = null, snd = function (n) { if (SR.audio) SR.audio.sfx(n); };
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function reset() {
      st = { t: 0, shield: cfg.shield + (cfg.bonusShield || 0), maxShield: cfg.shield + (cfg.bonusShield || 0), x: W / 2, y: H - 70, inv: 0, fire: 0, score: 0, rocks: [], shots: [], bad: [], drones: [], ups: [], fx: [], stars: [], shake: 0, spawn: 1, boss: null, cd: 3.2 };
      for (var i = 0; i < 40; i++) st.stars.push({ x: rnd(0, W), y: rnd(0, H), z: rnd(.3, 1) });
      if (cfg.boss) st.boss = { x: W / 2, y: -80, hp: cfg.boss, max: cfg.boss, t: 0, fire: 2, ang: 0, shape: shape(8, 44) };
    }
    function shape(n, r) { var p = []; for (var i = 0; i < n; i++) p.push([Math.cos(i / n * 6.283) * r * rnd(.72, 1.08), Math.sin(i / n * 6.283) * r * rnd(.72, 1.08)]); return p; }
    function rock(x, y, size, vx, vy) { var r = size === 3 ? 28 : (size === 2 ? 17 : 9); return { x: x, y: y, size: size, r: r, vx: vx, vy: vy, a: rnd(0, 6), va: rnd(-1.4, 1.4), rk: SR.ship.makeRock(r, rnd), hp: size === 3 ? 2 : 1 }; }
    function boom(x, y, n, big) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), s = rnd(30, big ? 190 : 120); st.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.3, .7), t: 0 }); } st.fx.push({ x: x, y: y, ring: 1, life: .4, t: 0, r: big ? 50 : 24 }); }

    function hurt() {
      if (st.inv > 0 || cfg.god) return;
      st.shield--; st.inv = 1.4; st.shake = .35; snd('hit'); boom(st.x, st.y, 14, false);
      if (st.shield <= 0) end(false);
    }
    function split(r, byShot) {
      boom(r.x, r.y, r.size * 4, r.size === 3); snd('boom'); st.score += r.size * 10;
      if (r.size > 1) for (var i = 0; i < 2; i++) st.rocks.push(rock(r.x, r.y, r.size - 1, r.vx + (i ? 40 : -40) + rnd(-15, 15), Math.max(30, r.vy * .9) + rnd(0, 20)));
      else if (Math.random() < (cfg.tier >= 2 ? .12 : .08) && st.shield < st.maxShield) st.ups.push({ x: r.x, y: r.y, vy: 50 });
    }

    function update(dt) {
      st.t += dt; st.inv = Math.max(0, st.inv - dt); st.shake = Math.max(0, st.shake - dt);
      /* steering */
      var sp = 260, dx = 0, dy = 0;
      if (keys.ArrowLeft || keys.a) dx -= 1; if (keys.ArrowRight || keys.d) dx += 1; if (keys.ArrowUp || keys.w) dy -= 1; if (keys.ArrowDown || keys.s) dy += 1;
      if (dx || dy) { st.x += dx * sp * dt; st.y += dy * sp * dt; target = null; }
      else if (target) { var ex = target.x - st.x, ey = target.y - st.y; st.x += ex * Math.min(1, dt * 12); st.y += ey * Math.min(1, dt * 12); }
      st.x = Math.max(14, Math.min(W - 14, st.x)); st.y = Math.max(40, Math.min(H - 20, st.y));
      /* firing */
      st.fire -= dt;
      if (st.fire <= 0) { st.fire = .2; st.shots.push({ x: st.x - 5, y: st.y - 12, vy: -540 }, { x: st.x + 5, y: st.y - 12, vy: -540 }); if (((st.score / 3) | 0) % 3 === 0) snd('laser'); }
      st.shots.forEach(function (s) { s.y += s.vy * dt; }); st.shots = st.shots.filter(function (s) { return s.y > -10; });
      /* spawning (not while the boss is the whole fight) */
      st.cd -= dt;
      if (st.cd <= 0 && !(st.boss && st.boss.y > -40 && false)) {
        st.spawn -= dt;
        if (st.spawn <= 0) {
          st.spawn = 1 / (cfg.rate * (st.boss ? .6 : 1)) * rnd(.6, 1.4) / (assist ? .8 : 1);
          if (Math.random() < cfg.drones) st.drones.push({ x: rnd(40, W - 40), y: -20, t: rnd(0, 6), fire: rnd(.8, 1.6), hp: 2 });
          else st.rocks.push(rock(rnd(20, W - 20), -34, Math.random() < .45 ? 3 : 2, rnd(-22, 22), cfg.speed * slow * rnd(.75, 1.3)));
        }
      }
      st.rocks.forEach(function (r) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; if (r.x < r.r) r.vx = Math.abs(r.vx); if (r.x > W - r.r) r.vx = -Math.abs(r.vx); });
      st.drones.forEach(function (d) { d.t += dt; d.y += 38 * slow * dt; d.x += Math.sin(d.t * 1.6) * 70 * dt; d.fire -= dt; if (d.fire <= 0 && d.y > 10 && d.y < H - 140) { d.fire = 1.9 / slow; var a = Math.atan2(st.y - d.y, st.x - d.x); st.bad.push({ x: d.x, y: d.y, vx: Math.cos(a) * 110 * slow, vy: Math.sin(a) * 110 * slow }); } });
      st.bad.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; });
      st.ups.forEach(function (u) { u.y += u.vy * dt; });
      /* boss */
      var B = st.boss;
      if (B) {
        B.t += dt; B.y = Math.min(90, B.y + 60 * dt); B.x = W / 2 + Math.sin(B.t * .7) * 100; B.ang += dt * .4; B.fire -= dt;
        if (B.fire <= 0 && B.y > 60) { B.fire = (cfg.tier >= 5 ? 1.4 : 1.9) / slow; for (var k = -1; k <= 1; k++) { var a2 = Math.PI / 2 + k * .38; st.bad.push({ x: B.x, y: B.y + 30, vx: Math.cos(a2) * 100 * slow, vy: Math.sin(a2) * 100 * slow }); } }
      }
      /* shots hit things */
      st.shots.forEach(function (s) {
        if (s.dead) return;
        st.rocks.forEach(function (r) { if (!s.dead && !r.dead && Math.abs(s.x - r.x) < r.r + 3 && Math.abs(s.y - r.y) < r.r + 3) { s.dead = true; r.hp--; if (r.hp <= 0) { r.dead = true; split(r, true); } else boom(s.x, s.y, 3, false); } });
        st.drones.forEach(function (d) { if (!s.dead && !d.dead && Math.abs(s.x - d.x) < 14 && Math.abs(s.y - d.y) < 14) { s.dead = true; d.hp--; if (d.hp <= 0) { d.dead = true; st.score += 25; boom(d.x, d.y, 10, false); snd('boom'); if (st.shield < st.maxShield && Math.random() < .5) st.ups.push({ x: d.x, y: d.y, vy: 50 }); } } });
        if (B && !s.dead && Math.abs(s.x - B.x) < 40 && Math.abs(s.y - B.y) < 40) { s.dead = true; B.hp--; boom(s.x, s.y, 2, false); if (B.hp <= 0) { boom(B.x, B.y, 60, true); snd('boom'); st.boss = null; B = null; st.bossDown = true; end(true); } }
      });
      st.shots = st.shots.filter(function (s) { return !s.dead; }); st.rocks = st.rocks.filter(function (r) { return !r.dead && r.y < H + 50; }); st.drones = st.drones.filter(function (d) { return !d.dead && d.y < H + 30; });
      /* the ship gets hit */
      st.rocks.forEach(function (r) { if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r + 8) { r.dead = true; split(r); hurt(); } });
      st.drones.forEach(function (d) { if (Math.hypot(d.x - st.x, d.y - st.y) < 18) { d.dead = true; boom(d.x, d.y, 8, false); hurt(); } });
      st.bad.forEach(function (b) { if (Math.hypot(b.x - st.x, b.y - st.y) < 9) { b.dead = true; hurt(); } });
      if (B && Math.hypot(B.x - st.x, B.y - st.y) < 42) hurt();
      st.bad = st.bad.filter(function (b) { return !b.dead && b.y < H + 20 && b.y > -20 && b.x > -20 && b.x < W + 20; });
      st.rocks = st.rocks.filter(function (r) { return !r.dead; });
      st.ups.forEach(function (u) { if (Math.hypot(u.x - st.x, u.y - st.y) < 20) { u.dead = true; st.shield = Math.min(st.maxShield, st.shield + 1); snd('pickup'); } });
      st.ups = st.ups.filter(function (u) { return !u.dead && u.y < H + 20; });
      st.fx.forEach(function (f) { f.t += dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } }); st.fx = st.fx.filter(function (f) { return f.t < f.life; });
      st.stars.forEach(function (s) { s.y += 30 * s.z * dt; if (s.y > H) { s.y = 0; s.x = rnd(0, W); } });
      if (!cfg.boss && st.t >= cfg.seconds && !over) end(true);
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
        var bgr = ctx.createRadialGradient(-12, -12, 4, 0, 0, 52); bgr.addColorStop(0, '#5a2420'); bgr.addColorStop(1, '#14080a'); ctx.fillStyle = bgr; ctx.fill(); ctx.strokeStyle = '#e10600'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 11 + Math.sin(st.t * 6) * 1.5, 0, 6.283); ctx.fillStyle = '#ff3b2a'; ctx.shadowColor = '#ff3b2a'; ctx.shadowBlur = 16; ctx.fill(); ctx.restore();
      }
      st.drones.forEach(function (d) { SH.drone(ctx, d.x, d.y, 34, d.t); });
      st.shots.forEach(function (s) { var g = ctx.createLinearGradient(0, s.y - 8, 0, s.y + 6); g.addColorStop(0, 'rgba(255,90,70,0)'); g.addColorStop(1, '#ff5a46'); ctx.fillStyle = g; ctx.fillRect(s.x - 1.6, s.y - 8, 3.2, 14); });
      st.bad.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 6.283); ctx.fillStyle = '#ff7a5a'; ctx.shadowColor = '#ff3b2a'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0; });
      st.ups.forEach(function (u) { ctx.beginPath(); ctx.arc(u.x, u.y, 11, 0, 6.283); ctx.fillStyle = 'rgba(232,238,245,.12)'; ctx.fill(); ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#e10600'; ctx.fillRect(u.x - 6, u.y - 1.5, 12, 3); ctx.fillRect(u.x - 1.5, u.y - 6, 3, 12); });
      st.fx.forEach(function (f) { var a = 1 - f.t / f.life; if (f.ring) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (f.t / f.life), 0, 6.283); ctx.strokeStyle = 'rgba(255,170,120,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,' + (120 + (a * 100 | 0)) + ',70,' + a + ')'; ctx.fillRect(f.x, f.y, 3, 3); } });
      /* the ship blinks while it cannot be hurt */
      if (!(st.inv > 0 && Math.floor(st.t * 14) % 2)) SH.draw(ctx, st.x, st.y, 38, 0, { flame: .55 + (running ? .3 : 0), t: st.t });
      ctx.restore();
      /* readout */
      ctx.font = '500 10px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8a97a8'; ctx.fillText('SHIELD', 12, 16);
      for (var i = 0; i < st.maxShield; i++) { ctx.beginPath(); ctx.moveTo(62 + i * 14, 16); ctx.lineTo(67 + i * 14, 10); ctx.lineTo(72 + i * 14, 16); ctx.lineTo(67 + i * 14, 22); ctx.closePath(); ctx.fillStyle = i < st.shield ? '#e10600' : 'transparent'; ctx.fill(); ctx.strokeStyle = i < st.shield ? '#ff6a5a' : '#5a6678'; ctx.lineWidth = 1; ctx.stroke(); }
      var frac = B ? B.hp / B.max : 1 - Math.min(1, st.t / cfg.seconds);
      ctx.fillStyle = '#8a97a8'; ctx.textAlign = 'right'; ctx.fillText(B ? 'CORE' : 'CLEAR IN ' + Math.max(0, Math.ceil(cfg.seconds - st.t)) + 's', W - 12, 16); ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(232,238,245,.18)'; ctx.fillRect(12, 29, W - 24, 1.5); ctx.fillStyle = '#e10600'; ctx.fillRect(12, 28, (W - 24) * (B ? frac : 1 - frac), 3);
    }

    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      if (st.cd > 0 && st.cdShown !== Math.ceil(st.cd)) st.cdShown = Math.ceil(st.cd);
      update(dt * (cfg.fast || 1)); draw();
    }
    function start() {
      if (running || over) return;
      msg.innerHTML = ''; msg.classList.remove('on'); running = true; last = performance.now(); raf = requestAnimationFrame(frame);
    }
    function end(win) {
      if (over) return; over = true; running = false; cancelAnimationFrame(raf); draw();
      snd(win ? 'unlock' : 'fail');
      msg.classList.add('on'); msg.innerHTML = '';
      if (cfg.sim) {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Simulation complete' : 'Simulated ship lost'));
        msg.appendChild(h('p', null, 'Score ' + st.score + (st.score > (cfg.best || 0) ? '. A new best.' : '.') + (win ? ' Clean flying.' : ' No harm done. It was only the simulator.')));
      } else {
        msg.appendChild(h('p', { class: 'sr-kicker' }, win ? 'Clear' : 'Ship lost'));
        msg.appendChild(h('p', null, win ? 'You made it through.' : 'The shield ran out. Nobody was hurt. Go again.'));
      }
      var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, cfg.sim ? 'Back to the ship' : (win ? 'Carry on' : 'Retry from the checkpoint'));
      go.addEventListener('click', function () { stop(); done({ win: win, score: st.score }); });
      msg.appendChild(go);
    }
    function stop() { running = false; over = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
    function kd(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/Arrow|^[wasd]$/.test(k)) { keys[k] = true; e.preventDefault(); } }
    function ku(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; }
    function vis() { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!over && st.t > 0) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    function pt(e) { var r = cv.getBoundingClientRect(); target = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H - 54 }; }
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pt(e); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch' || e.pointerType === 'pen') pt(e); });

    reset(); draw();
    msg.classList.add('on');
    msg.appendChild(h('p', { class: 'sr-kicker' }, cfg.title || 'Fly'));
    msg.appendChild(h('p', null, 'Drag to steer. Your ship fires by itself. Shoot the rocks, dodge the rest, and ' + (cfg.boss ? 'break the core.' : 'hold out until the bar is full.')));
    if (assist) msg.appendChild(h('p', { class: 'sr-sub' }, 'Assist is on: slower rocks.'));
    var go = h('button', { class: 'sr-btn sr-primary sr-fgo', type: 'button' }, 'Go');
    go.addEventListener('click', start); msg.appendChild(go);
    return { stop: stop, state: function () { return st; }, skip: function () { end(true); } };
  };
})();
