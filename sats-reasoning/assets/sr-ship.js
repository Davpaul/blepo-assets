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
    manta: { body: 'M50 6 L58 24 L70 46 L74 70 L64 84 L56 80 L50 90 L44 80 L36 84 L26 70 L30 46 L42 24 Z', spine: 'M50 10 L55 28 L58 52 L56 78 L50 84 L44 78 L42 52 L45 28 Z', canopy: 'M50 22 L55 36 L50 44 L45 36 Z', tail: 86, glint: [48, 25, 6] },
    warden: { body: 'M50 2 L56 14 L64 18 L66 40 L72 52 L68 84 L58 94 L50 90 L42 94 L32 84 L28 52 L34 40 L36 18 L44 14 Z', spine: 'M50 6 L54 18 L58 44 L57 84 L50 86 L43 84 L42 44 L46 18 Z', canopy: 'M50 18 L56 30 L54 40 L46 40 L44 30 Z', tail: 90, glint: [47, 21, 6] },
    disc: { body: 'M50 12 C68 12 82 30 82 52 C82 74 68 88 50 88 C32 88 18 74 18 52 C18 30 32 12 50 12 Z', spine: 'M50 16 C56 16 58 30 58 50 C58 70 55 84 50 84 C45 84 42 70 42 50 C42 30 44 16 50 16 Z', canopy: 'M50 26 C55 26 57 32 57 38 C57 44 54 46 50 46 C46 46 43 44 43 38 C43 32 45 26 50 26 Z', tail: 86, glint: [47, 29, 6] }
  };
  var WINGS = {
    scout: { d: 'M60 48 L85 69 L89 87 L70 80 L60 84 Z', tip: [87, 86] },
    delta: { d: 'M58 30 L90 84 L84 88 L58 82 Z', tip: [88, 85] },
    swept: { d: 'M60 62 L84 44 L90 46 L88 52 L62 78 Z', tip: [89, 47] },
    twin: { d: 'M59 42 L90 50 L90 55 L59 56 Z M59 66 L88 76 L88 81 L59 80 Z', tip: [90, 53] },
    stub: { d: 'M58 56 L70 62 L71 76 L58 76 Z', tip: [70, 70] },
    crescent: { d: 'M60 44 Q96 50 92 90 L86 88 Q86 62 60 70 Z', tip: [90, 89] },
    raptor: { d: 'M60 40 L94 60 L92 66 L80 64 L88 86 L82 88 L60 74 Z', tip: [93, 62] }
  };
  var ENGINES = { twin: [[45, 4], [55, 4]], triple: [[42, 3.4], [50, 3.4], [58, 3.4]], heavy: [[50, 8]], quad: [[40, 3], [46, 3], [54, 3], [60, 3]], hex: [[41, 2.4], [45, 2.4], [48.5, 2.4], [51.5, 2.4], [55, 2.4], [59, 2.4]] };
  var PAINT = { gunmetal: '#3b475b', arctic: '#c9d3df', crimson: '#7c1410', midnight: '#1d2b55', forest: '#24452f', sand: '#8a7650', carbon: '#15181d', violet: '#3f2a5e', gold: '#9c7a2a', teal: '#1f5458', ember: '#7a3410', royal: '#22327a', pearl: '#e4dfd2', chrome: '#b9c4d2', lava: '#7a1c08', nebula: '#3a1f63', holo: '#5a6ad0' };
  var TRIM = { red: '#e10600', ice: '#7fd6ff', gold: '#f1c14b', lime: '#7cff6b', white: '#f2f6fb', orange: '#ff8a1f', pink: '#ff5fa8', teal: '#2fe0c8', violet: '#b46bff', neon: '#39ff14', rainbow: '#ff3b3b' };
  var FLAME = { classic: ['#ffeec8', '#ff5a28', '#e10600'], ion: ['#e8fbff', '#4fc3ff', '#1a5cff'], plasma: ['#f0ffe8', '#5aff6b', '#0f8a3a'], violet: ['#f6e8ff', '#b46bff', '#5a1aa8'], gold: ['#fffbe0', '#ffd23a', '#c27a00'], rose: ['#fff0f6', '#ff5fa8', '#a3105a'], star: ['#ffffff', '#dfe9ff', '#8fa8ff'], comet: ['#ffffff', '#9ff3ff', '#1a8cff'], rainbow: ['#ffffff', '#ff3b3b', '#7a00ff'] };
  var DECALS = {
    none: null,
    chevron: 'M44 60 L50 54 L56 60 L56 64 L50 58 L44 64 Z M44 70 L50 64 L56 70 L56 74 L50 68 L44 74 Z',
    bolt: 'M52 46 L45 60 L50 60 L47 72 L56 56 L51 56 L54 46 Z',
    star: 'M50 53 L51.8 58.5 L57.6 58.5 L52.9 61.9 L54.7 67.4 L50 64 L45.3 67.4 L47.1 61.9 L42.4 58.5 L48.2 58.5 Z',
    racing: 'M46.6 40 L48.4 40 L48.4 84 L46.6 84 Z M51.6 40 L53.4 40 L53.4 84 L51.6 84 Z',
    roundel: 'M43 60 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 Z',
    slash: 'M42 48 L46 48 L58 72 L54 72 Z',
    sparkle: 'M50 44 L52 48 L50 52 L48 48 Z M44 60 L46 64 L44 68 L42 64 Z M56 60 L58 64 L56 68 L54 64 Z',
    number: 'text'
  };
  /* the showpieces: an aura around the whole ship */
  var AURAS = { none: null, sparks: 1, orbit: 1, halo: 1, shield: 1, wake: 1 };
  S.AURAS = AURAS;
  S.FRAMES = FRAMES; S.WINGS = WINGS; S.ENGINES = ENGINES; S.PAINT = PAINT; S.TRIM = TRIM; S.FLAME = FLAME; S.DECALS = DECALS;
  /* the shop list: [id, name, price in space credits, what unlocks it]. The first of each kind comes with the ship.
   * The first rows are the original parts, open to buy as always. After them comes the showroom: flashier parts that
   * unlock at learning milestones first, then cost more credits, so there is always something ahead. Kinds of milestone
   * (counted in SR.hangar): lessons finished, kinds mastered, best run of days, graduation missions passed, nemeses
   * broken, simulator level, weak areas cleared. */
  S.CATS = [
    { k: 'frame', name: 'Frame', items: [['scout', 'Scout', 0], ['dart', 'Dart', 180], ['hammer', 'Hammerhead', 260], ['lancer', 'Lancer', 320], ['disc', 'Saucer', 450],
      ['manta', 'Manta', 1200, { lessons: 15 }], ['warden', 'Warden', 3500, { mastered: 40 }]] },
    { k: 'wings', name: 'Wings', items: [['scout', 'Scout wings', 0], ['stub', 'Stubs', 60], ['delta', 'Delta', 140], ['swept', 'Swept blades', 200], ['twin', 'Twin fins', 240], ['crescent', 'Crescent', 300],
      ['raptor', 'Raptor', 1600, { sim: 6 }]] },
    { k: 'engine', name: 'Engines', items: [['twin', 'Twin', 0], ['heavy', 'Heavy single', 120], ['triple', 'Triple', 200], ['quad', 'Quad burn', 280],
      ['hex', 'Hex array', 1400, { streak: 7 }]] },
    { k: 'paint', name: 'Paint', items: [['gunmetal', 'Gunmetal', 0], ['carbon', 'Carbon', 40], ['arctic', 'Arctic', 60], ['midnight', 'Midnight', 60], ['forest', 'Forest', 60], ['crimson', 'Crimson', 80], ['violet', 'Violet', 80], ['sand', 'Desert', 80], ['gold', 'Gold leaf', 200],
      ['teal', 'Deep teal', 300, { weak: 1 }], ['ember', 'Ember', 400, { lessons: 10 }], ['royal', 'Royal blue', 500, { nemesis: 1 }], ['pearl', 'Pearl', 800, { lessons: 30 }],
      ['chrome', 'Liquid chrome', 1500, { grad: 2 }], ['lava', 'Molten', 2500, { streak: 10 }], ['nebula', 'Nebula', 2200, { nemesis: 5 }], ['holo', 'Hologram', 3500, { mastered: 30 }]] },
    { k: 'trim', name: 'Trim', items: [['red', 'Signal red', 0], ['white', 'White', 30], ['ice', 'Ice', 40], ['orange', 'Orange', 40], ['lime', 'Lime', 50], ['pink', 'Pink', 50], ['gold', 'Gold', 120],
      ['teal', 'Teal', 200, { weak: 2 }], ['violet', 'Violet', 250, { sim: 4 }], ['neon', 'Neon pulse', 900, { lessons: 25 }], ['rainbow', 'Rainbow', 2400, { mastered: 25 }]] },
    { k: 'flame', name: 'Exhaust', items: [['classic', 'Classic burn', 0], ['ion', 'Ion blue', 90], ['plasma', 'Plasma green', 110], ['violet', 'Void violet', 130], ['gold', 'Solar gold', 160],
      ['rose', 'Rose', 600, { lessons: 12 }], ['star', 'Starfire', 1000, { weak: 4 }], ['comet', 'Comet tail', 2000, { nemesis: 3 }], ['rainbow', 'Rainbow burn', 3000, { lessons: 60 }]] },
    { k: 'decal', name: 'Decal', items: [['none', 'None', 0], ['chevron', 'Chevrons', 50], ['racing', 'Racing stripes', 70], ['bolt', 'Lightning', 90], ['star', 'Star', 90], ['number', 'Number 06', 110],
      ['roundel', 'Roundel', 300, { lessons: 6 }], ['slash', 'Slash', 450, { sim: 5 }], ['sparkle', 'Sparkles', 900, { nemesis: 2 }]] },
    { k: 'aura', name: 'Aura', items: [['none', 'None', 0], ['sparks', 'Stardust', 800, { lessons: 8 }], ['wake', 'Light wake', 1200, { weak: 3 }], ['orbit', 'Twin satellites', 1800, { streak: 5 }],
      ['halo', 'Halo', 2800, { grad: 3 }], ['shield', 'Force field', 4000, { mastered: 50 }]] }
  ];
  S.DEFAULT = { frame: 'scout', wings: 'scout', engine: 'twin', paint: 'gunmetal', trim: 'red', flame: 'classic', decal: 'none', aura: 'none' };
  S.look = Object.assign({}, S.DEFAULT);
  S.setLook = function (l) { S.look = S.clean(l); };
  S.clean = function (l) {
    var out = Object.assign({}, S.DEFAULT), lists = { frame: FRAMES, wings: WINGS, engine: ENGINES, paint: PAINT, trim: TRIM, flame: FLAME, decal: DECALS, aura: AURAS };
    if (l) Object.keys(lists).forEach(function (k) { if (l[k] && Object.prototype.hasOwnProperty.call(lists[k], l[k])) out[k] = l[k]; });
    return out;
  };
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); }
    return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')';
  }
  S.shade = shade;
  function hsl(h, sat, l) {
    h = ((h % 360) + 360) % 360 / 360; var q = l < .5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
    function c(t) { t = (t + 1) % 1; var v = t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; return ('0' + Math.round(v * 255).toString(16)).slice(-2); }
    return '#' + c(h + 1 / 3) + c(h) + c(h - 1 / 3);
  }
  function mix(a, b, f) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    function ch(s) { return Math.round(((x >> s) & 255) * (1 - f) + ((y >> s) & 255) * f); }
    return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1);
  }
  /* the living colours: some paints, trims and exhausts change as the ship flies */
  function livePaint(k, t) {
    if (k === 'holo') return hsl(220 + Math.sin(t * .7) * 120, .55, .45);
    if (k === 'lava') return mix('#5a1204', '#d4470c', .5 + .5 * Math.sin(t * 2.2));
    return PAINT[k];
  }
  function liveTrim(k, t) {
    if (k === 'rainbow') return hsl(t * 90, 1, .55);
    if (k === 'neon') return mix('#1d7a0a', '#7dff5a', .5 + .5 * Math.sin(t * 4));
    return TRIM[k];
  }
  function liveFlame(k, t) { if (k === 'rainbow') return ['#ffffff', hsl(t * 120, 1, .6), hsl(t * 120 + 90, 1, .45)]; return FLAME[k]; }
  var STRIPE_BAND = 'M50 54 L100 70 L100 77 L50 61 Z';

  var P = {};
  function path(d) { if (typeof Path2D === 'undefined') return null; return P[d] || (P[d] = new Path2D(d)); }
  function mirrored(ctx, fn) { ctx.save(); ctx.translate(100, 0); ctx.scale(-1, 1); fn(); ctx.restore(); }

  /* draw the ship centred on x, y. size is its height in pixels, ang is radians (0 points up),
   * o = {flame: 0..1, t, look} where look overrides the fitted parts (the hangar previews with it) */
  S.draw = function (ctx, x, y, size, ang, o) {
    o = o || {};
    var t = o.t || 0;
    var L = o.look ? S.clean(o.look) : S.look, F = FRAMES[L.frame], Wg = WINGS[L.wings], E = ENGINES[L.engine], paint = livePaint(L.paint, t), trim = liveTrim(L.trim, t), FL = liveFlame(L.flame, t);
    var k = size / 100, body = path(F.body); if (!body) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(k, k); ctx.translate(-50, -50);
    ctx.lineJoin = 'round';
    auraBack(ctx, L.aura, t, trim);
    /* engine flames, one plume per nozzle */
    var fl = o.flame == null ? 0.5 : o.flame, fy = F.tail + 8;
    if (fl > 0) E.forEach(function (n, i) {
      var len = (10 + fl * 22 * (0.8 + 0.2 * Math.sin(t * 38 + i))) * (n[1] / 4 * .5 + .5) * (L.flame === 'comet' || L.flame === 'rainbow' ? 1.9 : 1), w = n[1] * .85;
      if (L.flame === 'comet' || L.flame === 'rainbow') for (var sp = 0; sp < 3; sp++) { var ph = (t * 3 + sp / 3 + i * .17) % 1; ctx.fillStyle = FL[1]; ctx.globalAlpha = 1 - ph; ctx.fillRect(n[0] + Math.sin(sp * 7 + t * 9 + i) * 3 * ph, fy + len * (.4 + ph), 1.4, 1.4); ctx.globalAlpha = 1; }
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
    ctx.fillStyle = hg; ctx.fill(body);
    paintFx(ctx, L.paint, t, body, wpath);
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#d7e0ec'; ctx.stroke(body);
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
    if (L.trim === 'neon' || L.trim === 'rainbow') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 + .2 * Math.sin(t * 4); ctx.strokeStyle = trim; ctx.lineWidth = 3; ctx.stroke(body); ctx.restore(); }
    auraFront(ctx, L.aura, t, trim);
    ctx.restore();
  };
  /* paint finishes laid over the body: a sweeping shine on chrome, drifting gas and stars on the nebula, a glow on molten */
  function paintFx(ctx, k, t, body, wpath) {
    if (k === 'chrome' || k === 'gold' || k === 'pearl') {
      var p = ((t * .45) % 1.6) - .3, g = ctx.createLinearGradient(0, 0, 100, 100);
      var cl = function (v) { return Math.max(0, Math.min(1, v)); };
      g.addColorStop(cl(p - .12), 'rgba(255,255,255,0)'); g.addColorStop(cl(p), 'rgba(255,255,255,' + (k === 'chrome' ? .75 : .4) + ')'); g.addColorStop(cl(p + .12), 'rgba(255,255,255,0)');
      if (p > -.12 && p < 1.12) { ctx.save(); ctx.clip(body); ctx.fillStyle = g; ctx.fillRect(0, 0, 100, 100); ctx.restore(); }
    } else if (k === 'nebula') {
      ctx.save(); ctx.clip(body); ctx.globalCompositeOperation = 'lighter';
      [['rgba(255,80,190,.45)', 30, 1], ['rgba(80,170,255,.45)', 70, -1.3]].forEach(function (c) { var cx = 50 + Math.sin(t * .5 * c[2]) * 14, cy = c[1] + Math.cos(t * .4 * c[2]) * 10, g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 26); g.addColorStop(0, c[0]); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 100, 100); });
      ctx.fillStyle = 'rgba(255,255,255,.9)'; for (var i = 0; i < 9; i++) { var tw = .5 + .5 * Math.sin(t * 3 + i * 2.1); ctx.globalAlpha = tw; ctx.fillRect(42 + (i * 37 % 17), 22 + (i * 53 % 62), 1, 1); }
      ctx.restore();
    } else if (k === 'lava') {
      ctx.save(); ctx.clip(body); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 + .2 * Math.sin(t * 2.2);
      ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(44, 40); ctx.lineTo(52, 52); ctx.lineTo(47, 63); ctx.lineTo(55, 76); ctx.moveTo(56, 34); ctx.lineTo(51, 46); ctx.stroke(); ctx.restore();
    } else if (k === 'holo') {
      ctx.save(); ctx.clip(body); ctx.globalAlpha = .18; ctx.fillStyle = '#ffffff';
      for (var y = (t * 20) % 4; y < 100; y += 4) ctx.fillRect(0, y, 100, 1); ctx.restore();
    }
  }
  /* auras: drawn round the whole ship, some behind it and some in front */
  function auraBack(ctx, k, t, trim) {
    if (k === 'halo') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(50, 50, 20, 50, 50, 62); g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(.7, 'rgba(255,220,120,' + (.22 + .08 * Math.sin(t * 2)) + ')'); g.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(50, 50, 62, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,150,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(50, 50, 46, 46, 0, 0, 6.283); ctx.stroke();
      ctx.restore();
    } else if (k === 'wake') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 5; i++) { var ph = (t * 1.2 + i / 5) % 1; ctx.strokeStyle = trim; ctx.globalAlpha = (1 - ph) * .85; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14 - ph * 6, 70 + ph * 40); ctx.quadraticCurveTo(50, 40 + ph * 40, 86 + ph * 6, 70 + ph * 40); ctx.stroke(); }
      ctx.restore();
    }
  }
  function auraFront(ctx, k, t, trim) {
    if (k === 'sparks') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 14; i++) { var a = i * 2.4 + t * .6, r = 30 + (i * 13 % 26), tw = .5 + .5 * Math.sin(t * 5 + i * 1.7); ctx.globalAlpha = tw; ctx.fillStyle = i % 3 ? '#ffffff' : '#ffe39a'; ctx.fillRect(50 + Math.cos(a) * r, 50 + Math.sin(a) * r * 1.1, 1.6, 1.6); }
      ctx.restore();
    } else if (k === 'orbit') {
      for (var j = 0; j < 2; j++) {
        var a2 = t * 2 + j * Math.PI, ox = 50 + Math.cos(a2) * 46, oy = 50 + Math.sin(a2) * 16;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 7); g.addColorStop(0, trim); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, 7, 0, 6.283); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.arc(ox, oy, 2.4, 0, 6.283); ctx.fill();
      }
    } else if (k === 'shield') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(50, 50, 30, 50, 50, 58); g.addColorStop(0, 'rgba(120,200,255,0)'); g.addColorStop(.85, 'rgba(120,200,255,.28)'); g.addColorStop(1, 'rgba(180,230,255,.6)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(50, 50, 58, 0, 6.283); ctx.fill();
      for (var h = 0; h < 6; h++) { var aa = h * 1.047 + t * .8; ctx.strokeStyle = 'rgba(200,240,255,' + (.25 + .25 * Math.sin(t * 3 + h)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(50, 50, 56, aa, aa + .5); ctx.stroke(); }
      ctx.restore();
    }
  }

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
