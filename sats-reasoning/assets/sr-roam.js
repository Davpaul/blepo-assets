/* SATs Reasoning Practice: free roam between the scenes of a mission.
 * The Meridian's scout flies a big open field of rock. Drag to steer (the nose follows the finger, and the further the
 * finger is from the ship the harder it thrusts), hold FIRE to shoot. Rocks break into smaller rocks, small ones leave
 * ore, and scan beacons hand out a hint or a shield. Nothing here can fail: bumping a rock just bounces the ship.
 * The scene ends when the ship reaches the glowing gate at the destination. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var R = SR.roam = {};
  var VW = 360, VH = 480, WORLD = 2600, MAXV = 300;

  R.run = function (host, cfg, done) {
    var h = cfg.h, snd = function (n) { if (SR.audio) SR.audio.sfx(n); }, SH = SR.ship;
    var wrap = h('div', { class: 'sr-flight sr-roam' });
    var cv = h('canvas', { class: 'sr-flight-cv', width: 10, height: 10, role: 'img', 'aria-label': 'Open space. Drag to fly your ship. Hold fire to shoot rocks.' });
    var msg = h('div', { class: 'sr-flight-msg' });
    var fire = h('button', { class: 'sr-fire', type: 'button', 'aria-label': 'Fire' }, h('span', null, 'FIRE'));
    wrap.appendChild(cv); wrap.appendChild(fire); wrap.appendChild(msg); host.appendChild(wrap);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    function size() {
      var w = Math.min(wrap.clientWidth || 360, 520); cv.style.width = w + 'px'; cv.style.height = Math.round(w * VH / VW) + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(w * VH / VW * dpr);
    }
    size(); window.addEventListener('resize', size);

    var rng = SR.rng ? SR.rng(cfg.seed || ((Math.random() * 4294967295) >>> 0)) : null;
    function rnd(a, b) { return a + (rng ? rng.next() : Math.random()) * (b - a); }
    function live(a, b) { return a + Math.random() * (b - a); }
    var st, raf = 0, last = 0, running = false, over = false, keys = {}, target = null, firing = false, stars = [];
    var start = { x: 380, y: WORLD - 380 }, gate = { x: WORLD - 420, y: 420, r: 48 };

    if (cfg.short) gate = { x: 1500, y: 1450, r: 48 };
    function newRock(x, y, size, vx, vy) {
      var r = size === 3 ? 30 : (size === 2 ? 18 : 10);
      return { x: x, y: y, size: size, r: r, vx: vx, vy: vy, a: live(0, 6), va: live(-.8, .8), rk: SH.makeRock(r, live), hp: size === 3 ? 3 : (size === 2 ? 2 : 1) };
    }
    function reset() {
      st = { t: 0, x: start.x, y: start.y, vx: 0, vy: 0, a: -Math.PI / 4, cx: start.x, cy: start.y, rocks: [], shots: [], fx: [], ore: [], got: 0, fire: 0, shake: 0, thrust: 0, docked: false, beacons: [], perks: { token: 0, shield: 0 }, scanned: 0 };
      var dx = gate.x - start.x, dy = gate.y - start.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      [.26, .5, .74].forEach(function (f, i) {
        var side = i % 2 ? 1 : -1, off = rnd(180, 300) * side;
        st.beacons.push({ x: start.x + dx * f + nx * off, y: start.y + dy * f + ny * off, t: 0, done: false, kind: i === 1 ? 'shield' : 'token', ping: rnd(0, 3) });
      });
      var i = 0, tries = 0;
      while (i < 46 && tries++ < 600) {
        var x = rnd(60, WORLD - 60), y = rnd(60, WORLD - 60);
        if (Math.hypot(x - start.x, y - start.y) < 220 || Math.hypot(x - gate.x, y - gate.y) < 200) continue;
        if (st.beacons.some(function (b) { return Math.hypot(b.x - x, b.y - y) < 130; })) continue;
        var sz = rnd(0, 1) < .3 ? 3 : (rnd(0, 1) < .55 ? 2 : 1), sp = rnd(10, 38), an = rnd(0, 6.283);
        st.rocks.push(newRock(x, y, sz, Math.cos(an) * sp, Math.sin(an) * sp)); i++;
      }
      stars = []; for (var s = 0; s < 90; s++) stars.push({ x: rnd(0, VW), y: rnd(0, VH), z: rnd(.15, .9) });
    }
    function boom(x, y, n, big) { for (var i = 0; i < n; i++) { var a = live(0, 6.283), s = live(30, big ? 170 : 110); st.fx.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: live(.3, .7), t: 0 }); } st.fx.push({ x: x, y: y, ring: 1, life: .4, t: 0, r: big ? 46 : 22 }); }

    function breakRock(r) {
      boom(r.x, r.y, r.size * 4, r.size === 3); snd('boom');
      if (r.size > 1) for (var i = 0; i < 2; i++) { var an = live(0, 6.283); st.rocks.push(newRock(r.x + Math.cos(an) * 6, r.y + Math.sin(an) * 6, r.size - 1, r.vx + Math.cos(an) * 50, r.vy + Math.sin(an) * 50)); }
      else { var n = 1 + (Math.random() < .5 ? 1 : 0); for (var k = 0; k < n; k++) st.ore.push({ x: r.x, y: r.y, vx: live(-30, 30), vy: live(-30, 30), t: 0 }); }
    }

    function update(dt) {
      st.t += dt; st.shake = Math.max(0, st.shake - dt);
      var turnIn = 0, thr = 0;
      if (keys.ArrowLeft || keys.a) turnIn -= 1; if (keys.ArrowRight || keys.d) turnIn += 1; if (keys.ArrowUp || keys.w) thr = 1;
      if (turnIn) { st.a += turnIn * 3.6 * dt; target = null; }
      else if (target) {
        var wx = st.cx - VW / 2 + target.x, wy = st.cy - VH / 2 + target.y, dx = wx - st.x, dy = wy - st.y, dist = Math.hypot(dx, dy);
        if (dist > 6) {
          var want = Math.atan2(dx, -dy), diff = ((want - st.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI, step = 6.5 * dt;
          st.a += Math.abs(diff) < step ? diff : Math.sign(diff) * step;
          if (Math.abs(diff) < 1.3 && dist > 26) thr = Math.min(1, (dist - 26) / 110);
        }
      }
      st.thrust = thr;
      st.vx += Math.sin(st.a) * thr * 520 * dt; st.vy += -Math.cos(st.a) * thr * 520 * dt;
      var damp = Math.exp(-1.1 * dt); st.vx *= damp; st.vy *= damp;
      var sp = Math.hypot(st.vx, st.vy); if (sp > MAXV) { st.vx *= MAXV / sp; st.vy *= MAXV / sp; }
      st.x += st.vx * dt; st.y += st.vy * dt;
      if (st.x < 20) { st.x = 20; st.vx = Math.abs(st.vx) * .5; } if (st.x > WORLD - 20) { st.x = WORLD - 20; st.vx = -Math.abs(st.vx) * .5; }
      if (st.y < 20) { st.y = 20; st.vy = Math.abs(st.vy) * .5; } if (st.y > WORLD - 20) { st.y = WORLD - 20; st.vy = -Math.abs(st.vy) * .5; }
      st.cx += (st.x + st.vx * .25 - st.cx) * Math.min(1, dt * 4); st.cy += (st.y + st.vy * .25 - st.cy) * Math.min(1, dt * 4);
      /* firing, with a little help aiming at whatever is nearly in front */
      st.fire -= dt;
      if ((firing || keys[' ']) && st.fire <= 0) {
        st.fire = .2; var ang = st.a, best = .28, near = null;
        st.rocks.forEach(function (r) { var d = Math.hypot(r.x - st.x, r.y - st.y); if (d > 380) return; var df = ((Math.atan2(r.x - st.x, -(r.y - st.y)) - st.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; if (Math.abs(df) < best) { best = Math.abs(df); near = df; } });
        if (near !== null) ang += near * .85;
        st.shots.push({ x: st.x + Math.sin(st.a) * 16, y: st.y - Math.cos(st.a) * 16, vx: Math.sin(ang) * 560 + st.vx * .3, vy: -Math.cos(ang) * 560 + st.vy * .3, life: .85 }); snd('laser');
      }
      st.shots.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; });
      st.rocks.forEach(function (r) {
        r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt;
        if (r.x < r.r) { r.x = r.r; r.vx = Math.abs(r.vx); } if (r.x > WORLD - r.r) { r.x = WORLD - r.r; r.vx = -Math.abs(r.vx); }
        if (r.y < r.r) { r.y = r.r; r.vy = Math.abs(r.vy); } if (r.y > WORLD - r.r) { r.y = WORLD - r.r; r.vy = -Math.abs(r.vy); }
        if (!r.dead && Math.hypot(r.x - st.x, r.y - st.y) < r.r + 11) {
          var nx = st.x - r.x, ny = st.y - r.y, L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
          st.x = r.x + nx * (r.r + 12); st.y = r.y + ny * (r.r + 12);
          var dot = st.vx * nx + st.vy * ny; if (dot < 0) { st.vx -= 1.7 * dot * nx; st.vy -= 1.7 * dot * ny; }
          if (st.bump === undefined || st.t - st.bump > .35) { st.bump = st.t; st.shake = .18; snd('hit'); }
        }
      });
      st.shots.forEach(function (s) {
        if (s.dead) return;
        st.rocks.forEach(function (r) { if (!s.dead && !r.dead && Math.hypot(s.x - r.x, s.y - r.y) < r.r + 3) { s.dead = true; r.hp--; if (r.hp <= 0) { r.dead = true; breakRock(r); } else { boom(s.x, s.y, 3, false); r.vx += s.vx * .02; r.vy += s.vy * .02; } } });
      });
      st.shots = st.shots.filter(function (s) { return !s.dead && s.life > 0; }); st.rocks = st.rocks.filter(function (r) { return !r.dead; });
      st.ore.forEach(function (o) {
        o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= .97; o.vy *= .97;
        var d = Math.hypot(o.x - st.x, o.y - st.y);
        if (d < 90) { o.x += (st.x - o.x) * Math.min(1, dt * 5); o.y += (st.y - o.y) * Math.min(1, dt * 5); }
        if (d < 16) { o.dead = true; st.got++; snd('pickup'); if (st.got % 10 === 0) { st.perks.shield++; snd('unlock'); st.note = 'Ten ore. Wren turned it into a shield.'; st.noteT = 3; } }
      });
      st.ore = st.ore.filter(function (o) { return !o.dead; });
      /* beacons: stay close for a second or so */
      st.beacons.forEach(function (b) {
        if (b.done) return;
        if (Math.hypot(b.x - st.x, b.y - st.y) < 78) { b.t += dt; if (b.t >= 1.2) { b.done = true; st.scanned++; st.perks[b.kind]++; snd('unlock'); st.note = b.kind === 'token' ? 'Beacon scanned. You gained a free hint.' : 'Beacon scanned. You gained a shield.'; st.noteT = 3; boom(b.x, b.y, 18, true); } }
        else b.t = Math.max(0, b.t - dt * 1.5);
      });
      st.noteT = Math.max(0, (st.noteT || 0) - dt);
      st.fx.forEach(function (f) { f.t += dt; if (!f.ring) { f.x += f.vx * dt; f.y += f.vy * dt; } }); st.fx = st.fx.filter(function (f) { return f.t < f.life; });
      if (!st.docked && Math.hypot(gate.x - st.x, gate.y - st.y) < gate.r) dock();
    }

    function toScreen(x, y) { return [x - st.cx + VW / 2, y - st.cy + VH / 2]; }
    function edgeArrow(wx, wy, col, label) {
      var p = toScreen(wx, wy);
      if (p[0] > 8 && p[0] < VW - 8 && p[1] > 44 && p[1] < VH - 8) return;
      var cx = VW / 2, cy = VH / 2, dx = p[0] - cx, dy = p[1] - cy, s = Math.min((cx - 22) / Math.abs(dx || 1e-6), (cy - 50) / Math.abs(dy || 1e-6));
      var ax = cx + dx * s, ay = cy + dy * s, an = Math.atan2(dy, dx);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -7); ctx.lineTo(-3, 0); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
      if (label) { ctx.fillStyle = col; ctx.font = '500 10px ui-monospace, Menlo, monospace'; ctx.textAlign = ax > cx ? 'right' : 'left'; ctx.fillText(label, ax + (ax > cx ? -14 : 14), ay + (ay < cy ? 14 : -10)); ctx.textAlign = 'left'; }
    }
    function draw() {
      var k = cv.width / VW; ctx.setTransform(k, 0, 0, k, 0, 0);
      var bg = ctx.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#04060b'); bg.addColorStop(1, '#0a0f1a'); ctx.fillStyle = bg; ctx.fillRect(0, 0, VW, VH);
      stars.forEach(function (s) { var x = ((s.x - st.cx * s.z * .4) % VW + VW) % VW, y = ((s.y - st.cy * s.z * .4) % VH + VH) % VH; ctx.fillStyle = 'rgba(232,238,245,' + (.2 + s.z * .6) + ')'; ctx.fillRect(x, y, s.z * 2, s.z * 2); });
      ctx.save(); if (st.shake > 0) ctx.translate(live(-3, 3), live(-3, 3));
      /* faint grid so the open field has a sense of scale */
      ctx.strokeStyle = 'rgba(232,238,245,.05)'; ctx.lineWidth = 1; var gs = 200, ox = -((st.cx - VW / 2) % gs), oy = -((st.cy - VH / 2) % gs);
      ctx.beginPath(); for (var gx = ox; gx < VW; gx += gs) { ctx.moveTo(gx, 0); ctx.lineTo(gx, VH); } for (var gy = oy; gy < VH; gy += gs) { ctx.moveTo(0, gy); ctx.lineTo(VW, gy); } ctx.stroke();
      /* the gate */
      var gp = toScreen(gate.x, gate.y), pulse = .5 + .5 * Math.sin(st.t * 3);
      ctx.save(); ctx.translate(gp[0], gp[1]);
      ctx.beginPath(); ctx.arc(0, 0, gate.r + 10 + pulse * 5, 0, 6.283); ctx.strokeStyle = 'rgba(225,6,0,' + (.25 + pulse * .2) + ')'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, gate.r, 0, 6.283); ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 3; ctx.setLineDash([14, 8]); ctx.lineDashOffset = -st.t * 20; ctx.stroke(); ctx.setLineDash([]);
      var gg = ctx.createRadialGradient(0, 0, 4, 0, 0, gate.r); gg.addColorStop(0, 'rgba(225,6,0,.35)'); gg.addColorStop(1, 'rgba(225,6,0,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, gate.r, 0, 6.283); ctx.fill(); ctx.restore();
      /* beacons */
      st.beacons.forEach(function (b) {
        var p = toScreen(b.x, b.y); if (p[0] < -60 || p[0] > VW + 60 || p[1] < -60 || p[1] > VH + 60) return;
        ctx.save(); ctx.translate(p[0], p[1]); var col = b.done ? '#5a6678' : '#e8eef5';
        ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 0); ctx.lineTo(0, 11); ctx.lineTo(-9, 0); ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
        if (!b.done) { ctx.beginPath(); ctx.arc(0, 0, 78, 0, 6.283); ctx.strokeStyle = 'rgba(232,238,245,' + (.12 + .1 * Math.sin(st.t * 2 + b.ping)) + ')'; ctx.lineWidth = 1; ctx.stroke(); if (b.t > 0) { ctx.beginPath(); ctx.arc(0, 0, 16, -Math.PI / 2, -Math.PI / 2 + 6.283 * Math.min(1, b.t / 1.2)); ctx.strokeStyle = '#e10600'; ctx.lineWidth = 3; ctx.stroke(); } }
        ctx.restore();
      });
      ctx.translate(VW / 2 - st.cx, VH / 2 - st.cy);
      st.rocks.forEach(function (r) { if (Math.abs(r.x - st.cx) > VW / 2 + 40 || Math.abs(r.y - st.cy) > VH / 2 + 40) return; ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); SH.drawRock(ctx, r.rk, r.r, r.hp < (r.size === 3 ? 3 : r.size === 2 ? 2 : 1)); ctx.restore(); });
      st.ore.forEach(function (o) { ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.t * 2); ctx.fillStyle = '#e8eef5'; ctx.strokeStyle = '#e10600'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(4, 0); ctx.lineTo(0, 5); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); });
      st.shots.forEach(function (s) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.atan2(s.vx, -s.vy)); var g = ctx.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, '#ff5a46'); g.addColorStop(1, 'rgba(255,90,70,0)'); ctx.fillStyle = g; ctx.fillRect(-1.6, 0, 3.2, 14); ctx.restore(); });
      st.fx.forEach(function (f) { var a = 1 - f.t / f.life; if (f.ring) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (f.t / f.life), 0, 6.283); ctx.strokeStyle = 'rgba(255,170,120,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = 'rgba(255,' + (120 + (a * 100 | 0)) + ',70,' + a + ')'; ctx.fillRect(f.x, f.y, 3, 3); } });
      SH.draw(ctx, st.x, st.y, 40, st.a, { flame: st.thrust, t: st.t });
      ctx.restore();
      /* readouts and pointers */
      ctx.font = '500 10px ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#8a97a8'; ctx.textAlign = 'left';
      ctx.fillText('DEST  ' + (cfg.dest || 'GATE').toUpperCase(), 12, 14);
      ctx.fillText('BEACONS ' + st.scanned + '/3   ORE ' + st.got, 12, 28);
      var gd = Math.round(Math.hypot(gate.x - st.x, gate.y - st.y) / 10);
      ctx.textAlign = 'right'; ctx.fillStyle = '#e8eef5'; ctx.fillText(gd + ' km', VW - 12, 14); ctx.textAlign = 'left';
      edgeArrow(gate.x, gate.y, '#e10600', gd + ' km');
      st.beacons.forEach(function (b) { if (!b.done) edgeArrow(b.x, b.y, 'rgba(232,238,245,.45)', ''); });
      /* a small scope, bottom left */
      var sx = 12, sy = VH - 92, ss = 80, f = ss / WORLD;
      ctx.fillStyle = 'rgba(4,6,11,.7)'; ctx.fillRect(sx, sy, ss, ss); ctx.strokeStyle = 'rgba(232,238,245,.3)'; ctx.lineWidth = 1; ctx.strokeRect(sx + .5, sy + .5, ss, ss);
      ctx.fillStyle = 'rgba(138,151,168,.7)'; st.rocks.forEach(function (r) { ctx.fillRect(sx + r.x * f, sy + r.y * f, 1.4, 1.4); });
      st.beacons.forEach(function (b) { ctx.fillStyle = b.done ? '#5a6678' : '#e8eef5'; ctx.fillRect(sx + b.x * f - 1.5, sy + b.y * f - 1.5, 3, 3); });
      ctx.fillStyle = '#e10600'; ctx.beginPath(); ctx.arc(sx + gate.x * f, sy + gate.y * f, 3, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#e8eef5'; ctx.fillRect(sx + st.x * f - 1.5, sy + st.y * f - 1.5, 3, 3);
      if (st.noteT > 0 && st.note) { ctx.textAlign = 'center'; ctx.fillStyle = '#e8eef5'; ctx.font = '500 11px ui-monospace, Menlo, monospace'; ctx.fillText(st.note, VW / 2, 54); ctx.textAlign = 'left'; }
    }

    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      update(dt * (cfg.fast || 1)); draw();
    }
    function begin() { if (running || over) return; msg.innerHTML = ''; msg.classList.remove('on'); running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    function dock() {
      if (st.docked) return; st.docked = true; over = true; running = false; cancelAnimationFrame(raf); draw(); snd('unlock');
      msg.classList.add('on'); msg.innerHTML = '';
      msg.appendChild(h('p', { class: 'sr-kicker' }, 'Docked'));
      msg.appendChild(h('p', null, (cfg.dest || 'The gate') + ' ahead. ' + st.scanned + ' beacon' + (st.scanned === 1 ? '' : 's') + ' scanned, ' + st.got + ' ore collected.'));
      var go = h('button', { class: 'sr-btn sr-primary', type: 'button' }, 'Carry on');
      go.addEventListener('click', function () { stop(); done({ perks: st.perks, ore: st.got, beacons: st.scanned }); });
      msg.appendChild(go);
    }
    function stop() { running = false; over = true; cancelAnimationFrame(raf); window.removeEventListener('resize', size); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
    function kd(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/Arrow|^[wasd ]$/.test(k)) { keys[k] = true; if (running) e.preventDefault(); } }
    function ku(e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; keys[k] = false; }
    function vis() { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!over && st.t > 0) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    function pt(e) { var r = cv.getBoundingClientRect(); target = { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH }; }
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pt(e); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch' || e.pointerType === 'pen') pt(e); });
    cv.addEventListener('pointerup', function () { target = null; }); cv.addEventListener('pointercancel', function () { target = null; });
    fire.addEventListener('pointerdown', function (e) { e.preventDefault(); firing = true; fire.classList.add('on'); fire.setPointerCapture && fire.setPointerCapture(e.pointerId); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { fire.addEventListener(n, function () { firing = false; fire.classList.remove('on'); }); });
    fire.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    reset(); draw();
    msg.classList.add('on');
    msg.appendChild(h('p', { class: 'sr-kicker' }, cfg.title || 'Open space'));
    msg.appendChild(h('p', null, 'Drag to fly: the nose follows your finger. Hold FIRE to break rocks. Fly through the gate at ' + (cfg.dest || 'the end') + '. Hover by a beacon to scan it for a hint or a shield.'));
    var go = h('button', { class: 'sr-btn sr-primary sr-fgo', type: 'button' }, 'Go');
    go.addEventListener('click', begin); msg.appendChild(go);
    return { stop: stop, state: function () { return st; }, warp: function () { st.x = gate.x - 30; st.y = gate.y + 30; st.vx = st.vy = 0; if (!running) { dock(); } }, skip: function () { dock(); } };
  };
})();
