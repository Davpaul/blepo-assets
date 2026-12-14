/* SATs Reasoning Practice: drawing, geometry, measures, time and "explain" families, each following a
 * kind of question set in the real papers (see sr-papers.js). New wording and numbers each time. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR, U = SR.util;
  function def(o) {
    o.paper = o.paper || 'reasoning';
    var ty = SR.familyType && SR.familyType[o.id];
    o.topic = o.topic || (ty && SR.typeById[ty] ? SR.typeById[ty].group : 'Geometry');
    if (o.guess === undefined) o.guess = 0.04;
    SR.templates.push(o);
  }
  var num = U.num;
  function key(c) { return c[0] + ',' + c[1]; }
  function isPrime(n) { if (n < 2) return false; for (var i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; }
  function explainQ(o) {
    /* write-only: he explains in his own words and the marking looks for the numbers or ideas that prove it */
    return { fmt: 'explain', text: o.text, model: o.model, keys: o.keys || [], show: o.model,
      plan: o.plan, working: o.working || [o.model], pic: o.pic, table: o.table };
  }
  /* a small random polyomino shape inside a box, as cells */
  function blob(r, w, h, n) {
    var cells = [[r.int(0, w - 1), r.int(0, h - 1)]], tries = 0;
    while (cells.length < n && tries++ < 200) {
      var c = r.pick(cells), d = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c[0] + d[0], y = c[1] + d[1];
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      if (cells.some(function (p) { return p[0] === x && p[1] === y; })) continue;
      cells.push([x, y]);
    }
    return cells;
  }

  /* ===================== Reflection and translation ===================== */
  def({
    id: 'draw_reflect', tier: 2, title: 'Reflect a shape in a mirror line', guess: 0.01,
    gen: function (r) {
      var vert = r.chance(0.6), W = vert ? 10 : 8, H = vert ? 8 : 10, at = vert ? 5 : 5, n = r.int(3, 6);
      var shape = blob(r, vert ? 4 : W, vert ? H : 4, n).map(function (c) { return vert ? [c[0] + (r.chance(0.3) ? 1 : 0), c[1]] : [c[0], c[1] + 1]; });
      shape = shape.filter(function (c) { return vert ? c[0] < at : c[1] >= at; });
      if (shape.length < 3) return this.gen(r);
      var img = shape.map(function (c) { return vert ? [2 * at - 1 - c[0], c[1]] : [c[0], 2 * at - 1 - c[1]]; });
      return {
        fmt: 'draw', text: 'Reflect the shaded shape in the mirror line. Shade the squares of the reflection.', draw: { mode: 'cells', w: W, h: H, given: shape, mirror: { axis: vert ? 'v' : 'h', at: at }, key: img },
        show: 'The reflected shape is shown outlined in red', plan: 'Each square moves to the same distance on the other side of the mirror line',
        working: ['Count how far each square is from the mirror line.', 'Its reflection is the same distance away on the other side, in the same row' + (vert ? '' : ' column') + '.']
      };
    }
  });
  def({
    id: 'draw_translate', tier: 3, title: 'Translate a shape on a coordinate grid', guess: 0.01,
    gen: function (r) {
      var four = r.chance(0.5), lo = four ? -6 : 0, hi = four ? 6 : 10;
      var x0 = r.int(lo, hi - 3), y0 = r.int(lo, hi - 3), tri = [[x0, y0], [x0 + r.int(1, 3), y0], [x0, y0 + r.int(1, 3)]];
      var dx = r.int(-6, 6), dy = r.int(-6, 6);
      if ((!dx && !dy) || Math.abs(dx) + Math.abs(dy) < 3) return this.gen(r);
      var img = tri.map(function (p) { return [p[0] + dx, p[1] + dy]; });
      if (img.some(function (p) { return p[0] < lo || p[0] > hi || p[1] < lo || p[1] > hi; })) return this.gen(r);
      var dir = (dx ? Math.abs(dx) + ' ' + (dx > 0 ? 'right' : 'left') : '') + (dx && dy ? ' and ' : '') + (dy ? Math.abs(dy) + ' ' + (dy > 0 ? 'up' : 'down') : '');
      return {
        fmt: 'draw', text: 'The triangle is translated ' + dir + '. Tap the three corners of the triangle in its new position.',
        draw: { mode: 'points', xmin: lo, xmax: hi, ymin: lo, ymax: hi, polys: [{ pts: tri, cls: 'shp fill' }], need: 3, key: img },
        show: img.map(function (p) { return '(' + p[0] + ', ' + p[1] + ')'; }).join(', '), plan: 'Move every corner by the same amount: ' + dir,
        working: tri.map(function (p, i) { return '(' + p[0] + ', ' + p[1] + ') moves to (' + img[i][0] + ', ' + img[i][1] + ')'; })
      };
    }
  });
  def({
    id: 'trans_describe', tier: 2, title: 'Describe a translation', guess: 0.02,
    gen: function (r) {
      var dx = r.int(1, 6), dy = r.int(1, 5), right = r.chance(0.5), up = r.chance(0.5);
      var a = [r.int(1, 3), r.int(1, 3)], from = [[a[0], a[1]], [a[0] + 2, a[1]], [a[0], a[1] + 2]];
      var sx = right ? dx : -dx, sy = up ? dy : -dy, b = from.map(function (p) { return [p[0] + sx + (right ? 0 : 7), p[1] + sy + (up ? 0 : 6)]; });
      var A = from.map(function (p) { return [p[0] + (right ? 0 : 7), p[1] + (up ? 0 : 6)]; });
      return {
        fmt: 'fill', text: 'Shape A is translated to shape B. Complete the sentence: the shape has moved ? squares ' + (right ? 'right' : 'left') + ' and ? squares ' + (up ? 'up' : 'down') + '.',
        pic: { kind: 'coord', xmin: 0, xmax: 12, ymin: 0, ymax: 12, labelEvery: 2, polys: [{ pts: A, label: 'A' }, { pts: b, label: 'B', cls: 'shp' }] },
        blanks: [{ label: 'squares ' + (right ? 'right' : 'left'), answer: dx }, { label: 'squares ' + (up ? 'up' : 'down'), answer: dy }],
        show: dx + ' ' + (right ? 'right' : 'left') + ', ' + dy + ' ' + (up ? 'up' : 'down'), plan: 'Pick one corner of A and count how far it is to the same corner of B',
        working: ['Corner (' + A[0][0] + ', ' + A[0][1] + ') moves to (' + b[0][0] + ', ' + b[0][1] + ').', 'Across: ' + dx + ', up or down: ' + dy]
      };
    }
  });

  /* ===================== Coordinates ===================== */
  def({
    id: 'draw_complete_shape', tier: 3, title: 'Complete a shape from coordinates', guess: 0.01,
    gen: function (r) {
      var kind = r.pick(['square', 'rectangle', 'parallelogram']), x = r.int(-5, 1), y = r.int(-5, 1), w = r.int(2, 4), hgt = kind === 'square' ? w : r.int(2, 4), sk = kind === 'parallelogram' ? r.int(1, 2) : 0;
      var pts = [[x, y], [x + w, y], [x + w + sk, y + hgt], [x + sk, y + hgt]];
      if (pts.some(function (p) { return p[0] > 6 || p[1] > 6; })) return this.gen(r);
      var miss = r.int(0, 3), shown = pts.filter(function (p, i) { return i !== miss; });
      return {
        fmt: 'draw', text: 'Three corners of a ' + kind + ' are marked. Tap where the fourth corner goes.',
        draw: { mode: 'points', xmin: -6, xmax: 6, ymin: -6, ymax: 6, labelEvery: 2, points: shown.map(function (p) { return { x: p[0], y: p[1] }; }), need: 1, key: [pts[miss]], close: false },
        show: '(' + pts[miss][0] + ', ' + pts[miss][1] + ')', plan: 'Opposite sides of a ' + kind + ' are equal and parallel. Copy the move between two corners.',
        working: ['The missing corner is (' + pts[miss][0] + ', ' + pts[miss][1] + ').', 'Check: the sides opposite each other are the same length and direction.']
      };
    }
  });
  def({
    id: 'coord_rect_centre', tier: 4, title: 'Corners from the centre of a rectangle', guess: 0.01,
    gen: function (r) {
      var cx = r.int(20, 50), cy = r.int(15, 40), hw = r.int(5, 15), hh = r.int(4, 12);
      var A = [cx - hw, cy + hh], C = [cx, cy];
      return {
        fmt: 'fill', text: 'ABCD is a rectangle with sides parallel to the axes. A is the top left corner at (' + A[0] + ', ' + A[1] + '). The centre of the rectangle is at (' + C[0] + ', ' + C[1] + '). What are the coordinates of C, the bottom right corner?',
        blanks: [{ label: 'x', answer: cx + hw }, { label: 'y', answer: cy - hh }], show: '(' + (cx + hw) + ', ' + (cy - hh) + ')',
        plan: 'The centre is halfway, so the bottom right corner is the same distance past the centre as A is before it',
        working: ['From A to the centre: ' + hw + ' right and ' + hh + ' down.', 'Do the same again from the centre: (' + (cx + hw) + ', ' + (cy - hh) + ')']
      };
    }
  });

  /* ===================== Fractions of shapes, area, volume ===================== */
  def({
    id: 'draw_shade_fraction', tier: 2, title: 'Shade a fraction of a shape', guess: 0.02,
    gen: function (r) {
      var f = r.pick([[3, 4], [2, 3], [3, 5], [5, 8], [1, 6], [7, 10]]), m = r.pick([1, 2]), cols = f[1] * m, rows = r.pick([1, 2]), tot = cols * rows, k = tot * f[0] / f[1];
      if (cols > 10) return this.gen(r);
      return {
        fmt: 'draw', text: 'Shade ' + U.frac(f[0], f[1]) + ' of this rectangle.', draw: { mode: 'cells', w: cols, h: rows, count: k, hint: 'Tap squares to shade them.', example: Array.from({ length: k }, function (_, i) { return (i % cols) + ',' + Math.floor(i / cols); }) }, show: k + ' of the ' + tot + ' squares',
        plan: 'Find ' + U.frac(1, f[1]) + ' of ' + tot + ' squares, then multiply by ' + f[0], working: [tot + ' ÷ ' + f[1] + ' = ' + tot / f[1], tot / f[1] + ' × ' + f[0] + ' = ' + k + ' squares']
      };
    }
  });
  def({
    id: 'draw_same_area', tier: 3, title: 'Draw a shape with the same area', guess: 0.03,
    gen: function (r) {
      var base = r.int(3, 6), hgt = r.int(2, 4), area = base * hgt, isPar = r.chance(0.5);
      return {
        fmt: 'draw', text: (isPar ? 'A parallelogram has a base of ' + base + ' squares and a perpendicular height of ' + hgt + ' squares.' : 'A right-angled triangle has a base of ' + base * 2 + ' squares and a height of ' + hgt + ' squares.') + ' Shade a rectangle on the grid with the same area.',
        draw: { mode: 'cells', w: 10, h: 7, accept: function (resp) {
          if (resp.length !== area) return false;
          var xs = resp.map(function (k) { return +k.split(',')[0]; }), ys = resp.map(function (k) { return +k.split(',')[1]; });
          var w = Math.max.apply(null, xs) - Math.min.apply(null, xs) + 1, hh = Math.max.apply(null, ys) - Math.min.apply(null, ys) + 1;
          return w * hh === area;
        }, example: Array.from({ length: area }, function (_, i) { return (i % base) + ',' + Math.floor(i / base); }) }, show: 'Any rectangle with an area of ' + area + ' squares, for example ' + base + ' by ' + hgt,
        plan: isPar ? 'Area of a parallelogram is base × perpendicular height' : 'Area of a triangle is half of base × height',
        working: [isPar ? base + ' × ' + hgt + ' = ' + area : '½ × ' + base * 2 + ' × ' + hgt + ' = ' + area, 'Any ' + area + '-square rectangle works.']
      };
    }
  });
  def({
    id: 'area_equal_perimeter', tier: 4, title: 'Same perimeter, find the area', guess: 0.01,
    gen: function (r) {
      var sides = r.pick([[6, 'regular hexagon'], [5, 'regular pentagon'], [3, 'equilateral triangle'], [8, 'regular octagon']]), side = r.int(2, 12), per = sides[0] * side;
      if (per % 4) return this.gen(r);
      var sq = per / 4;
      return {
        text: U.A(sides[1]) + ' ' + sides[1] + ' and a square have the same perimeter. Each side of the ' + sides[1] + ' is ' + side + ' cm. What is the area of the square?', answer: sq * sq, suffix: ' cm²',
        plan: 'Find the perimeter, then the side of the square, then its area', wrongPlans: ['Multiply ' + side + ' by ' + side, 'Multiply ' + side + ' by ' + sides[0], 'Divide ' + side + ' by 4'],
        wrong: [per, sq, side * side, per * 4], steps: [{ q: 'What is the perimeter of the ' + sides[1] + '?', a: per, suffix: ' cm' }, { q: 'How long is each side of the square?', a: sq, suffix: ' cm' }],
        working: [sides[0] + ' × ' + side + ' = ' + per + ' cm', per + ' ÷ 4 = ' + sq + ' cm', sq + ' × ' + sq + ' = ' + sq * sq + ' cm²']
      };
    }
  });
  def({
    id: 'vol_same', tier: 4, title: 'Same volume, missing length', guess: 0.01,
    gen: function (r) {
      var c = r.pick([4, 6, 8, 10, 12]), v = c * c * c, a = r.pick([2, 3, 4, 6, 8]), b = r.pick([4, 6, 8, 9, 12]);
      if (v % (a * b) || v / (a * b) > 60 || a === b) return this.gen(r);
      return {
        text: 'A cube has edges of ' + c + ' cm. A cuboid has the same volume. The cuboid is ' + a + ' cm wide and ' + b + ' cm high. How long is the cuboid?', answer: v / (a * b), suffix: ' cm', pic: { kind: 'cuboid', l: '?', w: a, h: b },
        plan: 'Find the volume of the cube, then divide by the width and the height', wrongPlans: ['Multiply ' + c + ' by 3', 'Add the lengths', 'Divide ' + c + ' by ' + a],
        wrong: [v, c * 3, v / a, c], steps: [{ q: 'What is the volume of the cube?', a: v, suffix: ' cm³' }],
        working: [c + ' × ' + c + ' × ' + c + ' = ' + v + ' cm³', v + ' ÷ ' + a + ' ÷ ' + b + ' = ' + v / (a * b) + ' cm']
      };
    }
  });

  /* ===================== Angles and shapes ===================== */
  def({
    id: 'tick_angle_types', tier: 1, title: 'Acute, obtuse or reflex?',
    gen: function (r) {
      var want = r.pick(['obtuse', 'acute']), letters = ['a', 'b', 'c', 'd', 'e'], degs = [], opts = [], right = [];
      while (degs.length < 5) { var d = r.pick([r.int(20, 80), r.int(100, 165), r.int(195, 300)]); if (degs.every(function (x) { return Math.abs(x - d) > 8; })) degs.push(d); }
      degs.forEach(function (d, i) {
        opts.push({ t: letters[i], pic: { kind: 'angle', deg: d, rot: r.int(0, 60) } });
        if ((want === 'obtuse' && d > 90 && d < 180) || (want === 'acute' && d < 90)) right.push(i);
      });
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'Tick all the angles that are ' + want + '.', opts: opts, right: right, show: right.map(function (i) { return letters[i]; }).join(', '),
        plan: 'Compare each angle with a right angle (a square corner)', working: ['Acute: less than 90°. Obtuse: between 90° and 180°. Reflex: more than 180°.'].concat(degs.map(function (d, i) { return letters[i] + ' is about ' + d + '°'; }))
      };
    }
  });
  def({
    id: 'ang_turns', tier: 2, title: 'Degrees in turns', guess: 0.01,
    gen: function (r) {
      var t = r.pick([[1.5, 'one and a half turns'], [0.75, 'three-quarters of a turn'], [2.5, 'two and a half turns'], [1.25, 'one and a quarter turns'], [0.25, 'a quarter turn']]), who = r.name();
      return {
        text: who + ' spins round ' + t[1] + '. How many degrees does ' + who + ' turn?', answer: t[0] * 360, suffix: '°', plan: 'One whole turn is 360°', wrongPlans: ['One whole turn is 180°', 'One whole turn is 100°', 'One whole turn is 90°'],
        wrong: [t[0] * 180, t[0] * 100, t[0] * 90], working: ['1 turn = 360°', t[0] + ' × 360 = ' + t[0] * 360 + '°']
      };
    }
  });
  def({
    id: 'read_protractor', tier: 2, title: 'Measure an angle with a protractor', guess: 0.01,
    gen: function (r) {
      var d = r.int(3, 17) * 10 + r.pick([0, 5, 0]);
      return { text: 'The protractor is lined up with one arm of the angle. How big is the angle?', pic: { kind: 'protractor', deg: d }, answer: d, suffix: '°',
        plan: 'Start from the 0 on the line the angle starts from, and count round', wrongPlans: ['Read the number nearest the top', 'Use the other scale', 'Count the big marks only'],
        wrong: [180 - d, d + 10, d - 5], working: ['The angle starts at 0 on the right and ends at ' + d + '°.', 'Check: it is ' + (d < 90 ? 'acute, so less than 90°' : 'obtuse, so more than 90°') + '.'] };
    }
  });
  def({
    id: 'draw_angle', tier: 3, title: 'Draw an angle with a protractor', guess: 0.01,
    gen: function (r) {
      var d = r.int(2, 16) * 10 + r.pick([0, 5]);
      return { fmt: 'draw', text: 'Draw an angle of ' + d + '° from the line on the right.', draw: { mode: 'ray', key: d, tol: 2 }, show: d + '°',
        plan: 'Use the scale that starts at 0 on the right', working: ['Start at 0° on the right-hand line and count round to ' + d + '°.', d < 90 ? 'It should look acute.' : 'It should look obtuse.'] };
    }
  });
  var SHAPES = {
    square: { pts: [[0, 0], [4, 0], [4, 4], [0, 4]], par: true, perp: true, diagPerp: true, acute: 0 },
    rectangle: { pts: [[0, 0], [6, 0], [6, 3], [0, 3]], par: true, perp: true, diagPerp: false, acute: 0 },
    rhombus: { pts: [[0, 0], [4, 0], [6, 3], [2, 3]], par: true, perp: false, diagPerp: true, acute: 2 },
    kite: { pts: [[0, 2], [2, 4], [6, 2], [2, 0]], par: false, perp: false, diagPerp: true, acute: 1 },
    parallelogram: { pts: [[0, 0], [5, 0], [7, 3], [2, 3]], par: true, perp: false, diagPerp: false, acute: 2 },
    trapezium: { pts: [[0, 0], [7, 0], [5, 3], [1, 3]], par: true, perp: false, diagPerp: false, acute: 2 },
    'right-angled trapezium': { pts: [[0, 0], [6, 0], [4, 3], [0, 3]], par: true, perp: true, diagPerp: false, acute: 1 }
  };
  def({
    id: 'tick_shape_props', tier: 3, title: 'Which shapes have this property?',
    gen: function (r) {
      var prop = r.pick([['diagPerp', 'diagonals that cross at right angles', true], ['perp', 'at least one pair of perpendicular sides', false], ['par', 'at least one pair of parallel sides', false], ['acute2', 'exactly two acute angles', false]]);
      var names = r.shuffle(Object.keys(SHAPES)).slice(0, 5), opts = [], right = [];
      names.forEach(function (n, i) {
        var sh = SHAPES[n], ok = prop[0] === 'acute2' ? sh.acute === 2 : sh[prop[0]];
        opts.push({ t: n, pic: { kind: 'poly', pts: sh.pts, diag: prop[2], name: n } }); if (ok) right.push(i);
      });
      if (!right.length) return this.gen(r);
      return {
        fmt: 'tick', text: 'Tick all the shapes that have ' + prop[1] + '.', opts: opts, right: right, show: right.map(function (i) { return names[i]; }).join(', '),
        plan: 'Check each shape for the property, one at a time', working: names.map(function (n) { var sh = SHAPES[n], ok = prop[0] === 'acute2' ? sh.acute === 2 : sh[prop[0]]; return n + ': ' + (ok ? 'yes' : 'no'); })
      };
    }
  });
  var SOLIDS = [['cube', 6, 8, 12], ['cuboid', 6, 8, 12], ['square-based pyramid', 5, 5, 8], ['triangular prism', 5, 6, 9], ['triangular-based pyramid', 4, 4, 6], ['pentagonal prism', 7, 10, 15], ['hexagonal prism', 8, 12, 18], ['cone', 2, 1, 1], ['cylinder', 3, 0, 2]];
  def({
    id: 'match_solid_counts', tier: 2, title: '3-D shapes: faces, vertices and edges', guess: 0.03,
    gen: function (r) {
      var what = r.pick([['faces', 1], ['vertices', 2], ['edges', 3]]), pick = [], seen = {};
      r.shuffle(SOLIDS.slice(0, 7)).forEach(function (s) { if (pick.length < 3 && !seen[s[what[1]]]) { seen[s[what[1]]] = 1; pick.push(s); } });
      var vals = pick.map(function (s) { return String(s[what[1]]); }), decoy = String(pick[0][what[1]] + r.pick([1, 2, -1]));
      if (vals.indexOf(decoy) >= 0) return this.gen(r);
      var rightOpts = r.shuffle(vals.concat([decoy]));
      return {
        fmt: 'match', text: 'Match each 3-D shape with how many ' + what[0] + ' it has.', left: pick.map(function (s) { return s[0]; }), rightOpts: rightOpts, key: vals.map(function (v) { return rightOpts.indexOf(v); }),
        show: pick.map(function (s) { return s[0] + ': ' + s[what[1]]; }).join(', '), plan: 'Picture the shape and count carefully, the hidden side too',
        working: pick.map(function (s) { return s[0] + ': ' + s[1] + ' faces, ' + s[2] + ' vertices, ' + s[3] + ' edges'; })
      };
    }
  });
  def({
    id: 'net_opposite', tier: 4, title: 'Opposite faces on a net of a cube', guess: 0.02,
    gen: function (r) {
      var nets = [
        { cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], opp: [[0, 5], [1, 3], [2, 4]] },
        { cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], opp: [[0, 4], [1, 3], [2, 5]] },
        { cells: [[1, 0], [1, 1], [0, 1], [2, 1], [2, 2], [2, 3]], opp: [[0, 4], [2, 3], [1, 5]] }
      ], n = r.pick(nets);
      var vals = [0, 0, 0, 0, 0, 0], pairs = r.shuffle([[1, 6], [2, 5], [3, 4]]);
      n.opp.forEach(function (o, i) { var p = r.chance(0.5) ? pairs[i] : [pairs[i][1], pairs[i][0]]; vals[o[0]] = p[0]; vals[o[1]] = p[1]; });
      var hide = n.opp.map(function (o) { return r.pick(o); }), letters = ['A', 'B', 'C'];
      var cells = n.cells.map(function (c, i) { var k = hide.indexOf(i); return [c[0], c[1], k >= 0 ? letters[k] : vals[i], k >= 0]; });
      return {
        fmt: 'fill', text: 'This is the net of a dice. On a dice, opposite faces always add up to 7. Write the numbers that go on faces A, B and C.', pic: { kind: 'net', w: 4, h: 4, cells: cells },
        blanks: hide.map(function (i, k) { return { label: 'Face ' + letters[k], answer: vals[i] }; }), show: hide.map(function (i, k) { return letters[k] + ' = ' + vals[i]; }).join(', '),
        plan: 'Find the face that will be opposite each letter when the net folds up', working: ['Faces in a line of three: the first and third are opposite.', hide.map(function (i, k) { return letters[k] + ' = ' + vals[i]; }).join(', ')]
      };
    }
  });

  /* ===================== Scales and measures ===================== */
  def({
    id: 'read_scale', tier: 2, title: 'Read a scale', guess: 0.01,
    gen: function (r) {
      var kind = r.pick([['ml', 0, 1000, 200, 50], ['g', 0, 2000, 500, 100], ['kg', 0, 5, 1, 0.25], ['°C', -10, 30, 10, 2], ['litres', 0, 2, 1, 0.2]]);
      var steps = Math.round((kind[2] - kind[1]) / kind[4]), v = Math.round((kind[1] + r.int(1, steps - 1) * kind[4]) * 1000) / 1000;
      if (Math.abs((v - kind[1]) / kind[3] - Math.round((v - kind[1]) / kind[3])) < 1e-9) return this.gen(r);
      return { text: 'What value is the arrow pointing to?', pic: { kind: 'scale', min: kind[1], max: kind[2], major: kind[3], minor: kind[4], value: v, unit: kind[0] }, answer: v, suffix: ' ' + kind[0], dec: true, neg: true,
        plan: 'Work out what each small mark is worth: the gap between labels ÷ the number of spaces', wrongPlans: ['Count the marks and call each one 1', 'Read the nearest label', 'Count each mark as 10'],
        wrong: [v + kind[4], v - kind[4], Math.round(v / kind[3]) * kind[3]], working: ['Each small mark is ' + kind[3] + ' ÷ ' + Math.round(kind[3] / kind[4]) + ' = ' + kind[4] + ' ' + kind[0], 'The arrow is at ' + v + ' ' + kind[0]] };
    }
  });
  def({
    id: 'mark_scale', tier: 2, title: 'Mark a value on a scale', guess: 0.01,
    gen: function (r) {
      var kind = r.pick([['g', 0, 2000, 500, 100, 1350], ['cm', 0, 10, 1, 0.1, null], ['ml', 0, 500, 100, 25, null], ['kg', 0, 3, 1, 0.1, null]]);
      var steps = Math.round((kind[2] - kind[1]) / kind[4]), v = Math.round((kind[1] + r.int(1, steps - 1) * kind[4]) * 1000) / 1000;
      return { fmt: 'draw', text: 'Mark ' + v + ' ' + kind[0] + ' on the scale.', draw: { mode: 'mark', min: kind[1], max: kind[2], major: kind[3], minor: kind[4], unit: kind[0], key: v, tol: kind[4] / 4, snap: kind[4] },
        show: v + ' ' + kind[0], plan: 'Work out what each small mark is worth, then count on from the nearest label', working: ['Each small mark is ' + kind[4] + ' ' + kind[0] + '.', v + ' is ' + Math.round((v - Math.floor(v / kind[3]) * kind[3]) / kind[4]) + ' small marks past ' + Math.floor(v / kind[3]) * kind[3] + '.'] };
    }
  });
  def({
    id: 'conv_time_units', tier: 1, title: 'Convert units of time', guess: 0.01,
    gen: function (r) {
      var all = [['months', 'years', 12, [2, 3, 4, 5]], ['hours', 'days', 24, [2, 3, 4]], ['days', 'weeks', 7, [2, 3, 4, 5, 6]], ['minutes', 'hours', 60, [2, 3, 4]], ['seconds', 'minutes', 60, [2, 3, 4]]], pick = r.shuffle(all).slice(0, 3);
      /* a first-tier skill: small multiples only, so no long division by 24 or 60 */
      var vals = pick.map(function (p) { return p[2] * r.pick(p[3]); });
      return { fmt: 'fill', text: 'Write the missing numbers.', blanks: pick.map(function (p, i) { return { label: vals[i] + ' ' + p[0] + ' =', answer: vals[i] / p[2], suffix: ' ' + p[1] }; }),
        show: pick.map(function (p, i) { return vals[i] + ' ' + p[0] + ' = ' + vals[i] / p[2] + ' ' + p[1]; }).join('; '), plan: 'Divide by the number in one of the bigger units',
        working: pick.map(function (p, i) { return vals[i] + ' ÷ ' + p[2] + ' = ' + vals[i] / p[2]; }) };
    }
  });
  def({
    id: 'addsub_stock', tier: 2, title: 'Stock in and out', guess: 0.01,
    gen: function (r) {
      var start = r.int(1200, 4800), inn = r.int(2000, 9000), out = r.int(1500, start + inn - 200), thing = r.pick(['toy cars', 'books', 'tins of paint', 'bottles of water']), month = r.pick(['March', 'June', 'October']);
      return { text: 'At the start of ' + month + ' a shop had ' + num(start) + ' ' + thing + '. During ' + month + ' it received ' + num(inn) + ' more and sold ' + num(out) + '. How many ' + thing + ' were left at the end of ' + month + '?', answer: start + inn - out,
        plan: 'Add what came in, then subtract what was sold', wrongPlans: ['Add all three numbers', 'Subtract both from the first number', 'Find the difference between the delivery and the sales only'],
        wrong: [start + inn + out, Math.abs(start - inn - out), inn - out], steps: [{ q: 'How many after the delivery?', a: start + inn }],
        working: [num(start) + ' + ' + num(inn) + ' = ' + num(start + inn), num(start + inn) + ' − ' + num(out) + ' = ' + num(start + inn - out)] };
    }
  });
  def({
    id: 'rem_full_and_left', tier: 2, title: 'Full boxes and left over', guess: 0.01,
    gen: function (r) {
      var per = r.pick([4, 6, 8, 12, 15, 24]), n = r.int(150, 999), full = Math.floor(n / per), left = n % per;
      if (!left) return this.gen(r);
      var thing = r.pick(['eggs', 'cakes', 'pencils', 'bulbs']);
      return { fmt: 'fill', text: 'A farmer packs ' + num(n) + ' ' + thing + ' into boxes of ' + per + '. How many boxes can be filled, and how many ' + thing + ' are left over?',
        blanks: [{ label: 'full boxes', answer: full }, { label: 'left over', answer: left }], show: full + ' full boxes, ' + left + ' left over', plan: 'Divide by ' + per + '. The remainder is what is left over.',
        working: [num(n) + ' ÷ ' + per + ' = ' + full + ' remainder ' + left] };
    }
  });

  /* ===================== Time ===================== */
  function hm(m) { return U.hhmm(m); }
  def({
    id: 'time_timetable', tier: 3, title: 'Read a bus or train timetable', guess: 0.01,
    gen: function (r) {
      var stops = r.shuffle(['Riverside', 'Market Street', 'Station Road', 'Park Lane', 'High Street', 'Hill Top']).slice(0, 4);
      var starts = [r.int(7, 9) * 60 + r.int(0, 15)], gaps = [r.int(8, 18), r.int(6, 20), r.int(9, 25)];
      for (var i = 1; i < 4; i++) starts.push(starts[i - 1] + r.int(12, 25));
      var grid = stops.map(function (s, si) { return starts.map(function (t, bi) { var off = 0; for (var k = 0; k < si; k++) off += gaps[k] + (bi % 2 ? 1 : 0); return t + off; }); });
      var ask = r.pick(['dur', 'next']), bus = r.int(0, 3);
      var table = { head: ['Stop'].concat(starts.map(function (s, i) { return 'Bus ' + (i + 1); })), rows: stops.map(function (s, si) { return [s].concat(grid[si].map(hm)); }) };
      if (ask === 'dur') {
        var dur = grid[3][bus] - grid[0][bus];
        return { text: 'How many minutes does the bus that leaves ' + stops[0] + ' at ' + hm(grid[0][bus]) + ' take to reach ' + stops[3] + '?', table: table, answer: dur, suffix: ' minutes',
          plan: 'Find the bus in its column and subtract the times', wrongPlans: ['Subtract the hours only', 'Add the two times', 'Use the next bus along'], wrong: [dur + 10, dur - 5, grid[3][bus] - grid[0][(bus + 1) % 4]],
          working: [hm(grid[3][bus]) + ' − ' + hm(grid[0][bus]) + ' = ' + dur + ' minutes'] };
      }
      var at = grid[1][bus] - r.int(1, 8), b2 = bus;
      return { text: r.name() + ' gets to ' + stops[1] + ' at ' + hm(at) + '. What is the earliest time they can arrive at ' + stops[3] + ' by bus? Use the 24-hour clock.', table: table, answer: grid[3][b2], type: 'time',
        plan: 'Find the first bus that leaves ' + stops[1] + ' after ' + hm(at) + ', then read down its column', wrongPlans: ['Take the bus before', 'Add the journey time to the arrival time at the stop', 'Read across the row'],
        working: ['The first bus from ' + stops[1] + ' after ' + hm(at) + ' leaves at ' + hm(grid[1][b2]) + '.', 'It reaches ' + stops[3] + ' at ' + hm(grid[3][b2]) + '.'] };
    }
  });
  def({
    id: 'tick_clock', tier: 1, title: 'Which digital clocks match?',
    gen: function (r) {
      var hh = r.int(1, 11), mm = r.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]), am = hh + ':' + U.pad(mm), pm = (hh + 12) + ':' + U.pad(mm);
      var wrong = [U.pad(hh) + ':' + U.pad(60 - mm), U.pad((hh + 1) % 12 || 12) + ':' + U.pad(mm), U.pad(hh + 2) + ':' + U.pad(mm), (hh + 10) + ':' + U.pad(mm)];
      var opts = r.shuffle([U.pad(hh) + ':' + U.pad(mm), pm].concat(r.shuffle(wrong).slice(0, 3))), right = [opts.indexOf(U.pad(hh) + ':' + U.pad(mm)), opts.indexOf(pm)];
      void am;
      return { fmt: 'tick', text: 'This clock face could be showing a morning time or an afternoon time. Tick the two 24-hour times it could be.', pic: { kind: 'clock', h: hh, m: mm }, opts: opts, right: right,
        show: U.pad(hh) + ':' + U.pad(mm) + ' and ' + pm, plan: 'Read the time, then write it for the morning and for the afternoon (add 12 to the hour)',
        working: ['The clock shows ' + mm + ' minutes past ' + hh + '.', 'Morning: ' + U.pad(hh) + ':' + U.pad(mm) + '. Afternoon: ' + pm + '.'] };
    }
  });
  def({
    id: 'match_clock', tier: 2, title: 'Match clocks to 24-hour times', guess: 0.03,
    gen: function (r) {
      var times = []; while (times.length < 3) { var t = [r.int(1, 11), r.pick([0, 10, 20, 25, 35, 40, 50])]; if (!times.some(function (x) { return x[0] === t[0]; })) times.push(t); }
      var pmF = times.map(function () { return r.chance(0.5); }), labs = times.map(function (t, i) { return U.pad(t[0] + (pmF[i] ? 12 : 0)) + ':' + U.pad(t[1]); });
      var dec = U.pad(times[0][0] + (pmF[0] ? 0 : 12)) + ':' + U.pad(times[0][1]); var rightOpts = r.shuffle(labs.concat([dec]));
      return { fmt: 'match', text: 'Each clock shows a time in the ' + 'morning or afternoon, as written under it. Match each to the 24-hour time.', left: times.map(function (t, i) { return { pic: { kind: 'clock', h: t[0], m: t[1] }, t: pmF[i] ? 'afternoon' : 'morning' }; }),
        rightOpts: rightOpts, key: labs.map(function (l) { return rightOpts.indexOf(l); }), show: labs.join(', '), plan: 'Read each clock, then add 12 to the hour for afternoon times', working: labs.map(function (l, i) { return times[i][1] + ' minutes past ' + times[i][0] + ' in the ' + (pmF[i] ? 'afternoon' : 'morning') + ' is ' + l; }) };
    }
  });
  def({
    id: 'time_min_sec', tier: 3, title: 'Add and subtract minutes and seconds', guess: 0.01,
    gen: function (r) {
      var base = r.int(40, 59) * 60 + r.int(5, 55), add = r.int(2, 5) * 60 + r.int(15, 55), sub = r.int(5, 9) * 60 + r.int(20, 55);
      var a = base + add, b = base - sub, who = r.names(3);
      return { fmt: 'fill', text: who[0] + ' finished a fun run in ' + Math.floor(base / 60) + ' minutes ' + base % 60 + ' seconds. ' + who[1] + ' finished ' + Math.floor(add / 60) + ' minutes ' + add % 60 + ' seconds after ' + who[0] + '. ' + who[2] + ' finished ' + Math.floor(sub / 60) + ' minutes ' + sub % 60 + ' seconds before ' + who[0] + '. How long did ' + who[1] + ' and ' + who[2] + ' take?',
        blanks: [{ label: who[1] + ', minutes', answer: Math.floor(a / 60) }, { label: who[1] + ', seconds', answer: a % 60 }, { label: who[2] + ', minutes', answer: Math.floor(b / 60) }, { label: who[2] + ', seconds', answer: b % 60 }],
        show: who[1] + ': ' + Math.floor(a / 60) + ' min ' + a % 60 + ' s; ' + who[2] + ': ' + Math.floor(b / 60) + ' min ' + b % 60 + ' s', plan: 'There are 60 seconds in a minute, not 100. Exchange a minute when the seconds go past 60 or below 0.',
        working: [who[1] + ': ' + Math.floor(a / 60) + ' min ' + a % 60 + ' s', who[2] + ': ' + Math.floor(b / 60) + ' min ' + b % 60 + ' s'] };
    }
  });

  /* ===================== Explain ===================== */
  def({
    id: 'explain_not_prime', tier: 3, title: 'Explain why a number is not prime', guess: 0.1,
    gen: function (r) {
      var n; do { n = r.int(21, 99); } while (isPrime(n) || n % 2 === 0 || n % 5 === 0);
      var f = 3; while (n % f) f += 2;
      return explainQ({ r: r, text: r.name() + ' says ' + n + ' is a prime number. Explain why ' + r.pick(['they are', 'that is']) + ' not correct.',
        right: n + ' = ' + f + ' × ' + n / f + ', so it has factors other than 1 and itself', wrong: [n + ' is odd, so it cannot be prime', n + ' is bigger than 20', 'Prime numbers always end in 3 or 7', n + ' is not in the 5 times table'],
        model: n + ' is not prime because ' + n + ' = ' + f + ' × ' + n / f + '. A prime number only has two factors: 1 and itself.', keys: [[String(f), String(n / f)]], plan: 'Look for a factor of ' + n + ' other than 1 and ' + n,
        working: ['Try dividing by 3, 7, 11 ...', n + ' ÷ ' + f + ' = ' + n / f, 'So ' + n + ' has more than two factors.'] });
    }
  });
  def({
    id: 'explain_frac_decimal', tier: 3, title: 'Explain which is bigger: a fraction or a decimal', guess: 0.1,
    gen: function (r) {
      var f = r.pick([[1, 5, 0.2], [1, 4, 0.25], [3, 8, 0.375], [2, 5, 0.4], [3, 4, 0.75], [1, 3, null]]), d = r.pick([0.18, 0.3, 0.35, 0.5, 0.21, 0.7]);
      var fv = f[0] / f[1]; if (Math.abs(fv - d) < 0.02) return this.gen(r);
      var bigger = fv > d ? U.frac(f[0], f[1]) : String(d), fd = f[2] !== null ? String(f[2]) : '0.333...';
      return explainQ({ r: r, text: r.name() + ' says ' + bigger + ' is bigger. Explain why this is correct, comparing ' + U.frac(f[0], f[1]) + ' and ' + d + '.',
        right: U.frac(f[0], f[1]) + ' = ' + fd + ', and ' + fd + (fv > d ? ' > ' : ' < ') + d, wrong: [d + ' has more digits, so it is bigger', 'Fractions are always smaller than decimals', 'The bottom number ' + f[1] + ' is bigger than ' + d, U.frac(f[0], f[1]) + ' is bigger because ' + f[1] + ' is more than ' + f[0]],
        model: U.frac(f[0], f[1]) + ' is the same as ' + fd + '. Comparing ' + fd + ' with ' + d + ' shows ' + bigger + ' is bigger.', keys: [[fd.slice(0, 3), String(Math.round(fv * 100)), '%', 'hundredths', 'tenths']], plan: 'Change the fraction to a decimal',
        working: [f[0] + ' ÷ ' + f[1] + ' = ' + fd, 'Compare ' + fd + ' with ' + d] });
    }
  });
  def({
    id: 'explain_times_as_many', tier: 3, title: 'Explain a "times as many" claim', guess: 0.1,
    gen: function (r) {
      var big = r.pick([24, 30, 36, 20]), small = big / 2, a = r.int(4, 8), b = a / 2 * r.pick([1, 1, 2]);
      if (!Number.isInteger(b) || !b) return this.gen(r);
      var tA = a * big, tB = b * small, k = tA / tB; if (!Number.isInteger(k) || k < 2) return this.gen(r);
      var names = r.names(2);
      return explainQ({ r: r, text: 'Bags of white balloons hold ' + big + '. Bags of red balloons hold ' + small + '. ' + names[0] + ' buys ' + a + ' bags of white. ' + names[1] + ' buys ' + b + ' bags of red. ' + names[0] + ' says, "I have ' + k + ' times as many balloons as you." Explain why ' + names[0] + ' is right.',
        right: names[0] + ' has ' + a + ' × ' + big + ' = ' + tA + ', ' + names[1] + ' has ' + b + ' × ' + small + ' = ' + tB + ', and ' + tA + ' = ' + k + ' × ' + tB,
        wrong: [names[0] + ' bought more bags', big + ' is ' + big / small + ' times ' + small, names[0] + ' has ' + (a - b) + ' more bags', 'White balloons are bigger'],
        model: names[0] + ' has ' + tA + ' balloons and ' + names[1] + ' has ' + tB + '. ' + tB + ' × ' + k + ' = ' + tA + ', so it is ' + k + ' times as many.', keys: [[String(tA)], [String(tB)]], plan: 'Work out both totals, then compare them',
        working: [a + ' × ' + big + ' = ' + tA, b + ' × ' + small + ' = ' + tB, tA + ' ÷ ' + tB + ' = ' + k] });
    }
  });
  def({
    id: 'explain_units', tier: 2, title: 'Explain a claim about units', guess: 0.1,
    gen: function (r) {
      var c = r.pick([[600, 'mm', 1, 'm', 1000, 'millimetres', 'metres'], [750, 'ml', 1, 'litre', 1000, 'millilitres', 'litres'], [80, 'cm', 1, 'm', 100, 'centimetres', 'metres'], [900, 'g', 1, 'kg', 1000, 'grams', 'kilograms']]);
      return explainQ({ r: r, text: r.name() + ' says ' + c[0] + ' ' + c[1] + ' is more than ' + c[2] + ' ' + c[3] + ' because ' + c[0] + ' is bigger than ' + c[2] + '. Explain why this is wrong.',
        right: c[2] + ' ' + c[3] + ' = ' + c[4] + ' ' + c[1] + ', and ' + c[0] + ' ' + c[1] + ' is less than ' + c[4] + ' ' + c[1], wrong: ['You cannot compare different units', c[0] + ' is an even number', 'Any amount in ' + c[5] + ' is smaller than any amount in ' + c[6], 'They are the same amount'],
        model: c[2] + ' ' + c[3] + ' is ' + c[4] + ' ' + c[1] + '. ' + c[0] + ' ' + c[1] + ' is less than ' + c[4] + ' ' + c[1] + ', so ' + c[0] + ' ' + c[1] + ' is less.', keys: [[String(c[4]), num(c[4])]], plan: 'Change both to the same unit',
        working: ['1 ' + c[3] + ' = ' + c[4] + ' ' + c[1], c[0] + ' < ' + c[4]] });
    }
  });
  def({
    id: 'explain_angle_claim', tier: 3, title: 'Explain why an angle claim is wrong', guess: 0.1,
    gen: function (r) {
      var k = r.pick(['tri', 'double']);
      if (k === 'tri') {
        var a = r.int(50, 80), b = r.int(35, 70), c = 180 - a - b; if (a === 60 || b === 60 || c <= 0) return this.gen(r);
        return explainQ({ r: r, text: 'Two angles in a triangle are ' + a + '° and ' + b + '°. ' + r.name() + ' says it is an equilateral triangle. Explain why this is not correct.',
          right: 'The angles in an equilateral triangle are all 60°, but these angles are ' + a + '°, ' + b + '° and ' + c + '°', wrong: ['Equilateral triangles have a right angle', 'The angles add up to more than 180°', a + '° is an obtuse angle', 'Equilateral triangles only have two equal sides'],
          model: 'In an equilateral triangle every angle is 60°. Here the angles are ' + a + '°, ' + b + '° and ' + c + '°, which are not all 60°.', keys: [['60']], plan: 'What are the angles of an equilateral triangle?', working: ['180 − ' + a + ' − ' + b + ' = ' + c + '°', 'Equilateral means all angles 60°.'] });
      }
      var s = r.int(20, 44);
      return explainQ({ r: r, text: r.name() + ' thinks that doubling any acute angle makes an obtuse angle. Explain why this is wrong.',
        right: 'An acute angle of ' + s + '° doubled is ' + 2 * s + '°, which is still acute', wrong: ['Doubling always makes a reflex angle', 'Acute angles cannot be doubled', 'All angles are 90° when doubled', 'Doubling an acute angle always gives exactly 90°'],
        model: 'For example ' + s + '° is acute, and double ' + s + '° is ' + 2 * s + '°, which is less than 90°, so it is still acute.', keys: [[String(2 * s), 'less than 90', 'under 90', '< 90']], plan: 'Find one example that does not work: a counterexample',
        working: [s + ' × 2 = ' + 2 * s, 2 * s + '° is less than 90°, so it is acute, not obtuse.'] });
    }
  });
  def({
    id: 'explain_every_n', tier: 3, title: 'Explain why a pattern is not regular', guess: 0.1,
    gen: function (r) {
      var start = r.int(1990, 2002), gap = 4, yrs = [start]; for (var i = 1; i < 6; i++) yrs.push(yrs[i - 1] + gap);
      var b = r.int(1, 4); for (var j = b; j < 6; j++) yrs[j] -= 1;
      var event = r.pick(['a sports cup', 'a music festival', 'a science fair']);
      return explainQ({ r: r, text: 'These are the years that ' + event + ' was held: ' + yrs.join(', ') + '. ' + r.name() + ' says it has been held every four years. Explain how you know this is wrong.',
        right: 'From ' + yrs[b - 1] + ' to ' + yrs[b] + ' is only ' + (yrs[b] - yrs[b - 1]) + ' years', wrong: ['It started in ' + yrs[0] + ', which is odd', 'There are ' + yrs.length + ' years in the list, not 4', 'Every four years would end in an even number', 'The last year is too far in the future'],
        model: 'The gap between ' + yrs[b - 1] + ' and ' + yrs[b] + ' is ' + (yrs[b] - yrs[b - 1]) + ' years, not 4.', keys: [[String(yrs[b - 1]), String(yrs[b])], [String(yrs[b] - yrs[b - 1])]], plan: 'Find the gap between each pair of years',
        working: yrs.slice(1).map(function (y, i) { return yrs[i] + ' to ' + y + ': ' + (y - yrs[i]) + ' years'; }) });
    }
  });
  def({
    id: 'explain_rounding', tier: 2, title: 'Explain a rounding mistake', guess: 0.1,
    gen: function (r) {
      var w = r.int(2, 19), d = r.int(5, 9), n = w + d / 10;
      return explainQ({ r: r, text: r.name() + ' rounds ' + n + ' to the nearest whole number and gets ' + w + '. Explain why this is wrong.',
        right: 'The tenths digit is ' + d + ', which is 5 or more, so it rounds up to ' + (w + 1), wrong: ['You always round down decimals', w + ' is the whole number part, so that is the answer', 'It should round to ' + (w + d), 'Decimals cannot be rounded'],
        model: n + ' is closer to ' + (w + 1) + ' than to ' + w + ', because the tenths digit is ' + d + '. So it rounds to ' + (w + 1) + '.', keys: [[String(w + 1)]], plan: 'Look at the tenths digit', working: ['Tenths digit: ' + d, d + ' is 5 or more, so round up to ' + (w + 1)] });
    }
  });
  def({
    id: 'explain_ratio_claim', tier: 4, title: 'Explain a mistake with "times as far"', guess: 0.1,
    gen: function (r) {
      var k = r.pick([3, 4, 5]), part = r.int(5, 30) * 10, tot = part * (k + 1), wrongClaim = tot - part * 2;
      return explainQ({ r: r, text: 'P, Q and R are on a straight path, in that order. P to R is ' + num(tot) + ' m. P to Q is ' + k + ' times the distance from Q to R. ' + r.name() + ' says P to Q is ' + num(wrongClaim) + ' m. Explain why this is not correct.',
        right: 'Q to R is ' + num(tot) + ' ÷ ' + (k + 1) + ' = ' + num(part) + ' m, so P to Q is ' + num(part * k) + ' m', wrong: [num(tot) + ' ÷ ' + k + ' gives the answer', 'P to Q must be half of ' + num(tot), 'The distances must be equal', 'Q to R is ' + num(tot / k) + ' m'],
        model: 'There are ' + (k + 1) + ' equal parts: ' + k + ' from P to Q and 1 from Q to R. ' + num(tot) + ' ÷ ' + (k + 1) + ' = ' + num(part) + ', so P to Q is ' + num(part * k) + ' m, not ' + num(wrongClaim) + ' m.', keys: [[String(part * k), num(part * k)]], plan: 'Split the whole distance into ' + (k + 1) + ' equal parts',
        working: [num(tot) + ' ÷ ' + (k + 1) + ' = ' + num(part), num(part) + ' × ' + k + ' = ' + num(part * k)] });
    }
  });
  def({
    id: 'explain_percent', tier: 4, title: 'Explain why two percentages give the same', guess: 0.1,
    gen: function (r) {
      var b = r.pick([40, 60, 80, 120, 200]), a = b * 2;
      return explainQ({ r: r, text: r.name() + ' says, "25% of ' + a + ' is the same as 50% of ' + b + '." Explain why this is correct without working out both answers first.',
        right: a + ' is double ' + b + ', and 25% is half of 50%, so the answers are the same', wrong: ['25 + 50 = 75, which is less than 100', 'Percentages always give the same answer', '50% is always bigger than 25%', a + ' and ' + b + ' are both even'],
        model: a + ' is twice ' + b + ' and 25% is half of 50%. Doubling one and halving the other leaves the answer the same: both are ' + a / 4 + '.', keys: [['double', 'twice', 'half', 'halve', String(a / 4)]], plan: 'How do the numbers and the percentages compare?',
        working: ['25% of ' + a + ' = ' + a / 4, '50% of ' + b + ' = ' + b / 2] });
    }
  });
  def({
    id: 'explain_known_fact', tier: 3, title: 'Explain how to use a known fact', guess: 0.1,
    gen: function (r) {
      var d = r.int(13, 19), q = r.int(120, 480), n = d * q;
      return explainQ({ r: r, text: num(n) + ' ÷ ' + d + ' = ' + q + '. Explain how you can use this to work out ' + (d + 1) + ' × ' + q + '.',
        right: d + ' × ' + q + ' = ' + num(n) + ', so ' + (d + 1) + ' × ' + q + ' is ' + num(n) + ' + ' + q, wrong: ['Add 1 to ' + num(n), 'Divide ' + num(n) + ' by ' + (d + 1), 'Multiply ' + num(n) + ' by ' + (d + 1), 'You cannot use it, you must start again'],
        model: 'If ' + num(n) + ' ÷ ' + d + ' = ' + q + ', then ' + d + ' × ' + q + ' = ' + num(n) + '. One more ' + q + ' gives ' + (d + 1) + ' × ' + q + ' = ' + num(n + q) + '.', keys: [[String(q)], [num(n), String(n), num(n + q), String(n + q)]], plan: 'Turn the division round into a multiplication',
        working: [d + ' × ' + q + ' = ' + num(n), num(n) + ' + ' + q + ' = ' + num(n + q)] });
    }
  });
})();
