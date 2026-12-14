/* SATs Reasoning Practice: the reward layer.
 * Every right answer reveals a few more pixels of a picture. Each picture is a space fact, drawn as an image:
 * a minimal line illustration with the fact set in type. A full picture goes into his collection.
 * Nothing here appears on the question screen, so exam conditions stay untouched. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  var W = 240, H = 320, B = 6, COLS = W / B, ROWS = Math.ceil(H / B), PER = 100;
  var INK = '#f2f2f2', RED = '#e10600', DIM = 'rgba(242,242,242,.35)';
  var FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';

  function ring(c, x, y, r, col, lw) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = col || INK; c.lineWidth = lw || 1.5; c.stroke(); }
  function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col || INK; c.fill(); }
  function line(c, pts, col, lw) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = col || INK; c.lineWidth = lw || 1.5; c.stroke(); }
  function ell(c, x, y, rx, ry, rot, col, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.strokeStyle = col || INK; c.lineWidth = lw || 1.5; c.stroke(); }

  /* Each fact is true and checked against NASA figures, rounded the way a Year 6 would round them. */
  var FACTS = [
    { id: 'saturn-floats', big: 'It would float.', body: ['Saturn is less dense than water.', 'In a bath big enough,', 'it would bob on the surface.'], tag: 'Saturn',
      art: function (c) { line(c, [[30, 150], [210, 150]], DIM, 1); ring(c, 120, 118, 34); ell(c, 120, 118, 62, 13, -0.25, RED, 1.5); c.fillStyle = 'rgba(0,0,0,1)'; c.fillRect(30, 151, 180, 30); for (var i = 0; i < 4; i++) line(c, [[50 + i * 40, 160 + (i % 2) * 6], [70 + i * 40, 160 + (i % 2) * 6]], DIM, 1); } },
    { id: 'venus-day', big: '243 > 225', body: ['A day on Venus lasts 243 Earth days.', 'Its year lasts only 225.', 'A day is longer than a year.'], tag: 'Venus',
      art: function (c) { ring(c, 120, 110, 50, DIM, 1); dot(c, 120, 110, 6, RED); ring(c, 170, 110, 14); line(c, [[160, 92], [176, 88]], INK, 1.5); } },
    { id: 'sunlight', big: '8 min 20 s', body: ['Sunlight takes about 8 minutes', 'and 20 seconds to reach Earth.', 'You see the Sun as it was.'], tag: 'The Sun',
      art: function (c) { ring(c, 50, 110, 26, RED, 2); for (var i = 0; i < 5; i++) line(c, [[86 + i * 22, 110], [98 + i * 22, 110]], INK, 1.5); ring(c, 205, 110, 8); } },
    { id: 'jupiter-earths', big: '1,300', body: ['About 1,300 Earths would fit', 'inside Jupiter.'], tag: 'Jupiter',
      art: function (c) { ring(c, 110, 110, 62); for (var i = -2; i <= 2; i++) line(c, [[60, 110 + i * 16], [160, 110 + i * 16]], DIM, 1); ell(c, 132, 128, 10, 6, 0, RED, 1.5); dot(c, 200, 160, 2.2); } },
    { id: 'olympus-mons', big: '2½ × Everest', body: ['Olympus Mons on Mars is about', '22 km high. Everest is under 9 km.'], tag: 'Mars',
      art: function (c) { line(c, [[20, 160], [70, 60], [120, 50], [170, 60], [220, 160]], RED, 1.8); line(c, [[150, 160], [170, 122], [190, 160]], INK, 1.5); line(c, [[20, 161], [220, 161]], DIM, 1); } },
    { id: 'sun-earths', big: '1.3 million', body: ['About 1.3 million Earths', 'would fit inside the Sun.'], tag: 'The Sun',
      art: function (c) { ring(c, 120, 230, 170, RED, 2); dot(c, 120, 92, 2.5, INK); } },
    { id: 'mercury-year', big: '88 days', body: ['A year on Mercury lasts', 'just 88 Earth days.'], tag: 'Mercury',
      art: function (c) { dot(c, 120, 110, 10, RED); ring(c, 120, 110, 44, DIM, 1); dot(c, 164, 110, 5); ring(c, 120, 110, 80, DIM, 1); } },
    { id: 'neptune-winds', big: '2,000 km/h', body: ['Winds on Neptune reach about', '2,000 km per hour. The fastest', 'in the Solar System.'], tag: 'Neptune',
      art: function (c) { ring(c, 120, 110, 46); for (var i = 0; i < 3; i++) line(c, [[40 + i * 10, 90 + i * 20], [210 - i * 10, 90 + i * 20]], i === 1 ? RED : DIM, 1.5); } },
    { id: 'iss-laps', big: '16 a day', body: ['The International Space Station', 'goes round Earth about 16 times', 'every day.'], tag: 'Earth',
      art: function (c) { ring(c, 120, 115, 50); ring(c, 120, 115, 68, DIM, 1); c.save(); c.translate(178, 78); line(c, [[-10, 0], [10, 0]], RED, 2); line(c, [[0, -5], [0, 5]], INK, 1.5); c.restore(); } },
    { id: 'uranus-side', big: '98°', body: ['Uranus is tipped right over.', 'It spins on its side, tilted', 'about 98 degrees.'], tag: 'Uranus',
      art: function (c) { ring(c, 120, 110, 40); ell(c, 120, 110, 14, 66, 0.07, RED, 1.5); line(c, [[40, 110], [200, 116]], DIM, 1); } },
    { id: 'moon-prints', big: 'Millions of years', body: ['Footprints on the Moon can last', 'for millions of years. There is', 'no wind to blow them away.'], tag: 'The Moon',
      art: function (c) { line(c, [[20, 150], [220, 150]], DIM, 1); [[70, 128], [100, 112], [130, 128], [160, 112]].forEach(function (p, i) { ell(c, p[0], p[1], 7, 12, 0.2, i === 3 ? RED : INK, 1.5); }); } },
    { id: 'moon-gap', big: '30 Earths', body: ['About 30 Earths would fit in a', 'row between Earth and the Moon.'], tag: 'The Moon',
      art: function (c) { for (var i = 0; i < 30; i++) ring(c, 22 + i * 6.6, 110, 3, i === 0 ? INK : DIM, 1); ring(c, 22, 110, 9); dot(c, 222, 110, 3, RED); } }
  ];
  SR.FACTS = FACTS;

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var orders = {};
  function order(f) {
    if (orders[f.id]) return orders[f.id];
    var all = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) all.push([x, y]);
    return (orders[f.id] = SR.rng(hash(f.id)).shuffle(all));
  }
  function shownFor(n) { return Math.min(COLS * ROWS, Math.round(COLS * ROWS * Math.min(1, n / PER))); }

  /* the finished picture, drawn once per fact */
  var plates = {};
  function plate(f) {
    if (plates[f.id] || typeof document === 'undefined') return plates[f.id];
    var cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2;
    var c = cv.getContext('2d'); c.scale(2, 2);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(242,242,242,.18)'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, W - 1, H - 1);
    c.lineCap = 'round'; c.lineJoin = 'round';
    f.art(c);
    c.fillStyle = RED; c.font = '500 9px ' + FONT; c.fillText(String(f.tag).toUpperCase(), 16, 206);
    c.fillStyle = INK; c.font = '700 26px ' + FONT;
    var big = f.big; while (c.measureText(big).width > W - 32 && c.font.indexOf('700 1') < 0) { c.font = c.font.replace(/700 (\d+)px/, function (m, n) { return '700 ' + (n - 2) + 'px'; }); }
    c.fillText(big, 16, 236);
    c.font = '400 11px ' + FONT; c.fillStyle = 'rgba(242,242,242,.82)';
    f.body.forEach(function (l, i) { c.fillText(l, 16, 258 + i * 15); });
    return (plates[f.id] = cv);
  }

  SR.game = {
    PER: PER,
    fresh: function () { return { xp: 0, img: 0, n: 0, facts: [], laps: 0 }; },
    current: function (g) { return FACTS[(g.img || 0) % FACTS.length]; },
    byId: function (id) { for (var i = 0; i < FACTS.length; i++) if (FACTS[i].id === id) return FACTS[i]; return null; },
    total: function () { return PER; },
    /* one right answer: more of the picture shows. Returns the fact when a picture has just been completed. */
    reward: function (g) {
      g.xp++; g.n = (g.n || 0) + 1;
      if (g.n < PER) return null;
      var f = SR.game.current(g);
      g.facts = (g.facts || []).filter(function (id) { return id !== f.id; }).concat([f.id]);
      g.img = (g.img || 0) + 1; g.n = 0; g.fresh = f.id;
      if (g.img % FACTS.length === 0) g.laps = (g.laps || 0) + 1;
      return f;
    },
    /* Draw fact f with n answers' worth showing. Pixels earned since fromN dissolve in one after another. */
    draw: function (canvas, f, n, fromN, speed) {
      var src = plate(f); if (!src) return;
      var ctx = canvas.getContext('2d'), sx = canvas.width / W, sy = canvas.height / H, ord = order(f);
      var shown = shownFor(n), from = typeof fromN === 'number' ? Math.min(shownFor(fromN), shown) : shown;
      var calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm) from = shown;
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      function block(c, a) {
        ctx.globalAlpha = a;
        ctx.drawImage(src, c[0] * B * 2, c[1] * B * 2, B * 2, B * 2, c[0] * B * sx, c[1] * B * sy, B * sx + 0.5, B * sy + 0.5);
      }
      for (var i = 0; i < from; i++) block(ord[i], 1);
      ctx.globalAlpha = 1;
      if (from >= shown) return;
      var fresh = ord.slice(from, shown), t0 = null, gap = Math.max(4, Math.min(60, 1800 / fresh.length)) * (speed || 1);
      (function frame(now) {
        if (t0 === null) t0 = now;
        var t = now - t0, pending = false;
        fresh.forEach(function (c, k) {
          var a = Math.max(0, Math.min(1, (t - 400 - k * gap) / 420));
          if (a < 1) pending = true;
          ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(c[0] * B * sx, c[1] * B * sy, B * sx + 0.5, B * sy + 0.5);
          if (a > 0) {
            block(c, a);
            if (a < 1) { ctx.globalAlpha = (1 - a) * 0.9; ctx.fillStyle = '#e10600'; ctx.fillRect(c[0] * B * sx, c[1] * B * sy, B * sx, B * sy); }
          }
        });
        ctx.globalAlpha = 1;
        if (pending) requestAnimationFrame(frame);
      })(typeof performance !== 'undefined' ? performance.now() : 0);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
