/* SATs Reasoning Practice: the small reward layer.
 * One pixel is added to a hidden picture for each correct answer. Nothing
 * here appears on the question screen, so exam conditions stay untouched.
 * There are no sounds and no animation on answers. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  var PAL = {
    r: '#ff5d5d', g: '#4be3a0', b: '#9a6b3a', w: '#f4f6ff', y: '#ffd166', c: '#5ad1ff', d: '#6b3e1f',
    o: '#ff9f43', k: '#4a5280', p: '#ff8fd0', s: '#c3cce6', v: '#9b7bff', n: '#27346b'
  };
  var BG = '#0a1030';
  var IMAGES = [
    { id: 'rocket', bg: BG, accept: ['rocket', 'spaceship', 'space ship', 'space rocket'], rows: [
      '.....rr.....', '....rrrr....', '....wwww....', '...wwwwww...', '...wwccww...', '...wwccww...',
      '...wwwwww...', '..rwwwwwwr..', '.rrwwwwwwrr.', '.rr.wwww.rr.', '.....oo.....', '.....yy.....'] },
    { id: 'saturn', bg: BG, accept: ['saturn', 'planet', 'ringed planet', 'a planet'], rows: [
      '....oooo....', '..oooooooo..', '.oooooooooo.', 'oooooooooooo', 'wwwwwwwwwwww', 'wwwwwwwwwwww',
      'oooooooooooo', '.oooooooooo.', '..oooooooo..', '....oooo....'] },
    { id: 'ufo', bg: BG, accept: ['ufo', 'flying saucer', 'saucer', 'alien ship', 'spaceship ufo'], rows: [
      '....cccc....', '...cccccc...', '...cccccc...', '..ssssssss..', 'ssssssssssss', 'syysyysyysyy',
      '.ssssssssss.', '..y......y..', '.y........y.'] },
    { id: 'astronaut', bg: BG, accept: ['astronaut', 'spaceman', 'space man', 'cosmonaut'], rows: [
      '...wwwwww...', '..wwwwwwww..', '..wcccccww..', '..wcccccww..', '..wwwwwwww..', '...wwwwww...',
      '.wwwwrrwwww.', 'wwwwwrrwwwww', 'ww.wwwwwwwww'.slice(0, 12), 'ww.wwwwww.ww', '...ww....ww.'.slice(0, 12), '...ww....ww.'] },
    { id: 'moon', bg: BG, accept: ['moon', 'the moon', 'full moon'], rows: [
      '...ssssss...', '.sssssssssss', 'ssskkssssssss'.slice(0, 12), 'sssskksssskk', 'ssssssssskks', 'ssksssssssss',
      'sskkssskkssk', 'sssssssskkss', '.sssksssssss', '...ssssss...'] },
    { id: 'comet', bg: BG, accept: ['comet', 'shooting star', 'asteroid'], rows: [
      'v...........', '.vv.........', '..vvv.......', '...vvvvwww..', '....vvwwwwww', '.....vwwwwww',
      '....vvwwwwww', '...vvvvwww..', '..vvv.......', '.vv.........', 'v...........'] }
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
      var t = String(text || '').toLowerCase().replace(/[^a-z ]/g, '').trim();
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
