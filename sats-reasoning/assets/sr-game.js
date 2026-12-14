/* SATs Reasoning Practice: the small reward layer.
 * One pixel is added to a hidden picture for each correct answer. Nothing
 * here appears on the question screen, so exam conditions stay untouched.
 * There are no sounds and no animation on answers. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  /* White squares with crimson detail on black. Each figure is a shape he should be able to name in the paper. */
  var PAL = { w: '#f2f2f2', r: '#e10600' };
  var BG = '#000000';
  var IMAGES = [
    { id: 'triangle', bg: BG, accept: ['triangle', 'isosceles triangle', 'isosceles'], rows: [
      '.....rr.....', '....wwww....', '....wwww....', '...wwwwww...', '...wwwwww...', '..wwwwwwww..',
      '..wwwwwwww..', '.wwwwwwwwww.', '.wwwwwwwwww.', 'wwwwwwwwwwww'] },
    { id: 'arrow', bg: BG, accept: ['arrow', 'an arrow', 'right arrow'], rows: [
      '......r.....', '......rr....', '......rrr...', 'wwwwwwrrrr..', 'wwwwwwrrrrr.', 'wwwwwwrrrrr.',
      'wwwwwwrrrr..', '......rrr...', '......rr....', '......r.....'] },
    { id: 'trapezium', bg: BG, accept: ['trapezium', 'trapezoid'], rows: [
      '...rrrrrr...', '..wwwwwwww..', '..wwwwwwww..', '.wwwwwwwwww.', '.wwwwwwwwww.', 'wwwwwwwwwwww'] },
    { id: 'parallelogram', bg: BG, accept: ['parallelogram'], rows: [
      '.....wwwwwwr', '....wwwwwww.', '...wwwwwww..', '..wwwwwww...', '.wwwwwww....', 'rwwwwww.....'] },
    { id: 'kite', bg: BG, accept: ['kite'], rows: [
      '.....ww.....', '....wwww....', '...wwwwww...', '..wwwwwwww..', '...wwwwww...', '....wwww....',
      '....wwww....', '.....ww.....', '.....ww.....', '.....rr.....'] },
    { id: 'cross', bg: BG, accept: ['cross', 'plus', 'plus sign', 'a cross'], rows: [
      '....wwww....', '....wwww....', '....wwww....', 'wwwwrrrrwwww', 'wwwwrrrrwwww', 'wwwwrrrrwwww',
      '....wwww....', '....wwww....', '....wwww....'] },
    { id: 'right-angled triangle', bg: BG, accept: ['rightangled triangle', 'right angled triangle', 'right triangle', 'right angle triangle', 'rightangle triangle', 'triangle'], rows: [
      'r...........', 'ww..........', 'www.........', 'wwww........', 'wwwww.......', 'wwwwww......',
      'wwwwwww.....', 'wwwwwwww....', 'wwwwwwwww...', 'rrwwwwwwww..'] },
    { id: 'octagon', bg: BG, accept: ['octagon', 'circle'], rows: [
      '...wwwwww...', '..wwwwwwww..', '.wwwwwwwwww.', 'wwwwwwwwwwww', 'wwwwrrrrwwww', 'wwwwrrrrwwww',
      'wwwwwwwwwwww', '.wwwwwwwwww.', '..wwwwwwww..', '...wwwwww...'] }
  ];
  SR.IMAGES = IMAGES;

  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function cells(img) {
    var out = [];
    img.rows.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] !== '.') out.push([x, y]); });
    return out;
  }
  function order(img) { return SR.rng(hash(img.id)).shuffle(cells(img)); }

  SR.game = {
    fresh: function () { return { xp: 0, img: 0, n: 0, solved: [], laps: 0 }; },
    current: function (g) { return IMAGES[g.img % IMAGES.length]; },
    total: function (g) { return cells(SR.game.current(g)).length; },
    /* add one pixel; returns true when the picture has just been completed */
    reward: function (g) {
      g.xp++;
      g.n++;
      if (g.n >= SR.game.total(g)) { return true; }
      return false;
    },
    /* move on to the next picture (after it has been named or fully revealed) */
    next: function (g) { g.solved.push(SR.game.current(g).id); g.img++; g.n = 0; if (g.img % IMAGES.length === 0) g.laps++; },
    guess: function (g, text) {
      var t = String(text || '').toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim().replace(/^(a|an|the|its a|it is a|it is an|its an) /, '');
      return SR.game.current(g).accept.indexOf(t) >= 0;
    },
    /* fromN: how many pixels were showing last time. Newly earned ones fade in one after another. */
    draw: function (canvas, g, full, fromN) {
      var img = SR.game.current(g), size = img.rows[0].length, px = Math.floor(canvas.width / size);
      var ctx = canvas.getContext('2d'), ord = order(img), shown = full ? ord.length : g.n;
      var calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      var animate = !full && !calm && typeof fromN === 'number' && fromN >= 0 && fromN < g.n && typeof requestAnimationFrame === 'function';
      var base = animate ? fromN : shown;
      var on = {};
      ord.slice(0, base).forEach(function (c) { on[c[0] + ',' + c[1]] = 1; });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var y = 0; y < img.rows.length; y++) {
        for (var x = 0; x < size; x++) {
          var ch = img.rows[y][x];
          /* hidden pixels look exactly like the background, so the outline gives nothing away */
          ctx.fillStyle = ch !== '.' && on[x + ',' + y] ? PAL[ch] : img.bg;
          ctx.fillRect(x * px, y * px, px, px);
        }
      }
      if (!animate) return;
      var fresh = ord.slice(fromN, g.n), t0 = null;
      function frame(now) {
        if (t0 === null) t0 = now;
        var t = now - t0, pending = false;
        fresh.forEach(function (c, k) {
          var a = Math.max(0, Math.min(1, (t - 500 - k * 140) / 600));
          if (a < 1) pending = true;
          ctx.globalAlpha = 1; ctx.fillStyle = img.bg; ctx.fillRect(c[0] * px, c[1] * px, px, px);
          ctx.globalAlpha = a; ctx.fillStyle = PAL[img.rows[c[1]][c[0]]]; ctx.fillRect(c[0] * px, c[1] * px, px, px);
        });
        ctx.globalAlpha = 1;
        if (pending) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
