/* SATs Reasoning Practice: the ships and rocks the flying sections share.
 * The Meridian's scout is drawn once from path data, nose up, and can be turned to any angle. The same data makes
 * the small SVG icon in the mission header. The drone is a red crab-saucer and the asteroids are shaded and cratered. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var S = SR.ship = {};

  /* every path lives in a 100 by 100 box with the nose at the top */
  S.HULL = 'M50 4 L58 28 L62 50 L85 69 L89 87 L70 80 L62 84 L58 95 L50 90 L42 95 L38 84 L30 80 L11 87 L15 69 L38 50 L42 28 Z';
  S.SPINE = 'M50 7 L55 30 L57 58 L55 86 L50 82 L45 86 L43 58 L45 30 Z';
  S.WING = 'M62 50 L85 69 L89 87 L70 80 L62 84 Z';
  S.STRIPE = 'M63 58 L82 72 L81 77 L62 66 Z';
  S.CANOPY = 'M50 17 L55 34 L50 41 L45 34 Z';
  S.PANELS = 'M50 41 L50 78 M45 56 L40 56 M55 56 L60 56 M64 70 L74 76 M36 70 L26 76';
  S.NOZZLE = 'M43 88 L47 88 L47 96 L43 96 Z';

  var P = {};
  function path(d) { if (typeof Path2D === 'undefined') return null; return P[d] || (P[d] = new Path2D(d)); }

  /* draw the ship centred on x, y. size is its height in pixels, ang is radians (0 points up), o = {flame: 0..1, t, blink} */
  S.draw = function (ctx, x, y, size, ang, o) {
    o = o || {};
    var k = size / 100, hull = path(S.HULL); if (!hull) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(k, k); ctx.translate(-50, -50);
    /* engine flame, two plumes that flicker */
    var fl = o.flame == null ? 0.5 : o.flame;
    if (fl > 0) {
      var fy = 96, len = 10 + fl * 22 * (0.8 + 0.2 * Math.sin((o.t || 0) * 38));
      [45, 55].forEach(function (cx, i) {
        var g = ctx.createLinearGradient(0, fy, 0, fy + len); g.addColorStop(0, 'rgba(255,238,200,.95)'); g.addColorStop(.35, 'rgba(255,90,40,.85)'); g.addColorStop(1, 'rgba(225,6,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 3.4, fy); ctx.lineTo(cx + 3.4, fy); ctx.lineTo(cx + Math.sin((o.t || 0) * 50 + i) * .8, fy + len); ctx.closePath(); ctx.fill();
      });
    }
    /* nozzles */
    ctx.fillStyle = '#10151e'; [0, 8].forEach(function (dx) { ctx.save(); ctx.translate(dx, 0); ctx.fill(path(S.NOZZLE)); ctx.restore(); });
    /* hull */
    var hg = ctx.createLinearGradient(10, 0, 90, 0); hg.addColorStop(0, '#2c3646'); hg.addColorStop(.5, '#46546a'); hg.addColorStop(1, '#2c3646');
    ctx.fillStyle = hg; ctx.fill(hull);
    ctx.lineJoin = 'round'; ctx.lineWidth = 2.2; ctx.strokeStyle = '#d7e0ec'; ctx.stroke(hull);
    /* red wing stripes, both sides */
    ctx.fillStyle = '#e10600'; ctx.fill(path(S.STRIPE));
    ctx.save(); ctx.translate(100, 0); ctx.scale(-1, 1); ctx.fill(path(S.STRIPE)); ctx.restore();
    /* spine */
    var sg = ctx.createLinearGradient(40, 0, 60, 0); sg.addColorStop(0, '#aab6c6'); sg.addColorStop(.5, '#f2f6fb'); sg.addColorStop(1, '#aab6c6');
    ctx.fillStyle = sg; ctx.fill(path(S.SPINE));
    /* panel lines */
    ctx.strokeStyle = 'rgba(16,21,30,.55)'; ctx.lineWidth = 1; ctx.stroke(path(S.PANELS));
    /* canopy */
    var cg = ctx.createLinearGradient(0, 17, 0, 41); cg.addColorStop(0, '#9fe3ff'); cg.addColorStop(1, '#1c4f72');
    ctx.fillStyle = cg; ctx.fill(path(S.CANOPY)); ctx.strokeStyle = '#0c1a26'; ctx.lineWidth = 1; ctx.stroke(path(S.CANOPY));
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(48.6, 21, 1.6, 7);
    /* wing tip lights: red to port, ice to starboard, pulsing */
    var on = Math.floor((o.t || 0) * 2.2) % 2 === 0;
    ctx.fillStyle = on ? '#ff4a3a' : '#7a1410'; ctx.beginPath(); ctx.arc(13, 86, 2.4, 0, 6.283); ctx.fill();
    ctx.fillStyle = on ? '#e8f4ff' : '#58708a'; ctx.beginPath(); ctx.arc(87, 86, 2.4, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  /* the small icon for headers and buttons, as an inline SVG string */
  S.svg = function (px) {
    return '<svg class="sr-shipico" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<path d="' + S.HULL + '" fill="#3b475b" stroke="#d7e0ec" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="' + S.SPINE + '" fill="#e8eef5"/>' +
      '<path d="' + S.STRIPE + '" fill="#e10600"/><path d="' + S.STRIPE + '" fill="#e10600" transform="translate(100 0) scale(-1 1)"/>' +
      '<path d="' + S.CANOPY + '" fill="#6fc4ee" stroke="#0c1a26" stroke-width="1"/>' +
      '<path d="' + S.PANELS + '" stroke="#10151e" stroke-opacity=".55" stroke-width="1.2" fill="none"/></svg>';
  };

  /* a hostile crab-saucer: red dome, two claws, a swinging eye */
  S.drone = function (ctx, x, y, size, t) {
    var k = size / 40;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    var sw = Math.sin((t || 0) * 5) * 2;
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#8a1a14';
    ctx.beginPath(); ctx.moveTo(-9, 4); ctx.quadraticCurveTo(-20, 6 + sw, -19, 14); ctx.moveTo(9, 4); ctx.quadraticCurveTo(20, 6 - sw, 19, 14); ctx.stroke();
    ctx.fillStyle = '#e10600'; ctx.beginPath(); ctx.arc(-19, 15, 3, 0, 6.283); ctx.arc(19, 15, 3, 0, 6.283); ctx.fill();
    var bg = ctx.createLinearGradient(0, -12, 0, 10); bg.addColorStop(0, '#ff5a4a'); bg.addColorStop(1, '#7c0f0a');
    ctx.fillStyle = bg; ctx.strokeStyle = '#2a0503'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 2, 17, 8, 0, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a0503'; ctx.beginPath(); ctx.arc(0, -2, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffe9c8'; ctx.beginPath(); ctx.arc(Math.sin((t || 0) * 2) * 2.4, -3, 2.6, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-12, 0, 24, 1.4);
    ctx.restore();
  };

  /* an asteroid outline with craters. rnd(a, b) gives a number in a range */
  S.makeRock = function (r, rnd) {
    var p = [], n = 10, i, cr = [];
    for (i = 0; i < n; i++) p.push([Math.cos(i / n * 6.283) * r * rnd(.74, 1.08), Math.sin(i / n * 6.283) * r * rnd(.74, 1.08)]);
    var c = r > 14 ? 3 : (r > 8 ? 2 : 0);
    for (i = 0; i < c; i++) cr.push({ x: rnd(-.5, .5) * r, y: rnd(-.5, .5) * r, r: rnd(.14, .26) * r });
    return { p: p, cr: cr };
  };
  S.drawRock = function (ctx, rk, r, hurt) {
    ctx.beginPath(); rk.p.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
    var g = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.1);
    g.addColorStop(0, hurt ? '#a79a92' : '#8d97a6'); g.addColorStop(.6, hurt ? '#5d524c' : '#4b5463'); g.addColorStop(1, '#232830');
    ctx.fillStyle = g; ctx.fill(); ctx.lineJoin = 'round'; ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(214,224,238,.7)'; ctx.stroke();
    rk.cr.forEach(function (c) {
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.283); ctx.fillStyle = 'rgba(14,18,26,.55)'; ctx.fill();
      ctx.beginPath(); ctx.arc(c.x, c.y, c.r, Math.PI * .9, Math.PI * 1.9); ctx.strokeStyle = 'rgba(214,224,238,.35)'; ctx.lineWidth = 1; ctx.stroke();
    });
  };
})();
