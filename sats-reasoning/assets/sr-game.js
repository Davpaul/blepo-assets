/* SATs Reasoning Practice: the small reward layer.
 * One pixel is added to a hidden picture for each correct answer. Nothing
 * here appears on the question screen, so exam conditions stay untouched.
 * There are no sounds and no animation on answers. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  var PAL = {
    r: '#d62828', g: '#2a9d3c', b: '#7a4a21', w: '#f5f5f5', y: '#f4c430', c: '#4cc9f0', d: '#6b3e1f',
    o: '#e9852b', k: '#111111', p: '#f48fb1'
  };
  var IMAGES = [
    { id: 'apple', bg: '#e8f1f8', accept: ['apple'], rows: [
      '....b...', '...bgg..', '.rrrrrr.', 'rwrrrrrr', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..r..r..'] },
    { id: 'house', bg: '#cfeaf7', accept: ['house', 'home', 'cottage'], rows: [
      '....rr....', '...rrrr...', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr',
      '.yyyyyyyy.', '.yccyyccy.', '.yccyyccy.', '.yyyddyyy.', '.yyyddyyy.'] },
    { id: 'rocket', bg: '#0b1d3a', accept: ['rocket', 'spaceship', 'space ship', 'space rocket'], rows: [
      '.....rr.....', '....rrrr....', '....wwww....', '...wwwwww...', '...wwccww...', '...wwccww...',
      '...wwwwww...', '..rwwwwwwr..', '.rrwwwwwwrr.', '.rr.wwww.rr.', '.....oo.....', '.....yy.....'] },
    { id: 'cat', bg: '#f1ead9', accept: ['cat', 'kitten', 'kitty'], rows: [
      '.o........o.', '.oo......oo.', '.ooo....ooo.', '.oooooooooo.', 'oooooooooooo', 'ooggooooggoo',
      'ookkoooookkoo'.slice(0, 12), 'oooooppooooo', 'oooooooooooo', '.oooooooooo.', '..oooooooo..', '...oooooo...'] }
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
    draw: function (canvas, g, full) {
      var img = SR.game.current(g), size = img.rows[0].length, px = Math.floor(canvas.width / size);
      var ctx = canvas.getContext('2d'), show = full ? Infinity : g.n, ord = order(img), revealed = {};
      ord.slice(0, show).forEach(function (c) { revealed[c[0] + ',' + c[1]] = 1; });
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var y = 0; y < img.rows.length; y++) {
        for (var x = 0; x < size; x++) {
          var ch = img.rows[y][x], on = ch !== '.' && revealed[x + ',' + y];
          /* hidden pixels look exactly like the background, so the outline gives nothing away */
          ctx.fillStyle = on ? PAL[ch] : img.bg;
          ctx.fillRect(x * px, y * px, px, px);
        }
      }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
