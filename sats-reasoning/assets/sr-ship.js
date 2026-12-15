/* SATs Reasoning Practice: the ships and rocks the flying sections share.
 * The ship is built from parts (frame, wings, engines, paint, trim, exhaust, decal) bought in the hangar. It is drawn
 * nose up from path data and can be turned to any angle; the same data makes the small SVG icon in the headers. The drone is a red crab-saucer and the asteroids are shaded and cratered. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var S = SR.ship = {};

  /* ---------- the parts. Every path lives in a 100 by 100 box with the nose at the top. Wings are drawn for the
   * right side and mirrored. Everything here is looks only: no part changes how the ship flies. ---------- */
  var FRAMES = {
    scout: { body: 'M50 4 L57 26 L61 48 L61 82 L58 92 L50 88 L42 92 L39 82 L39 48 L43 26 Z', spine: 'M50 7 L55 30 L57 58 L55 86 L50 82 L45 86 L43 58 L45 30 Z', canopy: 'M50 17 L55 34 L50 41 L45 34 Z', tail: 88, glint: [48.6, 21, 7] },
    dart: { body: 'M50 0 L54 20 L57 50 L57 86 L54 93 L50 90 L46 93 L43 86 L43 50 L46 20 Z', spine: 'M50 4 L53 26 L54 60 L52 86 L50 84 L48 86 L46 60 L47 26 Z', canopy: 'M50 14 L53 30 L50 36 L47 30 Z', tail: 89, glint: [49.2, 17, 6] },
    hammer: { body: 'M50 6 L60 12 L66 30 L68 76 L64 90 L50 86 L36 90 L32 76 L34 30 L40 12 Z', spine: 'M50 10 L57 18 L60 50 L58 82 L50 80 L42 82 L40 50 L43 18 Z', canopy: 'M50 16 L57 26 L56 36 L44 36 L43 26 Z', tail: 86, glint: [46, 19, 6] },
    lancer: { body: 'M50 0 L53 24 L60 40 L60 50 L56 52 L57 86 L50 92 L43 86 L44 52 L40 50 L40 40 L47 24 Z', spine: 'M50 3 L52 28 L53 60 L52 86 L50 88 L48 86 L47 60 L48 28 Z', canopy: 'M50 20 L53 34 L50 40 L47 34 Z', tail: 88, glint: [49.2, 23, 6] },
    disc: { body: 'M50 12 C68 12 82 30 82 52 C82 74 68 88 50 88 C32 88 18 74 18 52 C18 30 32 12 50 12 Z', spine: 'M50 16 C56 16 58 30 58 50 C58 70 55 84 50 84 C45 84 42 70 42 50 C42 30 44 16 50 16 Z', canopy: 'M50 26 C55 26 57 32 57 38 C57 44 54 46 50 46 C46 46 43 44 43 38 C43 32 45 26 50 26 Z', tail: 86, glint: [47, 29, 6] }
  };
  var WINGS = {
    scout: { d: 'M60 48 L85 69 L89 87 L70 80 L60 84 Z', tip: [87, 86] },
    delta: { d: 'M58 30 L90 84 L84 88 L58 82 Z', tip: [88, 85] },
    swept: { d: 'M60 62 L84 44 L90 46 L88 52 L62 78 Z', tip: [89, 47] },
    twin: { d: 'M59 42 L90 50 L90 55 L59 56 Z M59 66 L88 76 L88 81 L59 80 Z', tip: [90, 53] },
    stub: { d: 'M58 56 L70 62 L71 76 L58 76 Z', tip: [70, 70] },
    crescent: { d: 'M60 44 Q96 50 92 90 L86 88 Q86 62 60 70 Z', tip: [90, 89] }
  };
  var ENGINES = { twin: [[45, 4], [55, 4]], triple: [[42, 3.4], [50, 3.4], [58, 3.4]], heavy: [[50, 8]], quad: [[40, 3], [46, 3], [54, 3], [60, 3]] };
  var PAINT = { gunmetal: '#3b475b', arctic: '#c9d3df', crimson: '#7c1410', midnight: '#1d2b55', forest: '#24452f', sand: '#8a7650', carbon: '#15181d', violet: '#3f2a5e', gold: '#9c7a2a' };
  var TRIM = { red: '#e10600', ice: '#7fd6ff', gold: '#f1c14b', lime: '#7cff6b', white: '#f2f6fb', orange: '#ff8a1f', pink: '#ff5fa8' };
  var FLAME = { classic: ['#ffeec8', '#ff5a28', '#e10600'], ion: ['#e8fbff', '#4fc3ff', '#1a5cff'], plasma: ['#f0ffe8', '#5aff6b', '#0f8a3a'], violet: ['#f6e8ff', '#b46bff', '#5a1aa8'], gold: ['#fffbe0', '#ffd23a', '#c27a00'] };
  var DECALS = {
    none: null,
    chevron: 'M44 60 L50 54 L56 60 L56 64 L50 58 L44 64 Z M44 70 L50 64 L56 70 L56 74 L50 68 L44 74 Z',
    bolt: 'M52 46 L45 60 L50 60 L47 72 L56 56 L51 56 L54 46 Z',
    star: 'M50 53 L51.8 58.5 L57.6 58.5 L52.9 61.9 L54.7 67.4 L50 64 L45.3 67.4 L47.1 61.9 L42.4 58.5 L48.2 58.5 Z',
    racing: 'M46.6 40 L48.4 40 L48.4 84 L46.6 84 Z M51.6 40 L53.4 40 L53.4 84 L51.6 84 Z',
    number: 'text'
  };
  S.FRAMES = FRAMES; S.WINGS = WINGS; S.ENGINES = ENGINES; S.PAINT = PAINT; S.TRIM = TRIM; S.FLAME = FLAME; S.DECALS = DECALS;
  /* the shop list: what each part is called and what it costs in space credits. The first of each kind is free and fitted. */
  S.CATS = [
    { k: 'frame', name: 'Frame', items: [['scout', 'Scout', 0], ['dart', 'Dart', 180], ['hammer', 'Hammerhead', 260], ['lancer', 'Lancer', 320], ['disc', 'Saucer', 450]] },
    { k: 'wings', name: 'Wings', items: [['scout', 'Scout wings', 0], ['stub', 'Stubs', 60], ['delta', 'Delta', 140], ['swept', 'Swept blades', 200], ['twin', 'Twin fins', 240], ['crescent', 'Crescent', 300]] },
    { k: 'engine', name: 'Engines', items: [['twin', 'Twin', 0], ['heavy', 'Heavy single', 120], ['triple', 'Triple', 200], ['quad', 'Quad burn', 280]] },
    { k: 'paint', name: 'Paint', items: [['gunmetal', 'Gunmetal', 0], ['carbon', 'Carbon', 40], ['arctic', 'Arctic', 60], ['midnight', 'Midnight', 60], ['forest', 'Forest', 60], ['crimson', 'Crimson', 80], ['violet', 'Violet', 80], ['sand', 'Desert', 80], ['gold', 'Gold leaf', 200]] },
    { k: 'trim', name: 'Trim', items: [['red', 'Signal red', 0], ['white', 'White', 30], ['ice', 'Ice', 40], ['orange', 'Orange', 40], ['lime', 'Lime', 50], ['pink', 'Pink', 50], ['gold', 'Gold', 120]] },
    { k: 'flame', name: 'Exhaust', items: [['classic', 'Classic burn', 0], ['ion', 'Ion blue', 90], ['plasma', 'Plasma green', 110], ['violet', 'Void violet', 130], ['gold', 'Solar gold', 160]] },
    { k: 'decal', name: 'Decal', items: [['none', 'None', 0], ['chevron', 'Chevrons', 50], ['racing', 'Racing stripes', 70], ['bolt', 'Lightning', 90], ['star', 'Star', 90], ['number', 'Number 06', 110]] }
  ];
  S.DEFAULT = { frame: 'scout', wings: 'scout', engine: 'twin', paint: 'gunmetal', trim: 'red', flame: 'classic', decal: 'none' };
  S.look = Object.assign({}, S.DEFAULT);
  S.setLook = function (l) { S.look = S.clean(l); };
  S.clean = function (l) {
    var out = Object.assign({}, S.DEFAULT), lists = { frame: FRAMES, wings: WINGS, engine: ENGINES, paint: PAINT, trim: TRIM, flame: FLAME, decal: DECALS };
    if (l) Object.keys(lists).forEach(function (k) { if (l[k] && Object.prototype.hasOwnProperty.call(lists[k], l[k])) out[k] = l[k]; });
    return out;
  };
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); }
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  S.shade = shade;
  var STRIPE_BAND = 'M50 54 L100 70 L100 77 L50 61 Z';

  var P = {};
  function path(d) { if (typeof Path2D === 'undefined') return null; return P[d] || (P[d] = new Path2D(d)); }
  function mirrored(ctx, fn) { ctx.save(); ctx.translate(100, 0); ctx.scale(-1, 1); fn(); ctx.restore(); }

  /* draw the ship centred on x, y. size is its height in pixels, ang is radians (0 points up),
   * o = {flame: 0..1, t, look} where look overrides the fitted parts (the hangar previews with it) */
  S.draw = function (ctx, x, y, size, ang, o) {
    o = o || {};
    var L = o.look ? S.clean(o.look) : S.look, F = FRAMES[L.frame], Wg = WINGS[L.wings], E = ENGINES[L.engine], paint = PAINT[L.paint], trim = TRIM[L.trim], FL = FLAME[L.flame];
    var k = size / 100, body = path(F.body); if (!body) return;
    var t = o.t || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(k, k); ctx.translate(-50, -50);
    ctx.lineJoin = 'round';
    /* engine flames, one plume per nozzle */
    var fl = o.flame == null ? 0.5 : o.flame, fy = F.tail + 8;
    if (fl > 0) E.forEach(function (n, i) {
      var len = (10 + fl * 22 * (0.8 + 0.2 * Math.sin(t * 38 + i))) * (n[1] / 4 * .5 + .5), w = n[1] * .85;
      var g = ctx.createLinearGradient(0, fy, 0, fy + len); g.addColorStop(0, FL[0]); g.addColorStop(.35, FL[1]); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = .92; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(n[0] - w, fy); ctx.lineTo(n[0] + w, fy); ctx.lineTo(n[0] + Math.sin(t * 50 + i) * .8, fy + len); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    });
    /* nozzles */
    ctx.fillStyle = '#10151e'; E.forEach(function (n) { ctx.fillRect(n[0] - n[1] / 2 - .5, F.tail - 1, n[1] + 1, 9); });
    /* wings, under the body, with the trim band clipped inside them */
    var wg = ctx.createLinearGradient(50, 0, 95, 0); wg.addColorStop(0, shade(paint, .12)); wg.addColorStop(1, shade(paint, -.25));
    var wpath = path(Wg.d);
    function wing() {
      ctx.fillStyle = wg; ctx.fill(wpath); ctx.lineWidth = 2; ctx.strokeStyle = '#d7e0ec'; ctx.stroke(wpath);
      ctx.save(); ctx.clip(wpath); ctx.fillStyle = trim; ctx.fill(path(STRIPE_BAND)); ctx.restore();
    }
    wing(); mirrored(ctx, wing);
    /* body */
    var hg = ctx.createLinearGradient(15, 0, 85, 0); hg.addColorStop(0, shade(paint, -.2)); hg.addColorStop(.5, shade(paint, .18)); hg.addColorStop(1, shade(paint, -.2));
    ctx.fillStyle = hg; ctx.fill(body); ctx.lineWidth = 2.2; ctx.strokeStyle = '#d7e0ec'; ctx.stroke(body);
    /* spine */
    var sg = ctx.createLinearGradient(40, 0, 60, 0); sg.addColorStop(0, '#aab6c6'); sg.addColorStop(.5, '#f2f6fb'); sg.addColorStop(1, '#aab6c6');
    ctx.fillStyle = sg; ctx.fill(path(F.spine));
    /* decal */
    var dc = DECALS[L.decal];
    if (dc === 'text') { ctx.fillStyle = trim; ctx.font = '700 11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('06', 50, 64); ctx.textAlign = 'left'; }
    else if (dc) { ctx.save(); ctx.clip(body); ctx.fillStyle = trim; ctx.fill(path(dc)); ctx.restore(); }
    /* canopy */
    var cg = ctx.createLinearGradient(0, 14, 0, 46); cg.addColorStop(0, '#9fe3ff'); cg.addColorStop(1, '#1c4f72');
    ctx.fillStyle = cg; ctx.fill(path(F.canopy)); ctx.strokeStyle = '#0c1a26'; ctx.lineWidth = 1; ctx.stroke(path(F.canopy));
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(F.glint[0], F.glint[1], 1.6, F.glint[2]);
    /* wing tip lights: red to port, ice to starboard, pulsing */
    var on = Math.floor(t * 2.2) % 2 === 0, tp = Wg.tip;
    ctx.fillStyle = on ? '#ff4a3a' : '#7a1410'; ctx.beginPath(); ctx.arc(100 - tp[0], tp[1], 2.4, 0, 6.283); ctx.fill();
    ctx.fillStyle = on ? '#e8f4ff' : '#58708a'; ctx.beginPath(); ctx.arc(tp[0], tp[1], 2.4, 0, 6.283); ctx.fill();
    ctx.restore();
  };

  /* the small icon for headers and buttons, as an inline SVG string, in the fitted parts (or o.look) */
  var svgN = 0;
  S.svg = function (px, look) {
    var L = look ? S.clean(look) : S.look, F = FRAMES[L.frame], Wg = WINGS[L.wings], E = ENGINES[L.engine], paint = PAINT[L.paint], trim = TRIM[L.trim];
    var id = 'srs' + (++svgN), dc = DECALS[L.decal];
    function wing(m) { return '<g' + (m ? ' transform="translate(100 0) scale(-1 1)"' : '') + '><path d="' + Wg.d + '" fill="' + shade(paint, -.05) + '" stroke="#d7e0ec" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="' + STRIPE_BAND + '" fill="' + trim + '" clip-path="url(#' + id + 'w)"/></g>'; }
    return '<svg class="sr-shipico" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + id + 'w"><path d="' + Wg.d + '"/></clipPath><clipPath id="' + id + 'b"><path d="' + F.body + '"/></clipPath></defs>' +
      E.map(function (n) { return '<rect x="' + (n[0] - n[1] / 2) + '" y="' + (F.tail - 1) + '" width="' + n[1] + '" height="9" fill="#10151e"/>'; }).join('') +
      wing(false) + wing(true) +
      '<path d="' + F.body + '" fill="' + shade(paint, .05) + '" stroke="#d7e0ec" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="' + F.spine + '" fill="#e8eef5"/>' +
      (dc === 'text' ? '<text x="50" y="68" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="11" fill="' + trim + '">06</text>' : (dc ? '<path d="' + dc + '" fill="' + trim + '" clip-path="url(#' + id + 'b)"/>' : '')) +
      '<path d="' + F.canopy + '" fill="#6fc4ee" stroke="#0c1a26" stroke-width="1"/></svg>';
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
